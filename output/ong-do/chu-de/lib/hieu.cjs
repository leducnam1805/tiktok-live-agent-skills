'use strict';

const { createMatcher, normalizeWords, stripMarks } = require('../../khung/lib/comment-text.cjs');
const { isInDistress } = require('../../khung/lib/distress.cjs');
const { guessVoice } = require('../../khung/lib/viewer-voice.cjs');
const { ITEMS, byId } = require('./chu.cjs');
const { RULES, isMourning, isHeavy, isIll, GAMBLING, NOT_GAMBLING, FORTUNE, WEALTH, INSULT, QUESTION, CODE, NEAR } = require('./tu-khoa.cjs');
const { hasPrivateInfo } = require('./rieng-tu.cjs');

/**
 * Hiểu bình luận. Thứ tự xét theo kịch bản: tang, xúc phạm, xin số và mê tín, ốm, rồi mới tới
 * xin đích danh, điều mong, chỉ nói "xin chữ". Lời tuyệt vọng do khung lo trước.
 */

// Tiếng đệm quanh lời xin. Bỏ hết mà chỉ còn tên một chữ thì là xin đích danh.
const POLITE = new Set(['ạ', 'a', 'ông', 'ong', 'đồ', 'do', 'ơi', 'oi', 'đi', 'di', 'nha', 'nhé', 'nhe', 'nhá', 'với', 'voi', 'dạ', 'da', 'cho', 'em', 'con', 'cháu', 'chau', 'mình', 'minh', 'tôi', 'toi', 'e', 'c', 'thầy', 'thay', 'xin', 'nữa', 'nua', 'một', 'mot', '1', 'chữ', 'chu', 'viết', 'viet', 'tặng', 'tang', 'giúp', 'giup', 'nào', 'nao', 'này', 'nay', 'vâng', 'bức', 'buc', 'ah', 'ơ', 'được', 'duoc', 'không', 'khong', 'ko', 'k', 'thôi', 'thoi', 'cảm', 'ơn', 'cam', 'on', 'nhiều', 'nhieu', 'ok']);
// Gõ trơn không dấu mà cũng là từ thường hoặc tên người: hỏi lại, trừ khi có "chữ" đứng trước.
const UNCLEAR = new Set(['chi', 'tin', 'can', 'hoa', 'to', 'my', 'le', 'tam', 'thanh', 'dat', 'tai', 'hoc', 'hieu', 'nhan', 'chinh', 'tri', 'thuan', 'hy', 'thien', 'liem', 'tho', 'dung', 'minh']);
const SELF = /^(?:em|con|cháu|chau|mình|minh|tôi|toi|e|c|nữa|nua)$/;
const REQUEST = /(?:^| )(?:xin|cho (?:em|con|cháu|chau|mình|minh|tôi|toi|chị|chi|anh|cô|co|chú|chu|bác|bac) (?:xin|một|mot|1|chữ|chu|bức|buc)|mong|cầu|cau|ước|uoc|muốn|muon|chữ|chu|viết (?:cho|tặng)|viet (?:cho|tang)|tặng (?:em|con)|bức|buc)(?= |$)/u;
const ASKS_FOR_CHU = /(?:^| )(?:xin(?: \S+){0,3} (?:chữ|chu)|cho(?: \S+){0,3} (?:chữ|chu)|viết(?: \S+){0,3} (?:chữ|chu)|viet(?: \S+){0,3} chu|(?:chữ|chu) (?:nha|nhé|nhe|ạ|đi|với)|xin (?:ông|ong|thầy|thay)|xin bức|xin buc|cho(?: \S+){0,2} (?:bức|buc))(?= |$)/u;
const ENGLISH = /\b(?:calligraphy|can i have|may i have|write (?:for )?me|please write)\b/i;
const GREETS = /(?:^| )(?:chúc|chuc|kính chúc|kinh chuc) (?:cụ|cu|ông|ong|thầy|thay)(?: (?:đồ|do))?(?= |$)/u;
const TURN = /(?:tới|toi|đến|den) (?:lượt )?(?:em|con|mình|minh|tôi|toi|cháu|chau|lượt|luot)(?: \S+)? (?:chưa|chua)|(?:bao giờ|bao gio|khi nào|khi nao|sắp) (?:tới|toi|đến|den) (?:lượt|luot|em|con)|(?<!cho \S+ )xin(?: chữ| chu)?(?: (?:hôm qua|hom qua|hôm trước|hom truoc|lúc nãy|luc nay|nãy|nay))? (?:rồi|roi|xong)(?= |$)(?! (?:em|con|cháu|mình) (?:đi|về|ngủ|off))|xin(?: chữ| chu)? (?:mãi|mai|hoài|hoai)(?= |$)|xin(?: chữ| chu)? sao (?:không|khong|ko|chưa|chua)|(?:sao )?(?:chưa|chua) (?:thấy|thay) (?:tên|ten|chữ|chu) (?:em|con|mình|minh)/u;

