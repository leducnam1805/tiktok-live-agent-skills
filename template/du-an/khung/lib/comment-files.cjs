'use strict';

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { normalizeWords, stripMarks } = require('./comment-text.cjs');

const WRITE_AFTER_MS = 2000;
const RETRY_MS = 15000;
const BATCH = 500;
const READINGS_AFTER_MS = 10000;

/** Kết quả của một câu cần đọc. */
const SPOKEN_RESULTS = { read: 'Đã đọc', late: 'Chưa đọc: giọng tạo không kịp', error: 'Chưa đọc: lỗi giọng', off: 'Chưa đọc: đang tắt giọng' };
/** Loại câu mà màn hình live được báo về. Tên gọi trong file nằm ở labelsFor. */
const SPOKEN_KINDS = new Set(['ask', 'intro', 'reply', 'gift', 'room', 'practice']);
const SPOKEN_COLUMNS = ['Giờ đọc', 'Loại câu', 'Đọc cho ai', 'Nguyên văn', 'Kết quả'];

const capital = (text) => text.charAt(0).toUpperCase() + text.slice(1);

/**
 * Tên cột và lời giải thích trong file, theo cách gọi của chủ đề.
 * @param {{item:string, ask:string}} nouns ví dụ { item: 'chữ', ask: 'xin chữ' }
 * @param {{name:string}} host nhân vật chính
 */
function labelsFor({ item, ask }, host) {
  const given = `${capital(item)} đã cho`;
  const who = capital(host.name);
  const inside = host.name.charAt(0).toLowerCase() + host.name.slice(1);
  return {
    columns: ['Thời gian', 'Tên người xem', 'ID TikTok', 'Bình luận', 'Live hiểu', 'Điều mong', 'Đối tượng', given, 'Ghi chú'],
    status: {
      clear: 'Hiểu rõ',
      ask: `Chỉ nói ${ask}`,
      vague: `Không rõ ${ask} gì`,
      missed: 'Bỏ qua, có vẻ đang xin',
      hand: `Giơ tay, chưa nói ${item} gì`,
      chat: 'Trò chuyện',
      distress: 'Cần quan tâm',
      blocked: 'Bị lọc'
    },
    notGiven: `Chưa cho ${item} vì đã có lượt trong 10 phút`,
    readColumns: ['Thời gian', 'Tên người xem', 'ID TikTok', 'Bình luận', 'Kết quả', 'Nguyên nhân', given, 'Giờ đọc', 'Câu đã đọc lên', `Lời tặng ${item}`],
    // Bình luận đã được đọc thành tiếng chưa, và vì sao không.
    readings: {
      read: ['Đã đọc', ''],
      waiting: ['Đang chờ', 'Chưa tới lượt, hoặc màn hình live đóng hay tải lại trước khi tới lượt'],
      late: ['Chưa đọc', `Được ${item} nhưng giọng tạo không kịp`],
      error: ['Chưa đọc', `Được ${item} nhưng không tạo hoặc không phát được giọng`],
      off: ['Chưa đọc', `Được ${item} nhưng đang tắt giọng đọc`],
      again: ['Chưa đọc', 'Gõ lại điều đã xin, mỗi người một lượt trong 10 phút'],
      another: ['Chưa đọc', `Xin thêm ${item} khác khi đã có lượt trong 10 phút`],
      replaced: ['Chưa đọc', `Khách đổi sang ${item} khác trước khi tới lượt`],
      fast: ['Chưa đọc', 'Gõ liên tiếp quá nhanh'],
      full: ['Chưa đọc', 'Hàng chờ đã đầy'],
      missed: ['Chưa đọc', `Có vẻ đang ${ask} nhưng ${inside} không hiểu`],
      hand: ['Chưa đọc', `Chỉ gõ "con", "em", chưa nói muốn ${item} gì`],
      distress: ['Không tính', 'Lời cần quan tâm, chỉ báo cho người vận hành'],
      blocked: ['Không tính', 'Bị bộ lọc chặn'],
      locked: ['Không tính', 'Nick đang bị khóa'],
      chat: ['Không tính', `Trò chuyện, không phải lời ${ask}`]
    },
    spoken: {
      ask: 'Khách tự nói bình luận', intro: `${who} đọc hộ bình luận, cảm ơn quà`, reply: `${who} đáp lời chúc`,
      gift: `Lời tặng ${item}`, room: 'Lời với cả phòng', practice: 'Lời nói lúc vắng khách'
    }
  };
}

