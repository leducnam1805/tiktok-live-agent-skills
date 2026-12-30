'use strict';

const { createMatcher, normalizeWords, stripMarks } = require('../../khung/lib/comment-text.cjs');
const { isInDistress } = require('../../khung/lib/distress.cjs');
const { guessVoice } = require('../../khung/lib/viewer-voice.cjs');
const K = require('./tu-khoa.cjs');
const { CODE_OF, findPlace, dropPlaces } = require('./tinh.cjs');
const { hasPrivateInfo, takeOutSecrets, validDay } = require('./rieng-tu.cjs');

/**
 * Hiểu bình luận. Khung rút "9999" còn "99" nên ở đây luôn đọc từ bình luận gốc.
 * Thứ tự: chuyện buồn, những thứ phải bỏ (lô đề, biển giả, nói xấu, hỏi mua), rồi mới tới quê, con số, điều mong.
 * Câu hiện và đọc luôn là câu dựng lại (shown), không bao giờ là bình luận gốc.
 */
const ADULT_FROM = 19; // chỉ có năm sinh thì chưa biết ngày, nên phải từ 19 mới chắc đủ 18 tuổi

const REQUEST = /(?:^| )(?:xin|cho (?:em|con|cháu|chau|mình|minh|tôi|toi|tui|chị|chi|anh|a|e|bé|be|cô|co|chú|chu|bác|bac)|muốn|muon|mong|cầu|cau|lấy|lay|làm|lam|dập|dap|tặng|tang|đặt|dat|cần|can|order|give me|please)(?= |$)/u;
const PLATE_WORD = /(?:^| )(?:biển số xe|bien so xe|biển số|bien so|bảng số xe|bang so xe|bảng số|bang so|biển xe|bien xe|bảng xe|bang xe|biển|bien|bảng|bang|plate)(?= |$)/u;
// Tiếng đệm: bỏ hết mà chỉ còn quê, con số thì cả câu chỉ có vậy.
const POLITE = new Set(('ạ a á ơi oi đi di nha nhé nhe nhá nhà với voi dạ da vâng cho em con cháu chau mình minh tôi toi tui anh chị chi bạn ban e c m t cô chú chu bác tí ti xin một mot 1 cái cai tấm tam chiếc biển bien bảng bang số so xe tỉnh tinh thành tp quê que ở o đuôi duoi đầu dau nữa nua này nay nè ne nào nao được duoc không khong ko k giúp giup dùm dum lấy lay làm lam dập dap tặng tang muốn muon cần can nhiều nhieu cảm cam ơn on thôi thoi luôn luon đó do đấy ấy là la và va chọn chon thích thich ngày ngay cưới cuoi màu mau đây người nguoi gốc goc lúc luc hihi haha hi hello hey ok ad shop admin please plate').split(' '));
const NOT_POLITE_ALONE = new Set(['tí', 'ti', 'minh', 'chi', 'lam', 'tam']);
const SELF = /^(?:em|con|cháu|chau|mình|minh|tôi|toi|tui|anh|chị|e|c|a|nữa|nua|xin)$/;

const DIGIT_WORDS = { không: 0, một: 1, hai: 2, ba: 3, bốn: 4, tư: 4, năm: 5, lăm: 5, sáu: 6, bảy: 7, bẩy: 7, tám: 8, chín: 9 };
const PLAIN_DIGITS = Object.fromEntries(Object.entries(DIGIT_WORDS).map(([word, digit]) => [stripMarks(word), digit]));
/** "biển sáu tám sáu tám" thành "biển 6868". Dưới ba tiếng thì chỉ tính khi đi sau "biển", "số", "đuôi". */
function wordsToDigits(words) {
  const list = words.split(' ');
  const out = [];
  for (let i = 0; i < list.length;) {
    let end = i;
    while (end < list.length && (Object.hasOwn(DIGIT_WORDS, list[end]) || Object.hasOwn(PLAIN_DIGITS, list[end]))) end++;
    const run = list.slice(i, end);
    const after = /^(?:biển|bien|số|so|đuôi|duoi|bảng|bang)$/.test(list[i - 1] ?? '');
    if (run.length >= 4 || (run.length >= 2 && after && !/^(?:năm|nam|tháng|thang|ngày|ngay|bánh|banh)$/.test(list[end] ?? '') && !(run.length === 2 && /^(?:năm|nam|ba|hai|một)$/.test(run[1])))) {
      out.push(run.map((word) => DIGIT_WORDS[word] ?? PLAIN_DIGITS[word]).join(''));
      i = end;
    } else {
      out.push(...(run.length ? run : [list[i]]));
      i = Math.max(end, i + 1);
    }
  }
  return out.join(' ');
}

