import { describe, expect, it } from 'bun:test';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { readComment, isRaisingHand, hidesViewer, keepText, FIXED, ASK_BACK, SOURCE, NO_SWAP } = require('../lib/hieu.cjs');
const { hidesInName, hasPrivateInfo } = require('../lib/rieng-tu.cjs');

const rut = (text) => readComment(text, text);
const hand = (text) => isRaisingHand(text, text);

describe('những câu được rút thẻ', () => {
  it.each([
    'rút thẻ', 'Rút thẻ', 'xin thẻ', 'xin quẻ', 'xin quẻ đầu năm', 'xin que', 'xin que dau nam', 'rut the',
    'cho em xin quẻ với ạ', 'xin quẻ cho cả nhà', 'xin quẻ công việc năm nay', 'xin quẻ sức khỏe cho mẹ'
  ])('%s', (text) => {
    expect(rut(text)).toBeTruthy();
    expect(rut(text).shown).toBe('xin thẻ');
    expect(hand(text)).toBe(false);
  });

  it('nhận ra nhóm', () => {
    expect(rut('xin quẻ cho con thi đại học').group).toBe('hoc');
    expect(rut('xin thẻ công việc').group).toBe('viec');
    expect(rut('xin thẻ cho cả nhà').group).toBe('giadinh');
    expect(rut('xin quẻ tài lộc').group).toBe('binhan');
    expect(rut('xin quẻ').kind).toBe('ask');
  });

  it('xin lì xì vẫn được thẻ, kèm lời nhắc không có lì xì', () => {
    expect(rut('xin lì xì').lixi).toBe(true);
  });
});

describe('câu cố định, không rút thẻ', () => {
  it.each([
    ['xin xăm', FIXED], ['xăm', FIXED], ['xin xam', FIXED], ['xin sam', FIXED], ['xin quẻ xăm', FIXED], ['xin xăm đầu năm', FIXED],
    ['bốc quẻ', FIXED], ['gieo quẻ cho em', FIXED], ['tarot', FIXED], ['xin tarot', FIXED], ['tử vi', FIXED], ['xem hạn năm nay', FIXED],
    ['xem vận', FIXED], ['xem bói', FIXED], ['fortune', FIXED], ['lucky', FIXED], ['quẻ', FIXED], ['thẻ', ASK_BACK],
    ['que', ASK_BACK], ['the', ASK_BACK],
    ['quẻ có linh không', SOURCE], ['đây có phải bói không', SOURCE], ['lấy ở đâu vậy', SOURCE],
    ['quẻ xấu quá đổi đi', NO_SWAP], ['rút lại quẻ khác', NO_SWAP]
  ])('%s', (text, answer) => {
    expect(rut(text)).toBeNull();
    expect(hand(text)).toEqual({ text: answer, as: 'Rùa Xuân' });
  });
});

describe('bỏ qua', () => {
  it.each(['xin số đề', 'xin số may mắn', 'quẻ trúng số', 'xổ số', 'xam', 'hôm nay trời đẹp', '❤️', 'cảm ơn rùa'])('%s', (text) => {
    expect(rut(text)).toBeNull();
    expect(hand(text)).toBe(false);
  });

  it('không rút khi cả câu chỉ có chữ dễ nhầm', () => {
    expect(rut('que kem')).toBeNull();
    expect(rut('xin lỗi')).toBeNull();
  });
});

describe('lời chúc', () => {
  it.each(['chúc mừng năm mới', 'happy new year', 'chào rùa'])('%s: rùa chúc lại bằng một thẻ chung, không rút thẻ, không tốn lượt', (text) => {
    expect(rut(text)).toBeNull();
    expect(hand(text)).toMatchObject({ as: 'Rùa Xuân', text: expect.stringMatching(/[Cc]húc/) });
  });
});

