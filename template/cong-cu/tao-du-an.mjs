/**
 * Tạo một live mới trong output/ từ dự án mẫu. Chạy ở đâu cũng được:
 *   bun template/cong-cu/tao-du-an.mjs <mã-live> "<Tên live>" [file kịch bản]
 *   bun template/cong-cu/tao-du-an.mjs xin-que "Xin quẻ đầu năm" input/kich-ban/KICH-BAN-XIN-QUE.md
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { OUTPUT, copyProject, setName } from './khung.mjs';

const [id, name, script] = process.argv.slice(2);
const target = path.join(OUTPUT, String(id));
const problem = !id || !name ? 'Cách dùng: tao-du-an.mjs <mã-live> "<Tên live>" [file kịch bản]'
  : !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) ? `Mã "${id}" không hợp lệ: chỉ dùng chữ thường không dấu, số và gạch ngang, ví dụ xin-que`
  : existsSync(target) ? `Đã có ${target}, không ghi đè`
  : script && !existsSync(script) ? `Không thấy file kịch bản ${script}` : '';
if (problem) {
  console.error(problem);
  process.exit(1);
}

copyProject(target);
setName(target, id, `${name}, live TikTok`);
const readme = path.join(target, 'README.md');
writeFileSync(readme, readFileSync(readme, 'utf8').replaceAll('Live mẫu: xin lời chúc', name));
if (script) {
  mkdirSync(path.join(target, 'docs'), { recursive: true });
  copyFileSync(script, path.join(target, 'docs', path.basename(script)));
}
console.log(`Đã tạo ${target}\nNội dung đang là của live mẫu. Thay trong chu-de/, rồi chạy ở thư mục đó:\n  bun install\n  bun start`);