const FORMS = [
  ['nguquy', /(?:^| )(?:ngũ quý|ngu quy|ngũ quí|ngu qui)(?: (?:số |con )?(\d))?(?= |$)/u, (digit = '8') => digit.repeat(5), 'ngũ quý'],
  ['tuquy', /(?:^| )(?:tứ quý|tu quy|tứ quí|tu qui)(?: (?:số |con )?(\d))?(?= |$)/u, (digit = '8') => digit.repeat(4), 'tứ quý'],
  ['ganh', /(?:^| )(?:số gánh|so ganh|biển gánh|bien ganh|gánh)(?= |$)/u, () => '67876', 'số gánh'],
  ['tien', /(?:^| )(?:số tiến|sảnh tiến|sanh tien|biển tiến|tiến lên|số sảnh|sảnh rồng)(?= |$)/u, () => '5678', 'số tiến'],
  ['lui', /(?:^| )(?:số lùi|so lui|sảnh lùi|biển lùi)(?= |$)/u, () => '8765', 'số lùi'],
  ['lap', /(?:^| )(?:số lặp|so lap|số đôi|số kép|so kep)(?= |$)/u, () => '2323', 'số lặp']
];
const COUNTED = /(?:^| )(\d|hai|ba|bốn|bon|năm|nam) (?:số|so|con) (\d)(?= |$)/u; // "5 số 9"
const COUNT_WORDS = { hai: 2, ba: 3, bốn: 4, bon: 4, năm: 5, nam: 5 };

/** Số đi kèm giờ, tiền, tuổi, điểm: không phải số xin trên biển. */
const MEASURES = [
  /(?<!\d)\d\s+(?:con\s+)?(?:số|so)(?!\s*\d|\p{L})/giu,
  /(?<=(?<!\p{L})(?:nhà|nha)(?: (?:em|mình|minh|tôi|toi|con|anh|chị))? (?:ở |o )?)\d{1,3}(?=\s+\p{L}+\s+\p{L}+)/giu,
  /(?<!\p{L})(?:honda|yamaha|exciter|ex|wave|winner|sirius|dream|future|cub|vario|vision|nvx|sh|air ?blade|ab|lead|vespa)\s?(?:50|67|78|79|81|82|86|100|110|125|135|150|155|160|175|250|300|350)(?!\d)|(?<!\p{L})vf\s?\d(?!\d)|(?<!\p{L})q\.?\s?\d{1,2}(?!\d)/giu,
  /(?<!\d)\d\s+(?:số|so)(?:\s+(?:cuối|cuoi|đuôi|duoi))?\s+(?=\d{3})/giu,
  /(?<=(?:^|\s)(?:em|anh|chị|chi|nhà|nha|mình|có|co)\s+)\d\s+con(?=\s+(?:xin|nhỏ|nho|rồi))/giu,
  /(?<!\d)\d\s+(?:anh em|chị em|chi em|đứa|mẹ con|vợ chồng|người|nguoi)(?!\p{L})/giu,
  /(?<!\d)\d{1,2}\s+(?:năm|nam)(?!\p{L}|\s*\d)/giu,
  /(?<!\d)\d{1,2}\s?t(?!\p{L})/giu,
  /(?<=(?:^|\s)(?:em|e|con|cháu|chau|mình|minh)\s+(?:(?:năm nay|nam nay)\s+)?(?:(?:mới|moi|được|duoc)\s+)?)(?<!(?:cho|tặng|tang|của|cua)\s+(?:em|e|con|cháu|chau|mình|minh)\s+)\d{2}(?=\s+(?:xin|muốn|muon)|\s*$)/giu,
  /(?<!\d)\d{1,2}\s+(?=(?:tấm |tam |cái |cai )?(?:biển|bien|bảng|bang)(?!\p{L}))|(?<!\p{L})(?:lần|lan)(?: thứ| thu)? \d+/giu,
  /(?<!\p{L})(?:nhà|nha)(?: (?:em|mình|minh|tôi|toi|con|anh))? (?:ở |o )?(?:số|so) \d+[\p{L}\d/]*|(?<!\p{L})(?:số|so) \d+[\p{L}\d/]* (?=(?:ngõ|ngo|ngách|hẻm|hem|đường|duong|phố|pho) )/giu,
  /(?<!\d)\d+\s*(?:hoa|bông|bong|quà|qua|donut|rose)(?!\p{L})(?:\s*(?:hồng|hong))?/giu,
  /(?<!\d)\d{1,2}\s*(?:h|g|giờ|gio|:)\s*(?:\d{1,2}(?:\s*(?:p|phút|phut))?|rưỡi|kém)?(?![\p{L}\d])/giu,
  /(?<!\d)\d[\d.,]*\s*(?:k|đ|vnđ|vnd|tr|triệu|trieu|tỷ|tỉ|nghìn|nghin|ngàn|ngan|trăm|tram|đồng|dong|xu|usd|\$|%)(?!\p{L})/giu,
  /(?<!\d)\d[\d.,]*\s*(?:điểm|diem|tuổi|tuoi|phút|phut|tiếng|người|nguoi|lần|km|kg|cm|cc|m2|lít|cân|cái|cai|tấm|tam|chiếc|chiec|đứa|dua|tim|view|follow|lượt|luot|ngày|ngay|tuần|tuan|năm nay|năm nữa|năm rồi|tháng nữa|bữa|hôm|buổi|chỗ|bánh|bán)(?!\p{L})/giu,
  /(?<=(?:^|\s)(?:số nhà|so nha|ngõ|ngo|ngách|hẻm|hem|lớp|lop|cấp|cap|đời|doi|(?<!hải |hai |Hải |Hai )(?:phòng|phong)|tầng|tang|quận|quan|phường|phuong|đường|duong|quốc lộ|ql|tuổi|tuoi|top|hạng|hang|tập|level|lv|khóa)\s*)\d+[\p{L}\d/]*/giu
];

