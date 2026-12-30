'use strict';

const fs = require('fs');
const path = require('path');

/**
 * Giọng đã tạo được giữ lại để lần sau khỏi phải tạo nữa, nên thư mục phình ra sau mỗi buổi live.
 * Vượt mức thì xóa những câu lâu không dùng nhất (tts_worker.py đổi giờ file mỗi khi dùng lại). Chỉ đụng tới file .wav.
 * @returns {number} số file đã xóa
 */
function trimCache(dir, maxBytes) {
  try {
    const files = fs.readdirSync(dir).filter((name) => name.endsWith('.wav')).map((name) => {
      const file = path.join(dir, name);
      const { size, mtimeMs } = fs.statSync(file);
      return { file, size, mtimeMs };
    }).sort((a, b) => a.mtimeMs - b.mtimeMs);
    let total = files.reduce((sum, { size }) => sum + size, 0);
    let removed = 0;
    for (const { file, size } of files) {
      if (total <= maxBytes) break;
      fs.rmSync(file);
      total -= size;
      removed += 1;
    }
    if (removed) console.log(`[Giọng đọc] Đã xóa ${removed} câu lâu không dùng trong ${dir}`);
    return removed;
  } catch (err) {
    console.warn('[Giọng đọc] Chưa dọn được giọng cũ:', err.message);
    return 0;
  }
}

module.exports = { trimCache };