/** Hỏi cách xin: mời họ nói điều mong, không tính là một lời xin. */
const HOW = /(?:^| )(?:xin (?:chữ |chu )?(?:như thế nào|nhu the nao|thế nào|the nao|kiểu gì|kieu gi|sao vậy|sao v|sao ạ|sao a|bằng cách nào|bang cach nao)|(?:làm sao|lam sao|làm thế nào|lam the nao)(?: \S+){0,2} xin|(?:cách|cach) xin|xin (?:chữ |chu )?(?:thì |thi )?(?:làm sao|lam sao|làm thế nào|lam the nao))(?= |$)/u;
/** "xin chào", "mong cả nhà thả tim": có tiếng "xin", "mong" mà không xin gì. */
const SMALL_TALK = /(?:^| )(?:xin (?:kính )?(?:chào|chao|cảm ơn|cam on|cám ơn|phép|phep|lỗi|loi|chúc|chuc|chia sẻ|link|nhạc|nhac)|(?:mong|xin) (?:cả nhà|ca nha|mọi người|moi nguoi|các bạn|cac ban|anh chị|anh chi)(?: \S+){0,2} (?:thả|tha|tim|share|chia sẻ|follow|theo dõi|ủng hộ|ung ho|tương tác|tuong tac))(?= |$)/gu;
/** Nói về chữ của người khác hoặc bảo là không xin. */
const NOT_ASKING = /(?:^| )(?:(?<!hàng |hang )(?:không|khong|ko|chưa|chua|đừng|dung|khỏi|khoi) (?:cần |can |muốn |muon |phải |phai )?xin(?! (?:được|duoc|số|so))|(?<=^ ?|^(?:ủa|ua|có|co|thế|the) )(?:ai|bạn nào|ban nao|người ta|nguoi ta) (?:vừa |vua |mới |moi |đã |da )?xin)(?= |$)/u;
/** Xét từng vế: "làm hàng không, xin chữ" vẫn là xin. */
const notAsking = (text) => {
  const parts = String(text).split(/[,.;!?\n]+/).map(normalizeWords);
  return parts.some((part) => NOT_ASKING.test(part)) && !parts.some((part) => !NOT_ASKING.test(part) && ASKS_FOR_CHU.test(part));
};
/** "không phải chữ An, chữ Phúc cơ", "đổi chữ An sang chữ Phúc": bỏ chữ bị từ chối. */
const REJECTED = /(?:^| )(?:(?:không|khong|ko|chứ không|chu khong) (?:phải |phai |lấy |lay )?|(?:đừng|dung) (?:viết |viet |lấy |lay |cho )|(?:đổi|doi) (?:từ |tu )?)(?:chữ|chu) \S+(?= )|(?:^| )(?:chữ|chu) \S+ (?:à |ừ |a )?(?:thôi|nhầm|lộn)(?= (?:\S+ ){0,3}(?:chữ|chu) )/gu;
const PRAISE = /^(?:đẹp|dep|xấu|xau|hay|này|nay|kia|đó|đấy|ấy|là|la|trông|trong|nhìn|nhin|của|cua|ông viết|ong viet|vừa|vua|lúc|luc|viết đẹp|viet dep|viết xấu|viet xau)(?= |$)/u;
const WANTS = /(?:^| )(?:xin|cho|viết|viet|muốn|muon|mong|tặng|tang|lấy|lay)(?= |$)/u;
/** Tiếng đầu trùng tên một chữ nhưng cả cụm nghĩa khác. */
const COMPOUND = /^(?:nhân duyên|nhan duyen|hiếu học|hieu hoc|trung thu|mỹ phẩm|my pham|an ninh|tài xế|tai xe|tài khoản|tai khoan|tài liệu|tai lieu|hòa vốn|hoa von|học sinh|hoc sinh|học phí|hoc phi|thành phố|thanh pho|đạt hàng|tín dụng|tin dung|tin nhắn|tin nhan)(?= |$)/u;
/** Đi sau "chữ" mà không phải tên một chữ. */
const NOT_A_NAME = /^(?:để|de|đầu|dau|treo|về|ve|tết|tet|năm|nam|hay|đẹp|dep|xấu|xau|gì|gi|bốn|hai|ba|ý|có|co|của|cua|hán|han|nho|thư|và|va|mới|moi|cho|như|nhu|miễn|mien|rồi|roi|này|nay|đó|đấy|ấy|kia|to|nhỏ|nho|viết|viet|số|so|ký|ky|việt|tàu|tau|trung|quốc|thảo|là|la|nào|nao|thì|thi|cảm|xong|vì|vi|đi|sao|vậy|vay|thế|the|trên|tren|ở|lúc|khi|mà|ma|hợp|hop|ngắn|dài|bự|đỏ|đen|vàng|vang|khác|khac|với|voi|tặng|tang|sinh|đuổi|trúng|trung|thắng|ăn|chúc|chuc|mừng|mung|nhân|nhan)$/u;

