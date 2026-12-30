'use strict';

const { stripMarks, normalizeWords } = require('../../khung/lib/comment-text.cjs');

/** Thông tin riêng trong bình luận và tên. Bắt được thì chỉ hiện câu soạn sẵn, người xem vẫn được chữ. */
const SURNAME = 'nguyen|tran|le|pham|huynh|hoang|phan|vu|vo|dang|bui|do|ho|ngo|duong|ly|dinh|trinh|doan|luong|mai|truong|dao|ta|cao|chau|luu|lam|ha|thai|tong|quach|to';
const PLAIN_PRIVATE = [
  /(?:^| )lop (?:mot|hai|ba|bon|nam|sau|bay|tam|chin|muoi)(?= |$)/,
  /(?:^| )(?:hoc|day) (?:o )?truong (?!nao|gi|cap|cong|dai|nghe|chuyen|xin|y |luat)\S+/,
  /(?:^| )(?:xom|khu|to) \d+(?= |$)(?! (?:chu|nguoi|nam))/,
  /(?:^| )truong chuyen \S+/, /(?:^| )(?:ktx|ky tuc xa|gmail|email|bien so)(?= |$)/, /(?:^| )phong \d+(?= |$)/, /(?:^| )len (?:[4-9]|1[0-7])(?= |$)(?! (?:nam|thang|ngay|nguoi))/,
  /(?:^| )(?:fb|facebook|zalo|insta|instagram|stk|so tai khoan|sdt)(?= |$)/,
  /(?:^| )lop (?:\d{1,2} ?[a-z]\d{0,2}|la|choi|chuyen)(?= |$)/,        // lớp 12a3, lớp lá
  /(?:^| )(?:\d{1,2}[a-z]\d{1,2})(?= |$)/,                              // 12a3
  /(?:^| )(?:thpt|thcs|tieu hoc|mam non|mau giao|cap (?:1|2|3)) (?!nam|nay|xin|cho|a$|ong)\S+/,
  /(?:^| )(?:ngo|ngach|hem|kiet|thon|ap|to dan pho|khu pho|so nha|chung cu|toa nha) (?:so )?\d+/,
  /(?:^| )so \d+\S* (?:ngo|ngach|hem|duong|pho|thon|ap|to)(?= |$)/,
  /(?:^| )(?:chung cu|toa nha|khu do thi|khu tap the|khu tro) \S+/,
  /(?:^| )toa [a-z]{1,3}\d+/,
  /(?:^| )(?:o|nha|tai) (?:so )?\d+\S* (?!nam|thang|nguoi|noi|ngay|tuan|dua|con|anh|chi|em|xin)\S+/, // "ở 25 Nguyễn Trãi"
  /(?:^| )(?:quan|phuong) \d+(?= |$)(?! (?:nam|thang|ngay|tuan|lan|nguoi))/,
  /(?:^| )dia chi(?= |$)/,
  /(?:^| )(?:khong|mot|hai|ba|bon|nam|sau|bay|tam|chin|muoi|linh|le)(?: (?:khong|mot|hai|ba|bon|nam|sau|bay|tam|chin)){6,}(?= |$)/ // số điện thoại viết bằng chữ
];
const SCHOOL = /(?:^|\s)[Tt](?:rường|ruong)\s+(?!chuyên|chuyen|múa|đại học|dai hoc|học|cấp|công|điểm|top|em|con)\p{Lu}/u;
// "25 Nguyễn Trãi", "ở Thanh Xuân", "đường Láng"
const PLACE = /\d[\p{L}\d/]*\s+\p{Lu}\p{Ll}+\s+\p{Lu}\p{Ll}+|(?<!\p{L})(?:ở|quận|huyện|phường|xã|đường|phố|thôn|ấp|tòa)\s+(?!Nhật|Mỹ|Hàn|Đức|Úc|Pháp|Anh|Việt|Sài|Hà)\p{Lu}\p{L}*/u;
// Họ tên gõ thường: "cho nguyễn văn an". Hai tiếng sau họ không phải lời xin.
const NOT_ASK = '(?!(?:xin|chữ|chu|một|mot|với|voi|nha|đi|di|thi|học|hoc)(?: |$))';
const LOWER_NAME = new RegExp(`(?:^| )(?:(?:cho|tặng|tang|tên|ten|là|la|bé|be|con|cháu|chau|bạn|ban|anh|chị|chi|em) (?:nguyễn|nguyen|trần|tran|phạm|pham|huỳnh|huynh|hoàng|hoang|vũ|võ|đặng|bùi|bui|đỗ|ngô|ngo|dương|đinh|trịnh|trinh|phan|trương|lương|lê) ${NOT_ASK}\\S+ ${NOT_ASK}\\S+|(?:nguyễn|nguyen|trần|tran|phạm|pham|huỳnh|huynh|hoàng|hoang|vũ|vu|võ|vo|đặng|dang|bùi|bui|đỗ|do|ngô|ngo|dương|duong|đinh|dinh|trịnh|trinh|phan|trương|truong|lương|luong|lê|le|hồ|ho|lý|ly) (?:văn|van|thị|thi) ${NOT_ASK}\\S+)(?= |$)`, 'u');
// Họ và ít nhất hai tiếng nữa, viết hoa đầu tiếng: "Nguyễn Gia Bảo".
const CAPITALS = /(?<!\p{L})\p{Lu}\p{Ll}*(?:\s+\p{Lu}\p{Ll}*){2,}/gu;
const NAMED = new RegExp(`(?:^| )ten (?:la |con |chau |be |em )*(?:${SURNAME}) \\S+ \\S+`);

