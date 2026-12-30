import { describe, expect, it } from 'bun:test';
import KHO from '../lib/kho-loi.cjs';
import soan from '../lib/soan-loi.cjs';
import so from '../lib/doc-so.cjs';
import tinh from '../lib/tinh.cjs';
import K from '../lib/tu-khoa.cjs';
import loc from '../../khung/lib/moderation.cjs';
import comments from '../../khung/lib/comment-text.cjs';

const { fillIn, present, pickItem, MAX } = soan;
const longest = (items) => items.reduce((best, item) => (item.length > best.length ? item : best), '');
const TEN = 'Nguyễn Hoàng Phương Uyên X'; // 26 ký tự
const QUE = longest([...tinh.CODE_OF.values(), ...tinh.FAMOUS.map(({ name }) => name)]);
const SO = longest(['00000', '31-12', '25-12', '24-12', '21-11'].map(so.readNumber));
const QUA = '99 chiếc vương miện nhỏ';
const fill = (line) => fillIn(line, { ten: TEN, que: QUE, so: SO, qua: QUA });

const GROUPS = ['road', 'trade', 'exam', 'love', 'family', 'health', 'newcar', 'work'];
const rooms = Object.values(KHO.CA_PHONG).flat();
const tree = (key) => Object.entries(KHO[key]).flatMap(([id, lines]) => lines.map((line) => [`${key}.${id}`, line]));
const flat = (key) => KHO[key].map((line) => [key, line]);
const mong = GROUPS.flatMap((group) => KHO.MONG[group].map(({ ly }) => [`MONG.${group}`, ly]));
/** Mọi câu trong kho, kèm nơi để. */
const ALL = [
  ...['CAP', 'CHU_SO', 'DANG', 'CHUC_MONG', 'MO_LOI', 'TINH_HUONG', 'MO_DAU'].flatMap(tree), ...mong,
  ...['CHUC', 'NHAC_QUE', 'MOI', 'BIEN_MAU', 'CAM_ON_QUA', 'CAM_ON_TIM'].flatMap(flat),
  ...rooms.flatMap(({ text, gift }) => [['CA_PHONG', text], ['CA_PHONG', gift]])
];
const wordsOf = (text) => comments.normalizeWords(text);
const has = (text, phrases) => phrases.filter((phrase) => ` ${wordsOf(text)} `.includes(` ${phrase} `));
const failing = (rows, bad) => rows.filter(([, line]) => bad(line)).map(([where, line]) => `${where}: ${line}`);

describe('đủ số lượng', () => {
  const least = (lines, count) => expect(lines.length).toBeGreaterThanOrEqual(count);
  it('câu vui về số', () => {
    for (const pair of ['68', '86', '39', '79', '49', '53', '69', '78']) expect(Object.keys(KHO.CAP)).toContain(pair);
    expect(Object.keys(KHO.CAP).length).toBeGreaterThanOrEqual(25);
    for (const [pair, lines] of Object.entries(KHO.CAP)) {
      const need = ['68', '86', '39', '79'].includes(pair) ? 12 : 5;
      expect({ pair, enough: lines.length >= need }).toEqual({ pair, enough: true });
    }
    for (const digit of '0123456789') least(KHO.CHU_SO[digit], 5);
    for (const id of ['nguquy', 'tuquy', 'tien', 'lui', 'ganh', 'lap', 'namsinh', 'ngay']) least(KHO.DANG[id], 5);
  });
  it('điều mong: 10 số khác nhau mỗi nhóm', () => {
    for (const group of GROUPS) {
      expect(new Set(KHO.MONG[group].map((item) => item.so)).size).toBe(10);
      expect(KHO.MONG[group].length).toBe(10);
      for (const { so: digits } of KHO.MONG[group]) expect(digits).toMatch(/^\d{4,5}$/);
      least(KHO.CHUC_MONG[group], 4);
    }
    expect(KHO.MONG.trade.filter((item) => /68|86/.test(item.so))).toEqual([]);
  });
  it('các loại còn lại', () => {
    least(KHO.CHUC, 40); least(KHO.MO_LOI.que, 15); least(KHO.MO_LOI.tron, 12); least(KHO.NHAC_QUE, 6);
    for (const id of ['tang', 'om', 'menh', 'cap', 'mau', 'xui']) least(KHO.TINH_HUONG[id], 5);
    for (const id of ['plain', 'road', 'exam', 'love', 'sad']) least(KHO.MO_DAU[id], 4);
    least(KHO.MOI, 12); least(KHO.BIEN_MAU, 12); least(KHO.CAM_ON_QUA, 8); least(KHO.CAM_ON_TIM, 6);
    least(KHO.CA_PHONG.tang, 6); least(KHO.CA_PHONG.chao, 3); least(KHO.CA_PHONG.khep, 3);
  });
  it('sổ tay: bốn chữ số, không trùng, không số nhạy cảm hay đuôi hay bị gán với lô đề', () => {
    least(KHO.SO_TAY, 40);
    expect(new Set(KHO.SO_TAY).size).toBe(KHO.SO_TAY.length);
    for (const digits of KHO.SO_TAY) {
      expect(digits).toMatch(/^\d{4}$/);
      expect({ digits, bad: /(?:38|39|78|79|68|86|49|53|69|(\d)\1)$/.test(digits) || KHO.NHAY_CAM.some((run) => digits.includes(run)) }).toEqual({ digits, bad: false });
    }
    for (const { so: digits } of [...Object.values(KHO.MONG).flat(), ...rooms]) expect({ digits, bad: KHO.NHAY_CAM.some((run) => digits.includes(run)) }).toEqual({ digits, bad: false });
  });
});

