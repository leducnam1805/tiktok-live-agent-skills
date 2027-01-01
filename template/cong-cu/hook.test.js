import { expect, test } from 'bun:test';
import { check, checkCommand } from '../cai-vao-claude/hooks/chan-sua.mjs';
import { changedLives, decide } from '../cai-vao-claude/hooks/kiem-truoc-khi-xong.mjs';

const ROOT = 'D:\\tiktok\\xuong';
const blocked = (command, cwd = ROOT) => Boolean(checkCommand(command, cwd));

test('ghi file vào nơi cấm thì chặn, chỗ khác thì cho', () => {
  const file = (file_path) => Boolean(check({ tool_input: { file_path }, cwd: ROOT }));
  for (const bad of ['D:\\tiktok\\Ong-Do-Xin-Chu\\server.js', '../ong-do-xin-chu/a.js', '/d/tiktok/Ong-Do-Xin-Chu/a.js', `${ROOT}\\output\\ong-do\\khung\\server.cjs`]) expect([bad, file(bad)]).toEqual([bad, true]);
  for (const good of [`${ROOT}\\output\\ong-do\\chu-de\\chu-de.cjs`, `${ROOT}\\template\\du-an\\khung\\server.cjs`, `${ROOT}\\input\\kich-ban\\KICH-BAN-ONG-DO.md`]) expect([good, file(good)]).toEqual([good, false]);
});

test('lệnh ghi vào nơi cấm thì chặn', () => {
  for (const command of [
    'rm -rf ../Ong-Do-Xin-Chu/data', 'echo a > ../Ong-Do-Xin-Chu/a.txt', 'echo a >> "D:/tiktok/Ong-Do-Xin-Chu/a b.txt"',
    "sed -i 's/a/b/' /d/tiktok/Ong-Do-Xin-Chu/server.js", 'cp a.js ../Ong-Do-Xin-Chu/', 'cd ../Ong-Do-Xin-Chu && git commit -am x',
    'cd /d/tiktok/Ong-Do-Xin-Chu; rm a.js', 'git -C ../Ong-Do-Xin-Chu checkout .', 'cat a | tee output/ong-do/khung/server.cjs',
    'Set-Content -Path ..\\Ong-Do-Xin-Chu\\a.js -Value x', 'Copy-Item a.js -Destination D:\\tiktok\\Ong-Do-Xin-Chu\\a.js',
    `node -e "require('fs').writeFileSync('../Ong-Do-Xin-Chu/a.js', '')"`, 'robocopy template\\x ..\\Ong-Do-Xin-Chu /E', 'cd ../Ong-Do-Xin-Chu && echo x > a.js'
  ]) expect([command, blocked(command)]).toEqual([command, true]);
});

test('lệnh đọc, và lệnh ở chỗ được sửa, thì không chặn nhầm', () => {
  for (const command of [
    'cat ../Ong-Do-Xin-Chu/README.md', 'grep -rn "rm " ../Ong-Do-Xin-Chu 2>/dev/null', 'cp ../Ong-Do-Xin-Chu/data/a.sqlite D:/tam/a.sqlite',
    'git -C ../Ong-Do-Xin-Chu log --oneline', 'cd ../Ong-Do-Xin-Chu && git status && ls', 'cat ../Ong-Do-Xin-Chu/a.js > D:/tam/a.js', 'ls ../Ong-Do-Xin-Chu 2>&1 | head',
    'cd output/ong-do && bun khung/cong-cu/thu-binh-luan.mjs "chữ An" > data/a.txt', 'bun template/cong-cu/cap-nhat-khung.mjs ong-do', 'rm -rf output/thu/chu-de',
    'git commit -m "Không sửa Ong-Do-Xin-Chu"', 'echo "đừng rm ../Ong-Do-Xin-Chu"', 'cp -r template/du-an/khung D:/tam', 'node khung/cong-cu/chup-live.mjs "a"', 'bun test'
  ]) expect([command, blocked(command)]).toEqual([command, false]);
});

test('biết live nào đang sửa dở', () => {
  const known = ['ong-do', 'bien-so', 'xin-que'];
  const status = ' M output/ong-do/chu-de/a.cjs\0?? input/kich-ban/KICH-BAN-XIN-QUE.md\0 M template/README.md\0 M input/danh-sach/a.csv\0';
  expect(changedLives(status, known)).toEqual(['ong-do', 'xin-que']);
  expect(changedLives('', known)).toEqual([]);
});

test('cùng một lỗi chỉ trả lại một lần, mỗi lượt không quá ba lần', () => {
  let step = decide({}, 'p1', ['lỗi a']);
  expect(step.block).toBe(true);
  expect(decide(step.memory, 'p1', ['lỗi a']).block).toBe(false);
  expect(decide(step.memory, 'p2', ['lỗi a']).block).toBe(false);
  expect(decide(step.memory, 'p1', []).block).toBe(false);
  for (const text of ['lỗi b', 'lỗi c']) { step = decide(step.memory, 'p1', [text]); expect(step.block).toBe(true); }
  expect(decide(step.memory, 'p1', ['lỗi d']).block).toBe(false);
  expect(decide(step.memory, 'p2', ['lỗi d']).block).toBe(true);
});
