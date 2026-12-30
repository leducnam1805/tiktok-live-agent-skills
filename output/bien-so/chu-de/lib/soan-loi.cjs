'use strict';

const { spokenName } = require('../../khung/lib/gifts.cjs');
const { CODE_OF } = require('./tinh.cjs');
const { readNumber } = require('./doc-so.cjs');
const KHO = require('./kho-loi.cjs');

/** Ghép tấm biển và lời tặng. Lời lấy từ kho-loi.cjs, ở đây chỉ chọn và điền chỗ trống. */
const MAX = 160; // máy đọc cắt bỏ phần dài hơn
const REST_TURNS = 10; // câu đã dùng nghỉ ít nhất ngần này lượt
const COLORS = ['tim', 'hong', 'reu', 'nau'];
const VEHICLES = ['oto', 'xemay', 'xetai', 'tayga', 'xedap'];
const SAD = ['tang', 'om', 'nang'];
const pickOne = (items) => items[Math.floor(Math.random() * items.length)];
const fillIn = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '');
const upperFirst = (text) => text.replace(/(^|[.!?] )(\p{Ll})/gu, (_, before, letter) => before + letter.toUpperCase());

/** Lấy lần lượt theo thứ tự soạn sẵn, không bốc ngẫu nhiên. */
function roundRobin(items) {
  let next = 0;
  return (skip = () => false) => {
    for (let i = 0; i < items.length; i++) {
      const item = items[next++ % items.length];
      if (!skip(item)) return item;
    }
    return items[next % items.length];
  };
}
const nextFromBook = roundRobin(KHO.SO_TAY);
const nextColor = roundRobin(COLORS);
const nextVehicle = roundRobin(VEHICLES);
const nextOf = Object.fromEntries(Object.entries(KHO.MONG).map(([group, items]) => [group, roundRobin(items)]));

const isRun = (digits, step) => digits.length >= 4 && [...digits].every((digit, i) => i === 0 || Number(digit) - Number(digits[i - 1]) === step);
/** Con số thuộc dạng nào, để chọn câu vui. */
function shapeOf(digits) {
  if (!/^\d{4,5}$/.test(digits)) return '';
  if (/^(\d)\1{4}$/.test(digits)) return 'nguquy';
  if (/(\d)\1{3}/.test(digits)) return 'tuquy';
  if (isRun(digits, 1)) return 'tien';
  if (isRun(digits, -1)) return 'lui';
  if (digits.length === 5 && digits === [...digits].reverse().join('')) return 'ganh';
  if (/^(\d\d)\1$|^(\d)\2(\d)\3$/.test(digits)) return 'lap';
  return '';
}

/** Cùng một lời xin thì ra cùng một con số, có quà hay không. Quà chỉ đổi hình. */
function pickItem(wish, _options) {
  const special = wish?.special ?? '';
  const sad = SAD.includes(special);
  let digits = wish?.digits ?? '';
  let reason = '';
  if (special === 'menh') digits = '★★★★';
  else if (!digits) {
    const banned = (number) => Boolean(wish?.avoid) && (wish.avoid.replace(/\D/g, '').includes(number));
    if (!sad && !special && wish?.group && nextOf[wish.group]) ({ so: digits, ly: reason } = nextOf[wish.group](({ so }) => banned(so)));
    else digits = nextFromBook(banned);
  }
  const head = wish?.code || '★';
  const word = special === 'tang' ? 'NHỚ' : sad ? 'THƯƠNG' : 'VUI';
  const name = `${head}-${word} ${digits}`;
  const mood = sad ? 'sad' : { road: 'road', exam: 'exam', love: 'love' }[wish?.group] ?? 'plain';
  return {
    id: name, name, group: wish?.group, head, word, digits, reason,
    color: wish?.color || (special === 'mau' ? 'tim' : sad ? 'nau' : nextColor()),
    vehicle: wish?.vehicle || nextVehicle(),
    mood, opener: pickOne(KHO.MO_DAU[mood]),
    quiet: sad || Boolean(wish?.unclear),        // không còi, không hiệu ứng, không trang trí
    hidden: sad || Boolean(wish?.anonymous)      // không lên giá treo, thẻ không ghi tên biển
  };
}

