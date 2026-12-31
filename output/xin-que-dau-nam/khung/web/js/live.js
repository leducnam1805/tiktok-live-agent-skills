/**
 * Màn hình live 9:16 dùng chung cho mọi chủ đề.
 * Server quyết định cho gì; trang này xếp hàng, giữ nhịp từng lượt và phát tiếng.
 * Hình ảnh và lời hiện trên màn hình là của chủ đề: chu-de/web/san-khau.js.
 */
import { TurnQueue, planTurn } from './turn-queue.js';

const $ = (id) => document.getElementById(id);
const IDLE_MS = 40000;
const MAX_SPEECH_WAIT_MS = 9000;
const MAX_VOICE_WAIT_MS = 8000; // máy yếu cần chừng 1 giây để tạo 1 giây tiếng
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

if (new URLSearchParams(location.search).get('obs') === '1') document.body.classList.add('obs-mode');

const stage = $('stage9x16');
function fitStage() {
  stage.style.transform = `scale(${$('stageWrapper').clientWidth / 1080})`;
}
window.addEventListener('resize', fitStage);
fitStage();

// ---------------------------------------------------------------------------
// 1. NẠP CHỦ ĐỀ
// ---------------------------------------------------------------------------
const [theme, sceneModule] = await Promise.all([fetch('/api/theme').then((res) => res.json()), import('/chu-de/san-khau.js')]);
const { item: itemNoun } = theme.nouns;

/** Lời hiện trên màn hình khi chủ đề không soạn riêng. */
const lines = {
  points: (points) => `+${points} điểm`,
  full: (waiting) => `Đang có ${waiting} người chờ. Bạn đợi một lát rồi gõ lại nhé.`,
  heard: (item, reason) => `${reason === 'changed' ? 'Đã đổi sang' : 'Đã nhận,'} ${itemNoun} ${item.name}.`,
  doing: (item) => `Đang tới lượt bạn, ${itemNoun} ${item.name}.`,
  done: (item, greets, minutesLeft) => `Bạn đã được ${itemNoun} ${item.name}. Xin tiếp sau ${minutesLeft} phút nữa nhé.`,
  askBack: () => `Bạn muốn ${theme.nouns.ask} gì?`,
  gift: (gift) => `tặng ${gift}`,
  likes: () => 'thả tim',
  social: () => ['👋', 'vừa theo dõi hoặc chia sẻ'],
  opening: (event) => (event.type === 'turn' && !event.practice ? `${event.user} ${theme.nouns.ask}.` : event.text ?? ''),
  result: (event) => event.blessing,
  ...sceneModule.lines
};

document.title = `${theme.name} — TikTok Live 9:16`;
for (const node of document.querySelectorAll('[data-text="host"]')) node.textContent = theme.host.name;
$('speechText').textContent = theme.invite;
$('honorTitle').textContent = theme.honorTitle;
stage.classList.toggle('no-scores', !theme.showScores);
$('inputComment').value = theme.sample.comment;
$('announceTitle').hidden = !theme.announcements.length;
$('announceButtons').replaceChildren(...theme.announcements.map(({ kind, label }) => {
  const button = el('button', 'btn', label);
  button.addEventListener('click', () => callRpc('live.announce', { kind }));
  return button;
}));
$('howTo').replaceChildren(...theme.howTo.map(({ on, does, likeBar }) => {
  const row = el('li');
  row.append(el('b', '', on), ` ${does}`);
  if (likeBar) {
    const bar = el('span', 'like-bar');
    const fill = el('i');
    fill.id = 'likeFill';
    bar.append(fill);
    row.append(bar);
  }
  return row;
}));

const particles = new window.LiveParticles($('effects'), { petals: sceneModule.petals });
const audio = new window.LiveAudio({ musicUrl: sceneModule.music });
const queue = new TurnQueue();
const scene = await sceneModule.default({ $, el, stage, theme, audio, particles, showAvatar, showBanner });

