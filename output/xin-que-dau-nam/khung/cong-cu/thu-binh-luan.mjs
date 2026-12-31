/**
 * Xem code hiện tại hiểu bình luận thế nào, không cần mở live. Chạy ở thư mục của live:
 *   bun khung/cong-cu/thu-binh-luan.mjs "bình luận 1" "bình luận 2"
 *   bun khung/cong-cu/thu-binh-luan.mjs --file <file .csv của một buổi>   câu nào nay được hiểu khác lúc live
 */
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { original, readCsv } from './csv.mjs';

const require = createRequire(import.meta.url);
const { classify, labelsFor } = require('../lib/comment-files.cjs');
const { loadTheme } = require('../lib/theme.cjs');
const { createUnderstanding } = require('../lib/understand.cjs');

export function createTester() {
  const theme = loadTheme();
  const { status } = labelsFor(theme.nouns, theme.host);
  const { understandComment } = createUnderstanding(theme);
  /** Live hiểu tới đâu, sẽ cho gì (chọn ngẫu nhiên thì mỗi lần một khác), đọc lời tặng nào. */
  return (raw) => {
    const understood = understandComment(raw.trim());
    const { wish, moderation } = understood;
    const result = { status: status[classify(understood, theme.filler)], group: '', item: '', speech: '', note: moderation?.label ?? '' };
    if (!wish) return result;
    const item = theme.pickItem(wish, { tier: 0, given: [] });
    const { speech } = theme.present({ item, wish, name: 'Minh', tier: 0 });
    return {
      ...result, group: wish.kind === 'ask' ? '' : theme.groups[wish.group] ?? '', item: item.name, speech,
      note: understood.shown ? '' : 'Không hiện và không đọc bình luận này'
    };
  };
}

function main(rest) {
  if (!rest.length) throw new Error('Cách dùng: thu-binh-luan.mjs "bình luận" ... hoặc --file <file .csv>');
  const test = createTester();
  if (rest[0] !== '--file') {
    for (const comment of rest) {
      const { status, group, item, speech, note } = test(comment);
      console.log([comment, `  ${[status, group, item, note].filter(Boolean).join(' | ')}`, speech && `  Đọc: ${speech}`].filter(Boolean).join('\n'));
    }
    return;
  }
  if (!rest[1]) throw new Error('Thiếu đường dẫn file .csv sau --file');
  const rows = readCsv(rest[1]).slice(1);
  const changes = new Map();
  for (const [, , , comment, before] of rows) {
    const { status, item } = test(original(comment));
    if (status !== before) changes.set(original(comment), `${before} -> ${status}${item ? ` (${item})` : ''}`);
  }
  console.log(`${rows.length} bình luận, ${changes.size} câu khác nhau nay được hiểu khác lúc live:`);
  for (const [comment, change] of changes) console.log(`${comment}\n  ${change}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main(process.argv.slice(2));
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  }
}
