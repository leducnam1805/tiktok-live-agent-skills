/**
 * Tự tạo nhạc nền của tiệm: tiếng gõ mộc cầm và bè trầm nhẹ, giai điệu soạn riêng cho live này.
 * Chạy ở thư mục của live: bun chu-de/web/cong-cu/tao-nhac.mjs  ->  chu-de/web/assets/nhac.wav
 */
import { mkdirSync, writeFileSync } from 'node:fs';

const TAN_SO = 22050;
const PHACH = 0.5; // giây
const O_NHIP = 24; // 24 ô, mỗi ô 4 phách: 48 giây rồi lặp
const tong = Math.round(TAN_SO * PHACH * O_NHIP * 4);
const ban = new Float32Array(tong);
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

/** Một tiếng gõ: âm gốc cộng hai họa âm tắt nhanh. Đuôi vòng về đầu bản nên chỗ nối liền nhau. */
function go(phach, midi, to, ngan, hoa = [[1, 1, 1], [3.93, 0.28, 0.22], [9.2, 0.08, 0.08]]) {
  const dau = Math.round(phach * PHACH * TAN_SO);
  const dai = Math.round(TAN_SO * ngan * 4);
  for (const [boi, manh, tat] of hoa) {
    const buoc = (2 * Math.PI * hz(midi) * boi) / TAN_SO;
    if (buoc > 2.6) continue;
    for (let i = 0; i < dai; i++) {
      const vao = Math.min(1, i / 70);
      const ra = Math.min(1, (dai - i) / 900);
      ban[(dau + i) % tong] += Math.sin(buoc * i) * to * manh * vao * ra * Math.exp(-i / (TAN_SO * ngan * tat));
    }
  }
}

// Vòng hợp âm: đô, la thứ, fa, sol, mỗi hợp âm một ô.
const HOP_AM = [[48, 64, 67, 72], [45, 64, 69, 72], [41, 65, 69, 72], [43, 62, 67, 71]];
// Ba câu, mỗi câu 8 ô: [phách, nốt].
const CAU = [
  [[0, 76], [1, 79], [2, 76], [3.5, 72], [4, 74], [5, 72], [6, 69], [8, 72], [9, 74], [10, 77], [11.5, 76], [12, 74], [14, 71], [16, 76], [17, 79], [18, 84], [19.5, 83], [20, 81], [22, 76], [24, 77], [25, 76], [26, 74], [27, 72], [28, 74], [30, 67]],
  [[0, 72], [0.5, 74], [1, 76], [3, 79], [4, 81], [5.5, 79], [6, 76], [8, 77], [9, 81], [10, 79], [12, 78], [12.5, 79], [14, 74], [16, 72], [17, 76], [18, 79], [20, 81], [21, 84], [22, 81], [24, 79], [25.5, 77], [26, 74], [28, 71], [29, 74], [30, 79]],
  [[0, 84], [2, 79], [3, 76], [4, 81], [6, 76], [8, 77], [9, 77], [10, 81], [12, 79], [13, 77], [14, 74], [16, 76], [17.5, 74], [18, 72], [20, 69], [21, 72], [22, 76], [24, 74], [25, 72], [26, 69], [28, 71], [30, 67]]
];
CAU.forEach((cau, i) => { for (const [phach, not] of cau) go(i * 32 + phach, not, 0.42, 0.34); });
for (let o = 0; o < O_NHIP; o++) {
  const [tram, ...tren] = HOP_AM[o % 4];
  go(o * 4, tram, 0.5, 0.55, [[1, 1, 1], [2, 0.3, 0.6]]);
  go(o * 4 + 2, tram + 7, 0.3, 0.45, [[1, 1, 1], [2, 0.3, 0.6]]);
  for (const [k, not] of tren.entries()) for (const lech of [1, 3]) go(o * 4 + lech + k * 0.02, not - 12, 0.1, 0.2);
}

const dinh = ban.reduce((max, v) => Math.max(max, Math.abs(v)), 0);
const pcm = Buffer.alloc(44 + tong * 2);
pcm.write('RIFF', 0); pcm.writeUInt32LE(36 + tong * 2, 4); pcm.write('WAVEfmt ', 8);
pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22);
pcm.writeUInt32LE(TAN_SO, 24); pcm.writeUInt32LE(TAN_SO * 2, 28); pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34);
pcm.write('data', 36); pcm.writeUInt32LE(tong * 2, 40);
ban.forEach((v, i) => pcm.writeInt16LE(Math.round((v / dinh) * 0.28 * 32767), 44 + i * 2));
mkdirSync(new URL('../assets/', import.meta.url), { recursive: true });
writeFileSync(new URL('../assets/nhac.wav', import.meta.url), pcm);
console.log(`nhac.wav: ${(tong / TAN_SO).toFixed(1)} giây, ${(pcm.length / 1e6).toFixed(2)} MB`);
