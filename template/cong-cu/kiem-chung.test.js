import { expect, test } from 'bun:test';
import { readdirSync, readFileSync } from 'node:fs';
import { checkQuestions, checkReferences, checkResearch, checkStatus, findScript, quoteIsIn } from './kiem-chung.mjs';

const research = (rows) => `| Mã | Ý | Nguồn | Trích nguyên văn | Trạng thái |\n| :--- | :--- | :--- | :--- | :--- |\n${rows}`;
const qa = (rows) => `| # | Mục | Trả lời | Ai chọn | Trạng thái |\n| :--- | :--- | :--- | :--- | :--- |\n${rows}`;
const GOOD = '| N1 | Có 100 quẻ | [a](https://a.vn/x) | "Bộ xăm gồm một trăm quẻ" | `Đã xác minh` |\n| N2 | Đoán | | | Suy ra |';

test('ý ghi đã xác minh phải có link và câu trích', () => {
  expect(checkResearch(research(GOOD)).errors).toEqual([]);
  expect(checkResearch(research('| N1 | x | | "Bộ xăm gồm một trăm quẻ" | Đã xác minh |')).errors.join()).toContain('không có link');
  expect(checkResearch(research('| N1 | x | https://a.vn | | Đã xác minh |')).errors.join()).toContain('câu trích');
  expect(checkResearch(research('| N1 | x | https://a.vn | | Chắc chắn |')).errors.join()).toContain('trạng thái');
  expect(checkResearch('không có bảng').errors.join()).toContain('bảng nguồn');
});

test('câu đã chốt phải có trả lời và người chọn', () => {
  expect(checkQuestions(qa('| 1 | Nhân vật | Ông từ | Chủ kênh | Đã chốt |\n| 2 | Nhạc | | | Chưa hỏi |'))).toMatchObject({ errors: [], open: ['2'] });
  expect(checkQuestions(qa('| 1 | Nhân vật | | | Đã chốt |')).errors).toHaveLength(2);
});

test('spec không được dùng ý chưa xác minh hay câu chưa chốt', () => {
  const { facts } = checkResearch(research(GOOD));
  const { questions } = checkQuestions(qa('| 1 | Nhân vật | Ông từ | Claude đề xuất | Đã chốt |\n| 2 | Nhạc | | | Chưa hỏi |'));
  const check = (text) => checkReferences('SPEC', text, { facts, questions }).errors.join('\n');
  expect(check('Có 100 quẻ [N1], ông từ #1')).toBe('');
  expect(check('Điều này đúng [N2]')).toContain('Suy ra');
  expect(check('## Chưa chắc\nĐiều này [N2], #2')).toBe('');
  expect(check('Lấy từ [N9]')).toContain('không có');
  expect(check('Nhạc #2')).toContain('chưa chốt');
  const table = (who, from) => `| Mục | Chốt | Ai chọn | Từ câu |\n| --- | --- | --- | --- |\n| Nhân vật | Ông từ | ${who} | ${from} |`;
  expect(check(table('Chủ kênh', '#1'))).toContain('Claude đề xuất');
  expect(check(table('Claude đề xuất', '1'))).toBe('');
  expect(check(table('Claude đề xuất', ''))).toContain('không ghi lấy từ');
});

test('tìm được kịch bản dù tên file viết hoa hay viết thường', () => {
  expect(findScript(['KICH-BAN-BIEN-SO.md'], 'bien-so')).toBe('KICH-BAN-BIEN-SO.md');
  expect(findScript(['kich-ban-bien-so.md'], 'bien-so')).toBe('kich-ban-bien-so.md');
  expect(findScript(['KICH-BAN-XIN-BIEN-SO-XE.md'], 'bien-so')).toBeUndefined();
});

test('tìm câu trích trong trang web dù khác thẻ, dấu câu, cách viết dấu', () => {
  const page = '<p>B&ocirc; x&#259;m <b>Quan Th&aacute;nh</b>, g&ocirc;̀m một trăm quẻ.</p><script>bịa</script>'.normalize('NFD');
  expect(quoteIsIn('Quan Thánh, gồm một trăm quẻ', page)).toBe(true);
  expect(quoteIsIn('Quan Thánh ... trăm quẻ', page)).toBe(true);
  expect(quoteIsIn('Quan Thánh gồm hai trăm quẻ', page)).toBe(false);
  expect(quoteIsIn('bịa', page)).toBe(false);
});

const progress = (rows) => `| # | Bước | Trạng thái | Kết quả hoặc ghi chú | Lúc |\n| :--- | :--- | :--- | :--- | :--- |\n${rows.map(([id, status]) => `| ${id} | Bước ${id} | ${status} | | |`).join('\n')}`;

test('bước ghi Xong mà không có kết quả thì bị báo, và là bước phải làm tiếp', () => {
  expect(checkStatus(progress([[1, 'Xong'], [2, 'Đang làm'], [3, 'Chưa làm']]))).toMatchObject({ errors: [], next: { id: 2 } });
  expect(checkStatus(progress([[1, 'Xong'], [2, 'Xong']]))).toEqual({ errors: [], next: null });
  const lied = checkStatus(progress([[1, 'Xong'], [2, 'Xong'], [3, 'Xong']]), { 2: 'còn 3 câu mở' });
  expect(lied.next.id).toBe(2);
  expect(lied.errors.join()).toContain('còn 3 câu mở');
  expect(lied.errors.join()).toContain('bước 3 ghi Xong khi bước 2 chưa xong');
  expect(checkStatus(progress([[1, 'Gần xong']])).errors.join()).toContain('Gần xong');
  expect(checkStatus('trống').errors).toHaveLength(1);
});

test('skill đủ ngắn để Claude Code giữ trọn khi rút gọn cuộc trò chuyện', () => {
  // Claude Code chỉ giữ 5.000 token đầu của mỗi skill sau khi rút gọn. 12.000 byte tiếng Việt là mức ước chừng, chưa đếm token thật.
  const skills = new URL('../cai-vao-claude/skills/', import.meta.url);
  for (const name of readdirSync(skills)) {
    const size = readFileSync(new URL(`${name}/SKILL.md`, skills)).length;
    expect(`${name}: ${size > 12000 ? `${size} byte, quá dài` : 'vừa'}`).toBe(`${name}: vừa`);
  }
});