const ITEM_WORDS = ITEMS.flatMap((item) => [item.name, ...item.alias].map((text) => {
  const words = normalizeWords(text);
  return { item, words, plain: stripMarks(words), count: words.split(' ').length, alias: text !== item.name };
})).sort((a, b) => b.count - a.count);

/** Mục có tên đứng ngay đầu chuỗi tiếng này. Gõ có dấu thì phải khớp dấu. */
function itemAt(words, plain) {
  const text = words.join(' ');
  return ITEM_WORDS.find((entry) => {
    const name = plain ? entry.plain : entry.words;
    return text === name || text.startsWith(`${name} `);
  });
}

function readNamed(words, plain) {
  for (let i = 0; i < words.length; i++) {
    const strong = ['chữ', 'chu', 'bức', 'buc'].includes(words[i]);
    if (!strong && words[i] !== 'xin') continue;
    const rest = words.slice(i + 1);
    if (rest[0] === 'là' || rest[0] === 'la') rest.shift();
    if (COMPOUND.test(rest.join(' '))) continue;
    const found = itemAt(rest, plain);
    if (!found) continue;
    if (plain && words[i] === 'chu' && rest[0] === 'can' && rest[1] === 'i') continue;
    const after = rest.slice(found.count);
    if (PRAISE.test(after.join(' ')) && !WANTS.test(words.slice(0, i).join(' ')) && words[i] !== 'xin') continue; // "chữ An đẹp quá"
    // "xin học giỏi" là điều mong, "xin lộc", "xin an khang" là đích danh.
    if (!strong && found.count === 1 && !(after.every((word) => POLITE.has(word)) && !(plain && UNCLEAR.has(found.plain)))) continue;
    return found;
  }
  // Cả câu chỉ là tên chữ, kèm tiếng đệm: "an", "phước", "ông ơi lộc đi".
  for (const entry of ITEM_WORDS) {
    const name = plain ? entry.plain : entry.words;
    const at = ` ${words.join(' ')} `.indexOf(` ${name} `);
    if (at < 0 || (plain && UNCLEAR.has(name))) continue;
    const others = ` ${words.join(' ')} `.replace(` ${name} `, ' ').trim().split(' ').filter(Boolean);
    if (others.every((word) => POLITE.has(word)) && !(entry.count === 1 && POLITE.has(name) && words.length > 1)) return entry;
  }
  return null;
}

