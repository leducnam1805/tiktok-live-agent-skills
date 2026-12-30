import { describe, expect, it } from 'bun:test';
import hieu from '../lib/hieu.cjs';
import soan from '../lib/soan-loi.cjs';
import so from '../lib/doc-so.cjs';
import comments from '../../khung/lib/comment-text.cjs';

const read = (raw) => hieu.readComment(raw, raw);
const plate = (raw) => { const wish = read(raw); return wish && soan.pickItem(wish, { tier: 0 }).name; };
const hand = (raw) => hieu.isRaisingHand(raw, raw);

describe('xin gì ra đúng tấm đó', () => {
  const cases = {
    'xin biển Đà Nẵng 6868': '43-VUI 6868', '43 6868': '43-VUI 6868', '43 56789': '43-VUI 56789', 'xin biển 436868': '43-VUI 6868',
    '13 6868': '★-VUI 6868', '6868': '★-VUI 6868', 'bien 9999': '★-VUI 9999', '88888': '★-VUI 88888', 'xin biển 7': '★-VUI 7777',
    'xin biển 68': '★-VUI 6868', 'xin biển 113': '★-VUI 1113', '36': '★-VUI 3636', 'xin biển năm sinh 1998': '★-VUI 1998', '2k5': '★-VUI 2005',
    'xin biển ngày cưới 20/11': '★-VUI 20-11', 'biển ngũ quý 8': '★-VUI 88888', 'xin biển tứ quý 8': '★-VUI 8888', 'số tiến đi anh': '★-VUI 5678',
    'xin biển số gánh': '★-VUI 67876', 'xin số gánh': '★-VUI 67876', 'xin số 6868': '★-VUI 6868', 'xin biển 567.89': '★-VUI 56789',
    'xin biển sáu tám sáu tám': '★-VUI 6868', 'xin 5 số 9 Sài Gòn': '51-VUI 99999', 'xin biển Hà Nội 30': '30-VUI 3030',
    'xin biển Hà Nội 30 6868': '30-VUI 6868', 'xin biển Đà Lạt 1234': '49-VUI 1234', 'em ở Nghệ An xin biển 3737': '37-VUI 3737',
    'cho e xin cái biển hải phòng 1234': '15-VUI 1234',
    'cho xin 1 biển 3333': '★-VUI 3333', 'xin biển ngũ quý 9 đà nẵng': '43-VUI 99999', 'biển 39 39': '★-VUI 3939', 'tphcm 7979': '51-VUI 7979'
  };
  for (const [comment, name] of Object.entries(cases)) it(comment, () => expect(plate(comment)).toBe(name));

  it('chỉ nói quê thì đúng mã tỉnh', () => {
    const codes = { 'thanh hoa': '36', 'cho e bảng số sài gòn': '51', 'xin biển tỉnh 68': '68', 'dân 36 đây xin biển': '36', 'bien xe may nam dinh': '18' };
    for (const [comment, code] of Object.entries(codes)) expect({ comment, code: read(comment)?.code }).toEqual({ comment, code });
  });

  it('đúng điều mong, màu và loại xe', () => {
    expect(read('biển nào đi đường bình an').group).toBe('road');
    expect(read('bán đắt nha').group).toBe('trade');
    expect(read('xin biển Huế màu hồng').color).toBe('hong');
    expect(read('xin biển exciter đà nẵng màu nâu')).toMatchObject({ color: 'nau', vehicle: 'xemay' });
    expect(read('biển đỏ quân đội 6868').special).toBe('mau');
    expect(read('xin cặp biển cho em với người yêu').special).toBe('cap');
  });

  it('số đếm không thành số trên biển', () => {
    for (const comment of ['xin 1 biển', 'xin biển lần 3 rồi', 'xin 2 tấm biển']) expect({ comment, digits: read(comment)?.digits ?? '' }).toEqual({ comment, digits: '' });
  });

  it('xin số khác thì ra số khác, xem mệnh thì biển không số', () => {
    expect(plate('số 49 xui quá đổi giúp em')).not.toContain('4949');
    expect(plate('mệnh hỏa hợp số mấy')).toBe('★-VUI ★★★★');
  });
});

