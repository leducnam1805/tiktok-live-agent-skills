/**
 * Chỉ số của các buổi live, lấy từ data/live-history.sqlite: bao nhiêu người bình luận, chờ bao lâu, giọng có kịp không, quà.
 * Chỉ đọc, không in tên người xem. Chạy ở thư mục của live:
 *   bun ../../.claude/skills/phan-tich-buoi-live/chi-so-buoi.mjs            mọi buổi, mỗi buổi một cột
 *   bun ../../.claude/skills/phan-tich-buoi-live/chi-so-buoi.mjs <file>     file .sqlite khác
 */
import { Database } from 'bun:sqlite';
import { existsSync } from 'node:fs';

const file = process.argv[2] || 'data/live-history.sqlite';
if (!existsSync(file)) {
  console.error(`Không thấy ${file}. Hãy chạy trong thư mục của live đã phát, hoặc ghi đường dẫn file.`);
  process.exit(1);
}
const db = new Database(file, { readonly: true });
const all = (sql, ...args) => db.query(sql).all(...args);
const columns = (table) => new Set(all(`PRAGMA table_info(${table})`).map(({ name }) => name));
const WHO = "COALESCE(NULLIF(user_id, ''), unique_id)";
const TURNS = columns('turns').size ? 'turns' : 'calligraphy'; // bản ông đồ riêng gọi bảng này là calligraphy
const hasWritten = columns(TURNS).has('written_at');
const hasSpoken = columns('spoken').size > 0;

const percent = (part, whole) => (whole ? `${Math.round((part / whole) * 100)}%` : 'không có');
const ratio = (part, whole) => (whole ? `${part}/${whole} (${percent(part, whole)})` : 'không có');
/** Giá trị mà `share` phần số lượt không vượt quá. */
const at = (sorted, share) => sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * share) - 1)];
const when = (ms) => new Date(ms).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

const sessions = all(`SELECT id, started_at FROM sessions WHERE id IN (SELECT session_id FROM events WHERE type = 'comment') ORDER BY started_at`);
if (!sessions.length) {
  console.log('Chưa có buổi live nào có bình luận.');
  process.exit(0);
}

const rows = new Map();
const put = (name, value) => rows.set(name, [...(rows.get(name) ?? []), value]);
for (const { id } of sessions) {
  const people = (type) => all(`SELECT COUNT(DISTINCT ${WHO}) AS n FROM events WHERE session_id = ? ${type ? `AND type = '${type}'` : "AND type <> 'viewers'"}`, id)[0].n;
  const seen = people('');
  const talked = people('comment');
  put('Người ghi nhận được', seen);
  put('Có bình luận', ratio(talked, seen));
  put('Có thả tim', ratio(people('like'), seen));
  put('Có follow', ratio(people('follow'), seen));

  const waits = hasWritten
    ? all(`SELECT written_at - created_at AS ms FROM ${TURNS} WHERE session_id = ? AND tier = 0 AND written_at IS NOT NULL`, id).map(({ ms }) => ms / 1000).sort((a, b) => a - b) : [];
  put('Lượt miễn phí đo được giờ chờ', waits.length);
  put('Nửa số lượt chờ hơn (giây)', waits.length ? Math.round(at(waits, 0.5)) : 'không có');
  put('1/10 số lượt chờ hơn (giây)', waits.length ? Math.round(at(waits, 0.9)) : 'không có');

  const spoken = hasSpoken ? all("SELECT kind, result, COUNT(*) AS n FROM spoken WHERE session_id = ? AND kind <> 'practice' AND result <> 'off' GROUP BY kind, result", id) : [];
  for (const [label, kinds] of [['Lời tặng đọc kịp', ['gift']], ['Lời với cả phòng, cảm ơn tim đọc kịp', ['room']], ['Câu khác đọc kịp', ['ask', 'intro', 'reply']]]) {
    const mine = spoken.filter(({ kind }) => kinds.includes(kind));
    const sum = (list) => list.reduce((total, { n }) => total + n, 0);
    put(label, ratio(sum(mine.filter(({ result }) => result === 'read')), sum(mine)));
  }

  const [gifts] = all("SELECT COUNT(*) AS n, COALESCE(SUM(coins), 0) AS coins, COALESCE(MAX(coins), 0) AS most FROM events WHERE session_id = ? AND type = 'gift'", id);
  put('Lần tặng quà', gifts.n);
  put('Tổng xu, lần lớn nhất', `${gifts.coins}, ${gifts.most}`);
}

const table = (head, body) => [head, head.map(() => ':---'), ...body].map((row) => `| ${row.join(' | ')} |`).join('\n');
console.log(table(['Chỉ số', ...sessions.map(({ started_at }) => when(started_at))], [...rows].map(([name, values]) => [name, ...values])));

const [{ n: total }] = all(`SELECT COUNT(DISTINCT ${WHO}) AS n FROM events WHERE type <> 'viewers'`);
const [{ n: back }] = all(`SELECT COUNT(*) AS n FROM (SELECT 1 FROM events WHERE type <> 'viewers' AND ${WHO} IS NOT NULL GROUP BY ${WHO} HAVING COUNT(DISTINCT session_id) > 1)`);
if (sessions.length > 1) console.log(`\nQuay lại từ buổi thứ hai: ${ratio(back, total)} người.`);

const groups = all(`SELECT COALESCE(NULLIF(wish_group, ''), 'không rõ nhóm') AS name, COUNT(*) AS turns, COUNT(DISTINCT session_id || ':' || unique_id) AS people FROM ${TURNS} WHERE tier = 0 GROUP BY 1 ORDER BY people DESC`);
if (groups.length) console.log(`\n${table(['Nhóm điều mong, lượt miễn phí', 'Lượt', 'Lượt người'], groups.map(({ name, turns, people }) => [name, turns, people]))}`);
console.log('\nGiờ chờ tính từ lúc xin tới lúc làm xong phần chính. Người rời đi trước khi tới lượt không có trong số này.');
