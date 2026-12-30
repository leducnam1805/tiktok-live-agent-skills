'use strict';

/**
 * Đoán giọng nữ hay nam cho người xem từ tên hiển thị, để bình luận được đọc bằng giọng hợp với họ.
 * Bộ giọng chia thành nhóm nữ và nhóm nam, mỗi người xem nhận ngẫu nhiên một giọng trong nhóm của mình.
 * Chỉ đoán khi tên là tên người và đủ rõ. Biệt danh, tên shop, tên dùng cho cả hai giới thì trả về null,
 * và nhân vật chính đọc hộ bình luận đó.
 */
// Giới tính theo nhãn của ZeroTTS (voices/index.json). Giọng tự thêm sau này cần ghi vào đây mới được chọn.
const VOICE_GROUPS = {
  female: ['baotrang', 'hamy', 'kimoanh', 'maichi'],
  male: ['giahuy', 'nhatphong', 'quangminh', 'tiendat', 'huuduc']
};

/**
 * @param {string} name tên người xem
 * @param {{voices?: string[], except?: string[], current?: string, previous?: string}} options
 *   voices: giọng đang có trên máy; except: giọng của nhân vật chính và giọng đã bỏ chọn;
 *   current: giọng người này đang giữ; previous: giọng của người ngay trước
 * @returns {string} rỗng khi tên không rõ hoặc nhóm không còn giọng nào
 */
function pickVoice(name, { voices, except = [], current = '', previous = '' } = {}, random = Math.random) {
  const group = VOICE_GROUPS[guessVoice(name)] || [];
  const usable = group.filter((voice) => !except.includes(voice) && (!voices || voices.includes(voice)));
  if (usable.includes(current)) return current;
  const fresh = usable.filter((voice) => voice !== previous); // hai người liền nhau nên khác giọng
  const from = fresh.length ? fresh : usable;
  return from[Math.floor(random() * from.length)] || '';
}

const words = (text) => text.trim().split(/\s+/);

const FEMALE = words(`lan hoa huệ cúc đào mai hương hường hằng nga nhung nhi ngân nguyệt loan liên liễu ly my mỹ na nương oanh phượng quyên quỳnh
  sen sương thảo thắm thoa thơ thư thúy thuý thùy thuỳ thủy thuỷ tiên trang trâm trinh trúc tuyết tuyền uyên vân vy vi yến ánh bích chi diễm diệu dung duyên
  hân huyền kiều lệ nhã như thi thu thục trà khuê miên`);
const MALE = words(`hùng dũng cường tuấn hưng huy long lâm nam sơn thắng thành tiến toàn trung trường tùng việt vinh vũ quân quang quốc quyết phúc phong phát phú
  phước nhân nghĩa mạnh lộc luân lực lợi khoa khôi khải khang kiên kiệt hậu hiếu hiệp hoàng hào hải huân đức đạt đông đại định duy danh cảnh bách bằng bắc công
  chiến chương chính thái thiện thịnh thông thuận thế tín tài tân tấn trí triết trọng trực tường sang nhật bảo hiển đăng lập lương sỹ sĩ thạch thọ tuân tuyên vượng
  trình triều nghị`);
// Dùng cho cả hai giới, chỉ đoán được khi chữ đệm đứng trước nói rõ.
const EITHER = words(`anh minh linh an bình khánh ngọc hồng hạnh thanh tâm tú hà giang dương châu phương xuân nguyên kỳ hiền hòa hoà lam diệp ninh hoài quý vỹ ân
  đan mẫn thiên trân thương yên`);
const FEMALE_MIDDLE = words(`thị lan mai thùy thuỳ thúy thuý thủy thuỷ thu phương quỳnh vân diệu mỹ kiều bích tuyết trúc huyền hương yến cẩm ánh tố như nhã thảo trâm
  uyên châu lệ diễm thục mộng băng nguyệt`);
const MALE_MIDDLE = words('văn đức tuấn quang hữu mạnh duy hùng quốc thế đình trọng tiến việt công chí đăng huy sỹ viết tùng sơn trung bá thành trường đắc khắc');
const FEMALE_PAIRS = ['ngọc anh', 'ngọc hà', 'ngọc linh', 'ngọc châu', 'kim anh', 'kim ngọc', 'vân anh', 'hà anh', 'hồng hạnh', 'hồng ngọc', 'bảo ngọc', 'bảo châu',
  'minh châu', 'minh ngọc', 'khánh linh', 'khánh ngọc', 'thanh hà'];
