/**
 * Đối chiếu hồ sơ của một live bằng máy, để không phải tin lời AI kể. Chạy ở đâu cũng được:
 *   bun template/cong-cu/kiem-chung.mjs <mã-live>            # bảng nguồn, hỏi đáp, spec, kịch bản, trạng thái có khớp nhau không
 *   bun template/cong-cu/kiem-chung.mjs <mã-live> --mo-link  # mở lại từng link, tìm đúng câu đã trích
 *   bun template/cong-cu/kiem-chung.mjs <mã-live> --chay     # chạy bun test, lưu nguyên kết quả vào docs/ của live
 * Có lỗi thì thoát với mã 1. Câu trích có trên trang chưa chắc là ý đúng; việc đó người soát phải tự đọc.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const FACT = ['Chưa xác minh', 'Đã xác minh', 'Suy ra', 'Sai'];
const OPEN = ['Chưa hỏi', 'Chờ trả lời', 'Cần hỏi lại'];
const STATUS = [...OPEN, 'Đã chốt', 'Không cần nữa'];
const WHO = ['Chủ kênh', 'Claude đề xuất'];

const plain = (cell) => cell.replace(/[`*]/g, '').trim();

/** Các dòng của những bảng Markdown có đủ cột đã nêu, mỗi dòng là { tên cột: ô }. */
export function readTable(text, columns) {
  const rows = [];
  let head = null;
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim().startsWith('|')) { head = null; continue; }
    const cells = line.trim().replace(/^\||(?<!\\)\|$/g, '').split(/(?<!\\)\|/).map((cell) => cell.replaceAll('\\|', '|').trim());
    if (!head) head = cells.map(plain);
    else if (columns.every((name) => head.includes(name)) && !cells.every((cell) => /^:?-*:?$/.test(cell))) {
      rows.push(Object.fromEntries(head.map((name, i) => [name, cells[i] ?? ''])));
    }
  }
  return rows;
}

const linkOf = (cell) => cell.match(/https?:\/\/[^\s)>\]]+/)?.[0] ?? '';