/** Câu vừa dùng trong các lượt gần đây, và câu cuối của từng người. */
const recentTurns = [];
const lastOf = new Map();
function choose(lines, name) {
  const busy = new Set([...recentTurns.flat(), ...(lastOf.get(name) ?? [])]);
  const fresh = lines.filter((line) => !busy.has(line));
  return fresh;
}
function noteUsed(name, used) {
  recentTurns.push(used);
  if (recentTurns.length > REST_TURNS) recentTurns.shift();
  lastOf.delete(name);
  lastOf.set(name, used);
  if (lastOf.size > 2000) lastOf.delete(lastOf.keys().next().value);
}

/** Các danh sách câu vui hợp con số, từ hợp nhất tới chung nhất. */
function funLines({ digits, reason, group }, wish) {
  if (wish?.unclear || KHO.NHAY_CAM.some((number) => digits.includes(number))) return [];
  if (reason) return [[reason]];
  if (wish?.form === 'ngay') return [KHO.DANG.ngay];
  if (wish?.form === 'namsinh') return [KHO.DANG.namsinh];
  const shape = shapeOf(digits);
  const pair = digits.slice(-2);
  const lucky = ['68', '86'].includes(pair) && group === 'trade'; // "lộc phát" không đi với chuyện buôn bán
  return [
    ...(shape && shape !== 'lap' ? [KHO.DANG[shape]] : []),
    ...(KHO.CAP[pair] && !lucky ? [KHO.CAP[pair]] : []),
    ...(shape === 'lap' ? [KHO.DANG.lap] : []),
    KHO.CHU_SO[digits.at(-1)]
  ].filter(Boolean);
}

const nameFor = (name) => {
  const spoken = spokenName(name);
  return ['Bạn xem live', 'Một bạn'].includes(spoken) ? 'bạn' : spoken;
};

function present({ item, wish, name }) {
  const ten = nameFor(name);
  const special = wish?.special ?? '';
  const place = wish?.place || (item.head !== '★' ? CODE_OF.get(item.head) : '') || '';
  const values = { ten, que: place, so: readNumber(item.digits) };
  const say = (text) => upperFirst(fillIn(text, values));
  const pick = (lists) => {
    for (const lines of lists) {
      const fresh = choose(lines, name);
      if (fresh.length) return pickOne(fresh);
    }
    return pickOne(lists.at(-1));
  };

  const own = { tang: KHO.TINH_HUONG.tang, om: KHO.TINH_HUONG.om, nang: KHO.TINH_HUONG.om, menh: KHO.TINH_HUONG.menh, cap: KHO.TINH_HUONG.cap }[special];
  if (own) {
    const line = pick([own]);
    noteUsed(name, [line]);
    return { blessing: say(line), speech: say(line).slice(0, MAX) };
  }

  const opening = special === 'mau' ? KHO.TINH_HUONG.mau : special === 'xui' ? KHO.TINH_HUONG.xui : place ? KHO.MO_LOI.que : KHO.MO_LOI.tron;
  const lists = funLines(item, wish);
  const closing = wish?.group && KHO.CHUC_MONG[wish.group] && !item.reason ? [KHO.CHUC_MONG[wish.group], KHO.CHUC] : [KHO.CHUC];
  const parts = {
    open: pick([opening]),
    fun: lists.length ? pick(lists) : '',
    close: pick(closing),
    hint: !place && !special && !wish?.anonymous ? pick([KHO.NHAC_QUE]) : ''
  };

  // Dài quá thì bỏ dần: câu nhắc quê, rồi câu vui, rồi lời chúc.
  const join = (list) => say(list.join(' '));
  let kept = Object.values(parts).filter(Boolean);
  for (const extra of [parts.hint, parts.fun, parts.close]) if (join(kept).length > MAX) kept = kept.filter((part) => part !== extra);
  noteUsed(name, kept);
  return { blessing: join(kept), speech: join(kept).slice(0, MAX) };
}

module.exports = { pickItem, present, pickOne, fillIn, nameFor, upperFirst, shapeOf, COLORS, VEHICLES, MAX };
