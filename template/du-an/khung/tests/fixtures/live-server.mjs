import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

/** Chạy server thật của dự án, nối vào phòng TikTok giả. Nhớ gọi stop() khi xong. */
export async function startLive() {
  const port = 20000 + Math.floor(Math.random() * 40000);
  const url = `http://localhost:${port}`;
  const dir = mkdtempSync(path.join(tmpdir(), 'live-thu-'));
  const server = Bun.spawn(['bun', '--preload', './khung/tests/fixtures/fake-tiktok.mjs', 'khung/server.cjs'], {
    cwd: path.join(import.meta.dir, '../../..'),
    env: { ...process.env, PORT: String(port), DATA_DIR: dir, DISABLE_ZEROTTS_WORKER: '1', DISABLE_TIKTOK_AUTOCONNECT: '1' },
    stdin: 'pipe', stdout: 'ignore', stderr: 'inherit'
  });
  for (let i = 0; i < 200 && !(await fetch(`${url}/api/state`).then((res) => res.ok, () => false)); i++) await Bun.sleep(25);

  const received = []; // mọi thông báo server gửi tới màn hình live: { method, params }
  const socket = new WebSocket(`${url.replace('http', 'ws')}/ws`);
  socket.onmessage = ({ data }) => received.push(JSON.parse(data));
  await new Promise((resolve) => { socket.onopen = resolve; });

  const rpc = async (method, params = {}) => (await fetch(`${url}/rpc`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params })
  })).json();
  await rpc('live.connect', { username: 'kenh_thu' });

  let nextId = 0;
  const sent = (method) => received.filter((message) => message.method === method).map(({ params }) => params);
  const events = () => sent('live.event').map(({ event }) => event);
  return {
    url, rpc, sent, events,
    data: dir,
    /** Một tin từ phòng TikTok giả. */
    live(event, name, data) {
      server.stdin.write(`${JSON.stringify({ event, data: { common: { msgId: String(++nextId) }, user: { id: name, displayId: name, nickname: name }, ...data } })}\n`);
      server.stdin.flush();
    },
    turnsOf: (name) => events().filter((event) => event.type === 'turn' && event.user === name),
    async waitFor(check, ms = 3000) {
      for (const deadline = Date.now() + ms; Date.now() < deadline; await Bun.sleep(20)) {
        const found = await check();
        if (found) return found;
      }
      throw new Error(`Chờ quá lâu. Đã nhận: ${JSON.stringify(events().map((event) => [event.type, event.user, event.coins]))}`);
    },
    async stop() {
      socket.close();
      server.kill();
      await server.exited;
      rmSync(dir, { recursive: true, force: true });
    }
  };
}
