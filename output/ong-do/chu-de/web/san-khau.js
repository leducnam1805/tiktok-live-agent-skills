/**
 * Sân khấu ông đồ: khách tới, ông trải giấy, viết chữ Hán từng nét theo đúng thứ tự, đóng triện, treo lên dây.
 * Nét chữ: assets/net-chu.json (hanzi-writer-data, giấy phép ARPHICPL.TXT). Hệ tọa độ 1024, trục y ngược.
 */
const SVG = 'http://www.w3.org/2000/svg';
const LAT = 'scale(1,-1) translate(0,-900)';
const CHO_TREO = [100, 320, 540, 760, 980]; // tâm từng bức trên dây
const MEP_TREO = 114;

/** Cỡ giấy theo số chữ: rộng, cao, mép trên, cạnh ô chữ, lề trên, cỡ âm Việt, lề chữ nhỏ, đáy triện. */
const CO_GIAY = {
  1: { w: 700, h: 690, top: 616, o: 404, tren: 18, am: 104, le: 34, trien: 150 },
  2: { w: 860, h: 650, top: 640, o: 350, tren: 20, am: 104, le: 172, trien: 26 },
  4: { w: 930, h: 530, top: 696, o: 222, tren: 44, am: 78, le: 172, trien: 26 }
};
/** Khung cuốn thư chìa ra ngoài giấy nên bức một, hai chữ phải nhỏ hoặc dịch lên một chút. */
const CO_CUON_THU = { 1: { w: 660, h: 624, top: 646, o: 350, tren: 14, am: 96, trien: 140 }, 2: { top: 618 } };

const goi = (item) => `${item.size > 1 ? 'bức' : 'chữ'} ${item.name}`;

export const lines = {
  full: (waiting) => `Đang có ${waiting} người chờ. Bạn đợi một lát rồi gõ lại nhé.`,
  heard: (item, reason) => (reason === 'changed' ? `Ông đổi sang ${goi(item)} rồi.` : `Ông nghe rồi, ${goi(item)}.`),
  doing: (item) => `Ông đang viết ${goi(item)} cho bạn.`,
  done: (item, _greets, minutesLeft) => `Bạn đã được ${goi(item)}. Xin tiếp sau ${minutesLeft} phút nữa nhé.`,
  askBack: () => 'Bạn muốn xin chữ gì, hay đang mong điều gì?',
  social: () => ['🌸', 'vừa theo dõi hoặc chia sẻ'],
  opening: (event) => {
    if (event.type !== 'turn') return event.text ?? '';
    return event.practice ? event.blessing : event.item?.opener ?? '';
  },
  result: (event) => (event.hidden ? 'Ông viết xong rồi, gửi bạn nhé.' : event.blessing)
};

export const music = '/chu-de/assets/nhac.wav';

/** Bức bốn chữ tới 52 nét nên có nhịp riêng; lúc đông rút lời chào, vẫn đủ thời gian viết. */
export const plans = {
  bon: { prepare: 3000, act: 5000, reveal: 16300, leave: 21300, end: 22300 },
  bonNhanh: { prepare: 700, act: 1200, reveal: 10000, leave: 15000, end: 15800 }
};
export const planMode = (event, quick) => (event.item?.size === 4 ? (quick ? 'bonNhanh' : 'bon') : undefined);

