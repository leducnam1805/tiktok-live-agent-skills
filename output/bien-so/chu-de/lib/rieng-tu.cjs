'use strict';

const { stripMarks, normalizeWords } = require('../../khung/lib/comment-text.cjs');

/** Thông tin riêng trong bình luận và tên. Bắt được thì chỉ hiện câu soạn sẵn, người xem vẫn được chữ. */
const SURNAME = 'nguyen|tran|le|pham|huynh|hoang|phan|vu|vo|dang|bui|do|ho|ngo|duong|ly|dinh|trinh|doan|luong|mai|truong|dao|ta|cao|chau|luu|lam|ha|thai|tong|quach|to';
const PLAIN_PRIVATE = [
  /(?:^| )lop (?:mot|hai|ba|bon|nam|sau|bay|tam|chin|muoi)(?= |$)/,
  /(?:^| )(?:hoc|day) (?:o )?truong (?!nao|gi|cap|cong|dai|nghe|chuyen|xin|y |luat)\S+/,
  /(?:^| )(?:xom|khu|to) \d+(?= |$)(?! (?:chu|nguoi|nam))/,
  /(?:^| )truong chuyen \S+/, /(?:^| )(?:ktx|ky tuc xa|gmail|email)(?= |$)/, /(?:^| )phong \d+(?= |$)/, /(?:^| )len (?:[4-9]|1[0-7])(?= |$)(?! (?:nam|thang|ngay|nguoi))/,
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
  /(?:^| )nha (?:em|minh|toi|con|anh|chi) (?:o )?(?:so )?\d+ (?!nha|xin|di|a |voi|anh|ti|shop)[a-z]+ [a-z]+/,  // "nhà em 25 nguyễn trãi"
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

const SPOKEN = { không: 0, khong: 0, mốt: 1, một: 1, mot: 1, hai: 2, ba: 3, bốn: 4, bon: 4, tư: 4, năm: 5, nam: 5, lăm: 5, sáu: 6, sau: 6, bảy: 7, bay: 7, tám: 8, tam: 8, chín: 9, chin: 9 };
const SPOKEN_RUN = new RegExp(`(?<!\\p{L})(?:${Object.keys(SPOKEN).join('|')})(?: (?:${Object.keys(SPOKEN).join('|')}))+(?!\\p{L})`, 'giu');
/** Mọi dấu ngăn thành một dấu cách, "hai chín" thành "29": người ta viết biển số đủ kiểu, nhưng chữ và số thì vẫn thứ tự đó. */
const flatten = (raw) => String(raw || '').normalize('NFKC').normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
  .replace(SPOKEN_RUN, (run) => run.toLowerCase().split(' ').map((word) => SPOKEN[word]).join(''));

const TEENS = { một: 1, mốt: 1, hai: 2, ba: 3, bốn: 4, tư: 4, năm: 5, lăm: 5, sáu: 6, bảy: 7, tám: 8, chín: 9 };
const ONES = Object.keys(TEENS).join('|');
/** "hai mươi chín" thành 29, "mười lăm tháng tám" thành "15 tháng 8": chỉ để dò thông tin riêng. */
const spellOut = (raw) => String(raw || '').normalize('NFKC').normalize('NFC')
  .replace(new RegExp(`(?<!\\p{L})(${ONES}) mươi (${ONES})(?!\\p{L})`, 'giu'), (_, tens, ones) => `${TEENS[tens.toLowerCase()]}${TEENS[ones.toLowerCase()]}`)
  .replace(new RegExp(`(?<!\\p{L})(${ONES}) mươi(?!\\p{L})`, 'giu'), (_, tens) => `${TEENS[tens.toLowerCase()]}0`)
  .replace(new RegExp(`(?<!\\p{L})mười (${ONES})(?!\\p{L})`, 'giu'), (_, ones) => `1${TEENS[ones.toLowerCase()]}`)
  .replace(/(?<!\p{L})mười(?!\p{L})/giu, '10')
  .replace(new RegExp(`(?<=\\d (?:tháng|thang|thg) )(${ONES})(?!\\p{L})`, 'giu'), (month) => String(TEENS[month.toLowerCase()]));
/** Chữ cái sê ri đọc thành tiếng: "59 hát pê 12345", "51 ép 12345". */
const LETTERS = { bê: 'b', bờ: 'b', xê: 'c', cờ: 'c', đê: 'd', dê: 'd', dờ: 'd', ép: 'f', phờ: 'f', gờ: 'g', giê: 'g', hát: 'h', hờ: 'h', ka: 'k', lờ: 'l', mờ: 'm', nờ: 'n', pê: 'p', pờ: 'p', ét: 's', sờ: 's', tê: 't', tờ: 't', vê: 'v', vờ: 'v', ích: 'x' };
const LETTER_NAMES = new RegExp(`(?<=\\d) (?:${Object.keys(LETTERS).join('|')})(?: (?:${Object.keys(LETTERS).join('|')}))? (?=\\d|(?:${Object.keys(SPOKEN).join('|')}) \\d)`, 'giu');
/** Bỏ chữ người ta đọc thay dấu ngăn ("29 chấm A"), và dấu thanh gõ lỡ trên chữ cái sê ri ("29Á"). */
const plateText = (flat) => flat.replace(/(?<!\p{L})(?:chấm|cham|gạch|gach|phẩy|trừ)(?: (?:ngang|nối))?(?!\p{L})/giu, ' ')
  .replace(LETTER_NAMES, (run) => ` ${run.trim().toLowerCase().split(' ').map((name) => LETTERS[name]).join('')} `)
  .replace(new RegExp(`(?<=\\d |\\d ?[a-z] )(?:${Object.keys(SPOKEN).join('|')})(?= \\d|$)`, 'giu'), (word) => SPOKEN[word.toLowerCase()])
  .replace(/(?<!\d)(\d{2})(\p{L})(?!\p{L})/gu, (_, code, letter) => code + (/đ/i.test(letter) ? letter : stripMarks(letter)))
  .replace(/ +/g, ' ');
/** Số điện thoại gõ lẫn chữ để né: "09l2345678", "0912abc345678". */
const phoneText = (flat) => flat.replace(/(?<=\d)[li](?=\d)/gi, '1').replace(/(?<=\d)o(?=\d)/gi, '0').replace(/(?<=(?<!\d)0\d{2,5})\p{L}{1,5}(?=\d{4,})/gu, '');

/** Biển số thật: hai số, một hoặc hai chữ cái (có thể kèm một số), rồi bốn hoặc năm số. Hoặc nói ngược: "12345 biển 29A". */
const PLATE = /(?<![\p{L}\d])\d{2} ?(?:chữ |chu )?(?:MĐ|[A-ZĐ]{1,2}) ?\d?(?: ?(?:số|so|đuôi|duoi|là|la|thì|thi|có|của|cua|em|mình|minh|nha|nhé|mà|ma|biển|bien|xe)(?!\p{L})){0,4} ?\d(?: ?\d){3,4}(?!\d)|(?<!\d)\d{4,5} (?:\p{L}+ ){0,4}\d{2}[A-ZĐ]{1,2}(?![\p{L}\d])/giu;
/** Năm số thì chắc hơn, nên nhận cả khi viết ngược hay tách rời từng chữ: "123.45 59-HP", "12345 HP 59", "29 a a 123 45", "NG 80 12345". */
const LOOSE_PLATES = [
  /(?<![\p{L}\d])\d ?\d ?[A-ZĐ] ?[A-ZĐ]? ?\d?(?: ?\d){5}(?!\d)/giu,
  /(?<!\d)\d(?: ?\d){4} (?:(?:biển|bien|xe|số|so|sê|ri|seri|chữ|chu) ){0,3}\d ?\d ?[A-ZĐ] ?[A-ZĐ]?(?![\p{L}\d])/giu,
  /(?<!\d)\d(?: ?\d){4} (?:(?:biển|bien|xe|số|so|sê|ri|seri|chữ|chu) ){0,3}(?!em|co|có|va|và|la|là|di|đi|tí|ti|ơi|ạ)[A-ZĐ]{1,2} \d{2}(?!\d)/giu,
  /(?<!\p{L})(?:LD|NG|NN|QT|CV) ?\d ?\d(?: ?\d){5}(?!\d)/giu,
  /(?<!\p{L})\p{Lu} \d(?: ?\d){4}(?!\d)/gu,
  /(?<!\d)\d(?: ?\d){4} (?:\p{L}+ ){0,6}(?:đầu|dau|mã|ma|biển|bien) \d{2} ?[A-ZĐ]{1,2}(?![\p{L}\d])/giu,
  /(?<!\p{L})(?:đầu|dau|mã|ma) \d{2} (?:\p{L}+ ){0,3}\d(?: ?\d){4} (?:\p{L}+ ){0,2}(?:chữ|chu|sê ri|seri) [A-ZĐ]{1,2}(?!\p{L})/giu
];
const PLATE_NOT = /^\d{2} (?:la|va|co|xe|di|đi|em|ơi|hn|sg|hp|nha) (?:\p{L}+ )*\d{4}$/iu; // "43 va 6868". Năm số, hoặc gạch nối "59-HP 1234", thì là biển thật (sê ri hai chữ của xe máy). Chữ h, g, k đều là sê ri có thật nên không chừa
const PHONE = /(?<!\d)(?:84|0)(?: ?\d){8,10}(?!\d)|(?<!\d)\d{3} \d{3} \d{3}(?!\d)|\d{8,}/;

const validDay = (day, month) => Number(day) >= 1 && Number(month) >= 1 && Number(month) <= 12 && Number(day) <= [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
const validYear = (year) => (String(year).length === 4 ? year >= 1920 && year <= new Date().getFullYear() : Number(year) >= 40 || Number(year) <= new Date().getFullYear() % 100);
/** Đọc ngược thì "6868 lúc 10h", "6868 cho xe 50cc" cũng giống biển: đuôi là đơn vị đo thì thôi. */
const isUnit = (run) => /^\d{4,5} .*\d{2}(?:cc|kg|km|cm|ml|tr|đ|xu)$/iu.test(run) || (/^\d{4,5} .*\d{2}[hkgpmts]$/u.test(run) && !/ (?:biển|bien|xe) /u.test(run) && (/^\d{4} /.test(run) || / (?:lúc|luc|giá|gia|tới|toi|khoảng|đến|trước|sau) /u.test(run)));
/** Ngày cưới, ngày kỷ niệm có năm thì không phải ngày sinh. */
const WEDDING = /(?<!\p{L})(?:cưới|cuoi|kỷ niệm|ky niem|yêu nhau)(?!\p{L})/iu;
/** Ngày, tháng và năm sinh, viết kiểu nào cũng được. "20/11" không có năm thì không tính. */
function hasBirthday(flat, raw) {
  const text = flat.toLowerCase().replace(/(\d) ?(?:tháng|thang|thg) ?(\d)/gu, '$1 $2').replace(/(\d) (?:năm|nam) (\d)/gu, '$1 $2');
  const born = /(?<!\p{L})(?:sinh|sn|ns)(?!\p{L})/u.test(text);
  for (const [, a, b, year] of text.matchAll(/(?<!\d)(?=(\d{1,2}) (\d{1,2}) (\d{4}|\d{2})(?!\d))/g)) {
    // Ba số rời "12 12 12" chỉ tính khi có dấu ngăn, có chữ "sinh", hoặc năm viết đủ.
    if (validDay(a, b) && validYear(year) && (year.length === 4 || born || Number(year) >= 40 || /\d\s?[./-]\s?\d/.test(raw))) return true;
  }
  for (const [, year, month, day] of text.matchAll(/(?<!\d)(\d{4}) (\d{1,2}) (\d{1,2})(?!\d)/g)) if (validDay(day, month) && validYear(year)) return true;
  // Sáu số liền ("191199") có thể là mã tỉnh và số: chỉ là ngày sinh khi có chữ "sinh". Xem maybeBirthday.
  for (const [, day, month, year] of text.matchAll(/(?<!\d)(\d{2})(\d{2}) ?(\d{4}|\d{2})(?!\d)/g)) if (validDay(day, month) && validYear(year) && (year.length === 4 || born)) return true;
  // "15/8 em 98", "em 98 sinh 15/8"
  if (/(?<!\d)\d{1,2} \d{1,2} (?:em|mình|minh|con|e) (?:năm )?[6-9]\d(?!\d)/u.test(text) || (born && /(?<!\p{L})(?:em|mình|minh|con|e) [6-9]\d (?:\S+ )*\d{1,2} \d{1,2}(?!\d)/u.test(text))) return true;
  if (born && [...text.matchAll(/(?<!\d)(\d{1,2})(\d{1,2})(\d{2})(?!\d)/g)].some(([, day, month, year]) => validDay(day, month) && validYear(year) && day.length + month.length === 3)) return true;
  // "sinh nhật em 15/8, em sinh năm 1998": ngày và năm nói rời.
  return /(?<!\d)\d{1,2} \d{1,2}(?!\d)/.test(text) && /(?<!\p{L})(?:sinh|sn)(?: năm| nam)? (?:19[4-9]\d|20[0-2]\d)(?!\d)/u.test(text);
}

/** Sáu số liền giống ngày sinh mà không nói rõ: không hiện, không lưu số, nhưng cũng không coi là đã nói ngày sinh. */
const maybeBirthday = (flat) => [...flat.matchAll(/(?<!\d)(\d{2})(\d{2})(\d{2})(?!\d)/g)].some(([, day, month, year]) => validDay(day, month) && validYear(year));

/**
 * Xem câu có biển thật, ngày sinh đủ hay số điện thoại không. Có thì bỏ mọi chữ số trong câu, không cố giữ lại số nào.
 * @returns {{text:string, plate:string, birthday:boolean, phone:boolean}} plate: các chữ số của biển, để không cho lại số đó
 */
function takeOutSecrets(raw) {
  let text = String(raw || '').normalize('NFKC').normalize('NFC');
  if (WEDDING.test(text) && !/(?<!\p{L})sinh(?!\p{L})/iu.test(text)) text = text.replace(/(\d{1,2}\s?[./-]\s?\d{1,2})\s?[./-]\s?(?:19|20)?\d{2}(?!\d)/g, '$1');
  const flat = flatten(spellOut(text));
  const spoken = plateText(flat);
  const plates = [PLATE, ...LOOSE_PLATES].flatMap((pattern) => [...spoken.matchAll(pattern)]).map((match) => match[0]).filter((run) => !(PLATE_NOT.test(run) && !/\d{2}\s?[-.]\s?\p{L}{2}\s?[-.]?\s?\d/u.test(text)) && !isUnit(run));
  const plate = plates.map((run) => run.replace(/^\d{2}(?= ?\p{L})/u, '').replace(/\D/g, '')).join(' ');
  const birthday = !plate && hasBirthday(flat, text);
  const phone = !plate && !birthday && PHONE.test(phoneText(flat));
  const vague = !plate && !birthday && !phone && maybeBirthday(flat);
  const hides = plate || birthday || phone || vague;
  return { text: hides ? spellOut(text).replace(/\d+/g, ' ') : text, plate, birthday, phone, vague };
}

const hidesName = (raw) => {
  const { plate, birthday, phone } = takeOutSecrets(raw);
  return Boolean(plate) || birthday || phone || hidesInName(raw) || /(?<!\d)(?:[5-9]|1[0-7])\s?t(?:uoi|uổi)?(?!\p{L})/iu.test(raw);
};

module.exports = { hasPrivateInfo, hidesInName: hidesName, takeOutSecrets, validDay };
