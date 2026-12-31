'use strict';

const TONE_PLACEMENT = { 'oà': 'òa', 'oá': 'óa', 'oả': 'ỏa', 'oã': 'õa', 'oạ': 'ọa',
  'oè': 'òe', 'oé': 'óe', 'oẻ': 'ỏe', 'oẽ': 'õe', 'oẹ': 'ọe',
  'uỳ': 'ùy', 'uý': 'úy', 'uỷ': 'ủy', 'uỹ': 'ũy', 'uỵ': 'ụy' };

function stripMarks(text) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
}

/** Đưa về chữ thường, một dấu cách, và một kiểu đặt dấu ("khoẻ" thành "khỏe", "Thuý" thành "Thúy"). */
function normalizeWords(raw) {
  return String(raw || '').normalize('NFC').toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .split(' ')
    .map((word) => word.replace(/(?:o[àáảãạèéẻẽẹ]|(?<!q)u[ỳýỷỹỵ])$/u, (pair) => TONE_PLACEMENT[pair] || pair))
    .join(' ');
}

/**
 * So nguyên từ, không so chuỗi con. Bình luận có dấu chỉ so với từ khóa có dấu, vì bỏ
 * dấu thì "thì" trùng "thi", "ăn" trùng "an". Bình luận gõ không dấu chỉ khớp cụm từ
 * hai chữ trở lên, trừ khi nơi gọi cho phép (sau "xin chu" thì một chữ là đủ rõ).
 */
function createMatcher(raw) {
  const words = normalizeWords(raw);
  const plain = stripMarks(words) === words;
  const haystack = ` ${words} `;
  return {
    words,
    plain,
    has(phrase, { singlePlain = false } = {}) {
      if (!plain) return haystack.includes(` ${phrase} `);
      if (!phrase.includes(' ') && !singlePlain && stripMarks(phrase) !== phrase) return false;
      return haystack.includes(` ${stripMarks(phrase)} `);
    }
  };
}

module.exports = { stripMarks, normalizeWords, createMatcher };
