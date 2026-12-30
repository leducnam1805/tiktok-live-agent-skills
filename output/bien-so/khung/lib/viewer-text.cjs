'use strict';

const { moderate } = require('./moderation.cjs');

/** Làm sạch tên và bình luận của người xem trước khi hiện hoặc đọc. */

// Ký tự lạ (Cuneiform 𒐫, Zalgo, Braille, ký tự spam). Từ ngữ phản cảm nằm trong lib/moderation.cjs.
const WEIRD_SPAM_RE = /[\u{12000}-\u{1254F}\uFDFD\u2800-\u28FF\u2580-\u259F]|[\u0300-\u036F]{3,}/u;
const BRACKET_EMOTE_RE = /\[[^\]]{1,24}\]/g;
const ALLOWED_VI_TEXT_RE = /[^0-9a-zA-ZÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝàáâãèéêìíòóôõùúýĂăĐđĨĩŨũƠơƯưẠ-ỹ\s.,!?]/g;
const ALLOWED_VI_NAME_RE = /[^0-9a-zA-ZÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝàáâãèéêìíòóôõùúýĂăĐđĨĩŨũƠơƯưẠ-ỹ\s._-]/g;
const VI_LETTER_RE = /[a-zA-ZÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝàáâãèéêìíòóôõùúýĂăĐđĨĩŨũƠơƯưẠ-ỹ]/g;

/** Cắt ở ranh giới tiếng, để không hiện nửa chữ. Một tiếng dài liền thì đành cắt ngang. */
function cutAtWord(text, max) {
  if (text.length <= max) return text;
  const space = text.lastIndexOf(' ', max);
  return text.slice(0, space > max / 2 ? space : max).replace(/[.,!?\s-]+$/, '');
}

function isBlockedSpamOrToxic(raw) {
  if (!raw) return true;
  const s = String(raw);
  if (WEIRD_SPAM_RE.test(s)) return true;
  return Boolean(moderate(s));
}

/** Tên để hiện và đọc. Tên trống, toàn ký hiệu hoặc phản cảm thì dùng unnamed. */
function cleanName(rawName, unnamed) {
  const normalized = cutAtWord(String(rawName || '')
    .normalize('NFKC')
    .normalize('NFC')
    .replace(BRACKET_EMOTE_RE, ' ')
    .replace(ALLOWED_VI_NAME_RE, ' ')
    .replace(/(.)\1{3,}/gi, '$1$1')
    .replace(/\s+/g, ' ')
    .trim(), 26);

  if (!normalized || moderate(rawName)) {
    return unnamed;
  }
  const letters = normalized.match(VI_LETTER_RE) || [];
  if (letters.length < 2) {
    return unnamed;
  }
  return normalized;
}

/** Lời đã bỏ ký hiệu lạ; rỗng nếu không còn gì đáng đọc. */
function cleanComment(raw) {
  if (!raw) return '';
  const cleaned = cutAtWord(String(raw)
    .normalize('NFKC')
    .normalize('NFC')
    .replace(BRACKET_EMOTE_RE, ' ')
    .replace(ALLOWED_VI_TEXT_RE, ' ')
    .replace(/([.,!?])\1+/g, '$1')
    .replace(/(.)\1{2,}/gi, '$1$1')
    .replace(/\s+/g, ' ')
    .replace(/^[.,!?\s-]+|[.,!?\s-]+$/g, ''), 120);

  if (!cleaned || moderate(cleaned)) return '';
  const letters = cleaned.match(VI_LETTER_RE) || [];
  if (letters.length < 2) return '';
  return cleaned;
}

module.exports = { isBlockedSpamOrToxic, cleanName, cleanComment };