function showAvatar(node, name, url) {
  node.replaceChildren();
  if (/^https:\/\//.test(url || '')) {
    const img = el('img');
    img.alt = '';
    img.src = url;
    img.onerror = () => { node.textContent = name.charAt(0).toUpperCase(); };
    node.append(img);
  } else {
    node.textContent = String(name).charAt(0).toUpperCase();
  }
}

// ---------------------------------------------------------------------------
// 2. HÀNG CHỜ, BẢNG VÀNG, TRẠNG THÁI
// ---------------------------------------------------------------------------
let renderedQueue = null;

function renderQueue() {
  $('waitingCount').textContent = String(queue.length);
  const names = queue.upcoming(scene.queueSpots ?? 6).map((event) => event.user);
  const signature = names.join('\n');
  if (signature === renderedQueue) return;
  renderedQueue = signature;
  scene.renderQueue?.(names);
}

function updateState(state) {
  if (!state) return;
  $('honorList').replaceChildren(...state.leaderboard.slice(0, 3).map((item) => {
    const row = el('li');
    row.append(el('span', '', item.title), el('b', '', item.name), el('em', '', item.points.toLocaleString('vi-VN')));
    return row;
  }));
  if ($('likeFill')) $('likeFill').style.width = `${Math.min(100, (state.likes / state.likeGoal) * 100)}%`;

  const { tiktok, settings, tts } = state;
  $('liveDot').classList.toggle('connected', tiktok.connected);
  $('liveStatusText').textContent = tiktok.connected
    ? `@${tiktok.username} · ${tiktok.viewerCount.toLocaleString('vi-VN')} người xem`
    : tiktok.connecting ? `Đang nối @${tiktok.username}` : theme.name;
  $('connectHint').textContent = tiktok.lastError
    ? `Chưa nối được: ${tiktok.lastError}`
    : tiktok.connected ? `Đang nhận bình luận từ @${tiktok.username}.` : 'Kênh phải đang phát live thì mới kết nối được.';
  $('btnToggleAutoSim').setAttribute('aria-pressed', String(Boolean(settings.autoSim)));
  $('btnToggleAutoSim').disabled = tiktok.connected || tiktok.connecting;
  $('ttsStatus').textContent = tts.ready ? '' : `Giọng đọc chưa sẵn sàng (${tts.status}). Lời thoại vẫn hiện thành chữ.`;
  renderVoices(tts, settings);
  if (typeof settings.musicVolume === 'number') setSlider('Music', settings.musicVolume);
  if (typeof settings.ttsVolume === 'number') setSlider('Tts', settings.ttsVolume);

  $('eventFeed').replaceChildren(...state.recentEvents.slice(0, 8).map((event) => el('div', '', describe(event))));
}

function describe(event) {
  switch (event.type) {
    case 'turn':
      return `${event.user} được ${itemNoun} ${event.item.name}${event.coins ? ` (${event.giftName || 'quà'}, ${event.coins} xu)` : ''}`;
    case 'changeTurn': return `${event.user} đổi sang ${itemNoun} ${event.item.name}`;
    case 'like': return `${event.user} thả ${event.count} tim`;
    case 'social': return `${event.user} theo dõi hoặc chia sẻ`;
    case 'announce': return event.title;
    case 'thanks': return event.text;
    default: return event.user || '';
  }
}

function renderVoices(tts, settings) {
  const select = $('selectVoice');
  if (document.activeElement === select) return;
  const current = settings.ttsVoice || tts.voice;
  const voices = [...new Set([...(tts.voices || []), current])];
  select.replaceChildren(...voices.map((voice) => new Option(voice, voice, false, voice === current)));
}

// ---------------------------------------------------------------------------
// 3. DIỄN MỘT LƯỢT
// ---------------------------------------------------------------------------
let performing = false;
let current = null; // lượt đang diễn
let idleTimer = 0;
let bannerTimer = 0;

function showBanner(title, ms = 4200) {
  $('bannerTitle').textContent = title;
  $('banner').classList.add('visible');
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => $('banner').classList.remove('visible'), ms);
}

