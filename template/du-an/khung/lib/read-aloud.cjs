'use strict';

const { normalizeWords } = require('./comment-text.cjs');

/**
 * Lời đọc to bình luận của người xin khi tới lượt. Đọc to thì cả phòng nghe thấy,
 * nên lọc chặt hơn lúc hiện chữ: có gì đáng ngờ thì thôi không đọc, người xem vẫn được lượt.
 */
const MAX_COMMENT = 90; // chừng 7 giây đọc

// So nguyên từ, sau khi đưa về chữ thường.
const UNSPEAKABLE = ['đụ', 'đụ má', 'đù má', 'đéo', 'địt', 'đĩ', 'đcm', 'dcm', 'đkm', 'dkm', 'đmm', 'dmm', 'đm', 'dm', 'cmm', 'clm', 'cl', 'cc', 'vcl', 'vkl', 'vcc',
  'vl', 'vãi', 'lồn', 'loz', 'lìn', 'cặc', 'cak', 'buồi', 'dái', 'cứt', 'phò', 'cave', 'chó đẻ', 'óc chó', 'con chó', 'thằng chó', 'đồ chó', 'mẹ mày', 'má mày',
  'bố mày', 'cha mày', 'thằng ngu', 'con ngu', 'đồ ngu', 'ngu vậy', 'ngu thế', 'khốn nạn', 'mất dạy', 'súc vật', 'đồ điên', 'dit me', 'du ma', 'deo me', 'oc cho',
  'sex', 'xxx', 'porn', 'fuck', 'bitch', 'shit', 'dick', 'hiếp', 'giết', 'chém', 'zalo', 'telegram', 'facebook', 'inbox', 'sđt', 'sdt', 'stk', 'số tài khoản', 'số điện thoại'];
const LINK = /https?:|www\.|\b[\p{L}\p{N}-]+\.(?:com|net|vn|org|info|io|me|xyz|top|shop|club|live|link|ly|cc|tk)\b/iu;
const MAX_DIGITS = 5; // dài hơn thì coi là số điện thoại, số tài khoản, kể cả khi viết cách ra
const longestNumber = (comment) => Math.max(0, ...(String(comment).match(/\d(?:[\s.,-]*\d)*/g) || []).map((run) => run.replace(/\D/g, '').length));

const hasContact = (comment, maxDigits = MAX_DIGITS) => LINK.test(comment) || longestNumber(comment) > maxDigits;

function isSpeakable(comment, maxDigits) {
  const text = String(comment || '').normalize('NFC');
  if (hasContact(text, maxDigits)) return false;
  const words = ` ${normalizeWords(text)} `;
  return !UNSPEAKABLE.some((phrase) => words.includes(` ${phrase} `));
}

/**
 * Lời của chính người xem, để đọc bằng giọng của họ.
 * @param {string} comment bình luận đã qua bộ lọc của server; rỗng thì không đọc
 * @param {{distress?:boolean, rewrite?:(comment:string) => string, maxDigits?:number}} [options] rewrite: chủ đề viết lại lời cho giọng Việt đọc được
 * @returns {string} câu để đọc, hoặc rỗng nếu không nên đọc
 */
function composeAsk(comment, { distress = false, rewrite = (text) => text, maxDigits } = {}) {
  if (!comment || distress || !isSpeakable(comment, maxDigits)) return '';
  let text = rewrite(comment).replace(/[^\p{L}\p{M}\p{N}\s.,!?-]/gu, ' ').replace(/\s+/g, ' ').replace(/^[\s.,!?-]+|[\s.,!?-]+$/g, '');
  text = text.replace(/\p{Script=Han}+/gu, ' ').replace(/\s+/g, ' ').trim(); // giọng tiếng Việt không đọc được chữ Hán
  if (text === text.toUpperCase()) text = text.toLowerCase(); // viết hoa cả câu dễ bị đọc từng chữ cái
  if (text.length > MAX_COMMENT) {
    // Ưu tiên dừng ở dấu phẩy, dấu chấm để câu không cụt ý.
    const cut = text.slice(0, MAX_COMMENT + 1);
    text = /^.{40,}(?=[.,!?]\s)/.exec(cut)?.[0] ?? cut.replace(/\s+\S*$/, '');
  }
  if (!/\p{L}{2}/u.test(text)) return '';
  return `${text}.`;
}

module.exports = { composeAsk, hasContact, isSpeakable };
