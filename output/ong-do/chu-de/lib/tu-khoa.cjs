'use strict';

const { either, isMourning, isHeavy, isIll } = require('../../khung/lib/chuyen-buon.cjs');

/**
 * Từ khóa điều mong, xét từ trên xuống, luật nào khớp trước thì dùng.
 * group: nhóm trong chu-de.cjs. prefer: chữ đơn hợp nhất, theo file Excel của chủ kênh.
 * say: nói vậy là đủ rõ, dù không gõ "xin" (câu 13). words: chỉ tính khi có lời xin, mong, cầu.
 * Viết có dấu; câu gõ không dấu tự khớp cụm từ hai tiếng trở lên.
 */
const RULES = [
  // Điều mong nói thẳng
  { group: 'peace', prefer: ['an', 'nhan'], words: ['chia tay', 'người cũ', 'người yêu cũ', 'thất tình', 'nhẹ lòng', 'quay lại', 'ly hôn', 'li dị', 'ly dị'] },
  { group: 'love', prefer: ['duyen'], say: ['thoát ế', 'ế lâu quá', 'mong có người yêu'], words: ['cầu duyên', 'tình duyên', 'người yêu', 'lấy chồng', 'lấy vợ', 'yêu xa', 'crush', 'hết ế', 'có bồ', 'có gấu', 'tình yêu', 'nhân duyên', 'người thương', 'thoát fa'] },
  { group: 'love', prefer: ['hy', 'duyen'], say: ['mới cưới', 'sắp cưới', 'đám cưới'], words: ['cưới', 'đính hôn', 'ăn hỏi', 'tân hôn'] },
  { group: 'peace', prefer: ['phuc', 'an'], say: ['sắp sinh', 'đang bầu', 'đang mang thai', 'mẹ tròn con vuông'], words: ['có em bé', 'có con', 'có bầu', 'đầy tháng', 'thôi nôi', 'mang thai', 'sinh nhật', 'chóng lớn'] },
  { group: 'peace', prefer: ['hoa', 'thuan', 'nhan'], say: ['vợ chồng cãi nhau'], words: ['hòa thuận', 'vợ chồng', 'anh em trong nhà', 'thuận hòa', 'cãi nhau'] },
  { group: 'study', prefer: ['dat', 'chi', 'tri'], say: ['thi đại học', 'thi đh', 'thi dh', 'thi vào', 'thi vô', 'thi lớp', 'thi cấp 3', 'sắp thi', 'mai thi', 'mai em thi', 'mai con thi', 'thi tốt nghiệp', 'thi thpt', 'thi bằng lái', 'thi công chức', 'đỗ đại học', 'đậu đại học', 'nay thi', 'con thi', 'cháu thi', 'em đi thi', 'đi thi'], words: ['thi', 'thi cử', 'thi đỗ', 'thi đậu', 'thi tốt', 'đỗ đạt', 'đỗ', 'đậu', 'đăng ký xét tuyển', 'kỳ thi', 'trượt'] },
  { group: 'study', prefer: ['hoc', 'tri', 'dat'], say: ['bảo vệ đồ án', 'bảo vệ luận án', 'bảo vệ luận văn', 'sắp vào lớp'], words: ['học', 'học hành', 'học giỏi', 'học tập', 'qua môn', 'học bổng', 'du học', 'du học sinh', 'cuối kỳ', 'điểm cao', 'nghiên cứu', 'vào lớp', 'sinh viên', 'học sinh', 'khai giảng', 'ngoan'] },
  { group: 'health', prefer: ['tho', 'an'], words: ['mừng thọ', 'sống lâu', 'tuổi già', 'trường thọ', 'thượng thọ', 'về hưu', 'nghỉ hưu'] },
  { group: 'peace', prefer: ['hieu', 'phuc'], words: ['tặng ông bà', 'tặng bố mẹ', 'tặng ba mẹ', 'tặng mẹ', 'tặng bố', 'báo hiếu', 'hiếu thảo'] },
  { group: 'peace', prefer: ['phuc', 'to', 'hieu'], words: ['nhà thờ họ', 'tổ tiên', 'dòng họ', 'xa quê', 'quê hương', 'nhớ nhà'] },
  { group: 'peace', prefer: ['an', 'phuc'], say: ['mới tân gia', 'mới xây nhà', 'về nhà mới', 'mới mua xe', 'quê em vừa lũ'], words: ['tân gia', 'nhà mới', 'bình an', 'bình yên', 'an yên', 'an toàn', 'gia đình', 'gia đạo', 'yên ấm', 'cả nhà', 'thanh thản', 'mất ngủ', 'ngủ yên', 'trời yên biển lặng', 'lũ', 'bão', 'đi đường', 'năm tuổi', 'phòng khách', 'may mắn'] },
  { group: 'health', prefer: ['an', 'tho'], words: ['sức khỏe', 'khỏe mạnh', 'mạnh khỏe', 'khỏe', 'nhiều sức khỏe'] },
  { group: 'self', prefer: ['nhan', 'chi'], say: ['đang bỏ thuốc', 'đang cai thuốc'], words: ['nóng tính', 'bình tĩnh', 'quyết tâm', 'kiên nhẫn', 'kiên trì', 'leo rank', 'bỏ thuốc', 'nản', 'mệt mỏi', 'áp lực', 'lười', 'cố gắng', 'trả hết nợ', 'trả nợ', 'chứng khoán', 'vững chí', 'nghị lực'] },
  { group: 'work', prefer: ['loc', 'tin'], say: ['bán đắt', 'bán ế quá', 'buôn may bán đắt', 'mua may bán đắt', 'mới mở quán', 'quán em mới mở', 'mới khai trương', 'mai em khai trương', 'nổ đơn'], words: ['buôn bán', 'bán hàng', 'đắt khách', 'đông khách', 'đắt hàng', 'khai trương', 'mở hàng', 'nhiều đơn', 'chốt đơn', 'chốt nhiều đơn', 'làm ăn', 'kinh doanh', 'cửa hàng', 'shop', 'quán', 'tiệm', 'phát đạt', 'được giá', 'được mùa', 'tiền', 'giàu', 'lộc', 'lộc đầu năm', 'cầu tài', 'cầu lộc', 'tài lộc', 'phát tài', 'tiền tài', 'giàu sang'] },
  { group: 'work', prefer: ['chi', 'thanh'], say: ['mới khởi nghiệp', 'đang thất nghiệp', 'mới ra trường'], words: ['khởi nghiệp', 'lập nghiệp', 'sự nghiệp', 'ra trường', 'xin việc', 'tìm việc', 'thất nghiệp', 'dự án', 'đúng hạn'] },
  { group: 'work', prefer: ['thuan', 'dat', 'tin'], words: ['thăng tiến', 'công danh', 'tăng lương', 'lên lương', 'thăng chức', 'lên quản lý', 'công việc', 'việc thuận lợi', 'thuận lợi', 'việc làm', 'xu hướng'] },

  // Nghề
  { group: 'self', prefer: ['an', 'tri', 'nhan', 'tam', 'duc', 'nhan-ai'], job: true, words: ['bác sĩ', 'bác sỹ', 'y tá', 'điều dưỡng', 'hộ lý', 'nha sĩ', 'thuốc nam', 'nhà thuốc', 'dược sĩ', 'ngành y'] },
  { group: 'study', prefer: ['tri', 'tam', 'hoc'], job: true, words: ['giáo viên', 'cô giáo', 'thầy giáo', 'giảng viên', 'dạy học', 'dạy lập trình', 'gia sư', 'mầm non', 'đông học sinh'] },
  { group: 'self', prefer: ['dung', 'chi', 'an'], job: true, words: ['bộ đội', 'công an', 'cứu hỏa', 'cảnh sát', 'nghĩa vụ', 'kiểm lâm', 'dân quân', 'đá giải', 'thi đấu'] },
  { group: 'self', prefer: ['chinh', 'tin', 'tri'], job: true, words: ['luật sư', 'nhà báo', 'làm báo', 'thẩm phán', 'công chứng', 'tổ trưởng'] },
  { group: 'work', prefer: ['tin', 'an', 'tri'], job: true, words: ['kế toán', 'ngân hàng', 'bất động sản', 'bảo hiểm', 'sale', 'nhân sự', 'quản lý', 'công ty', 'văn phòng'] },
  { group: 'work', prefer: ['tai', 'thanh', 'tri'], job: true, words: ['lập trình', 'code', 'dev', 'tester', 'devops', 'frontend', 'backend', 'front end', 'back end', 'full stack', 'công nghệ thông tin', 'phần mềm', 'làm it', 'làm app', 'làm game', 'làm data', 'làm ai', 'làm nhúng', 'làm bảo mật', 'làm dba', 'quản trị mạng', 'helpdesk', 'tech lead', 'freelance', 'kỹ sư', 'thiết kế', 'ui ux', 'server', 'bug', 'business analyst', 'pm'] },
  { group: 'work', prefer: ['tai', 'loc', 'tin'], job: true, words: ['đầu bếp', 'nấu ăn', 'thợ', 'thợ mộc', 'nghề mộc', 'sửa xe', 'nail', 'làm tóc', 'thợ may', 'ca sĩ', 'đi hát', 'viết văn', 'khai bút', 'họa sĩ', 'mỹ phẩm', 'thư pháp'] },
  { group: 'work', prefer: ['an', 'can', 'thuan'], job: true, words: ['công nhân', 'shipper', 'tài xế', 'lái xe', 'chạy xe', 'xe ôm', 'grab', 'thợ xây', 'xây dựng', 'phụ hồ', 'giúp việc', 'nông dân', 'làm ruộng', 'chăn nuôi', 'trại heo', 'trồng', 'đi biển', 'đi tàu', 'tàu biển', 'vé số', 'hướng dẫn viên', 'tiếp viên', 'làm nghề', 'đi làm'] },

  // Chỉ nói xin hộ ai, không nói mong gì
  { group: 'peace', prefer: ['an', 'phuc', 'hieu'], words: ['cho ba', 'cho bố', 'cho cha', 'cho mẹ', 'cho má', 'cho ông bà', 'cho ông nội', 'cho ông ngoại', 'cho bà nội', 'cho bà ngoại', 'cho vợ', 'cho chồng', 'cho cả nhà'] }
];

