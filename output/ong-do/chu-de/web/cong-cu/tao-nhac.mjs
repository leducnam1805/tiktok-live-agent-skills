/**
 * Tự tạo nhạc nền: tiếng gảy dây (Karplus-Strong) trên thang ngũ cung, giai điệu soạn cho riêng live này.
 * Chạy ở thư mục của live: bun chu-de/web/cong-cu/tao-nhac.mjs  ->  chu-de/web/assets/nhac.wav
 */
import { writeFileSync } from 'node:fs';

const RATE = 22050;
const BEAT = 0.75; // giây
const BEATS = 64;  // 48 giây rồi lặp
const total = Math.round(RATE * BEAT * BEATS);
const mix = new Float32Array(total);
const SCALE = [0, 2, 4, 7, 9]; // rê, mi, fa thăng, la, si
const hz = (degree) => 146.83 * 2 ** (Math.floor(degree / 5) + SCALE[((degree % 5) + 5) % 5] / 12);

let seed = 20261229; // cố định để lần nào chạy cũng ra đúng một bản
const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };

/** Đuôi tiếng vòng về đầu bản, nên chỗ nối không bị hụt. */
function pluck(beat, degree, volume, seconds = 3.2) {
  const period = RATE / hz(degree);
  const size = Math.floor(period - 0.5);
  const frac = period - 0.5 - size;
  const string = Float32Array.from({ length: size + 1 }, () => random() * 2 - 1);
  for (let pass = 0; pass < 3; pass++) for (let i = 1; i <= size; i++) string[i] = (string[i] + string[i - 1]) / 2; // gảy bằng ngón, tiếng mềm
  const mean = string.reduce((sum, value) => sum + value, 0) / string.length;
  for (let i = 0; i <= size; i++) string[i] -= mean;
  const line = new Float32Array(Math.round(RATE * seconds));
  const start = Math.round(beat * BEAT * RATE);
  for (let i = 0; i < line.length; i++) {
    const at = (back) => (i - back >= 0 ? line[i - back] : 0);
    const now = (1 - frac) * at(size) + frac * at(size + 1);
    const before = (1 - frac) * at(size + 1) + frac * at(size + 2);
    line[i] = (i <= size ? string[i] : 0) + 0.997 * 0.5 * (now + before);
    const fade = Math.min(1, i / 60) * Math.min(1, (line.length - i) / (RATE * 0.8));
    mix[(start + i) % total] += line[i] * volume * fade;
  }
}

// [phách, bậc trong thang]. Bốn câu, mỗi câu 16 phách, câu cuối về lại nốt đầu.
const MELODY = [
  [0, 7], [2, 8], [3, 9], [4, 10], [7, 9], [8, 8], [10, 7], [12, 5],
  [16, 7], [17, 8], [18, 10], [20, 12], [23, 11], [24, 10], [26, 9], [28, 8],
  [32, 12], [34, 11], [35, 10], [36, 9], [39, 10], [40, 8], [42, 7], [44, 6],
  [48, 5], [50, 7], [51, 8], [52, 9], [54, 8], [56, 7], [58, 6], [60, 5]
];
for (const [beat, degree] of MELODY) pluck(beat, degree, 0.5);
for (const [beat, degree] of MELODY.filter((_, i) => i % 4 === 3)) pluck(beat + 0.12, degree - 5, 0.22); // vuốt nhẹ quãng tám
[0, 3, 0, 1, 0, 3, 1, 0].forEach((degree, bar) => {
  pluck(bar * 8, degree, 0.36, 5);
  pluck(bar * 8 + 4, degree + 3, 0.2, 4);
});

let peak = 0;
for (const value of mix) peak = Math.max(peak, Math.abs(value));
const pcm = Buffer.alloc(44 + total * 2);
pcm.write('RIFF', 0); pcm.writeUInt32LE(36 + total * 2, 4); pcm.write('WAVEfmt ', 8);
pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22);
pcm.writeUInt32LE(RATE, 24); pcm.writeUInt32LE(RATE * 2, 28); pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34);
pcm.write('data', 36); pcm.writeUInt32LE(total * 2, 40);
for (let i = 0; i < total; i++) pcm.writeInt16LE(Math.round((mix[i] / peak) * 0.3 * 32767), 44 + i * 2);
const file = new URL('../assets/nhac.wav', import.meta.url);
writeFileSync(file, pcm);
console.log(`nhac.wav: ${(total / RATE).toFixed(1)} giây, ${(pcm.length / 1e6).toFixed(2)} MB`);
