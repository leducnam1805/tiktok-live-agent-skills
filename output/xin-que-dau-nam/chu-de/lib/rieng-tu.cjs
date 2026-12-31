'use strict';

const { normalizeWords, stripMarks } = require('../../khung/lib/comment-text.cjs');

/**
 * Thông tin riêng trong bình luận và tên người xem: lớp, trường, năm sinh, địa chỉ, tên người được xin.
 * Gặp thì không hiện, không đọc, không lưu nguyên văn (xem INPUT-SPEC.md, mục Không làm).
 */
const B = '(?:^| )';
const E = '(?= |$)';
const PRIVATE_WORDS = new RegExp(
  `${B}(?:lớp \\d{1,2}[a-h]?\\d{0,2}|học lớp|trường \\S+|thcs|thpt|tiểu học \\S+|` +
  `(?:sinh|sn|năm sinh) (?:năm |nam )?(?:19|20)?\\d{2}|2k\\d|` +
  `(?:số nhà|đường|phường|quận|huyện|xã|thôn|ấp) \\S+)${E}`, 'u');
const PRIVATE_PLAIN = new RegExp(stripMarks(PRIVATE_WORDS.source), 'u');
/** "cho bạn Lan", "cho cháu Na": tên người khác viết hoa. */
const NAMED_OTHER = /(?:cho|tặng|giúp|xin cho) (?:bạn|bé|cháu|em|anh|chị|cô|chú|bác|con|mẹ|bố|ba|má) \p{Lu}\p{Ll}+/u;
const LONG_NUMBER = /\d(?:[\s.,_-]*\d){5,}/;
const LINK = /(?:https?:\/\/|www\.|\.com|\.vn|@\w)/i;

function hasPrivateInfo(raw) {
  const text = String(raw ?? '');
  if (LONG_NUMBER.test(text) || LINK.test(text) || NAMED_OTHER.test(text)) return true;
  const words = normalizeWords(text);
  return PRIVATE_WORDS.test(words) || PRIVATE_PLAIN.test(stripMarks(words));
}

/** Tên người xem có số, lớp, trường, link: thay bằng "Bạn xem live". */
function hidesInName(name) {
  const text = String(name ?? '');
  return /\d/.test(text) || LINK.test(text) || PRIVATE_WORDS.test(normalizeWords(text)) || /(?:^| )(?:thcs|thpt|lớp|lop|trường|truong)(?= |$)/iu.test(text);
}

module.exports = { hasPrivateInfo, hidesInName };
