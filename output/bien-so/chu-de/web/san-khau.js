/**
 * Sân khấu tiệm biển đồ chơi: Tí nghe khách, đặt phôi, dập từng phần, lăn sơn, giơ biển, gắn lên xe, xe chạy ra.
 * Hình trong san-khau.html, chữ trên biển trong chu.js. Mọi hẹn giờ và chuyển động của một lượt nằm trong `hen` và
 * `dong`, nên don() lúc nào cũng dọn sạch được, kể cả khi lượt hỏng giữa chừng.
 */
import { BIEN, veBien, veBienNho } from './chu.js';

const BIEN_TRAI = 35;
const BIEN_TREN = 664;
const DAP_XUONG = 190;
const CHO_TREO = [8, 224, 440, 656, 872]; // mép trái từng tấm trên giá
const LOAI_XE = ['oto', 'xemay', 'xetai', 'tayga', 'xedap'];
const SO_CHUYEN = 6;
const LUOT_MOI_CHUYEN = 8;

const kin = (item) => item.hidden || item.quiet;

export const lines = {
  full: (waiting) => `Đang có ${waiting} người chờ. Bạn đợi một lát rồi gõ lại nha.`,
  heard: (item, reason) => (kin(item) ? 'Tí nghe rồi.' : reason === 'changed' ? `Tí đổi sang biển ${item.name} rồi.` : `Tí nghe rồi, biển ${item.name}.`),
  doing: () => 'Tí đang làm biển cho bạn nè.',
  done: (_item, _greets, minutesLeft) => `Bạn có biển rồi nè. Khoảng ${minutesLeft} phút nữa xin tiếp nha.`,
  askBack: () => 'Bạn gõ tên tỉnh hoặc từ một đến năm số nha.',
  likes: () => 'thả tim cho Tí',
  social: () => ['⭐', 'vừa theo dõi hoặc chia sẻ'],
  opening: (event) => {
    if (event.type !== 'turn') return event.text ?? '';
    return event.practice ? event.blessing : event.item?.opener || 'Tí nghe rồi.';
  },
  // Lượt đang làm mà người đó vừa kể chuyện riêng: thôi lời vui, chỉ nói một câu nhẹ.
  result: (event) => (event.hidden ? 'Tí làm xong rồi, gửi bạn nha.' : event.blessing)
};

export const music = '/chu-de/assets/nhac.wav';

/**
 * Biển to đứng yên ít nhất 3 giây sau `reveal` rồi mới gắn lên xe.
 * `mau` và `spoken` là lượt lúc vắng: phần diễn nằm hết trong act() và act() ngắt được, nên khách tới là dừng ngay.
 */
export const plans = {
  full: { prepare: 2300, act: 4000, reveal: 11000, leave: 16000, end: 18200 },
  quick: { prepare: 500, act: 1000, reveal: 5000, leave: 9000, end: 11000 },
  mau: { prepare: 50, act: 100, reveal: 150, leave: 250, end: 300 },
  spoken: { prepare: 50, act: 100, reveal: 150, leave: 250, end: 300 }
};
export const planMode = (event) => (event.practice ? 'mau' : undefined);

/** Hình theo quà: 1 viền sáng, 2 thêm sơn nhũ, 3 xe có đèn, 4 thêm xe đi cùng. Lượt cần yên thì không thêm gì. */
function kieuCua(item, { coins, tier = 0 }) {
  if (item.quiet || item.shop) return 0;
  if (coins === undefined) return [0, 1, 1, 2, 3][tier] ?? 0; // biển cũ trên giá chỉ còn hạng quà của khung
  return coins >= 500 ? 4 : coins >= 100 ? 3 : coins >= 20 ? 2 : coins >= 1 ? 1 : 0;
}

