/**
 * Trước khi Claude kết thúc câu trả lời: live nào đang sửa dở (git thấy khác bản đã lưu) thì máy tự kiểm.
 *   - Hồ sơ: kiem-chung.mjs <mã-live>.
 *   - Code mới hơn lần thử gần nhất: kiem-chung.mjs <mã-live> --chay. Đang mở OBS hoặc TikTok LIVE Studio thì không chạy, để giọng đọc không bị chậm.
 * Có lỗi thì trả lại cho Claude kèm lỗi. Cùng một lỗi chỉ trả lại một lần, mỗi lượt tối đa ba lần, nên không bị kẹt.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = process.env.CLAUDE_PROJECT_DIR || fileURLToPath(new URL('../..', import.meta.url));
const TOOL = path.join(ROOT, 'template', 'cong-cu', 'kiem-chung.mjs');
const MAX_BLOCKS = 3;
const SKIP = new Set(['node_modules', 'data', 'docs', '.venv', '__pycache__']);

/** Mã các live có file đổi, từ kết quả `git status --porcelain -z`. */
export function changedLives(status, known) {
  const ids = new Set();
  for (const entry of status.split('\0')) {
    const file = entry.replace(/^.. /, '');
    const id = file.match(/^(?:output|input\/y-tuong)\/([^/]+)\//)?.[1] ?? file.match(/^input\/kich-ban\/KICH-BAN-(.+)\.md$/i)?.[1].toLowerCase();
    if (id && known.includes(id)) ids.add(id);
  }
  return [...ids].sort();
}

/** Lúc sửa gần nhất trong thư mục, tính cả việc xóa file. */
function lastChange(dir) {
  let last = statSync(dir).mtimeMs;
  for (const item of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(item.name)) continue;
    const file = path.join(dir, item.name);
    last = Math.max(last, item.isDirectory() ? lastChange(file) : statSync(file).mtimeMs);
  }
  return last;
}

/** Có trả lại cho Claude không, và trí nhớ mới. */
export function decide(memory, promptId, problems) {
  const same = memory.prompt === promptId;
  const count = same ? memory.count : 0;
  const text = problems.join('\n');
  if (!text || text === memory.text || count >= MAX_BLOCKS) return { block: false, memory: { prompt: promptId, count, text } };
  return { block: true, memory: { prompt: promptId, count: count + 1, text } };
}

const run = (command, args) => spawnSync(command, args, { cwd: ROOT, encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26 });
const tool = (...args) => {
  const { status, stdout, stderr } = run(process.execPath, [TOOL, ...args]);
  return { ok: status === 0, text: `${stdout}${stderr}`.trim() };
};

function onAir() {
  if (process.env.DANG_LIVE) return process.env.DANG_LIVE === '1';
  return process.platform === 'win32' && /obs64\.exe|TikTok LIVE Studio/i.test(run('tasklist', ['/fo', 'csv', '/nh']).stdout ?? '');
}

function inspect() {
  const listed = ['output', 'input/y-tuong'].map((dir) => path.join(ROOT, dir)).filter((dir) => existsSync(dir)).flatMap((dir) => readdirSync(dir));
  const { status, stdout } = run('git', ['status', '--porcelain', '-z', '--untracked-files=all', '--', 'input', 'output']);
  if (status !== 0) return [];
  const problems = [];
  for (const id of changedLives(stdout, listed)) {
    const project = path.join(ROOT, 'output', id);
    const result = path.join(project, 'docs', 'KET-QUA-KIEM-TRA.txt');
    if (existsSync(path.join(project, 'package.json')) && existsSync(path.join(project, 'node_modules'))) {
      const stale = () => !existsSync(result) || lastChange(project) > statSync(result).mtimeMs;
      if (stale()) {
        if (onAir()) problems.push(`${id}: máy chưa lưu kết quả thử nào cho bản code này. Đang mở OBS hoặc TikTok LIVE Studio nên đừng chạy thử bây giờ; hãy nói rõ với người dùng là bản này CHƯA THỬ, và sau buổi live chạy bun template/cong-cu/kiem-chung.mjs ${id} --chay.`);
        else tool(id, '--chay');
      }
      const log = stale() ? '' : readFileSync(result, 'utf8');
      if (log && !/^Mã thoát: 0\s*$/m.test(log)) {
        const failed = [...new Set(log.match(/^\(fail\).*$/gm) ?? [])].map((line) => line.replace(/ \[[\d.]+ms\]$/, '')).slice(0, 8);
        problems.push([`${id}: phép thử chưa đạt (${log.match(/^Đạt:.*$/m)?.[0] ?? ''}). Nguyên văn ở output/${id}/docs/KET-QUA-KIEM-TRA.txt.`, ...failed].join('\n  '));
      }
    } else if (existsSync(path.join(project, 'package.json'))) problems.push(`${id}: chưa cài thư viện (bun install) nên chưa chạy được phép thử.`);
    if (existsSync(path.join(ROOT, 'input', 'y-tuong', id, 'RESEARCH.md'))) {
      const { ok, text } = tool(id);
      if (!ok) problems.push(`${id}: hồ sơ chưa khớp.\n  ${text.split(/\n\d+ lỗi:\n/).pop().split('\n').slice(0, 12).join('\n  ')}`);
    }
  }
  return problems;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const input = await Bun.stdin.json();
  // Agent phụ còn đang viết dở thì kết quả lúc này chưa có nghĩa. Xong việc, Claude sẽ dừng lại lần nữa.
  const busy = (input.background_tasks ?? []).some((task) => task.agent_type && task.status === 'running');
  if (!busy && existsSync(TOOL)) {
    const folder = path.join(tmpdir(), 'xuong-live-hook');
    const file = path.join(folder, `${String(input.session_id).replace(/[^\w-]/g, '')}.json`);
    const { block, memory } = decide(existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}, input.prompt_id, inspect());
    mkdirSync(folder, { recursive: true });
    writeFileSync(file, JSON.stringify(memory));
    if (block) {
      console.log(JSON.stringify({ decision: 'block', reason: `Máy vừa kiểm live đang sửa và thấy chưa ổn:\n\n${memory.text}\n\nLỗi do việc bạn vừa làm thì sửa đúng nguyên nhân, không tắt phép thử, không sửa công cụ kiểm tra. Đang chờ người dùng, hoặc chưa sửa được, thì kết thúc nhưng nói rõ còn lỗi gì. Không được nói là đã xong.` }));
    }
  }
}
