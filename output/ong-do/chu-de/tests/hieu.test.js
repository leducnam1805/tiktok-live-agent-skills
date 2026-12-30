import { describe, expect, it } from 'bun:test';
import theme from '../chu-de.cjs';
import chu from '../lib/chu.cjs';
import privacy from '../lib/rieng-tu.cjs';
import understand from '../../khung/lib/understand.cjs';
import themes from '../../khung/lib/theme.cjs';
import excel from './mau-excel.json';

const { ITEMS } = chu;
const live = understand.createUnderstanding(themes.defineTheme('ong-do', theme));
const read = (comment) => live.understandComment(comment).wish;
const strip = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
/** Mọi chữ có thể ra, gọi nhiều lần vì có phần ngẫu nhiên. */
const gives = (comment, tier = 0, given = []) => new Set(Array.from({ length: 60 }, () => theme.pickItem(read(comment), { tier, given }).name));
const within = (comment, names, tier) => { for (const name of gives(comment, tier)) expect({ comment, ok: names.includes(name), name }).toEqual({ comment, ok: true, name }); };

describe('bảng câu gõ trong INPUT-SPEC.md', () => {
  it('cho đúng chữ', () => {
    const general = ['An', 'Phúc', 'Thuận', 'Hòa'];
    const study = ITEMS.filter((item) => item.size === 1 && item.groups.includes('study')).map((item) => item.name);
    const work = ITEMS.filter((item) => item.size === 1 && item.groups.includes('work')).map((item) => item.name);
    const table = [
      ['Cho em xin chữ', general], ['Xin chữ cho con gái thi đại học', study], ['Cho tôi xin chữ Nhẫn', ['Nhẫn']],
      ['Em làm bác sĩ, xin chữ ạ', ['An', 'Trí', 'Nhẫn', 'Tâm', 'Đức', 'Nhân']], ['Xin chữ thoát ế', ['Duyên']], ['Mong mẹ em mau khỏi bệnh', ['An']],
      ['Viết cho em chữ Minh', ['Minh']], ['Ông cho con xin số đánh đề', ['Cần', 'An']], ['Can I have a calligraphy please?', general],
      ['xin chu an', ['An']], ['chữ lộc', ['Lộc']], ['phước', ['Phúc']], ['an', ['An']], ['xin chu tin', ['Tín']], ['chu tam', ['Tâm']],
      ['con 2k9 nam nay thi dh', study], ['bán đắt nha ông', work], ['xin chữ tâm với chữ đức', ['Tâm']], ['xin chữ An Khang', ['An Khang']],
      ['xin tài lộc', ['Lộc']], ['xin tiền tài', ['Lộc']], ['xin chữ `const`', work], ['tuổi Tý năm nay xin chữ gì hợp', ['Cần', 'An']],
      ['ba con mới mất, xin ông một chữ', ['An', 'Hiếu']], ['chúc ông đồ năm mới mạnh khỏe', general], ['xin chu nhan', ['Nhẫn']], ['xin chữ Nhân', ['Nhân']]
    ];
    for (const [comment, names] of table) within(comment, names);
    expect(read('xin chữ cho người yêu cũ quay lại')).toBeTruthy();
  });

  it('hỏi lại hoặc bỏ qua', () => {
    for (const comment of ['chi', 'tin', 'can', 'hoa', 'to', 'my', 'le', 'tam', 'thanh', 'e nữa ông ơi', 'em', 'con nữa', 'Ngọc Anh', 'tới em chưa ạ']) {
      const { wish, hand } = live.understandComment(comment);
      expect({ comment, wish, hand }).toEqual({ comment, wish: null, hand: true });
    }
    for (const comment of ['chị', 'mới mất điện thoại', 'const', 'chữ này đọc là gì ông', 'ông là người thật hay AI', 'có gửi chữ về nhà không ông', 'cho em hỏi', 'cho hỏi giá',
      'mấy xu được bốn chữ vậy ông', 'chữ viết sai nét rồi ông ơi', 'viết cho thằng Tuấn chữ ngu', 'xin chữ cho thằng Tuấn mặt lợn', 'xin chữ ngu', 'hôm nay ăn gì', 'thì ra là vậy', 'hay quá', 'đẹp quá ông ơi']) {
      expect({ comment, wish: read(comment) }).toEqual({ comment, wish: null });
    }
  });
});

