'use strict';

const { spokenName } = require('../../khung/lib/gifts.cjs');
const KHO = require('./kho-the.cjs');

/** Gần đây một người không nhận lại thẻ đã có trong chừng này thẻ. */
const NO_REPEAT = 10;
const MAX_SPEECH = 160;
const pickOne = (items) => items[Math.floor(Math.random() * items.length)];
const byId = new Map([...KHO.THE, KHO.THE_CAM_ON].map((card) => [card.id, card]));

/** Nhóm thẻ hợp với lời xin. Thẻ dịu chỉ dùng cho chuyện buồn; xin chung thì không bốc thẻ dịu. */
function pool(wish) {
  if (wish?.special === 'diu' || wish?.group === 'diu') return KHO.THE.filter((card) => card.group === 'diu');
  const normal = KHO.THE.filter((card) => card.group !== 'diu');
  const suited = wish?.group ? normal.filter((card) => card.group === wish.group || card.group === 'chung') : normal;
  return suited.length ? suited : normal;
}

/** given: mã những thứ người này đã nhận. Quà (tier > 0) chỉ khi chủ kênh mở quà: một Thẻ Cảm Ơn cố định. */
function pickItem(wish, { tier = 0, given = [] } = {}) {
  if (tier > 0) return KHO.THE_CAM_ON;
  const suited = pool(wish);
  const recent = given.slice(-NO_REPEAT);
  const fresh = suited.filter((card) => !recent.includes(card.id));
  return pickOne(fresh.length ? fresh : suited);
}

/** Cắt ở dấu chấm gần nhất để câu đọc không quá 160 ký tự. */
function fit(text) {
  if (text.length <= MAX_SPEECH) return text;
  const cut = text.slice(0, MAX_SPEECH);
  const stop = cut.lastIndexOf('.');
  return stop > 40 ? cut.slice(0, stop + 1) : `${cut.slice(0, MAX_SPEECH - 1).trimEnd()}…`;
}

/** Lời tặng. Rùa nói "gửi một lời chúc", không "tặng thẻ", không chữ "quẻ", "xăm". */
function present({ item, wish, name }) {
  const who = wish?.anonymous ? 'bạn' : spokenName(name);
  if (item.id === KHO.THE_CAM_ON.id) return { blessing: item.line, speech: fit(`Cảm ơn ${who}. ${item.line}`) };
  const lead = wish?.lixi ? `Mình không có lì xì, chỉ có thẻ chúc. Mình gửi ${who} một lời chúc.`
    : wish?.hoi ? `Mình không đoán được, mình chúc ${who} thế này.`
      : wish?.special === 'diu' ? `Mình nghe rồi. Mình gửi ${who} thẻ này.`
        : `Mình gửi ${who} một lời chúc.`;
  const body = item.task ? `${item.line} ${item.task}` : item.line;
  return { blessing: item.line, meaning: item.task, speech: fit(`${lead} ${body}`) };
}

module.exports = { pickItem, present, pickOne, byId, fit, pool };
