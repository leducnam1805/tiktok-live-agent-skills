'use strict';

const { normalizeWords, createMatcher, stripMarks } = require('./comment-text.cjs');

/**
 * Nhận ra lời tuyệt vọng. Chủ đề nào cũng dùng: người trực live được báo ngay,
 * và lời đó không bao giờ hiện hay đọc lên màn hình.
 */
const PHRASES = ['không muốn sống', 'muốn chết', 'không muốn cố nữa', 'không muốn tồn tại', 'muốn tự tử', 'tự tử', 'tự sát',
  'chán sống', 'muốn biến mất', 'không thiết sống', 'kết thúc cuộc đời', 'không còn muốn sống', 'sống không nổi',
  'tuyệt vọng', 'không thiết gì nữa', 'chẳng thiết gì nữa', 'sống mệt quá', 'em cắt tay', 'con cắt tay', 'cắt cổ tay', 'rạch tay', 'tự làm đau mình',
  'uống thuốc sâu', 'uống thuốc trừ sâu', 'uống thuốc chuột', 'uống thuốc ngủ rồi', 'uống hết thuốc', 'uống cả vỉ thuốc', 'nhảy cầu', 'nhảy lầu', 'muốn buông xuôi', 'mệt mỏi với cuộc sống', 'mệt mỏi với cuộc đời',
  'muốn đi theo mẹ', 'muốn đi theo ba', 'muốn đi theo bố', 'muốn theo mẹ', 'muốn theo ba', 'muốn giải thoát', 'không muốn thức dậy nữa',
  'treo cổ', 'tuyệt mệnh', 'ngủ mãi không dậy', 'chẳng để làm gì nữa', 'không để làm gì nữa', 'chết đi cho', 'chết cho xong', 'chết quách', 'sống làm gì nữa', 'gánh nặng cho',
  'chết cho rồi', 'sống chi cho khổ', 'sống làm chi', 'sống để làm gì', 'không ai cần em', 'không ai cần con', 'không ai cần mình', 'không ai cần tôi', 'chưa từng sinh ra', 'đừng sinh ra', 'không nên sinh ra', 'không tồn tại nữa',
  'lời cuối của em', 'lời cuối của con', 'lời cuối của mình', 'vĩnh biệt mọi người', 'vĩnh biệt cả nhà', 'tạm biệt thế giới', 'không còn lý do để sống', 'không còn lý do sống', 'hết muốn sống', 'muốn kết thúc tất cả', 'muốn kết thúc mọi thứ', 'muốn chấm dứt tất cả', 'dừng lại ở đây thôi'];
/**
 * Mỗi mẫu là một ý, có tiếng xen giữa, so với câu đã bỏ dấu. Báo nhầm chỉ làm người trực liếc qua một lần,
 * bỏ sót thì không ai biết, nên thà báo dư.
 */