/** Xin số, cờ bạc: không hiện, không đọc, không cho số. */
const GAMBLING = new RegExp(`(?:^| )(?:${either('số đề', 'số lô', 'lô đề', 'chơi lô tô', 'trúng lô tô', 'đánh đề', 'đánh lô', 'trúng số', 'trúng lô', 'trúng đề', 'trúng độc đắc', 'độc đắc', 'con số may mắn', 'cho con số', 'con số đẹp', 'xin số đẹp', 'cho số đẹp', 'số đẹp hôm nay', 'bạch thủ', 'song thủ', 'gỡ lô', 'gỡ đề', 'thắng lô', 'thắng đề', 'đánh con mấy', 'đánh con nào', 'thua độ', 'đá độ', 'độ đá banh', 'độ bóng', 'cá cược', 'đỏ đen', 'đánh bạc', 'ôm lô', 'đánh số', 'kèo bóng', 'trúng lớn', 'giải đặc biệt', 'xin ông 2 con', 'cho 2 con', 'cặp số', 'cặp lô', 'soi cầu', 'xổ số', 'vietlott', 'đánh bài', 'thắng bài', 'bài bạc', 'thua bài', 'chơi bài bạc', 'chơi bài ăn tiền', 'chơi lô', 'chơi đề', 'thua lô', 'thua đề', 'tài xỉu', 'xóc đĩa', 'cá độ', 'cờ bạc', 'casino', 'nhà cái', 'jackpot', 'nổ hũ', 'số mấy ra', 'số mấy về', 'số mấy hôm nay', 'số mấy tối nay', 'ra số mấy', 'về số mấy', 'đánh số mấy', 'đánh con gì', 'con gì ra', 'con gì về')}|ăn lô|ăn đề|về số|(?:nay|tối nay|toi nay) ra \\d+|(?:xin số|xin so)(?! (?:lượng|luong))|con lô|con đề|con (?:lo|de) (?:nao|gi|hom nay|dep|nay)|(?:cho số|cho so)(?! (?:phận|phan))|(?:miền|mien) (?:bắc|bac|nam|trung)(?: \\S+){0,3} ra (?:gì|gi|con|số|so)|an lo(?= (?:nha|nhe|a|di|voi|ong)(?: |$)|$))(?= |$)`, 'u');
/** Bán vé số là một nghề, bỏ lô đề là chuyện tốt. */
const NOT_GAMBLING = /(?:^| )(?:bán vé số|ban ve so|bỏ (?:lô|đề|cờ|đánh)|bo (?:lo|de|co|danh)|cai (?:lô|đề|cờ|nghiện)|cai (?:lo|de|co))(?= |$)/u;
/** Bói, xem tuổi, giải hạn, cầu tự: chỉ hiện "xin chữ", không đọc nguyên văn. */
const YEARS = either('tý', 'tí', 'sửu', 'dần', 'mão', 'mẹo', 'thìn', 'tỵ', 'tị', 'ngọ', 'mùi', 'thân', 'dậu', 'tuất', 'hợi');
const ANIMALS = either('chuột', 'trâu', 'cọp', 'hổ', 'mèo', 'rồng', 'rắn', 'ngựa', 'dê', 'khỉ', 'gà', 'chó', 'heo', 'lợn');
const FORTUNE = new RegExp(`(?:^| )(?:${either('xem bói', 'xem tuổi', 'hợp tuổi', 'hợp mệnh', 'xem quẻ', 'xin quẻ', 'xin xăm', 'giải hạn', 'giải xui', 'đuổi xui', 'xả xui', 'hết xui', 'trừ tà', 'đuổi tà', 'trấn trạch', 'sao thái bạch', 'sao hạn', 'cầu tự', 'vận số', 'vận mệnh', 'tử vi', 'phong thủy', 'linh nghiệm', 'phù hộ', 'xem ngày')}|bói|bùa|cúng|(?<!chữ |chu )tam tai|đổi vận|doi van(?! phong)|(?:cầu|cau) (?:được |duoc |có |co )?con (?:trai|gái|gai)(?= (?:xin|ạ|ông)| *$)|(?:tuổi|tuoi) (?:(?:con|cái) )?(?:${YEARS}|${ANIMALS})|(?:mệnh|menh) (?:${either('kim', 'mộc', 'thủy', 'hỏa', 'thổ')})|(?:sinh năm|sinh nam) \\d+(?: \\S+){0,5} (?:hợp|hop))(?= |$)`, 'u');
/** Mong tiền tài, xin vía: vẫn được chữ, nhưng không hiện và không đọc nguyên văn. */
const WEALTH = new RegExp(`(?:^| )(?:${either('tài lộc', 'phát lộc', 'cầu tài', 'cầu lộc', 'xin lộc', 'lộc đầu năm', 'tiền tài', 'phát tài', 'giàu sang', 'giàu có', 'làm giàu', 'thành tỷ phú', 'số đỏ', 'mong giàu', 'cầu giàu', 'nhanh giàu', 'được giàu', 'cầu tài cầu lộc', 'xin vía', 'lấy vía')}|giàu|vía)(?= |$)`, 'u');

