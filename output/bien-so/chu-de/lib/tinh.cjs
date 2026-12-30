'use strict';

const { normalizeWords, stripMarks } = require('../../khung/lib/comment-text.cjs');

/**
 * Mã tỉnh theo tên tỉnh cũ (Phụ lục 02 Thông tư 79/2024, nguồn N37 trong RESEARCH.md), để người ta nhận ra số quen.
 * Mã đầu là mã chính; người xem gõ mã khác của tỉnh đó thì theo họ.
 */
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => String(from + i));
const PROVINCES = [
  ['Cao Bằng', ['11']], ['Lạng Sơn', ['12']], ['Quảng Ninh', ['14']], ['Hải Phòng', ['15', '16'], 'hp'], ['Thái Bình', ['17']], ['Nam Định', ['18']],
  ['Phú Thọ', ['19']], ['Thái Nguyên', ['20']], ['Yên Bái', ['21']], ['Tuyên Quang', ['22']], ['Hà Giang', ['23']], ['Lào Cai', ['24']],
  ['Lai Châu', ['25']], ['Sơn La', ['26']], ['Điện Biên', ['27'], 'điện biên phủ'], ['Hòa Bình', ['28']], ['Hà Nội', [...range(29, 33), '40'], 'hn', 'hanoi', 'thủ đô'],
  ['Hải Dương', ['34']], ['Ninh Bình', ['35']], ['Thanh Hóa', ['36']], ['Nghệ An', ['37']], ['Hà Tĩnh', ['38']], ['Đà Nẵng', ['43'], 'danang'],
  ['Đắk Lắk', ['47'], 'đắc lắc', 'đăk lăk', 'đắk lăk', 'daklak', 'đaklak', 'đắklắk', 'đăklăk', 'dac lak', 'dak lak'], ['Đắk Nông', ['48'], 'đắc nông', 'đăk nông', 'daknong'], ['Lâm Đồng', ['49']],
  ['TP. Hồ Chí Minh', ['51', '41', '50', ...range(52, 59)], 'hồ chí minh', 'tp hcm', 'tphcm', 'hcm', 'sài gòn', 'saigon', 'sgn', 'sg', 'sì gòn'],
  ['Đồng Nai', ['60', '39']], ['Bình Dương', ['61']], ['Long An', ['62']], ['Tiền Giang', ['63']], ['Vĩnh Long', ['64']], ['Cần Thơ', ['65']],
  ['Đồng Tháp', ['66']], ['An Giang', ['67']], ['Kiên Giang', ['68']], ['Cà Mau', ['69']], ['Tây Ninh', ['70']], ['Bến Tre', ['71']],
  ['Bà Rịa - Vũng Tàu', ['72'], 'bà rịa vũng tàu', 'bà rịa', 'vũng tàu', 'brvt'], ['Quảng Bình', ['73']], ['Quảng Trị', ['74']],
  ['Huế', ['75'], 'thừa thiên huế', 'thừa thiên'], ['Quảng Ngãi', ['76']], ['Bình Định', ['77']], ['Phú Yên', ['78']], ['Khánh Hòa', ['79']],
  ['Gia Lai', ['81'], 'gialai'], ['Kon Tum', ['82'], 'kontum'], ['Sóc Trăng', ['83']], ['Trà Vinh', ['84']], ['Ninh Thuận', ['85']], ['Bình Thuận', ['86']],
  ['Vĩnh Phúc', ['88']], ['Hưng Yên', ['89']], ['Hà Nam', ['90']], ['Quảng Nam', ['92']], ['Bình Phước', ['93']], ['Bạc Liêu', ['94']],
  ['Hậu Giang', ['95']], ['Bắc Kạn', ['97'], 'bắc cạn'], ['Bắc Giang', ['98']], ['Bắc Ninh', ['99']]
].map(([name, codes, ...alias]) => ({ name, codes, alias }));