function findRule(match, asking) {
  for (const rule of RULES) {
    if (rule.say?.some((phrase) => match.has(phrase))) return rule;
    if (asking && rule.words.some((phrase) => match.has(phrase, { singlePlain: !['pm', 'bug', 'lu', 'code'].includes(phrase) && !['thi', 'đỗ', 'đậu', 'học', 'lũ', 'bão', 'thợ', 'quán', 'tiền', 'lộc', 'giàu'].includes(phrase) }))) return rule;
  }
  // "xin chu thi", "xin chu hoc": sau lời xin thì một tiếng không dấu là đủ rõ.
  if (asking && match.plain && / (?:xin|chu|mong|cau) (?:\S+ ){0,3}thi /.test(` ${match.words} `)) return RULES.find((rule) => rule.words.includes('thi'));
  return null;
}

const CHILD_FOR = /(?:^| )(?:cho|tặng|tang|mong|cầu|cau|chúc|chuc) (?:hai |ba |2 |3 |các |cac |đứa |dua |thằng |thang )?(?:con|cháu|chau|bé|be|nhóc|nhoc|cu|đứa|dua|em bé|em be)(?! (?:xin|chữ|chu|một|mot|1|với|voi|nha|nhé|nhe|ạ|a|đi|di|hỏi|hoi|được|duoc))(?= |$)|(?:^| )(?:con|cháu|bé|be) (?:trai |gái |gai |nhà |nha |của |cua )?(?:em|tôi|toi|mình|minh|nó|no|trai|gái|gai|út|ut|nhà|nha)(?= |$)|(?:^| )(?:bé|nhóc|nhoc|cu tí|cu ti|đứa|dua|các cháu|cac chau|các con|cac con|em bé|em be)(?! (?:xin|chữ|chu|muốn|muon|cần|can|chào|chao|ơi|oi|nha|ạ|a))(?= )|(?:^| )(?:con|cháu|chau) (?:nội|noi|ngoại|ngoai|lớn|lon|nhỏ|nho|đầu|cả|bé)(?= |$)|(?:^| )(?:bé nhà|be nha|cho bé|cho be|cho cháu|cho con) (?:em|tôi|toi|mình|minh|xin)?$/u;
const SCHOOL_AGE = /(?:^| )(?:2k(?:9|1\d)|(?:[1-9]|1[0-7]|một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười|mười (?:một|hai|ba|bốn|lăm|sáu|bảy)) (?:tuổi|tuoi)|(?:[1-9]|1[0-7])t|\d+ (?:tháng tuổi|thang tuoi)|(?:sinh|sn) (?:năm |nam )?20(?:09|[12]\d)|(?:học |hoc )?(?:lớp|lop) \d{1,2}(?:[a-h]\d{0,2})?|(?:lên|len|vào|vao) (?:cấp|cap) [123]|(?:học|hoc|vào|vao|lên|len) (?:lớp|lop) (?:một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười|mot|bon|nam|sau|bay|tam|chin|muoi)|(?:học|hoc) (?:trường |truong )?(?:thcs|thpt|tiểu học|tieu hoc|mầm non|mam non|mẫu giáo|mau giao|cấp (?:1|2|3|một|hai|ba)|cap (?:1|2|3))|(?:em|con|cháu|chau|mình|minh|e) (?:(?:đang|dang|còn|con|vẫn) )?(?:là |la )?(?:học sinh|hoc sinh|hs)|(?:em|con|cháu|chau|mình|minh|e) 20(?:09|[12]\d))(?= |$)/u;
const EXAM = /(?:^| )(?:thi|đỗ|đậu|kỳ thi|ky thi)(?= |$)/u;