describe('không lặp', () => {
  it('không câu nào trùng, không câu nào chỉ khác một hai từ', () => {
    // "lộc phát" và "phát lộc" cùng những chữ ấy, nhưng dành cho hai con số khác nhau.
    const rows = ALL.filter(([, line]) => !line.includes('ân gian')).map(([where, line]) => ({ where, line, set: wordsOf(line).split(' ') }));
    const close = [];
    for (let i = 0; i < rows.length; i++) for (let j = i + 1; j < rows.length; j++) {
      const extra = (a, b) => a.set.filter((word) => !b.set.includes(word)).length;
      const same = rows[i].where === rows[j].where;
      const short = [rows[i], rows[j]].some(({ where }) => /^(?:MO_LOI|CAM_ON_QUA)/.test(where)); // câu gần như chỉ có chỗ trống: cùng loại mới so
      if (short && !same) continue;
      if (Math.max(extra(rows[i], rows[j]), extra(rows[j], rows[i])) <= (short ? 1 : 2)) close.push(`${rows[i].line} | ${rows[j].line}`);
    }
    expect(new Set(ALL.map(([, line]) => line)).size).toBe(ALL.length);
    expect(close).toEqual([]);
  });
});

describe('độ dài với tên, quê và số dài nhất', () => {
  it('từng câu tối đa 160 ký tự, câu trong khung thoại tối đa 45', () => {
    expect(TEN.length).toBe(26);
    expect(failing(ALL, (line) => fill(line).length > MAX)).toEqual([]);
    expect(failing(tree('MO_DAU'), (line) => line.length > 45)).toEqual([]);
  });
  it('mở lời dài nhất vẫn còn chỗ cho mọi lời chúc không nhắc lại tên', () => {
    const wishes = [...KHO.CHUC, ...Object.values(KHO.CHUC_MONG).flat()].filter((line) => !line.includes('{ten}'));
    expect(wishes.length).toBeGreaterThanOrEqual(60);
    for (const opening of [...KHO.MO_LOI.que, ...KHO.MO_LOI.tron]) {
      expect({ opening, long: wishes.filter((wish) => `${fill(opening)} ${wish}`.length > MAX) }).toEqual({ opening, long: [] });
    }
  });
  it('tên và quê thường gặp thì ít nhất 95% lời ghép giữ đủ mở lời, câu vui và lời chúc', () => {
    const usual = (line) => fillIn(line, { ten: 'Tuấn Kiệt', que: 'Đà Nẵng', so: 'sáu tám sáu tám' });
    const sizes = (lines) => lines.map((line) => usual(line).length);
    const fun = [...Object.values(KHO.CAP).flat(), ...Object.values(KHO.CHU_SO).flat(), ...Object.values(KHO.DANG).flat(), ...mong.map(([, line]) => line)];
    const closings = sizes([...KHO.CHUC, ...Object.values(KHO.CHUC_MONG).flat()]);
    const all = sizes([...KHO.MO_LOI.que, ...KHO.MO_LOI.tron]).flatMap((a) => sizes(fun).flatMap((b) => closings.map((c) => a + b + c + 2)));
    expect(all.filter((length) => length <= MAX).length / all.length).toBeGreaterThanOrEqual(0.95);
  });
  it('lời ghép thật không bị cắt giữa câu, không còn chỗ trống', () => {
    const wishes = [
      { digits: '6868' }, { digits: '88888', code: '72', place: QUE }, { digits: '20-11', form: 'ngay' }, { digits: '1998', form: 'namsinh' }, { digits: '1975' }, {},
      { digits: '6868', group: 'trade' }, ...GROUPS.map((group) => ({ group })), ...GROUPS.map((group) => ({ group, digits: '2580' })),
      ...['tang', 'om', 'nang', 'menh', 'cap', 'mau', 'xui'].map((special) => ({ special }))
    ];
    for (const wish of wishes) for (const name of [TEN, 'Lan', 'Một bạn']) for (let i = 0; i < 40; i++) {
      const { speech } = present({ item: pickItem(wish), wish, name });
      expect({ speech, ok: speech.length <= MAX && /[.?]$/.test(speech) && !/[{}\d★]|undefined| {2}/.test(speech) }).toEqual({ speech, ok: true });
      if (wish.group === 'trade') expect(speech).not.toMatch(/lộc/);
      expect(loc.moderate(speech)).toBeNull();
    }
  });
});