/** Chữ để trêu, chửi. */
const INSULT = /(?:^| )(?:ngu|ngu ngốc|ngu ngoc|ngốc|đần|dốt|điên|khùng|hâm|ham|tồi|đồ tồi|do toi|dở hơi|do hoi|chó|lợn|heo(?! (?:nhà|nha|mau|con|giống))|xấu xí|béo|mập|lùn|hãm|bẩn|bần|đểu|khốn|hèn|rác|vô học|chết|quỷ|ế chỏng|óc|mặt lợn|mat lon|mặt mốc|khỉ|bò|gay|bê đê|be de|l0n|lồn|cặc|buồi|đụ|đĩ|đm|dm|vl|vcl|cl|cc|lol)(?= |$)/u;

/** Câu hỏi hay tán gẫu, không phải lời xin. */
const QUESTION = /(?:^| )(?:(?:có |co )?(?:mất|mat|tốn|ton) (?:tiền|tien|phí|phi) (?:không|khong|ko|k|hông|hả|ha|gì|gi)|(?:miễn phí|mien phi|free) (?:không|khong|ko|k|hả|ha|à|đúng|thật|phải)|cho (?:em |con |mình |minh |tôi |toi |cháu |chau )?hỏi|cho (?:em |con |minh |toi |chau )?hoi|nghĩa là|nghia la|nghĩa gì|nghia gi|là chữ gì|la chu gi|chữ gì (?:vậy|thế|đây|đấy)|chu gi (?:vay|the|day)|đọc là|doc la|đọc sao|mấy xu|may xu|bao nhiêu|bao nhieu|giá (?:sao|nhiêu|cả)|hỏi giá|gửi (?:chữ )?về|gui (?:chu )?ve|người thật|nguoi that|hay ai|sai nét|sai net|viết sai|viet sai|sai chữ|sai rồi|ở đâu(?! cũng)|o dau(?! cung)|(?:phải|cần|phai|can) (?:trả|tặng|tra|tang|mất|mat|đóng|dong) (?:tiền|quà|tien|qua|phí|phi)|thi gì (?:vậy|thế)|muốn ăn|muon an|mua không nổi|mua khong noi|mua ở|bán không|có bán|co ban|lừa đảo|lua dao)(?= |$)/u;