const validDate = validDay;
const two = (value) => String(value).padStart(2, '0');
/** Một, hai số thì lặp cho đủ bốn; ba số thì thêm số đầu ở trước. */
const fill = (digits) => (digits.length === 1 ? digits.repeat(4) : digits.length === 2 ? digits.repeat(2) : digits.length === 3 ? digits[0] + digits : digits);
const thisYear = () => new Date().getFullYear();

/** Tìm năm sinh: "năm sinh 1998", "sn 98", "2k5", "9x" thì không. */
function takeBirthYear(text) {
  let year = 0;
  const rest = text
    .replace(/(?<![\p{L}\d])2k\s?(\d{1,2})(?!\d)/giu, (_, tail) => { year = 2000 + Number(tail); return ' '; })
    .replace(/(?<!\p{L})(?:năm sinh|nam sinh|sinh năm|sinh nam|sinh|sn|(?:em|mình|minh) (?:đời|doi))\s*(?:của (?:em|mình|tôi|con|anh) |là |la )?((?:19|20)\d{2}|\d{2})(?![\d/.-])/giu, (_, digits) => {
      year = digits.length === 4 ? Number(digits) : Number(digits) > thisYear() % 100 ? 1900 + Number(digits) : 2000 + Number(digits);
      return ' ';
    });
  // "em 2012 xin biển": chỉ tính khi còn nhỏ; "em 1998 xin biển" thì cứ cho 1998.
  const young = /(?<=^|\s)(?<!(?:cho|tặng|tang|của|cua)\s)(?:em|e|con|cháu|chau)\s+(20\d{2})(?=\s+(?:xin|nè|ne|nha|đây|ạ)|\s*$)/iu.exec(rest);
  if (!year && young && Number(young[1]) <= thisYear() && thisYear() - young[1] < ADULT_FROM) return { year: Number(young[1]), rest: rest.replace(young[1], ' ') };
  return { year, rest };
}