function hasPrivateInfo(raw) {
  const text = String(raw || '').normalize('NFC');
  const plain = stripMarks(normalizeWords(text));
  if (PLAIN_PRIVATE.some((pattern) => pattern.test(plain)) || SCHOOL.test(text) || PLACE.test(text) || NAMED.test(plain) || LOWER_NAME.test(normalizeWords(text))) return true;
  if (text === text.toUpperCase()) return new RegExp(`(?:^| )(?:con|chau|be|ten|cho) (?:${SURNAME}) \\S+ \\S+`).test(plain);
  return (text.match(CAPITALS) || []).some((run) => {
    const words = run.split(/\s+/);
    return [words[0], words.at(-1)].some((word) => new RegExp(`^(?:${SURNAME})$`).test(stripMarks(word.toLowerCase())));
  });
}

/** Tên tài khoản lộ lớp, trường, năm sinh, số điện thoại hay link thì gọi chung là "Bạn xem live". */
function hidesInName(raw) {
  const text = String(raw || '').normalize('NFKC').normalize('NFC');
  const plain = stripMarks(text.toLowerCase());
  return /https?:|www\.|[\p{L}\p{N}-]+\.(?:com|net|vn|org|info|io|me|xyz|top|shop|club|live|link|ly|cc|tk)(?![\p{L}\p{N}])/iu.test(plain)
    || (plain.match(/\d(?:[\s.,_-]*\d)*/g) || []).some((run) => run.replace(/\D/g, '').length > 5)
    || /(?<!\d)(?:19[5-9]\d|20[0-2]\d)(?!\d)/.test(plain)
    || /2k\d{1,2}(?!\d)/.test(plain)
    || /(?<![a-z])(?:sinh|sn) (?:nam )?\d{2}(?!\d)|\d{1,2} tuoi(?![a-z])|(?<![a-z])k\d{2} /.test(plain)
    || /(?<![a-z\d])(?:(?:[1-9]|1[0-2])[a-h]|\d{1,2}[a-z]\d{1,2})(?![a-z\d])/.test(plain)       // 12a3, 12A
    || /(?<!\p{L})[A-H]\d{1,2}\s+\p{Lu}\p{Ll}/u.test(text)                     // A5 Lê Quý Đôn
    || /(?<![a-z])(?:so nha|ngo|ngach|hem) \d+/.test(plain)
    || /(?<!\p{L})(?:đường|phố|cấp) \d+/u.test(text.toLowerCase()) || /(?<!\p{L})c[123] \p{Lu}/u.test(text)
    || /\d+ \p{Lu}\p{Ll}+ \p{Lu}\p{Ll}+/u.test(text)                                 // 25 Nguyễn Trãi
    || /(?<![a-z])(?:lop|thpt|thcs|tieu hoc|mam non|hs|dh|dai hoc)(?![a-z])/.test(plain) || /^cap [123] /.test(text.toLowerCase())
    // "trường Kim Đồng", "Trường Kim Đồng"; còn "Trường Giang", "Nguyễn Trường Sơn" là tên người
    || /(?<!\p{L})(?:trường|truong)\s+\p{Lu}/u.test(text) || (/^(?:Trường|TRƯỜNG)\s+\p{L}+\s+\p{L}+/u.test(text) && !new RegExp(` (?:${SURNAME})$`).test(plain));
}

module.exports = { hasPrivateInfo, hidesInName };