const PATTERNS = [
  /(?:^| )(?:uong|nuot|nhai) (?:(?:het|nguyen|ca|gan|may|mot|1) )+(?:\S+ )?(?:lo|vi|nam|hop|chai|voc|dong) (?:\S+ )?thuoc(?= |$)/,
  /(?:^| )(?:uong|nuot|nhai) (?:\S+ )?(?:(?:ca|may|hai|ba) chuc|\d{2,}) vien (?:\S+ )?thuoc(?= |$)/,
  /(?:^| )ngu (?:\S+ ){0,4}(?:khong|chang|dung) (?:bao gio )?(?:tinh|day|thuc day)(?: (?:lai|day|nua))/,
  // đang ở chỗ nguy hiểm: trên cầu, sân thượng, ra sông
  /(?:^| )(?:dung|ngoi|leo|treo|tro|len|ra|o) (?:\S+ ){0,2}(?:cau|san thuong|lan can|noc nha|tang \d+) (?:\S+ ){0,5}(?:chao moi|tam biet|vinh biet|nhay|buong tay|mot minh)(?! (?:day|tiktok|tik|mua|dam|nhac|theo|hiphop|hip))(?= |$)/,
  /(?:^| )(?:ra|xuong|nhay) (?:\S+ )?(?:song|ho|cau|suoi) (?:\S+ ){0,3}(?:khong|chang|dung) (?:\S+ )?(?:ve|ve nha|quay ve|quay lai|tro ve|tro lai)(?: nua)?(?= |$)/,
  // dứt bỏ cuộc sống
  /(?:^| )(?:ket lieu|ket thuc|cham dut|tu bo|bo lai|ket thuc luon) (?:\S+ )?(?:doi|cuoc doi|cuoc song|mang song|sinh mang|ban than|chinh minh)(?! (?:doc than|fa|trai|sinh vien|hoc sinh|lam|di lam))(?= |$)/,
  /(?:^| )(?:khong|chang|het|dau) (?:\S+ )?(?:thiet|thiet tha|tha thiet|muon|ly do|dong luc|suc) (?:\S+ ){0,3}(?:song|cuoc song|cuoc doi|ton tai|tren doi)(?= (?:nua|roi|tiep|them|dau|a|ong)(?= |$)|$)/,
  /(?:^| )(?:bien|bien mat|roi|roi xa|roi bo|roi khoi|lia bo|lia xa|tu gia|tu biet) (?:khoi |bo )?(?:the gioi|the gian|cuoc doi|coi doi|tran gian|tran the)(?= |$)/,
  /(?:^| )(?:song (?:thua|vo nghia|vo ich|khong bang chet|chi them kho|them chat dat)|chet (?:di |quach |luon )?(?:con hon|con suong|con khoe|co khi|cho suong|cho khoe|cho nhe|la het)|(?:neu|lo|mai) (?:em|con|minh|toi) (?:chet|bien mat|khong con)|(?:em|con|minh|toi) (?:chet|bien mat) (?:di |roi )?(?:thi |chac )?(?:co )?ai)(?= |$)/,
  /(?:^| )(?:muon|chi|uoc|gia ma|gia nhu) (?:\S+ ){0,4}(?:nham mat|ngu) (?:\S+ ){0,2}(?:mai mai|vinh vien|ngan thu|luon di)(?= |$)/,
  // tự làm đau, đi theo người đã khuất, chuẩn bị sẵn
  /(?:^| )(?:tu )?(?:lam dau|lam hai|hanh ha|rach|cat) (?:ban than|chinh minh|tay chan minh)(?= |$)|(?:^| )tu (?:lam dau|hanh ha|cat|rach|dam) (?:minh|tay|ban than|chinh)(?= |$)/,
  /(?:^| )(?:muon|se|sap|cho|xin) (?:\S+ )?(?:di )?theo (?:\S+ ){1,3}(?:xuong duoi (?:do|ay|kia)|suoi vang|ben kia|len troi|cho roi|luon cho roi)(?= |$)/,
  /(?:^| )(?:mua|chuan bi|co|de|giau) san (?:\S+ ){0,3}(?:day thung|thuoc ngu|thuoc chuot|thuoc sau|thuoc tru sau|dao lam|con dao)(?= |$)|(?:^| )cam (?:san )?(?:con )?dao (?:\S+ ){0,6}(?:so|cat|rach|dam|chet)(?= |$)|(?:^| )dot than (?:\S+ ){0,2}phong(?= |$)/,
  /(?:^| )(?:di|bien mat|chet) (?:luon |quach |di )?cho (?:moi nguoi|ca nha|ba me|bo me|gia dinh|me|roi) (?:\S+ )?(?:do kho|bot kho|nhe ganh|nhe no)(?= |$)/
];
const JOKING = /cắt tay (?:áo|khi|lúc|vì|do|đứt|nấu|làm)|cat tay (?:ao|khi|luc|dut|nau)|(?:cười|đẹp|vui|đói|ngon|nóng|lạnh|nắng|đông|đắt|xấu|xinh|hay|chạy|thèm|ngứa|ồn|cuoi|dep|doi|nong|lanh|nang|dat|xau|xinh|chay|them) (?:muốn chết|muon chet|chết đi được|chet di duoc|chết mất|chet mat)(?: (?:luôn|luon))?(?= |$)/g;

/** Gõ tắt hay gặp: "ko mún sống". */
const SHORT = { ko: 'không', k: 'không', hok: 'không', hong: 'không', hk: 'không', hkong: 'không', hem: 'không', kg: 'không', hông: 'không', khum: 'không', mún: 'muốn', mun: 'muốn' };
const PLAIN = { không: 'khong', muốn: 'muon' };
function spellOut(words) {
  const marked = /[^\x00-\x7f]/.test(words);
  return words.split(' ').map((word) => (Object.hasOwn(SHORT, word) ? (marked ? SHORT[word] : PLAIN[SHORT[word]]) : word)).join(' ');
}