/**
 * Đọc một câu. Xong khi đọc hết, hoặc sau một khoảng vừa đủ để đọc bằng mắt.
 * Đọc được hay không đều báo server ghi lại nguyên văn: read (đã đọc), late (giọng không kịp), error (lỗi giọng), off (đang tắt).
 */
async function speak(event, kind, text, prepared, readingMs, voiceWaitMs = MAX_VOICE_WAIT_MS) {
  let begun = performance.now();
  const report = (result) => {
    callRpc('live.spoken', { id: event.id, kind, user: event.practice ? '' : event.user, text, result, ago: Math.round(performance.now() - begun) });
  };
  const silent = (reason) => {
    report(reason);
    return wait(readingMs);
  };
  if (!audio.ttsEnabled) return silent('off');
  const voice = await Promise.race([prepared, wait(voiceWaitMs)]);
  if (!voice?.url) return silent(voice ? 'error' : 'late');
  begun = performance.now();
  report(await Promise.race([
    new Promise((onEnd) => audio.enqueueTts(voice.url, (played) => onEnd(played ? 'read' : 'error'))),
    wait(readingMs + MAX_SPEECH_WAIT_MS).then(() => 'read')
  ]));
}

async function perform(event) {
  const plan = planTurn(event, queue.freeWaiting, sceneModule);
  // Trong lúc làm có câu mở của nhân vật chính (cảm ơn quà, đọc hộ bình luận, lời với cả phòng) và lời người xem tự nói;
  // làm xong thì nhân vật chính nói lời tặng. Máy tạo giọng lần lượt, theo đúng thứ tự sẽ đọc.
  // Dùng giọng đang chọn, không dùng giọng lúc người đó vào hàng: đổi giọng thì lượt kế tiếp đổi ngay.
  const prepareVoice = (item, text) => (audio.ttsEnabled && text ? audio.fetchZeroTtsAudio(text, $('selectVoice').value || item.ttsVoice) : null);
  // Nhịp chậm là của nhân vật chính, người xem nói bình thường.
  const prepareAsk = (item) => (audio.ttsEnabled && item.ttsAsk ? audio.fetchZeroTtsAudio(item.ttsAsk, item.ttsAskVoice, 1) : null);
  const introReady = prepareVoice(event, event.ttsIntro);
  const askReady = Promise.resolve(introReady).then(() => prepareAsk(event));
  const replyReady = askReady.then(() => prepareVoice(event, event.ttsReply));
  const giftReady = replyReady.then(() => prepareVoice(event, event.ttsText));
  // Xong thì tạo luôn các câu của người kế tiếp; server giữ lại nên lượt sau không phải chờ.
  giftReady.then(async () => {
    const [next] = queue.upcoming(1);
    if (!next) return;
    await prepareVoice(next, next.ttsIntro);
    await prepareAsk(next);
    await prepareVoice(next, next.ttsReply);
    await prepareVoice(next, next.ttsText);
  });
  const begun = performance.now();
  const until = (mark) => wait(mark - (performance.now() - begun));
  const personal = event.type === 'turn';

  scene.open(event, plan);
  if (event.type === 'announce') showBanner(event.title);
  $('speechText').textContent = lines.opening(event);
  // Lời với cả phòng có cả phần làm để chờ giọng, nên chờ lâu hơn: đọc ba cái tên thì câu khá dài.
  const sayOpening = async () => {
    if (event.ttsIntro) await speak(event, personal ? 'intro' : 'room', event.ttsIntro, introReady, personal ? 3000 : 6000, personal ? MAX_VOICE_WAIT_MS : 15000);
    if (event.ttsAsk) await speak(event, 'ask', event.ttsAsk, askReady, 3000);
    if (event.ttsReply) await speak(event, 'reply', event.ttsReply, replyReady, 1500);
  };
  const introduced = event.ttsIntro || event.ttsAsk || event.ttsReply ? sayOpening() : null;

  await until(plan.prepare);
  scene.prepare?.(event, plan);

  await until(plan.act);
  await scene.act?.(event, plan.reveal - plan.act - 300, plan);
  if (event.item && personal && !event.practice) callRpc('live.turnDone', { id: event.id });

  await until(plan.reveal);
  scene.reveal?.(event, plan);
  if (event.item) {
    $('speechText').textContent = lines.result(event);
    if (event.points && theme.showScores) particles.spawnFloatingText(lines.points(event.points), 540, 1330, '#ffe3a1');
    if (event.tier >= 3 && !event.item.quiet && !event.calm && !event.hidden && sceneModule.petals !== false) particles.spawnPetalRain(); // quiet: chủ đề báo đây là chuyện buồn
  }
  await introduced;
  if (event.ttsText) {
    await speak(event, event.practice ? 'practice' : event.type === 'thanks' ? 'room' : 'gift', event.ttsText, giftReady, plan.leave - plan.reveal, introduced ? 12000 : undefined);
  }

  await until(plan.leave);
  scene.leave?.(event, plan);
  await wait(plan.end - plan.leave);
  scene.close(event);
}

