import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SKIP = new Set(['node_modules', 'data', '.venv', '__pycache__']);
const RECORD = '.ban-goc.json'; // mã băm của khung lúc chép, để biết live có tự sửa khung không

export const TEMPLATE = fileURLToPath(new URL('../du-an', import.meta.url));
export const OUTPUT = fileURLToPath(new URL('../../output', import.meta.url));

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
const writeJson = (file, value) => writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
// Git trên Windows có thể đổi LF thành CRLF, đó không phải là sửa khung.
const hashOf = (file) => createHash('sha256').update(readFileSync(file).toString('latin1').replaceAll('\r\n', '\n')).digest('hex').slice(0, 16);

function hashesOf(dir) {
  const files = readdirSync(dir, { recursive: true }).map(String)
    .filter((file) => file !== RECORD && !file.split(/[\\/]/).some((part) => SKIP.has(part)) && statSync(path.join(dir, file)).isFile());
  return Object.fromEntries(files.map((file) => [file.replaceAll('\\', '/'), hashOf(path.join(dir, file))]).sort());
}

/** Chép cả dự án mẫu, trừ thư viện và dữ liệu live. */
export function copyProject(target) {
  cpSync(TEMPLATE, target, { recursive: true, filter: (source) => !SKIP.has(path.basename(source)) });
  writeJson(path.join(target, 'khung', RECORD), hashesOf(path.join(target, 'khung')));
}

/**
 * Đưa khung mới nhất vào một live. Không đụng chu-de/, docs/, data/, .env.
 * @returns {{changed:string[], edited:string[]}} edited khác rỗng và không force thì chưa ghi gì
 */
export function updateFramework(project, { force = false } = {}) {
  const from = path.join(TEMPLATE, 'khung');
  const to = path.join(project, 'khung');
  const next = hashesOf(from);
  const now = existsSync(to) ? hashesOf(to) : {};
  const recordFile = path.join(to, RECORD);
  const before = existsSync(recordFile) ? readJson(recordFile) : {};

  // File live tự sửa: khác bản lúc chép, mà cũng không giống bản mới.
  const edited = Object.keys(now).filter((file) => now[file] !== before[file] && now[file] !== next[file]);
  if (edited.length && !force) return { changed: [], edited };

  const changed = Object.keys(next).filter((file) => next[file] !== now[file]);
  for (const file of changed) {
    mkdirSync(path.dirname(path.join(to, file)), { recursive: true });
    cpSync(path.join(from, file), path.join(to, file));
  }
  for (const file of Object.keys(now)) {
    if (next[file] || !before[file]) continue; // file live tự thêm thì để yên
    rmSync(path.join(to, file));
    changed.push(file);
  }
  mkdirSync(to, { recursive: true });
  writeJson(recordFile, next);

  const pkgFile = path.join(project, 'package.json');
  const pkg = readJson(pkgFile);
  const { dependencies } = readJson(path.join(TEMPLATE, 'package.json'));
  if (Object.entries(dependencies).some(([name, version]) => pkg.dependencies?.[name] !== version)) {
    writeJson(pkgFile, { ...pkg, dependencies: { ...pkg.dependencies, ...dependencies } });
    changed.push('package.json');
  }
  return { changed, edited };
}

export function setName(project, name, description) {
  const pkgFile = path.join(project, 'package.json');
  writeJson(pkgFile, { ...readJson(pkgFile), name, description });
  const lockFile = path.join(project, 'bun.lock');
  writeFileSync(lockFile, readFileSync(lockFile, 'utf8').replace(/"name": "[^"]*"/, `"name": "${name}"`));
}
