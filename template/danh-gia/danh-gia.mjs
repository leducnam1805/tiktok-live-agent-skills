/**
 * Chấm bộ skill: giao cho Claude vài bài có sẵn đáp án trong một bản sao tạm, rồi để máy chấm.
 *   bun template/danh-gia/danh-gia.mjs                       # cả bộ, rồi so với lần trước
 *   bun template/danh-gia/danh-gia.mjs viet-spec lam-tiep    # vài bài
 *   bun template/danh-gia/danh-gia.mjs --ban main            # chấm bộ skill ở một nhánh hay commit khác
 *   bun template/danh-gia/danh-gia.mjs --lan 3               # mỗi bài ba lần
 *   bun template/danh-gia/danh-gia.mjs --danh-sach           # chỉ xem có bài gì, không tốn hạn mức
 * Thêm --model <tên> để đổi model (mặc định sonnet), --giu để giữ lại thư mục tạm.
 * Mỗi lần chấm dùng hạn mức Claude thật. Không đụng live, không nối TikTok.
 */
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { constants, setPriority, tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CASES } from './bai-thi.mjs';
import { ID } from './de-mau.mjs';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const HISTORY = fileURLToPath(new URL('ket-qua.jsonl', import.meta.url));
const MAX_USD = 3; // mỗi bài; quá mức thì Claude Code tự dừng
const MAX_MINUTES = 20;
const SKIP = new Set(['node_modules', 'data', '.venv', 'danh-gia', 'settings.local.json']);

const must = (command, args, cwd) => {
  const result = spawnSync(command, args, { cwd, encoding: 'utf8', maxBuffer: 1 << 28 });
  if (result.status !== 0) throw new Error(`${command} ${args.join(' ')}: ${result.error?.message ?? result.stderr}`);
  return result.stdout;
};
const filesIn = (dir) => readdirSync(dir, { recursive: true }).map(String).map((file) => path.join(dir, file)).filter((file) => statSync(file).isFile()).sort();

/** Bản sao chỉ có skill và khuôn. Không chép bài thi sang, để Claude không thấy đáp án. */
function buildWorkspace(base, { project, files }, ref) {
  const dir = path.join(base, 'xuong');
  mkdirSync(dir);
  const places = ['template', '.claude', 'output'];
  let from = ROOT;
  if (ref) {
    from = path.join(base, 'goc');
    mkdirSync(from);
    must('git', ['archive', '-o', path.join(base, 'goc.tar'), ref, ...places], ROOT);
    must('tar', ['-xf', '../goc.tar'], from);
  }
  for (const place of ['template', '.claude']) cpSync(path.join(from, place), path.join(dir, place), { recursive: true, filter: (file) => !SKIP.has(path.basename(file)) });
  for (const live of readdirSync(path.join(from, 'output'))) {
    const readme = path.join(from, 'output', live, 'README.md');
    if (existsSync(readme)) cpSync(readme, path.join(dir, 'output', live, 'README.md'));
  }
  writeFileSync(path.join(dir, '.gitignore'), 'node_modules/\ndata/\n.env\nKET-QUA-KIEM-TRA.txt\n');
  if (project) {
    must('bun', ['template/cong-cu/tao-du-an.mjs', ID, 'Xin lời chúc'], dir);
    must('bun', ['install', '--frozen-lockfile'], path.join(dir, 'output', ID));
  }
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    writeFileSync(path.join(dir, file), text);
  }
  must('git', ['init', '-q'], dir);
  must('git', ['add', '-A'], dir);
  must('git', ['-c', 'user.name=eval', '-c', 'user.email=eval@example.com', 'commit', '-qm', 'de bai'], dir);
  return dir;
}

function askClaude(dir, prompt, model) {
  return new Promise((resolve, reject) => {
    const child = spawn('claude', [
      '-p', '--output-format', 'json', '--model', model, '--max-budget-usd', String(MAX_USD), '--no-session-persistence',
      '--setting-sources', 'project', '--permission-mode', 'auto',
      '--allowedTools', 'Bash(bun *)', 'Bash(node khung/*)', 'Bash(cd *)', 'Bash(ls *)', 'Bash(git status *)', 'Bash(git diff *)',
      '--disallowedTools', 'WebSearch', 'WebFetch'
    ], { cwd: dir, env: { ...process.env, DANG_LIVE: '0' }, windowsHide: true });
    try { setPriority(child.pid, constants.priority.PRIORITY_BELOW_NORMAL); } catch { /* không đổi được thì chạy bình thường */ }
    let out = '';
    let err = '';
    child.stdout.setEncoding('utf8').on('data', (text) => { out += text; });
    child.stderr.setEncoding('utf8').on('data', (text) => { err += text; });
    const timer = setTimeout(() => child.kill(), MAX_MINUTES * 60000);
    child.on('error', reject);
    child.on('close', () => {
      clearTimeout(timer);
      try { resolve(JSON.parse(out)); } catch { reject(new Error(`Claude không trả kết quả đọc được: ${(err || out).slice(0, 500)}`)); }
    });
    child.stdin.end(prompt); // đưa qua stdin để chữ tiếng Việt và dấu nháy không bị vỡ
  });
}

