/**
 * Bộ chữ và số vẽ riêng cho biển đồ chơi: mỗi ký tự là vài nét bút tròn đầu, không dùng phông nào.
 * Ô chữ cao 200, đường nét nằm giữa. Chỉ dùng lệnh M L C Q Z với tọa độ tuyệt đối để co giãn được bằng số.
 */
const SVG = 'http://www.w3.org/2000/svg';

const O = 'M50 14C82 14 86 50 86 100C86 150 82 186 50 186C18 186 14 150 14 100C14 50 18 14 50 14Z';
const U = 'M14 14L14 130C14 168 28 186 50 186C72 186 86 168 86 130L86 14';
/** ký tự: [bề rộng, nét] */
const KHUON = {
  0: [100, O],
  1: [82, 'M20 52L54 16L54 186'],
  2: [100, 'M16 56C18 28 34 14 52 14C74 14 86 32 86 56C86 90 44 130 16 186L88 186'],
  3: [100, 'M16 42C24 22 38 14 52 14C72 14 84 32 84 54C84 78 70 94 44 94C72 94 88 112 88 140C88 170 72 186 50 186C32 186 18 174 13 152'],
  4: [104, 'M70 186L70 14L12 136L94 136'],
  5: [100, 'M82 14L26 14L20 90C30 78 42 74 52 74C76 74 88 98 88 128C88 164 72 186 48 186C32 186 20 176 13 158'],
  6: [100, 'M78 28C70 18 62 14 54 14C26 14 14 56 14 118C14 162 28 186 51 186C74 186 87 164 87 134C87 104 74 86 52 86C32 86 16 102 14 126'],
  7: [98, 'M12 14L88 14C66 64 46 120 40 186'],
  8: [100, 'M50 92C28 92 18 74 18 54C18 30 30 14 50 14C70 14 82 30 82 54C82 74 72 92 50 92C24 92 13 112 13 138C13 168 28 186 50 186C72 186 87 168 87 138C87 112 76 92 50 92Z'],
  9: [100, 'M22 172C30 182 38 186 46 186C74 186 86 144 86 82C86 38 72 14 49 14C26 14 13 36 13 66C13 96 26 114 48 114C68 114 84 98 86 74'],
  '-': [64, 'M14 104L50 104'],
  '★': [112, 'M56 42L73 80L112 84L83 111L91 152L56 131L21 152L29 111L0 84L39 80Z'],
  C: [98, 'M84 52C78 26 66 14 50 14C24 14 14 52 14 100C14 148 26 186 50 186C68 186 80 172 85 146'],
  Đ: [104, 'M20 14L20 186L44 186C78 186 90 150 90 100C90 50 78 14 44 14ZM0 100L48 100'],
  G: [100, 'M84 52C78 26 66 14 50 14C24 14 14 52 14 100C14 150 26 186 52 186C72 186 86 170 86 138L86 108L56 108'],
  H: [100, 'M14 14L14 186M86 14L86 186M14 98L86 98'],
  I: [30, 'M15 14L15 186'],
  N: [100, 'M14 186L14 14L86 186L86 14'],
  Ơ: [112, `${O}M80 40C102 38 108 20 102 2`],
  Ớ: [112, `${O}M80 40C102 38 108 20 102 2M44 -20L62 -46`],
  Ồ: [100, `${O}M26 -14L50 -38L74 -14M6 -52L24 -34`],
  T: [96, 'M10 14L86 14M48 14L48 186'],
  U: [100, U],
  Ư: [116, `${U}M86 40C106 38 112 20 106 2`],
  V: [100, 'M12 14L50 186L88 14'],
  ' ': [46, '']
};

/** Co giãn nét theo hai chiều mà bề dày nét không méo. */
function keo(d, x, y, sx, sy) {
  let ngang = true;
  return d.replace(/-?\d+(?:\.\d+)?/g, (so) => {
    const ra = ngang ? x + so * sx : y + so * sy;
    ngang = !ngang;
    return `${Math.round(ra * 10) / 10} `;
  });
}

const node = (tag, attrs) => {
  const ra = document.createElementNS(SVG, tag);
  for (const [key, value] of Object.entries(attrs)) ra.setAttribute(key, value);
  return ra;
};

/** Độ rộng một chuỗi khi cao `h`, khe chữ `khe`. */
const rong = (chu, h, khe) => [...chu].reduce((tong, c) => tong + (KHUON[c]?.[0] ?? 0) * (h / 200), 0) + khe * Math.max(0, [...chu].length - 1);

/**
 * Một dòng chữ. Trả về từng nhóm ký tự kèm tâm x, để máy dập đi tới đúng chỗ.
 * Mỗi ký tự ba lớp: bóng dập, phần nổi chưa sơn, phần đã sơn (.bs-son).
 */