export default async function createScene({ $, el, theme, audio, particles, showAvatar }) {
  const net = await fetch('/chu-de/assets/net-chu.json').then((res) => res.json());
  const pho = $('odPho');
  const giay = $('odGiay');
  const ong = $('odOng');

  // --- Dọn được hết: mọi hẹn giờ và chuyển động của một lượt đều ghi lại ở đây ---
  const hen = new Set();
  const dong = new Set();
  let huyViet = null;
  let xong = false; // bức đang diễn đã viết xong, được treo

  function sau(ms, viec) {
    const id = setTimeout(() => { hen.delete(id); viec(); }, ms);
    hen.add(id);
  }
  function chay(node, frames, options) {
    const anim = node.animate(frames, { fill: 'both', ...options });
    dong.add(anim);
    return anim;
  }
  const svg = (tag, attrs = {}) => {
    const node = document.createElementNS(SVG, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    return node;
  };

  // --- Chữ ---
  /** Các ô chữ, xếp `cot` cột. Trả về nét theo đúng thứ tự viết. */
  function xepChu(khung, han, cot) {
    const chu = [...han].filter((char) => net[char]);
    khung.setAttribute('viewBox', `0 0 ${1024 * cot} ${1024 * Math.ceil(chu.length / cot)}`);
    const nets = [];
    khung.replaceChildren(...chu.map((char, i) => {
      const x = (i % cot) * 1024;
      const y = Math.floor(i / cot) * 1024;
      const o = svg('g', { transform: `translate(${x} ${y}) ${LAT}` });
      net[char].strokes.forEach((d, k) => {
        const path = svg('path', { d, fill: 'var(--od-muc)' });
        o.append(path);
        nets.push({ path, d, median: net[char].medians[k], o, x });
      });
      return o;
    }));
    return nets;
  }

  let nets = [];
  const khuon = svg('clipPath', { id: 'odKhuonNet' });
  const khuonNet = svg('path');
  khuon.append(khuonNet);
  const vetBut = svg('path', { fill: 'none', stroke: 'var(--od-muc)', 'stroke-width': 210, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'clip-path': 'url(#odKhuonNet)' });

  function duNet() {
    for (const { path } of nets) path.style.visibility = 'visible';
    vetBut.remove();
    khuon.remove();
  }

  /** Điểm trên đường giữa nét sau khi đi được `di`. */
  function diem(points, dai, di) {
    let i = 1;
    while (i < dai.length - 1 && dai[i] < di) i++;
    const t = Math.min(1, Math.max(0, (di - dai[i - 1]) / (dai[i] - dai[i - 1] || 1)));
    return [points[i - 1][0] + (points[i][0] - points[i - 1][0]) * t, points[i - 1][1] + (points[i][1] - points[i - 1][1]) * t];
  }

  function datBut(x, y) {
    const tayX = x + 52;
    const tayY = y - 164;
    const cong = `M490 584Q${(490 + tayX) / 2 + 30} ${Math.min(tayY, 566) - 14} ${tayX - 6} ${tayY}`;
    $('odOngTay').setAttribute('d', cong);
    $('odBut').setAttribute('transform', `translate(${x} ${y})`);
  }

  /** Viết hết các nét trong `ms`. Trang bị che thì hẹn giờ vẫn chốt đủ nét đúng hạn. */
  function viet(co, ms) {
    return new Promise((resolve) => {
      const trai = 540 - (co.o * co.n) / 2;
      const tiLe = co.o / 1024;
      const raGiay = (n, [px, py]) => [trai + (n.x + px) * tiLe, co.top + co.tren + (900 - py) * tiLe];
      const viec = nets.map((n) => {
        const dai = [0];
        n.median.forEach((p, i) => { if (i) dai.push(dai[i - 1] + Math.hypot(p[0] - n.median[i - 1][0], p[1] - n.median[i - 1][1])); });
        return { ...n, dai, tong: dai.at(-1) };
      });
      const suc = viec.reduce((sum, v) => sum + v.tong + 260, 0);
      let moc = 0;
      for (const v of viec) {
        v.tu = moc;
        moc += ((v.tong + 260) / suc) * ms * 0.97;
        v.den = moc;
        v.ha = v.tu + (moc - v.tu) * 0.24; // nhấc bút sang nét mới rồi mới hạ bút
      }

      let khung = 0;
      let dangO = -1;
      let truoc = [trai + co.o / 2, co.top + co.tren];
      const batDau = performance.now();
      const chot = setTimeout(ket, ms);
      function ket() {
        clearTimeout(chot);
        cancelAnimationFrame(khung);
        huyViet = null;
        duNet();
        pho.classList.remove('od-dang-viet');
        resolve();
      }
      huyViet = ket;

      function buoc() {
        const t = performance.now() - batDau;
        let i = Math.max(0, dangO);
        while (i < viec.length && t >= viec[i].den) {
          viec[i].path.style.visibility = 'visible';
          truoc = raGiay(viec[i], viec[i].median.at(-1));
          i++;
        }
        if (i >= viec.length) return ket();
        const v = viec[i];
        if (i !== dangO) {
          dangO = i;
          khuonNet.setAttribute('d', v.d);
          vetBut.setAttribute('d', `M${v.median.map((p) => p.join(' ')).join('L')}`);
          vetBut.setAttribute('stroke-dasharray', `${v.tong} ${v.tong + 600}`);
          vetBut.style.visibility = 'hidden';
          v.o.append(khuon, vetBut);
          tiengBut((v.den - v.ha) / 1000);
        }
        const dau = raGiay(v, v.median[0]);
        if (t < v.ha) {
          const k = (t - v.tu) / (v.ha - v.tu);
          datBut(truoc[0] + (dau[0] - truoc[0]) * k, truoc[1] + (dau[1] - truoc[1]) * k - Math.sin(k * Math.PI) * 26);
        } else {
          const k = (t - v.ha) / (v.den - v.ha);
          const di = v.tong * (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2);
          vetBut.style.visibility = 'visible';
          vetBut.setAttribute('stroke-dashoffset', String(v.tong - di));
          datBut(...raGiay(v, diem(v.median, v.dai, di)));
        }
        khung = requestAnimationFrame(buoc);
      }
      datBut(...truoc);
      pho.classList.add('od-dang-viet');
      buoc();
    });
  }

  /** Chưa bật âm thanh thì thôi, kẻo tiếng dồn lại chờ. */
  const coTieng = () => audio.sfxEnabled && audio.ctx?.state === 'running';
  function tiengBut(giay) {
    if (coTieng()) audio.playRustle({ duration: Math.max(0.09, giay), frequency: 2300 + Math.random() * 900, q: 0.7, volume: 0.07 });
  }

  // --- Giấy ---
  /** Chữ dài thì thu nhỏ cho vừa một dòng, không dưới 30 px. */
  function vua(node, co) {
    node.style.fontSize = `${co}px`;
    if (node.scrollWidth > node.clientWidth) node.style.fontSize = `${Math.max(30, Math.floor((co * node.clientWidth) / node.scrollWidth) - 1)}px`;
  }
  const kieuCua = (item, tier) => (item.quiet ? 'lang' : String(Math.min(4, Math.max(0, tier || 0))));

  function traiGiay(event) {
    const { item } = event;
    const n = [...item.han].length;
    const kieu = kieuCua(item, event.tier);
    const co = { n, ...(CO_GIAY[n] ?? CO_GIAY[4]), ...(kieu === '4' && CO_CUON_THU[n]) };
    for (const key of ['w', 'h', 'top', 'o', 'tren', 'am', 'le', 'trien']) giay.style.setProperty(`--${key}`, `${co[key]}px`);
    giay.style.setProperty('--n', n);
    giay.dataset.kieu = kieu;
    nets = xepChu($('odChu'), item.han, n);
    for (const { path } of nets) path.style.visibility = 'hidden';
    const am = item.name.split(' ');
    $('odAm').replaceChildren(...(am.length === n ? am : [item.name]).map((word) => el('span', '', word)));
    $('odNghia').textContent = event.meaning || item.meaning || '';
    $('odTen').textContent = event.practice ? 'Ông đồ viết' : tangAi(event.user);
    vua($('odNghia'), 42);
    $('odTen').style.left = '';
    vua($('odTen'), 46);
    if (parseInt($('odTen').style.fontSize, 10) < 36) { // tên dài: lấn sang trái, bên phải là triện
      $('odTen').style.left = '34px';
      vua($('odTen'), 46);
    }
    giay.classList.add('od-hien');
    return co;
  }

  const tangAi = (user) => `Tặng ${user === 'Một bạn' ? 'một bạn' : user}`;

  // --- Dây treo ---
  let treo = []; // mới nhất đứng đầu
  function veTreo() {
    $('odTreo').replaceChildren(...treo.map(({ item, user, tier }, i) => {
      const buc = el('div');
      buc.dataset.kieu = kieuCua(item, tier);
      buc.style.left = `${CHO_TREO[i] - 82}px`;
      buc.style.top = `${MEP_TREO + 14 - Math.abs(i - 2) * 6}px`;
      const chu = svg('svg');
      xepChu(chu, item.han, Math.min(2, [...item.han].length));
      buc.append(chu, el('span', '', user));
      return buc;
    }));
  }

  function phaoGiay() {
    const mau = ['#ffd24d', '#e8402a', '#ff9dbb', '#fff4d6', '#3f9c86'];
    for (let i = 0; i < 72; i++) {
      const manh = el('i');
      const ngang = (Math.random() - 0.5) * 1150;
      const cao = 260 + Math.random() * 620;
      const quay = (Math.random() - 0.5) * 1400;
      manh.style.cssText = `width:${14 + Math.random() * 14}px;height:${20 + Math.random() * 18}px;background:${mau[i % mau.length]}`;
      $('odPhao').append(manh);
      const anim = chay(manh, [
        { transform: 'translate(0, 0) scale(.4)', opacity: 1, easing: 'cubic-bezier(.1,.7,.4,1)' },
        { transform: `translate(${ngang * 0.75}px, ${-cao}px) rotate(${quay / 2}deg)`, opacity: 1, offset: 0.28, easing: 'cubic-bezier(.4,0,.8,.7)' },
        { transform: `translate(${ngang}px, ${700 + Math.random() * 200}px) rotate(${quay}deg)`, opacity: 0.2 }
      ], { duration: 2800 + Math.random() * 1600 });
      anim.onfinish = () => { manh.remove(); dong.delete(anim); };
    }
  }

  function don() {
    huyViet?.();
    for (const id of hen) clearTimeout(id);
    hen.clear();
    for (const anim of dong) { anim.onfinish = null; anim.cancel(); }
    dong.clear();
    $('odPhao').replaceChildren();
    vetBut.remove();
    khuon.remove();
    nets = [];
    $('odChu').replaceChildren();
    giay.classList.remove('od-hien');
    $('odKhach').classList.remove('od-hien');
    pho.classList.remove('od-co-khach', 'od-dang-viet', 'od-lang');
    delete ong.dataset.tinh;
    xong = false;
  }

  // --- Lúc vắng: lần lượt mời và kể nghĩa chữ, hết vòng mới lặp ---
  const tui = {};
  function boc(ten, kho) {
    if (!tui[ten]?.length) tui[ten] = kho.map((_, i) => i).sort(() => Math.random() - 0.5);
    return kho[tui[ten].pop()];
  }
  let luotVang = 0;
  let co = null;
  let dangTiep = null; // người của lượt đang diễn

  return {
    queueSpots: 4,
    renderQueue: (names) => $('odHang').replaceChildren(...names.map((name) => {
      const nguoi = el('li');
      nguoi.append(el('span', '', name));
      return nguoi;
    })),

    restore(items) {
      treo = items.filter((item) => item?.han).slice(0, CHO_TREO.length).map((item) => ({ item, viewer: item.viewer, user: item.user, tier: item.tier }));
      veTreo();
    },

    open(event) {
      don();
      const { item } = event;
      if (item?.mood && item.mood !== 'plain') ong.dataset.tinh = item.mood;
      if (item?.quiet) {
        pho.classList.add('od-lang');
        particles.petals.length = 0; // cánh hoa của lượt trước còn đang rơi
        particles.burstParticles.length = 0;
      }
      if (event.type !== 'turn' || event.practice) return;
      dangTiep = event;
      pho.classList.add('od-co-khach');
      showAvatar($('odAnh'), event.user, event.avatar);
      $('odKhachTen').textContent = event.user;
      const loi = event.wish || 'xin chữ';
      $('odLoi').textContent = loi;
      $('odLoi').dataset.dai = loi.length > 80 ? 2 : loi.length > 36 ? 1 : 0;
      $('odKhach').classList.add('od-hien');
    },

    prepare(event) {
      if (!event.item) return;
      pho.classList.add('od-co-khach');
      $('odKhach').classList.remove('od-hien');
      co = traiGiay(event);
      chay(giay, [{ transform: 'translateY(-30px) scaleY(.04)', opacity: 0 }, { transform: 'translateY(-10px) scaleY(.5)', opacity: 1, offset: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 450, easing: 'ease-out' });
      if (coTieng()) audio.playRustle({ duration: 0.45, frequency: 1500, volume: 0.12 });
    },

    act(event, ms) {
      if (event.item) return viet(co, ms);
    },

    reveal(event) {
      if (!event.item) return;
      huyViet?.();
      duNet();
      xong = true;
      const hien = { duration: 420, easing: 'ease-out' };
      chay($('odAm'), [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], hien);
      chay($('odNghia'), [{ opacity: 0 }, { opacity: 1 }], { ...hien, delay: 160 });
      chay($('odTrien'), [{ opacity: 0, transform: 'scale(2.3) rotate(-16deg)' }, { opacity: 1, transform: 'scale(.92) rotate(-5deg)', offset: 0.75 }, { opacity: 1, transform: 'rotate(-5deg)' }], { duration: 340, delay: 260, easing: 'ease-in' });
      sau(500, () => { if (coTieng()) audio.playStamp(); });
      if (!event.item.quiet && !event.hidden && !event.calm && !event.practice && event.tier >= 4) sau(560, phaoGiay);
    },

    leave(event, plan) {
      if (!event.item || !xong) return;
      const ms = Math.min(850, plan.end - plan.leave - 60);
      if (event.practice) {
        chay(giay, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-20px) scaleY(.05)' }], { duration: ms, easing: 'ease-in' });
        return;
      }
      if (event.hidden) { // vừa kể chuyện riêng: cất bức này đi, không treo
        chay(giay, [{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: 'ease-in' });
        return;
      }
      const nho = 164 / co.w;
      chay(giay, [{ transform: 'none', opacity: 1 }, { transform: `translate(${CHO_TREO[0] - 540}px, ${MEP_TREO - co.top}px) scale(${nho}) rotate(-4deg)`, opacity: 1 }], { duration: ms, easing: 'cubic-bezier(.5,0,.3,1)' });
      if (coTieng()) sau(ms - 60, () => audio.playDrum(0.35));
    },

    close(event) {
      dangTiep = null;
      if (event?.item && xong && !event.practice && !event.hidden) {
        treo = [{ item: event.item, viewer: event.viewer, user: event.user, tier: event.tier }, ...treo].slice(0, CHO_TREO.length);
        veTreo();
      }
      don();
    },

    /** Người này vừa kể chuyện riêng: bỏ tên trên sân khấu, gỡ bức của họ khỏi dây. */
    hideViewer({ viewer, as }) {
      if (dangTiep && dangTiep.viewer === viewer) {
        ong.dataset.tinh = 'plain';
        $('odKhachTen').textContent = as;
        $('odLoi').textContent = 'xin chữ';
        $('odLoi').dataset.dai = 0;
        showAvatar($('odAnh'), as, '');
        if ($('odTen').textContent.startsWith('Tặng')) $('odTen').textContent = tangAi(as);
      }
      const con = treo.filter((buc) => buc.viewer !== viewer);
      if (con.length === treo.length) return;
      treo = con;
      veTreo();
    },

    idleTurn() {
      const { items, invites, tales } = theme.library;
      const chuyen = luotVang++ % 2 && tales.length ? boc('ke', tales) : null;
      const item = chuyen && items.find(({ id }) => id === chuyen.id);
      const loi = item ? chuyen.text : boc('moi', invites);
      return { ...(item && { item }), blessing: loi, meaning: item?.meaning ?? '', ttsText: loi };
    },

    /** Lúc quà tới chưa biết người tặng có chuyện buồn hay không: chỉ đèn lồng sáng lên, một tiếng trống nhỏ. */
    bigGift() {
      for (const den of document.querySelectorAll('.od-sang')) {
        den.animate([{ opacity: 0.45, transform: 'scale(1)' }, { opacity: 1, transform: 'scale(1.35)' }, { opacity: 0.45, transform: 'scale(1)' }], { duration: 1600, easing: 'ease-in-out' });
      }
      if (coTieng()) audio.playDrum(0.5);
    }
  };
}