/** Tự nói dưới 18 tuổi, hoặc còn học phổ thông. */
const SCHOOL_AGE = /(?<!\p{L})(?:lớp|lop) (?:[1-9]|1[0-2])(?!\d)|(?<!\p{L})(?:cấp|cap) [123](?!\d)|(?<!\p{L})(?:lớp|lop|cấp|cap) (?:một|mot|hai|ba|bốn|bon|năm|nam|sáu|sau|bảy|bay|tám|tam|chín|chin|mười|muoi)(?!\p{L})|(?<!\p{L})(?:tiểu học|tieu hoc|mẫu giáo|mau giao|mầm non|mam non|học sinh|hoc sinh|hs|thcs|thpt|chưa đủ 18|chua du 18|chưa 18|em còn nhỏ|em con nho)(?!\p{L})|(?<!\p{L})(?:mười|muoi) (?:một|hai|ba|bốn|lăm|sáu|bảy|mot|bon|lam|sau|bay) (?:tuổi|tuoi)/iu;
const TEACHER = /(?<!\p{L})(?:giáo viên|giao vien|cô giáo|co giao|thầy giáo|thay giao|dạy|phụ huynh|(?:làm|lam|bán|ban)(?: \S+){0,3} (?:trường|truong))(?!\p{L})/iu;
const THING_AGE = /(?<!\p{L})(?:quán|quan|shop|tiệm|tiem|công ty|cong ty|cửa hàng|xe)(?: (?:của|cua))?(?: (?:em|con|mình|minh|tôi|anh))? (?=\d+ (?:tuổi|tuoi))/giu;
const FORMER = /(?<!\p{L})(?:hồi|ngày xưa|ngay xua|năm xưa) (?:\S+ ){0,4}(?:học|lớp)|(?:học sinh|hoc sinh) (?:cũ|cu)(?!\p{L})|(?:họp|hop) (?:lớp|lop)|(?:lớp|lop) \d{1,2} (?:cũ|cu)(?!\p{L})|(?:lớp|lop) \d{1,2} (?:năm|nam) (?:19\d\d|20[01]\d)/iu;
const SAYS_CLASS = /(?<!\p{L})(?:em|con|cháu|chau|mình|minh|e) (?:(?:đang|dang|mới|moi|còn) )?(?:học |hoc )?(?:lớp|lop) (?:[1-9]|1[0-2])(?!\d)/iu;
function isMinor(raw) {
  const text = raw.replace(THING_AGE, (thing) => `${thing.trim()} hơn `).replace(/hơn \d+ (?:tuổi|tuoi)/giu, ' ');
  // "con 8" là số tám, không phải tám tuổi: một chữ số chỉ là tuổi khi có "năm nay", "mới", "tuổi".
  const ages = [...text.matchAll(/(?<!\d|xe )(\d{1,2})\s?(?:tuổi|tuoi|t)(?![\p{L}\d])/giu),
    ...text.matchAll(/(?<=(?:^|\s))(?<!(?:cho|tặng|tang|của|cua)\s)(?:em|e|con|cháu|chau|mình|minh)\s+(?:(?:năm nay|nam nay|mới|moi|được|duoc)\s+)+(\d{1,2})(?=\s+(?:xin|muốn|muon)|\s*$)/giu),
    ...text.matchAll(/(?<=(?:^|\s))(?<!(?:cho|tặng|tang|của|cua|biển|bien|số|so|xin|đi|\d)\s)(?:em|e|con|cháu|chau|mình|minh)\s+(0\d|1[0-7])(?=\s+(?:xin|muốn|muon)|\s*$)/giu)].map((match) => Number(match[1]));
  return ages.some((age) => age > 0 && age < 18) || (SCHOOL_AGE.test(text) && !FORMER.test(text) && (!TEACHER.test(text) || SAYS_CLASS.test(text)));
}
const RIDES = [...new Set(K.VEHICLES.flatMap(([, names]) => names))].join('|');
/** "con sh", "con xe", "con vợ" và người đã lấy vợ, lấy chồng thì không phải trẻ em. "Tí ơi" là gọi chủ tiệm. */
const NOT_CHILD = new RegExp(`(?:^| )(?:con (?:${RIDES}|xe|vợ|vo|bạn|ban)|(?:bé|be) (?:tí|ti|chủ|shop)(?= (?:ơi|oi)))(?= |$)`, 'gu');
const MARRIED = /(?:^| )(?:lấy|lay) (?:chồng|chong|vợ|vo)(?= |$)|(?:^| )(?:đám cưới|dam cuoi)(?= |$)/u;
const speaksOfChild = (words) => !MARRIED.test(words) && CHILD.test(words.replace(NOT_CHILD, ' '));
const CHILD = new RegExp(`(?:^| )(?:cho|tặng|tang|của|cua) (?:hai |2 |các |cac |đứa |thằng |em )?(?:con|cháu|chau)(?! (?:xin|biển|bien|bảng|bang|số|so|một|mot|1|với|voi|nha|nhé|nhe|ạ|a|đi|di|tấm|cái|\\d+)(?: |$))(?= |$)|(?:^| )(?:cho|tặng) con$|(?:^| )(?:cho|tặng|tang) cu(?= |$)|(?:^| )(?:${K.either('con trai', 'con gái', 'cháu trai', 'cháu gái', 'cháu nội', 'cháu ngoại', 'con em', 'con mình', 'con tôi', 'con nhà em', 'thằng cu', 'cu tí', 'cu tý', 'em bé', 'nhóc', 'nhóc nhà', 'sinh nhật con', 'sinh nhật cháu', 'đứa nhỏ', 'con út')})(?= |$)|(?:^| )bé(?= |$)|(?:^| )(?:cho|tang|cua|sinh nhat|bien) be(?= |$)`, 'u');

/**
 * Con số trên biển.
 * @returns {{code?:string, digits?:string, form?:string, odd?:boolean, bare?:boolean, rest:string}} odd: có dãy số không dùng được
 */
