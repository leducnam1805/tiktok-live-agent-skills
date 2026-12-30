import { describe, expect, it } from 'bun:test';
import theme from '../chu-de.cjs';
import chu from '../lib/chu.cjs';
import KHO from '../lib/kho-loi.cjs';
import compose from '../lib/soan-loi.cjs';

const { ITEMS, byId } = chu;
const { present, fill, MAX } = compose;
const LONG = 'Nguyễn Hoàng Phương Uyên X'; // 26 ký tự, dài nhất khung cho hiện
const NAMES = [LONG, 'Minh', 'Trần Bảo Anh'];
const WHO = ['', 'con gái', 'mẹ', 'cả nhà', 'ông bà'];
const TITLES = ['', 'bác'];
const QUA = ['món quà', '99 chiếc vương miện nhỏ', '5 bông hồng'];

const single = ITEMS.filter((item) => item.size === 1);
const many = ITEMS.filter((item) => item.size > 1);
const room = Object.values(KHO.CA_PHONG).flat();
const FULL = { TANG: KHO.TANG, XIN_SO: KHO.XIN_SO, XEM_BOI: KHO.XEM_BOI, CHUA_CO: KHO.CHUA_CO };
/** Mọi mẫu câu trong kho, kèm nơi để. */
const ALL = [
  ...Object.entries(KHO.CHU).flatMap(([id, lines]) => lines.map((line) => [`CHU.${id}`, line])),
  ...Object.entries({ ...FULL, OM: KHO.OM, MOI: KHO.MOI, CAM_ON_QUA: KHO.CAM_ON_QUA, CAM_ON_TIM: KHO.CAM_ON_TIM, DAP_LOI_CHUC: KHO.DAP_LOI_CHUC }).flatMap(([key, lines]) => lines.map((line) => [key, line])),
  ...Object.entries(KHO.MO_DAU).flatMap(([key, lines]) => lines.map((line) => [`MO_DAU.${key}`, line])),
  ...KHO.KE.map(({ text }) => ['KE', text]),
  ...room.flatMap(({ text, gift }) => [['CA_PHONG', text], ['CA_PHONG', gift]])
];

const BANNED = ['linh', 'linh thiêng', 'ứng', 'ứng nghiệm', 'phù hộ', 'độ trì', 'hợp tuổi', 'hợp mệnh', 'chắc chắn', 'may mắn', 'vận may', 'năm', 'con giáp',
  'quà', 'món quà', 'tặng quà', 'xu', 'giàu', 'giàu có', 'phát tài', 'trúng', 'trúng thưởng', 'trúng số', 'khỏi', 'khỏi bệnh', 'hết bệnh', 'lành bệnh', 'chắc đậu', 'chắc đỗ', 'có con', 'có người yêu', 'thần', 'phật', 'cúng', 'khấn'];
// "dần dần", "người thân", "mùi cơm" là từ thường, nên tên con giáp chỉ tính khi đi sau "tuổi". "năm" thì đã cấm hẳn.
const ZODIAC = /(?:^| )tuổi (?:tý|tí|sửu|dần|mão|mẹo|thìn|tỵ|tị|ngọ|mùi|thân|dậu|tuất|hợi)(?= |$)/u;
const wordsOf = (text) => text.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
const bannedIn = (text) => {
  const words = ` ${wordsOf(text)} `;
  return [...BANNED.filter((phrase) => words.includes(` ${phrase} `)), ...(ZODIAC.exec(words) ?? [])];
};

/** Mọi câu soan-loi.cjs có thể ghép ra cho một lượt: ép pickOne lần lượt lấy từng câu. */
function everySpeech(args, count) {
  const random = Math.random;
  try {
    return Array.from({ length: count }, (_, i) => {
      Math.random = () => (i + 0.5) / count;
      return present(args).speech;
    });
  } finally {
    Math.random = random;
  }
}
const CASES = [
  ...ITEMS.map((item) => ({ key: item.id, item, wish: {}, lines: KHO.CHU[item.id] })),
  ...ITEMS.flatMap((item) => [['tang', KHO.TANG], ['om', KHO.OM], ['so', KHO.XIN_SO], ['boi', KHO.XEM_BOI]].map(([special, lines]) => ({ key: special, item, wish: { special }, lines }))),
  ...ITEMS.map((item) => ({ key: 'missing', item, wish: { missing: true }, lines: KHO.CHUA_CO }))
];

