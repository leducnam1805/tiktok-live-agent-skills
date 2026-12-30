/**
 * Tóm tắt một buổi live từ file bình luận: live hiểu bao nhiêu, bình luận nào không được đọc, vì sao.
 * Chỉ đọc file, không sửa gì. Bản tóm tắt không có tên người xem. Chạy ở thư mục của live:
 *   bun khung/cong-cu/phan-tich-buoi.mjs                       buổi mới nhất
 *   bun khung/cong-cu/phan-tich-buoi.mjs --cac-buoi            danh sách các buổi
 *   bun khung/cong-cu/phan-tich-buoi.mjs <đường dẫn file .csv> một buổi cụ thể
 */
import { existsSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { original, readCsv, sessionFiles } from './csv.mjs';

const GAP_MINUTES = 3;
const TOP = 40;

const secondsOf = (time) => Date.parse(`${time.replace(' ', 'T')}Z`) / 1000;
const clock = (time) => time.slice(11, 16);
const percent = (part, all) => `${Math.round((part / all) * 100)}%`;
const table = (head, rows) => [head, head.map(() => ':---'), ...rows]
  .map((row) => `| ${row.map((value) => String(value).replaceAll('|', '\\|')).join(' | ')} |`).join('\n');

function countBy(rows, keyOf) {
  const counts = new Map();
  for (const row of rows) counts.set(keyOf(row), (counts.get(keyOf(row)) || 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]);
}

/** Gộp những bình luận chỉ khác hoa thường, dấu câu, biểu tượng. Nhiều người cùng gõ thì xếp trước. */
function groupComments(rows) {
  const groups = new Map();
  for (const { id, comment, reason } of rows) {
    const key = comment.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim() || comment;
    const group = groups.get(key) ?? { comment, reason, times: 0, people: new Set() };
    group.times++;
    group.people.add(id);
    groups.set(key, group);
  }
  return [...groups.values()].sort((a, b) => b.people.size - a.people.size || b.times - a.times);
}

export function summarize(file) {
  const comments = readCsv(file).slice(1).map(([time, , id, comment, status, , , item, note]) => ({ time, id, comment: original(comment), status, item, note }));
  const compareFile = file.replace(/\.csv$/, '_doi-chieu.csv');
  const out = [`# Buổi live ${path.basename(file, '.csv')}`];
  if (!comments.length) return `${out[0]}\n\nChưa có bình luận nào.`;

  const all = comments.length;
  const first = comments[0].time;
  const last = comments.at(-1).time;
  out.push(`${all} bình luận của ${new Set(comments.map(({ id }) => id)).size} người, từ ${clock(first)} đến ${clock(last)} (giờ Việt Nam).`);
  out.push('## Live hiểu tới đâu', table(['Live hiểu', 'Bình luận', 'Tỉ lệ'], countBy(comments, ({ status }) => status).map(([status, count]) => [status, count, percent(count, all)])));

  if (existsSync(compareFile)) {
    const readings = readCsv(compareFile).slice(1).map(([, , id, comment, result, reason]) => ({ id, comment: original(comment), result, reason }));
    out.push('## Đã đọc hay chưa', table(['Kết quả', 'Nguyên nhân', 'Bình luận'],
      countBy(readings, ({ result, reason }) => JSON.stringify([result, reason])).map(([key, count]) => [...JSON.parse(key), count])));
    const unread = groupComments(readings.filter(({ result }) => result === 'Chưa đọc'));
    if (unread.length) {
      out.push(`## Bình luận chưa đọc hay gặp nhất (${Math.min(TOP, unread.length)} trên ${unread.length} câu khác nhau)`,
        table(['Bình luận', 'Số người', 'Số lần', 'Nguyên nhân'], unread.slice(0, TOP).map(({ comment, people, times, reason }) => [comment, people.size, times, reason])));
    }
  } else {
    out.push('Không có file đối chiếu cạnh file này, nên không biết câu nào đã được đọc thành tiếng.');
  }

  // "Trò chuyện" cũng phải xem: lời xin mà live hoàn toàn không nhận ra sẽ nằm ở đây.
  const chat = groupComments(comments.filter(({ status }) => status === 'Trò chuyện'));
  if (chat.length) {
    out.push(`## Bị coi là trò chuyện, cần xem có lời xin nào lọt vào không (${Math.min(TOP, chat.length)} trên ${chat.length} câu khác nhau)`,
      table(['Bình luận', 'Số người', 'Số lần'], chat.slice(0, TOP).map(({ comment, people, times }) => [comment, people.size, times])));
  }
  const vague = groupComments(comments.filter(({ status }) => /^(Không rõ|Bỏ qua)/.test(status)).map((row) => ({ ...row, reason: row.status })));
  if (vague.length) {
    out.push(`## Live chưa hiểu rõ (${Math.min(TOP, vague.length)} trên ${vague.length} câu khác nhau)`,
      table(['Bình luận', 'Số người', 'Live hiểu'], vague.slice(0, TOP).map(({ comment, people, reason }) => [comment, people.size, reason])));
  }

  const gaps = comments.slice(1).map((row, i) => ({ from: comments[i].time, to: row.time, minutes: Math.round((secondsOf(row.time) - secondsOf(comments[i].time)) / 60) }))
    .filter(({ minutes }) => minutes >= GAP_MINUTES);
  if (gaps.length) {
    out.push(`## Khoảng trống từ ${GAP_MINUTES} phút không có bình luận`, 'Có thể do vắng khách, cũng có thể do rớt kết nối.',
      table(['Từ', 'Đến', 'Phút'], gaps.map(({ from, to, minutes }) => [clock(from), clock(to), minutes])));
  }
  return out.join('\n\n');
}

function main([target]) {
  if (target?.endsWith('.csv')) {
    const file = target.replace(/_(ong-do-da-doc|da-doc|doi-chieu)\.csv$/, '.csv');
    if (!existsSync(file)) throw new Error(`Không thấy file ${file}`);
    return summarize(file);
  }
  const dir = path.resolve(process.env.DATA_DIR || 'data', 'binh-luan');
  const files = sessionFiles(dir);
  if (!files.length) throw new Error(`Chưa có buổi live nào trong ${dir}`);
  return target === '--cac-buoi' ? files.join('\n') : summarize(files[0]);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(main(process.argv.slice(2)));
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  }
}
