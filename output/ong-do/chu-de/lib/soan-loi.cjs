'use strict';

const { spokenName } = require('../../khung/lib/gifts.cjs');
const { ITEMS, byId } = require('./chu.cjs');
const KHO = require('./kho-loi.cjs');

const MAX = 160; // máy đọc cắt bỏ phần dài hơn
const pickOne = (items) => items[Math.floor(Math.random() * items.length)];
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '');
const SIZE = [1, 1, 1, 2, 4]; // hạng quà -> số chữ khi không xin đích danh
const GENERAL = { 1: ['an', 'phuc', 'thuan', 'hoa'], 2: ['nhu-y', 'cat-tuong'], 4: ['van-su-nhu-y'] };

/** Tam Dương Khai Thái chỉ tự chọn quanh Tết. */
const isNewYear = (now = new Date()) => now.getMonth() < 2;

function moodOf(wish) {
  if (['tang', 'om', 'nang'].includes(wish?.special)) return 'sad';
  if (wish?.group === 'study' || wish?.group === 'love') return wish.group;
  return 'plain';
}

/** Chọn mục để viết. Xin đích danh thì luôn đúng chữ đó, thắng cả mức quà và chữ đã nhận. */
function choose(wish, { tier = 0, given = [] } = {}) {
  if (wish?.item) return byId.get(wish.item.id);
  const fresh = (list) => list.filter((item) => !given.includes(item.id));
  const pool = (ids) => ids.map((id) => byId.get(id));
  const first = (...lists) => pickOne(lists.map(fresh).find((list) => list.length) ?? lists[0]);
  if (wish?.special === 'tang') return first(pool(['an', 'hieu']));
  if (wish?.special === 'nang') return first(pool(['an', 'tam']));
  const size = Math.max(SIZE[tier] ?? 1, tier === 0 ? wish?.size ?? 1 : 1);
  if (size === 1) {
    if (wish?.missing && wish.prefer) return first(pool(wish.prefer), pool(GENERAL[1])); // chữ gần nghĩa
    if (['om', 'nang'].includes(wish?.special)) return byId.get('an');
    if (['so', 'boi'].includes(wish?.special)) return first(pool(['can', 'an']));
    if (!wish?.group) return first(pool(GENERAL[1]));
    const group = ITEMS.filter((item) => item.size === 1 && item.groups.includes(wish.group));
    return first(...(wish.prefer ? [pool(wish.prefer)] : []), group);
  }
  const inSeason = ITEMS.filter((item) => item.size === size && (!item.season || isNewYear()));
  const general = pool(GENERAL[size]);
  // Xem tuổi, xin số thì không ghép với nhóm mong nào.
  const own = wish?.group && !['so', 'boi'].includes(wish.special) ? inSeason.filter((item) => item.groups.includes(wish.group)) : general;
  return first(own, general, inSeason);
}

function pickItem(wish, options) {
  const mood = moodOf(wish);
  return { ...choose(wish, options), mood, quiet: mood === 'sad' || Boolean(wish?.unclear), opener: pickOne(KHO.MO_DAU[mood]) };
}

const callOf = (item) => `${item.size === 1 ? 'chữ' : 'bức'} ${item.name}`;

/** Tên bị che thì gọi là "bạn", để không thành "mong Bạn xem live ngủ ngon". */
const nameFor = (name, title = '') => {
  const spoken = spokenName(name);
  if (['Bạn xem live', 'Một bạn'].includes(spoken)) return title || 'bạn';
  return title ? `${title} ${spoken}` : spoken;
};
const startUpper = (text) => text.replace(/(^|[.!?] )bạn(?= )/g, '$1Bạn');

function present({ item, wish, name }) {
  const ten = nameFor(name, wish?.title);
  const ai = wish?.who || (ten.length <= 12 ? ten : 'bạn');
  const values = { ten, ai, chu: item.name, nghia: item.meaning };
  const gift = `Ông tặng ${ten} ${callOf(item)}, nghĩa là ${item.meaning}.`;
  const full = { tang: KHO.TANG, so: KHO.XIN_SO, boi: KHO.XEM_BOI }[wish?.special] ?? (wish?.missing ? KHO.CHUA_CO : null);
  const write = (text) => (full ? fill(item.size === 1 ? text : text.replaceAll('chữ {chu}', 'bức {chu}'), values) : `${gift} ${fill(text, values)}`).replace(/^.*$/s, startUpper);
  const lines = full ?? (wish?.special === 'om' ? KHO.OM : wish?.special === 'nang' ? KHO.NANG_LONG : wish?.kind === 'ask' && !wish.greets ? KHO.LAN_SAU : KHO.CHU[item.id] ?? ['Mong {ai} nhẹ lòng.']);
  const fitting = lines.filter((line) => write(line).length <= MAX);
  if (!fitting.length) return { blessing: gift, meaning: item.meaning, speech: gift.slice(0, MAX) };
  const line = pickOne(fitting);
  return { blessing: write(line), meaning: item.meaning, speech: write(line) };
}

module.exports = { pickItem, present, pickOne, fill, nameFor, startUpper, MAX };
