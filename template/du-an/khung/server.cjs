'use strict';

const express = require('express');
const http = require('http');
const path = require('path');
const fs = require('fs');
const { WebSocketServer } = require('ws');
const { BlockList } = require('./lib/block-list.cjs');
const { mayNeedHelp } = require('./lib/distress.cjs');
const { CommentFiles, SPOKEN_KINDS, SPOKEN_RESULTS } = require('./lib/comment-files.cjs');
const { giftLabel, giftTier } = require('./lib/gifts.cjs');
const { LiveHistory } = require('./lib/live-history.cjs');
const { CATEGORIES } = require('./lib/moderation.cjs');
const { composeAsk } = require('./lib/read-aloud.cjs');
const { loadTheme } = require('./lib/theme.cjs');
const { TikTokRoom, resolveUsername } = require('./lib/tiktok-room.cjs');
const { trimMap } = require('./lib/trim-map.cjs');
const { ZeroTTSManager, readPace } = require('./lib/tts.cjs');
const { trimCache } = require('./lib/tts-cache.cjs');
const { createUnderstanding } = require('./lib/understand.cjs');
const { cleanName } = require('./lib/viewer-text.cjs');
const { pickVoice } = require('./lib/viewer-voice.cjs');

/**
 * Khung live dùng chung. Khung lo người xem, lượt, hàng chờ, giọng đọc, quà, khóa nick và lịch sử;
 * chủ đề (thư mục chu-de/) lo hiểu bình luận, chọn thứ để cho, lời thoại và hình ảnh.
 */

