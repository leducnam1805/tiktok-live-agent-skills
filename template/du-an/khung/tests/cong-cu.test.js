import { afterAll, beforeAll, expect, test } from 'bun:test';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { EventEmitter } from 'node:events';
import commentFiles from '../lib/comment-files.cjs';
import liveHistory from '../lib/live-history.cjs';
import themes from '../lib/theme.cjs';
import understanding from '../lib/understand.cjs';
import { parseCsv, sessionFiles } from '../cong-cu/csv.mjs';
import { summarize } from '../cong-cu/phan-tich-buoi.mjs';
import { createTester } from '../cong-cu/thu-binh-luan.mjs';

const line = (values, separator) => `${values.map((value) => `"${value.replaceAll('"', '""')}"`).join(separator)}\r\n`;
let dir;
let file;

beforeAll(() => {
  dir = mkdtempSync(path.join(tmpdir(), 'cong-cu-'));
  mkdirSync(path.join(dir, '2026', '12'), { recursive: true });
  file = path.join(dir, '2026', '12', '2026-12-28_20h05.csv');
  const comment = (time, id, text, status) => [`2026-12-28 ${time}`, 'Tên Riêng', id, text, status, '', '', '', ''];
  writeFileSync(file, `\uFEFF${[
    Array(9).fill('cột'),
    comment('20:05:01', 'a', 'xin 6868', 'Hiểu rõ'),
    comment('20:05:09', 'b', 'cho em tấm nào', 'Bỏ qua, có vẻ đang xin'),
    comment('20:05:20', 'c', 'Cho em tấm nào!', 'Bỏ qua, có vẻ đang xin'),
    comment('20:12:00', 'd', "'-- hi | \"bác\"", 'Trò chuyện')
  ].map((row) => line(row, ';')).join('')}`);
  writeFileSync(file.replace('.csv', '_doi-chieu.csv'), [
    Array(10).fill('cột'),
    ...['b', 'c'].map((id) => ['2026-12-28 20:05:09', 'Tên Riêng', id, 'cho em tấm nào', 'Chưa đọc', 'Không hiểu', '', '', '', ''])
  ].map((row) => line(row, ';')).join(''));
  writeFileSync(path.join(dir, '2026', '12', '2026-12-27_09h00.csv'), '');
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

test('đọc được CSV có dấu ngăn, dấu nháy và xuống dòng', () => {
  expect(parseCsv('\uFEFF"a","b ""c"", d"\r\n"1","2\n3"\r\n')).toEqual([['a', 'b "c", d'], ['1', '2\n3']]);
  expect(parseCsv('"a";"b"\r\n')).toEqual([['a', 'b']]);
});

test('buổi mới nhất đứng đầu, không lẫn file đối chiếu', () => {
  expect(sessionFiles(dir).map((name) => path.basename(name))).toEqual(['2026-12-28_20h05.csv', '2026-12-27_09h00.csv']);
});

test('tóm tắt gộp câu giống nhau, báo khoảng trống và không để lộ tên người xem', () => {
  const report = summarize(file);
  expect(report).toContain('4 bình luận của 4 người');
  expect(report).toContain('| cho em tấm nào | 2 | 2 | Không hiểu |');
  expect(report).toContain('| -- hi \\| "bác" | 1 | 1 |');
  expect(report).toContain('| 20:05 | 20:12 | 7 |');
  expect(report).not.toContain('Tên Riêng');
});

test('đọc được đúng file mà live ghi ra', () => {
  const theme = themes.loadTheme();
  const history = new liveHistory.LiveHistory(path.join(dir, 'live.sqlite'));
  const files = new commentFiles.CommentFiles(path.join(dir, 'that'), understanding.createUnderstanding(theme).understandComment, theme, { separator: ';' });
  files.history = history;
  const room = Object.assign(new EventEmitter(), { roomId: 'phong' });
  history.attach(room, 'kenh');
  [theme.sample.comment, 'chào "bác"; khỏe'].forEach((content, i) => {
    room.emit('chat', { common: { msgId: String(i + 1), createTime: String(Date.now()) }, user: { id: `u${i}`, displayId: `u${i}`, nickname: 'Tên Riêng' }, content });
    history.markReading(history.lastCommentId, i ? 'chat' : 'late');
  });
  files.flush();
  files.unwritten.add(1);
  files.flushReadings();
  files.stop();
  history.close();
  const report = summarize(sessionFiles(path.join(dir, 'that'))[0]);
  expect(report).toContain('| Hiểu rõ | 1 | 50% |');
  expect(report).toContain(`| ${theme.sample.comment} | 1 | 1 | Được ${theme.nouns.item} nhưng giọng tạo không kịp |`);
  expect(report).toContain('| chào "bác"; khỏe | 1 | 1 |');
});

test('thử bình luận bằng code đang có: hiểu, bỏ qua và lọc như live', () => {
  const tryIt = createTester();
  const { sample } = themes.loadTheme();
  expect(tryIt(sample.comment)).toMatchObject({ status: 'Hiểu rõ', item: expect.stringMatching(/./), speech: expect.stringMatching(/./) });
  expect(tryIt('haha')).toMatchObject({ status: 'Trò chuyện', item: '' });
  expect(tryIt('đồ ngu')).toMatchObject({ status: 'Bị lọc', note: 'Chửi bới, xúc phạm' });
});

test('trang live và trang quản trị không tải gì từ mạng, phông chữ có sẵn trong máy', () => {
  for (const page of ['index.html', 'admin.html']) {
    const html = readFileSync(path.join(import.meta.dir, '..', 'web', page), 'utf8');
    expect(html).not.toMatch(/<(?:link|script)[^>]+(?:href|src)="(?:https?:)?\/\//);
    const fonts = [...html.matchAll(/href="\/phong\/([^"]+)"/g)].map(([, file]) => file);
    expect(fonts.length).toBeGreaterThan(4);
    for (const file of fonts) expect(existsSync(path.join(import.meta.dir, '..', '..', 'node_modules', '@fontsource', file))).toBe(true);
  }
});