describe('đủ số câu', () => {
  it('45 mục đều có lời riêng', () => {
    expect(Object.keys(KHO.CHU).sort()).toEqual(ITEMS.map(({ id }) => id).sort());
    for (const { id } of single) expect({ id, ok: KHO.CHU[id].length >= (['an', 'phuc', 'loc', 'hoc', 'dat'].includes(id) ? 12 : 10) }).toEqual({ id, ok: true });
    for (const { id } of many) expect({ id, ok: KHO.CHU[id].length >= 5 }).toEqual({ id, ok: true });
  });
  it('các loại câu khác', () => {
    for (const lines of [...Object.values(FULL), KHO.OM]) expect(lines.length).toBeGreaterThanOrEqual(8);
    for (const mood of ['study', 'love', 'sad', 'plain']) expect(KHO.MO_DAU[mood].length).toBeGreaterThanOrEqual(5);
    expect(KHO.MOI.length).toBeGreaterThanOrEqual(12);
    expect(KHO.KE.length).toBeGreaterThanOrEqual(15);
    expect(KHO.CA_PHONG.tang.length).toBeGreaterThanOrEqual(6);
    for (const kind of ['chao', 'khep']) expect(KHO.CA_PHONG[kind].length).toBeGreaterThanOrEqual(3);
    for (const lines of [KHO.CAM_ON_QUA, KHO.CAM_ON_TIM, KHO.DAP_LOI_CHUC]) expect(lines.length).toBeGreaterThanOrEqual(6);
  });
});

describe('không lặp', () => {
  it('không câu nào trùng, không câu nào chỉ khác một hai từ', () => {
    const seen = ALL.map(([where, line]) => ({ where, line, set: wordsOf(line).split(' ') }));
    const close = [];
    for (let i = 0; i < seen.length; i++) for (let j = i + 1; j < seen.length; j++) {
      const [a, b] = [seen[i], seen[j]];
      const extra = (x, y) => x.set.filter((word) => !y.set.includes(word)).length;
      if (Math.max(extra(a, b), extra(b, a)) <= 2) close.push(`${a.where}: ${a.line} | ${b.where}: ${b.line}`);
    }
    expect(close).toEqual([]);
  });
});

describe('lời ghép ra', () => {
  it('không quá 160 ký tự, có tên người nhận, tên chữ, đúng nghĩa, không sót chỗ điền', () => {
    expect(LONG.length).toBe(26);
    for (const { key, item, wish, lines } of CASES) for (const name of NAMES) for (const who of WHO) for (const title of TITLES) {
      const said = everySpeech({ item, wish: { ...wish, who, title }, name }, lines.length);
      // Đủ số câu khác nhau nghĩa là không câu nào bị bỏ vì quá dài.
      expect({ key, id: item.id, name, title, count: new Set(said).size }).toEqual({ key, id: item.id, name, title, count: lines.length });
      for (const speech of said) {
        const ok = speech.length <= MAX && speech.includes(`${title ? `${title} ` : ''}${name}`) && speech.includes(`${item.size === 1 ? 'chữ' : 'bức'} ${item.name}`)
          && (key === 'tang' || speech.includes(`nghĩa là ${item.meaning}`)) && !/[{}]|undefined| {2}|nhà cả nhà/.test(speech);
        expect({ speech, ok }).toEqual({ speech, ok: true });
      }
    }
  });
  it('không có từ cấm', () => {
    for (const { item, wish, lines } of CASES) for (const speech of everySpeech({ item, wish, name: 'Minh' }, lines.length)) {
      // "trăm năm hòa hợp" là nghĩa từ điển của Bách Niên Hảo Hợp, không phải nhắc năm nào.
      expect({ speech, bad: bannedIn(speech.replace(byId.get('bach-nien-hao-hop').meaning, '')) }).toEqual({ speech, bad: [] });
    }
    for (const [where, line] of ALL) expect({ where, line, bad: bannedIn(line) }).toEqual({ where, line, bad: [] });
  });
  it('bộ lọc từ cấm bắt được câu sai', () => {
    for (const bad of ['Chữ này linh lắm', 'Năm nay phát tài', 'Mong mẹ mau khỏi bệnh', 'Tặng quà cho ông', 'Tuổi Dần hợp chữ này', 'Tổ tiên phù hộ']) expect({ bad, caught: bannedIn(bad).length > 0 }).toEqual({ bad, caught: true });
  });
  it('nhà có tang: luôn chia buồn, không chúc vui, không giải nghĩa chữ', () => {
    for (const line of KHO.TANG) expect({ line, ok: line.includes('chia buồn'), bad: /chúc|vui|mừng|cười|\{nghia\}/iu.test(line) }).toEqual({ line, ok: true, bad: false });
    for (const line of [...KHO.OM, ...KHO.MO_DAU.sad, ...KHO.CAM_ON_QUA]) expect({ line, bad: /chúc|vui|mừng|cười/iu.test(line) }).toEqual({ line, bad: false });
  });
});