describe('an toàn', () => {
  it('không dính bộ lọc chung, từ lô đề, biển giả, mua bán', () => {
    expect(failing(ALL, (line) => loc.moderate(fill(line)))).toEqual([]);
    expect(failing(ALL, (line) => [K.GAMBLING, K.FAKE_PLATE, K.BUYING, K.INSULT, K.REGION_JAB].some((pattern) => pattern.test(wordsOf(line))))).toEqual([]);
  });
  it('không hứa hẹn, không mê tín, không nhắc cơ quan', () => {
    const banned = ['may mắn', 'vận may', 'hên', 'phát tài', 'giàu', 'tiền', 'trúng', 'thần tài', 'thần', 'linh', 'số đẹp', 'số xấu', 'phù hộ', 'chắc đậu', 'chắc đỗ', 'khỏi bệnh', 'công an', 'cảnh sát', 'follow', 'xu', 'sh', 'dân'];
    expect(failing(ALL, (line) => has(line.replace(/dân gian/gi, ''), banned).length)).toEqual([]);
    expect(failing(ALL.filter(([where]) => where !== 'CAM_ON_QUA'), (line) => has(line, ['quà', 'tặng quà']).length)).toEqual([]);
  });
  it('chỉ 68 và 86 được nói là dân gian', () => {
    expect(failing(ALL.filter(([where]) => !['CAP.68', 'CAP.86'].includes(where)), (line) => /dân gian|ca dao|người xưa|lộc|phát/i.test(line))).toEqual([]);
  });
  it('chuyện buồn: không tên, không con số, không đùa', () => {
    const sad = tree('TINH_HUONG').filter(([where]) => /tang|om/.test(where)).concat(tree('MO_DAU').filter(([where]) => where.endsWith('sad')));
    expect(sad.length).toBeGreaterThanOrEqual(14);
    expect(failing(sad, (line) => /[{}\d]/.test(line) || has(line, ['số', 'không không', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'vui', 'mất', 'bệnh', 'ốm', 'đọc vui']).length)).toEqual([]);
  });
  it('xin cặp thì hẹn đúng mười phút, biển mẫu nói rõ của tiệm, lời mời hỏi quê', () => {
    expect(failing(tree('TINH_HUONG').filter(([where]) => where.endsWith('cap')), (line) => !line.includes('mười phút'))).toEqual([]);
    expect(failing(flat('BIEN_MAU'), (line) => !line.includes('tiệm'))).toEqual([]);
    expect(failing(flat('MOI'), (line) => !/quê|tỉnh/.test(line))).toEqual([]);
  });
  it('số tận cùng bằng "không" thì không dính vào chữ sau thành câu phủ định', () => {
    expect(failing(ALL.filter(([, line]) => line.includes('{so}')), (line) => !/\{so\}(?:[.,]| (?:đây|nè|nha|này|của|cho)(?= |[.,]))/.test(line))).toEqual([]);
  });
  it('chỗ trống đúng loại, không chữ số, không gạch ngang dài', () => {
    const allowed = (where) => (where === 'CAM_ON_QUA' ? ['ten', 'qua'] : where === 'MO_LOI.que' ? ['ten', 'que', 'so'] : /^MO_LOI|\.(?:cap|mau|xui)$/.test(where) ? ['ten', 'so'] : /^CHUC|\.menh$/.test(where) ? ['ten'] : []);
    for (const [where, line] of ALL) {
      expect({ where, line, extra: [...line.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).filter((key) => !allowed(where).includes(key)) }).toEqual({ where, line, extra: [] });
    }
    expect(failing(ALL, (line) => /[\d–—]/.test(line) || line !== line.normalize('NFC').trim() || !/[.?]$/.test(line))).toEqual([]);
    for (const line of KHO.MO_LOI.que) expect(line).toMatch(/(?=.*\{que\})(?=.*\{so\})/);
    for (const line of KHO.MO_LOI.tron) expect(line).toContain('{so}');
    for (const line of KHO.CAM_ON_QUA) expect(line).toMatch(/(?=.*\{ten\})(?=.*\{qua\})/);
  });
});