describe('chuyện riêng', () => {
  it('biển thật không để lại chữ số nào trên biển hay trong câu hiện', () => {
    for (const comment of ['59X1 234.56', '29A12345', '29a-1234', '29A 123.45 của em đẹp không', '29-H1 234.56', '29A - 123.45', '30G 567.89', '20K1 234.56', '51F-12345 đẹp không shop', 'xin biển 15h 12345', '29A/12345', '29A , 123.45', '29A🚗12345', '30k/567.89', '12345 29A', 'xe em 12345-29A']) {
      const wish = read(comment);
      expect({ comment, shown: wish.shown, digits: wish.digits, code: wish.code }).toEqual({ comment, shown: 'xin biển', digits: '', code: '' });
      expect(hieu.keepText(comment)).toBe('[đã che: biển số xe]');
      for (let i = 0; i < 60; i++) expect(['1234', '2345', '23456', '12345', '56789', '6789'].some((run) => soan.pickItem(wish).digits === run)).toBe(false);
    }
  });

  it('chuyện buồn, trẻ em, ngày sinh đủ thì ẩn tên', () => {
    for (const comment of ['xin biển cho ba em mới mất', 'xin biển cho mẹ đang ốm nặng', 'em 15 tuổi xin biển 6868', 'xin biển sinh 15/08/1998', 'xin biển năm sinh 2015', 'xin biển cho bé Na lớp 3A trường Kim Đồng']) {
      expect({ comment, wish: read(comment) }).toMatchObject({ comment, wish: { anonymous: true, shown: 'xin biển', digits: '' } });
      expect(hieu.keepText(comment)).toStartWith('[đã che');
    }
    expect(plate('xin biển cho ba em mới mất')).toContain('-NHỚ ');
    expect(plate('xin biển cho mẹ đang ốm nặng')).toContain('-THƯƠNG ');
  });

  it('số điện thoại và địa chỉ không lên biển', () => {
    for (const comment of ['xin biển 0912345678', 'xin biển 0912/345/678', 'xin biển (091) 234 5678', 'xin biển, nhà em số 12 ngõ 5 Láng Hạ', 'xin biển phòng 302']) {
      expect({ comment, wish: read(comment) }).toMatchObject({ comment, wish: { digits: '', shown: 'xin biển' } });
    }
    expect(hieu.keepText('xin biển Đà Nẵng 6868')).toBe('xin biển Đà Nẵng 6868');
  });
});

describe('không nhận nhầm', () => {
  const ignored = ['hôm nay đánh con gì anh', 'chot so', 'bach thu', 'soi cau', 'xin biển 68 đánh lô', 'xin số 68 đánh lô', 'số đề hôm nay', 'lo de', 'cho em con lô', 'về con gì', 'xin số',
    'làm biển giả', 'che biển', 'né phạt nguội', 'xin biển cho thằng Tuấn ngu', 'dân 36 ăn rau má', '63 là tỉnh nào', 'đấu giá biển ở đâu', 'đi biển Vũng Tàu', 'biển đẹp quá',
    '2-1', '15h30', '50k', 'chào mọi người', 'haha', '', 'mới mất điện thoại', 'vấn đề này hay', 'tặng 100 hoa hồng', 'chúc Tí buôn may bán đắt', 'xe máy', 'hôm nay 30 độ', 'biển 29A 12345 vượt đèn đỏ', '436868', '123456789'];
  for (const comment of ignored) it(comment || '(rỗng)', () => expect(read(comment)).toBeNull());

  it('hỏi mua biển thật thì trả lời chung, lô đề thì không trả lời', () => {
    expect(hand('làm cho em cái gắn xe thật bao nhiêu')).toMatchObject({ as: 'Tí trả lời chung' });
    for (const comment of ['chot so', 'xin số', 'làm biển giả']) expect({ comment, hand: hand(comment) }).toEqual({ comment, hand: false });
    for (const comment of ['em', 'Tuấn', 'tới em chưa', '436868']) expect({ comment, hand: hand(comment) }).toEqual({ comment, hand: true });
  });

  it('mất biển số không phải là tang', () => expect(read('mất biển số rồi xin biển mới đi')).toMatchObject({ special: '', anonymous: false }));
});

describe('đọc và hiện', () => {
  it('đọc số từng chữ', () => {
    expect(so.readNumber('6868')).toBe('sáu tám sáu tám');
    expect(so.readNumber('20-11')).toBe('hai mươi tháng mười một');
    expect(so.readAll('xin biển Đà Nẵng 6868')).toBe('xin biển Đà Nẵng sáu tám sáu tám');
  });

  it('câu hiện luôn dựng lại từ lời xin', () => {
    expect(read('43 6868').shown).toBe('xin biển Đà Nẵng 6868');
    expect(read('43 56789').shown).toBe('xin biển Đà Nẵng 56789');
  });
});