/** Nơi quen gọi, trỏ về mã của tỉnh cũ có nơi đó. Gọi đúng tên người xem đã gõ. */
const FAMOUS = [
  ['Đà Lạt', '49'], ['Bảo Lộc', '49'], ['Phú Quốc', '68'], ['Rạch Giá', '68'], ['Hà Tiên', '68'], ['Côn Đảo', '72'], ['Nha Trang', '79'], ['Cam Ranh', '79'],
  ['Hội An', '92'], ['Tam Kỳ', '92'], ['Sa Pa', '24', 'sapa'], ['Hạ Long', '14'], ['Móng Cái', '14'], ['Cẩm Phả', '14'], ['Cửa Lò', '37'], ['Thành phố Vinh', '37', 'tp vinh'],
  ['Sầm Sơn', '36'], ['Buôn Ma Thuột', '47', 'buôn mê thuột', 'bmt'], ['Pleiku', '81'], ['Quy Nhơn', '77', 'qui nhơn'], ['Tuy Hòa', '78'], ['Phan Thiết', '86'], ['Mũi Né', '86'],
  ['Phan Rang', '85'], ['Biên Hòa', '60'], ['Thủ Dầu Một', '61'], ['Mỹ Tho', '63'], ['Long Xuyên', '67'], ['Châu Đốc', '67'], ['Việt Trì', '19'], ['Đồ Sơn', '15'], ['Cát Bà', '15'],
  ['Tam Đảo', '88'], ['Mộc Châu', '26'], ['Đồng Hới', '73'], ['Phong Nha', '73'], ['Đông Hà', '74'], ['Thủ Đức', '51'], ['Cao Lãnh', '66'], ['Sa Đéc', '66'], ['Củ Chi', '51']
].map(([name, code, ...alias]) => ({ name, codes: PROVINCES.find((place) => place.codes.includes(code)).codes, alias }));

const PLACES = [...PROVINCES, ...FAMOUS];
/** "Vũng Tàu" gõ riêng thì gọi là Vũng Tàu, không gọi cả tên ghép. */
const SHORT = { 'vũng tàu': 'Vũng Tàu', 'bà rịa': 'Bà Rịa', 'sài gòn': 'Sài Gòn', saigon: 'Sài Gòn', sgn: 'Sài Gòn', sg: 'Sài Gòn', 'sì gòn': 'Sài Gòn' };
const WORDS = PLACES.flatMap((place) => [place.name, ...place.alias].map((text) => {
  const words = normalizeWords(text);
  const pattern = new RegExp(` (${words.split(' ').map((part) => { const bare = stripMarks(part); return bare === part ? part : `(?:${part}|${bare}${part.startsWith('đ') ? `|đ${bare.slice(1)}` : ''})`; }).join(' ')})(?= )`, 'u');
  return { place, words, pattern, label: SHORT[words] ?? (place.name === 'TP. Hồ Chí Minh' ? 'Sài Gòn' : place.name) };
})).sort((a, b) => b.words.length - a.words.length);

/** Tên nơi đầu tiên trong câu đã chuẩn hóa. Trả về nơi đó, mã chính và phần câu còn lại. */
function findPlace(words) {
  const text = ` ${words} `;
  const allPlain = stripMarks(words) === words;
  const found = [];
  for (const entry of WORDS) {
    const match = entry.pattern.exec(text);
    if (!match) continue;
    const name = match[1];
    // Tên một tiếng gõ không dấu ("hue", "vinh") chỉ tin khi cả câu không dấu.
    if (!name.includes(' ') && name !== entry.words && !allPlain) continue;
    found.push({ ...entry, name, at: match.index });
  }
  found.sort((x, y) => x.at - y.at || y.name.length - x.name.length);
  let [best] = found;
  // "xin bien hoa binh": chữ "bien" là biển số, nơi muốn nói là Hòa Bình.
  if (best && /^(?:biển|bien) /.test(best.name)) best = found.find((entry) => entry.at > best.at && entry.at < best.at + best.name.length) ?? best;
  if (!best) return null;
  return { label: best.label, codes: best.place.codes, before: text.slice(0, best.at + 1), rest: text.replace(` ${best.name} `, ' ').replace(/\s+/g, ' ').trim() };
}

const ANY_PLACE = new RegExp(`(?<![\\p{L}])(?:${PLACES.flatMap(({ name, alias }) => [name, ...alias]).flatMap((text) => [text.normalize('NFC'), stripMarks(text.toLowerCase())]).sort((a, b) => b.length - a.length).map((text) => text.replace(/[.]/g, '\\.')).join('|')})(?![\\p{L}])`, 'giu');
/** Bỏ tên tỉnh ra, để "ở Nghệ An" không bị coi là địa chỉ nhà. */
const dropPlaces = (raw) => String(raw || '').normalize('NFC').replace(ANY_PLACE, ' ');

const CODE_OF = new Map(PROVINCES.flatMap(({ name, codes }) => codes.map((code) => [code, name === 'TP. Hồ Chí Minh' ? 'Sài Gòn' : name])));

module.exports = { PROVINCES, FAMOUS, CODE_OF, findPlace, dropPlaces };
