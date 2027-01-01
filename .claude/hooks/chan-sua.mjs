/**
 * Chặn Claude sửa hai nơi không được sửa từ xưởng này:
 *   - Ong-Do-Xin-Chu: bản ông đồ riêng đang phát thật;
 *   - output/<mã-live>/khung: phải sửa ở template/du-an/khung rồi chạy cap-nhat-khung.mjs.
 * Claude Code gọi file này trước mỗi lần ghi file hoặc chạy lệnh. Đọc và chép từ hai nơi đó ra vẫn được.
 * Với lệnh, đây là lưới đỡ cho lỗi lỡ tay: nó nhận các lệnh ghi thường gặp, không nhận được mọi cách viết.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PLACES = [
  { at: /(^|\/)ong-do-xin-chu(\/|$)/i, why: 'Ong-Do-Xin-Chu là bản ông đồ riêng của người dùng, không sửa từ xưởng này. Live ông đồ của xưởng nằm ở output/ong-do.' },
  { at: /(^|\/)output\/[^/]+\/khung(\/|$)/i, why: 'Không sửa thẳng khung/ trong output. Sửa ở template/du-an/khung, chạy bun test ở template/du-an, rồi chạy bun template/cong-cu/cap-nhat-khung.mjs <mã-live>.' }
];

const WRITE = new Set(('rm rmdir mv touch mkdir tee truncate patch unlink ln del erase rd ren move md ri ni sc ac clc mi rni '
  + 'remove-item set-content add-content out-file new-item move-item rename-item clear-content tee-object').split(' '));
const COPY = new Set(['cp', 'copy', 'xcopy', 'robocopy', 'rsync', 'install', 'copy-item', 'cpi']);
const GIT_WRITE = /^(add|am|apply|checkout|cherry-pick|clean|commit|merge|mv|pull|push|rebase|reset|restore|revert|rm|stash|switch)$/;
const CODE_WRITE = /writeFile|appendFile|createWriteStream|Bun\.write|unlink|rmSync|rename|copyFile|cpSync|mkdir|rmtree|write_text|write_bytes|open\([^)]*,\s*['"][wax]/i;

const slash = (text) => text.replaceAll('\\', '/');
/** Đổi /d/ai thành d:/ai để Git Bash và PowerShell ra cùng một đường dẫn. */
const full = (cwd, file) => slash(path.win32.resolve(slash(cwd), slash(file).replace(/^\/([a-z])(?=\/|$)/i, '$1:')));
const placeOf = (file) => PLACES.find(({ at }) => at.test(file));

/** Tách lệnh thành từng đoạn, mỗi đoạn là danh sách từ. Giữ nguyên chữ trong dấu nháy; dấu > đứng riêng. */
function segments(command) {
  const result = [[]];
  const pattern = /"((?:[^"\\]|\\.)*)"|'([^']*)'|(&&|\|\||[;|\n])|(\d?>>?(?:&\d)?|&>>?)|((?:[^\s"'();|&>]|\\ )+)|./g;
  let joined = false;
  for (const match of command.matchAll(pattern)) {
    const [whole, double, single, split, redirect, word] = match;
    const words = result.at(-1);
    if (split) { result.push([]); joined = false; continue; }
    if (redirect) { words.push({ redirect: !redirect.includes('&1') && !redirect.includes('&2') }); joined = false; continue; }
    const text = double ?? single ?? word;
    if (text === undefined) { joined = false; continue; }
    if (joined && typeof words.at(-1) === 'string') words[words.length - 1] += text;
    else words.push(text);
    joined = whole.length > 0;
  }
  return result.filter((words) => words.length);
}

/** Lệnh này ghi vào nơi bị chặn nào, không có thì undefined. */
export function checkCommand(command, cwd) {
  let here = cwd;
  for (const words of segments(command)) {
    const at = (word) => placeOf(full(here, word));
    for (const [i, word] of words.entries()) {
      if (word.redirect && typeof words[i + 1] === 'string' && at(words[i + 1])) return at(words[i + 1]);
    }
    const args = words.filter((word) => typeof word === 'string');
    while (/^(\w+=.*|sudo|env|command|time|&)$/.test(args[0] ?? '')) args.shift();
    const name = (args.shift() ?? '').split(/[\\/]/).pop().replace(/\.exe$/i, '').toLowerCase();
    const files = args.filter((word) => !word.startsWith('-') && !/^\/[a-z]+$/i.test(word));
    const touched = files.map(at).find(Boolean);

    if (/^(cd|pushd|set-location|sl|chdir)$/.test(name)) { if (files[0]) here = full(here, files[0]); continue; }
    if (name === 'git') {
      const dir = args.indexOf('-C') >= 0 ? full(here, args[args.indexOf('-C') + 1] ?? '.') : here;
      const verb = args.find((word, i) => !word.startsWith('-') && !['-C', '-c'].includes(args[i - 1]));
      if (GIT_WRITE.test(verb ?? '') && (placeOf(dir) || touched)) return placeOf(dir) ?? touched;
    } else if (COPY.has(name)) {
      const flag = args.findIndex((word) => /^(-dest\w*|-t)$/i.test(word));
      const target = flag >= 0 ? args[flag + 1] : name === 'robocopy' ? files[1] : files.at(-1);
      if (target && at(target)) return at(target);
    } else if (WRITE.has(name) || (/^(sed|perl)$/.test(name) && args.some((word) => /^-\w*i/.test(word) || word.startsWith('--in-place')))) {
      if (touched) return touched;
    } else if (/^(bun|npm|pnpm|yarn)$/.test(name) && /^(install|i|add|remove|update)$/.test(args[0] ?? '') && placeOf(slash(here))) return placeOf(slash(here));
    else if (/^(node|bun|python3?|py|deno)$/.test(name)) {
      const code = args[args.findIndex((word) => /^-(e|c|p|-eval)$/.test(word)) + 1];
      if (args.some((word) => /^-(e|c|p|-eval)$/.test(word)) && CODE_WRITE.test(code ?? '')) {
        const inside = [...code.matchAll(/['"`]([^'"`]+)['"`]/g)].map(([, text]) => at(text)).find(Boolean);
        if (inside) return inside;
      }
    }
  }
}

export function check({ tool_input: input = {}, cwd = process.cwd() }) {
  const file = input.file_path ?? input.notebook_path;
  return file ? placeOf(full(cwd, file)) : checkCommand(input.command ?? '', cwd);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const blocked = check(await Bun.stdin.json());
  if (blocked) {
    console.log(JSON.stringify({ hookSpecificOutput: {
      hookEventName: 'PreToolUse', permissionDecision: 'deny',
      permissionDecisionReason: `${blocked.why} Đừng tìm đường vòng. Người dùng thật sự muốn sửa ở đó thì nói họ mở Claude Code ở đúng thư mục đó.`
    } }));
  }
}