describe('độ dài và chỗ điền từng loại', () => {
  it('phần chúc và câu mở đầu tối đa 60 ký tự', () => {
    for (const line of [...Object.values(KHO.CHU).flat(), ...KHO.OM]) {
      const text = fill(line, { ai: 'Trần Bảo Anh' });
      expect({ text, ok: text.length <= 60 && !/^\{ai\}/.test(line) }).toEqual({ text, ok: true });
    }
    for (const line of Object.values(KHO.MO_DAU).flat()) expect({ line, ok: line.length <= 60 }).toEqual({ line, ok: true });
  });
  it('câu đầy đủ viết "chữ {chu}" chữ thường, để bức nhiều chữ tự đổi thành "bức"', () => {
    for (const [key, lines] of Object.entries(FULL)) for (const line of lines) expect({ key, line, ok: line.includes('chữ {chu}') && !line.includes('Chữ {chu}') && line.includes('{ten}') }).toEqual({ key, line, ok: true });
  });
  it('cảm ơn quà có tên và quà, câu nào cũng đủ ngắn', () => {
    for (const line of KHO.CAM_ON_QUA) for (const qua of QUA) {
      const text = fill(line, { ten: LONG, qua });
      expect({ text, ok: text.length <= MAX && text.includes(LONG) && text.includes(qua) }).toEqual({ text, ok: true });
    }
    for (const line of [...KHO.MOI, ...KHO.KE.map(({ text }) => text), ...KHO.CAM_ON_TIM, ...KHO.DAP_LOI_CHUC]) expect({ line, ok: line.length <= MAX && !/[{}]/.test(line) }).toEqual({ line, ok: true });
  });
  it('kể chữ và tặng cả phòng trỏ đúng mục, lời gọi đúng tên chữ', () => {
    for (const { id, text } of KHO.KE) expect({ text, ok: text.includes(byId.get(id)?.name) }).toEqual({ text, ok: true });
    for (const [kind, list] of Object.entries(KHO.CA_PHONG)) list.forEach(({ id, gift }, turn) => {
      expect(theme.announce(kind, [], turn).item.id).toBe(id);
      const name = byId.get(id).name;
      const named = /(?:[Cc]hữ|[Bb]ức) \p{Lu}/u.test(gift) ? gift.includes(name) : true;
      expect({ gift, ok: named && gift.length <= MAX }).toEqual({ gift, ok: true });
    });
  });
});

describe('nguồn từ điển', () => {
  it('45 mục đều có source trỏ đúng chữ', () => {
    expect(ITEMS.length).toBe(45);
    for (const { id, han, source } of ITEMS) expect({ id, ok: /^https:\/\//.test(source) && decodeURIComponent(source).endsWith(`/${han}`) }).toEqual({ id, ok: true });
  });
});