export function checkResearch(text) {
  const errors = [];
  const facts = new Map();
  for (const row of readTable(text, ['Mã', 'Ý', 'Nguồn', 'Trích nguyên văn', 'Trạng thái'])) {
    const id = plain(row['Mã']);
    const fact = { id, claim: row['Ý'], url: linkOf(row['Nguồn']), quote: row['Trích nguyên văn'].replace(/^["“”'\s]+|["“”'\s]+$/g, ''), status: plain(row['Trạng thái']) };
    if (!/^N\d+$/.test(id)) errors.push(`Bảng nguồn: mã "${id}" phải có dạng N1, N2`);
    if (facts.has(id)) errors.push(`${id}: trùng mã`);
    if (!FACT.includes(fact.status)) errors.push(`${id}: trạng thái "${fact.status}" không có trong ${FACT.join(', ')}`);
    if (fact.status === 'Đã xác minh' && !fact.url) errors.push(`${id}: ghi Đã xác minh mà không có link`);
    if (fact.status === 'Đã xác minh' && fact.quote.length < 15) errors.push(`${id}: ghi Đã xác minh mà không có câu trích đủ dài`);
    facts.set(id, fact);
  }
  if (!facts.size) errors.push('RESEARCH.md: không thấy bảng nguồn (Mã, Ý, Nguồn, Trích nguyên văn, Trạng thái)');
  return { errors, facts };
}

export function checkQuestions(text) {
  const errors = [];
  const questions = new Map();
  for (const row of readTable(text, ['#', 'Trả lời', 'Ai chọn', 'Trạng thái'])) {
    const id = plain(row['#']).replace(/^#/, '');
    const status = plain(row['Trạng thái']);
    if (!STATUS.includes(status)) errors.push(`Câu #${id}: trạng thái "${status}" không có trong ${STATUS.join(', ')}`);
    if (status === 'Đã chốt' && !plain(row['Trả lời'])) errors.push(`Câu #${id}: Đã chốt mà cột trả lời trống`);
    if (status === 'Đã chốt' && !WHO.includes(plain(row['Ai chọn']))) errors.push(`Câu #${id}: chưa ghi ai chọn (${WHO.join(' hoặc ')})`);
    if (questions.has(id)) errors.push(`Câu #${id}: trùng số`);
    questions.set(id, { status, who: plain(row['Ai chọn']) });
  }
  if (!questions.size) errors.push('HOI-DAP.md: không thấy bảng câu hỏi (#, Trả lời, Ai chọn, Trạng thái)');
  return { errors, questions, open: [...questions].filter(([, { status }]) => OPEN.includes(status)).map(([id]) => id) };
}

/** Spec và kịch bản chỉ được dựa vào ý đã xác minh; ý khác chỉ được nằm trong mục Chưa chắc hoặc Gợi ý. */
export function checkReferences(name, text, { facts, questions }) {
  const errors = [];
  let unsure = false;
  const used = new Set();
  for (const line of text.split(/\r?\n/)) {
    if (/^#{1,6} /.test(line)) unsure = /Chưa chắc|Gợi ý/i.test(line);
    for (const [, id] of line.matchAll(/\[(N\d+)\]/g)) {
      const status = facts.get(id)?.status;
      if (!status) errors.push(`${name}: dẫn ${id} mà bảng nguồn không có`);
      else if (!unsure && status !== 'Đã xác minh') errors.push(`${name}: dùng ${id} như điều chắc chắn, nhưng nó đang "${status}"`);
      used.add(id);
    }
    if (questions) for (const [, id] of line.matchAll(/(?<![\w&/])#(\d+)\b/g)) {
      if (!questions.has(id)) errors.push(`${name}: dẫn câu #${id} mà bảng hỏi đáp không có`);
      else if (!unsure && questions.get(id).status !== 'Đã chốt') errors.push(`${name}: dùng câu #${id} khi chưa chốt`);
    }
  }
  if (questions) for (const row of readTable(text, ['Mục', 'Ai chọn', 'Từ câu'])) {
    const who = plain(row['Ai chọn']);
    const ids = [...row['Từ câu'].matchAll(/#?(\d+)\b/g)].map(([, id]) => id).filter((id) => questions.has(id));
    if (!/\d|research/i.test(row['Từ câu'])) errors.push(`${name}: mục "${plain(row['Mục'])}" không ghi lấy từ câu nào`);
    if (who === 'Chủ kênh' && ids.length && !ids.some((id) => questions.get(id).who === 'Chủ kênh')) {
      errors.push(`${name}: mục "${plain(row['Mục'])}" ghi Chủ kênh chọn, nhưng bảng hỏi đáp ghi Claude đề xuất`);
    }
  }
  return { errors: [...new Set(errors)], used };
}

const STEPS = ['Chưa làm', 'Đang làm', 'Chờ người dùng', 'Xong', 'Lỗi'];
/**
 * Bước ghi Xong thì phải có kết quả thật trên đĩa. Dùng để biết làm tiếp từ đâu khi không còn nhớ.
 * @param {Record<number, string>} missing bước -> điều còn thiếu; bước nào đủ thì không có mặt
 */
export function checkStatus(text, missing = {}) {
  const errors = [];
  const steps = readTable(text, ['#', 'Bước', 'Trạng thái'])
    .map((row) => ({ id: Number(plain(row['#'])), name: plain(row['Bước']), status: plain(row['Trạng thái']) }));
  if (!steps.length) return { errors: ['TRANG-THAI.md: không thấy bảng (#, Bước, Trạng thái)'], next: null };
  const redo = (step) => step.status === 'Xong' && missing[step.id];
  for (const step of steps) {
    if (!STEPS.includes(step.status)) errors.push(`TRANG-THAI.md: bước ${step.id} ghi "${step.status}", không có trong ${STEPS.join(', ')}`);
    if (redo(step)) errors.push(`TRANG-THAI.md: bước ${step.id} (${step.name}) ghi Xong nhưng ${missing[step.id]}`);
  }
  const next = steps.find((step) => step.status !== 'Xong' || redo(step)) ?? null;
  for (const step of next ? steps.slice(steps.indexOf(next) + 1) : []) {
    if (step.status === 'Xong') errors.push(`TRANG-THAI.md: bước ${step.id} ghi Xong khi bước ${next.id} chưa xong`);
  }
  return { errors, next };
}

const ACCENT = { grave: '\u0300', acute: '\u0301', circ: '\u0302', tilde: '\u0303', uml: '\u0308' };
/** Chỉ giữ chữ và số, để thẻ HTML, dấu câu và khoảng trắng không làm lệch khi so. */
export const lettersOf = (html) => html
  .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]*>/g, ' ')
  .replace(/&#x([\da-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
  .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
  .replace(/&([a-z])(grave|acute|circ|tilde|uml);/gi, (_, letter, mark) => letter + ACCENT[mark.toLowerCase()])
  .replace(/&[a-z]+;/gi, ' ')
  .normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

export const quoteIsIn = (quote, html) => {
  const page = lettersOf(html);
  const parts = quote.split(/\.{3}|…/).map(lettersOf).filter(Boolean);
  return parts.length > 0 && parts.every((part) => page.includes(part));
};

/** Tên file kịch bản của live, không phân biệt chữ hoa chữ thường. Không có thì undefined. */
export const findScript = (names, id) => names.find((name) => name.toLowerCase() === `kich-ban-${id}.md`);

async function openLink({ url, quote }) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!res.ok) return `KHÔNG MỞ ĐƯỢC (HTTP ${res.status})`;
    if (!/html|text|json|xml/.test(res.headers.get('content-type') ?? '')) return 'KHÔNG ĐỌC ĐƯỢC (không phải trang chữ, ví dụ PDF)';
    return quoteIsIn(quote, await res.text()) ? 'CÓ CÂU TRÍCH' : 'KHÔNG THẤY CÂU TRÍCH';
  } catch (error) {
    return `KHÔNG MỞ ĐƯỢC (${error.name})`;
  }
}

function runTests(id) {
  const project = path.join(ROOT, 'output', id);
  if (!existsSync(path.join(project, 'package.json'))) throw new Error(`Chưa có output/${id}`);
  const { status, stdout, stderr, error } = spawnSync('bun', ['test', '--timeout', '30000'], { cwd: project, encoding: 'utf8', timeout: 600000 });
  if (error) throw error;
  const log = `${stdout}${stderr}`.replace(/\x1b\[[\d;]*m/g, '');
  const pass = log.match(/(\d+) pass/)?.[1] ?? 0;
  const fail = log.match(/(\d+) fail/)?.[1] ?? 0;
  const file = path.join(project, 'docs', 'KET-QUA-KIEM-TRA.txt');
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, `Lệnh: bun test --timeout 30000\nLúc: ${new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })} (giờ Việt Nam)\nMã thoát: ${status}\nĐạt: ${pass}, hỏng: ${fail}\n\n${log}`);
  console.log(`bun test: ${pass} đạt, ${fail} hỏng, mã thoát ${status}. Nguyên văn: output/${id}/docs/KET-QUA-KIEM-TRA.txt`);
  return status === 0;
}

async function main([id, ...flags]) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id ?? '')) throw new Error('Cách dùng: kiem-chung.mjs <mã-live> [--mo-link] [--chay]');
  if (flags.includes('--chay')) return runTests(id);

  const dir = path.join(ROOT, 'input', 'y-tuong', id);
  const read = (file) => (existsSync(file) ? readFileSync(file, 'utf8') : null);
  const research = read(path.join(dir, 'RESEARCH.md'));
  if (research === null) throw new Error(`Chưa có input/y-tuong/${id}/RESEARCH.md`);

  const { errors, facts } = checkResearch(research);
  const count = (status) => [...facts.values()].filter((fact) => fact.status === status).length;
  console.log(`Bảng nguồn: ${facts.size} ý. ${FACT.map((status) => `${status} ${count(status)}`).join(', ')}.`);

  if (flags.includes('--mo-link')) {
    for (const fact of facts.values()) {
      if (!fact.url) continue;
      const result = await openLink(fact);
      console.log(`  ${fact.id} | ${result} | ${fact.url}`);
      if (result === 'KHÔNG THẤY CÂU TRÍCH' && fact.status === 'Đã xác minh') errors.push(`${fact.id}: ghi Đã xác minh nhưng máy không thấy câu trích trên trang. Mở trang đọc lại`);
    }
  }

  const qa = read(path.join(dir, 'HOI-DAP.md'));
  const asked = qa === null ? null : checkQuestions(qa);
  if (asked) {
    errors.push(...asked.errors);
    console.log(`Hỏi đáp: ${asked.questions.size} câu, còn mở ${asked.open.length}${asked.open.length ? ` (#${asked.open.join(', #')})` : ''}.`);
  } else console.log('Hỏi đáp: chưa có.');

  const spec = read(path.join(dir, 'INPUT-SPEC.md'));
  if (spec !== null) {
    if (asked?.open.length) errors.push('INPUT-SPEC.md: đã viết khi bảng hỏi đáp còn câu mở');
    errors.push(...checkReferences('INPUT-SPEC.md', spec, { facts, questions: asked?.questions }).errors);
  } else console.log('Input spec: chưa có.');

  const scripts = path.join(ROOT, 'input', 'kich-ban');
  const script = existsSync(scripts) && findScript(readdirSync(scripts), id);
  if (script) {
    const checked = checkReferences(script, read(path.join(scripts, script)), { facts });
    errors.push(...checked.errors);
    console.log(`Kịch bản: đã soát ${script}, dẫn ${checked.used.size} ý của bảng nguồn.`);
  } else console.log(`Kịch bản: chưa có KICH-BAN-${id.toUpperCase()}.md.`);

  const status = read(path.join(dir, 'TRANG-THAI.md'));
  if (status !== null) {
    const output = path.join(ROOT, 'output', id);
    const tests = read(path.join(output, 'docs', 'KET-QUA-KIEM-TRA.txt'));
    const missing = {};
    if (!count('Đã xác minh')) missing[1] = 'bảng nguồn chưa có ý nào Đã xác minh';
    if (!asked) missing[2] = 'chưa có HOI-DAP.md';
    else if (asked.open.length) missing[2] = `còn ${asked.open.length} câu mở`;
    if (spec === null) missing[4] = 'chưa có INPUT-SPEC.md';
    if (!script) missing[5] = 'chưa có kịch bản';
    if (!existsSync(path.join(output, 'chu-de', 'chu-de.cjs'))) missing[8] = `chưa có output/${id}`;
    else if (tests !== null && !/^Mã thoát: 0\s*$/m.test(tests)) missing[8] = 'lần chạy phép thử gần nhất có lỗi, xem docs/KET-QUA-KIEM-TRA.txt';
    if (!existsSync(path.join(output, 'docs', 'BAO-CAO.md'))) missing[10] = 'chưa có docs/BAO-CAO.md';
    const checked = checkStatus(status, missing);
    errors.push(...checked.errors);
    console.log(checked.next ? `Tiếp theo: bước ${checked.next.id}, ${checked.next.name} (${checked.next.status}).` : 'Tiếp theo: mọi bước đã xong.');
    // File kết quả không đưa lên git, nên máy mới tải về thì chưa có; đó không phải là lỗi.
    if (!missing[8] && tests === null) console.log('Nhắc: chưa có kết quả phép thử trên máy này. Chạy lại với --chay.');
  } else console.log('Trạng thái: chưa có TRANG-THAI.md.');

  console.log(errors.length ? `\n${errors.length} lỗi:\n- ${errors.join('\n- ')}` : '\nKhông thấy chỗ nào lệch.');
  return !errors.length;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then((ok) => { process.exitCode = ok ? 0 : 1; }, (error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
