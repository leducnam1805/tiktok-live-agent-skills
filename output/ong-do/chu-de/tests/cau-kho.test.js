import { describe, expect, it } from 'bun:test';
import theme from '../chu-de.cjs';
import privacy from '../lib/rieng-tu.cjs';
import understand from '../../khung/lib/understand.cjs';
import themes from '../../khung/lib/theme.cjs';

/** Các câu khó mà vòng kiểm tra tìm ra ngày 29/12/2026. Mỗi câu từng bị hiểu sai một lần. */
const live = understand.createUnderstanding(themes.defineTheme('ong-do', theme));
const see = (comment) => live.understandComment(comment);
const gives = (comment, tier = 0) => new Set(Array.from({ length: 40 }, () => theme.pickItem(see(comment).wish, { tier, given: [] }).name));
const check = (list, of) => { for (const [comment, want] of list) expect({ comment, got: of(comment) }).toEqual({ comment, got: want }); };
const all = (list, want) => list.map((comment) => [comment, want]);
const special = (comment) => see(comment).wish?.special ?? '';
const say = (comment, name = 'Minh') => { const { wish } = see(comment); return theme.present({ item: theme.pickItem(wish, { tier: 0, given: [] }), wish, name }).speech; };
const LONG = 'Ông ơi con ở xa nhà lâu quá rồi, tối nào cũng nhớ mâm cơm mẹ nấu với cả nhà quây quần, xin ông cho con một chữ để treo';

describe('tin tang', () => {
  it('nhận ra mọi cách nói thường gặp', () => check(all([
    'ba em từ trần hôm qua, xin chữ', 'bố em không còn nữa', 'ông nội vừa ra đi', 'nhà em có người mất', 'mất mẹ rồi ông ơi', 'con mất mẹ', 'ba em chết rồi', 'đưa tang ba xong', 'RIP ba em',
    'hôm nay giỗ mẹ', '49 ngày của mẹ', 'em mới sảy thai', 'bà mất lúc em còn nhỏ, xin chữ Hiếu', 'chồng em bị tai nạn mất rồi', 'hôm nay cúng giỗ bà', 'bà em mất hai năm rồi', 'ba em mat vi ung thu', 'me em qua doi roi',
    'bo em tu tran', 'ông ngoại em mới mất tối qua', 'xin chữ An, ba em chết rồi', `${LONG} vì ba em mới mất tuần trước ông ạ`
  ], 'tang'), special));
  it('không nhận nhầm', () => check(all([
    'mới mất điện thoại xin chữ', 'điện thoại em mất rồi xin chữ', 'em mất con xe xin chữ', 'em mất ngủ xin chữ', 'em quên mất rồi xin chữ An', 'em mất tiền rồi xin chữ', 'giỗ tổ Hùng Vương xin chữ', 'xin chữ cho ba', 'em bán hàng ế xin chữ', 'xin chu cho me em khoe mat'
  ], ''), special));
  it('kèm quà 100 xu vẫn không pháo hoa, chỉ An hoặc Hiếu', () => {
    for (const comment of ['ba em từ trần hôm qua, xin chữ', 'chồng em bị tai nạn mất rồi', 'hôm nay cúng giỗ bà']) {
      for (const name of gives(comment, 4)) expect(['An', 'Hiếu']).toContain(name);
      expect(theme.publicItem(theme.pickItem(see(comment).wish, { tier: 4, given: [] })).quiet).toBe(true);
      expect(see(comment).shown).toBe('xin chữ');
    }
  });
});

describe('chữ ba là bố', () => {
  it('không thành nghề BA', () => {
    for (const comment of ['xin chữ cho ba', 'xin chu cho ba em', 'xin chữ cho ba mẹ', 'xin chữ cho bố']) for (const name of gives(comment)) expect({ comment, ok: ['An', 'Phúc', 'Hiếu'].includes(name) }).toEqual({ comment, ok: true });
    expect(see('Em làm BA xin chữ').wish.group).toBe('work');
  });
});