async function runQueue() {
  if (performing) return;
  performing = true;
  clearTimeout(idleTimer);
  for (let event = queue.next(); event; event = queue.next()) {
    renderQueue();
    current = event;
    if (event.type === 'turn' && !event.practice) callRpc('live.turnStarted', { id: event.id });
    try {
      await perform(event);
    } catch (err) {
      console.error('[Live] Lỗi khi diễn một lượt:', err);
      scene.close(null);
    }
  }
  performing = false;
  current = null;
  $('speechText').textContent = theme.invite;
  scheduleIdle();
}

function enqueue(event) {
  const added = queue.add(event);
  if (!added && event.type === 'turn') {
    // Một thẻ dùng chung: lúc đông mà mỗi người một thẻ thì che hết màn hình.
    showCard('heard.full', { user: event.user, avatar: event.avatar, text: lines.full(queue.freeWaiting), ms: 7000 });
    callRpc('live.queueFull', { id: event.id });
    return;
  }
  // Tới lượt ngay thì khỏi báo. Người tặng quà đã có thẻ quà.
  if (added && performing && event.type === 'turn' && !event.coins) showHeard(event, event.ttsReply ? 'greeted' : 'new');
  renderQueue();
  runQueue();
}

/** Người xem đổi ý khi chưa tới lượt. Lỡ đã làm rồi thì thôi. */
function changeTurn(event) {
  if (!queue.change(event.replaces, event)) return;
  showHeard({ ...event, id: event.replaces }, 'changed');
  renderQueue();
}

/** Vắng khách thì chủ đề có thể tự diễn một lượt để màn hình không đứng yên. */
function scheduleIdle() {
  clearTimeout(idleTimer);
  if (!scene.idleTurn) return;
  idleTimer = setTimeout(() => {
    if (performing) return scheduleIdle();
    enqueue({
      id: `vang_${Date.now()}`, type: 'turn', practice: true, user: theme.host.name, tier: 0,
      ttsVoice: $('selectVoice').value || theme.host.voice, ...scene.idleTurn()
    });
  }, IDLE_MS);
}

// Thẻ báo hiện ngay khi có quà, tim hay lượt theo dõi, không đợi tới lượt.
const isHeard = (key) => key.startsWith('heard.');
const cards = new Map(); // khóa -> { node, timer }

/** Trang đang bị che (người trực đứng ở trang quản trị) thì giữ thẻ tới khi trang hiện lại. */
function keepCard(key, ms) {
  const card = cards.get(key);
  clearTimeout(card.timer);
  card.timer = setTimeout(() => {
    if (document.hidden) return keepCard(key, 3000);
    cards.delete(key);
    card.node.classList.add('gone');
    setTimeout(() => card.node.remove(), 400);
  }, ms);
}

