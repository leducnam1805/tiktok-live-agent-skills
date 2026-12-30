import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

/** Đọc CSV do live ghi: có BOM, ngăn bằng "," hoặc ";" tùy máy. @returns {string[][]} gồm cả dòng tên cột */
export function parseCsv(text) {
  const source = text.replace(/^\uFEFF/, '');
  const separator = /^"[^"]*"(.)/.exec(source)?.[1] === ';' ? ';' : ',';
  const rows = [];
  let row = [];
  let value = '';
  let quoted = false;
  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (quoted) {
      if (char !== '"') value += char;
      else if (source[i + 1] === '"') { value += '"'; i++; }
      else quoted = false;
    } else if (char === '"') quoted = true;
    else if (char === separator) { row.push(value); value = ''; }
    else if (char === '\n') { rows.push([...row, value]); row = []; value = ''; }
    else if (char !== '\r') value += char;
  }
  if (value || row.length) rows.push([...row, value]);
  return rows;
}

export const readCsv = (file) => parseCsv(readFileSync(file, 'utf8'));

/** Bỏ dấu ' mà live thêm trước =, +, -, @ để Excel không coi là công thức. */
export const original = (comment) => comment.replace(/^'(?=[=+\-@])/, '');

/** File bình luận của các buổi, buổi mới nhất trước. */
export function sessionFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true })
    .map(String)
    .filter((file) => /\d{4}-\d\d-\d\d_\d\dh\d\d(_\d+)?\.csv$/.test(file))
    .sort((a, b) => path.basename(b).localeCompare(path.basename(a), 'en', { numeric: true }))
    .map((file) => path.join(dir, file));
}