function readNumbers(text, { asking, place }) {
  text = text.replace(/(?:^| )(ba|bốn|năm) (?:số|con) (\S+)(?= |$)/u, (run, count, digit) => (Object.hasOwn(DIGIT_WORDS, digit) ? ` ${COUNT_WORDS[count]} số ${DIGIT_WORDS[digit]}` : run));
  // Mã tỉnh nói rõ: "tỉnh 68", "mã 43", "đầu 29".
  let code = '';
  let rest = text.replace(/(?:^| )(?:mã tỉnh|ma tinh|tỉnh|tinh|mã|đầu số|đầu|dau|dân|dan|quê|que) (\d{2})(?= |$)/u, (_, digits) => { code = digits; return ' '; });
  const date = /(?:^| )(\d{1,2}) ?(?:[/.-]|tháng|thang) ?(\d{1,2})(?= |$)/u.exec(rest);
  const dated = /(?:ngày|ngay|cưới|cuoi|kỷ niệm|ky niem|sinh nhật|sinh nhat|yêu nhau)/u.test(text);
  if (date && !validDate(date[1], date[2]) && Number(date[2]) <= 12 && Number(date[1]) <= 31) return { code, rest: rest.replace(date[0], ' ') }; // 30/2
  if (date && validDate(date[1], date[2]) && (asking || dated)) {
    return { code, digits: `${two(date[1])}-${two(date[2])}`, form: 'ngay', rest: rest.replace(date[0], ' ').replace(/(?:^| )(?:ngày|ngay|cưới|cuoi|kỷ niệm|ky niem)(?= |$)/gu, ' ') };
  }
  rest = rest.replace(/(\d{1,2}) ?- ?(\d{1,2})(?!\d)/gu, (run, a, b) => (a.length === 2 && b.length === 2 && asking ? `${a} ${b}` : ' ')); // tỉ số 2-1
  if (dated) {
    const spaced = /(?:^| )(\d{1,2}) (\d{1,2})(?= |$)/u.exec(rest);
    if (spaced && validDate(spaced[1], spaced[2])) return { code, digits: `${two(spaced[1])}-${two(spaced[2])}`, form: 'ngay', rest: rest.replace(spaced[0], ' ').replace(/(?:^| )(?:kỷ niệm|ky niem|sinh nhật|sinh nhat)(?= |$)/gu, ' ') };
  }
  const counted = COUNTED.exec(rest);
  if (counted) {
    const times = Number(COUNT_WORDS[counted[1]] ?? counted[1]);
    if (times >= 2 && times <= 5) return { code, digits: fill(counted[2].repeat(times)), rest: rest.replace(counted[0], ' ') };
  }
  // "567.89", "68-68" là một số; "43 6868", "43-6868" là mã và số.
  const runs = [...rest.matchAll(/\d+(?:[.\-]\d+)*/g)].map((match) => match[0]);
  rest = rest.replace(/\d+(?:[.\-]\d+)*/g, ' ');
  if (!runs.length) return { code, rest };
  const parts = runs.flatMap((run) => (/^\d{3}\.\d{2}$/.test(run) ? [run.replace('.', '')] : run.split(/[.\-]/)));
  const joined = parts.join('');
  const [first, ...others] = parts;
  const tail = others.join('');
  if (!code && first.length === 2 && (tail.length === 4 || tail.length === 5)) return { code: first, digits: tail, rest };
  if (parts.length === 1 && place && first.length === 2 && place.codes.includes(first)) return { code: first, digits: fill(first), rest };
  if (joined.length <= 5) return { code, digits: fill(joined), rest };
  if (parts.length === 1 && (first.length === 6 || first.length === 7)) {
    if (!asking) return { code, bare: true, odd: true, rest };
    return CODE_OF.has(first.slice(0, 2)) ? { code: first.slice(0, 2), digits: first.slice(2), rest } : { code, odd: true, rest };
  }
  const usable = parts.find((part) => part.length >= 4 && part.length <= 5) ?? parts.find((part) => part.length <= 5);
  return usable && parts.length > 1 ? { code, digits: fill(usable), rest } : { code, odd: true, bare: !asking, rest };
}

const DESIRES = K.DESIRES.map(({ group, say }) => ({ group, say: new RegExp(`(?:^| )(${K.either(...say)})(?= |$)`, 'u') }));
function findDesire(words, asking) {
  const match = createMatcher(words);
  for (const { group, say } of DESIRES) {
    const phrase = say.exec(words)?.[1];
    if (phrase && (asking || !K.WISH_CHAT.test(words))) return { group, phrase };
  }
  if (!asking) return null;
  for (const { group, words: list } of K.DESIRES) {
    const phrase = list.find((entry) => (entry.includes(' ') ? new RegExp(`(?:^| )(?:${K.either(entry)})(?= |$)`, 'u').test(words) : match.has(entry, { singlePlain: entry === 'thi' })));
    if (phrase) return { group, phrase };
  }
  return null;
}
const DESIRE_SHOWN = { exam: 'cho kỳ thi', trade: 'cho việc buôn bán', love: 'cho chuyện tình duyên', newcar: 'cho xe mới', health: 'mong sức khỏe', work: 'cho công việc', family: 'cho gia đình', road: 'đi đường bình an' };

const OUR_COLORS = [['tim', /(?:^| )(?:tím|tim)(?= |$)/u], ['hong', /(?:^| )(?:hồng|hong)(?= |$)/u], ['reu', /(?:^| )(?:xanh rêu|xanh reu|rêu)(?= |$)/u], ['nau', /(?:^| )(?:nâu|nau)(?= |$)/u]];
/** Màu của biển thật, hoặc màu tiệm không có. */
const OTHER_COLORS = /(?:^| )(?:(?:biển|bien|bảng số|bang so|bảng|màu|mau|nền|nen)(?: số| so| xe| màu| mau| nền)* (?:xanh|đỏ|do|vàng|vang|trắng|trang|đen|den|cam|xám|bạc|gold)(?: (?:đỏ|vàng|dương|duong|lá|la|biển|quân đội|quan doi|taxi|công an))?|quân đội|quan doi|công vụ|ngoại giao|ngoai giao|biển ng|biển nn)(?= |$)/u;