describe('lỗi tìm ra khi kiểm tra vòng 1', () => {
  it('ngày sinh viết kiểu nào cũng che và ẩn tên', () => {
    for (const comment of ['15 / 08 / 1998', '1998/08/15', '15/08 năm 1998', '15 tháng 8 1998', 'sinh 15/8 năm 98', 'sinh nhật em 15/8 em sinh năm 1998', '15/8 em 98', 'em 98 sinh 15/8', '15 thg 8 1998', 'mười lăm tháng tám 1998', 'xin biển 1508 1998', 'ngày sinh 15898', '15 8 98', '20 11 1998', '15081998']) {
      expect({ comment, kept: hieu.keepText(comment), hides: hieu.hidesViewer(comment), digits: read(comment)?.digits ?? '' }).toEqual({ comment, kept: '[đã che: ngày sinh]', hides: true, digits: '' });
    }
  });

  it('bệnh và tang gõ không dấu, lẫn dấu, viết tắt', () => {
    const sad = { 'xin bien cho me benh nang': 'om', 'xin bien cho me om': 'om', 'cho ba dang nam vien': 'om', 'em bị benh nang': 'om', 'mẹ em đang hôn mê': 'om', 'ba nằm icu': 'om', 'ba đang mổ tim xin biển': 'om', 'mẹ em ko còn nữa': 'tang', 'mẹ em ở trên trời': 'tang', 'bà em ko qua khỏi xin biển': 'tang', 'ck em mất rồi': 'tang' };
    for (const [comment, special] of Object.entries(sad)) expect({ comment, wish: read(comment) }).toMatchObject({ comment, wish: { special, anonymous: true, color: '' } });
    for (const comment of ['xin biển tránh tai nạn', 'đầu năm lấy biển 6868 mất 2 tỷ']) expect({ comment, special: read(comment).special }).toEqual({ comment, special: '' });
    for (const comment of ['xe em chết máy', 'biển đẹp chết mất']) expect(read(comment)).toBeNull();
  });

  it('tên tỉnh lẫn dấu và tỉnh dễ nhầm', () => {
    const codes = { 'xin biển da nang 6868': '43', 'ha noi 6868 ạ': '29', 'sài gon 9999': '51', 'da nang nhé': '43', 'xin bien hoa binh 1234': '28', 'xin bien gia lai 1234': '81', 'đaklak': '47', 'sgn 5555': '51', 'xin bien bien hoa': '60' };
    for (const [comment, code] of Object.entries(codes)) expect({ comment, code: read(comment)?.code }).toEqual({ comment, code });
  });

  it('trẻ em thì giấu tên, kể cả câu không thành lời xin', () => {
    for (const comment of ['em 17t xin biển 6868', 'em 16 xin biển 6868', 'em học cấp 2 xin biển 1234', 'cháu đang học tiểu học', 'xin biển bé Na 6868', 'cho thằng cu 6868', 'sinh nhật con 20/11', 'em sinh 09']) expect({ comment, hides: hieu.hidesViewer(comment) }).toEqual({ comment, hides: true });
    for (const comment of ['xin biển năm sinh 1998', 'xin biển Đà Nẵng 6868', 'em giáo viên tiểu học xin biển']) expect({ comment, hides: hieu.hidesViewer(comment) }).toEqual({ comment, hides: false });
  });

  it('đọc đúng con số', () => {
    const digits = { 'xin biển 4 số cuối 6789': '6789', 'xin biển 4 số 6789': '6789', 'vf8 2025': '2025', 'air blade 125 đà nẵng': '', 'Q1 sài gòn': '', 'đổi sang 7979 nha': '7979', 'đổi 6868 thành 7979 giúp em': '7979', 'xin biển năm số chín': '99999', 'xin cặp biển 6868 7979': '6868', 'ngày cưới 20 11': '20-11', 'xin biển 30/2': '', 'em chọn 9999': '9999', 'xin biển nhà em 25 nguyễn trãi': '' };
    for (const [comment, value] of Object.entries(digits)) expect({ comment, digits: read(comment)?.digits }).toEqual({ comment, digits: value });
  });

  it('trò chuyện, lô đề, biển giả, nói xấu thì bỏ qua', () => {
    for (const comment of ['xin 1 số đi tí', 'cho 1 con số', 'cho em xin 2 số cuối', 'xin bien 68 đanh lô', 'xin biển 6868 đánh lo', 'làm biển số fake', 'xin biển giống hệt biển thật', 'xin biển cho sếp em ngu như bò', 'xin biển 38 cho dân ki bo', 'dm xin biển',
      'em có người yêu rồi', 'tí có bồ chưa', 'đông khách quá', 'sắp thi lo quá', 'lái xe an toàn nha mọi người', 'Tí làm biển khéo ghê', 'đi Vũng Tàu', 'em làm ở Bình Dương 2 năm', 'em nhận được biển 6868 rồi', 'cảm ơn tí biển 6868', 'em xin biển rồi', '25t', '5 anh em', 'em 25', 'honda 67', 'exciter 150']) expect({ comment, wish: read(comment) }).toEqual({ comment, wish: null });
    for (const comment of ['bán ko shop', 'gan xe dc ko', 'bn 1 cái shop', 'ship cho em 1 cái biển 6868', 'làm biển nhôm thật không']) expect({ comment, hand: hand(comment) }).toMatchObject({ comment, hand: { as: 'Tí trả lời chung' } });
  });
});