/** Chuyện buồn: lời nhẹ, không nêu tên. */
const SAD = ['tang', 'nang', 'om'];
/** Chính người gõ còn nhỏ tuổi. Bố mẹ xin cho con thì vẫn được gọi tên, như input spec. */
const NOT_PUPIL = /(?:^| )(?:dạy|cô giáo|co giao|thầy giáo|thay giao|giáo viên|giao vien|gia sư|gia su|phụ huynh|phu huynh|họp lớp|hop lop|hội lớp|bạn lớp|ban lop|bạn học|công ty|cong ty|quán|quan|shop|tiệm|tiem|cửa hàng|xe|vợ|vo|chồng|chong)(?= |$)|(?:lớp|lop) \d{1,2} (?:cũ|cu|ngày xưa|năm xưa)(?= |$)/u;
/** Tự nói tuổi, nói lớp thì chắc là trẻ em, dù trong câu có "xe", "quán", "cô giáo". "Quán em 5 tuổi" thì không. */
const THING_AGE = /(?:^| )(?:quán|quan|shop|tiệm|tiem|công ty|cong ty|xe|cửa hàng|cua hang)(?: (?:của|cua))?(?: (?:em|con|mình|minh|nhà em))? (?=\d+ (?:tuổi|tuoi))/gu;
const SAYS_AGE = /(?:^| )(?:em|con|cháu|chau|mình|minh|e) (?:(?:năm nay|nam nay|mới|moi|được|duoc|đang|dang|còn|học|hoc) )*(?:(?:[1-9]|1[0-7]|chín|tám|mười) (?:tuổi|tuoi)|(?:lớp|lop) (?:[1-9]|1[0-2])(?!\d))/u;
/** Người lớn kể chuyện hồi đi học. */
const FORMER = /(?:^| )(?:hồi|hồi xưa|ngày xưa|ngay xua|năm xưa|trước kia) (?:\S+ ){0,4}(?:học|lớp)|(?:học sinh|hoc sinh) (?:cũ|cu)(?= |$)|(?:lớp|lop) \d{1,2} (?:năm|nam) (?:19\d\d|200\d|201\d)(?= |$)/u;
const isPupil = (words) => SCHOOL_AGE.test(words) && !FORMER.test(words) && (!NOT_PUPIL.test(words) || SAYS_AGE.test(words.replace(THING_AGE, ' ')));
const isMinor = (words) => isPupil(words) && !CHILD_FOR.test(words);
/** Xét cả câu lẫn từng vế, vì "mẹ em mất, buồn quá" hết ý ở dấu phẩy. */
const partsOf = (raw) => [normalizeWords(raw), ...String(raw).split(/[,.;!?\n]+/).map(normalizeWords)].filter(Boolean);

/** Câu được hiện và đọc thay cho nguyên văn. null: cứ như thường. '' : không hiện, không đọc. */
function screenText({ words, raw, special, item }) {
  if (special === 'so') return '';
  if (['boi', ...SAD].includes(special)) return 'xin chữ';
  if (WEALTH.test(words) || /(?:^| )(?:sinh năm|sinh nam|sn) \d{2,4}(?= |$)/u.test(words)) return 'xin chữ';
  const child = CHILD_FOR.test(words);
  if (child || SCHOOL_AGE.test(words)) {
    const whose = child ? 'xin chữ cho con' : 'xin chữ';
    if (item) return `xin chữ ${item.name}`;
    return EXAM.test(words) ? `${whose} đi thi` : whose;
  }
  return hasPrivateInfo(raw) ? 'xin chữ' : null;
}