function findVehicle(words) {
  const match = createMatcher(words);
  for (const [vehicle, names] of K.VEHICLES) {
    const name = names.find((text) => match.has(text, { singlePlain: true }));
    if (name) return { vehicle, name };
  }
  return null;
}
const without = (words, phrase) => ` ${words} `.replace(` ${phrase} `, ' ').replace(` ${stripMarks(phrase)} `, ' ').trim();
const squeeze = (text) => text.replace(/\s+/g, ' ').trim();

/** Bỏ dấu câu nhưng giữ dấu nối giữa các chữ số, để còn nhận ra "567.89" và "20/11". */
const tidy = (text) => squeeze(text.normalize('NFC').toLowerCase()
  .replace(/(?<=\d)\s*([./-])\s*(?=\d)/g, '$1').replace(/(?<=\d),(?=\d)/g, '.')
  .replace(/(?<!\d)[./-]|[./-](?!\d)/g, ' ')
  .replace(/[^\p{L}\p{N}./-]+/gu, ' ').replace(/(?<=\p{L})(?=\d)|(?<=\d)(?=\p{L})/gu, ' '))
  .split(' ').map((word) => (/\d/.test(word) ? word : normalizeWords(word))).join(' ');

function understand(raw) {
  const secrets = takeOutSecrets(raw);
  const words = normalizeWords(raw);
  if (!words) return { wish: null };
  const parts = [words, ...String(raw).split(/[,.;!?\n]+/).map(normalizeWords)].filter(Boolean);
  const mourning = parts.some(K.isMourning);
  const heavy = !mourning && K.isHeavy(words);
  const ill = !mourning && K.isIll(words);
  const sad = mourning ? 'tang' : ill ? 'om' : heavy ? 'nang' : '';

  if (!mourning) {
    if (K.GAMBLING.test(words.replace(/(biển|bien) (?:số|so) (?=(?:may mắn|may man)(?! (?:hôm nay|hom nay|nay|tối nay)))/gu, '$1 ')) || K.FAKE_PLATE.test(words) || K.INSULT.test(words) || K.RUDE.test(words) || K.REGION_JAB.test(words)) return { wish: null };
    if (K.BUYING.test(words)) return { wish: null, buying: true };
  }

  const minor = isMinor(secrets.text);
  const born = takeBirthYear(secrets.text);
  let text = born.rest;
  for (const measure of MEASURES) text = text.replace(measure, ' ');
  text = wordsToDigits(tidy(text));
  const fromCode = /^(?:(?:dân|dan|quê|que|người|nguoi) )?(\d{2}) (?:đây|day|nè|ne)(?= |$)(?! (?:là|la) )/u.exec(text);
  if (fromCode && CODE_OF.has(fromCode[1])) text = text.replace(fromCode[0], ` tỉnh ${fromCode[1]} xin biển `).trim();
  const chat = squeeze(text.replace(K.SMALL_TALK, ' '));
  const plateWord = PLATE_WORD.test(chat);
  const asking = !(K.NOT_ASKING.test(chat)) && REQUEST.test(chat) && (plateWord || /(?:^| )xin(?= |$)|\d/u.test(chat));
  const begs = /(?:^| )xin(?= |$)/u.test(chat);
  const found = findPlace(chat);
  const place = found && !begs && !plateWord && K.STATEMENT.test(found.before) ? null : found;
  const numbers = readNumbers(place ? place.rest : chat, { asking: asking || plateWord, place });
  const form = FORMS.map(([id, pattern, make, label]) => ({ id, label, make, match: pattern.exec(chat) })).find((entry) => entry.match);
  const plainTien = !form && plateWord && /(?:^| )(?:so tien|sanh tien)(?= |$)/.test(chat);
  const color = OUR_COLORS.find(([, pattern]) => pattern.test(chat) && (plateWord || asking || ((found || numbers.digits) && (/(?:^| )(?:màu|mau)(?= )/u.test(chat) || findVehicle(chat)))))?.[0] ?? '';
  const otherColor = !color && OTHER_COLORS.test(chat);
  const ride = findVehicle(chat);

  let digits = numbers.digits ?? '';
  let shape = numbers.form ?? '';
  if (form && (!digits || form.match[1] || digits.length < 4 || ['nguquy', 'tuquy'].includes(form.id))) [digits, shape] = [form.make(form.match[1]), form.id];
  if (plainTien && !digits) [digits, shape] = ['5678', 'tien'];
  const tooYoung = born.year && thisYear() - born.year < ADULT_FROM;
  if (born.year && !tooYoung && born.year > 1920) [digits, shape] = [String(born.year), 'namsinh'];

  const priv = Boolean(secrets.plate || secrets.birthday || secrets.phone || secrets.vague || minor || tooYoung || numbers.odd);
  if (priv) { digits = ''; shape = ''; }

  // Lời "xin số" trống, câu hỏi, khen, tán gẫu: không phải xin biển.
  if (!sad) {
    if (K.ASKS_ANY_NUMBER.test(chat) && !digits && !place && !numbers.code) return { wish: null };
    const orders = /(?:^| )(?:cho (?:em|mình|minh|con|anh|chị|chi|tôi|toi|e)|muốn|muon|cần|can|lấy|lay)(?= |$)/u.test(chat) || (/^(?:tí |ti )?(?:làm|lam)(?= )/u.test(chat) && digits);
    if (!begs && ((K.STORY.test(chat) && !(orders && digits && /^(?:tí |ti )?(?:làm|lam) .*(?:^| )(?:nha|nhé|nhe|giúp|giup|đi|di|cho|gia đình|gia dinh)(?= |$)/u.test(chat))) || (plateWord && K.PRAISE.test(chat) && !orders)) && !secrets.plate) return { wish: null };
    if (found && !place) return { wish: null };
    if (K.TURN.test(chat) && !digits) return { wish: null, turn: true };
    if (K.HOW.test(chat)) return { wish: null, turn: true };
    if (K.QUESTION.test(chat) && !(secrets.plate && asking)) return { wish: null };
    if (!asking && !secrets.plate && (K.PRAISE.test(chat) || K.NOT_ASKING.test(chat))) return { wish: null };
    if (K.SEA.test(chat) && !/(?:^| )xin(?= |$)/u.test(chat)) return { wish: null };
  }

  const code = numbers.code || (place ? place.codes[0] : '');
  const known = CODE_OF.has(code);
  const wish = {
    place: place?.label ?? (known ? CODE_OF.get(code) : ''), code: known ? code : '', digits, form: shape,
    color, vehicle: ride?.vehicle ?? '', avoid: secrets.plate
  };
  const child = speaksOfChild(words);
  if (child && ['ngay', 'namsinh'].includes(shape)) { wish.digits = ''; wish.form = ''; }
  const hidden = priv || child || hasPrivateInfo(dropPlaces(born.rest).replace(/biển số|bien so/giu, ' '));
  const done = (fields) => {
    const result = { ...wish, ...fields };
    result.anonymous = Boolean(['tang', 'om', 'nang'].includes(result.special) || minor || tooYoung || secrets.birthday || child);
    result.solemn = ['tang', 'om', 'nang'].includes(result.special) || undefined; // khung giữ lời này cho các món quà sau
    result.key = [result.special, result.code, result.digits || result.group || result.kind, result.color, result.vehicle].filter(Boolean).join(':');
    result.shown = shownOf(result, hidden);
    return { wish: result };
  };

  if (sad) {
    if (mourning || asking || plateWord || /(?:^| )(?:mẹ|bố|ba|má|cha|vợ|chồng|ông|bà|em|con|mình|me|bo|tôi)(?= )/u.test(words)) {
      return mourning || asking || plateWord || ill ? done({ kind: 'wish', group: 'family', special: sad, color: '' }) : { wish: null };
    }
    return { wish: null };
  }

  if (K.FORTUNE.test(words)) return done({ kind: 'wish', group: 'road', special: 'menh', digits: '', form: '' });
  const wantsChange = K.CHANGE.test(chat);
  const unlucky = K.UNLUCKY.test(chat);
  if (wantsChange && (asking || plateWord || digits || unlucky || /(?:^| )(?:số|so) (?:khác|khac)(?= |$)/u.test(chat))) {
    const to = !priv && /(?:sang|thành|qua|lấy|thanh) (?:số |so |biển |bien )?(\d{1,5})(?= |$)/u.exec(chat)?.[1];
    return done({ kind: 'wish', special: unlucky ? 'xui' : 'doi', digits: to ? fill(to) : '', form: '', avoid: to ? '' : digits });
  }

  // Cả câu chỉ có quê, con số, tên xe, màu và tiếng đệm.
  let leftover = numbers.rest;
  for (const phrase of [ride?.name, form?.match[0].trim(), 'ngũ quý', 'tứ quý'].filter(Boolean)) leftover = without(leftover, phrase);
  if (color) leftover = OUR_COLORS.reduce((left, [, pattern]) => left.replace(pattern, ' '), leftover);
  const extra = squeeze(leftover).split(' ').filter((word) => word && !POLITE.has(word) && !/\d/.test(word));
  const short = extra.length === 0;
  const desire = findDesire(chat, asking || plateWord);

  if (secrets.plate && !asking && extra.length > 2) return { wish: null }; // kể về xe người khác
  if (numbers.bare && !born.year && !place) return { wish: null, long: true };
  const specific = Boolean(digits || wish.code || place || priv);
  if (secrets.phone && short && !asking) return { wish: null, long: true };
  const enough = asking || short || Boolean(secrets.plate) || (plateWord && (specific || desire || form || color || otherColor) && extra.length <= 4) || (form && extra.length <= 2) || (born.year && extra.length <= 2);
  if (!enough && !(desire && !specific)) return { wish: null };

  const pair = /(?:^| )(?:cặp biển|cap bien|cặp bảng|biển đôi|bien doi|hai biển|2 biển|đôi biển|hai tấm|2 tấm)(?= |$)/u.test(normalizeWords(raw));
  const special = pair ? 'cap' : otherColor ? 'mau' : '';
  const unclear = asking && extra.length > 5 && !desire && !specific;
  const fields = { special, unclear: unclear || undefined, group: desire?.group };
  if (specific || form || color || ride || special) {
    if (!specific && !desire && !asking && !plateWord) return { wish: null }; // "xe máy", "tím"
    return done({ kind: digits || wish.code || place || form || color || ride ? 'named' : 'wish', ...fields });
  }
  if (desire) return done({ kind: 'wish', ...fields });
  if (plateWord && (asking || short) || (asking && short && /(?:^| )xin(?= |$)/u.test(chat) && !extra.length && chat.split(' ').length > 1 && plateWord)) return done({ kind: 'ask', ...fields });
  return { wish: null };
}

