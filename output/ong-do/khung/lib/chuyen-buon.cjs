'use strict';

const { stripMarks } = require('./comment-text.cjs');
const { JOKING } = require('./distress.cjs');

/**
 * Nhận ra chuyện buồn: nhà có tang, chuyện nặng lòng, người ốm. Chủ đề nào cũng dùng, đầu vào là câu đã qua normalizeWords.
 * Sửa ở khuôn chung rồi chạy cap-nhat-khung, để mọi live cùng hiểu như nhau.
 */
/**
 * Người có tang. Bỏ sót thì rất phản cảm, nên có hai lớp:
 * MOURNING chắc là tang, được chia buồn. HEAVY chỉ thấy có chuyện nặng lòng: dùng lời nhẹ,
 * không chia buồn (lỡ không phải tang), và cũng không pháo hoa, không hiện nguyên văn.
 */
/** Mỗi tiếng nhận cả bản có dấu lẫn không dấu, vì người xem hay gõ lẫn: "xin bien cho mẹ benh nang ạ". */
const syllable = (text) => {
  const plain = stripMarks(text);
  if (plain === text) return text;
  return `(?:${[...new Set([text, plain, ...(text.startsWith('đ') ? [`đ${plain.slice(1)}`] : [])])].join('|')})`;
};
const either = (...phrases) => [...new Set(phrases.map((text) => text.split(' ').map(syllable).join(' ')))].join('|');
const PARENT = either('ba', 'bố', 'cha', 'tía', 'thầy', 'mẹ', 'má', 'mạ', 'ông', 'bà', 'vợ', 'chồng', 'nội', 'ngoại', 'ck', 'vk');
const KIN = `${PARENT}|${either('anh', 'chị', 'cô', 'chú', 'bác', 'cậu', 'mợ', 'dì', 'dượng', 'thím', 'cụ', 'người thân', 'người nhà', 'con trai', 'con gái', 'con em', 'con tôi', 'con mình', 'con tui', 'con e', 'bạn', 'bé', 'em trai', 'em gái', 'ba mẹ', 'bố mẹ', 'cha mẹ')}`;
const WHOSE = `(?: (?:${either('em', 'e', 'con', 'c', 'cháu', 'tôi', 'tui', 'mình', 'mk', 'nội', 'ngoại', 'trai', 'gái', 'ruột', 'vợ', 'chồng', 'thân', 'nhà em')})){0,2}`;
const JUST = `(?: (?:${either('vừa', 'mới', 'ms', 'đã', 'đột ngột', 'cũng', 'bị', 'đều', 'vừa mới')}))*`;
const SPAN = `(?:\\d+|${either('một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười', 'mấy', 'nửa', 'được', 'dc', 'đc', 'cách đây', 'gần', 'hơn')})(?: \\S+)? (?:${either('năm', 'tháng', 'ngày', 'tuần', 'hôm', 'bữa')})`;
/** Sau "mất" phải là hết câu hoặc những tiếng này. Nhờ vậy "mất ngủ", "mất tiền", "mất động lực" không bị coi là tang. */
const THEN = `(?= (?:${SPAN}|${either('rồi', 'r', 'hqua', 'hnay', 'rùi', 'rầu', 'đi rồi', 'hôm', 'hổm', 'bữa', 'tuần', 'tháng', 'năm', 'sáng', 'trưa', 'tối', 'chiều', 'đêm', 'trước', 'sau', 'cách', 'vì', 'do', 'hồi', 'đột ngột', 'xin', 'ạ', 'ông ơi', 'ông cho', 'cho', 'sớm', 'từ', 'lúc', 'khi', 'nên', 'mà', 'nay', 'được', 'dc', 'đc', 'buồn', 'em buồn', 'em nhớ', 'em thương', 'em xin', 'con buồn', 'con nhớ', 'con thương', 'con xin', 'cháu xin')})(?= |$)|$)`;
const says = (pattern) => new RegExp(`(?:^| )${pattern}`, 'u');
const MOURNING = [
  says(`(?:${either('đám tang', 'đám ma', 'tang lễ', 'lễ tang', 'nhà có tang', 'có tang', 'chịu tang', 'để tang', 'đưa tang', 'đội tang', 'từ trần', 'tạ thế', 'qua đời', 'khuất núi', 'người đã khuất', 'người đã mất', 'có người mất', 'có người vừa mất', 'có người mới mất', 'vắng bố', 'vắng ba', 'vắng mẹ', 'vắng cha', 'mồ côi', 'giỗ đầu', 'đám giỗ', 'cúng giỗ', 'làm giỗ', 'sảy thai', 'sẩy thai', 'thai lưu', 'lưu thai', 'chết lưu', 'mất trong bụng', 'mất đi người', 'chia buồn', 'không qua khỏi', 'tắt thở', 'trút hơi thở', 'nhắm mắt xuôi tay', 'về trời', 'về với tổ tiên', 'về với chúa', 'về với phật', 'về với đất', 'gửi lên trời', 'gửi về trời', 'gửi lên thiên đường', 'trên thiên đàng', 'ở thiên đàng', 'trên thiên đường', 'việc hiếu', 'chôn cất', 'nằm xuống', 'mãn tang', 'ngừng thở', 'tim ngừng đập', 'quy tiên', 'nơi an nghỉ', 'cải táng', 'sang cát', 'bốc mộ', 'siêu thoát', 'linh hồn', 'tưởng nhớ', 'góa phụ', 'góa vợ', 'góa chồng', 'làm đám cho', 'không cứu được', 'mất hết rồi', 'mới chôn', 'an táng', 'mai táng', 'hỏa táng', 'hậu sự', 'xanh cỏ', 'hưởng thọ', 'hưởng dương', 'trút hơi', 'cầu siêu', 'an nghỉ', 'hỏa thiêu', 'đưa tiễn lần cuối', 'tiễn biệt', 'về cõi', 'phát tang', 'nhập quan', 'ra đi thanh thản', 'thất đầu', 'cúng thất', 'cúng tuần', 'từ giã cõi đời', 'về nơi an nghỉ', 'lên bàn thờ', 'không còn mẹ', 'không còn ba', 'không còn bố', 'không còn cha', 'không còn chồng', 'không còn vợ')})(?= |$)`),
  says(`rip (?:${KIN})(?= |$)`), /^rip(?= |$)/,
  says('giỗ (?!tổ)\\S+'), says(`(?:hom nay|hnay|ngay|sap|lam|dam|mai|toi) gio (?:${PARENT})(?= |$)`),
  says(`(?:49|50|100|bốn chín|bốn mươi chín|bon chin|một trăm|mot tram) (?:ngày|ngay) (?:của |cua |cho )?(?:${PARENT})(?= |$)`),
  says(`(?:${KIN})${WHOSE}${JUST} (?:${either('không còn nữa', 'không còn trên đời', 'đi xa mãi')})(?= |$)`),
  says(`(?:${KIN})${WHOSE}${JUST} (?:${either('ra đi', 'hy sinh', 'hi sinh')})(?= (?:${either('rồi', 'r', 'mãi', 'vĩnh viễn', 'hôm', 'đột ngột', 'xin', 'tuần', 'tháng', 'khi làm nhiệm vụ', 'ở chiến trường')})(?= |$)|$)`),
  says(`(?:${KIN})${WHOSE}${JUST} (?:không|khong|ko|k|kg|hok|hong) (?:còn|con)(?= (?:nữa|nua|xin|ạ)(?= |$)|$)`),
  says(`(?:không|khong|ko|k|kg) (?:qua khỏi|qua khoi)(?= |$)`),
  says(`(?:${KIN})${WHOSE}${JUST} (?:${either('ở trên trời', 'trên trời', 'lên trời', 'trên thiên đường', 'trên thiên đàng', 'về bên kia')})(?= |$)`),
  says(`(?:${KIN})${WHOSE}${JUST} (?:${either('mất', 'chết')})${THEN}`),
  // "chồng em bị tai nạn mất rồi", "mất vì ung thư"
  says(`(?:${either('tai nạn', 'bệnh', 'ung thư', 'đột quỵ', 'tai biến', 'covid', 'đuối nước', 'tai nan')})(?: \\S+){0,3} (?:${either('mất', 'chết')})${THEN}`), says(`(?:${either('chết đuối')})(?= |$)`),
  says(`(?:${either('tai nạn', 'bệnh', 'ung thư', 'đột quỵ', 'tai biến')})(?: \\S+){0,3} (?:${either('không còn nữa', 'ko còn nữa', 'k còn nữa')})(?= |$)`),
  says(`(?:${KIN})${WHOSE}${JUST} (?:${either('nhắm mắt', 'rời xa', 'rời bỏ', 'bỏ lại')})(?= (?:${either('rồi', 'r', 'tụi em', 'tụi con', 'chúng em', 'em', 'con', 'mãi', 'hôm', 'tối', 'sáng', 'đêm', 'xin')})(?= |$)|$)`),
  // "mất mẹ rồi ông ơi", "con mất mẹ"
  says(`(?:${either('mất')}) (?:${either('ba', 'bố', 'cha', 'mẹ', 'má', 'bà', 'chồng', 'vợ', 'con', 'người thân', 'ông nội', 'ông ngoại', 'em bé')})${THEN}`)
];
const HEAVY = says(`(?:mất|chết|chôn|${either('đi xa rồi', 'không về nữa', 'không giữ được', 'đi mãi')}|(?:${PARENT})${WHOSE} (?:${either('đi rồi', 'vừa đi rồi', 'mới đi rồi', 'mới đi xa', 'vừa đi xa', 'bỏ em đi', 'bỏ con đi', 'ở trển')})|${either('bàn thờ', 'nghĩa trang', 'liệt sĩ', 'hy sinh', 'hi sinh', 'thiên đường', 'thắp hương', 'thắp nhang', 'có đám', 'lo đám')}|mộ|hấp hối|hap hoi|chet|(?:${PARENT})${WHOSE}${JUST} mat|gio (?:me|ba|bo|ma|chong|vo))(?= |$)(?! (?:${either('cưới', 'hỏi', 'cười')}))`);
/** "Mất" mà không phải mất người. Bỏ những đoạn này ra rồi mới xét tang, vì một câu có thể nói cả hai. */
const THINGS = `${either('điện thoại', 'xe', 'tiền', 'acc', 'nick', 'tài khoản', 'sim', 'chìa khóa', 'laptop', 'bằng lái', 'biển số', 'biển số xe', 'biển xe', 'bảng số', 'biển')}|ví|túi|đồ|hàng|đơn|vàng`; // bỏ dấu thì "ví" trùng "vì", "đồ" trùng "do"
const LOST = either('mất');
const NOT_LOSS = new RegExp(`(?:^| )(?:(?:${THINGS})(?: (?:của|cua))? (?:${either('em', 'con', 'mình', 'tôi', 'anh', 'chị')})(?: (?:${either('bị', 'vừa', 'mới')}))* (?:${LOST})|(?:${LOST}) (?:(?:${either('con', 'cái', 'chiếc')}) )?(?:${THINGS})|(?:${LOST}) (?:${either('ngủ', 'việc', 'tập trung', 'động lực', 'trí nhớ', 'niềm tin', 'người yêu', 'kết nối', 'mạng', 'sóng', 'điện', 'nước', 'công', 'thời gian', 'hứng', 'ăn', 'dạy', 'gốc', 'lòng tin', 'khách', 'hết')})|(?:${LOST}) (?:\\d+|\\S+) (?:${either('phút', 'giờ', 'tiếng', 'buổi', 'triệu', 'nghìn', 'trăm')})|(?:${LOST}) \\S+ (?:tháng|thang) (?:lương|luong)|(?:${LOST}) (?:từ|tu) (?:sáng|sang) (?:tới|toi|đến|den)|(?:${either('quên', 'ngủ', 'đi', 'hết', 'sợ', 'lạc', 'bay')}) (?:${LOST}))(?= |$)`, 'gu');
/** Thú cưng mất: buồn thật, nhưng "chia buồn cùng gia đình" thì quá. */
const PET = new RegExp(`(?:^| )(?:chó|mèo|cún|miu|chim|cá|thỏ|hamster|gà|heo|bò|trâu|con meo|con cho|cun)(?: \\S+){0,4} (?:${either('mất', 'chết', 'qua đời')})(?= |$)`, 'gu');
const NOT_DEAD = new RegExp(`(?:^| )(?:(?:chết|chet) (?:${either('nguồn', 'pin', 'hoài', 'vì lười', 'rồi em quên', 'rồi quên', 'em rồi', 'em mất', 'máy', 'bình', 'mất', 'cười', 'mê', 'dở', 'thật', 'đi được', 'mệt', 'tiệt', 'cha', 'người')})|(?:${either('đẹp', 'cười', 'mệt', 'nóng', 'thèm', 'thích', 'vui', 'buồn cười', 'sợ', 'xinh', 'mê')}) (?:chết|chet)(?: (?:mất|mat|thôi|thoi|được|duoc|đi|di))*|(?:mất|mat) \\d+ (?:${either('tỷ', 'tỉ', 'ngàn', 'tr', 'củ', 'k', 'đồng')})|(?:mất|mat) \\d+ (?:${either('ngày', 'tháng', 'năm', 'tuần')}) (?:${either('mới', 'để', 'chờ', 'lận')}))(?= |$)`, 'gu');
const withoutThings = (words) => words.replace(JOKING, ' xin').replace(/(?:^| )(?:mộ|mo) (?:đức|duc)(?= |$)|(?<=(?:^| )(?:tên|ten)) (?:mộ|mo)(?= |$)/gu, ' xin').replace(NOT_DEAD, ' xin').replace(PET, ' mất').replace(NOT_LOSS, ' xin').trim();
const isMourning = (words) => MOURNING.some((pattern) => pattern.test(withoutThings(words)));
const isHeavy = (words) => HEAVY.test(withoutThings(words));
const ILL_LIST = ['bệnh', 'bị bệnh', 'mau khỏi', 'khỏi bệnh', 'hết bệnh', 'ốm', 'đang ốm', 'bị ốm', 'nằm viện', 'nhập viện', 'ung thư', 'phẫu thuật', 'sắp mổ', 'mổ xong', 'tai nạn', 'cấp cứu', 'trong viện', 'xạ trị', 'hóa trị', 'tai biến', 'chạy thận', 'bị sốt', 'sốt cao', 'sốt quá', 'đang sốt', 'đột quỵ', 'trầm cảm', 'hấp hối', 'nguy kịch', 'u não', 'đột quị', 'hồi sức', 'tiểu đường', 'suy thận', 'suy tim', 'liệt giường', 'bại liệt', 'liệt nửa người', 'nằm một chỗ', 'nằm 1 chỗ', 'sinh non', 'bạch cầu', 'máu trắng', 'alzheimer', 'parkinson', 'xơ gan', 'suy gan', 'viêm phổi', 'lao phổi', 'bại não', 'tim bẩm sinh', 'ghép thận', 'ghép gan', 'xuất huyết', 'di căn', 'giai đoạn cuối', 'khối u', 'u ác', 'ác tính', 'lọc máu', 'hóa chất', 'nằm liệt', 'lồng kính', 'gãy xương', 'gãy chân', 'gãy tay', 'rối loạn lo âu', 'mất trí', 'co giật'];

