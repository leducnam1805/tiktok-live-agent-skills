/**
 * Chạy thử live và chụp màn hình lúc đang diễn. Không nối TikTok, không bật giọng đọc,
 * dữ liệu thử để riêng nên không đụng tới buổi live thật. Chạy ở thư mục của live:
 *   bun install --no-save playwright-core@1.56.1
 *   node khung/cong-cu/chup-live.mjs "bình luận 1" "bình luận 2" --qua 100
 * --loi "<lời nhắn>": quà ở --qua kèm lời nhắn này. --day: chụp thêm mỗi giây một ảnh suốt lượt, để soi hình rung, nháy, đè nhau.
 * Máy không có node thì thay bằng bun. Cần Chrome hoặc Edge đã cài sẵn. Chrome nằm chỗ khác thì đặt biến CHROME_PATH.
 */
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2);
const option = (flag) => {
  const at = args.indexOf(flag);
  return at >= 0 ? args.splice(at, 2)[1] : undefined;
};
const dense = args.includes('--day');
if (dense) args.splice(args.indexOf('--day'), 1);
const coins = Number(option('--qua') ?? 0);
const giftWords = option('--loi');
const comments = args;
if ((!comments.length && !coins) || !(coins >= 0) || (giftWords && !coins)) {
  console.error('Cách dùng: chup-live.mjs "bình luận" ["bình luận khác"] [--qua <số xu> [--loi "lời kèm quà"]] [--day]');
  process.exit(1);
}

let chromium;
try {
  ({ chromium } = createRequire(path.resolve('package.json'))('playwright-core'));
} catch {
  console.error('Thiếu playwright-core. Chạy: bun install --no-save playwright-core@1.56.1');
  process.exit(1);
}

async function openBrowser() {
  if (process.env.CHROME_PATH) return chromium.launch({ executablePath: process.env.CHROME_PATH });
  for (const channel of ['chrome', 'msedge']) {
    try { return await chromium.launch({ channel }); } catch { /* thử trình duyệt kế tiếp */ }
  }
  throw new Error('Không mở được Chrome hay Edge. Đặt CHROME_PATH trỏ tới file chạy của trình duyệt.');
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const port = 20000 + Math.floor(Math.random() * 40000);
const url = `http://localhost:${port}`;
const dataDir = mkdtempSync(path.join(tmpdir(), 'chup-live-'));
const outDir = path.resolve('data', 'anh-thu');
mkdirSync(outDir, { recursive: true });

const server = spawn('bun', ['khung/server.cjs'], {
  env: { ...process.env, PORT: String(port), DATA_DIR: dataDir, DISABLE_ZEROTTS_WORKER: '1', DISABLE_TIKTOK_AUTOCONNECT: '1' },
  stdio: ['ignore', 'ignore', 'inherit']
});
let stopped = false;
server.on('error', (err) => { stopped = true; console.error(`Không chạy được bun: ${err.message}`); });
server.on('exit', () => { stopped = true; });

const rpc = async (method, params) => {
  const { result, error } = await (await fetch(`${url}/rpc`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params })
  })).json();
  if (error) throw new Error(`${method}: ${error.message}`);
  return result;
};

let browser;
try {
  for (let i = 0; !(await fetch(`${url}/api/state`).then((res) => res.ok, () => false)); i++) {
    if (stopped || i > 100) throw new Error('Server không khởi động được.');
    await wait(100);
  }
  browser = await openBrowser();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  const problems = new Set();
  page.on('console', (message) => { if (message.type() === 'error') problems.add(message.text()); });
  page.on('pageerror', (err) => problems.add(err.message));
  page.on('response', (res) => { if (res.status() >= 400) problems.add(`${res.status()} ${res.url()}`); });
  await page.goto(`${url}/?obs=1`);
  await wait(800);
  const shoot = async (name) => {
    const file = path.join(outDir, `${name}.png`);
    await page.screenshot({ path: file });
    console.log(file);
  };
  await shoot('0-cho-khach');

  // Mỗi lượt diễn trên một trang mới mở, để ảnh nào cũng chụp đúng nhịp.
  const turns = comments.map((comment, i) => ['live.comment', { user: i ? 'Nguyễn Hoàng Bảo Trâm Anh' : 'Minh', uniqueId: `thu.${i}`, comment }]);
  if (coins) turns.push(['live.gift', { user: 'Ngọc Lan', uniqueId: 'thu.qua', giftName: 'Galaxy', coins, comment: giftWords }]);
  for (const [i, [method, params]] of turns.entries()) {
    if (i) { await page.reload(); await wait(800); }
    const given = await rpc(method, params);
    const event = given?.event;
    console.log(`${coins && method === 'live.gift' ? `Quà ${coins} xu${giftWords ? `, lời "${giftWords}"` : ''}` : params.comment} -> ${event?.item?.name ?? given?.refused ?? 'không có lượt'}`);
    if (!event && method === 'live.comment') continue;
    for (const [name, ms] of [['vao', 2500], ['dang-lam', 5500], ['ket-qua', method === 'live.gift' ? 9000 : 7000]]) {
      const until = Date.now() + ms;
      for (let n = 1; dense && Date.now() + 1000 < until; n++) {
        await wait(1000);
        await shoot(`${i + 1}-${name}-day-${n}`);
      }
      await wait(Math.max(0, until - Date.now()));
      await shoot(`${i + 1}-${name}`);
    }
  }
  console.log(problems.size ? `Lỗi trên trang:\n${[...problems].join('\n')}` : 'Trang không báo lỗi nào.');
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  await browser?.close();
  if (!stopped) {
    server.kill();
    await new Promise((resolve) => server.once('exit', resolve));
  }
  rmSync(dataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
