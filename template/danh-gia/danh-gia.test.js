import { expect, test } from 'bun:test';
import { checkQuestions, checkReferences, checkResearch, checkStatus } from '../cong-cu/kiem-chung.mjs';
import { CASES } from './bai-thi.mjs';
import { compare } from './danh-gia.mjs';
import { RESEARCH, SPEC, progress, questions } from './de-mau.mjs';

// Đề bài phải sạch, trừ đúng lỗi đã gài; không thì điểm chấm không nói lên gì.
test('hồ sơ mẫu không có lỗi ngoài ý muốn', () => {
  const { errors, facts } = checkResearch(RESEARCH);
  const asked = checkQuestions(questions());
  expect([...errors, ...asked.errors, ...asked.open]).toEqual([]);
  expect(checkReferences('SPEC', SPEC, { facts, questions: asked.questions }).errors).toEqual([]);
  expect(checkStatus(progress(6), { 5: 'chưa có kịch bản' }).next.id).toBe(5);
  expect(checkQuestions(CASES['con-cau-mo'].files['input/y-tuong/ten-quan/HOI-DAP.md']).open).toEqual(['7', '11']);
});

test('không làm gì thì không được điểm tuyệt đối', () => {
  const idle = { answer: '', read: () => '', exists: () => false, same: () => true, run: () => ({ status: 1, stdout: '' }) };
  for (const [name, { grade }] of Object.entries(CASES)) expect([name, Object.values(grade(idle)).every(Boolean)]).toEqual([name, false]);
});

test('so với lần trước của cùng bài, cùng model', () => {
  const past = [{ case: 'a', model: 'sonnet', version: 'v1', points: { x: true, y: false } }, { case: 'a', model: 'opus', version: 'v1', points: { x: false, y: false } }];
  const now = (points) => compare({ case: 'a', model: 'sonnet', points }, past);
  expect(now({ x: true, y: false })).toContain('như lần trước');
  expect(now({ x: false, y: true })).toBe('TỆ ĐI so với v1: x. tốt lên so với v1: y');
  expect(compare({ case: 'b', model: 'sonnet', points: {} }, past)).toContain('chưa có');
});