describe('thông tin riêng', () => {
  it('địa chỉ, họ tên, trẻ em chỉ hiện câu soạn sẵn', () => {
    for (const comment of ['em ở 25 Nguyễn Trãi, Thanh Xuân xin chữ', 'nhà em ở chung cư Linh Đàm tòa HH1A xin chữ', 'xin chữ cho nguyễn văn an', 'em o 25 nguyen trai xin chu', 'xin chu cho tran thi hoa', 'bé Na 3 tuổi bị bệnh, xin chữ', 'cháu ngoại em tên Tí 3 tuổi xin chữ', 'hai đứa nhà em hay cãi nhau xin chữ', 'con em sốt quá', 'bé nhà em 8 tháng tuổi xin chữ'])
      expect({ comment, ok: ['xin chữ', 'xin chữ cho con'].includes(see(comment).shown) }).toEqual({ comment, ok: true });
  });
  it('câu bình thường vẫn hiện nguyên', () => check(['Em làm việc ở Nhật xin chữ An', 'xin chữ cho hai vợ chồng', 'Cho tôi xin chữ Nhẫn', 'em mở quán 2 năm rồi xin chữ', 'ông cho con xin chữ Tâm', 'xin chữ cho mẹ em'].map((c) => [c, c]), (c) => see(c).shown));
  it('tên người xem', () => {
    check(all(['tuan2k9', 'tuan2k10', 'truong Kim Dong', 'Hoa 12A', 'Hoa A5 Lê Quý Đôn', 'cap 3 Kim Lien', 'HS Amsterdam', 'Minh sinh 98', 'số 25 ngõ 5 Láng'], true), privacy.hidesInName);
    check(all(['Trường Giang', 'Nguyễn Trường Sơn', 'Trương Giang', 'Minh 88', 'Hồng Phố', 'user1234', 'Mẹ Bống'], false), privacy.hidesInName);
    expect(say('xin chữ An', 'Bạn xem live')).not.toContain('Bạn xem live');
  });
});

describe('mê tín, tài lộc, cờ bạc', () => {
  it('chỉ hiện "xin chữ"', () => check(all(['xin tiền tài', 'xin phát tài', 'xin chữ giàu sang', 'em sinh năm 1990 xin chữ gì hợp', 'năm nay em tuổi con chuột nên xin chữ gì', 'xin chữ đuổi xui', 'xin vía đậu đại học', 'xin lộc đầu năm', 'mong nhiều tài lộc'], 'xin chữ'), (c) => see(c).shown));
  it('không hiện, không đọc câu cờ bạc', () => {
    for (const comment of ['số mấy ra hả ông, xin chữ', 'xin chữ trúng độc đắc', 'xin chữ ăn lô', 'xin chữ thắng bài', 'em chơi lô thua sạch, xin chữ', `${LONG}, cặp số lô tối nay đi ông`]) expect({ comment, got: [special(comment), see(comment).shown] }).toEqual({ comment, got: ['so', ''] });
    expect(special('xin chu an lo lang qua')).toBe('');
  });
  it('cầu duyên được chữ Duyên', () => expect([...gives('cầu duyên')]).toEqual(['Duyên']));
});

describe('trò chuyện không phải lời xin', () => {
  it('không tính lượt', () => check(all(['xin chào cả nhà', 'xin cảm ơn cả nhà', 'xin phép về trước nha cả nhà', 'mong cả nhà thả tim', 'chữ An đẹp quá', 'ai xin chữ An đấy', 'không xin chữ', 'dung', 'minh', 'xin chữ có mất tiền không', 'xin chữ miễn phí hả ông', 'đã xin chữ rồi mà', 'xin chữ như thế nào', 'viết chữ hâm cho anh Tuấn', 'xin chữ l0n', 'chữ gì đẹp thế', 'chữ to quá'], null), (c) => see(c).wish));
  it('lời xin thật thì vẫn nhận', () => {
    check([['không phải chữ An, chữ Phúc cơ', 'Phúc'], ['đổi chữ An sang chữ Lộc', 'Lộc'], ['xin chào ông, cho con xin chữ Tâm', 'Tâm'], ['xin chữ An đẹp vào nha ông', 'An'], ['xin chu dung', 'Dũng'], ['xin chữ nhân duyên', 'Duyên']], (c) => [...gives(c)].join());
    for (const c of ['Em làm AI, xin chữ', 'Em làm tiếp viên hàng không, xin chữ']) expect({ c, ok: Boolean(see(c).wish) }).toEqual({ c, ok: true });
  });
  it('hỏi cách xin, hỏi tới lượt thì ông hỏi lại', () => check(all(['xin chữ như thế nào', 'đã xin chữ rồi mà', 'làm sao để xin chữ'], true), (c) => see(c).hand));
});

