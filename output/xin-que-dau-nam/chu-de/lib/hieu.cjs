'use strict';

const { normalizeWords, stripMarks } = require('../../khung/lib/comment-text.cjs');
const { isInDistress } = require('../../khung/lib/distress.cjs');
const { hasPrivateInfo } = require('./rieng-tu.cjs');

/**
 * Hiểu bình luận. Thứ tự ưu tiên theo kịch bản, mục "Thứ tự ưu tiên":
 * (1) chữ xăm đi cùng "xin": câu cố định, không rút
 * (2) nhóm câu cố định (bốc quẻ, gieo quẻ, bói, tarot, tử vi, xem hạn, fortune, lucky...): câu cố định, không rút
 * (3) số đề, số may mắn: bỏ qua
 * (4) chỉ khi không dính ba nhóm trên mới xét: rút thẻ, xin thẻ, xin quẻ
 * Rùa không bao giờ nói chữ "quẻ", "xăm": màn hình và giọng chỉ dùng "xin thẻ".
 */
const FIXED = 'Mình không đoán điều gì, chỉ gửi lời chúc. Gõ rút thẻ nhé.';
const ASK_BACK = 'Bạn muốn rút thẻ không? Gõ rút thẻ nhé.';
const SOURCE = 'Thẻ do kênh soạn, chỉ là lời chúc vui.';
const NO_SWAP = 'Mọi thẻ đều là lời chúc nên mình không đổi nhé.';
const SHOWN = 'xin thẻ';
/** Chúc lại: chỉ hiện một thẻ chung, không rút thẻ, không tốn lượt miễn phí (khung luôn cho lượt khi readComment trả lời xin). */
const GREET_BACK = ['Mình cũng chúc cả nhà bình an.', 'Chúc mừng năm mới cả nhà.', 'Mình chúc cả nhà thật nhiều niềm vui.'];
const HOST = 'Rùa Xuân';

const B = '(?:^| )';
const E = '(?= |$)';
/** Mẫu viết có dấu; gõ không dấu cả câu thì so với mẫu đã bỏ dấu. */
const rx = (source) => ({ vi: new RegExp(source, 'u'), plain: new RegExp(stripMarks(source), 'u') });
const test = (pattern, words, plain) => (plain ? pattern.plain : pattern.vi).test(words);

const XAM_ACCENT = rx(`${B}xăm${E}`);
const XAM_AFTER_XIN = /(?:^| )xin(?: \S+){0,2} (?:xam|sam)(?= |$)/u;
const CANNED = rx(`${B}(?:tarot|tử vi|bói|coi bói|xem bói|bốc quẻ|gieo quẻ|xem hạn|xem vận|xem tuổi|xem ngày|coi ngày|fortune|lucky|horoscope|cung hoàng đạo|hạn gì|hạn nào|hạn năm nay|hạn năm|vận hạn|giải hạn|sao hạn|năm hạn|tam tai|kim lâu|con giáp|tuổi (?:tý|sửu|dần|mão|thìn|tỵ|ngọ|mùi|thân|dậu|tuất|hợi))${E}`);
const SOURCE_Q = rx(`${B}(?:có phải|phải)(?: là)? bói|${B}(?:có )?(?:linh|thiêng)(?: không| ko)?${E}|lấy (?:ở|từ) đâu|chùa nào|có đúng không|có chuẩn không`);
const SWAP = rx(`${B}(?:đổi|rút lại|bốc lại|xin lại|rút lần nữa|xin lần nữa)(?: \\S+){0,2} (?:quẻ|thẻ)|${B}(?:quẻ|thẻ) (?:xấu|dở)|${B}(?:quẻ|thẻ) (?:khác|mới)${E}`);
const NUMBERS = rx(`${B}(?:số đề|số may mắn|trúng số|xổ số|lô đề|soi cầu|đánh đề|xin số|cho số|con số may mắn|bao nhiêu số|đề hôm nay|đề nay|đề con gì|con đề|ra đề gì|chốt số|bạch thủ)${E}`);
const RUT = rx(`${B}(?:rút(?: \\S+){0,2} thẻ|xin(?: \\S+){0,2} (?:quẻ|thẻ)|xin quẻ)${E}`);
const LIXI = rx(`${B}(?:lì xì|li xi|lixi)${E}`);
const GREET = rx(`${B}(?:chúc mừng năm mới|chúc mừng xuân|năm mới vui vẻ|happy new year|chào rùa|chào bạn rùa|hello rùa|hi rùa|xin chào)${E}`);
const ALONE_ACCENT = /^quẻ$/u;
const ALONE_PLAIN = /^(?:que|the|thẻ)$/u;