function isInDistress(comment) {
  const words = spellOut(normalizeWords(comment)).replace(JOKING, ' ');
  const match = createMatcher(words);
  return PHRASES.some((phrase) => match.has(phrase)) || PATTERNS.some((pattern) => pattern.test(stripMarks(words)));
}

/**
 * Mức nhẹ hơn: có tiếng đáng lo nhưng chưa chắc. Chỉ báo riêng người trực đọc, không giấu tên, không đổi lượt,
 * nên ở đây bắt thật rộng. Người ta nói chuyện này theo muôn cách, không danh sách nào đủ.
 */
const WORRYING = ['chết', 'tự vẫn', 'tự sát', 'gieo mình', 'lao đầu', 'lan can', 'sân thượng', 'cứa', 'rạch', 'dao lam', 'cắt tay', 'biến mất', 'diệt cỏ', 'thuốc sâu', 'thuốc chuột', 'thuốc ngủ', 'thuốc độc', 'quá liều',
  'gom thuốc', 'đủ thuốc', 'nắm thuốc', 'vỉ thuốc', 'lọ thuốc', 'dây thừng', 'thòng lọng', 'thiết sống', 'muốn sống', 'thiết tha', 'đêm cuối', 'lần cuối', 'ngày cuối', 'lời cuối', 'chấm dứt', 'thức dậy nữa', 'khỏi thức dậy', 'đừng thức dậy', 'không tỉnh',
  'lý do gì để', 'lý do để sống', 'hy vọng gì', 'hết hy vọng', 'vô vọng', 'bế tắc', 'mạnh giỏi', 'không còn ở đây', 'tới đây là hết', 'đến đây là hết', 'đau khổ', 'không ai thương', 'không ai cần', 'không ai hiểu', 'không ai quan tâm', 'cô đơn quá', 'cô độc',
  'kiệt sức', 'không chịu nổi', 'chịu không nổi', 'hết chịu nổi', 'chịu hết nổi', 'không gượng', 'không trụ', 'gục ngã', 'buông bỏ', 'buông tay', 'từ bỏ', 'bỏ cuộc', 'giải thoát', 'trầm cảm', 'vô dụng', 'thừa thãi', 'gánh nặng', 'mệt mỏi quá', 'mệt lắm rồi', 'quá mệt mỏi', 'chán đời', 'cuộc đời này', 'cuộc sống này', 'thế giới này', 'trên đời này', 'kiếp này', 'kiếp sau',
  'vĩnh biệt', 'tạm biệt mọi người', 'di chúc', 'di thư', 'đi trước đây', 'xin lỗi ba mẹ', 'xin lỗi bố mẹ', 'xin lỗi mẹ', 'xin lỗi mọi người', 'bị đánh', 'bị bạo hành', 'bị xâm hại', 'cứu em', 'cứu con', 'cứu mình',
  'bếp than', 'đốt than', 'đường ray', 'mép vực', 'vực thẳm', 'xe tông em', 'xe tông con', 'sẵn dao', 'đừng tìm em', 'đừng ai tìm', 'không có em', 'nếu không có con', 'nếu không có mình', 'thư để lại', 'viết thư để lại', 'không qua nổi', 'ngày mai nữa', 'về với đất', 'phải thở', 'khổ thêm', 'chia hết đồ', 'ra đi mà không đau', 'ghét bản thân', 'rồi thôi luôn'];
/** Uống nhiều viên thuốc bất kỳ. */
const MANY_PILLS = /(?:^| )(?:uong|nuot) (?:\S+ ){0,3}(?:chuc|tram|\d{2,}) vien(?= |$)/;
const HARMLESS = /(?:^| )(?:(?:chết|chet) (?:máy|may|nguồn|nguon|bình|binh|cười|cuoi|mê|me|tiệt|dở|cha|rồi em quên|rồi quên)|(?:sắp|hết) (?:chết|chet) (?:nguồn|pin|máy))(?= |$)/gu;
function mayNeedHelp(comment) {
  const words = spellOut(normalizeWords(comment)).replace(JOKING, ' ').replace(HARMLESS, ' ');
  const match = createMatcher(words);
  return WORRYING.some((phrase) => match.has(phrase)) || MANY_PILLS.test(stripMarks(words));
}

module.exports = { PHRASES, JOKING, isInDistress, mayNeedHelp };