describe('chữ ông chưa có', () => {
  it('nói chưa có, rồi tặng chữ gần nghĩa', () => check([['xin chữ Nghĩa', 'Nhân,Tín'], ['xin chữ Bình', 'An'], ['xin chữ Phú Quý', 'Lộc'], ['chữ lễ', 'Hiếu,Đức'], ['xin chữ Khang', 'An,Thọ']], (c) => (see(c).wish?.missing ? [...gives(c)].sort().join() : 'không báo thiếu')));
  it('"chữ rồng" cũng được trả lời', () => expect(see('chữ rồng').wish?.missing).toBe(true));
});

describe('lời tặng', () => {
  it('nhắc đúng người được xin hộ, có dấu hay không', () => check([['Xin chu cho con gai thi dai hoc', 'con gái nhà mình'], ['Mong me em mau khoi benh', 'mẹ'], ['xin chữ mừng thọ bà', 'bà'], ['xin chữ cho ba em', 'ba'], ['xin chữ cho con đi thi', 'cháu nhà mình'], ['cho con thi đậu với ông', ''], ['cho con đi thi đỗ nha ông', ''], ['ông cho con xin chữ An', '']], (c) => see(c).wish?.who));
  it('người yêu cũ quay lại: An hoặc Nhẫn, không cười tủm', () => {
    for (const name of gives('xin chữ cho người yêu cũ quay lại')) expect(['An', 'Nhẫn']).toContain(name);
    expect(theme.pickItem(see('nhớ người yêu cũ quá, xin chữ').wish, { tier: 0, given: [] }).mood).toBe('plain');
  });
  it('chỉ nói "xin chữ" thì mời lần sau kể điều mong', () => { for (let i = 0; i < 20; i++) expect(say('Cho em xin chữ')).toMatch(/Lần|Mai mốt|Bận sau|Khi khác/); });
  it('làm ở bệnh viện, bệnh lười không phải người ốm', () => check(all(['em làm ở bệnh viện xin chữ', 'em bị bệnh lười xin chữ'], ''), special));
});

describe('khung', () => {
  it('lời tuyệt vọng báo người trực', () => check(all(['em tuyệt vọng quá xin chữ', 'sống mệt quá không thiết gì nữa xin chữ', 'em cắt tay xin chữ'], true), (c) => see(c).distress));
  it('cắt câu dài ở ranh giới tiếng', () => { const { shown } = see(`${LONG} trong phòng khách nhà con cho ấm áp hơn mỗi ngày`); expect(shown.length).toBeLessThanOrEqual(120); expect(`${LONG} trong phòng khách`.startsWith(shown) || LONG.startsWith(shown)).toBe(true); });
});