// ============================================================================
// 1. CHỦ ĐỀ, THƯ MỤC DỮ LIỆU, NHỊP BUỔI LIVE
// ============================================================================
const theme = (() => {
  try {
    return loadTheme();
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
})();
const { presentWish, understandComment } = createUnderstanding(theme);

const PORT = process.env.PORT || 3100; // khác cổng 3000 của bản live ông đồ cũ, để hai bản chạy cùng lúc được
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const TTS_CACHE_DIR = path.join(DATA_DIR, 'tts-cache');
const STATE_FILE = path.join(DATA_DIR, 'session-state.json');
const TTS_CACHE_MB = Number(process.env.TTS_CACHE_MB) || 1024;

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(TTS_CACHE_DIR, { recursive: true });
trimCache(TTS_CACHE_DIR, TTS_CACHE_MB * 1024 * 1024);

const FREE_TURN_MS = 10 * 60 * 1000;  // mỗi người một lượt miễn phí trong 10 phút
const COMMUNAL_MS = 10 * 60 * 1000;   // lời tự động tặng cả phòng cách nhau ít nhất 10 phút

// ============================================================================
// 2. TRẠNG THÁI BUỔI LIVE & BẢNG VÀNG
// ============================================================================
const DEFAULT_STATE = {
  sessionRoomId: null,
  totalPoints: 0,
  given: 0,
  likes: 0,
  likeFills: 0,
  socials: 0,
  viewers: {},
  recentItems: [],
  hiddenViewers: [], // khóa của người đã nói chuyện riêng, để mở lại server vẫn giấu tên; không ghi lý do
  recentEvents: [],
  settings: {
    ttsVoice: theme.host.voice,
    viewerVoiceOn: true,        // tên rõ nữ, nam thì người xem tự nói bình luận
    viewerVoicesOff: [],        // giọng không dùng cho người xem
    autoSim: false
  }
};

function loadState() {
  try {
    if (fs.existsSync(STATE_FILE)) {
      const saved = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
      return { ...structuredClone(DEFAULT_STATE), ...saved, settings: { ...DEFAULT_STATE.settings, ...(saved.settings || {}) } };
    }
  } catch (e) {
    console.warn('[State] Không đọc được session-state.json, dùng mặc định:', e.message);
  }
  return structuredClone(DEFAULT_STATE);
}

let state = loadState();

let saveTimer = null;
/** Lưu nhiều nhất mỗi 1,2 giây một lần. Không hẹn lại từ đầu khi có việc mới, vì lúc đông thì sẽ không bao giờ tới giờ lưu. */
function saveState() {
  saveTimer ??= setTimeout(() => {
    saveTimer = null;
    const { recentEvents, ...kept } = state;
    const toSave = { ...kept, settings: { ...state.settings, autoSim: false } };
    try {
      // Ghi ra file nháp rồi mới thay, để tắt máy giữa chừng không làm hỏng bảng vàng.
      const draft = `${STATE_FILE}.tmp`;
      fs.writeFileSync(draft, JSON.stringify(toSave), 'utf8');
      fs.renameSync(draft, STATE_FILE);
    } catch (e) {
      console.error('[State] Lỗi lưu file:', e.message);
    }
  }, 1200);
}

const blockList = new BlockList(path.join(DATA_DIR, 'nick-bi-khoa.json'));
const nameOf = (rawName) => (theme.hideName(String(rawName || '')) ? theme.unnamedViewer : cleanName(rawName, theme.unnamedViewer));
const userKey = (user, uniqueId) => String(uniqueId || user || '').slice(0, 40);

function getLeaderboard(limit = 6) {
  return Object.values(state.viewers)
    .filter((viewer) => !blockList.has(viewer))
    .sort((a, b) => b.points - a.points)
    .slice(0, limit)
    .map(({ name, uniqueId, avatar, points }, index) => ({
      rank: index + 1, title: theme.honors[index] || '', points,
      ...(state.hiddenViewers.includes(userKey(name, uniqueId)) ? { name: theme.anonymousViewer, uniqueId: '', avatar: '' } : { name, uniqueId, avatar: avatar || '' })
    }));
}

function recordViewer(user, uniqueId, avatar, points) {
  const name = nameOf(user || uniqueId);
  const viewer = (state.viewers[userKey(name, uniqueId)] ??= { name, uniqueId: uniqueId || '', avatar: '', points: 0, items: [] });
  viewer.name = name;
  if (avatar) viewer.avatar = avatar;
  viewer.points += points;
  state.totalPoints += points;
  return viewer;
}

function getPublicState() {
  return {
    totalPoints: state.totalPoints,
    given: state.given,
    likes: state.likes,
    likeGoal: theme.likeGoal,
    likeFills: state.likeFills,
    socials: state.socials,
    leaderboard: getLeaderboard(12),
    recentItems: state.recentItems,
    recentEvents: state.recentEvents.slice(0, 15),
    settings: state.settings,
    tiktok: room.status,
    tts: tts.getStatus()
  };
}

function publish(event) {
  const entry = { id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, timestamp: new Date().toISOString(), ...event };
  state.recentEvents = [entry, ...state.recentEvents].slice(0, 35);
  saveState();
  const result = { event: entry, state: getPublicState() };
  broadcast('live.event', result);
  return result;
}

// ============================================================================
// 3. LƯỢT CỦA NGƯỜI XEM
// ============================================================================
const freeTurns = new Map();     // người xem -> lượt miễn phí gần nhất: { at, id, wish, item, historyId, started }
const paidTurns = new Map();     // mã lượt có quà chưa làm -> { key, params, item, recent, historyId }
const historyRows = new Map();   // mã lượt -> dòng trong lịch sử, để ghi giờ làm
const askedBack = new Map();     // người xem -> lúc được hỏi lại gần nhất
const recentOwners = new WeakMap(); // mục trong recentItems -> khóa của người xin
const privateViewers = new Map(state.hiddenViewers.map((key) => [key, {}])); // người đã nói chuyện riêng -> điều mong lúc đó; tới hết buổi không nêu tên họ
const lastWishes = new Map();    // người xem -> điều mong gần nhất, dùng khi họ tặng quà
const lastComments = new Map();  // người xem -> lúc xin gần nhất, để bỏ qua lời gõ dồn dập
const announceTurns = new Map(); // loại lời với cả phòng -> lượt kế tiếp, để nội dung đổi luân phiên
let lastCommunalAt = 0;

/** Ghi giá trị mới vào cuối Map, để trimMap bỏ đúng những mục cũ nhất. */
function remember(map, key, value, max) {
  map.delete(key);
  map.set(key, value);
  trimMap(map, max);
}

function clampCount(value, max) {
  return Math.max(1, Math.min(max, Math.floor(Number(value)) || 1));
}

// Tim tới liên tục, nên gộp lại rồi cảm ơn một lần, không đọc tên từng người.
const LIKE_THANKS_MS = 90000;
const LIKE_THANKS_MIN = 20;
let likesToThank = new Map();
let likeThanksAt = 0;
let likeThanksTimer = null;

function resetLikeThanks() {
  clearTimeout(likeThanksTimer);
  likeThanksTimer = null;
  likesToThank = new Map();
}

function countLikes(name, count, everyMs) {
  likesToThank.set(name, (likesToThank.get(name) || 0) + count);
  const total = [...likesToThank.values()].reduce((sum, value) => sum + value, 0);
  if (likeThanksTimer || total < LIKE_THANKS_MIN) return;
  likeThanksTimer = setTimeout(() => {
    const text = theme.lines.likeThanks(likesToThank);
    resetLikeThanks();
    likeThanksAt = Date.now();
    publish({ type: 'thanks', user: theme.everyone, text, ttsText: text, ttsVoice: tts.hostVoice });
  }, Math.max(1500, likeThanksAt + everyMs - Date.now()));
}

/** Báo ngay khi quà tới. Lượt của họ có thể còn phải chờ người trước, hoặc chờ hết chuỗi quà. */
function showGift({ key, user, uniqueId, avatar, giftName, coins, anonymous = isPrivate(user, uniqueId) }) {
  if (!theme.acceptGifts) return;
  broadcast('live.giftReceived', {
    key, viewer: viewerTag(userKey(nameOf(user), uniqueId)), ...shownAs({ anonymous }, nameOf(user || uniqueId), avatar), gift: giftLabel(giftName), coins, tier: giftTier(coins)
  });
}

/** Mã của một người để màn hình tìm đúng thẻ, lượt của họ. Đổi mỗi lần mở server, không suy ngược ra tài khoản được. */
const TAG_SALT = require('crypto').randomBytes(16);
const viewerTag = (key) => require('crypto').createHash('sha256').update(TAG_SALT).update(key).digest('hex').slice(0, 12);

/** Tên và ảnh để hiện. Lời xin có chuyện riêng (wish.anonymous) thì giấu cả hai trong suốt lượt đó. */
const shownAs = (wish, user, avatar) => (wish?.anonymous ? { user: theme.anonymousViewer, avatar: '' } : { user, avatar: avatar || '' });

const isPrivate = (user, uniqueId) => privateViewers.has(userKey(nameOf(user), uniqueId));

let lastViewerVoice = '';

/**
 * Giọng của người xem theo tên, giữ nguyên trong cả buổi. Không bao giờ trùng giọng nhân vật chính.
 * Rỗng khi tên không rõ, đang tắt, hoặc không còn giọng nào: nhân vật chính đọc hộ.
 */
function viewerVoice(viewer) {
  const { viewerVoiceOn, viewerVoicesOff } = state.settings;
  if (!viewerVoiceOn) return '';
  viewer.voice = pickVoice(viewer.name, {
    voices: tts.ready ? tts.voices : undefined,
    except: [theme.host.voice, tts.hostVoice, ...viewerVoicesOff],
    current: viewer.voice,
    previous: lastViewerVoice
  });
  lastViewerVoice = viewer.voice || lastViewerVoice;
  return viewer.voice;
}

const Turns = {
  /**
   * Cho một người một lượt. Bình luận là hạng 0; quà đổi hạng và thứ tự chờ.
   * params.replaces: lượt miễn phí chưa làm của chính người này, nay đổi ý và giữ nguyên chỗ trong hàng.
   */
  give(params = {}) {
    const { replaces } = params;
    const coins = Math.max(0, Number(params.coins) || 0);
    const tier = giftTier(coins);
    let wish = params.wish || understandComment(String(params.comment || '')).wish;
    if (!wish?.solemn && isPrivate(params.user, params.uniqueId)) {
      // Đã kể chuyện buồn mà sau đó chỉ xin chung chung thì vẫn là lời buồn; xin đích danh thì được đúng thứ đó.
      const told = privateViewers.get(userKey(nameOf(params.user), params.uniqueId))?.wish;
      wish = told?.solemn && wish?.kind !== 'named' ? told : { ...wish, anonymous: true };
    }
    const points = replaces ? 0 : tier === 0 ? 10 : Math.max(20, coins * (coins >= 100 ? 50 : coins >= 10 ? 30 : 20));
    const viewer = recordViewer(params.user, params.uniqueId, params.avatar, points);

    if (replaces) viewer.items = viewer.items.filter((id) => id !== replaces.item.id);
    const item = theme.pickItem(wish, { tier, given: viewer.items });
    viewer.items = [...viewer.items.filter((id) => id !== item.id), item.id].slice(-10);
    const face = shownAs(wish, viewer.name, viewer.avatar);
    const { blessing, meaning = '', speech } = theme.present({ item, wish, name: face.user, tier });
    const shownWish = wish?.distress ? '' : presentWish(params.comment, wish); // không phơi lời tuyệt vọng lên màn hình

    // Quà dùng lại điều mong đã nói từ trước thì không đọc lại bình luận cũ.
    const comment = params.remembered ? '' : shownWish;
    const words = composeAsk(comment, { distress: wish?.distress, maxDigits: theme.maxDigits, rewrite: (text) => theme.sayComment(text, { wish, item }) });
    const askVoice = viewerVoice(viewer);
    const ask = askVoice ? words : '';

    const composeIntro = () => {
      const reading = words && !ask ? theme.lines.readFor(face.user.replace(/[._-]+/g, ' ').replace(/\s+/g, ' ').trim(), words) : '';
      if (!coins) return reading;
      const thanks = theme.lines.giftThanks(face.user, params.giftName, tier);
      return reading && `${thanks} ${reading}`.length <= 160 ? `${thanks} ${reading}` : thanks;
    };

    const shown = { ...theme.publicItem(item), user: face.user, tier, viewer: viewerTag(userKey(nameOf(params.user), params.uniqueId)) };
    recentOwners.set(shown, userKey(nameOf(params.user), params.uniqueId));
    if (replaces) {
      state.recentItems = state.recentItems.map((recent) => (recent === replaces.recent ? shown : recent));
    } else {
      state.given += 1;
      state.recentItems = [shown, ...state.recentItems].slice(0, 5);
    }

    const result = publish({
      type: replaces ? 'changeTurn' : 'turn',
      ...(replaces && { replaces: replaces.id }),
      ...face,
      viewer: shown.viewer,
      calm: Boolean(wish?.anonymous), // người đã nói chuyện riêng: không pháo hoa, kể cả khi không nhớ là chuyện gì
      uniqueId: wish?.anonymous ? '' : viewer.uniqueId,
      wish: shownWish,
      item: theme.publicItem(item),
      tier,
      coins,
      giftName: params.giftName || '',
      giftLabel: coins ? giftLabel(params.giftName) : '',
      points,
      blessing,
      meaning,
      // Trong lúc làm: cảm ơn quà, rồi người xem nói điều mình xin (hoặc nhân vật chính đọc hộ).
      // Làm xong thì đọc lời tặng.
      ttsIntro: composeIntro(),
      ttsAsk: ask,
      ttsReply: wish?.greets && !params.remembered ? theme.lines.greetingReply() : '', // đáp ngay sau lời chúc
      ttsAskVoice: ask ? askVoice : '',
      ttsText: speech,
      ttsVoice: tts.hostVoice
    });
    let historyId = replaces?.historyId ?? null;
    if (params.live) {
      const given = { uniqueId: params.uniqueId, nickname: face.user, comment: params.comment, group: wish?.group, item: item.name, tier, coins };
      if (historyId) history.changeTurn(historyId, given);
      else historyId = history.recordTurn(given);
      if (historyId && !replaces) remember(historyRows, result.event.id, historyId, 2000);
    }
    // Lượt có quà đang chờ: người đó nói chuyện buồn thì còn kịp đổi.
    if (coins && !replaces) remember(paidTurns, result.event.id, { key: userKey(nameOf(params.user), params.uniqueId), params, item, recent: shown, historyId }, 500);
    if (params.free) {
      remember(freeTurns, userKey(nameOf(params.user), params.uniqueId), {
        at: replaces?.at ?? Date.now(), id: replaces?.id ?? result.event.id, wish, item, recent: shown,
        points: replaces?.points ?? points, historyId, started: false, params
      }, 5000);
    }
    return result;
  },

  /** Thả tim để làm đầy thanh tim. Đầy thì cả phòng được tặng chung, nếu chủ đề có soạn. */
  like(params = {}) {
    const count = clampCount(params.count, 50);
    const viewer = recordViewer(params.user, params.uniqueId, params.avatar, count);
    state.likes += count;
    const full = state.likes >= theme.likeGoal;
    if (full) {
      state.likes %= theme.likeGoal;
      state.likeFills += 1;
    }
    const face = isPrivate(params.user, params.uniqueId) ? theme.anonymousViewer : viewer.name;
    const result = publish({ type: 'like', user: face, count, points: count, full });
    if (full && theme.likeFull && Date.now() - lastCommunalAt >= COMMUNAL_MS) {
      resetLikeThanks(); // lời đầy thanh tim đã cảm ơn cả nhà
      this.announce({ kind: theme.likeFull });
    } else {
      countLikes(face, count, params.manual ? 10000 : LIKE_THANKS_MS);
    }
    return result;
  },

  /** Follow hoặc chia sẻ. */
  social(params = {}) {
    const viewer = recordViewer(params.user, params.uniqueId, params.avatar, 10);
    state.socials += 1;
    return publish({ type: 'social', viewer: viewerTag(userKey(nameOf(params.user), params.uniqueId)), user: isPrivate(params.user, params.uniqueId) ? theme.anonymousViewer : viewer.name, points: 10 });
  },

  /** Lời nói với cả phòng, do người trực bấm hoặc khi đầy thanh tim. */
  announce(params = {}) {
    if (!theme.announcements.length) throw new Error('Chủ đề này chưa có lời với cả phòng');
    const kind = theme.announcements.some((item) => item.kind === params.kind) ? params.kind : theme.announcements[0].kind;
    const turn = announceTurns.get(kind) ?? Math.floor(Math.random() * 6);
    const { title, text, item, verse = '', meaning = '', giftText = '' } = theme.announce(kind, getLeaderboard(3), turn);
    announceTurns.set(kind, turn + 1);
    lastCommunalAt = Date.now();
    return publish({
      type: 'announce', kind, user: theme.everyone, title, text,
      item: item ? theme.publicItem(item) : null,
      tier: 4,
      blessing: verse,
      meaning,
      ttsIntro: text,      // đọc ngay khi bắt đầu
      ttsText: giftText,   // đọc khi làm xong
      ttsVoice: tts.hostVoice
    });
  },

  updateSettings(params = {}) {
    state.settings = { ...state.settings, ...params };
    // Nhịp để trống là theo mặc định, nên không lưu thành số: đổi HOST_PACE sau này vẫn có tác dụng.
    if (params.ttsPace) state.settings.ttsPace = readPace(params.ttsPace);
    else if ('ttsPace' in params) delete state.settings.ttsPace;
    if (typeof params.autoSim === 'boolean') configureAutoSim(params.autoSim);
    saveState();
    return broadcastState();
  },

  /** Bắt đầu buổi mới: bảng vàng, những thứ vừa cho và lượt miễn phí tính lại từ đầu. */
  newSession(roomId = null) {
    state = { ...structuredClone(DEFAULT_STATE), settings: state.settings, sessionRoomId: roomId };
    freeTurns.clear();
    paidTurns.clear();
    privateViewers.clear();
    askedBack.clear();
    lastWishes.clear();
    lastCommunalAt = 0;
    resetLikeThanks();
    likeThanksAt = 0;
    saveState();
    return broadcastState();
  }
};

// ============================================================================
// 4. BÌNH LUẬN
// ============================================================================
/** Khóa người vừa nhập lời vi phạm. Chủ kênh thì không, để khỏi tự khóa mình khi thử. */
function lockViewer({ user, uniqueId, userId, comment, reason, at }) {
  if (uniqueId && uniqueId.toLowerCase() === room.status.username.toLowerCase()) return;
  if (blockList.has({ uniqueId, userId })) return;
  const locked = blockList.lock({ uniqueId, userId, name: theme.keepText(String(user || '')), reason, comment: theme.keepText(comment), at });
  if (!locked) return;
  lastWishes.delete(userKey(nameOf(user), uniqueId));
  console.log(`[Khóa nick] @${locked.uniqueId}: ${reason}`);
  broadcastState();
}

/** Báo người trực có người nói lời tuyệt vọng. Giữ tới khi bấm "Đã trả lời", để tải lại trang không mất. */
let openAlerts = [];
function alertDistress({ user, uniqueId }, words, unsure = false) {
  const alert = { user: nameOf(user), uniqueId: uniqueId || '', comment: words.length > 300 ? `${words.slice(0, 300)}…` : words, unsure };
  openAlerts = [...openAlerts, alert].slice(-50);
  broadcast('live.attention', alert);
}

function receiveComment(commentText, { user, uniqueId, avatar, userId = '' }, { live = false, at } = {}) {
  const raw = String(commentText || '').trim();
  const { blocked, distress, moderation, wish, hand, missed, shown: comment } = understandComment(raw);
  // Ghi vì sao bình luận này không được đọc. Được lượt thì màn hình live sẽ báo sau.
  const unread = (reason) => { if (live) history.markReading(history.lastCommentId, reason); };
  if (distress || mayNeedHelp(raw)) alertDistress({ user, uniqueId }, raw, !distress);
  if (moderation) {
    unread('blocked');
    const lock = moderation.action === 'lock';
    if (live && lock) lockViewer({ user, uniqueId, userId, comment: raw, reason: moderation.label, at });
    // Lời thử ở trang quản trị chỉ báo kết quả, không khóa ai.
    return live ? null : { refused: `${moderation.label}: ${lock ? 'người xem thật sẽ bị khóa nick' : 'chỉ bỏ qua bình luận, không khóa nick'}.` };
  }
  if (blockList.has({ uniqueId, userId })) {
    unread('locked');
    return null;
  }
  const key = userKey(nameOf(user), uniqueId);
  const now = Date.now();
  const hiding = wish?.anonymous ? wish : theme.hidesViewer(raw, { distress: Boolean(distress) });
  const personal = Boolean(hiding);
  if (personal && keepPrivate(key, { user, uniqueId, avatar }, { wish: hiding === true ? null : hiding, comment }) && wish) {
    remember(lastComments, key, now, 600);
    remember(lastWishes, key, { wish, comment }, 2000);
    return null; // lượt đang chờ đã đổi theo lời này rồi
  }
  if (hand) answerRaisedHand(key, { user, uniqueId, avatar }, now, hand);
  if (!wish) {
    unread(distress ? 'distress' : blocked ? 'blocked' : hand ? 'hand' : missed ? 'missed' : 'chat');
    return null;
  }

  // Gõ dồn dập thì bỏ qua, nhưng sửa lại lời xin ngay sau đó là chuyện thường.
  const turn = freeTurns.get(key);
  const changing = turn && !turn.started && !wish.distress && wantsAnother(turn, wish);
  if (now - (lastComments.get(key) || 0) < (changing ? 800 : 3500) && !(personal && (changing || !turn))) {
    unread('fast');
    return null;
  }
  remember(lastComments, key, now, 600);

  // Lời chúc nhân vật chính không thay điều họ đã xin trước đó.
  if (!(wish.greets && !wish.item && lastWishes.has(key))) remember(lastWishes, key, { wish, comment }, 2000);

  if (!turn || now - turn.at >= FREE_TURN_MS) {
    return Turns.give({ user, uniqueId, avatar, comment, wish, live, free: true });
  }
  if (wish.distress) {
    unread('distress');
    return null;
  }
  if (!turn.started && wantsAnother(turn, wish)) {
    Turns.give({ user, uniqueId, avatar, comment, wish, live, free: true, replaces: turn });
    return null;
  }
  unread(wantsAnother(turn, wish) ? 'another' : 'again');
  remindOfTurn(turn, { user, uniqueId, avatar }, now, wish.greets);
  return null;
}

/**
 * Giấu tên người này tới hết buổi, và đổi mọi lượt của họ còn đang chờ. wish trống thì giữ điều đã xin, chỉ bỏ tên.
 * Trả về true nếu lượt miễn phí đang chờ đã đổi.
 */
function keepPrivate(key, viewer, { wish, comment }) {
  // Đã kể chuyện buồn thì câu sau (nói tuổi, nhắc con) không xóa đi: quà vẫn dùng lời buồn.
  if (privateViewers.get(key)?.wish?.solemn && !wish?.solemn) wish = null;
  else if (wish || !privateViewers.has(key)) remember(privateViewers, key, { wish, comment }, 5000);
  if (!state.hiddenViewers.includes(key)) state.hiddenViewers = [...state.hiddenViewers, key].slice(-5000);
  // Thứ đã trao trước đó mang tên họ thì gỡ khỏi bảng.
  const waiting = freeTurns.get(key);
  const pending = new Set([...(waiting && !waiting.started ? [waiting.recent] : []), ...[...paidTurns.values()].map((turn) => turn.recent)]);
  state.recentItems = state.recentItems.filter((item) => pending.has(item) || recentOwners.get(item) !== key);
  // Nhật ký đang hiện ở trang live: bỏ tên và mọi lời có tên.
  state.recentEvents = state.recentEvents.map((event) => (event.viewer === viewerTag(key)
    ? { ...event, user: theme.anonymousViewer, avatar: '', uniqueId: '', wish: '', blessing: '', ttsIntro: '', ttsAsk: '', ttsReply: '', ttsText: '' } : event));
  saveState();
  broadcast('live.hideViewer', { viewer: viewerTag(key), user: nameOf(viewer.user || viewer.uniqueId), as: theme.anonymousViewer });
  for (const [id, turn] of paidTurns) {
    if (turn.key !== key) continue;
    paidTurns.delete(id);
    Turns.give({ ...turn.params, ...(wish && { wish, comment }), remembered: true, replaces: { ...turn, id } });
  }
  if (!waiting || waiting.started) return false;
  const other = wish && (wish.kind !== 'ask' || wish.special);
  Turns.give({ ...waiting.params, wish: { ...(other ? wish : waiting.wish), anonymous: true }, comment: other ? comment : waiting.params.comment, replaces: waiting });
  return true;
}

/** Không thêm lượt, nhưng báo cho người xem biết đã nghe. Màn hình live biết còn mấy người trước họ. */
function remindOfTurn(turn, { user, uniqueId, avatar }, now, greets = false) {
  if (isPrivate(user, uniqueId)) return; // khỏi hiện lại tấm cũ và lời vui của người vừa kể chuyện riêng
  broadcast('live.heard', {
    id: turn.id, viewer: viewerTag(userKey(nameOf(user), uniqueId)), ...shownAs(turn.wish, nameOf(user || uniqueId), avatar), item: theme.publicItem(turn.item),
    greets, started: turn.started, minutesLeft: Math.ceil((turn.at + FREE_TURN_MS - now) / 60000)
  });
}

/**
 * Người chỉ gõ "con", "em": đang có lượt thì nhắc, chưa có thì hỏi muốn gì. Mỗi người nhiều nhất một lần mỗi phút.
 * hand là { text, as }: chủ đề trả lời chung cho cả phòng dưới tên `as`, không nêu ai hỏi, nhiều nhất một thẻ mỗi 2 phút.
 */
function answerRaisedHand(key, viewer, now, hand) {
  if (hand.text) {
    if (now - (askedBack.get(hand.text) || 0) < 120000) return;
    remember(askedBack, hand.text, now, 600);
    broadcast('live.askBack', { user: hand.as, avatar: '', text: hand.text });
    return;
  }
  if (now - (askedBack.get(key) || 0) < 60000) return;
  remember(askedBack, key, now, 600);
  const turn = freeTurns.get(key);
  if (turn && now - turn.at < FREE_TURN_MS) remindOfTurn(turn, viewer, now);
  else broadcast('live.askBack', { viewer: viewerTag(key), ...shownAs({ anonymous: isPrivate(viewer.user, viewer.uniqueId) }, nameOf(viewer.user || viewer.uniqueId), viewer.avatar) });
}

/** Điều vừa nói có khác lượt đang chờ không. Lời xin trống không đổi gì; điều mong cùng nhóm thì giữ thứ đã chọn. */
function wantsAnother(turn, wish) {
  if (wish.kind === 'ask' || turn.wish.distress || (wish.greets && !wish.item)) return false;
  if (wish.key) return wish.key !== turn.wish.key; // chủ đề tự nói hai lời xin có giống nhau không
  if (wish.item) return wish.item.id !== turn.item.id;
  return wish.group !== turn.wish.group;
}

/** Màn hình live báo đã bắt đầu một lượt: từ lúc này không đổi ý được nữa. */
function markTurnStarted(id) {
  for (const turn of freeTurns.values()) if (turn.id === id) turn.started = true;
  paidTurns.delete(id);
  if (historyRows.has(id)) history.markStarted(historyRows.get(id));
  return true;
}

/** Màn hình live báo đã làm xong phần chính của lượt. */
function markTurnDone(id) {
  if (historyRows.has(id)) history.markWritten(historyRows.get(id));
  return true;
}

/** Màn hình live báo hàng đã đầy nên không nhận lượt này: trả lại lượt, để lát nữa họ xin lại được. */
function returnTurn(id) {
  const found = [...freeTurns].find(([, turn]) => turn.id === id && !turn.started);
  if (!found) return false;
  const [key, turn] = found;
  freeTurns.delete(key);
  state.given -= 1;
  state.recentItems = state.recentItems.filter((item) => item !== turn.recent);
  const viewer = state.viewers[key];
  if (viewer) {
    viewer.items = viewer.items.filter((item) => item !== turn.item.id);
    viewer.points -= turn.points;
    state.totalPoints -= turn.points;
  }
  if (turn.historyId) history.removeTurn(turn.historyId);
  historyRows.delete(id);
  saveState();
  broadcastState();
  return true;
}

/** Màn hình live báo một câu đã đọc được hay chưa, kèm nguyên văn câu đó. */
function recordSpoken({ id, kind, user, text, result, ago }) {
  if (!id || !text || !SPOKEN_KINDS.has(kind) || !Object.hasOwn(SPOKEN_RESULTS, result)) return false;
  history.recordSpoken({
    turnId: String(id), kind, user: String(user || '').slice(0, 80), text: String(text).slice(0, 600), result,
    ago: Math.min(120000, Math.max(0, Number(ago) || 0)), rowId: historyRows.get(id)
  });
  return true;
}

/** Quà dùng điều mong gần nhất của người tặng; chưa nói thì chủ đề tự chọn. */
function giveForGift({ user, uniqueId, avatar, giftName, comment, live = false, shown = false, ...rest }) {
  if (!theme.acceptGifts) return null;
  const coins = Math.max(1, Number(rest.coins) || 1);
  const { wish = null, distress = null } = comment ? understandComment(String(comment)) : {};
  const hiding = !comment ? null : wish?.anonymous ? wish : theme.hidesViewer(String(comment), { distress: Boolean(distress) });
  if (hiding) keepPrivate(userKey(nameOf(user), uniqueId), { user, uniqueId }, { wish: hiding === true ? null : hiding, comment });
  if (comment && (distress || mayNeedHelp(String(comment)))) alertDistress({ user, uniqueId }, String(comment), !distress);
  if (!shown) showGift({ key: `${Date.now()}.${Math.random()}`, user, uniqueId, avatar, giftName, coins, anonymous: isPrivate(user, uniqueId) });
  const key = userKey(nameOf(user), uniqueId);
  const remembered = privateViewers.get(key)?.wish ? privateViewers.get(key) : lastWishes.get(key);
  return Turns.give({
    user, uniqueId, avatar, giftName, live, coins,
    wish: wish || remembered?.wish,
    remembered: !wish,
    comment: wish ? presentWish(comment, wish) : remembered?.comment
  });
}

// ============================================================================
// 5. PHÒNG TIKTOK LIVE & LỊCH SỬ
// ============================================================================
const commentFiles = new CommentFiles(path.join(DATA_DIR, 'binh-luan'), understandComment, theme, { isLocked: (uniqueId) => blockList.has({ uniqueId }) });
const history = new LiveHistory(path.join(DATA_DIR, 'live-history.sqlite'), {
  keepText: theme.keepText,
  onComment: () => commentFiles.schedule(),
  onReading: (sessionId) => commentFiles.scheduleReadings(sessionId)
});

const welcome = (act) => (viewer, ...rest) => { if (!blockList.has(viewer)) act(viewer, ...rest); };
const room = new TikTokRoom({
  history,
  on: {
    changed: () => broadcastState(),
    beforeConnect: () => configureAutoSim(false), // không trộn người xem giả vào buổi live thật
    // Nối lại cùng một phòng live thì giữ bảng vàng; phòng khác là buổi mới.
    session: (roomId) => {
      if (roomId && String(roomId) !== state.sessionRoomId) Turns.newSession(String(roomId));
    },
    viewers: (viewerCount) => broadcast('live.viewerCount', { viewerCount }),
    chat: (viewer, comment, at) => receiveComment(comment, viewer, { live: true, at }),
    join: welcome(({ user, uniqueId, avatar }) => {
      recordViewer(user, uniqueId, avatar, 1);
      broadcastStateSoon();
    }),
    like: welcome((viewer, count) => Turns.like({ ...viewer, count })),
    social: welcome((viewer) => Turns.social(viewer)),
    giftProgress: showGift,
    // Người bị khóa vẫn được cảm ơn quà, vì họ đã trả tiền.
    gift: (gift, shown) => giveForGift({ ...gift, live: true, shown })
  }
});

// ============================================================================
// 6. NGƯỜI XEM GIẢ LẬP
// ============================================================================
const SIM_EVERY_MS = 9500;
let autoSimTimer = null;

function runSimulationStep() {
  const viewer = theme.simViewers[Math.floor(Math.random() * theme.simViewers.length)];
  const roll = Math.random();
  if (roll < 0.6) {
    // Bỏ qua giới hạn 10 phút để màn hình thử luôn có việc.
    Turns.give(viewer);
  } else if (roll < 0.75) {
    Turns.like({ ...viewer, count: 15 });
  } else if (roll < 0.85) {
    Turns.social(viewer);
  } else {
    giveForGift({ ...viewer, coins: [1, 5, 30, 100][Math.floor(Math.random() * 4)], giftName: 'Quà thử' });
  }
}

function configureAutoSim(enabled) {
  state.settings.autoSim = Boolean(enabled) && !room.busy;
  clearInterval(autoSimTimer);
  autoSimTimer = null;
  if (state.settings.autoSim) {
    runSimulationStep();
    autoSimTimer = setInterval(runSimulationStep, SIM_EVERY_MS);
  }
}

// ============================================================================
// 7. LỆNH JSON-RPC 2.0
// ============================================================================
const COMMANDS = {
  'live.getState': () => getPublicState(),
  'live.comment': ({ comment, user, uniqueId, avatar }) => receiveComment(comment, { user, uniqueId, avatar }),
  'live.give': (params) => Turns.give({ ...params, live: false, wish: undefined }),
  'live.gift': (params) => giveForGift({ ...params, live: false, shown: false }),
  'live.like': (params) => Turns.like({ ...params, manual: true }),
  'live.social': (params) => Turns.social(params),
  'live.announce': (params) => Turns.announce(params),
  'live.updateSettings': (params) => Turns.updateSettings(params),
  'live.newSession': () => Turns.newSession(room.status.roomId ? String(room.status.roomId) : null),
  'live.attentionSeen': () => { openAlerts = []; broadcast('live.attentionSeen', {}); return true; },
  'live.turnStarted': ({ id }) => markTurnStarted(id),
  'live.turnDone': ({ id }) => markTurnDone(id),
  'live.queueFull': ({ id }) => returnTurn(id),
  'live.spoken': (params) => recordSpoken(params),
  'live.blockedUsers': () => blockList.users,
  'live.lockUser': async (params) => {
    const uniqueId = await resolveUsername(params.uniqueId);
    if (!/^[\w.]+$/.test(uniqueId)) throw new Error('Tên tài khoản chỉ gồm chữ không dấu, số, dấu chấm và gạch dưới');
    lockViewer({ user: '', uniqueId, reason: CATEGORIES.manual });
    return blockList.users;
  },
  'live.unlockUser': ({ uniqueId }) => {
    blockList.unlock(uniqueId);
    broadcastState();
    return blockList.users;
  },
  'live.speak': async ({ text, voice, pace, broadcast: aloud }) => {
    const res = await tts.synthesize(text, voice, pace);
    if (res.ok && aloud !== false) broadcast('tts.play', { text, voice: res.voice, url: res.url });
    return res;
  },
  'live.ttsStatus': () => tts.getStatus(),
  'live.connect': ({ username }) => room.connect(username),
  'live.disconnect': () => room.disconnect(),
  'live.setAutoSim': ({ enabled }) => {
    configureAutoSim(enabled);
    saveState();
    return broadcastState();
  }
};

/** Chạy một lệnh và gói kết quả theo JSON-RPC. */
async function answerRpc({ id = null, method, params }) {
  try {
    if (!Object.hasOwn(COMMANDS, method)) throw new Error(`Không tìm thấy phương thức JSON-RPC: ${method}`);
    return { jsonrpc: '2.0', id, result: await COMMANDS[method](params || {}) };
  } catch (err) {
    return { jsonrpc: '2.0', id, error: { code: -32000, message: err.message || 'Lỗi server' } };
  }
}

// ============================================================================
// 8. TRANG WEB & WEBSOCKET
// ============================================================================
const WEB_DIR = path.join(__dirname, 'web');
const app = express();
app.use(express.json({ limit: '2mb' }));

/** Trang live là vỏ chung của khung, bên trong là sân khấu của chủ đề. */
app.get('/', (_req, res) => {
  const shell = fs.readFileSync(path.join(WEB_DIR, 'index.html'), 'utf8');
  const scene = fs.readFileSync(path.join(theme.webDir, 'san-khau.html'), 'utf8');
  res.type('html').send(shell.replace('<!-- SAN-KHAU -->', () => scene));
});
app.get('/admin', (_req, res) => res.sendFile(path.join(WEB_DIR, 'admin.html')));
app.use('/tts-cache', express.static(TTS_CACHE_DIR, { maxAge: '7d' }));
app.use('/chu-de', express.static(theme.webDir));
// Phông chữ nằm trong máy (gói @fontsource), để mất mạng hay mạng chậm thì chữ vẫn đúng kiểu.
app.use('/phong', express.static(path.join(__dirname, '..', 'node_modules', '@fontsource'), { maxAge: '7d' }));
app.use(express.static(WEB_DIR, { index: false }));

app.post('/rpc', async (req, res) => {
  if (!req.body?.method) {
    return res.status(400).json({ jsonrpc: '2.0', id: req.body?.id ?? null, error: { code: -32600, message: 'Invalid JSON-RPC Request: thiếu method' } });
  }
  res.json(await answerRpc(req.body));
});

app.all('/api/tts', async (req, res) => {
  const { text, voice, pace } = { ...req.query, ...req.body };
  if (!String(text || '').trim()) return res.status(400).json({ ok: false, error: 'Thiếu nội dung text cần đọc' });
  res.json(await tts.synthesize(text, voice, pace));
});

/** Những gì trang live và trang quản trị cần biết về chủ đề. */
app.get('/api/theme', (_req, res) => {
  const { id, name, host, nouns, groups, invite, sample, honorTitle, announcements, howTo, showScores, giftPetals, maxCards } = theme;
  res.json({ id, name, host, nouns, groups, invite, sample, honorTitle, announcements, howTo, showScores, giftPetals, maxCards, library: theme.library() });
});
app.get('/api/state', (_req, res) => res.json(getPublicState()));

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

function broadcast(method, params) {
  const payload = JSON.stringify({ jsonrpc: '2.0', method, params });
  for (const client of wss.clients) if (client.readyState === 1) client.send(payload);
}

function broadcastState() {
  const shown = getPublicState();
  broadcast('live.state', shown);
  return shown;
}

/** Người vào phòng tới dồn dập, nên gộp lại mỗi giây báo một lần, để màn hình live khỏi vẽ lại liên tục. */
let stateTimer = null;
function broadcastStateSoon() {
  stateTimer ??= setTimeout(() => {
    stateTimer = null;
    broadcastState();
  }, 1000);
}

wss.on('connection', (ws) => {
  ws.send(JSON.stringify({ jsonrpc: '2.0', method: 'live.state', params: getPublicState() }));
  for (const alert of openAlerts) ws.send(JSON.stringify({ jsonrpc: '2.0', method: 'live.attention', params: { ...alert, again: true } }));
  ws.on('message', async (raw) => {
    let message;
    try {
      message = JSON.parse(raw.toString('utf8'));
    } catch (_) {
      return;
    }
    if (!message?.method) return;
    const answer = await answerRpc(message);
    if (message.id !== undefined) ws.send(JSON.stringify(answer));
  });
});

const tts = new ZeroTTSManager({ cacheDir: TTS_CACHE_DIR, host: theme.host, settings: () => state.settings, notify: broadcast });
commentFiles.start(history);

server.listen(PORT, () => {
  console.log('============================================================');
  console.log(`LIVE: ${theme.name} (${theme.id})`);
  console.log(`Màn hình live       : http://localhost:${PORT}`);
  console.log(`Nguồn cho OBS       : http://localhost:${PORT}/?obs=1`);
  console.log(`Trang quản trị      : http://localhost:${PORT}/admin`);
  console.log('============================================================');

  // Chỉ tự kết nối khi đặt biến TIKTOK_USER; nếu không, nhập kênh trên trang điều khiển.
  if (process.env.TIKTOK_USER && process.env.DISABLE_TIKTOK_AUTOCONNECT !== '1') {
    room.connect(process.env.TIKTOK_USER).catch((err) => {
      console.warn(`[Auto-Connect @${process.env.TIKTOK_USER}] Chưa kết nối được ngay:`, err.message);
    });
  }
});