// Lời đệm quanh lời xin. Còn chữ nào ngoài những chữ này và lời đệm của chủ đề là người xem có nói thêm điều gì đó.
const FILLER = ('xin cho tang mot 1 em con chau minh toi tui anh chi ban a oi nhe nha voi di thay bac u da vang duoc khong ko k ' +
  'muon nua lai cai hay gi cung dep nao may them please have for me').split(' ');

/** Live đã hiểu một bình luận tới đâu. filler: lời đệm riêng của chủ đề, gõ không dấu. */
function classify({ blocked, clean, distress, wish, hand, missed }, filler = []) {
  if (distress) return 'distress';
  if (blocked) return 'blocked';
  if (wish?.kind === 'ask') {
    const known = new Set([...FILLER, ...filler]);
    return stripMarks(normalizeWords(clean)).split(' ').some((word) => word && !known.has(word)) ? 'vague' : 'ask';
  }
  if (wish) return 'clear';
  if (hand) return 'hand';
  return missed ? 'missed' : 'chat';
}

/** Giờ Việt Nam, không theo múi giờ của máy: "2026-12-28 20:05:09". */
const vietnamTime = (ms) => new Date(ms + 7 * 3600 * 1000).toISOString().slice(0, 19).replace('T', ' ');

/** "2026/12/2026-12-28_20h05" */
function fileNameOf(startedAt) {
  const [day, time] = vietnamTime(startedAt).split(' ');
  const [year, month] = day.split('-');
  return `${year}/${month}/${day}_${time.slice(0, 2)}h${time.slice(3, 5)}`;
}

/** Excel tách cột theo dấu ngăn cách trong cài đặt vùng của Windows, có máy là ";". */
function listSeparator() {
  if (process.platform !== 'win32') return ',';
  const { stdout } = spawnSync('reg', ['query', 'HKCU\\Control Panel\\International', '/v', 'sList'], { encoding: 'utf8', windowsHide: true });
  return /sList\s+REG_SZ\s+;/.test(stdout || '') ? ';' : ',';
}

function cell(value) {
  let text = String(value ?? '').replace(/\s+/g, ' ').trim();
  if (/^[=+\-@]/.test(text)) text = `'${text}`; // người xem gõ gì Excel cũng không được coi là công thức
  return `"${text.replaceAll('"', '""')}"`;
}

/**
 * Mỗi buổi live một file CSV: <thư mục>/2026/12/2026-12-28_20h05.csv.
 * Bình luận nằm trong SQLite trước; file chỉ được nối thêm những dòng chưa ghi. Vì thế khi
 * Excel đang khóa file, hoặc server tắt giữa chừng, lần ghi sau sẽ ghi bù đủ.
 */
class CommentFiles {
  /**
   * @param {(raw:string) => object} understand cách live hiểu một bình luận
   * @param {object} theme chủ đề đang chạy, lấy cách gọi, tên nhóm và lời đệm
   */
  constructor(dir, understand, theme, { separator = listSeparator(), writeAfterMs = WRITE_AFTER_MS, retryMs = RETRY_MS, readingsAfterMs = READINGS_AFTER_MS, isLocked = () => false } = {}) {
    this.dir = dir;
    this.understand = understand;
    this.theme = theme;
    this.labels = labelsFor(theme.nouns, theme.host);
    this.isLocked = isLocked;
    this.separator = separator;
    this.writeAfterMs = writeAfterMs;
    this.retryMs = retryMs;
    this.readingsAfterMs = readingsAfterMs;
    this.readingsTimer = null;
    this.unwritten = new Set(); // buổi có kết quả đọc chưa ghi ra file
    this.history = null;
    this.timer = null;
    this.lastError = null;
  }

  /** Ghi bù những dòng lần chạy trước chưa kịp ghi. */
  start(history) {
    this.history = history;
    this.schedule();
    if (!history.db) return;
    const last = history.lastReadSession();
    if (last) this.scheduleReadings(last);
  }

  /** Kết quả đọc đổi theo từng lượt, nên file này được viết lại cả file, gom mỗi 10 giây một lần. */
  scheduleReadings(sessionId, delay = this.readingsAfterMs) {
    if (sessionId) this.unwritten.add(sessionId);
    this.readingsTimer ??= setTimeout(() => {
      this.readingsTimer = null;
      this.flushReadings();
    }, delay);
  }