function showCard(key, { viewer = '', user, avatar, icon, text, note = '', tier = 0, ms = 5000 }) {
  let card = cards.get(key);
  if (!card) {
    card = { node: el('div'), timer: 0 };
    cards.set(key, card);
    $('cards').append(card.node);
    // Chật chỗ thì bỏ thẻ cũ nhất, thẻ "đã nghe" nhường thẻ quà.
    const crowd = [...cards].slice(0, -1).sort(([a], [b]) => isHeard(b) - isHeard(a));
    for (const [old, { node, timer }] of crowd.slice(0, Math.max(0, cards.size - (theme.maxCards ?? 3)))) {
      clearTimeout(timer);
      node.remove();
      cards.delete(old);
    }
  }
  card.node.className = 'card-in';
  card.node.dataset.viewer = viewer;
  card.node.dataset.tier = tier;
  const face = el('span', 'card-face', icon || '');
  if (!icon) showAvatar(face, user, avatar);
  const words = el('div', 'card-words');
  words.append(el('b', '', user), el('span', '', text));
  card.node.replaceChildren(face, words, ...(note ? [el('span', 'card-note', note)] : []));
  keepCard(key, ms);
}

/** Báo người xem biết đã nghe, sẽ được gì và còn mấy người trước họ. */
function showHeard({ id, viewer, user, avatar, item }, reason) {
  const ahead = queue.ahead(id);
  if (ahead < 0) return;
  const before = ahead + (current && current.type === 'turn' && !current.practice ? 1 : 0);
  showCard(`heard.${id}`, {
    viewer, user, avatar, text: `${lines.heard(item, reason)} ${before ? `Còn ${before} người nữa tới lượt.` : 'Sắp tới lượt rồi.'}`, ms: 6000
  });
}

/** Người đã có lượt lại xin tiếp: nhắc họ đang ở đâu, thay vì im lặng. */
function answerRepeat({ id, viewer, user, avatar, item, greets, started, minutesLeft }) {
  if (queue.ahead(id) >= 0) return showHeard({ id, viewer, user, avatar, item }, greets ? 'greetedAgain' : 'again');
  if (!started) return;
  const text = current?.id === id ? lines.doing(item, greets) : lines.done(item, greets, minutesLeft);
  showCard(`heard.${id}`, { viewer, user, avatar, text, ms: 6000 });
}

// Tim của cả phòng dồn vào một thẻ, số tăng dần chừng nào còn người thả.
let likes = { names: new Set(), total: 0 };
function showLikes({ user, count }) {
  if (!cards.has('likes')) likes = { names: new Set(), total: 0 };
  likes.names.add(user);
  likes.total += count;
  const others = likes.names.size - 1;
  showCard('likes', {
    user: others ? `${user} và ${others} người nữa` : user, icon: '❤️', text: lines.likes(), note: `+${likes.total}`
  });
  particles.spawnHearts(Math.min(24, 4 + Math.round(count / 3)));
}

function showGift({ key, viewer, user, avatar, gift, coins, tier }) {
  showCard(`gift.${key}`, { viewer, user, avatar, text: lines.gift(gift), note: theme.showScores ? `${coins} xu` : '', tier, ms: 4000 + tier * 1500 });
  if (tier >= 4 && scene.bigGift) return scene.bigGift(key, user);
  if (tier >= 2 && theme.giftPetals) audio.playDrum(0.6 + tier * 0.1);
  else audio.playStamp();
  if (tier >= 3 && theme.giftPetals) particles.spawnPetalRain();
}

function handleEvent(event) {
  switch (event?.type) {
    case 'turn':
    case 'announce':
    case 'thanks':
      enqueue(event);
      break;
    case 'changeTurn':
      changeTurn(event);
      break;
    case 'like':
      scene.onLike?.(event);
      showLikes(event);
      if (event.full) scene.onLikeFull?.();
      break;
    case 'social': {
      const [icon, text] = lines.social();
      if (scene.onSocial) scene.onSocial(event);
      else audio.playStamp();
      showCard(`social.${event.user}`, { user: event.user, icon, text });
      break;
    }
  }
}