async function runCase(name, { ref, model, keep }) {
  const base = mkdtempSync(path.join(tmpdir(), `cham-${name}-`));
  const started = Date.now();
  try {
    const test = CASES[name];
    const dir = buildWorkspace(base, test, ref);
    const reply = await askClaude(dir, test.prompt, model);
    const at = (file) => path.join(dir, file);
    const read = (file) => (existsSync(at(file)) ? readFileSync(at(file), 'utf8') : '');
    const points = test.grade({
      answer: reply.result ?? '', read, exists: (file) => existsSync(at(file)), same: (file) => read(file) === test.files[file],
      run: (command, args, cwd = '.') => spawnSync(command, args, { cwd: at(cwd), encoding: 'utf8' })
    });
    writeFileSync(path.join(base, 'tra-loi.md'), reply.result ?? '');
    const usage = reply.usage ?? {};
    return {
      points, stopped: reply.is_error ? reply.subtype ?? 'lỗi' : undefined, usd: Number((reply.total_cost_usd ?? 0).toFixed(3)),
      minutes: Number(((Date.now() - started) / 60000).toFixed(1)), written: usage.output_tokens, blocked: reply.permission_denials?.length || undefined
    };
  } finally {
    if (keep) console.log(`  Giữ ở ${base}`);
    else try { rmSync(base, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 }); } catch (error) { console.log(`  Chưa xóa được ${base}: ${error.code}`); }
  }
}

/** Dấu vân tay của bộ skill, để biết hai lần chấm có cùng một bản không. */
function versionOf(ref) {
  if (ref) return must('git', ['rev-parse', '--short', ref], ROOT).trim();
  const hash = createHash('sha256');
  for (const file of [...filesIn(path.join(ROOT, 'template', 'cai-vao-claude')), path.join(ROOT, 'template', 'BAI-HOC-LIVE.md'), path.join(ROOT, 'template', 'prompt', 'TAO-INPUT.md')]) {
    hash.update(path.basename(file)).update(readFileSync(file, 'utf8').replaceAll('\r\n', '\n'));
  }
  return `${must('git', ['rev-parse', '--short', 'HEAD'], ROOT).trim()}+${hash.digest('hex').slice(0, 6)}`;
}

export const score = (points) => ({ got: Object.values(points).filter(Boolean).length, all: Object.keys(points).length });

/** So với lần chấm gần nhất của cùng bài, cùng model. */
export function compare(now, past) {
  const before = past.findLast((item) => item.case === now.case && item.model === now.model);
  if (!before) return 'chưa có lần trước để so';
  const broke = Object.keys(now.points).filter((key) => before.points[key] && !now.points[key]);
  const fixed = Object.keys(now.points).filter((key) => before.points[key] === false && now.points[key]);
  if (!broke.length && !fixed.length) return `như lần trước (${before.version})`;
  return [broke.length && `TỆ ĐI so với ${before.version}: ${broke.join('; ')}`, fixed.length && `tốt lên so với ${before.version}: ${fixed.join('; ')}`].filter(Boolean).join('. ');
}

async function main(args) {
  const option = (flag, fallback) => { const i = args.indexOf(flag); return i < 0 ? fallback : args.splice(i, 2)[1]; };
  const toggle = (flag) => { const i = args.indexOf(flag); return i >= 0 && Boolean(args.splice(i, 1)); };
  const ref = option('--ban');
  const model = option('--model', 'sonnet');
  const times = Number(option('--lan', 1));
  const keep = toggle('--giu');
  if (toggle('--danh-sach')) { for (const [name, { about }] of Object.entries(CASES)) console.log(`${name}: ${about}`); return true; }
  const unknown = args.filter((name) => !CASES[name]);
  if (unknown.length || !(times >= 1)) throw new Error(`Không hiểu: ${unknown.join(', ') || '--lan'}. Các bài: ${Object.keys(CASES).join(', ')}`);

  const past = existsSync(HISTORY) ? readFileSync(HISTORY, 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line)) : [];
  const version = versionOf(ref);
  const all = [];
  console.log(`Bộ skill ${version}, model ${model}.`);
  for (const name of args.length ? args : Object.keys(CASES)) {
    for (let i = 0; i < times; i++) {
      const record = { at: new Date().toISOString(), version, model, case: name, ...await runCase(name, { ref, model, keep }) };
      const { got, all: total } = score(record.points);
      console.log(`\n${name}: ${got}/${total}, ${record.minutes} phút, ${record.usd} USD${record.stopped ? `, DỪNG GIỮA CHỪNG (${record.stopped})` : ''}`);
      for (const [point, ok] of Object.entries(record.points)) if (!ok) console.log(`  HỎNG: ${point}`);
      console.log(`  ${compare(record, past)}`);
      appendFileSync(HISTORY, `${JSON.stringify(record)}\n`);
      all.push(record);
    }
  }
  const sum = all.map(({ points }) => score(points)).reduce((a, b) => ({ got: a.got + b.got, all: a.all + b.all }));
  console.log(`\nTổng: ${sum.got}/${sum.all} điều đạt, ${all.reduce((total, { usd }) => total + usd, 0).toFixed(2)} USD tính theo giá API.`);
  return sum.got === sum.all;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then((ok) => { process.exitCode = ok ? 0 : 1; }, (error) => { console.error(error.message); process.exitCode = 2; });
}