function dong(khung, chu, { x, y, h, khe, day, sx = 1 }) {
  const ra = [];
  for (const c of [...chu]) {
    const [w, d] = KHUON[c] ?? KHUON[' '];
    const tiLe = (h / 200) * sx;
    if (d) {
      const net = keo(d, x, y, tiLe, h / 200);
      const nhom = node('g', { class: c === '★' ? 'bs-chu bs-chu-sao' : 'bs-chu', 'stroke-width': day });
      nhom.append(
        node('path', { d: net, class: 'bs-bong', transform: `translate(0 ${Math.max(1.5, day * 0.24)})` }),
        node('path', { d: net, class: 'bs-noi' }),
        node('path', { d: net, class: 'bs-son' })
      );
      khung.append(nhom);
      ra.push({ nhom, x: x + (w * tiLe) / 2, c });
    }
    x += w * tiLe + khe;
  }
  return ra;
}

function dongGiua(khung, chu, giua, { y, h, khe, day, toiDa }) {
  const sx = Math.min(1.08, (toiDa - khe * ([...chu].length - 1)) / rong(chu, h, 0));
  const w = rong(chu, h, 0) * sx + khe * ([...chu].length - 1);
  return dong(khung, chu, { x: giua - w / 2, y, h, khe, day, sx });
}

export const BIEN = { w: 1010, h: 360 };
const CAO_SO = 205;
const CAO_CHU = 150;
const DAY = 322; // chân dòng số

function trangTri(svg) {
  for (const [x, y, mau] of [[46, 46, '#8fe3cf'], [964, 46, '#ffb27a'], [46, 314, '#ffb27a'], [964, 314, '#8fe3cf']]) {
    const oc = node('g', { transform: `translate(${x} ${y})` });
    oc.append(node('circle', { r: 21, cy: 4, fill: 'rgba(0,0,0,.28)' }), node('circle', { r: 21, fill: mau }), node('path', { d: 'M-10 0H10M0-10V10', stroke: 'rgba(30,20,40,.55)', 'stroke-width': 6, 'stroke-linecap': 'round' }));
    svg.append(oc);
  }
  for (const [x, xoay] of [[252, -14], [758, 14]]) svg.append(node('path', { d: 'M0-30L9-10L31-8L14 7L19 29L0 17L-19 29L-14 7L-31-8L-9-10Z', class: 'bs-sao', transform: `translate(${x} 64) rotate(${xoay})` }));
}

/** Tấm biển to, một dòng. Trả về các nhịp dập: đầu biển, chữ giữa, rồi từng số. */
export function veBien(svg, item) {
  svg.setAttribute('viewBox', `0 0 ${BIEN.w} ${BIEN.h}`);
  svg.replaceChildren();
  trangTri(svg);
  dongGiua(svg, 'ĐỒ CHƠI', BIEN.w / 2, { y: 43, h: 46, khe: 9, day: 9, toiDa: 420 });

  const dau = `${item.head}-`;
  const [kheChu, kheSo, cach] = [11, 15, 40];
  const phan = [[dau, CAO_CHU, kheChu], [item.word, CAO_CHU, kheChu], [item.digits, CAO_SO, kheSo]];
  const khe = kheChu + cach + phan.reduce((tong, [chu, , k]) => tong + k * ([...chu].length - 1), 0);
  const net = phan.reduce((tong, [chu, h]) => tong + rong(chu, h, 0), 0);
  const sx = Math.min(1.12, (852 - khe) / net);
  let x = (BIEN.w - (net * sx + khe)) / 2;
  const nhip = [];
  phan.forEach(([chu, h, k], i) => {
    const day = (i === 2 ? 30 : 23) * Math.max(0.78, Math.min(1, sx));
    const ky = dong(svg, chu, { x, y: DAY - h, h, khe: k, day, sx });
    if (i === 2) for (const { nhom, x: giua } of ky) nhip.push({ nhom: [nhom], x: giua });
    else if (ky.length) nhip.push({ nhom: ky.map((one) => one.nhom), x: ky.reduce((tong, one) => tong + one.x, 0) / ky.length });
    x += rong(chu, h, 0) * sx + k * ([...chu].length - 1) + (i === 0 ? kheChu : cach);
  });
  return nhip;
}

/** Biển nhỏ trên giá treo: ba dòng để vẫn đọc được trên điện thoại. */
export function veBienNho(svg, item) {
  svg.setAttribute('viewBox', '0 0 200 150');
  svg.replaceChildren();
  dongGiua(svg, 'ĐỒ CHƠI', 100, { y: 15, h: 19, khe: 4, day: 4.4, toiDa: 150 });
  dongGiua(svg, `${item.head}-${item.word}`, 100, { y: 47, h: 32, khe: 4, day: 6.4, toiDa: 170 });
  dongGiua(svg, item.digits, 100, { y: 87, h: 52, khe: 6, day: 9.4, toiDa: 172 });
}
