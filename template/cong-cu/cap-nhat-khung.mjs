/**
 * Đưa khung mới nhất trong template vào các live đã tạo. Không đụng nội dung và dữ liệu của live.
 *   bun template/cong-cu/cap-nhat-khung.mjs bien-so        một live trong output/
 *   bun template/cong-cu/cap-nhat-khung.mjs D:\live\bien-so   live đã chép ra ngoài
 *   bun template/cong-cu/cap-nhat-khung.mjs --tat-ca       mọi live trong output/
 * Live nào tự sửa khung thì dừng lại và báo; thêm --de-len để ghi đè.
 */
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { OUTPUT, updateFramework } from './khung.mjs';

const args = process.argv.slice(2);
const force = args.includes('--de-len');
const names = args.includes('--tat-ca') ? readdirSync(OUTPUT) : args.filter((arg) => !arg.startsWith('--'));
const isProject = (dir) => existsSync(path.join(dir, 'package.json')) && existsSync(path.join(dir, 'chu-de', 'chu-de.cjs'));
const projects = names.map((name) => [path.join(OUTPUT, name), path.resolve(name)].find(isProject) ?? name);

if (!projects.length) {
  console.error('Cách dùng: cap-nhat-khung.mjs <mã-live hoặc đường dẫn> | --tat-ca [--de-len]');
  process.exitCode = 1;
}
for (const project of projects) {
  if (!isProject(project)) {
    if (!args.includes('--tat-ca')) {
      console.error(`${project}: không phải thư mục live`);
      process.exitCode = 1;
    }
    continue;
  }
  const { changed, edited } = updateFramework(project, { force });
  if (edited.length && !force) {
    console.error(`${project}: CHƯA cập nhật, vì live này đã tự sửa khung:\n${edited.map((file) => `  khung/${file}`).join('\n')}`);
    process.exitCode = 1;
  } else {
    console.log(`${project}: ${changed.length ? `đã cập nhật ${changed.length} file. Chạy lại bun install và bun test ở đó.` : 'đang dùng khung mới nhất.'}`);
  }
}