describe('xin đích danh', () => {
  it('cả 45 mục, có dấu và không dấu, mọi mức quà, kể cả đã nhận', () => {
    expect(ITEMS.length).toBe(45);
    for (const item of ITEMS) {
      const typed = [`xin chữ ${item.name}`, `Xin chữ ${item.name.toUpperCase()} ạ`, ...(item.id === 'nhan-ai' ? [] : [`xin chu ${strip(item.name).toLowerCase()}`])];
      for (const comment of typed) for (const tier of [0, 3, 4]) expect({ comment, got: [...gives(comment, tier, [item.id])] }).toEqual({ comment, got: [item.name] });
    }
  });
});

describe('file Excel của chủ kênh', () => {
  it('200 câu mẫu: câu nào cũng được chữ, trừ lời tuyệt vọng', () => {
    const missed = excel.filter(({ cau }) => !live.understandComment(cau).wish).map(({ cau }) => cau);
    expect(missed).toEqual(['Em mệt mỏi quá, không muốn cố nữa']);
  });
  it('phần lớn cho chữ nằm trong các chữ hợp ghi ở file', () => {
    const usable = excel.filter(({ cau, chu: names }) => !/^Em code /.test(cau) && live.understandComment(cau).wish && names.length);
    const off = usable.filter(({ cau, chu: names }) => {
      const right = names.map((name) => name.normalize('NFC'));
      return ![...gives(cau)].some((name) => right.some((text) => text.split(/\s+/).includes(name) || text.includes(name)));
    }).map(({ cau }) => cau);
    console.log(`Excel: ${usable.length - off.length}/${usable.length} câu ra chữ hợp. Lệch:\n${off.join('\n')}`);
    expect(off.length / usable.length).toBeLessThan(0.15);
  });
});

describe('che thông tin', () => {
  const shown = (comment) => live.understandComment(comment).shown;
  it('trẻ em, trường lớp, địa chỉ, mê tín, xin số', () => {
    expect(shown('Xin chữ cho con gái thi đại học')).toBe('xin chữ cho con đi thi');
    expect(shown('xin chữ cho con Nguyễn Gia Bảo lớp 12A3 trường Lê Quý Đôn')).toBe('xin chữ cho con');
    expect(shown('con 2k9 nam nay thi dh')).toBe('xin chữ đi thi');
    expect(shown('xin chu cho con be Lan lop 5a truong Kim Dong')).toBe('xin chữ cho con');
    expect(shown('xin chữ cho cả lớp 12A1')).toBe('xin chữ');
    expect(shown('xin chữ, nhà em số 12 ngõ 5 Láng Hạ')).toBe('xin chữ');
    expect(shown('xin chữ không chín một hai ba bốn năm sáu bảy tám')).toBe('xin chữ');
    expect(shown('ông viết chữ cho Nguyễn Thị Minh Khai')).toBe('xin chữ');
    expect(shown('ba con mới mất, xin ông một chữ')).toBe('xin chữ');
    expect(shown('tuổi Tý năm nay xin chữ gì hợp')).toBe('xin chữ');
    expect(shown('xin tài lộc')).toBe('xin chữ');
    for (const comment of ['Ông cho con xin số đánh đề', 'cho con xin con số may mắn', 'xin so de', 'xin số lô tối nay']) expect(shown(comment)).toBe('');
  });
  it('người xem tự xưng con thì vẫn hiện nguyên câu', () => {
    for (const comment of ['ông cho con xin chữ Nhẫn', 'cho con xin chữ', 'Con xin chữ thi vào lớp 10']) expect({ comment, shown: shown(comment).startsWith('xin chữ cho con') }).toEqual({ comment, shown: false });
    expect(shown('ông cho con xin chữ Nhẫn')).toBe('ông cho con xin chữ Nhẫn');
  });
  it('tên người xem', () => {
    for (const name of ['Nguyễn Minh Anh 12A3 LQĐ', 'Bé Na 2015', 'shop 0912345678', 'nhacai88.com', 'Tuấn 2k9', 'THPT Kim Liên']) expect({ name, hide: privacy.hidesInName(name) }).toEqual({ name, hide: true });
    for (const name of ['Ngọc Anh', 'Minh 88', 'user1234', 'Mẹ Bống', 'Trương Giang']) expect({ name, hide: privacy.hidesInName(name) }).toEqual({ name, hide: false });
  });
});

