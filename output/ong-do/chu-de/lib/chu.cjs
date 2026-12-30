'use strict';

/**
 * 45 mục chữ ông đồ có thể viết. Danh sách theo INPUT-SPEC.md, mục Kho nội dung.
 * han: phồn thể. meaning: nghĩa ngắn, ghép được vào "nghĩa là ...". alias: cách gõ khác cũng ra mục này.
 * source: trang đã mở ngày 29/12/2026 để tra chữ và nghĩa. CHƯA có người biết chữ Hán duyệt.
 *   hvdic.thivien.net: có cả âm Hán Việt. moedict.tw (từ điển Bộ Giáo dục Đài Loan) và Wiktionary: chỉ có chữ và nghĩa,
 *   âm Hán Việt của các bức đó tra từng chữ ở https://hvdic.thivien.net/whv/<chữ>.
 */
const item = (id, name, han, groups, meaning, { alias = [], source = '', season = false } = {}) =>
  ({ id, name, han, size: [...han].length, group: groups[0], groups, meaning, alias, source, season });

const ITEMS = [
  item('an', 'An', '安', ['peace', 'health'], 'yên ổn', { source: 'https://hvdic.thivien.net/whv/安' }),
  item('phuc', 'Phúc', '福', ['peace'], 'điều tốt lành', { alias: ['phước'], source: 'https://hvdic.thivien.net/whv/福' }),
  item('hoa', 'Hòa', '和', ['peace'], 'hòa thuận, êm ấm', { source: 'https://hvdic.thivien.net/whv/和' }),
  item('thuan', 'Thuận', '順', ['peace'], 'suôn sẻ, thuận hòa', { source: 'https://hvdic.thivien.net/whv/順' }),
  item('hieu', 'Hiếu', '孝', ['peace'], 'hiếu kính cha mẹ', { source: 'https://hvdic.thivien.net/whv/孝' }),
  item('to', 'Tổ', '祖', ['peace'], 'ông bà, tổ tiên', { source: 'https://hvdic.thivien.net/whv/祖' }),
  item('tho', 'Thọ', '壽', ['health'], 'sống lâu', { source: 'https://hvdic.thivien.net/whv/壽' }),
  item('hoc', 'Học', '學', ['study'], 'học hỏi', { source: 'https://hvdic.thivien.net/whv/學' }),
  item('tri', 'Trí', '智', ['study'], 'hiểu biết, sáng suốt', { source: 'https://hvdic.thivien.net/whv/智' }),
  item('chi', 'Chí', '志', ['study'], 'ý chí', { source: 'https://hvdic.thivien.net/whv/志' }),
  item('dat', 'Đạt', '達', ['study', 'work'], 'đạt tới, thông suốt', { source: 'https://hvdic.thivien.net/whv/達' }),
  item('minh', 'Minh', '明', ['study'], 'sáng', { source: 'https://hvdic.thivien.net/whv/明' }),
  item('loc', 'Lộc', '祿', ['work'], 'bổng lộc', { alias: ['tài lộc', 'phát lộc', 'tiền tài', 'phát tài'], source: 'https://hvdic.thivien.net/whv/祿' }),
  item('tai', 'Tài', '才', ['work'], 'tài năng', { source: 'https://hvdic.thivien.net/whv/才' }),
  item('thanh', 'Thành', '成', ['work'], 'làm xong, nên việc', { source: 'https://hvdic.thivien.net/whv/成' }),
  item('tin', 'Tín', '信', ['work'], 'giữ lời, đáng tin', { source: 'https://hvdic.thivien.net/whv/信' }),
  item('can', 'Cần', '勤', ['work'], 'siêng năng', { source: 'https://hvdic.thivien.net/whv/勤' }),
  item('duyen', 'Duyên', '緣', ['love'], 'mối duyên', { alias: ['nhân duyên', 'tình duyên'], source: 'https://hvdic.thivien.net/whv/緣' }),
  item('hy', 'Hỷ', '喜', ['love'], 'vui mừng', { alias: ['hỉ', 'song hỷ', 'song hỉ'], source: 'https://hvdic.thivien.net/whv/喜' }),
  item('nhan', 'Nhẫn', '忍', ['self'], 'nhịn, kiên nhẫn', { alias: ['kiên nhẫn', 'nhẫn nại', 'nhẫn nhịn'], source: 'https://hvdic.thivien.net/whv/忍' }),
  item('duc', 'Đức', '德', ['self'], 'đức độ', { source: 'https://hvdic.thivien.net/whv/德' }),
  item('tam', 'Tâm', '心', ['self'], 'tấm lòng', { source: 'https://hvdic.thivien.net/whv/心' }),
  item('chinh', 'Chính', '正', ['self'], 'ngay thẳng', { source: 'https://hvdic.thivien.net/whv/正' }),
  item('nhan-ai', 'Nhân', '仁', ['self'], 'thương người', { alias: ['nhân ái', 'nhân nghĩa'], source: 'https://hvdic.thivien.net/whv/仁' }),
  item('my', 'Mỹ', '美', ['self'], 'đẹp', { alias: ['mĩ'], source: 'https://hvdic.thivien.net/whv/美' }),
  item('trung', 'Trung', '忠', ['self'], 'trung thành', { source: 'https://hvdic.thivien.net/whv/忠' }),
  item('dung', 'Dũng', '勇', ['self'], 'can đảm', { source: 'https://hvdic.thivien.net/whv/勇' }),
  item('liem', 'Liêm', '廉', ['self'], 'trong sạch', { source: 'https://hvdic.thivien.net/whv/廉' }),
  item('thien', 'Thiện', '善', ['self'], 'hiền lành, tốt bụng', { source: 'https://hvdic.thivien.net/whv/善' }),

  item('binh-an', 'Bình An', '平安', ['peace'], 'yên ổn, vô sự', { source: 'https://hvdic.thivien.net/whv/平安' }),
  item('cat-tuong', 'Cát Tường', '吉祥', ['peace'], 'điều lành', { source: 'https://hvdic.thivien.net/whv/吉祥' }),
  item('an-khang', 'An Khang', '安康', ['health'], 'yên ổn, mạnh khỏe', { source: 'https://hvdic.thivien.net/whv/安康' }),
  item('dang-khoa', 'Đăng Khoa', '登科', ['study'], 'thi đỗ', { source: 'https://hvdic.thivien.net/whv/登科' }),
  item('tri-tue', 'Trí Tuệ', '智慧', ['study'], 'hiểu biết sâu, sáng suốt', { source: 'https://hvdic.thivien.net/whv/智慧' }),
  item('thanh-cong', 'Thành Công', '成功', ['work'], 'nên việc, xong xuôi tốt đẹp', { source: 'https://hvdic.thivien.net/whv/成功' }),
  item('hanh-phuc', 'Hạnh Phúc', '幸福', ['love'], 'sung sướng, vui vẻ', { source: 'https://hvdic.thivien.net/whv/幸福' }),
  item('nhu-y', 'Như Ý', '如意', ['self'], 'đúng như ý mình', { source: 'https://www.moedict.tw/如意' }),

  item('phong-dieu-vu-thuan', 'Phong Điều Vũ Thuận', '風調雨順', ['peace'], 'mưa thuận gió hòa', { alias: ['mưa thuận gió hòa'], source: 'https://www.moedict.tw/風調雨順' }),
  item('xuat-nhap-binh-an', 'Xuất Nhập Bình An', '出入平安', ['peace'], 'ra vào bình yên', { source: 'https://zh.wiktionary.org/wiki/出入平安' }),
  item('tam-duong-khai-thai', 'Tam Dương Khai Thái', '三陽開泰', ['peace'], 'lời chúc đầu xuân tươi sáng', { season: true, source: 'https://www.moedict.tw/三陽開泰' }),
  item('phuc-tho-khang-ninh', 'Phúc Thọ Khang Ninh', '福壽康寧', ['health'], 'phúc, thọ, khỏe mạnh, yên ổn', { source: 'https://www.moedict.tw/福壽康寧' }),
  item('kim-bang-de-danh', 'Kim Bảng Đề Danh', '金榜題名', ['study'], 'tên ghi trên bảng vàng', { source: 'https://www.moedict.tw/金榜題名' }),
  item('ma-dao-thanh-cong', 'Mã Đáo Thành Công', '馬到成功', ['work'], 'nên việc nhanh và suôn sẻ', { source: 'https://www.moedict.tw/馬到成功' }),
  item('bach-nien-hao-hop', 'Bách Niên Hảo Hợp', '百年好合', ['love'], 'trăm năm hòa hợp', { alias: ['trăm năm hạnh phúc'], source: 'https://hvdic.thivien.net/whv/百年好合' }),
  item('van-su-nhu-y', 'Vạn Sự Như Ý', '萬事如意', ['self'], 'mọi việc như ý', { source: 'https://www.moedict.tw/萬事如意' })
];
const byId = new Map(ITEMS.map((entry) => [entry.id, entry]));

module.exports = { ITEMS, byId };