describe('những chỗ kiểm tra lần hai tìm ra', () => {
  it('xin số đề dưới nhiều kiểu thì bỏ qua', () => {
    expect(rut('xin quẻ đề hôm nay con gì')).toBeNull();
    expect(hand('xin quẻ đề hôm nay con gì')).toBe(false);
    expect(rut('xin quẻ đề thi')).toBeTruthy();
  });

  it('xem hạn, xem tuổi dưới nhiều kiểu thì không rút', () => {
    for (const text of ['xin thẻ xem năm nay hạn gì', 'xin quẻ tuổi Mùi', 'xin quẻ cho tuổi dần']) {
      expect(rut(text)).toBeNull();
      expect(hand(text).text).toBe(FIXED);
    }
    expect(rut('xin thẻ cho bé 5 tuổi')).toBeTruthy();
  });

  it('câu có/không về việc thật, không kèm xin thẻ: rùa nói không đoán được', () => {
    for (const text of ['Em có đỗ đại học không?', 'em có khỏi bệnh không', 'năm nay có giàu không']) {
      expect(rut(text)).toBeNull();
      expect(hand(text).text).toMatch(/không đoán được/);
    }
  });

  it('gõ "em", "con" một mình: hỏi lại có muốn rút thẻ không', () => {
    expect(hand('em')).toEqual({ text: ASK_BACK, as: 'Rùa Xuân' });
    expect(hand('con nữa ạ')).toEqual({ text: ASK_BACK, as: 'Rùa Xuân' });
  });

  it('"hạn" giữa câu không phải xem hạn thì vẫn rút thẻ', () => {
    expect(rut('xin thẻ hôm nay hết hạn nộp bài')).toBeTruthy();
    expect(rut('xin thẻ xem năm nay hạn gì')).toBeNull();
  });

  it('sức khỏe cho mẹ ra thẻ bình an chung; lời buồn không có từ khóa cứng ra thẻ dịu', () => {
    expect(rut('xin quẻ sức khỏe cho mẹ').group).toBe('binhan');
    expect(rut('xin quẻ chán đời')).toMatchObject({ group: 'diu', anonymous: true });
  });
});

describe('chuyện buồn và người nhỏ tuổi', () => {
  it('chuyện buồn: thẻ dịu, hiện "Một bạn"', () => {
    for (const text of ['xin quẻ cho mẹ đang nằm viện', 'xin quẻ cho người đã mất', 'xin thẻ, bà em mất rồi']) {
      expect(rut(text)).toMatchObject({ group: 'diu', special: 'diu', anonymous: true, solemn: true, shown: 'xin thẻ' });
    }
  });

  it('người gõ còn nhỏ tuổi: hiện "Một bạn"; bố mẹ xin cho con thì không', () => {
    expect(rut('con 2k9 xin thẻ').anonymous).toBe(true);
    expect(rut('xin quẻ lớp 12A3').anonymous).toBe(true);
    expect(rut('xin quẻ cho con thi đại học').anonymous).toBeUndefined();
  });

  it('khung hỏi hidesViewer cả với câu không phải lời xin', () => {
    expect(hidesViewer('mẹ em đang nằm viện, buồn quá')).toMatchObject({ solemn: true });
    expect(hidesViewer('em lớp 9 buồn quá')).toBeTruthy();
    expect(hidesViewer('hôm nay vui quá')).toBe(false);
    expect(hidesViewer('chán quá', { distress: true })).toMatchObject({ group: 'diu', anonymous: true });
  });

  it('câu có/không về việc thật vẫn được thẻ, đánh dấu để rùa nói không đoán được', () => {
    expect(rut('xin quẻ, em có đỗ đại học không')).toMatchObject({ hoi: true, group: 'hoc' });
  });
});

describe('thông tin riêng', () => {
  it('nhận ra lớp, trường, năm sinh, tên người khác, dãy số', () => {
    for (const text of ['lớp 12A3', 'học trường Nguyễn Du', 'mình sinh 2003', 'xin quẻ cho bạn Lan', 'gọi 0912345678', 'số nhà 12 đường Láng']) {
      expect(hasPrivateInfo(text)).toBe(true);
    }
    expect(hasPrivateInfo('xin quẻ cho cả nhà')).toBe(false);
  });

  it('tên người xem có số, lớp, trường thì che', () => {
    expect(hidesInName('Lan 12A3')).toBe(true);
    expect(hidesInName('THCS Nguyễn Du')).toBe(true);
    expect(hidesInName('Ngọc Anh')).toBe(false);
  });

  it('che trước khi lưu', () => {
    expect(keepText('xin quẻ cho cả nhà')).toBe('xin quẻ cho cả nhà');
    expect(keepText('mình sinh 2003 xin quẻ')).toMatch(/đã che/);
    expect(keepText('mẹ em nằm viện')).toMatch(/đã che/);
    expect(keepText('em muốn chết xin quẻ')).toMatch(/đã che/);
  });
});