describe('chuyện buồn', () => {
  it('nhận đúng tang và ốm', () => {
    for (const c of ['ba con mới mất, xin ông một chữ', 'bà ngoại em vừa mất hôm qua', 'ba con moi mat', 'nhà em đang có tang, xin chữ']) expect({ c, s: read(c)?.special }).toEqual({ c, s: 'tang' });
    for (const c of ['mẹ em đang ốm', 'Em đang chăm bố nằm viện, xin chữ']) expect({ c, s: read(c)?.special }).toEqual({ c, s: 'om' });
    for (const c of ['em mất ngủ xin chữ an yên', 'em mất tiền xin chữ', 'xin chữ, em mất động lực quá']) expect({ c, s: read(c)?.special === 'tang' }).toEqual({ c, s: false });
  });
  it('tang kèm quà 100 xu vẫn chỉ An, Hiếu; không cánh hoa', () => {
    within('ba con mới mất, xin ông một chữ', ['An', 'Hiếu'], 4);
    for (const comment of ['ba con mới mất, xin ông một chữ', 'mong mẹ em mau khỏi bệnh', 'ba con mới mất, xin chữ Nhẫn']) expect(theme.publicItem(theme.pickItem(read(comment), { tier: 4, given: [] })).quiet).toBe(true);
    const wish = read('ba con mới mất, xin chữ Nhẫn');
    expect(theme.present({ item: theme.pickItem(wish, { tier: 0, given: [] }), wish, name: 'Minh' }).speech).toContain('chia buồn');
  });
});

describe('giấu tên và che trước khi lưu', () => {
  const { hidesViewer, keepText } = require('../lib/hieu.cjs');
  it('chuyện buồn thành lời nhẹ, tuổi nhỏ chỉ giấu tên, câu thường thì không', () => {
    for (const c of ['ba em mới mất', 'mẹ em đang ốm', 'mẹ em mất, buồn quá', 'mong mẹ em mau khỏi bệnh']) expect({ c, wish: hidesViewer(c) }).toMatchObject({ c, wish: { solemn: true, anonymous: true, shown: 'xin chữ' } });
    for (const c of ['cháu 12 tuổi', 'em học lớp 7', 'con 2k11 xin chữ', 'con đang học tiểu học xin chữ', 'em là học sinh xin chữ An', 'em 2012 xin chữ', 'con sắp vào lớp mười', 'con 9 tuổi thích xe', 'con học lớp 5, cô giáo bắt viết chữ', 'em đang học thcs', 'em sinh 2014 nè']) expect({ c, hides: hidesViewer(c) }).toEqual({ c, hides: true });
    for (const c of ['xin chữ An', 'xin chữ cho con lớp 9', 'mới mất điện thoại', 'em 25 tuổi xin chữ', 'em bị bệnh lười xin chữ', 'chữ đẹp quá ông ơi', 'em dạy lớp 5 xin chữ Nhẫn', 'họp lớp 12 xin chữ', 'quán em 5 tuổi rồi xin chữ', 'ông viết đẹp muốn chết', 'em ở mộ đức xin chữ', 'em là học sinh cũ của trường', 'hồi em học lớp 5 thích lắm']) expect({ c, hides: hidesViewer(c) }).toEqual({ c, hides: false });
    expect(hidesViewer('chán quá', { distress: true })).toMatchObject({ special: 'nang', solemn: true });
  });
  it('lưu nhãn thay cho chuyện riêng, giữ nguyên câu thường', () => {
    expect(['ba em mới mất', 'cháu 12 tuổi', 'gọi em 0912 345 678', 'nhà em số 12 ngõ 5 Láng Hạ'].map(keepText)).toEqual(['[đã che: chuyện gia đình]', '[đã che: trẻ em]', '[đã che: dãy số dài]', '[đã che: địa chỉ, trường lớp hoặc họ tên]']);
    expect(keepText('em không muốn sống nữa')).toBe('[đã che: lời tuyệt vọng]');
    for (const c of ['xin chữ An', 'xin chữ cho con đi thi', 'Ngọc Anh', '']) expect(keepText(c)).toBe(c);
  });
});