describe('lỗi tìm ra khi kiểm tra vòng 2', () => {
  it('"con 8" là số, không phải tám tuổi', () => {
    const digits = { 'xin biển con 8': '8888', 'xin biển 5 con 8': '88888', 'xin biển 4 con 6': '6666', 'cho em con 9': '9999', 'em 8 xin biển': '8888', 'xin biển cho con sh 6868': '6868', 'xin biển 6868 xe đời 2022': '6868', 'xin biển cho con vợ 6868': '6868', 'em làm ở trường tiểu học xin biển 6868': '6868', 'vợ em dạy cấp 2 xin biển 6868': '6868' };
    for (const [comment, value] of Object.entries(digits)) expect({ comment, digits: read(comment)?.digits, hides: hieu.hidesViewer(comment) }).toEqual({ comment, digits: value, hides: false });
    for (const comment of ['xin biển cho Bống 3 tuổi', 'em cấp hai xin biển', 'em lớp năm xin biển', 'em 2012 xin biển', 'em 09 xin biển']) expect({ comment, hides: hieu.hidesViewer(comment) }).toEqual({ comment, hides: true });
  });

  it('biển thật và số điện thoại gõ né vẫn bị che', () => {
    for (const comment of ['29Á 12345', 'biển 29 chấm A 123 chấm 45', 'xe em biển ha nội 29A đuôi là 12345', '12345 của em là 30E', '29A thì 12345', '29A gạch 12345', 'em có xe 29A đuôi số 12345', 'hai mươi chín A 12345']) expect({ comment, kept: hieu.keepText(comment), digits: read(comment)?.digits ?? '' }).toEqual({ comment, kept: '[đã che: biển số xe]', digits: '' });
    for (const comment of ['09l2345678', '0912abc345678']) expect(hieu.keepText(comment)).toBe('[đã che: dãy số dài]');
    for (const comment of ['6868 lúc 10h', 'xin biển 6868 giá 50k', 'xin biển 6868 cho xe 50cc', '29 hn 6868', '36 em 6868']) expect({ comment, digits: read(comment)?.digits, kept: hieu.keepText(comment) }).toEqual({ comment, digits: '6868', kept: comment });
  });

  it('sáu số giống ngày sinh: không hiện số nhưng không giấu tên; ngày cưới thì giữ', () => {
    for (const comment of ['xin biển 191199', 'xin biển 290868']) {
      expect(read(comment)).toMatchObject({ digits: '', anonymous: false });
      expect(hieu.keepText(comment)).toBe('[đã che: sáu số giống ngày sinh]');
    }
    expect(read('xin biển ngày cưới 20/11/2020')).toMatchObject({ digits: '20-11', anonymous: false });
  });

  it('bệnh, tang còn sót; và ốm, bệnh không phải người ốm', () => {
    for (const [comment, special] of Object.entries({ 'mẹ em về với chúa rồi': 'tang', 'xin biển cho người ở trên thiên đàng': 'tang', 'ba e mất dc 2 năm': 'tang', 'mẹ em bị u não': 'om', 'ba em suy thận': 'om', 'vợ em sinh non xin biển': 'om' })) expect({ comment, special: read(comment)?.special }).toEqual({ comment, special });
    for (const comment of ['em ốm nhom xin biển 6868', 'gia đình không bệnh tật, xin biển 6868', 'xe bệnh hoài xin biển mới', 'nhà em gần bệnh viện xin biển huế', 'em mới mổ gà xin biển', 'hết bệnh rồi mừng quá xin biển 6868']) expect({ comment, special: read(comment)?.special }).toEqual({ comment, special: '' });
    expect(hieu.hidesViewer('ngoại em mới đi xa')).toMatchObject({ special: 'nang', anonymous: true, shown: 'xin biển' });
    expect(hieu.hidesViewer('em không muốn sống nữa', { distress: true })).toMatchObject({ special: 'nang', anonymous: true });
  });

  it('câu xin bình thường không bị bỏ qua', () => {
    for (const comment of ['cho em biển số đẹp', 'cho em cái biển đẹp', 'xin biển số may mắn', 'đà nẵng màu tím', 'huế xe đạp hồng', 'lam bien gia dinh 6868', 'làm biển thật đẹp nha tí 6868', 'em người huế', 'quê 37 đây']) expect({ comment, ok: read(comment) !== null }).toEqual({ comment, ok: true });
    for (const comment of ['tí làm biển 6868 lâu thế', 'xin biển số may mắn hôm nay']) expect({ comment, wish: read(comment) }).toEqual({ comment, wish: null });
  });
});