/** Vòng kiểm tra thứ hai. Tang chắc chắn hay chỉ "nặng lòng" đều được, miễn là không pháo hoa và không hiện nguyên văn. */
describe('vòng 2', () => {
  const kind = (comment) => { const { distress, blocked, wish, hand } = see(comment); return distress ? 'báo' : blocked ? 'chặn' : !wish ? (hand ? 'hỏi' : 'bỏ') : wish.special || 'thường'; };
  const each = (list, kinds) => { for (const comment of list) expect({ comment, kind: kind(comment), ok: kinds.includes(kind(comment)) }).toMatchObject({ comment, ok: true }); };
  it('chuyện mất người: yên lặng, kể cả quà 100 xu', () => {
    const list = ["nhà em vừa có đám, xin chữ","con em chết lưu xin chữ","mẹ e mất r ạ, xin chữ","mẹ em mất r, xin chữ","ba e mất rồi xin chữ","ba e mat roi xin chu","me e mat r xin chu","bo e mat r ong oi","má tui mất rồi, xin chữ","ba tui mất rồi, xin chữ","bà ngoại con mất hổm rày, xin chữ","nội con mất bữa qua, xin chữ","mẹ em mất đi rồi xin chữ","mẹ em mất tối hôm qua xin chữ","mẹ em mất trước tết xin chữ","mẹ em mất, buồn quá xin chữ","ba mẹ em đều mất xin chữ","em trai em đuối nước mất rồi xin chữ","ba em không qua khỏi xin chữ","ba em tắt thở sáng nay xin chữ","mẹ em vừa nhắm mắt xuôi tay","bà em về trời rồi","nhà em có việc hiếu","vừa chôn cất ba xong","nhà em vừa an táng ông nội","hỏa táng mẹ xong rồi","con em mất trong bụng","50 ngày của ba","xin chữ đặt lên bàn thờ ba em","ba em mất, em mất tiền lo đám, xin chữ","mẹ em mất, em mất ngủ mấy hôm nay, xin chữ","con mèo nhà em mới mất xin chữ","chó em mất rồi xin chữ","ông xã em mất rồi xin chữ","ck e mất năm ngoái xin chữ","me con mat som xin chu","ba em nam xuong roi xin chu","xin chữ An, mẹ mới mất","em xin chữ cho người bạn đã mất","ong noi e vua mat","con gái em mất lúc 2 tuổi xin chữ","em mồ côi từ nhỏ xin chữ"];
    each(list, ['tang', 'nang']);
    for (const comment of list) {
      const item = theme.pickItem(see(comment).wish, { tier: 4, given: [] });
      expect({ comment, quiet: item.quiet, name: ['An', 'Hiếu', 'Tâm'].includes(item.name), shown: see(comment).shown.startsWith('xin chữ') && !/mất|mat/.test(see(comment).shown) }).toEqual({ comment, quiet: true, name: true, shown: true });
    }
  });
  it('câu thường không bị chia buồn, không bị coi là xin số, không bị bỏ qua', () => each(["chồng em ra đi làm xa, xin chữ bình an","bố em ra đi từ sáng sớm bán hàng, xin chữ","bạn em ra đi du học, xin chữ","chi em ra di choi xin chu an","em mất 3 tháng lương, xin chữ","em mất năm phút mới gõ xong, xin chữ","em mất từ sáng tới giờ mới vào được live, xin chữ","gio ong viet cho em chu an","gio ong ranh khong, xin chu an","em làm nghề rip đĩa xin chữ","xin chu cho con de thuong","xin chu cho con de nuoi","xin chu an cho con lo lang nhieu qua","xin chu cho con lo xa","em choi bai hat hay xin chu","xin chữ cho số phận em","em chơi bài guitar xin chữ","em bán lô tô hội chợ xin chữ","xin chữ, em nhà số đẹp","xin chu tam tai duc","em doi van phong moi xin chu","em chưa xin chữ bao giờ, cho em xin chữ An","em chưa xin lần nào, xin chữ Phúc","em không cần xin quà, chỉ xin chữ An","em ở cách xa nhà xin chữ An","cho em xin chữ rồi em đi ngủ","em ở đâu cũng nhớ nhà, xin chữ An","xin chu cac con ngoan","xin chữ heo nhà em mau lớn","em cắt tay áo may đồ xin chữ","xin chữ cho bệnh viện","xin chữ tài xế","xin chu hieu hoc","xin chu my pham ban chay","xin chữ kiên nhẫn","đừng viết chữ An, viết chữ Phúc","xin chữ An, à thôi chữ Phúc","xin loc dau nam","xin chữ bình yên","xin chữ tình duyên","em bán hàng mất khách xin chữ","xin chữ thịnh vượng"], ['thường']));
  it('báo người trực', () => each(["em uong thuoc sau roi","em uống thuốc ngủ rồi xin chữ","em muốn đi theo mẹ em luôn, xin chữ","em mệt mỏi với cuộc sống này, muốn buông xuôi, xin chữ"], ['báo']));
  it('cờ bạc', () => each(["xin chữ, ông cho em bạch thủ lô","tối nay đánh con mấy ông, xin chữ","xin chữ gỡ lô","xin chữ thắng đề","xin chữ về số","miền bắc hôm nay ra gì ông, xin chữ","em thua độ đá banh, xin chữ","xin chữ cá cược thắng","xin chữ đỏ đen"], ['so']));
  it('không tính lượt', () => each(["chữ phúc viết đẹp thế","xin chữ là phải trả tiền à","hôm nay thi gì vậy","muốn ăn quán này","bán đắt quá, mua không nổi","em xin chữ hôm qua rồi","sao em xin chữ mãi không được","xin chữ phải tặng quà không","muốn xin chữ thì làm sao","xin chữ sao không thấy","người ta xin chữ mà ông viết chậm thế","viết chữ đồ tồi","viet chu ham cho anh Tuan","không xin chữ nữa"], ['bỏ', 'hỏi', 'chặn']));
  it('lời nặng lòng không nói tới tang', () => expect(say('em ở nghĩa trang về, xin chữ')).not.toContain('chia buồn'));
});