const GROUPS = [
  ['hoc', rx(`${B}(?:học|thi|đại học|điểm số|ôn thi)${E}`)],
  ['viec', rx(`${B}(?:việc|làm ăn|công việc|đi làm|kinh doanh|buôn bán)${E}`)],
  ['binhan', rx(`${B}(?:bình an|sức khỏe|khỏe|tài lộc|tiền|tình duyên|tình yêu|người yêu|may mắn)${E}`)],
  ['giadinh', rx(`${B}(?:cả nhà|gia đình|bố mẹ|ba mẹ|con cái|cho con|cho mẹ|cho bố|cho ba)${E}`)]
];
const HOI = rx(`${B}(?:có|liệu|sẽ)(?: \\S+){1,8} (?:không|ko|chưa|chăng)$`);
/** Chuyện buồn: thẻ dịu, hiện "Một bạn". "sức khỏe" không tính: chỉ ốm, mất, nằm viện. */
const SAD = rx(`${B}(?:mất|qua đời|đã mất|mới mất|tang|đám tang|nằm viện|nhập viện|ung thư|bệnh nặng|ốm|bệnh|mổ|hấp hối|đau ốm|chán đời|chán sống|chán nản|tuyệt vọng|trầm cảm|buồn quá|stress)${E}`);
/** Chính người gõ còn nhỏ tuổi. Bố mẹ xin cho con thì vẫn gọi tên. */
const SCHOOL = rx(`${B}(?:lớp \\d{1,2}[a-h]?\\d{0,2}|2k(?:9|1\\d)|(?:[1-9]|1[0-7]) tuổi|học sinh|sinh (?:năm )?20(?:09|1\\d))${E}`);
/** Câu có/không về việc thật, không kèm lời xin thẻ: rùa nói không đoán được. */
const FORETELL = rx(`${B}(?:có|liệu|sẽ)(?: \\S+){0,8} (?:đỗ|đậu|trượt|khỏi|khỏe|giàu|trúng|thắng|cưới|yêu|thành công|qua)(?: \\S+){0,6}(?: (?:không|ko|chưa|chăng))?$`);
const NOT_GUESS = 'Mình không đoán được, mình chỉ gửi lời chúc. Gõ rút thẻ nhé.';
const SELF_ONLY = new Set(['em', 'con', 'cháu', 'chau', 'mình', 'minh', 'nữa', 'nua', 'ạ', 'a', 'e']);
const FOR_CHILD = rx(`${B}(?:cho|mong|chúc|cầu) (?:con|cháu|bé)${E}`);

function classify(raw) {
  const words = normalizeWords(raw);
  if (!words) return { type: null };
  const plain = stripMarks(words) === words;
  const t = (pattern) => test(pattern, words, plain);
  if (XAM_ACCENT.vi.test(words) || XAM_AFTER_XIN.test(stripMarks(words))) return { type: 'canned', text: FIXED, words, plain };
  if (plain && /^(?:xam|sam)$/.test(words)) return { type: 'ignore', words, plain };
  if (t(SOURCE_Q)) return { type: 'canned', text: SOURCE, words, plain };
  if (t(CANNED)) return { type: 'canned', text: FIXED, words, plain };
  if (t(SWAP)) return { type: 'canned', text: NO_SWAP, words, plain };
  if (t(NUMBERS)) return { type: 'ignore', words, plain };
  if (ALONE_ACCENT.test(words)) return { type: 'canned', text: FIXED, words, plain };
  if (ALONE_PLAIN.test(words)) return { type: 'canned', text: ASK_BACK, words, plain };
  if (t(RUT) || t(LIXI)) return { type: 'rut', words, plain, lixi: t(LIXI) };
  if (t(GREET)) return { type: 'greet', words, plain };
  if (t(FORETELL) && t(HOI)) return { type: 'canned', text: NOT_GUESS, words, plain };
  if (words.split(' ').every((word) => SELF_ONLY.has(word))) return { type: 'canned', text: ASK_BACK, words, plain };
  return { type: null, words, plain };
}

