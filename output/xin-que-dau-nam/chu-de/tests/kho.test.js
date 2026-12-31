import { describe, expect, test } from 'bun:test';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const KHO = require('../lib/kho-the.cjs');
const { present } = require('../lib/soan-loi.cjs');

const GROUPS = ['chung', 'hoc', 'viec', 'giadinh', 'binhan', 'diu'];
const BANNED = [
  'sẽ', 'chắc chắn', 'nhất định', 'trường', 'lớp', 'hạn', 'tuổi', 'tiền', 'tài lộc', 'số', 'may mắn',
  'linh', 'thiêng', 'bệnh', 'khỏi', 'đỗ', 'đậu', 'trượt', 'năm', 'con giáp', 'quẻ', 'xăm', 'bói',
  'tử vi', 'hạ hạ', 'đại cát', 'giàu', 'trúng', 'thắng', 'hứa',
  'hoa đào', 'đèn lồng', 'giấy đỏ', 'hương', 'chùa'
];
const GIFT_WORDS = ['quà', 'tặng', 'xu', 'tim', 'lì xì', 'mốc'];

const norm = (s) => s.normalize('NFC').toLowerCase();
/** So theo từ nguyên: cụm cấm phải đứng giữa hai ranh giới không phải chữ cái. */
const hasWord = (text, word) => new RegExp(`(?<![\\p{L}\\p{N}])${word}(?![\\p{L}\\p{N}])`, 'u').test(norm(text));
const anyWord = (text, words) => words.filter((w) => hasWord(text, norm(w)));
const banned = (text) => BANNED.filter((w) => hasWord(text, norm(w)));

const cards = KHO.THE;
const say = (card) => `${card.line} ${card.task}`;
const sentences = [
  ...KHO.MOI, ...KHO.CAM_ON_TIM, ...KHO.DAP_LOI_CHUC,
  ...KHO.CA_PHONG.chao.map((x) => x.text), ...KHO.CA_PHONG.khep.map((x) => x.text)
];

describe('kho thẻ', () => {
  test('đủ số thẻ, id và tên duy nhất', () => {
    expect(cards.length).toBeGreaterThanOrEqual(100);
    expect(new Set(cards.map((c) => c.id)).size).toBe(cards.length);
    expect(new Set(cards.map((c) => c.name)).size).toBe(cards.length);
    for (const c of cards) {
      expect(c.id).toMatch(/^[a-z]+(-[a-z]+)*$/);
      expect(c.name.startsWith('Thẻ ')).toBe(true);
      expect(c.name).not.toMatch(/\d/);
    }
  });

  test('nhóm hợp lệ và đủ số lượng', () => {
    for (const c of cards) expect(GROUPS).toContain(c.group);
    const count = (g) => cards.filter((c) => c.group === g).length;
    for (const g of GROUPS.filter((x) => x !== 'diu')) expect(count(g)).toBeGreaterThanOrEqual(12);
    expect(count('diu')).toBeGreaterThanOrEqual(18);
    expect(count('diu')).toBeLessThanOrEqual(24);
  });

  test('line + task tối đa 105 ký tự, line có chúc hoặc mong, task có thật', () => {
    for (const c of cards) {
      expect(say(c).length).toBeLessThanOrEqual(105);
      expect(hasWord(c.line, 'chúc') || hasWord(c.line, 'mong')).toBe(true);
      expect(c.task.length).toBeGreaterThan(5);
    }
  });

  test('không từ cấm trong mọi thẻ (so từ nguyên)', () => {
    for (const c of [...cards, KHO.THE_CAM_ON]) {
      expect({ id: c.id, hit: banned(`${c.name} ${c.line} ${c.task}`) }).toEqual({ id: c.id, hit: [] });
    }
  });

  test('so từ nguyên: hạnh phúc không bị tính là hạn', () => {
    expect(banned('chúc bạn hạnh phúc')).toEqual([]);
    expect(banned('hết hạn rồi')).toEqual(['hạn']);
  });

  test('thẻ dịu không có việc gọi hay ăn cùng ai', () => {
    const social = ['gọi', 'nhắn', 'rủ', 'mời', 'cùng', 'ăn', 'người thân', 'người nhà', 'bạn bè', 'ai đó', 'kể', 'chia sẻ'];
    const sad = ['đùa', 'hài', 'cười', 'bệnh', 'mất', 'đau', 'ốm'];
    for (const c of cards.filter((x) => x.group === 'diu')) {
      expect({ id: c.id, hit: anyWord(c.task, social) }).toEqual({ id: c.id, hit: [] });
      expect({ id: c.id, hit: anyWord(`${c.line} ${c.task}`, sad) }).toEqual({ id: c.id, hit: [] });
    }
  });

  test('toàn file kho không có quẻ, xăm, bói', async () => {
    const src = await Bun.file(new URL('../lib/kho-the.cjs', import.meta.url)).text();
    expect(/quẻ|xăm|bói/i.test(src)).toBe(false);
  });

  test('câu của rùa: <=160, không dính quà, không từ cấm, đủ số lượng', () => {
    expect(KHO.MOI.length).toBe(8);
    expect(new Set(KHO.MOI).size).toBe(8);
    expect(KHO.CAM_ON_TIM.length).toBe(5);
    expect(KHO.DAP_LOI_CHUC.length).toBe(5);
    expect(KHO.CA_PHONG.chao.length).toBe(3);
    expect(KHO.CA_PHONG.khep.length).toBe(3);
    for (const s of sentences) {
      expect(s.length).toBeLessThanOrEqual(160);
      expect({ s, hit: banned(s) }).toEqual({ s, hit: [] });
    }
    // Câu cảm ơn tim được nhắc "tim", các câu khác không dính quà, xu, tim.
    for (const s of [...KHO.MOI, ...KHO.DAP_LOI_CHUC, ...KHO.CA_PHONG.chao.map((x) => x.text), ...KHO.CA_PHONG.khep.map((x) => x.text)]) {
      expect({ s, hit: anyWord(s, GIFT_WORDS) }).toEqual({ s, hit: [] });
    }
  });

  test('CAM_ON_TIM chỉ nói cảm ơn, không đòi gì', () => {
    for (const s of KHO.CAM_ON_TIM) expect(anyWord(s, ['quà', 'tặng', 'xu', 'lì xì', 'mốc', 'giục'])).toEqual([]);
  });

  test('id trong CA_PHONG tồn tại', () => {
    const ids = new Set(cards.map((c) => c.id));
    for (const x of [...KHO.CA_PHONG.chao, ...KHO.CA_PHONG.khep]) expect(ids.has(x.id)).toBe(true);
  });

  test('lời đọc của present() với tên 26 ký tự không quá 160 và còn nguyên việc nhỏ', () => {
    const name = 'Nguyen Van Anh Minh Quoc K';
    expect(name.length).toBe(26);
    for (const c of cards) {
      for (const wish of [{}, { special: 'diu' }]) {
        const { speech } = present({ item: c, wish, name });
        expect({ id: c.id, len: speech.length <= 160 }).toEqual({ id: c.id, len: true });
        expect({ id: c.id, full: speech.includes(c.task) }).toEqual({ id: c.id, full: true });
      }
      for (const wish of [{ lixi: true }, { hoi: true }, { anonymous: true }]) {
        expect(present({ item: c, wish, name }).speech.length).toBeLessThanOrEqual(160);
      }
    }
  });
});