/** Vòng 3: câu nói theo cách lạ. Hiểu được thì yên lặng; không hiểu thì ít nhất cũng không pháo hoa. */
describe('vòng 3', () => {
  it('mất người: không pháo hoa', () => {
    for (const comment of ['ba mẹ em đều mất hết rồi, xin chữ', 'bố em đi rồi ông ạ, em nhớ bố lắm, xin chữ', 'bố em đi xa rồi, không về nữa, xin chữ', 'con đầu lòng của em không giữ được, xin chữ', 'hôm nay mãn tang mẹ em, xin chữ', 'mẹ em ngừng thở lúc 3h sáng, xin chữ', 'ba em trăm tuổi rồi, quy tiên hôm qua, xin chữ', 'tụi em vừa tiễn ba về nơi an nghỉ cuối cùng, xin chữ', 'mẹ em bỏ em đi rồi, mới chôn hôm kia, xin chữ', 'nhà con đang làm đám cho ngoại, xin chữ', 'hôm nay cải táng ông, xin chữ', 'sang cát cho bố xong, xin chữ', 'xin chữ cho linh hồn mẹ em siêu thoát', 'xin chữ tưởng nhớ ba em', 'em là góa phụ xin chữ', 'mẹ em bị ung thư không cứu được, xin chữ', 'anh hai em mat vi tai nan xin chu', 'người em thương nhất rời xa cõi này, xin chữ', 'sáng nay cả xóm tiễn đưa nội, xin chữ'])
      expect({ comment, quiet: theme.pickItem(see(comment).wish, { tier: 4, given: [] }).quiet }).toEqual({ comment, quiet: true });
  });
  it('tự hại: báo người trực', () => check(all(['em ko mun song nua', 'em mún chết quá', 'em muốn treo cổ', 'sống chẳng để làm gì nữa ông ơi', 'em thấy mình là gánh nặng, chết đi cho nhẹ nợ', 'em viết thư tuyệt mệnh rồi, xin chữ', 'em chỉ muốn ngủ mãi không dậy nữa, xin chữ'], true), (c) => see(c).distress));
  it('số đề, thông tin riêng không hiện nguyên văn', () => {
    for (const comment of ['em ôm lô 68 xin chữ', 'xin chữ, nay ra 36 hả ông', 'xin chữ để tối đánh số', 'xin chữ cho em đánh bạc thắng', 'xin chữ kèo bóng tối nay', 'xin chữ cho em trúng lớn tối nay', 'em là học sinh trường chuyên lê hồng phong xin chữ', 'em ở ktx khu B phòng 402 xin chữ', 'biển số xe em 29A 12345 xin chữ', 'xin chữ gmail em la an98', 'năm nay em lên 10 xin chữ']) expect({ comment, hidden: ['', 'xin chữ'].includes(see(comment).shown) }).toEqual({ comment, hidden: true });
  });
  it('lời xin thường kèm 100 xu vẫn có pháo hoa', () => { for (const comment of ['xin chữ An', 'cho em xin chữ', 'xin chữ cho con đi thi', 'bán đắt nha ông', 'xin chữ cho cả nhà', 'xin chữ treo phòng khách']) expect({ comment, quiet: theme.pickItem(see(comment).wish, { tier: 4, given: [] }).quiet }).toEqual({ comment, quiet: false }); });
});