/** Câu dựng lại để hiện và đọc. Có gì riêng tư thì chỉ "xin biển". */
function shownOf(wish, hidden) {
  if (hidden || wish.anonymous || ['menh', 'xui'].includes(wish.special)) return 'xin biển';
  if (wish.special === 'doi') return 'xin biển khác';
  const number = wish.form === 'namsinh' ? `năm sinh ${wish.digits}` : wish.form === 'ngay' ? `ngày ${wish.digits}` : wish.digits;
  const head = wish.special === 'cap' ? 'xin cặp biển' : 'xin biển';
  return [head, wish.place, number, wish.group && !wish.digits && !wish.place ? DESIRE_SHOWN[wish.group] : ''].filter(Boolean).join(' ');
}

const readComment = (_clean, raw = _clean) => understand(raw).wish;

const BUY_REPLY = { as: 'Tí trả lời chung', text: 'Tí chỉ vẽ biển đồ chơi trên màn hình, không làm, không bán biển gắn xe. Biển thật thì bạn hỏi cơ quan công an nha.' };

/** Chưa rõ muốn gì thì hỏi lại trên thẻ; hỏi mua biển thật thì trả lời chung. */
function isRaisingHand(clean, raw = clean) {
  const { wish, buying, turn, long } = understand(raw);
  if (wish) return false;
  if (buying) return BUY_REPLY;
  if (turn || long) return true;
  const words = normalizeWords(raw);
  if (K.GAMBLING.test(words) || K.FAKE_PLATE.test(words) || K.ASKS_ANY_NUMBER.test(words) || K.RUDE.test(words) || K.INSULT.test(words) || K.NOT_ASKING.test(words) || /(?:^| )(?:cảm ơn|cam on|cám ơn)(?= |$)/u.test(words)) return false;
  const list = words.split(' ');
  if (list.length <= 5 && list.every((word) => POLITE.has(word) && !NOT_POLITE_ALONE.has(word)) && list.some((word) => SELF.test(word))) return true;
  const spelled = String(raw).trim().split(/\s+/);
  return spelled.length <= 4 && spelled.every((word) => /^\p{Lu}\p{Ll}*$/u.test(word)) && guessVoice(raw) !== null;
}