/** Xin hộ ai, để lời tặng nhắc đúng người. Chỉ lấy vai, không lấy tên. So với câu đã bỏ dấu. */
const FOR = '(?:cho|mong|cau|tang|chuc|mung tho)';
const MINE = '(?: (?:em|con|chau|toi|minh))?';
const SICK = '(?: (?:dang|bi|mau|moi|vua))* (?:om|benh|khoi|nam vien|nhap vien|mo|sot|khoe)';
const FOR_WHOM = [
  ['con gái nhà mình', `${FOR} (?:\\S+ )?con gai`], ['con trai nhà mình', `${FOR} (?:\\S+ )?con trai`],
  ['bé nhà mình', `${FOR} (?:em )?be(?! (?:xin|chu|mot))`],
  // Người xem hay tự xưng "con", nên chỉ tính khi nói rõ con của ai, hoặc "chữ cho con".
  ['cháu nhà mình', `${FOR} (?:cac )?(?:con|chau) (?:em|toi|minh|cai|nha|noi|ngoai|no)|(?:chu|buc) cho (?:cac )?(?:con|chau)(?! (?:xin|voi|nha|nhe|di$|a$))`],
  ['bố mẹ', `${FOR} (?:bo|ba|cha) me`], ['ông bà', `${FOR} ong ba`],
  ['mẹ', `${FOR} (?:me|ma)|(?:me|ma)${MINE}${SICK}`], ['bố', `${FOR} (?:bo|cha)|bo${MINE}${SICK}`],
  ['chồng', `${FOR} chong|chong em`], ['vợ', `${FOR} vo(?! chong)|vo (?:em|anh|toi)`], ['cả nhà', `${FOR} (?:ca nha|gia dinh)`]
].map(([who, pattern]) => [who, new RegExp(`(?:^| )(?:${pattern})(?= |$)`)]);
const FATHER = new RegExp(`(?:^| )(?:${FOR} ba(?! (?:chu|buc|nguoi|dua|cai|nam|thang|ngay|trieu))|ba${MINE}${SICK})(?= |$)`);
const GRANDMA = /(?:^| )(?:cho|mong|cầu|tặng|chúc|mừng thọ) bà(?= |$)|(?:^| )bà(?: (?:em|con|cháu|tôi|mình|nội|ngoại))?(?: (?:đang|bị|mau|mới))* (?:ốm|bệnh|khỏi|nằm viện|mổ|khỏe)/u;

function whoFor(words, plain) {
  if (GRANDMA.test(words)) return 'bà';
  const text = stripMarks(words);
  const who = FOR_WHOM.find(([, pattern]) => pattern.test(text))?.[0];
  if (who) return who;
  return FATHER.test(text) ? (plain ? 'cả nhà' : 'ba') : ''; // gõ không dấu thì "ba" có thể là bà
}
const TITLE = /^(?:dạ |ông ơi |ông đồ ơi )*(?:cho )?(cô|chú|bác)(?: \S+)? (?:xin|muốn|mong|nhờ)/u;