const SURNAMES = words(`nguyễn trần lê phạm huỳnh phan võ đặng bùi đỗ hồ ngô đoàn trịnh đinh phùng trương lý vương tô tạ tăng quách lưu triệu chu tống la cao
  nghiêm thân khổng doãn lại mạc bạch đàm từ tôn`);
const LAST_SURNAMES = new Set(words('nguyễn trần lê phạm huỳnh phan võ đặng bùi đỗ hồ ngô đoàn trịnh đinh phùng trương'));
const OTHER_MIDDLES = ['gia', 'kim'];

// Tên gọi theo vai: "Mẹ Bống", "Chú Tư". Chữ sau nằm trong AFTER_TITLE thì không phải một người: "Mẹ và bé", "Cô đơn".
const FEMALE_TITLES = new Set(['chị', 'cô', 'mẹ', 'dì', 'bà', 'nàng', 'vợ']);
const MALE_TITLES = new Set(['chú', 'ông', 'bố', 'cậu', 'chàng']);
const AFTER_TITLE = new Set(['em', 'đơn', 'và', 'nà', 'bà', 'mẹ', 'chồng', 'nội', 'ngoại', 'tiên', 'chủ', 'đồ', 'bầu', 'trùm']);
const NOT_A_PERSON = new Set(words('shop store quán tiệm spa mart salon nail studio bán sỉ lẻ sale hàng phẩm fanpage team clb hội nhóm'));
const DECORATION = new Set(['cute', 'official', 'real', 'tv', 'vlog', 'tiktok', 'xinh', 'đẹp']);

const strip = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');

/** Bảng chữ -> 'female' | 'male' | null. Chữ nằm ở hai nhóm, như "dung" của Dung và Dũng, thì thành null. */
function table(groups, key = (word) => word) {
  const map = new Map();
  for (const [voice, list] of groups) {
    for (const word of list) {
      const name = key(word);
      map.set(name, map.has(name) && map.get(name) !== voice ? null : voice);
    }
  }
  return map;
}
function buildTables(key) {
  const given = table([['female', FEMALE], ['male', MALE], [null, EITHER]], key);
  const middle = table([['female', FEMALE_MIDDLE], ['male', MALE_MIDDLE]], key);
  return {
    given,
    middle,
    pairs: new Set(FEMALE_PAIRS.map(key)),
    lastSurnames: new Set([...LAST_SURNAMES].map(key)),
    known: new Set([...given.keys(), ...middle.keys(), ...[...SURNAMES, ...OTHER_MIDDLES].map(key)]),
    female: key('thị'),
    male: key('văn')
  };
}
const ACCENTED = buildTables((word) => word);
const PLAIN = buildTables(strip); // tên gõ không dấu: "Tuan Anh"

/** @returns {'female'|'male'|null} */
function guessVoice(name) {
  const parts = String(name || '').normalize('NFC')
    .replace(/(\p{Ll})(\p{Lu})/gu, '$1 $2')
    .toLowerCase().replace(/[^\p{L}\p{M}]+/gu, ' ').trim().split(' ')
    .filter((word) => word && !DECORATION.has(word));
  if (!parts.length || parts.length > 5 || parts.some((word) => NOT_A_PERSON.has(word))) return null;

  if (parts.length > 1 && !AFTER_TITLE.has(parts[1])) {
    if (FEMALE_TITLES.has(parts[0])) return 'female';
    if (MALE_TITLES.has(parts[0])) return 'male';
  }

  const joined = parts.join(' ');
  const { given, middle, pairs, lastSurnames, known, female, male } = joined === strip(joined) ? PLAIN : ACCENTED;
  // Có một chữ không phải tên người, như "Nắng Mai" hay "Xe Máy Hùng", thì không đoán.
  if (!parts.every((word) => known.has(word))) return null;
  while (parts.length > 1 && lastSurnames.has(parts.at(-1))) parts.pop(); // "Hương Nguyễn"

  const before = parts.slice(0, -1);
  if (before.includes(female)) return 'female';
  if (pairs.has(parts.slice(-2).join(' '))) return 'female';
  if (before.includes(male) && middle.get(male)) return 'male';
  return given.get(parts.at(-1)) ?? (before.length ? middle.get(before.at(-1)) : null) ?? null;
}

module.exports = { VOICE_GROUPS, guessVoice, pickVoice };