  flushReadings() {
    if (!this.history?.db) return;
    for (const sessionId of [...this.unwritten]) {
      try {
        const file = this.history.commentFileOf(sessionId);
        if (!file) continue; // file bình luận chưa ghi được, lần sau thử lại
        const row = (values) => `${values.map(cell).join(this.separator)}\r\n`;
        const write = (suffix, columns, rows) => fs.writeFileSync(
          path.join(this.dir, file.replace(/\.csv$/, suffix)), `\uFEFF${[columns, ...rows].map(row).join('')}`, 'utf8'
        );
        write('_da-doc.csv', SPOKEN_COLUMNS, this.history.spokenOf(sessionId).map(({ at, kind, nickname, text, result }) => (
          [vietnamTime(at), this.labels.spoken[kind], nickname, text, SPOKEN_RESULTS[result]]
        )));
        write('_doi-chieu.csv', this.labels.readColumns, this.history.readingsOf(sessionId).map((item) => this.readingRow(item)));
        this.unwritten.delete(sessionId);
      } catch (err) {
        console.warn('[Bình luận] Chưa ghi được file đã đọc, sẽ thử lại (file đang mở trong Excel?):', err.message);
      }
    }
    if (this.unwritten.size) this.scheduleReadings(null, this.retryMs);
  }

  readingRow({ at, nickname, uniqueId, comment, reading, readAt, item, spoken, giftReading }) {
    const [result, reason] = this.labels.readings[reading] ?? [reading, ''];
    return [vietnamTime(at), nickname, uniqueId, comment, result, reason, item, readAt ? vietnamTime(readAt).slice(11) : '', spoken, SPOKEN_RESULTS[giftReading]];
  }

  schedule(delay = this.writeAfterMs) {
    this.timer ??= setTimeout(() => {
      this.timer = null;
      this.flush();
    }, delay);
  }

  stop() {
    clearTimeout(this.timer);
    this.timer = null;
    clearTimeout(this.readingsTimer);
    this.readingsTimer = null;
  }

  flush() {
    if (!this.history?.db) return;
    let more = false;
    let failure = null;
    try {
      for (const session of this.history.sessionsToExport()) {
        try {
          more = this.write(session) || more;
        } catch (err) {
          failure = err; // một file bị khóa không chặn file của buổi khác
        }
      }
    } catch (err) {
      failure = err;
    }
    if (failure && this.lastError !== failure.message) {
      console.warn('[Bình luận] Chưa ghi được file, sẽ tự ghi bù (file đang mở trong Excel?):', failure.message);
    }
    this.lastError = failure?.message ?? null;
    if (more) this.schedule(0);
    else if (failure) this.schedule(this.retryMs);
  }

  /** @returns {boolean} buổi này còn dòng chưa ghi */
  write(session) {
    let { file, exportedId } = session;
    if (!file) {
      const base = fileNameOf(session.startedAt);
      file = `${base}.csv`;
      for (let n = 2; fs.existsSync(path.join(this.dir, file)); n++) file = `${base}_${n}.csv`;
    }
    const target = path.join(this.dir, file);
    const isNew = !fs.existsSync(target);
    if (isNew) exportedId = 0;

    const rows = this.history.commentsAfter(session.id, exportedId, BATCH);
    const lines = rows.map((row) => this.line(row));
    // BOM để Excel nhận ra tiếng Việt.
    if (isNew) lines.unshift(`\uFEFF${this.labels.columns.map(cell).join(this.separator)}`);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.appendFileSync(target, lines.map((line) => `${line}\r\n`).join(''), 'utf8');
    if (isNew) this.history.setCommentFile(session.id, file);
    this.history.markExported(session.id, rows.at(-1).id);
    return rows.length === BATCH;
  }

  line({ at, nickname, uniqueId, comment, item }) {
    const understood = this.understand(String(comment || '').trim());
    const { wish } = understood;
    const known = wish && wish.kind !== 'ask';
    const note = () => {
      if (understood.moderation) return `${understood.moderation.label}${understood.moderation.action === 'lock' ? ' (khóa nick)' : ''}`;
      if (!wish || item) return '';
      return this.isLocked(uniqueId) ? 'Nick đang bị khóa' : this.labels.notGiven;
    };
    return [
      vietnamTime(at), nickname, uniqueId, comment,
      this.labels.status[classify(understood, this.theme.filler)],
      known ? this.theme.groups[wish.group] : '',
      wish?.audience?.name,
      item,
      note()
    ].map(cell).join(this.separator);
  }
}

module.exports = { CommentFiles, SPOKEN_KINDS, SPOKEN_RESULTS, classify, labelsFor };