function readComment(clean, raw = clean) {
  // Khung cắt bình luận dài khi hiện, nhưng ý chính hay nằm cuối câu, nên đọc hiểu cả câu.
  const typed = normalizeWords(clean && clean.length < 100 ? clean : raw);
  const words = typed.replace(SMALL_TALK, ' ').replace(REJECTED, ' ').replace(/\s+/g, ' ').trim();
  const match = createMatcher(words);
  const { plain } = match;
  if (!words) return null;
  const list = words.split(' ');
  const base = (fields) => {
    const wish = { ...fields, who: whoFor(words, plain), title: TITLE.exec(words)?.[1] ?? '' };
    wish.key = [wish.special, wish.item?.id ?? wish.group ?? wish.kind].filter(Boolean).join(':');
    if (SAD.includes(wish.special)) Object.assign(wish, { anonymous: true, solemn: true }); // khung giữ lời này cho các món quà sau
    else if (isMinor(words)) wish.anonymous = true;
    wish.shown = screenText({ words, raw, special: wish.special, item: wish.item });
    return wish;
  };

  const parts = [words, ...partsOf(clean && clean.length < 100 ? clean : raw).slice(1)];
  const mourning = parts.some(isMourning);
  const heavy = !mourning && isHeavy(words);
  if (!mourning && (HOW.test(words) || notAsking(clean.length < 100 ? clean : raw) || TURN.test(words))) return null;

  const afterChu = /(?:^| )(?:chữ|chu) (?!cho )(.*)$/u.exec(words)?.[1] ?? '';
  const calledNames = /(?:^| )(?:thằng|thang|con|lão|lao|mụ|mu|đứa|dua) \S+(?: \S+)? (.*)$/u.exec(words)?.[1] ?? '';
  if (!mourning && INSULT.test(` ${afterChu.split(' ').slice(0, 2).join(' ')} `) || (!mourning && /(?:^| )(?:thằng|thang|lão|mụ|đứa|dua)(?= )/u.test(words) && INSULT.test(` ${calledNames} `))) return null;

  if (!mourning && GAMBLING.test(words) && !NOT_GAMBLING.test(words)) return base({ kind: 'wish', group: 'self', special: 'so' });
  const asking = REQUEST.test(words);
  if (!mourning && FORTUNE.test(words)) return asking || /xem|giải|cúng/u.test(words) ? base({ kind: 'wish', group: 'self', special: 'boi' }) : null;

  if (!mourning && QUESTION.test(words)) return null;
  const named = readNamed(list, plain);
  const special = mourning ? 'tang' : isIll(words) ? 'om' : heavy && named ? 'nang' : '';
  if (named) {
    const item = byId.get(named.item.id);
    return base({ kind: 'named', group: item.group, item, special });
  }
  if (mourning) return base({ kind: 'wish', group: 'peace', special });
  if (heavy && !special && asking) return base({ kind: 'wish', group: 'peace', special: 'nang' });
  if (special && (asking || /(?:^| )(?:mẹ|bố|ba|má|em|con|vợ|chồng|ông|bà|cháu|bé|me|bo|tôi|mình)(?= )/u.test(words))) return base({ kind: 'wish', group: 'health', special });

  if (GREETS.test(words) && !/(?:^| )(?:xin|chữ|chu)(?= |$)/u.test(words)) return base({ kind: 'ask', greets: true });

  const firstAfter = afterChu.split(' ')[0];
  if (CODE.has(firstAfter) && ASKS_FOR_CHU.test(words)) return base({ kind: 'wish', group: 'work', prefer: ['tai', 'thanh', 'can'], missing: true });
  if (/(?:^|\s)(?:làm|lam|nghề|nghe)\s+BA(?!\p{L})/u.test(raw)) return base({ kind: 'wish', group: 'work', prefer: ['tai', 'thanh', 'tri'] }); // BA viết hoa là nghề, "ba" là bố
  // Xin một chữ ông chưa có: "xin chữ Nghĩa", hoặc chỉ gõ "chữ lễ".
  const near = NEAR[firstAfter] ?? (plain ? Object.entries(NEAR).find(([word]) => stripMarks(word) === firstAfter)?.[1] : undefined);
  const rule = findRule(match, asking);
  const compound = COMPOUND.test(afterChu) || rule?.words.some((phrase) => afterChu.startsWith(phrase) || (plain && phrase.includes(' ') && afterChu.startsWith(stripMarks(phrase))));
  const alone = !compound && /^(?:dạ |da |ông ơi |ong oi )*(?:chữ|chu) \S+(?: (?:ạ|a|nha|nhé|nhe|đi|di|ông|ong|ơi|oi|với|voi))*$/u.test(words) && !POLITE.has(firstAfter) && !NOT_A_NAME.test(firstAfter);
  if (firstAfter && (alone || (near && !compound && ASKS_FOR_CHU.test(words) && !NOT_A_NAME.test(firstAfter)))) return base({ kind: 'ask', missing: true, prefer: near, want: firstAfter });
  if (rule) return base({ kind: 'wish', group: rule.group, prefer: rule.prefer, greets: GREETS.test(words) || undefined });

  const wantsName = /(?:viết|viet|xin|chữ|chu) (?:\S+ ){0,2}(?:tên|ten)(?= |$)/u.test(words);
  if (ASKS_FOR_CHU.test(words) || wantsName || ENGLISH.test(raw)) {
    const missing = wantsName || Boolean(!compound && firstAfter && !POLITE.has(firstAfter) && !NOT_A_NAME.test(firstAfter));
    const size = /(?:bốn|bon|4) (?:chữ|chu)/u.test(words) ? 4 : /(?:hai|2) (?:chữ|chu)/u.test(words) ? 2 : 0;
    // Kể một câu dài mà không hiểu chuyện gì: có thể là chuyện buồn nói theo cách lạ, nên không bắn pháo hoa.
    const unclear = list.filter((word) => !POLITE.has(word) && !NOT_A_NAME.test(word)).length > 3;
    return base({ kind: 'ask', missing: missing || undefined, size: size || undefined, unclear: unclear || undefined });
  }
  return null;
}