describe('lỗi tìm ra khi kiểm tra vòng 3', () => {
  it('biển xe máy thật có sê ri hai chữ luôn bị che', () => {
    for (const comment of ['xe em 59-HP 123.45 xin biển', '29-HN 12345', '29 HN 12345', '29-LA 123.45', '29-la 123.45', '59 sg 123.45', '59-VA 123.45', 'xe em 59-DI 123.45', '43-EM 123.45', '59-CO 12345', '59-HP 1234', '29 LA 123.45 của em', 'biển em 29A nha, đuôi 12345', 'xe em biển 29A nha 12345', '29A - em 12345', '12345 em 30k', 'số 12345 em 29h', '29A của mình 12345'])
      expect({ comment, kept: hieu.keepText(comment), digits: read(comment)?.digits ?? '' }).toEqual({ comment, kept: '[đã che: biển số xe]', digits: '' });
    for (const comment of ['29 hn 6868', '43 va 6868', '6868 lúc 10h', '43 6868', '29 12345']) expect({ comment, kept: hieu.keepText(comment) }).toEqual({ comment, kept: comment });
  });
  it('trẻ em, chuyện buồn còn sót', () => {
    for (const comment of ['em đang là hs xin biển 6868', 'em 2010 nè', 'em 2011', 'xin biển cho cu Bin', 'cho cu tèo 6868', 'ba em bị đột quị', 'mẹ em nằm hồi sức', 'mẹ em bị tiểu đường']) expect({ comment, hides: Boolean(hieu.hidesViewer(comment)) }).toEqual({ comment, hides: true });
    expect(read('xin biển gửi lên trời cho ba')).toMatchObject({ special: 'tang', solemn: true });
  });
});

it('nói tuổi mà không xin số nào thì không phải xin đích danh', () => {
  expect(hieu.readComment('em 12 tuổi xin biển')).toMatchObject({ kind: 'wish', anonymous: true });
});

it('biển thật viết ngược hoặc tách rời: không hiện, không lưu; số vui vẫn nhận', () => {
  const { keepText, readComment } = require('../lib/hieu.cjs');
  for (const c of ['123.45 59-HP', '12345 HP 59', '5 9 hp 12345', '29 a a 123 45', '59 H.P 123.45', '59 hát pê 12345', '51 ép 12345', '59 hp 1 hai 3 bốn 5', 'Hà Nội A 12345', 'NG 80 123 45', '12.345 là đuôi xe em, đầu 51G', 'xe em năm mốt gờ 12345', 'xe em 59 vê một 123 45', 'đầu 29 đuôi 12345 chữ E']) {
    expect({ c, kept: keepText(c), shown: readComment(c)?.shown ?? 'xin biển' }).toEqual({ c, kept: '[đã che: biển số xe]', shown: 'xin biển' });
  }
  for (const [c, digits] of [['xin biển 12345', '12345'], ['hà nội 12345', '12345'], ['tp hcm 6868', '6868'], ['xin biển 12345 em 98', '12345']]) expect(readComment(c)).toMatchObject({ digits });
});