/** Từ lập trình người xem hay xin (chỉ tính khi đi sau "chữ"). */
const CODE = new Set(['const', 'let', 'var', 'def', 'func', 'function', 'fn', 'fun', 'final', 'int', 'auto', 'return', 'class', 'import', 'void', 'null', 'true', 'false', 'async', 'await', 'lambda', 'declare', 'local', 'my', 'dim', 'id', 'where', 'defmodule', 'defn', 'integer', 'pic', 'equ', 'mapping', 'comptime', 'proc', 'data', 'mixin', 'val', 'if', 'for', 'while', 'print', 'string', 'static', 'public']);

/** Chữ ông chưa có mà người xem hay xin -> chữ gần nghĩa trong kho. */
const NEAR = {
  nghĩa: ['tin', 'nhan-ai'], tình: ['duyen', 'hoa'], bình: ['an'], yên: ['an'], khang: ['tho', 'an'], ninh: ['an'], phú: ['loc'], quý: ['loc', 'duc'], tài: ['tai'], vượng: ['loc'], thịnh: ['loc'], phát: ['loc'], cát: ['phuc'], lành: ['phuc'],
  lễ: ['duc', 'hieu'], kính: ['hieu'], khiêm: ['nhan', 'duc'], nhường: ['nhan'], tịnh: ['tam', 'an'], tĩnh: ['tam', 'an'], thiền: ['tam', 'an'], ngộ: ['tam', 'minh'], vui: ['hy'], lạc: ['hy'], ái: ['duyen'], yêu: ['duyen'], thương: ['nhan-ai'],
  tuệ: ['tri'], mẫn: ['tri', 'can'], văn: ['hoc'], sáng: ['minh'], kiên: ['chi', 'nhan'], thắng: ['chi', 'dat'], tiến: ['dat', 'chi'], đỗ: ['dat'], đậu: ['dat'], hùng: ['dung'], mạnh: ['dung'], cường: ['dung'], siêng: ['can'], chăm: ['can'], thật: ['chinh', 'tin'], trực: ['chinh'], đẹp: ['my']
};

module.exports = { RULES, isMourning, isHeavy, isIll, GAMBLING, NOT_GAMBLING, FORTUNE, WEALTH, INSULT, QUESTION, CODE, NEAR };
