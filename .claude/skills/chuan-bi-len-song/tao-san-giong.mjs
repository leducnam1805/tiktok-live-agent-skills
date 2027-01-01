/**
 * Tạo sẵn giọng cho những câu không có tên người xem: lời với cả phòng, cảm ơn tim, đáp lời chúc.
 * Giọng nằm lại trong data/tts-cache/ nên lúc live đọc được ngay. Chạy ở thư mục của live, khi server đã báo giọng sẵn sàng
 * và CHƯA lên sóng:
 *   bun ../../.claude/skills/chuan-bi-len-song/tao-san-giong.mjs             tạo giọng
 *   bun ../../.claude/skills/chuan-bi-len-song/tao-san-giong.mjs --liet-ke   chỉ in danh sách câu, không cần server
 * Đổi giọng, nhịp đọc hoặc sửa câu thì chạy lại.
 */
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const MAX_LINES = 300;
const themeFile = path.resolve('khung/lib/theme.cjs');
if (!existsSync(themeFile)) {
  console.error('Không thấy khung/lib/theme.cjs. Hãy chạy trong thư mục của live, ví dụ output/ong-do.');
  process.exit(1);
}
const theme = createRequire(import.meta.url)(themeFile).loadTheme();

const lines = new Set();
const changing = []; // loại câu đổi theo số tim hoặc tên người, tạo trước cũng không dùng lại được
const add = (text) => { if (String(text || '').trim()) lines.add(String(text).trim()); };

// Gọi nhiều lần vì chủ đề thường đổi câu theo lượt hoặc chọn ngẫu nhiên.
const fakeTop = [1, 2, 3].map((n) => ({ name: `Zyx Thử ${n}`, title: `Hạng ${n}`, points: 90 + n }));
for (const { kind, label } of theme.announcements) {
  let named = false;
  for (let turn = 0; turn < 60; turn++) {
    const { text, giftText } = theme.announce(kind, [], turn);
    add(text);
    add(giftText);
    const withTop = theme.announce(kind, fakeTop, turn);
    named ||= `${withTop.text} ${withTop.giftText ?? ''}`.includes('Zyx');
  }
  if (named) changing.push(`lời với cả phòng "${label}" (có tên người đầu bảng)`);
}
const thanks = Array.from({ length: 60 }, (_, i) => theme.lines.likeThanks(new Map([['Zyx Thử', 7001 + i]])));
if (thanks.some((text) => /Zyx|70\d\d/.test(text))) changing.push('lời cảm ơn tim (có tên hoặc số tim)');
else thanks.forEach(add);
for (let i = 0; i < 60; i++) add(theme.lines.greetingReply());

const all = [...lines];
console.log(`${theme.name}: ${all.length} câu cố định.`);
if (changing.length) console.log(`Không tạo sẵn được: ${changing.join('; ')}. Muốn kịp giọng thì viết lại thành câu cố định, tên và số chỉ hiện bằng chữ.`);
if (process.argv.includes('--liet-ke')) {
  console.log(all.map((text) => `- ${text}`).join('\n'));
  process.exit(0);
}
if (all.length > MAX_LINES) console.log(`Chỉ tạo ${MAX_LINES} câu đầu. Nhiều câu thế này thường do lời có phần ngẫu nhiên, nên lúc live vẫn có câu chưa có giọng.`);

const url = `http://localhost:${process.env.PORT || 3100}`;
const get = (route) => fetch(`${url}${route}`, { signal: AbortSignal.timeout(5000) }).then((res) => res.json());
let state;
try {
  const [running, now] = await Promise.all([get('/api/theme'), get('/api/state')]);
  if (running.id !== theme.id) throw new Error(`cổng này đang chạy live "${running.id}", không phải "${theme.id}"`);
  state = now;
} catch (err) {
  console.error(`Chưa dùng được server ở ${url}: ${err.message}`);
  process.exit(1);
}
if (state.tiktok.connected || state.tiktok.connecting) {
  console.error('Đang nối phòng live. Tạo giọng lúc này làm người xem phải chờ, nên dừng lại.');
  process.exit(1);
}
if (!state.tts.ready) {
  console.error(`Giọng chưa sẵn sàng (${state.tts.status}). Chờ dòng "[ZeroTTS] Sẵn sàng" rồi chạy lại.`);
  process.exit(1);
}

const begun = Date.now();
const failed = [];
const todo = all.slice(0, MAX_LINES);
for (const [i, text] of todo.entries()) {
  // Người dùng có thể lên sóng giữa chừng: nhường máy cho người xem ngay.
  const { tiktok } = await get('/api/state');
  if (tiktok.connected || tiktok.connecting) {
    console.error(`Vừa nối phòng live nên dừng ở câu ${i}/${todo.length}.`);
    process.exit(1);
  }
  // Không gửi giọng và nhịp, để dùng đúng giọng đang chọn như lúc live.
  const res = await fetch(`${url}/api/tts`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text })
  }).then((r) => r.json()).catch((err) => ({ ok: false, error: err.message }));
  if (!res.ok) failed.push(`${text} (${res.error})`);
  if ((i + 1) % 10 === 0 || i + 1 === todo.length) console.log(`${i + 1}/${todo.length} câu, ${Math.round((Date.now() - begun) / 1000)} giây`);
}
console.log(`Xong: ${todo.length - failed.length} câu có giọng, ${failed.length} câu lỗi. Giọng ${state.tts.voice}, nhịp ${state.tts.pace}.`);
if (failed.length) {
  console.log(failed.map((line) => `- ${line}`).join('\n'));
  process.exitCode = 1;
}