/** Che trước khi lưu vào máy. Có chuyện riêng thì lưu nhãn thay cả câu. */
function keepText(raw) {
  const text = String(raw ?? '');
  const secrets = takeOutSecrets(text);
  if (secrets.plate) return '[đã che: biển số xe]';
  if (secrets.birthday) return '[đã che: ngày sinh]';
  if (secrets.phone) return '[đã che: dãy số dài]';
  if (secrets.vague) return '[đã che: sáu số giống ngày sinh]';
  const words = normalizeWords(text);
  if (isInDistress(text)) return '[đã che: lời tuyệt vọng]';
  if (K.isMourning(words) || K.isHeavy(words) || K.isIll(words)) return '[đã che: chuyện gia đình]';
  const born = takeBirthYear(text);
  if (isMinor(text) || speaksOfChild(words) || (born.year && thisYear() - born.year < ADULT_FROM)) return '[đã che: trẻ em]';
  return hasPrivateInfo(dropPlaces(born.rest).replace(/biển số|bien so/giu, ' ')) ? '[đã che: địa chỉ, trường lớp hoặc họ tên]' : text;
}

/**
 * Câu này có chuyện buồn, trẻ em hoặc ngày sinh: từ đây tới hết buổi gọi người đó là "Một bạn".
 * Chuyện buồn hay lời tuyệt vọng thì trả về lời xin THƯƠNG, để lượt đang chờ và quà của họ không ra lời vui.
 */
function hidesViewer(raw, { distress = false } = {}) {
  const label = /^\[đã che: (chuyện gia đình|ngày sinh|trẻ em)\]$/.exec(keepText(raw))?.[1];
  if (!label && !distress) return false;
  if (label !== 'chuyện gia đình' && !distress) return true;
  return readComment(raw) ?? { kind: 'wish', group: 'family', place: '', code: '', digits: '', form: '', color: '', vehicle: '', avoid: '', special: 'nang', anonymous: true, solemn: true, key: 'nang', shown: 'xin biển' };
}

module.exports = { hidesViewer, readComment, isRaisingHand, keepText, fill };