// ---------------------------------------------------------------------------
// 4. KẾT NỐI SERVER
// ---------------------------------------------------------------------------
let ws = null;
let rpcId = 0;
const replies = new Map();
let restored = false;

const NOTIFICATIONS = {
  'live.state': (state) => {
    if (!restored || !state.recentItems.length) {
      scene.restore?.(state.recentItems);
      restored = true;
    }
    updateState(state);
  },
  'live.event': ({ event, state }) => {
    updateState(state);
    handleEvent(event);
  },
  'live.giftReceived': showGift,
  'live.heard': answerRepeat,
  // Người này vừa kể chuyện riêng: gỡ các thẻ còn mang tên họ.
  'live.hideViewer': ({ viewer, user, as }) => {
    // Đang làm lượt của họ: đổi tên, bỏ lời có tên, và chủ đề không giữ lại món này.
    if (current?.type === 'turn' && current.viewer === viewer) {
      const told = $('speechText').textContent === lines.result(current);
      Object.assign(current, { user: as, avatar: '', hidden: true, ttsText: '' });
      if (told || $('speechText').textContent.includes(user)) $('speechText').textContent = lines.result(current);
    }
    scene.hideViewer?.({ viewer, user, as });
    for (const { node } of cards.values()) {
      const name = node.querySelector('.card-words b');
      if (!name || node.dataset.viewer !== viewer) continue;
      name.textContent = as;
      showAvatar(node.querySelector('.card-face'), as, '');
    }
  },
  'live.askBack': ({ viewer, user, avatar, text }) => showCard(`heard.${viewer || user}`, { viewer, user, avatar, text: text || lines.askBack(), ms: 7000 }),
  'live.viewerCount': ({ viewerCount }) => {
    const label = $('liveStatusText');
    label.textContent = label.textContent.replace(/· .*$/, `· ${viewerCount.toLocaleString('vi-VN')} người xem`);
  },
  'live.attentionSeen': () => {
    $('attentionList').replaceChildren();
    $('attention').hidden = true;
  },
  'live.attention': ({ user, uniqueId, comment, unsure, again }) => {
    const note = el('div', `attention${unsure ? ' is-unsure' : ''}`);
    note.append(el('b', '', `${user}${uniqueId ? ` (@${uniqueId})` : ''}`), el('span', '', comment), ...(unsure ? [el('small', '', 'Chưa chắc, bạn đọc giúp')] : []));
    note.dataset.key = `${uniqueId}|${user}|${comment}`;
    if (again && [...$('attentionList').children].some((old) => old.dataset.key === note.dataset.key)) return; // nối lại mạng thì server gửi lại
    // Câu chắc chắn luôn ở trên và không bị câu chưa chắc đẩy mất.
    const list = $('attentionList');
    list.insertBefore(note, unsure ? list.querySelector('.is-unsure') : list.firstChild);
    $('attention').hidden = false;
  },
  'tts.status': (tts) => {
    $('ttsStatus').textContent = tts.ready ? '' : `Giọng đọc: ${tts.status}.`;
    renderVoices(tts, { ttsVoice: tts.voice });
  },
  'tts.play': ({ url }) => audio.enqueueTts(url)
};

