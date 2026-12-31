'use strict';

const { normalizeWords } = require('./comment-text.cjs');

/**
 * Lọc bình luận theo Nguyên tắc cộng đồng của TikTok. Người phát live chịu trách nhiệm cả về
 * những gì công cụ của mình hiện và đọc lên, nên lời vi phạm không được viết, đọc hay hiện.
 *
 * lock: rõ ràng là vi phạm, khóa luôn người gửi.
 * drop: chỉ bỏ qua bình luận, vì từ đó còn nghĩa khác hoặc là quảng cáo.
 * Từ nào dễ trùng tiếng Việt thường ngày ("lon" bia, "các" bạn gõ không dấu) thì không để ở lock.
 */
const CATEGORIES = {
  sexual: 'Lời tục, tình dục',
  insult: 'Chửi bới, xúc phạm',
  hate: 'Thù ghét, kỳ thị',
  threat: 'Đe dọa',
  regulated: 'Cờ bạc, hàng cấm, lừa đảo',
  other: 'Từ bị lọc',
  manual: 'Khóa tay'
};

const list = (text) => text.split(',').map((phrase) => phrase.trim()).filter(Boolean);

// So nguyên từ, sau khi đưa về chữ thường.
const LOCK = {
  sexual: list(`địt, đit, đỵt, đjt, djt, địk, đụ, đù má, đù mẹ, lồn, lìn, loz, cặc, kặc, cặk, cak, buồi, đéo, đĩ, điếm, nứng, chịch, thủ dâm, bú cu, vú to, khoe vú, xem vú,
    cởi đồ đi, cởi áo ra, gái gọi, sex, porn, pornhub, pussy, fuck, fucking, fucker, motherfucker, đm, đmm, đcm, đkm, đ m, dmm, dcm, dkm, vcl, vkl, clm, cmm,
    dit me, dit con me, du ma may, du me may, lon me may, ditme, ditmemay, ditconme, dumamay, vailon, vaicalon, concac, cailon`),
  insult: list(`chó đẻ, chó má, chó chết, thằng chó, thằng ngu, đồ ngu, ngu như chó, đồ óc chó, thằng óc chó, con óc chó, đồ khốn, thằng khốn, con khốn, đồ mất dạy, thằng mất dạy,
    đồ súc vật, thằng súc vật, đồ vô học, con mẹ mày, ăn cứt, cục cứt, như cứt, thang cho de, thang oc cho, bitch, bitches, slut, whore, cunt, asshole, shit`),
  hate: list(`mọi rợ, bắc kỳ chó, nam kỳ chó, trung kỳ chó, thằng bê đê, con bê đê, đồ bê đê, đồ tật nguyền, đồ khuyết tật, nigger, nigga, niggers, faggot, faggots, heil hitler`),
  threat: list(`giết mày, giết chết mày, giết cả nhà mày, chém mày, chém chết mày, đâm mày, đâm chết mày, đánh chết mày, hiếp mày, mày chết đi, chết đi mày, giet may, kill yourself, kys`)
};
// Gõ không dấu thì "con cac" có thể là "con các cháu", nên cả bình luận phải chỉ có vậy.
const LOCK_WHOLE = new Set(['con cac', 'cai lon', 'an cac', 'an lon', 'an buoi', 'dit']);
// Viết dính vào từ khác vẫn rõ. "lồng đèn" thì không phải.
const LOCK_INSIDE = /địt|cặc|lồn(?!g)/u;

const DROP = {
  regulated: list(`nhà cái, tài xỉu, nổ hũ, soi cầu, cá độ, lô đề, ma túy, cần sa, thuốc lắc, bán súng, bán dâm, mại dâm, vay nóng, lừa đảo, lừa à, telegram, te le gram`),
  other: list('vl, vãi, dái, cứt, yamate, bố là trùm, hiếp dâm, phim nóng, clip nóng, jav')
};
// "xin chữ cho chồng bỏ lô đề", "mong không bị lừa đảo" là lời mong chính đáng.
const AVOIDING = /(?:^| )(?:bỏ|cai|tránh|xa|hết|đừng|thoát|không|chống|khỏi|bo|tranh|het|thoat|khong)(?: |$)/;
const isAvoided = (words, phrase) => AVOIDING.test(words.slice(0, Math.max(0, words.indexOf(phrase))));

/** Các cách viết lách: chữ kiểu lạ, ký tự ẩn, "l0n", "đ.ị.t", "địttt". */
function variantsOf(raw) {
  const text = String(raw || '').normalize('NFKC').replace(/\p{Cf}/gu, '')
    .replace(/(?<=\p{L})[!|](?=\p{L})/gu, 'i')
    .replace(/(?<=\p{L})0|0(?=\p{L})/gu, 'o')
    .replace(/(?<=\p{L})1(?=\p{L})/gu, 'i');
  const words = normalizeWords(text);
  const joined = words.replace(/(?<![\p{L}\p{N}])\p{L}(?: \p{L}){2,}(?![\p{L}\p{N}])/gu, (letters) => letters.replaceAll(' ', ''));
  return [...new Set([words, joined, joined.replace(/(\p{L})\1+/gu, '$1')])];
}

function findIn(table, variants) {
  for (const [category, phrases] of Object.entries(table)) {
    const phrase = phrases.find((item) => variants.some((words) => ` ${words} `.includes(` ${item} `)));
    if (phrase) return { category, phrase };
  }
  return null;
}

/** @returns {{action:'lock'|'drop', category:string, label:string}|null} null: bình luận không vi phạm */
function moderate(raw) {
  const variants = variantsOf(raw);
  const result = (action, category) => ({ action, category, label: CATEGORIES[category] });
  const locked = findIn(LOCK, variants);
  if (locked) return result('lock', locked.category);
  if (variants.some((words) => LOCK_INSIDE.test(words) || LOCK_WHOLE.has(words))) return result('lock', 'sexual');
  const dropped = findIn(DROP, variants);
  if (!dropped || (dropped.category === 'regulated' && isAvoided(variants[0], dropped.phrase))) return null;
  return result('drop', dropped.category);
}

module.exports = { moderate, CATEGORIES };
