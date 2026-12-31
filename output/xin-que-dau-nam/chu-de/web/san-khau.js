/**
 * Sân khấu Rút thẻ đầu năm: hiên nhà ngày xuân, Rùa Xuân ôm ống tre.
 * Một lượt: người xin tới trước hiên, rùa nghiêng đầu, lắc ống, một thẻ tre rơi ra, hiện lời chúc, thẻ lên giá, bộ đếm tăng một.
 * Thẻ dịu (event.item.gentle, event.hidden, event.calm): rùa cúi đầu, không cánh hoa, không chuông.
 * Mọi tên và chữ của người xem đưa vào bằng textContent hoặc el(...).
 */
const KHOA_DEM = 'rx-dem-the';
const MAX_KE = 5;
const TOI_KE = { x: 650, y: 1414 }; // tâm ô đầu tiên trên giá, toạ độ khung 1080x1920
const TAM_THE = { x: 540, y: 625 }; // tâm thẻ lớn

export const lines = {
  full: (waiting) => `Đang có ${waiting} người chờ. Bạn đợi một lát rồi gõ lại nhé.`,
  heard: (_item, reason) => (reason === 'changed' ? 'Mình đổi lại rồi.' : 'Mình nghe rồi.'),
  doing: () => 'Mình đang lắc ống cho bạn.',
  done: (item, _greets, minutesLeft) => `Bạn đã nhận ${item.name}. Xin tiếp sau ${minutesLeft} phút nữa nhé.`,
  askBack: () => 'Bạn muốn rút thẻ không? Gõ rút thẻ nhé.',
  social: () => ['🌱', 'vừa theo dõi hoặc chia sẻ'],
  opening: (event) => (event.type === 'turn' && !event.practice ? `${event.user} xin thẻ.` : event.text ?? ''),
  result: (event) => (event.hidden ? event.blessing ?? '' : event.blessing ?? event.text ?? '')
};

export const petals = false; // cánh mai tự thả ở reveal, không dùng mưa cánh hoa của khung

const homNay = () => new Date().toLocaleDateString('sv-SE');

