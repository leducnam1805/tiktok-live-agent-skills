'use strict';

const fs = require('fs');
const path = require('path');
const { normalizeGiftPayload } = require('./tiktok-gift-payload.cjs');

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY,
    room_id TEXT UNIQUE,
    username TEXT NOT NULL,
    started_at INTEGER NOT NULL,
    ended_at INTEGER
  );
  CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY,
    session_id INTEGER NOT NULL REFERENCES sessions(id),
    msg_id TEXT,
    type TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    user_id TEXT,
    unique_id TEXT,
    nickname TEXT,
    comment TEXT,
    quantity INTEGER,
    gift_id TEXT,
    gift_name TEXT,
    coins INTEGER,
    UNIQUE (session_id, msg_id)
  );
  CREATE INDEX IF NOT EXISTS events_by_time ON events (session_id, type, created_at);
  CREATE TABLE IF NOT EXISTS turns (
    id INTEGER PRIMARY KEY,
    session_id INTEGER NOT NULL REFERENCES sessions(id),
    created_at INTEGER NOT NULL,
    unique_id TEXT,
    nickname TEXT,
    comment TEXT,
    wish_group TEXT,
    item TEXT NOT NULL,
    tier INTEGER NOT NULL,
    coins INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS spoken (
    id INTEGER PRIMARY KEY,
    session_id INTEGER NOT NULL REFERENCES sessions(id),
    at INTEGER NOT NULL,       -- lúc bắt đầu đọc, hoặc lúc bỏ câu
    turn_id TEXT NOT NULL,
    event_id INTEGER,          -- bình luận được đọc trong lượt này
    kind TEXT NOT NULL,        -- các khóa của SPOKEN_KINDS trong comment-files.cjs
    nickname TEXT,
    text TEXT NOT NULL,        -- nguyên văn câu
    result TEXT NOT NULL,      -- read, late, error, off
    UNIQUE (session_id, turn_id, kind)
  );
  CREATE INDEX IF NOT EXISTS spoken_by_comment ON spoken (session_id, event_id);
`;

// Cột thêm sau; file cơ sở dữ liệu cũ được bổ sung khi mở.
const ADDED_COLUMNS = [
  ['sessions', 'comment_file', 'TEXT'],                   // file bình luận của buổi, tính từ thư mục binh-luan
  ['sessions', 'exported_id', 'INTEGER NOT NULL DEFAULT 0'], // sự kiện cuối cùng đã ghi vào file đó
  ['turns', 'event_id', 'INTEGER'],                 // bình luận được lượt này; quà thì để trống
  // Màn hình live báo lúc bắt đầu lượt và lúc làm xong. Trừ created_at (lúc xin) là ra thời gian chờ.
  ['turns', 'started_at', 'INTEGER'],
  ['turns', 'written_at', 'INTEGER'],
  ['events', 'reading', 'TEXT'],            // bình luận đã được đọc chưa, hoặc vì sao không: các khóa của READINGS trong comment-files.cjs
  ['events', 'read_at', 'INTEGER'],
  ['turns', 'gift_reading', 'TEXT']   // lời tặng: read, late, error, off
];

// Tạo sau khi đã thêm cột. Thiếu nó thì mỗi lần ghi file đối chiếu phải dò cả bảng lượt, buổi đông là live khựng.
const ADDED_INDEXES = 'CREATE INDEX IF NOT EXISTS turns_by_comment ON turns (session_id, event_id)';

const text = (value) => (value === undefined || value === null || value === '' ? null : String(value));

// TikTok sends 64-bit fields as strings, and "0" when a field is not set.
const messageId = (value) => (text(value) === '0' ? null : text(value));

function eventTime(data, now) {
  const raw = Number(data?.common?.createTime);
  if (!Number.isFinite(raw) || raw <= 0) return now;
  return raw < 1e12 ? raw * 1000 : raw;
}

function readUser(data) {
  const u = data?.user || {};
  const id = text(u.id ?? u.userId);
  return {
    userId: id === '0' ? null : id,
    uniqueId: text(u.uniqueId || u.displayId),
    nickname: text(u.nickname)
  };
}

/**
 * Stores every live event in SQLite for later analysis.
 * One session row is one TikTok room, so reconnecting to the same live continues it.
 * A storage failure is logged and never interrupts the live itself.
 */
class LiveHistory {
  constructor(file, { now = Date.now, onComment = () => {}, onReading = () => {}, keepText = (text) => text } = {}) {
    this.now = now;
    this.keepText = keepText;
    this.onComment = onComment;
    this.onReading = onReading;
    this.lastCommentId = null;
    this.db = null;
    this.lastError = null;
    this.sessionId = null;
    try {
      const { Database } = require('bun:sqlite');
      fs.mkdirSync(path.dirname(file), { recursive: true });
      this.db = new Database(file, { create: true });
      this.db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA busy_timeout = 2000;');
      // Dữ liệu chép từ bản live ông đồ cũ: bảng calligraphy, cột work.
      if (this.columnsOf('calligraphy').length && !this.columnsOf('turns').length) {
        this.db.exec('ALTER TABLE calligraphy RENAME TO turns; ALTER TABLE turns RENAME COLUMN work TO item; DROP INDEX IF EXISTS calligraphy_by_comment;');
      }
      this.db.exec(SCHEMA);
      for (const [table, column, type] of ADDED_COLUMNS) {
        if (!this.columnsOf(table).includes(column)) this.db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
      }
      this.db.exec(ADDED_INDEXES);
    } catch (err) {
      this.db = null;
      console.warn('[History] Không mở được cơ sở dữ liệu, sẽ không lưu lịch sử live:', err.message);
    }
  }

  columnsOf(table) {
    return this.db.query(`PRAGMA table_info(${table})`).all().map(({ name }) => name);
  }

  guard(action) {
    if (!this.db) return;
    try {
      action();
      this.lastError = null;
    } catch (err) {
      // Log a repeated failure once, not once per event.
      if (this.lastError !== err.message) console.warn('[History] Lỗi lưu sự kiện:', err.message);
      this.lastError = err.message;
    }
  }

  openSession(roomId, username) {
    const { id } = this.db.query(`
      INSERT INTO sessions (room_id, username, started_at) VALUES (?, ?, ?)
      ON CONFLICT (room_id) DO UPDATE SET ended_at = NULL
      RETURNING id
    `).get(text(roomId), username, this.now());
    return id;
  }

  /** TikTok replays recent messages on reconnect; the unique msg_id drops the repeats. */
  insert(sessionId, type, data, fields = {}) {
    const user = readUser(data);
    const { id } = this.db.query(`
      INSERT INTO events
        (session_id, msg_id, type, created_at, user_id, unique_id, nickname,
         comment, quantity, gift_id, gift_name, coins)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (session_id, msg_id) DO UPDATE SET
        quantity = MAX(quantity, excluded.quantity),
        coins = MAX(coins, excluded.coins)
      RETURNING id
    `).get(
      sessionId, fields.key ?? messageId(data?.common?.msgId), type, eventTime(data, this.now()),
      user.userId, user.uniqueId, user.nickname && this.keepText(user.nickname),
      fields.comment ?? null, fields.quantity ?? null,
      fields.giftId ?? null, fields.giftName ?? null, fields.coins ?? null
    );
    return id;
  }

  insertGift(sessionId, data) {
    const gift = normalizeGiftPayload(data);
    const fields = {
      quantity: gift.repeatCount,
      giftId: text(gift.giftId),
      giftName: text(gift.giftName),
      coins: gift.diamondCount * gift.repeatCount
    };
    if (gift.streakable) {
      // A combo arrives as many messages carrying a running total. Keep one row
      // per combo and raise its total, so replays and restarts cannot double it.
      const groupId = messageId(data?.groupId);
      if (groupId) {
        const { userId, uniqueId } = readUser(data);
        fields.key = `combo:${groupId}:${userId || uniqueId || ''}:${gift.giftId}`;
      } else if (!gift.repeatEnd) {
        return; // Without a combo id, only the final message has a usable total.
      }
    }
    this.insert(sessionId, 'gift', data, fields);
  }

  /** Lượt đã cho trong buổi live đang ghi; trả về mã dòng. Lượt thử không có phiên nên không được lưu. */
  recordTurn({ uniqueId, nickname, comment, group, item, tier, coins }) {
    const sessionId = this.sessionId;
    if (sessionId === null) return null;
    let id = null;
    this.guard(() => { id = this.db.query(`
      INSERT INTO turns
        (session_id, created_at, unique_id, nickname, comment, wish_group, item, tier, coins, event_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      RETURNING id
    `).get(sessionId, this.now(), text(uniqueId), text(nickname), text(comment), text(group), item, tier, coins,
      coins ? null : this.lastCommentId).id; });
    if (!coins) this.markReading(this.lastCommentId, 'waiting');
    return id;
  }

  /** Người xem đổi ý khi chưa tới lượt: sửa dòng cũ, để mỗi lượt vẫn là một dòng. */
  changeTurn(id, { nickname, comment, group, item }) {
    this.markReading(this.commentOf(id), 'replaced');
    this.markReading(this.lastCommentId, 'waiting');
    this.guard(() => this.db.query('UPDATE turns SET nickname = COALESCE(?, nickname), comment = ?, wish_group = ?, item = ?, event_id = ? WHERE id = ?')
      .run(nickname === undefined ? null : text(nickname), text(comment), text(group), item, this.lastCommentId, id));
  }

  /** Hàng chờ đầy nên lượt này không được viết. Bình luận của họ vẫn còn nguyên. */
  removeTurn(id) {
    this.markReading(this.commentOf(id), 'full');
    this.guard(() => this.db.query('DELETE FROM turns WHERE id = ? AND started_at IS NULL').run(id));
  }

  markStarted(id) {
    this.guard(() => this.db.query('UPDATE turns SET started_at = COALESCE(started_at, ?) WHERE id = ?').run(this.now(), id));
  }

  markWritten(id) {
    this.guard(() => this.db.query('UPDATE turns SET written_at = COALESCE(written_at, ?) WHERE id = ?').run(this.now(), id));
  }

  /** Bình luận được lượt này; quà thì không có. */
  commentOf(id) {
    let eventId = null;
    this.guard(() => { eventId = this.db.query('SELECT event_id AS eventId FROM turns WHERE id = ?').get(id)?.eventId ?? null; });
    return eventId;
  }

  /** Ghi bình luận đã được đọc chưa và vì sao. Mở hai màn hình live thì chỉ cần một bên đọc được. */
  markReading(eventId, reading) {
    if (!eventId) return;
    this.guard(() => {
      this.db.query("UPDATE events SET reading = ?, read_at = ? WHERE id = ? AND reading IS NOT 'read'")
        .run(reading, reading === 'read' ? this.now() : null, eventId);
      this.onReading(this.db.query('SELECT session_id AS id FROM events WHERE id = ?').get(eventId)?.id);
    });
  }

  /** Một câu nhân vật chính hay người xem đã đọc, hoặc phải bỏ. Mở hai màn hình live thì chỉ cần một bên đọc được. */
  recordSpoken({ turnId, kind, user, text: words, result, ago = 0, rowId = null }) {
    const sessionId = this.sessionId;
    if (sessionId === null) return;
    const eventId = rowId ? this.commentOf(rowId) : null;
    this.guard(() => {
      this.db.query(`
        INSERT INTO spoken (session_id, at, turn_id, event_id, kind, nickname, text, result) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT (session_id, turn_id, kind) DO UPDATE SET at = excluded.at, text = excluded.text, result = excluded.result
        WHERE result <> 'read'
      `).run(sessionId, this.now() - ago, turnId, eventId, kind, text(user), words, result);
      if (kind === 'gift' && rowId) {
        this.db.query("UPDATE turns SET gift_reading = ? WHERE id = ? AND gift_reading IS NOT 'read'").run(result, rowId);
      }
      this.onReading(sessionId);
    });
    if (kind === 'ask' || kind === 'intro') this.markReading(eventId, result);
  }

  /** Buổi gần nhất có ghi việc đọc, để ghi bù file sau khi server khởi động lại. */
  lastReadSession() {
    return this.db.query('SELECT session_id AS id FROM events WHERE reading IS NOT NULL ORDER BY id DESC LIMIT 1').get()?.id;
  }

  commentFileOf(sessionId) {
    return this.db.query('SELECT comment_file AS file FROM sessions WHERE id = ?').get(sessionId)?.file;
  }

  spokenOf(sessionId) {
    return this.db.query('SELECT at, kind, nickname, text, result FROM spoken WHERE session_id = ? ORDER BY at, id').all(sessionId);
  }

  readingsOf(sessionId) {
    return this.db.query(`
      SELECT e.created_at AS at, e.unique_id AS uniqueId, e.nickname, e.comment, e.reading, e.read_at AS readAt,
        k.item, k.gift_reading AS giftReading,
        (SELECT text FROM spoken WHERE session_id = e.session_id AND event_id = e.id AND kind IN ('ask', 'intro') AND result = 'read' ORDER BY kind LIMIT 1) AS spoken
      FROM events e LEFT JOIN turns k ON k.session_id = e.session_id AND k.event_id = e.id
      WHERE e.session_id = ? AND e.type = 'comment' AND e.reading IS NOT NULL ORDER BY e.id
    `).all(sessionId);
  }

  /** Call before connection.connect(): TikTok replays recent messages while connecting. */
  attach(connection, username, isActive = () => true) {
    if (!this.db) return;
    let sessionId = null;
    const session = () => {
      sessionId ??= this.openSession(connection.roomId, username);
      this.sessionId = sessionId;
      return sessionId;
    };
    const on = (event, handler) => connection.on(event, (data) => {
      if (isActive()) this.guard(() => handler(data));
    });
    const social = (type) => (data) => this.insert(session(), type, data);
    const endSession = () => {
      if (sessionId === null) return;
      this.guard(() => this.db.query('UPDATE sessions SET ended_at = ? WHERE id = ?').run(this.now(), sessionId));
      if (this.sessionId === sessionId) this.sessionId = null;
      sessionId = null;
    };

    on('connected', () => session());
    on('chat', (data) => {
      // Server xử lý bình luận ngay sau đây, trong cùng một lượt, nên lượt vừa cho là của bình luận này.
      this.lastCommentId = null;
      this.lastCommentId = this.insert(session(), 'comment', data, {
        comment: this.keepText(String(data?.content ?? data?.comment ?? ''))
      });
      this.onComment();
    });
    on('gift', (data) => this.insertGift(session(), data));
    on('like', (data) => this.insert(session(), 'like', data, {
      quantity: Number(data?.count ?? data?.likeCount) || 1
    }));
    on('member', social('join'));
    on('follow', social('follow'));
    on('share', social('share'));
    on('social', (data) => {
      const action = String(data?.action ?? '');
      if (action === '1') this.insert(session(), 'follow', data);
      else if (action === '3') this.insert(session(), 'share', data);
    });
    on('roomUser', (data) => {
      const viewers = Number(data?.total ?? data?.viewerCount);
      if (viewers > 0) this.insert(session(), 'viewers', data, { quantity: viewers });
    });

    connection.on('disconnected', endSession);
    // A failed connect emits "error" without "disconnected".
    connection.on('error', () => {
      if (!connection.isConnected && !connection.isConnecting) endSession();
    });
  }

  /** Các buổi có bình luận chưa ghi ra file. */
  sessionsToExport() {
    return this.db.query(`
      SELECT id, username, started_at AS startedAt, comment_file AS file, exported_id AS exportedId FROM sessions s
      WHERE EXISTS (SELECT 1 FROM events WHERE session_id = s.id AND type = 'comment' AND id > s.exported_id)
      ORDER BY id
    `).all();
  }

  commentsAfter(sessionId, eventId, limit) {
    return this.db.query(`
      SELECT e.id, e.created_at AS at, e.unique_id AS uniqueId, e.nickname, e.comment,
        (SELECT item FROM turns WHERE session_id = e.session_id AND event_id = e.id) AS item
      FROM events e WHERE e.session_id = ? AND e.type = 'comment' AND e.id > ? ORDER BY e.id LIMIT ?
    `).all(sessionId, eventId, limit);
  }

  setCommentFile(sessionId, file) {
    this.db.query('UPDATE sessions SET comment_file = ?, exported_id = 0 WHERE id = ?').run(file, sessionId);
  }

  markExported(sessionId, eventId) {
    this.db.query('UPDATE sessions SET exported_id = ? WHERE id = ?').run(eventId, sessionId);
  }

  close() {
    this.db?.close();
    this.db = null;
  }
}

module.exports = { eventTime, LiveHistory };