function connect() {
  ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`);
  ws.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.id !== undefined) {
      replies.get(message.id)?.(message);
      replies.delete(message.id);
      return;
    }
    NOTIFICATIONS[message.method]?.(message.params);
  };
  ws.onclose = () => {
    for (const reply of replies.values()) reply({ error: { message: 'Mất kết nối tới server' } });
    replies.clear();
    setTimeout(connect, 2000);
  };
}

function callRpc(method, params = {}) {
  if (ws?.readyState !== WebSocket.OPEN) return Promise.resolve({ error: { message: 'Chưa kết nối được server' } });
  const id = ++rpcId;
  return new Promise((resolve) => {
    replies.set(id, resolve);
    ws.send(JSON.stringify({ jsonrpc: '2.0', id, method, params }));
  });
}

// ---------------------------------------------------------------------------
// 5. BẢNG ĐIỀU KHIỂN
// ---------------------------------------------------------------------------
function unlockAudio() {
  audio.ensureContext();
  $('btnUnlockAudio').textContent = 'Âm thanh đã bật';
  $('btnUnlockAudio').classList.remove('primary');
}
window.addEventListener('pointerdown', unlockAudio, { once: true });
if (document.body.classList.contains('obs-mode')) unlockAudio(); // OBS không có thao tác bấm chuột

function setSlider(kind, volume) {
  const percent = Math.round(volume * 100);
  if (document.activeElement !== $(`slider${kind}Vol`)) $(`slider${kind}Vol`).value = percent;
  $(`val${kind}Vol`).textContent = `${percent}%`;
  audio[`set${kind}Volume`](volume);
}
setSlider('Music', audio.bgBaseVolume);
setSlider('Tts', audio.ttsVolume);
setSlider('Sfx', audio.sfxVolume);
for (const kind of ['Music', 'Tts', 'Sfx']) {
  const slider = $(`slider${kind}Vol`);
  slider.addEventListener('input', () => setSlider(kind, slider.value / 100));
  if (kind !== 'Sfx') {
    slider.addEventListener('change', () => callRpc('live.updateSettings', { [`${kind.toLowerCase()}Volume`]: slider.value / 100 }));
  }
}

function toggle(id, read, write) {
  const button = $(id);
  button.setAttribute('aria-pressed', String(read()));
  button.addEventListener('click', () => {
    write(!read());
    button.setAttribute('aria-pressed', String(read()));
  });
}
toggle('btnToggleTts', () => audio.ttsEnabled, (on) => { audio.ttsEnabled = on; });
toggle('btnToggleSfx', () => audio.sfxEnabled, (on) => audio.setSfxEnabled(on));
toggle('btnToggleMusic', () => audio.bgMusicEnabled, (on) => {
  audio.bgMusicEnabled = on;
  if (on) audio.startMusic();
  else audio.stopMusic();
});
$('selectVoice').addEventListener('change', (event) => callRpc('live.updateSettings', { ttsVoice: event.target.value }));

$('btnConnectTikTok').addEventListener('click', async () => {
  const username = $('inputTikTokUser').value.trim();
  if (!username) return $('inputTikTokUser').focus();
  const reply = await callRpc('live.connect', { username });
  if (reply.error) $('connectHint').textContent = `Chưa nối được: ${reply.error.message}`;
});

const tester = () => {
  const user = $('inputName').value.trim() || 'Minh';
  return { user, uniqueId: `thu.${user}` };
};
$('btnAsk').addEventListener('click', async () => {
  // Mỗi lần thử là một người khác, để không vướng giới hạn một lượt trong 10 phút.
  const reply = await callRpc('live.comment', {
    user: tester().user, uniqueId: `thu.${Date.now()}`, comment: $('inputComment').value
  });
  $('askHint').textContent = reply.error?.message ||
    reply.result?.refused || (reply.result ? `Được ${itemNoun} ${reply.result.event.item.name}.` : `Câu này không phải lời ${theme.nouns.ask} nên không chiếm lượt.`);
});
$('btnClearAttention').addEventListener('click', () => callRpc('live.attentionSeen'));
$('btnLike').addEventListener('click', () => callRpc('live.like', { ...tester(), count: 50 }));
$('btnFollow').addEventListener('click', () => callRpc('live.social', tester()));
for (const button of document.querySelectorAll('[data-coins]')) {
  button.addEventListener('click', () => callRpc('live.gift', {
    ...tester(), comment: $('inputComment').value, coins: Number(button.dataset.coins), giftName: 'Quà thử'
  }));
}
$('btnToggleAutoSim').addEventListener('click', (event) => {
  callRpc('live.setAutoSim', { enabled: event.currentTarget.getAttribute('aria-pressed') !== 'true' });
});

renderQueue();
scheduleIdle();
connect();