export default async function createScene({ $, el, theme, audio, showAvatar }) {
  const tiem = $('bsTiem');
  const ti = $('bsTi');
  const bien = $('bsBien');
  const phieu = $('bsPhieu');
  const khoXe = $('bsKhoXe').content;
  const thuVien = { invites: [], samples: [], plates: [], ...theme.library };
  // Dòng "biển đồ chơi, nhân vật hoạt hình, giọng máy" lấy nguyên từ dữ liệu, chỉ đổi chỗ đứng.
  $('bsGhiChu').textContent = theme.howTo[0] ? `${theme.howTo[0].on} ${theme.howTo[0].does}` : 'Biển đồ chơi, không gắn xe thật. Nhân vật hoạt hình, giọng máy';

  // --- Hẹn giờ và chuyển động dọn được hết ---
  const hen = new Map(); // id -> hàm gọi khi bị dọn
  const dong = new Set();
  function sau(ms, viec, khiDon) {
    const id = setTimeout(() => { hen.delete(id); viec(); }, ms);
    hen.set(id, khiDon);
  }
  /** Chờ `ms`; bị dọn giữa chừng thì xong ngay để khung không kẹt. */
  const nghi = (ms) => new Promise((xong) => sau(ms, xong, xong));
  function chay(node, frames, options) {
    const anim = node.animate(frames, { fill: 'both', ...options });
    dong.add(anim);
    return anim;
  }

  // --- Tiếng ---
  /** Chưa bật âm thanh thì thôi, kẻo tiếng dồn lại chờ. */
  const coTieng = () => audio.sfxEnabled && audio.ctx?.state === 'running';
  const keu = (tieng) => { if (coTieng()) tieng(); };
  const tiengDap = (nhe) => keu(() => {
    audio.playThump({ from: nhe ? 150 : 210, to: 62, decay: nhe ? 0.16 : 0.24, volume: nhe ? 0.12 : 0.42 });
    if (!nhe) audio.playRustle({ duration: 0.07, frequency: 3200, volume: 0.12 });
  });
  const tiengLan = (giay, nhe) => keu(() => audio.playRustle({ duration: giay, frequency: 900, q: 0.6, volume: nhe ? 0.04 : 0.1 }));
  const tiengBop = () => keu(() => { for (const at of [0, 0.2]) audio.playThump({ at, from: 590, to: 540, decay: 0.16, volume: 0.2 }); });
  const tiengChit = () => keu(() => { for (const at of [0, 0.16, 0.42]) audio.playThump({ at, from: 1500, to: 2100, decay: 0.1, volume: 0.05 }); });
  const tiengGo = () => keu(() => { for (const at of [0, 0.17]) audio.playThump({ at, from: 420, to: 190, decay: 0.09, volume: 0.3 }); });

  // --- Chữ người xem: chỉ qua textContent ---
  /** Chữ dài thì thu nhỏ cho vừa một dòng, không dưới 28 px. */
  function vua(node, co) {
    node.style.fontSize = '';
    const { paddingLeft, paddingRight } = getComputedStyle(node);
    const le = parseFloat(paddingLeft) + parseFloat(paddingRight);
    if (node.scrollWidth > node.clientWidth) node.style.fontSize = `${Math.max(28, Math.floor((co * (node.clientWidth - le)) / (node.scrollWidth - le)) - 1)}px`;
  }
  function noi(chu, ms, luc = 0) {
    sau(luc, () => {
      $('bsLoi').textContent = chu;
      $('bsLoi').classList.add('bs-hien');
    });
    sau(luc + ms, () => $('bsLoi').classList.remove('bs-hien'));
  }

  // --- Giá treo ---
  const bienCuaTiem = thuVien.plates.slice(0, CHO_TREO.length).map((item) => ({ item, user: 'Của tiệm', kieu: 0 }));
  let treo = []; // mới nhất đứng đầu
  function veTreo(coTamMoi) {
    const hang = [...treo, ...bienCuaTiem].slice(0, CHO_TREO.length);
    $('bsGia').replaceChildren(...hang.map(({ item, user, kieu }, i) => {
      const buc = el('div');
      buc.style.left = `${CHO_TREO[i]}px`;
      const tam = el('div', 'bs-tam');
      tam.dataset.mau = item.color;
      tam.dataset.kieu = kieu;
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      veBienNho(svg, item);
      tam.append(svg);
      buc.append(tam, el('span', '', user));
      if (coTamMoi && !i) tam.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], { duration: 550, easing: 'ease-out' });
      return buc;
    }));
  }
  veTreo();

  // --- Xe ---
  function layXe(loai) {
    const mau = khoXe.querySelector(`[data-xe="${LOAI_XE.includes(loai) ? loai : 'oto'}"]`);
    return mau.cloneNode(true);
  }
  $('bsDao').replaceChildren(...['xetai', 'tayga'].map((loai) => {
    const khung = el('div');
    khung.append(layXe(loai));
    return khung;
  }));

  let luot = null; // { event, plan, ngat, xong, gan, xe, kieu, nhip, chuyen }
  let catTieng = 0;

  function don() {
    const cho = [...hen];
    hen.clear();
    for (const [id] of cho) clearTimeout(id);
    for (const anim of dong) anim.cancel();
    dong.clear();
    tiem.classList.remove('bs-co-khach', 'bs-nghe', 'bs-co-xe', 'bs-diu-canh');
    delete ti.dataset.tinh;
    for (const id of ['bsKhach', 'bsPhieu', 'bsLoi']) $(id).classList.remove('bs-hien');
    bien.className = 'bs-bien';
    phieu.classList.remove('bs-mot');
    for (const id of ['bsXe', 'bsXeKem', 'bsMatBien', 'bsLap']) $(id).replaceChildren();
    for (const id of ['bsXe', 'bsXeKem']) $(id).className = id === 'bsXe' ? 'bs-xe' : 'bs-xe-kem';
    for (const [, khiDon] of cho) khiDon?.();
  }

  // --- Chuyện vui: khoảng 8 lượt một chuyện, theo thứ tự. Đếm giữ qua lần tải lại trang ---
  const dem = (() => {
    try { return { luot: 0, chuyen: 0, ...JSON.parse(localStorage.getItem('bs_chuyen')) }; } catch { return { luot: 0, chuyen: 0 }; }
  })();
  function chonChuyen(item, plan) {
    dem.luot += 1;
    let chuyen = 0;
    if (dem.luot >= LUOT_MOI_CHUYEN && plan.mode === 'full' && !item.quiet && item.mood !== 'sad') {
      chuyen = (dem.chuyen % SO_CHUYEN) + 1;
      dem.chuyen = chuyen;
      dem.luot = 0;
    }
    try { localStorage.setItem('bs_chuyen', JSON.stringify(dem)); } catch { /* không lưu được thì thôi */ }
    return chuyen;
  }

  // --- Các bước của một tấm biển ---
  function datPhoi({ event }) {
    const { item } = event;
    tiem.classList.add('bs-co-khach');
    tiem.classList.remove('bs-nghe');
    $('bsKhach').classList.remove('bs-hien');
    bien.dataset.mau = item.color;
    bien.dataset.kieu = luot.kieu;
    if (item.mood === 'sad') bien.dataset.diu = 1;
    else delete bien.dataset.diu;
    $('bsLan').dataset.mau = item.color;
    luot.nhip = veBien($('bsMatBien'), item);
    for (const { nhom } of luot.nhip) for (const ky of nhom) ky.style.opacity = 0;
    for (const son of $('bsMatBien').querySelectorAll('.bs-son')) if (luot.nhip.some(({ nhom }) => nhom.includes(son.parentNode))) son.style.opacity = 0;
    if (luot.kieu >= 2) {
      $('bsLap').replaceChildren(...Array.from({ length: 22 }, (_, i) => {
        const hat = el('i');
        hat.style.left = `${40 + ((i * 397) % 930)}px`;
        hat.style.top = `${22 + ((i * 131) % 300)}px`;
        return hat;
      }));
    }
    bien.classList.add('bs-hien');
    const yen = item.quiet;
    // Hiện tại chỗ, không trượt từ ngoài màn hình vào: trượt vào thì có khung hình trình duyệt chưa kịp vẽ hết biển.
    chay(bien, yen ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: 'translate(60px, -46px) scale(.88)', opacity: 0 }, { transform: 'translate(-8px, 8px) scale(1.016)', opacity: 1, offset: 0.75 }, { transform: 'none', opacity: 1 }], { duration: yen ? 600 : 520, easing: 'ease-out' });
    if (!yen) sau(420, () => tiengDap(true));

    $('bsPhieuTen').textContent = item.shop ? 'Biển của tiệm' : event.user;
    $('bsPhieuXin').textContent = event.type === 'announce' ? event.title : item.shop ? 'Tí dập thử cho máy chạy đều' : event.wish || 'xin biển';
    phieu.classList.remove('bs-mot');
    phieu.classList.add('bs-hien');
    $('bsPhieuTen').style.fontSize = '';
  }

  const theoGio = (moc, ms, kieu) => moc.map((m) => ({ offset: Math.min(1, Math.max(0, m.t / ms)), ...kieu(m) }));

  /** Dập từng phần rồi lăn sơn, xong đúng `ms`. */
  function dap({ event, nhip, chuyen }, ms) {
    const nhe = event.item.quiet;
    const lucLan = ms * 0.74;
    const ket = chuyen === 1 ? ms * 0.2 : 0; // máy kẹt: lấy bớt giờ của các nhịp, không kéo dài lượt
    const buoc = (lucLan - ket - 60) / nhip.length;
    const moc = [{ t: 0, x: 540, y: 0 }];
    let t = 0;
    nhip.forEach(({ nhom, x: tam }, i) => {
      const x = tam + BIEN_TRAI;
      if (ket && i === 2) {
        moc.push({ t: t + buoc * 0.4, x, y: 0 }, { t: t + buoc * 0.6, x, y: DAP_XUONG * 0.4 });
        for (let k = 1; k <= 6; k++) moc.push({ t: t + buoc * 0.6 + (ket * k) / 9, x: x + (k % 2 ? 7 : -7), y: DAP_XUONG * 0.4 });
        const go = t + buoc * 0.6 + ket * 0.75;
        noi('Ơ, máy kẹt!', ket * 0.7, t + buoc * 0.6);
        noi('Gõ nhẹ một cái!', 1000, go);
        sau(go, tiengGo);
        t += ket;
      } else moc.push({ t: t + buoc * 0.42, x, y: 0 });
      const cham = t + buoc * 0.62;
      moc.push({ t: cham, x, y: DAP_XUONG }, { t: cham + buoc * 0.14, x, y: DAP_XUONG }, { t: t + buoc, x, y: 0 });
      for (const ky of nhom) {
        chay(ky, [{ opacity: 0 }, { opacity: 1 }], { delay: cham, duration: 60 });
      }
      if (!nhe) {
        chay($('bsRung'), [{ transform: 'none' }, { transform: 'translateY(11px) rotate(.35deg)', offset: 0.25 }, { transform: 'translateY(-5px) rotate(-.25deg)', offset: 0.6 }, { transform: 'none' }], { delay: cham, duration: Math.min(240, buoc * 0.6), fill: 'none' });
        chay($('bsToe'), [{ transform: 'scale(.4)', opacity: 1 }, { transform: 'scale(1.25)', opacity: 0 }], { delay: cham, duration: Math.min(260, buoc * 0.6), fill: 'none' });
      }
      sau(cham, () => tiengDap(nhe));
      t += buoc;
    });
    moc.push({ t: lucLan + 200, x: 540, y: 0 }, { t: ms, x: 540, y: 0 });
    const goc = (m) => (m.y / DAP_XUONG) * 20;
    chay($('bsChay'), theoGio(moc, ms, ({ x }) => ({ transform: `translateX(${x}px)` })), { duration: ms });
    chay($('bsDap'), theoGio(moc, ms, ({ y }) => ({ transform: `translateY(${y}px)` })), { duration: ms });
    chay($('bsCan'), theoGio(moc, ms, (m) => ({ transform: `rotate(${-goc(m)}deg)` })), { duration: ms });
    chay($('bsTayKeo'), theoGio(moc, ms, (m) => ({ transform: `rotate(${goc(m)}deg)` })), { duration: ms });

    // Lăn sơn: con lăn đi tới đâu, chữ sáng tới đó.
    const lanMs = ms - lucLan - 60;
    chay($('bsLan'), [{ transform: 'translateX(-60px)', opacity: 1 }, { transform: 'translateX(1140px)', opacity: 1 }], { delay: lucLan, duration: lanMs, fill: 'none', easing: 'linear' });
    for (const { nhom, x } of nhip) {
      const cham = lucLan + ((x + BIEN_TRAI + 60) / 1200) * lanMs;
      for (const ky of nhom) chay(ky.querySelector('.bs-son'), [{ opacity: 0 }, { opacity: 1 }], { delay: cham, duration: 160 });
    }
    sau(lucLan, () => tiengLan(lanMs / 1000, nhe));
    if (chuyen > 1) KE[chuyen]?.(ms, lucLan, lanMs);
    return nghi(ms);
  }

  /** Các chuyện vui còn lại. Chuyện 1 nằm trong dap(), chuyện 3 nằm trong ganXe(). */
  const KE = {
    2(ms) {
      noi('Mèo ơi là mèo!', ms * 0.32, ms * 0.14);
      noi('Xuống nha!', ms * 0.18, ms * 0.51);
      chay($('bsMeo'), [
        { transform: 'translate(-300px, 60px)', opacity: 1 }, { transform: 'translate(-90px, -130px)', opacity: 1, offset: 0.07 }, { transform: 'none', opacity: 1, offset: 0.13 },
        { transform: 'translateY(-8px) rotate(3deg)', opacity: 1, offset: 0.35 }, { transform: 'rotate(-3deg)', opacity: 1, offset: 0.55 }, { transform: 'none', opacity: 1, offset: 0.72 },
        { transform: 'translate(-60px, -120px)', opacity: 1, offset: 0.8 }, { transform: 'translate(-330px, 90px)', opacity: 1, offset: 0.92 }, { transform: 'translate(-330px, 90px)', opacity: 0 }
      ], { duration: ms, fill: 'none' });
    },
    4(_ms, lucLan, lanMs) {
      noi('Chít chít? Chuột hả?', lanMs * 0.75, lucLan);
      noi('À, con lăn khô dầu!', 1700, lucLan + lanMs * 0.8);
      sau(lucLan + 60, tiengChit);
      sau(lucLan + lanMs * 0.5, tiengChit);
    },
    5(ms) {
      noi('Bút đâu rồi ta?', ms * 0.36, 200);
      noi('À, trên tai Tí!', 1500, ms * 0.42);
      chay(ti.querySelector('.bs-dau'), [{ transform: 'none' }, { transform: 'translateX(-26px) rotate(-9deg)', offset: 0.25 }, { transform: 'translateX(26px) rotate(10deg)', offset: 0.6 }, { transform: 'translateX(-14px) rotate(-6deg)', offset: 0.85 }, { transform: 'none' }], { duration: ms * 0.42, fill: 'none' });
      chay(ti.querySelector('.bs-chi-tai'), [{ transform: 'none' }, { transform: 'translate(14px, -22px)' }, { transform: 'none' }], { delay: ms * 0.42, duration: 420, iterations: 3, fill: 'none' });
    },
    6(ms, lucLan) {
      const lan = lucLan - 900;
      sau(lan, () => tiem.classList.add('bs-co-xe')); // hai xe nhỏ nhường đường cho lon sơn
      noi('Ấy, lon sơn!', 1100, lan);
      noi('Chặn kịp rồi!', 1500, lucLan + 300);
      chay($('bsLon'), [{ transform: 'translate(1100px, 0) rotate(0deg)', opacity: 1 }, { transform: 'translate(396px, 0) rotate(-840deg)', opacity: 1, offset: 0.55, easing: 'ease-out' }, { transform: 'translate(416px, 0) rotate(-816deg)', opacity: 1, offset: 0.65 }, { transform: 'translate(416px, 0) rotate(-816deg)', opacity: 1 }], { delay: lan, duration: ms - lan, fill: 'none' });
      chay($('bsGiay2'), [{ transform: 'translate(-260px, 0)', opacity: 1 }, { transform: 'translate(170px, 0)', opacity: 1, offset: 0.45 }, { transform: 'translate(170px, 0)', opacity: 1 }], { delay: lan, duration: ms - lan, fill: 'none', easing: 'ease-out' });
      chay(ti.querySelector('.bs-dau'), [{ transform: 'none' }, { transform: 'rotate(8deg)', offset: 0.4 }, { transform: 'rotate(-6deg)', offset: 0.7 }, { transform: 'none' }], { delay: lan, duration: ms - lan, fill: 'none' });
    }
  };

  function hienBien(cuaLuot) {
    const { event } = cuaLuot;
    const { item } = event;
    cuaLuot.xong = true;
    bien.classList.add('bs-xong');
    if (!ti.dataset.tinh && !item.quiet) ti.dataset.tinh = 'vui';
    if (!item.quiet) {
      chay(bien, [{ transform: 'none' }, { transform: 'translate(-20px, -7px) scale(1.04)', offset: 0.35 }, { transform: 'none' }], { duration: 480, easing: 'ease-in-out' });
      keu(() => { for (const [i, from] of [523, 659, 784].entries()) audio.playThump({ at: i * 0.09, from, to: from * 0.98, decay: 0.3, volume: 0.1 }); });
    }
    phieu.classList.add('bs-mot');
    $('bsPhieuTen').textContent = item.shop ? 'Biển của tiệm' : `Biển của ${event.user === theme.anonymousViewer || event.user === 'Một bạn' ? 'một bạn' : event.user}`;
    vua($('bsPhieuTen'), 64);
    chay($('bsMay'), [{ opacity: 1 }, { opacity: 0 }], { duration: 300 });
  }

  const datTam = (x, y, tiLe) => `translate(${x - BIEN_TRAI}px, ${y - BIEN_TREN}px) scale(${tiLe})`;

  /** Gắn biển lên xe, hoặc đặt lên kệ nếu là chuyện buồn. `ms` bằng 0 là đặt ngay. */
  function ganXe(cuaLuot, ms = 850) {
    if (cuaLuot.gan) return;
    cuaLuot.gan = true;
    const { event, kieu, chuyen } = cuaLuot;
    const { item } = event;
    // Phiếu tên mờ đi rồi hiện lại phía trên, để không lướt ngang mặt biển.
    chay(phieu, [{ transform: 'none', opacity: 1 }, { transform: 'none', opacity: 0, offset: 0.2 }, { transform: 'translateY(-366px)', opacity: 0, offset: 0.21 }, { transform: 'translateY(-366px)', opacity: 0, offset: 0.75 }, { transform: 'translateY(-366px)', opacity: 1 }], { duration: ms });
    if (item.mood === 'sad') {
      const tiLe = 0.8;
      tiem.classList.add('bs-co-xe');
      chay($('bsKe'), [{ opacity: 0 }, { opacity: 1 }], { duration: ms });
      chay(bien, [{ transform: 'none' }, { transform: datTam(540 - (BIEN.w * tiLe) / 2, 1172 - BIEN.h * tiLe, tiLe) }], { duration: ms * 1.6, easing: 'ease-in-out' });
      return;
    }

    const xe = $('bsXe');
    const hinh = layXe(item.vehicle);
    const [tamX, tamY, rong] = hinh.dataset.bien.split(',').map(Number);
    const [nocX, nocY] = hinh.dataset.noc.split(',').map(Number);
    const k = kieu >= 4 ? 0.84 : 1;
    const x = kieu >= 4 ? 300 : 90;
    const y = 1300 - 474 * k;
    cuaLuot.xe = { x, y, k };
    xe.replaceChildren(hinh);
    if (kieu >= 3) xe.classList.add('bs-co-den');
    xe.classList.add('bs-lan-banh');
    tiem.classList.add('bs-co-xe');
    chay(xe, [{ transform: `translate(${x - 1100}px, ${y}px) scale(${k})`, opacity: 1 }, { transform: `translate(${x}px, ${y}px) scale(${k})`, opacity: 1 }], { duration: ms * 0.85, easing: 'ease-out' });
    sau(ms * 0.85, () => xe.classList.remove('bs-lan-banh'));

    const tiLe = (rong * k) / BIEN.w;
    const dich = datTam(x + k * tamX - (BIEN.w * tiLe) / 2, y + k * tamY - (BIEN.h * tiLe) / 2, tiLe);
    cuaLuot.xe.bien = [x + k * tamX - (BIEN.w * tiLe) / 2, y + k * tamY - (BIEN.h * tiLe) / 2, tiLe];
    chay(bien, [{ transform: 'none' }, { transform: dich }], { duration: ms, easing: 'cubic-bezier(.45,0,.25,1)' });
    if (!item.quiet) sau(ms, () => tiengDap(true));

    // Đi đường bình an: đội mũ cho xe. Thi cử: đặt cây bút chì lên xe.
    const do_vat = { road: '#bsMu', exam: '#bsChi' }[item.mood];
    if (do_vat && !item.quiet) {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('transform', `translate(${nocX} ${nocY})`);
      const vat = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      vat.setAttribute('href', do_vat);
      g.append(vat);
      hinh.append(g);
      chay(vat, [{ transform: 'translateY(-260px)', opacity: 0 }, { transform: 'translateY(10px)', opacity: 1, offset: 0.75 }, { transform: 'none', opacity: 1 }], { delay: ms, duration: Math.min(450, ms), easing: 'ease-in' });
    }
    if (kieu >= 4) {
      const kem = $('bsXeKem');
      kem.replaceChildren(layXe(item.vehicle === 'xetai' ? 'oto' : 'xetai'));
      kem.classList.add('bs-co-den', 'bs-lan-banh');
      chay(kem, [{ transform: 'translate(-420px, 1161px) scale(.3)', opacity: 1 }, { transform: 'translate(14px, 1161px) scale(.3)', opacity: 1 }], { delay: ms * 0.4, duration: ms, easing: 'ease-out' });
      sau(ms * 1.4, () => kem.classList.remove('bs-lan-banh'));
    }
    if (chuyen === 3 && ms) { // xe chưa chịu nổ máy: rung hai cái rồi mới ho một tiếng
      const rung = [0, 9, -9, 7, -7, 0, 0, 9, -9, 7, 0].map((lech) => ({ transform: `translateX(${lech}px)` }));
      chay(hinh, rung, { delay: ms + 250, duration: 1100, fill: 'none' });
      noi('Ủa, chưa nổ máy?', 1000, ms + 150);
      noi('Vỗ nhẹ nè. Khụ!', 1400, ms + 1250);
      sau(ms + 1300, tiengGo);
      const khoi = el('i', 'bs-khoi');
      xe.append(khoi);
      chay(khoi, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'translate(-20px, -20px) scale(.9)', opacity: 0.95, offset: 0.3 }, { transform: 'translate(-90px, -110px) scale(1.7)', opacity: 0 }], { delay: ms + 1350, duration: 900, fill: 'none' });
    }
  }

  /** Xe chở biển chạy ra chậm. Chuyện buồn thì biển mờ dần trên kệ. */
  function chayDi(cuaLuot, ms) {
    if (!cuaLuot.gan) ganXe(cuaLuot, 0);
    const { event, xe: cho } = cuaLuot;
    const { quiet } = event.item;
    if (!cho) {
      for (const node of [bien, $('bsKe'), phieu]) chay(node, [{ opacity: 1 }, { opacity: 0 }], { duration: Math.min(1400, ms) });
      return;
    }
    const { x, y, k, bien: [bx, by, tiLe] } = cho;
    const di = 1150;
    const nhip = { duration: ms, easing: 'cubic-bezier(.45,.05,.75,.75)' };
    $('bsXe').classList.add('bs-lan-banh');
    $('bsXeKem').classList.add('bs-lan-banh');
    chay($('bsXe'), [{ transform: `translate(${x}px, ${y}px) scale(${k})`, opacity: 1 }, { transform: `translate(${x + di}px, ${y}px) scale(${k})`, opacity: 1 }], nhip);
    chay(bien, [{ transform: datTam(bx, by, tiLe) }, { transform: datTam(bx + di, by, tiLe) }], nhip);
    if (cuaLuot.kieu >= 4) chay($('bsXeKem'), [{ transform: 'translate(14px, 1161px) scale(.3)', opacity: 1 }, { transform: 'translate(1110px, 1161px) scale(.3)', opacity: 1 }], nhip);
    chay(phieu, [{ opacity: 1 }, { opacity: 0 }], { delay: ms * 0.6, duration: ms * 0.3 });
    if (!quiet) sau(120, tiengBop);
  }

  // --- Lúc vắng ---
  /** Khách tới giữa lúc Tí làm biển của tiệm: dọn ngay, cắt câu đang nói để khung chuyển sang khách. */
  function ngatVang() {
    luot.ngat = true;
    don();
    const cat = () => {
      const dangDoc = audio.currentAudio;
      if (!dangDoc) return;
      dangDoc.pause();
      dangDoc.dispatchEvent(new Event('ended'));
    };
    cat();
    clearInterval(catTieng);
    catTieng = setInterval(cat, 120); // câu còn đang tạo giọng thì cắt khi vừa cất lên; close() tắt vòng này
  }

  async function dienVang(cuaLuot) {
    const { event } = cuaLuot;
    if (!event.item) {
      ti.dataset.tinh = 'vui';
      await nghi(5200);
      return;
    }
    const buoc = [[() => datPhoi(cuaLuot), 700], [() => dap(cuaLuot, 6400), 0], [() => hienBien(cuaLuot), 3600], [() => ganXe(cuaLuot), 2500], [() => chayDi(cuaLuot, 2300), 2350]];
    for (const [lam, cho] of buoc) {
      await lam();
      if (cho && !cuaLuot.ngat) await nghi(cho);
      if (cuaLuot.ngat) return;
    }
  }

  const tui = {};
  /** Hết vòng mới lặp lại câu cũ. */
  function boc(ten, kho) {
    if (!tui[ten]?.length) tui[ten] = kho.map((_, i) => i).sort(() => Math.random() - 0.5);
    return kho[tui[ten].pop()];
  }
  let luotVang = 0;

  return {
    queueSpots: 4,
    renderQueue(names) {
      $('bsHang').replaceChildren(...names.map((name) => {
        const cho = el('li');
        cho.append(el('span', '', name));
        return cho;
      }));
      if (names.length && luot?.event.practice && !luot.ngat) ngatVang();
    },

    restore(items) {
      const moi = items.filter((item) => item?.digits && !kin(item)).slice(0, CHO_TREO.length);
      if (!moi.length && !treo.length) return; // khung gọi lại liên tục khi chưa có biển nào
      treo = moi.map((item) => ({ item, viewer: item.viewer, user: item.user, kieu: kieuCua(item, { tier: item.tier }) }));
      veTreo();
    },

    open(event, plan) {
      clearInterval(catTieng);
      don();
      const { item } = event;
      luot = { event, plan, ngat: false, xong: false, gan: false, xe: null, nhip: [], chuyen: 0, kieu: item ? kieuCua(item, { coins: event.coins ?? 0 }) : 0 };
      if (!item) {
        if (event.type === 'thanks') ti.dataset.tinh = 'vui';
        return;
      }
      if (item.mood && item.mood !== 'plain') ti.dataset.tinh = item.mood;
      if (item.quiet) tiem.classList.add('bs-diu-canh');
      if (event.practice) return;
      tiem.classList.add('bs-co-khach', 'bs-nghe');
      if (event.type !== 'turn') return;
      luot.chuyen = chonChuyen(item, plan);
      showAvatar($('bsAnh'), event.user, event.avatar);
      $('bsKhachTen').textContent = event.user;
      // Câu dựng lại luôn mở đầu bằng "xin biển": phần sau là quê và số, cho to hẳn lên.
      const loi = event.wish || 'xin biển';
      const [, dau, phanSau] = loi.match(/^(xin biển)\s+(.+)$/i) ?? [null, '', loi];
      const to = el('b', '', phanSau);
      $('bsKhachXin').replaceChildren(dau, to);
      vua(to, 104);
      $('bsKhach').classList.add('bs-hien');
    },

    prepare(event) {
      if (event.item && !event.practice) datPhoi(luot);
    },

    act(event, ms) {
      if (event.practice) return dienVang(luot);
      if (event.item) return dap(luot, ms);
      return event.type === 'thanks' ? undefined : nghi(4500);
    },

    reveal(event, plan) {
      if (!event.item || event.practice) return;
      const cuaLuot = luot;
      hienBien(cuaLuot);
      sau(plan.mode === 'quick' ? 3050 : 3400, () => ganXe(cuaLuot));
    },

    leave(event, plan) {
      if (!event.item || event.practice || !luot?.xong) return;
      chayDi(luot, Math.max(600, plan.end - plan.leave - 100));
      if (event.type !== 'turn' || event.hidden || kin(event.item)) return;
      treo = [{ item: event.item, viewer: event.viewer, user: event.user, kieu: luot.kieu }, ...treo].slice(0, CHO_TREO.length);
      veTreo(true);
    },

    /** Người này vừa kể chuyện riêng: bỏ tên trên sân khấu, gỡ biển của họ khỏi giá. */
    hideViewer({ viewer, as }) {
      if (luot?.event.hidden && luot.event.viewer === viewer) {
        ti.dataset.tinh = 'plain';
        $('bsKhachTen').textContent = as;
        $('bsPhieuTen').textContent = $('bsPhieuTen').textContent.startsWith('Biển của') ? 'Biển của một bạn' : as;
        showAvatar($('bsAnh'), as, '');
      }
      const con = treo.filter((bien) => bien.viewer !== viewer);
      if (con.length === treo.length) return;
      treo = con;
      veTreo();
    },

    close() {
      clearInterval(catTieng);
      don();
      luot = null;
    },

    /** Xen kẽ: một lần Tí làm biển của tiệm, một lần mời. Câu nói nằm ở ttsIntro để cắt được khi khách tới. */
    idleTurn() {
      const { invites, samples, plates } = thuVien;
      const lamMau = luotVang++ % 2 === 0 && plates.length > 0 && samples.length > 0;
      const loi = lamMau ? boc('mau', samples) : invites.length ? boc('moi', invites) : theme.invite;
      return { ...(lamMau && { item: plates[(luotVang >> 1) % plates.length] }), blessing: loi, ttsIntro: loi };
    },

    /** Lúc quà tới chưa biết người tặng có chuyện buồn hay không: chỉ biển hiệu khẽ sáng lên. */
    bigGift() {
      $('bsHieu').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.05)' }, { transform: 'scale(1)' }], { duration: 900, easing: 'ease-in-out' });
      keu(() => audio.playThump({ from: 392, to: 384, decay: 0.4, volume: 0.1 }));
    }
  };
}

/** Tiệm đồ chơi, không có cánh hoa rơi. */
export const petals = false;