export default async function createScene({ $, el, theme, audio, showAvatar }) {
  const goc = $('rxHien');
  const rua = $('rxRua');
  const the = $('rxThe');
  const roi = $('rxRoi');

  // --- Mọi hẹn giờ và chuyển động của một lượt ghi lại để dọn được hết ---
  const hen = new Set();
  const dong = new Set();
  let giaiAct = null; // hàm kết thúc phần act đang chờ
  let dangLac = false;
  let xong = false; // thẻ đã hiện ra
  let daKe = false; // thẻ đã lên giá
  let dangTiep = null;

  function sau(ms, viec) {
    const id = setTimeout(() => { hen.delete(id); viec(); }, ms);
    hen.add(id);
  }
  function chay(node, frames, options) {
    const anim = node.animate(frames, { fill: 'both', ...options });
    dong.add(anim);
    return anim;
  }
  const dat = (tinh) => { goc.dataset.rua = tinh; };

  const diu = (event) => Boolean(event?.item?.gentle || event?.hidden || event?.calm || event?.anonymous);
  const kin = (event) => Boolean(event?.hidden || event?.calm || event?.anonymous || event?.user === 'Một bạn');
  const choKhach = (event) => event?.type === 'turn' && !event.practice;

  // --- Âm thanh tự tạo, chỉ khi người trực đã bật tiếng ---
  const coTieng = () => audio.sfxEnabled && audio.ctx?.state === 'running';
  function nghe(ham) {
    if (!coTieng()) return;
    try { ham(audio.ctx, audio.sfxGain || audio.ctx.destination); } catch (_) { /* tiếng lỗi thì thôi */ }
  }
  function tiengThe(manh = 1) {
    nghe((ctx, ra) => {
      const bay = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(820 + Math.random() * 520, bay);
      osc.frequency.exponentialRampToValueAtTime(360, bay + 0.05);
      gain.gain.setValueAtTime(0.0001, bay);
      gain.gain.linearRampToValueAtTime(0.14 * manh, bay + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, bay + 0.08);
      osc.connect(gain);
      gain.connect(ra);
      osc.onended = () => { osc.disconnect(); gain.disconnect(); };
      osc.start(bay);
      osc.stop(bay + 0.1);
    });
    if (coTieng()) audio.playRustle({ duration: 0.05, frequency: 2400 + Math.random() * 900, q: 1.1, volume: 0.09 * manh });
  }
  function tiengChuong() {
    nghe((ctx, ra) => {
      const bay = ctx.currentTime;
      for (const [tan, lon, dai] of [[1568, 0.07, 1.5], [2349, 0.035, 1.0], [3136, 0.015, 0.6]]) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = tan;
        gain.gain.setValueAtTime(0.0001, bay);
        gain.gain.linearRampToValueAtTime(lon, bay + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, bay + dai);
        osc.connect(gain);
        gain.connect(ra);
        osc.onended = () => { osc.disconnect(); gain.disconnect(); };
        osc.start(bay);
        osc.stop(bay + dai + 0.05);
      }
    });
  }
  /** Thẻ tre lách cách trong lúc lắc: mỗi tiếng hẹn tiếng sau, dừng khi hết lắc. */
  function lachCach(nhe) {
    if (!dangLac) return;
    tiengThe(nhe ? 0.45 : 1);
    sau((nhe ? 300 : 150) + Math.random() * 120, () => lachCach(nhe));
  }

  // --- Chữ vừa khung ---
  function vuaNgang(node, co, toiThieu = 26) {
    let c = co;
    node.style.fontSize = `${c}px`;
    while (c > toiThieu && node.scrollWidth > node.clientWidth) { c -= 2; node.style.fontSize = `${c}px`; }
  }
  function vuaCao(node, co, toiThieu = 26) {
    let c = co;
    node.style.fontSize = `${c}px`;
    while (c > toiThieu && node.scrollHeight > node.clientHeight) { c -= 2; node.style.fontSize = `${c}px`; }
  }

  // --- Bộ đếm: chỉ tăng khi rùa phát thẻ ở reveal, giữ qua tải lại trang ---
  let dem = 0;
  let ngayDem = homNay();
  let luuDuoc = true;
  function docDem() {
    try {
      const v = JSON.parse(localStorage.getItem(KHOA_DEM) || 'null');
      return v && v.ngay === homNay() && Number.isInteger(v.n) && v.n >= 0 ? Math.min(v.n, 99999) : 0;
    } catch (_) {
      luuDuoc = false;
      return 0;
    }
  }
  function ghiDem() {
    try { localStorage.setItem(KHOA_DEM, JSON.stringify({ ngay: ngayDem, n: dem })); } catch (_) { luuDuoc = false; }
  }
  function veDem(nay) {
    const so = $('rxDemSo');
    so.textContent = String(dem);
    so.classList.remove('rx-nay');
    if (nay) { void so.offsetWidth; so.classList.add('rx-nay'); }
  }
  function tangDem() {
    if (ngayDem !== homNay()) { ngayDem = homNay(); dem = 0; }
    dem = Math.min(99999, dem + 1);
    ghiDem();
    veDem(true);
  }
  dem = docDem();
  veDem(false);

  // --- Giá thẻ ---
  let ke = []; // mới nhất đứng đầu
  let dauKe = '';
  function veKe(moi) {
    const dau = ke.map((t) => `${t.name}|${t.viewer}`).join(';');
    if (!moi && dau === dauKe) return;
    dauKe = dau;
    $('rxKe').replaceChildren(...ke.map((t, i) => {
      const node = el('div', `rx-ke-the${moi && i === 0 ? ' rx-moi' : ''}`);
      node.style.left = `${i * 56}px`;
      node.style.transform = `rotate(${(i % 2 ? 1 : -1) * (2 + i)}deg)`;
      if (t.gentle) node.dataset.diu = '';
      return node;
    }));
  }
  function themKe(event) {
    if (daKe || !event?.item || !choKhach(event) || kin(event)) return;
    daKe = true;
    ke = [{ name: event.item.name, gentle: Boolean(event.item.gentle), viewer: event.viewer ?? '' }, ...ke].slice(0, MAX_KE);
    veKe(true);
  }

  // --- Cánh mai và tim nhỏ ---
  function canhMai() {
    const rai = $('rxRai');
    for (let i = 0; i < 10; i++) {
      const canh = el('i');
      canh.style.left = `${300 + Math.random() * 480}px`;
      canh.style.top = `${330 + Math.random() * 60}px`;
      rai.append(canh);
      const ngang = (Math.random() - 0.5) * 220;
      const anim = chay(canh, [
        { transform: 'translate(0, 0) rotate(0deg)', opacity: 0 },
        { opacity: 1, offset: 0.15 },
        { transform: `translate(${ngang}px, 380px) rotate(${(Math.random() - 0.5) * 540}deg)`, opacity: 0 }
      ], { duration: 2600 + Math.random() * 1400, delay: Math.random() * 700, easing: 'ease-in' });
      anim.onfinish = () => { canh.remove(); dong.delete(anim); };
    }
  }
  function timNho() {
    const tim = $('rxTim');
    if (tim.children.length >= 6) return;
    const hat = el('span', '', '♥');
    hat.style.left = `${560 + Math.random() * 200}px`;
    hat.style.top = '1090px';
    tim.append(hat);
    const anim = chay(hat, [
      { transform: 'translate(0, 0) scale(.6)', opacity: 0 },
      { opacity: 1, offset: 0.2 },
      { transform: `translate(${(Math.random() - 0.5) * 80}px, -260px) scale(1)`, opacity: 0 }
    ], { duration: 1900, easing: 'ease-out' });
    anim.onfinish = () => { hat.remove(); dong.delete(anim); };
  }

  // --- Dọn sạch, gọi được ở mọi lúc, kể cả khi lượt trước hỏng giữa chừng ---
  function don() {
    const dangDoi = giaiAct;
    giaiAct = null;
    dangLac = false;
    for (const id of hen) clearTimeout(id);
    hen.clear();
    for (const anim of dong) { anim.onfinish = null; anim.cancel(); }
    dong.clear();
    dangDoi?.();
    delete goc.dataset.rua;
    delete goc.dataset.diu;
    delete goc.dataset.khach;
    the.style.visibility = 'hidden';
    $('rxRai').replaceChildren();
    $('rxTim').replaceChildren();
    $('rxKhachTen').textContent = '';
    $('rxLoi').textContent = '';
    $('rxKhachAnh').replaceChildren();
    $('rxTheTen').textContent = '';
    $('rxTheChuc').textContent = '';
    $('rxTheViec').replaceChildren();
    $('rxTheNguoi').textContent = '';
    dangTiep = null;
    xong = false;
    daKe = false;
  }

  /** Chữ trên thẻ lớn. */
  function dienThe(event) {
    const { item } = event;
    const chuc = event.blessing || item.blessing || '';
    const viec = event.meaning || item.meaning || '';
    $('rxTheTen').textContent = item.name;
    vuaNgang($('rxTheTen'), 84, 44);
    $('rxTheChuc').textContent = chuc;
    vuaCao($('rxTheChuc'), 38);
    $('rxTheViec').replaceChildren(...(viec ? [el('b', '', 'Việc nhỏ: '), document.createTextNode(viec)] : []));
    vuaCao($('rxTheViec'), 32);
    nguoiThe(event);
  }
  function nguoiThe(event) {
    const ai = !choKhach(event) ? 'Rùa gửi cả nhà' : kin(event) ? 'Gửi một bạn' : `Gửi ${event.user}`;
    $('rxTheNguoi').textContent = ai;
    vuaNgang($('rxTheNguoi'), 32);
  }

  // --- Lúc vắng: lần lượt rút thẻ và mời, hết vòng mới lặp ---
  const tui = {};
  function boc(ten, kho) {
    if (!tui[ten]?.length) tui[ten] = kho.map((_, i) => i).sort(() => Math.random() - 0.5);
    return kho[tui[ten].pop()];
  }
  let luotVang = 0;
  const MOI = 'Ai muốn một thẻ thì gõ rút thẻ nhé.';

  return {
    queueSpots: 3,
    renderQueue: (names) => $('rxCho').replaceChildren(...names.map((name) => el('li', '', name))),

    restore(recent) {
      dem = docDem();
      if (!luuDuoc) dem = Math.max(dem, Math.min(recent.length, 99));
      veDem(false);
      ke = recent.filter((t) => t?.name && t.user !== 'Một bạn').slice(0, MAX_KE).map((t) => ({ name: t.name, gentle: Boolean(t.gentle), viewer: t.viewer ?? '' }));
      veKe(false);
    },

    open(event) {
      don();
      if (diu(event)) goc.dataset.diu = '';
      if (choKhach(event)) {
        dangTiep = event;
        showAvatar($('rxKhachAnh'), event.user, event.avatar);
        $('rxKhachTen').textContent = event.user;
        vuaNgang($('rxKhachTen'), 30);
        const loi = String(event.wish || event.comment || 'xin thẻ').slice(0, 90);
        $('rxLoi').textContent = loi;
        vuaCao($('rxLoi'), 30);
        goc.dataset.khach = '';
      }
      if (event.item) dat(diu(event) ? 'cui-xong' : 'nhin');
      else if (event.practice) dat('lau');
    },

    prepare(event) {
      if (!event.item) return;
      dangLac = true;
      dat(diu(event) ? 'cui' : 'lac');
      lachCach(diu(event));
    },

    act(event, ms) {
      if (!event.item) return undefined;
      const tronLac = ms * 0.42;
      return new Promise((resolve) => {
        giaiAct = resolve;
        sau(tronLac, () => {
          dangLac = false;
          dat(diu(event) ? 'cui-xong' : 'nhin');
          const dai = Math.max(700, ms * 0.58 - 120);
          chay(roi, [
            { transform: 'translate(0, 50px) rotate(0deg)', opacity: 0 },
            { transform: 'translate(0, -6px) rotate(-6deg)', opacity: 1, offset: 0.1 },
            { transform: 'translate(-34px, -170px) rotate(-60deg)', opacity: 1, offset: 0.32 },
            { transform: 'translate(-50px, 200px) rotate(52deg)', opacity: 1, offset: 0.7, easing: 'ease-out' },
            { transform: 'translate(-34px, 180px) rotate(86deg)', opacity: 1, offset: 0.82 },
            { transform: 'translate(-44px, 204px) rotate(72deg)', opacity: 1 }
          ], { duration: dai, easing: 'ease-in-out' });
          sau(dai * 0.7, () => tiengThe(diu(event) ? 0.5 : 0.9));
          sau(dai * 0.82, () => tiengThe(0.45));
        });
        sau(ms, () => { giaiAct = null; resolve(); });
      });
    },

    reveal(event) {
      if (!event.item) return;
      xong = true;
      dienThe(event);
      the.style.visibility = 'visible';
      chay(the, [
        { transform: 'translate(0, 560px) scale(.18) rotate(72deg)', opacity: 0 },
        { transform: 'translate(0, 0) scale(1.04) rotate(-1deg)', opacity: 1, offset: 0.7 },
        { transform: 'none', opacity: 1 }
      ], { duration: 720, easing: 'cubic-bezier(.2, .8, .3, 1)' });
      chay(roi, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 260 });
      dat(diu(event) ? 'cui-xong' : 'vui');
      if (event.type === 'turn' && !event.practice) tangDem();
      if (!diu(event)) sau(500, canhMai);
    },

    leave(event, plan) {
      goc.removeAttribute('data-khach');
      if (!event.item || !xong) return;
      const ms = Math.max(300, Math.min(900, plan.end - plan.leave - 60));
      if (!diu(event)) dat('');
      if (choKhach(event) && !kin(event)) {
        chay(the, [
          { transform: 'none', opacity: 1 },
          { transform: `translate(${TOI_KE.x - TAM_THE.x}px, ${TOI_KE.y - TAM_THE.y}px) scale(.1) rotate(8deg)`, opacity: 1, offset: 0.9 },
          { transform: `translate(${TOI_KE.x - TAM_THE.x}px, ${TOI_KE.y - TAM_THE.y}px) scale(.1) rotate(8deg)`, opacity: 0 }
        ], { duration: ms, easing: 'cubic-bezier(.5, 0, .3, 1)' });
        sau(ms - 40, () => {
          themKe(event);
          if (!diu(event)) tiengChuong();
        });
      } else {
        chay(the, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-24px) scale(.96)', opacity: 0 }], { duration: ms, easing: 'ease-in' });
      }
    },

    close(event) {
      if (event?.item && xong) themKe(event);
      don();
    },

    /** Người này vừa kể chuyện riêng: bỏ tên, rùa cúi đầu, gỡ thẻ của họ khỏi giá. */
    hideViewer({ viewer, as }) {
      if (dangTiep && dangTiep.viewer === viewer) {
        dangTiep = { ...dangTiep, hidden: true };
        $('rxKhachTen').textContent = as;
        $('rxLoi').textContent = 'xin thẻ';
        showAvatar($('rxKhachAnh'), as, '');
        goc.dataset.diu = '';
        if (!dangLac) dat('cui-xong');
        if (xong) nguoiThe(dangTiep);
      }
      const con = ke.filter((t) => t.viewer !== viewer);
      if (con.length === ke.length) return;
      ke = con;
      veKe(false);
    },

    /** Vắng khách: lúc thì rùa tự rút một thẻ đọc cho cả phòng, lúc thì lau ống tre và mời. */
    idleTurn() {
      const { items = [], invites = [] } = theme.library ?? {};
      const thuong = items.filter((t) => !t.gentle);
      const luot = luotVang++;
      if (luot % 2 === 0 && thuong.length) {
        const item = boc('the', thuong);
        const doc = `${String(item.blessing).replace(/[.!\s]+$/, '')}. ${MOI}`;
        return { item, blessing: item.blessing, meaning: item.meaning ?? '', text: `Mình rút được ${item.name}. ${MOI}`, ttsText: doc.length <= 160 ? doc : String(item.blessing) };
      }
      const moi = invites.length ? boc('moi', invites) : MOI;
      return { text: moi, blessing: moi, ttsText: moi };
    },

    /** Tim chỉ hiện vài trái nhỏ bay lên, không đếm, không đổi cảnh. */
    onLike() {
      if (!goc.hasAttribute('data-diu')) timNho();
    },

    /** Quà đang tắt: không có cảnh quà. */
    bigGift() {}
  };
}
