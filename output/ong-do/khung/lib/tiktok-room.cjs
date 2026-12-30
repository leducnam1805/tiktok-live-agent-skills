'use strict';

const { TikTokLiveConnection, WebcastEvent, ControlEvent, ControlAction } = require('tiktok-live-connector');
const { normalizeGiftPayload, getGiftComboDelta } = require('./tiktok-gift-payload.cjs');
const { eventTime } = require('./live-history.cjs');

const GIFT_IDLE_MS = 5000; // chuỗi quà ngưng 5 giây thì coi là xong
// Rớt kết nối giữa buổi thì tự nối lại, thưa dần; quá 30 phút vẫn không được thì thôi.
const RECONNECT_DELAYS_MS = [2000, 5000, 10000, 20000, 30000, 60000];
const RECONNECT_LIMIT_MS = 30 * 60 * 1000;

const IDLE_STATUS = {
  connected: false,
  connecting: false,
  username: '',
  roomId: null,
  viewerCount: 0,
  lastError: null,
  connectedAt: null, // lúc nối được gần nhất
  droppedAt: null,   // lúc rớt giữa buổi; còn giá trị nghĩa là chưa nối lại được
  endedAt: null      // lúc TikTok báo buổi live kết thúc
};

/** Nhận @tên, tên trơn hoặc link phòng live. */
async function resolveUsername(rawInput) {
  const input = String(rawInput || '').trim();
  if (!input) throw new Error('Vui lòng nhập @username hoặc link TikTok Live cần kết nối');
  if (/^https?:\/\//.test(input) || input.includes('tiktok.com/')) {
    const url = input.startsWith('http') ? input : `https://${input}`;
    const direct = url.match(/tiktok\.com\/@([^/?#]+)/i)?.[1];
    if (direct) return direct;
    try {
      const { url: finalUrl } = await fetch(url, { redirect: 'follow' });
      const resolved = String(finalUrl || '').match(/tiktok\.com\/@([^/?#]+)/i)?.[1];
      if (resolved) return resolved;
    } catch (e) {
      console.warn('[TikTok URL Resolve Warning]', e.message);
    }
  }
  return input.replace(/^@/, '').split(/[/?#]/)[0].trim();
}

function readViewer(data) {
  const u = data?.user || data || {};
  const uniqueId = u.uniqueId || u.displayId || data?.uniqueId || '';
  const avatar = u.profilePictureUrl || u.avatarLarge?.urlList?.[0] || u.avatarThumb?.urlList?.[0] ||
    u.avatarMedium?.urlList?.[0] || data?.profilePictureUrl || '';
  return {
    user: u.nickname || uniqueId || data?.nickname || '',
    uniqueId,
    avatar,
    userId: u.id && String(u.id) !== '0' ? String(u.id) : ''
  };
}

/** Lý do không nối được, nói cho người trực live hiểu. Câu gốc nằm ở cửa sổ server. */
function connectErrorText(err) {
  const text = `${err?.name || ''} ${err?.message || err || ''}`;
  if (/offline|isn't online/i.test(text)) return 'Kênh này chưa phát live.';
  if (/RateLimit|too many connections/i.test(text)) return 'Đã nối quá nhiều lần, hãy chờ vài phút rồi thử lại.';
  if (/Room ?ID|SIGI_STATE|LiveRoom/i.test(text)) return 'Không tìm thấy phòng live. Hãy kiểm tra tên kênh và xem kênh có đang phát live không.';
  if (/timed? ?out|ENOTFOUND|ECONN|EAI_AGAIN|Failed to connect|Unable to connect|fetch failed/i.test(text)) return 'Không tới được TikTok. Hãy kiểm tra mạng rồi thử lại.';
  return err?.message || 'Không thể kết nối phòng Live (kiểm tra tài khoản đang phát Live chưa)';
}

const nameOfStreak = ({ count, giftName }) => (count > 1 ? `${count}x ${giftName}` : giftName);

/**
 * Một phòng TikTok Live: kết nối, tự nối lại, bỏ tin trùng, gộp chuỗi quà.
 * Không biết gì về chủ đề, chỉ báo việc xảy ra qua `on`:
 *   changed(), beforeConnect(), session(roomId), viewers(count), join(viewer), chat(viewer, comment, at),
 *   like(viewer, count), social(viewer), giftProgress(gift), gift(gift, alreadyShown)
 */
class TikTokRoom {
  constructor({ history, on }) {
    this.history = history;
    this.on = on;
    this.status = { ...IDLE_STATUS };
    this.connection = null;
    this.reconnectTimer = null;
    this.reconnectTurn = 0; // đổi mỗi khi người trực live bấm Kết nối hoặc Ngắt, để lượt tự nối cũ dừng lại
    this.giftCombos = new Map();
    this.openStreaks = new Map();
    this.seenMessages = new Set();
  }

  get busy() { return this.status.connected || this.status.connecting; }

  // Khi nối lại, TikTok gửi lại vài tin cũ; một lượt follow cũng có thể tới hai lần.
  isNewMessage(data) {
    const id = String(data?.common?.msgId ?? '');
    if (!id || id === '0') return true;
    if (this.seenMessages.has(id)) return false;
    this.seenMessages.add(id);
    if (this.seenMessages.size > 5000) this.seenMessages.delete(this.seenMessages.values().next().value);
    return true;
  }

  // --------------------------------------------------------------------------
  // TikTok gửi một chuỗi quà thành nhiều tin. Gộp cả chuỗi thành một lượt,
  // nếu không mười bông hồng liên tiếp sẽ chiếm mười lượt.
  // --------------------------------------------------------------------------
  addToStreak(groupId, sender, giftName, count, coins) {
    const streak = this.openStreaks.get(groupId) || { sender, giftName, count: 0, coins: 0, timer: null };
    streak.count += count;
    streak.coins += coins;
    clearTimeout(streak.timer);
    streak.timer = setTimeout(() => this.finishStreak(groupId), GIFT_IDLE_MS);
    this.openStreaks.set(groupId, streak);
    this.on.giftProgress({ ...sender, key: String(groupId), giftName: nameOfStreak(streak), coins: streak.coins });
  }

  finishStreak(groupId) {
    const streak = this.openStreaks.get(groupId);
    if (!streak) return;
    clearTimeout(streak.timer);
    this.openStreaks.delete(groupId);
    this.on.gift({ ...streak.sender, coins: streak.coins, giftName: nameOfStreak(streak) }, true);
  }

  finishAllStreaks() {
    for (const groupId of [...this.openStreaks.keys()]) this.finishStreak(groupId);
  }

  receiveGift(data) {
    const { user, uniqueId, avatar } = readViewer(data);
    const payload = normalizeGiftPayload(data, uniqueId);
    const { groupId, repeatEnd } = payload;
    const count = getGiftComboDelta(this.giftCombos, payload);
    if (count <= 0) {
      if (repeatEnd) this.finishStreak(groupId);
      return;
    }
    const coins = payload.diamondCount * count;
    const giftName = payload.giftName || 'món quà';
    console.log(`[TikTok Gift] ${user} gửi ${count}x ${giftName} (${coins} xu)`);
    if (payload.streakable) {
      this.addToStreak(groupId, { user, uniqueId, avatar }, giftName, count, coins);
      if (repeatEnd) this.finishStreak(groupId);
    } else {
      this.on.gift({ user, uniqueId, avatar, coins, giftName: nameOfStreak({ count, giftName }) }, false);
    }
  }

  // --------------------------------------------------------------------------
  // Kết nối
  // --------------------------------------------------------------------------
  cancelReconnect() {
    clearTimeout(this.reconnectTimer);
    this.reconnectTimer = null;
    return ++this.reconnectTurn;
  }

  scheduleReconnect(channel, attempt = 0, since = Date.now()) {
    this.cancelReconnect();
    if (Date.now() - since > RECONNECT_LIMIT_MS) {
      console.warn(`[TikTok Live] Đã thôi tự nối lại @${channel}, hãy bấm Kết nối.`);
      return;
    }
    const delay = RECONNECT_DELAYS_MS[Math.min(attempt, RECONNECT_DELAYS_MS.length - 1)];
    this.status.connecting = true;
    console.log(`[TikTok Live] Tự nối lại @${channel} sau ${delay / 1000} giây`);
    this.on.changed();
    this.reconnectTimer = setTimeout(async () => {
      const connecting = this.connect(channel, this.status.droppedAt);
      const turn = this.reconnectTurn;
      try {
        await connecting;
      } catch (err) {
        console.warn(`[TikTok Live] Chưa nối lại được @${channel}:`, err.message);
        if (turn === this.reconnectTurn) this.scheduleReconnect(channel, attempt + 1, since);
      }
    }, delay);
  }

  markConnected(roomId) {
    Object.assign(this.status, { connected: true, connecting: false, roomId: roomId || this.connection?.roomId || null });
  }

  /** @param {number|null} droppedAt lúc rớt, khi đây là lượt tự nối lại */
  async connect(usernameOrUrl, droppedAt = null) {
    this.cancelReconnect();
    const username = await resolveUsername(usernameOrUrl);
    if (!username) throw new Error('Không tìm thấy @username hợp lệ từ dữ liệu nhập vào');

    this.finishAllStreaks();
    if (this.connection) {
      const previous = this.connection;
      this.connection = null; // bỏ trước khi đóng, để việc đóng này không bị coi là rớt kết nối
      try {
        await previous.disconnect();
      } catch (_) {}
    }
    this.on.beforeConnect();
    this.giftCombos.clear(); // số đếm chuỗi quà không mang từ phòng này sang phòng khác

    this.status = { ...IDLE_STATUS, connecting: true, username, droppedAt };
    this.on.changed();

    const connection = new TikTokLiveConnection(username, {
      processInitialData: true,
      fetchRoomInfoOnConnect: false,
      enableExtendedGiftInfo: false
    });
    this.connection = connection;
    this.listen(connection, username);

    try {
      const roomState = await connection.connect();
      if (!this.isCurrent(connection)) return this.status;
      this.markConnected(roomState?.roomId);
      this.on.changed();
      return this.status;
    } catch (err) {
      console.warn(`[TikTok Live] Không nối được @${username}:`, err?.message || err);
      const message = connectErrorText(err);
      if (this.isCurrent(connection)) {
        this.giftCombos.clear();
        Object.assign(this.status, { connected: false, connecting: false, lastError: message });
        this.on.changed();
      }
      throw new Error(message);
    }
  }

  // TikTok phát lại vài tin gần nhất trong lúc nối, trước cả sự kiện CONNECTED,
  // nên mỗi tin đều phải biết mình thuộc phòng nào.
  isCurrent(connection) {
    if (this.connection !== connection) return false;
    this.on.session(connection.roomId);
    return true;
  }

  listen(connection, username) {
    const isCurrent = () => this.isCurrent(connection);
    // Lịch sử ghi trước, để lượt cho ngay sau đó gắn đúng vào bình luận vừa tới.
    this.history.attach(connection, username, isCurrent);

    connection.on(ControlEvent.CONNECTED, (roomState) => {
      if (!isCurrent()) return;
      this.markConnected(roomState?.roomId);
      Object.assign(this.status, { lastError: null, connectedAt: Date.now(), droppedAt: null });
      console.log(`[TikTok Live] Đã kết nối phòng @${username} (roomId: ${this.status.roomId})`);
      this.on.changed();
    });

    let ended = false;
    connection.on(WebcastEvent.STREAM_END, ({ action } = {}) => {
      ended = action === ControlAction.CONTROL_ACTION_STREAM_ENDED;
    });

    connection.on(ControlEvent.DISCONNECTED, ({ code, reason } = {}) => {
      if (!isCurrent()) return;
      const dropped = this.status.connected && !ended;
      this.giftCombos.clear();
      Object.assign(this.status, { connected: false, connecting: false });
      console.log(`[TikTok Live] ${ended ? 'Buổi live đã kết thúc' : 'Mất kết nối'} @${username} (mã ${code ?? 'không rõ'}${reason ? `, ${reason}` : ''})`);
      if (ended) this.status.endedAt = Date.now();
      if (dropped) {
        this.status.droppedAt = Date.now();
        this.scheduleReconnect(username);
      } else {
        this.on.changed();
      }
    });

    connection.on(ControlEvent.ERROR, (err) => {
      if (!isCurrent()) return;
      this.status.lastError = err?.message || String(err);
      console.warn('[TikTok Live Warning]', this.status.lastError);
      this.on.changed();
    });

    connection.on(WebcastEvent.ROOM_USER, (data) => {
      if (!isCurrent()) return;
      const viewerCount = Number(data?.total ?? data?.viewerCount ?? 0);
      if (viewerCount <= 0) return;
      this.status.viewerCount = viewerCount;
      this.on.viewers(viewerCount);
    });

    const onNew = (event, handle) => connection.on(event, (data) => {
      if (isCurrent() && this.isNewMessage(data)) handle(data);
    });
    const social = (data) => this.on.social(readViewer(data));
    onNew(WebcastEvent.MEMBER, (data) => this.on.join(readViewer(data)));
    onNew(WebcastEvent.CHAT, (data) => {
      const viewer = readViewer(data);
      const comment = data?.content || data?.comment || '';
      console.log(`[TikTok Chat] ${viewer.user}: ${comment}`);
      this.on.chat(viewer, comment, eventTime(data, Date.now()));
    });
    onNew(WebcastEvent.LIKE, (data) => this.on.like(readViewer(data), Math.min(15, Math.max(1, Number(data?.count ?? data?.likeCount ?? 1)))));
    onNew(WebcastEvent.FOLLOW, social);
    onNew(WebcastEvent.SHARE, social);
    onNew(WebcastEvent.GIFT, (data) => this.receiveGift(data));
    connection.on(WebcastEvent.SOCIAL, (data) => {
      const action = String(data?.action || '');
      const shown = String(data?.common?.displayText?.displayType || data?.displayType || '').toLowerCase();
      const counts = action === '1' || action === '3' || shown.includes('follow') || shown.includes('share');
      if (counts && isCurrent() && this.isNewMessage(data)) social(data);
    });
  }

  disconnect() {
    this.cancelReconnect();
    this.finishAllStreaks();
    if (this.connection) {
      const previous = this.connection;
      this.connection = null;
      previous.disconnect().catch(() => {});
    }
    this.giftCombos.clear();
    Object.assign(this.status, { connected: false, connecting: false, viewerCount: 0, lastError: null, droppedAt: null });
    this.on.changed();
    return this.status;
  }
}

module.exports = { TikTokRoom, resolveUsername };