/** "em", "con nữa", "tới em chưa", "chi", "Ngọc Anh": muốn xin mà chưa rõ chữ gì. */
function isRaisingHand(clean, raw = clean) {
  const words = normalizeWords(clean || raw);
  if (!words) return false;
  if (TURN.test(words) || HOW.test(words)) return true;
  const list = words.split(' ');
  if (list.every((word) => POLITE.has(word)) && list.some((word) => SELF.test(word))) return true;
  const rest = list.filter((word) => !POLITE.has(word));
  if (rest.length === 1 && UNCLEAR.has(rest[0])) return true;
  const spelled = String(raw).trim().split(/\s+/);
  return spelled.length >= 2 && spelled.length <= 4 && spelled.every((word) => /^\p{Lu}\p{Ll}*$/u.test(word)) && guessVoice(raw) !== null;
}

const tellsSadness = (raw) => partsOf(raw).some(isMourning) || isHeavy(normalizeWords(raw)) || isIll(normalizeWords(raw));

/**
 * Câu có chuyện buồn, hoặc người gõ còn nhỏ tuổi: từ đây tới hết buổi gọi người đó là "Một bạn", dù câu không phải lời xin.
 * Chuyện buồn hay lời tuyệt vọng thì trả về lời xin nhẹ, để lượt đang chờ và quà của họ không ra lời vui.
 */
function hidesViewer(raw, { distress = false } = {}) {
  const text = String(raw ?? '');
  if (!distress && !tellsSadness(text)) return isMinor(normalizeWords(text));
  const wish = readComment(text);
  return wish?.solemn ? wish : { kind: 'wish', group: 'peace', special: 'nang', anonymous: true, solemn: true, who: '', title: '', key: 'nang:peace', shown: 'xin chữ' };
}

/** Che trước khi lưu vào máy, cho cả tên lẫn bình luận. Có chuyện riêng thì lưu nhãn thay cả câu. */
function keepText(raw) {
  const text = String(raw ?? '');
  if (isInDistress(text)) return '[đã che: lời tuyệt vọng]';
  if (tellsSadness(text)) return '[đã che: chuyện gia đình]';
  const words = normalizeWords(text);
  if (SCHOOL_AGE.test(words) && (CHILD_FOR.test(words) || isPupil(words))) return '[đã che: trẻ em]';
  if ((text.match(/\d(?:[\s.,_-]*\d)*/g) ?? []).some((run) => run.replace(/\D/g, '').length > 5)) return '[đã che: dãy số dài]';
  return hasPrivateInfo(text) ? '[đã che: địa chỉ, trường lớp hoặc họ tên]' : text;
}

module.exports = { readComment, isRaisingHand, hidesViewer, keepText };