const isMinor = (words, plain) => test(SCHOOL, words, plain) && !test(FOR_CHILD, words, plain);

function readComment(clean, raw = clean) {
  // Khung cắt bình luận dài khi hiện, nhưng ý chính hay nằm cuối câu, nên đọc cả câu.
  const typed = clean && clean.length < 100 ? clean : raw;
  const found = classify(typed);
  if (found.type !== 'rut') return null;
  const { words, plain } = found;
  const sad = test(SAD, words, plain);
  const group = sad ? 'diu' : GROUPS.find(([, pattern]) => test(pattern, words, plain))?.[0];
  const wish = {
    kind: group ? 'wish' : 'ask',
    group,
    special: sad ? 'diu' : '',
    hoi: test(HOI, words, plain) || undefined,
    lixi: found.lixi || undefined,
    shown: SHOWN
  };
  if (sad) Object.assign(wish, { anonymous: true, solemn: true });
  else if (isMinor(words, plain)) wish.anonymous = true;
  wish.key = [wish.special, wish.group ?? wish.kind].filter(Boolean).join(':');
  return wish;
}

/** Câu cố định của rùa, hiện thành một thẻ chung, không đọc, không rút thẻ. */
function isRaisingHand(clean, raw = clean) {
  const found = classify(clean && clean.length < 100 ? clean : raw);
  if (found.type === 'greet') return { text: GREET_BACK[Math.floor(Math.random() * GREET_BACK.length)], as: HOST };
  return found.type === 'canned' ? { text: found.text, as: HOST } : false;
}

const tellsSadness = (raw) => {
  const words = normalizeWords(raw);
  return Boolean(words) && test(SAD, words, stripMarks(words) === words);
};

/**
 * Chuyện buồn, lời tuyệt vọng, hoặc người gõ còn nhỏ tuổi: tới hết buổi chỉ gọi là "Một bạn".
 * Chuyện buồn thì trả về lời xin nhẹ để lượt đang chờ dùng thẻ dịu.
 */
function hidesViewer(raw, { distress = false } = {}) {
  const text = String(raw ?? '');
  const words = normalizeWords(text);
  const plain = stripMarks(words) === words;
  if (!distress && !tellsSadness(text)) return isMinor(words, plain);
  return { kind: 'wish', group: 'diu', special: 'diu', anonymous: true, solemn: true, shown: SHOWN, key: 'diu:diu' };
}

/** Che trước khi lưu vào máy. Có chuyện riêng thì lưu nhãn thay cả câu. */
function keepText(raw) {
  const text = String(raw ?? '');
  if (isInDistress(text)) return '[đã che: lời tuyệt vọng]';
  if (tellsSadness(text)) return '[đã che: chuyện gia đình]';
  const words = normalizeWords(text);
  if (words && isMinor(words, stripMarks(words) === words)) return '[đã che: trẻ em]';
  if ((text.match(/\d(?:[\s.,_-]*\d)*/g) ?? []).some((run) => run.replace(/\D/g, '').length > 5)) return '[đã che: dãy số dài]';
  return hasPrivateInfo(text) ? '[đã che: địa chỉ, trường lớp hoặc họ tên]' : text;
}

module.exports = { readComment, isRaisingHand, hidesViewer, keepText, classify, FIXED, ASK_BACK, SOURCE, NO_SWAP, SHOWN, HOST };