/** Có chữ "bệnh" mà không phải người ốm. */
const NOT_ILL = /(?:^| )(?:làm|lam|trực|truc)(?: \S+){0,3} (?:bệnh viện|benh vien)|(?:^| )(?:cho|tặng) (?:\S+ )?bệnh viện|(?:^| )(?:bệnh|benh) (?:lười|luoi|nghề|nghe)(?= |$)/u;


const SICK_KIN = `(?:${either('mẹ', 'bố', 'ba', 'má', 'cha', 'ông', 'bà', 'vợ', 'chồng', 'con', 'em', 'anh', 'chị', 'bé', 'cháu', 'nội', 'ngoại', 'cô', 'chú', 'bác', 'dì', 'cậu', 'bạn', 'ck', 'vk')})(?: (?:${either('em', 'con', 'mình', 'tôi', 'của em', 'nội', 'ngoại')}))?(?: (?:${either('đang', 'bị', 'mới', 'vừa', 'lại', 'cũng', 'hay')}))*`;
/** Từ một tiếng như "ốm", "bệnh" gõ không dấu dễ trùng, nên chỉ nhận khi đi sau người thân. */
const ILL = new RegExp(`(?:^| )(?:${ILL_LIST.filter((text) => !text.includes(' ')).join('|')}|${either(...ILL_LIST.filter((text) => text.includes(' ') && text !== 'sắp mổ'), 'bệnh nặng', 'ốm nặng', 'đau nặng', 'yếu lắm rồi', 'hôn mê', 'nằm icu', 'mổ tim', 'mới mổ', 'nằm bệnh viện', 'lẫn rồi', 'bị lẫn', 'trả về nhà', 'đang bệnh', 'bệnh lâu', 'bệnh hiểm nghèo', 'thở máy')}|icu|sắp mổ|${SICK_KIN} (?:${either('ốm', 'bệnh', 'đau nặng', 'sốt')}))(?= |$)`, 'u');
const NO_ACCIDENT = new RegExp(`(?:^| )(?:${either('tránh', 'khỏi', 'không', 'ko', 'khỏi bị', 'không bị', 'ko bị', 'đừng', 'đừng bị', 'tránh bị', 'không có', 'hết', 'phòng')}) (?:${either('tai nạn', 'ốm đau', 'bệnh tật', 'đau ốm', 'đau bệnh')})(?= |$)|(?:^| )(?:không|ko|đừng) (?:bị )?(?:ốm|bệnh)(?= |$)`, 'gu');
/** Có chữ ốm, bệnh, mổ, cấp cứu nhưng không phải người đang ốm. */
const NOT_SICK = /(?:^| )(?:ốm (?:nhom|nhách|yếu|o)|(?:xe|máy)(?: (?:em|mình|này|bị|lại|hay))* (?:bệnh|ốm)|xe cấp cứu|xe cap cuu|(?:mổ|mo) (?:gà|ga|heo|lợn|vịt|bò|cá)|(?:mới|vừa|moi) (?:mổ|mo) (?:gà|ga|heo|lợn|vịt|bò|cá)|(?:hết|khỏi|het|khoi) (?:bệnh|benh|ốm|om) (?:rồi|roi)|(?<!(?:nằm|nam|trong|vào|vao|nhập|nhap|ở|o) )(?:bệnh viện|benh vien))(?= |$)/gu;
/** "Bác sĩ bảo mẹ em còn 3 tháng". */
const TIME_LEFT = /(?:^| )(?:bác sĩ|bac si|bệnh viện|benh vien|bv) (?:\S+ ){1,8}(?:còn|con) (?:\S+ )?(?:\d+|vài|vai|mấy|may|một|mot|hai|ba) (?:tháng|thang|tuần|tuan|ngày|ngay)(?= |$)/u;
const isIll = (words) => TIME_LEFT.test(words) || ILL.test(words.replace(NO_ACCIDENT, ' ').replace(NOT_SICK, ' ')) && !NOT_ILL.test(words) && !/bác sĩ|bac si|điều dưỡng|y tá/u.test(words);

module.exports = { either, isMourning, isHeavy, isIll };
