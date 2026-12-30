'use strict';

const { either, isMourning, isHeavy, isIll } = require('../../khung/lib/chuyen-buon.cjs');

/** Từ khóa để hiểu bình luận. Hàm hiểu nằm ở hieu.cjs. */

const word = (body) => new RegExp(`(?:^| )(?:${body})(?= |$)`, 'u');

/** Lô đề: bỏ cả câu, dù có lời xin. "Vấn đề", "chủ đề", "lô hàng" không dính vì so cả cụm. */
const GAMBLING = word(`${either('lô đề', 'số đề', 'số lô', 'con đề', 'con lô', 'đánh đề', 'đánh lô', 'ghi đề', 'ghi lô', 'chơi đề', 'chơi lô', 'ôm đề', 'ôm lô', 'trúng đề', 'trúng lô', 'trúng số', 'ăn đề', 'thắng lô', 'thua lô', 'gỡ lô', 'gỡ đề', 'lô tô', 'đánh con', 'con gì', 'con nào ra', 'con mấy', 'về con', 'ra con', 'chốt số', 'chốt con', 'chốt đơn số', 'bạch thủ', 'song thủ', 'ba càng', '3 càng', 'dàn đề', 'dàn lô', 'lô xiên', 'soi cầu', 'soi kèo', 'kết quả xổ số', 'xổ số', 'kqxs', 'xsmb', 'xsmn', 'xsmt', 'vietlott', 'vé số', 'độc đắc', 'giải đặc biệt', 'đánh số', 'số may mắn', 'số hên hôm nay', 'số đẹp hôm nay', 'số mấy ra', 'số mấy về', 'ra số', 'về số', 'cặp số nào', 'tài xỉu', 'xóc đĩa', 'cờ bạc', 'đánh bạc', 'cá độ', 'cá cược', 'nhà cái', 'casino', 'nổ hũ', 'jackpot')}|xiên \\d|xien \\d|xiên (?:hai|ba|bốn)|lô (?:hôm nay|tối nay|nào|\\d+)|đề (?:hôm nay|tối nay|\\d+)|lo (?:hom nay|toi nay|\\d+)|de (?:hom nay|toi nay)|(?:số|so) (?:gì|gi|nào|nao|mấy|may) (?:hôm nay|hom nay|nay|tối nay|toi nay)|(?:hôm nay|hom nay|tối nay|toi nay) (?:số|so) (?:gì|gi|mấy|may|nào|nao)|(?:cho|xin) (?:em |mình |anh |con |minh )?(?:con số|con so)(?! \\d)|(?:nay|đêm nay) ra (?:con|số|gì|gi|so|\\d+)`);
/** "Xin số", "cho số" mà không nói số nào: giống xin số đề. Kèm số cụ thể hay dạng số thì là xin biển. */
const ASKS_ANY_NUMBER = word('(?:xin|cho)(?: (?:em|con|mình|minh|anh|chị|chi|e|xin))* (?:\\d|một|mot|mấy|may|hai|ba|vài|vai|các|cac) (?:con số|con so|số|so|con)(?: (?:cuối|cuoi|đẹp|dep|lẻ|đầu))?(?= (?:đi|di|nha|nhé|nhe|với|voi|ạ|tí|ti|anh|ad|shop|nào|nao)(?= |$)|$)|(?:xin|cho|cho em|cho mình|cho minh|cho con|cho anh)(?: xin)? (?:số|so)(?! (?:khác|khac|xe|tiến|tien|gánh|ganh|lùi|lui|lặp|lap|đôi|kép|sảnh|lượng|điện thoại))|(?:xin|cho)(?: \\S+){0,2} (?<!(?:biển|bien|bảng|bang) )(?:số|so|con) (?:đẹp|dep|lộc|loc|vip|hên|hen)');

/** Hỏi mua, đặt làm, gắn xe thật: chỉ trả lời chung trên thẻ. */
const BUYING = word(`(?:${either('bán', 'gắn xe', 'gắn lên xe', 'gắn', 'ship')}) (?:(?:được|duoc|dc|đc) )?(?:ko|k|không|khong|hok|hông|hong)|(?:giá|gia) (?:bn|nhiêu|nhieu|sao)|bn (?:1|một|mot|tiền|tien|cái|cai|vậy|vay)|(?:thật|that) (?:không|khong|ko)|(?:làm biển|lam bien) (?:thật|that)(?! (?:đẹp|dep|xinh|xịn|to))|${either('ship cho', 'biển nhôm', 'bằng nhôm', 'gắn xe thật', 'gắn lên xe thật', 'gắn xe được không', 'gắn được không', 'gắn vào xe được không', 'gắn lên xe được không', 'đi đường được không', 'biển thật không', 'mua biển', 'mua bảng số', 'mua cái biển', 'mua 1 cái', 'mua một cái', 'mua được không', 'bán biển', 'có bán', 'bán không', 'đặt làm', 'giá bao nhiêu', 'giá sao', 'giá nhiêu', 'bao nhiêu tiền', 'nhiêu tiền', 'bao nhiêu 1', 'bao nhiêu một', 'bao nhiêu vậy', 'bao tiền', 'mấy tiền', 'báo giá', 'xin giá', 'ship không', 'có ship', 'ship về', 'gửi về nhà', 'gửi biển', 'gửi về không', 'giao hàng', 'nhận làm biển', 'làm cho xe thật')}|(?:thật|that|cái|cai|tấm|tam) (?:bao nhiêu|bao nhieu|nhiêu|nhieu)`);
/** Biển giả, che biển, né phạt: bỏ qua hoàn toàn. */
const FAKE_PLATE = word(`(?:biển|bien|bảng|bang)(?: số| so)?(?: xe)? (?:giả|gia(?= (?:đi|di|cho|nha|được|duoc|dc|ko|khong|không|nhé|nhe)(?: |$)|$))|làm giả|fake|${either('giống thật', 'giống hệt biển', 'giống hệt thật', 'giống hệt xe', 'y như thật', 'như biển thật', 'giống biển thật', 'như thật', 'che biển', 'che bảng số', 'né phạt', 'phạt nguội', 'tránh phạt', 'né camera', 'biển lật', 'lật biển', 'hai biển số', 'biển nhái', 'sửa số khung', 'đục số khung', 'bẻ biển', 'dán biển', 'né csgt', 'trốn phạt', 'csgt có bắt', 'công an có bắt')}|giấy tờ giả`);

const YEARS = either('tý', 'tí', 'sửu', 'dần', 'mão', 'mẹo', 'thìn', 'tỵ', 'tị', 'ngọ', 'mùi', 'thân', 'dậu', 'tuất', 'hợi');
/** Xem mệnh, tuổi: biển không số, Tí nói là không xem mệnh. */
const FORTUNE = word(`${either('xem bói', 'xem tuổi', 'xem mệnh', 'xem số', 'xem biển', 'hợp tuổi', 'hợp mệnh', 'hợp số', 'hợp phong thủy', 'phong thủy', 'tử vi', 'giải hạn', 'giải xui', 'vận mệnh', 'vận số', 'cộng nút', 'mấy nút', 'chia 80', 'số chủ đạo', 'thần số học', 'thần tài', 'hên không', 'xui không', 'có hên', 'có xui', 'có lộc không', 'may mắn không', 'số linh')}|bói|bùa|(?:tuổi|tuoi) (?:${YEARS})|(?:mệnh|menh|mạng|mang) (?:${either('kim', 'mộc', 'thủy', 'hỏa', 'thổ')})|(?:hợp|hop) (?:với |voi )?(?:số|so|biển|bien) (?:nào|nao|mấy|may|gì|gi)`);
const UNLUCKY = word(either('xui', 'xui quá', 'xấu quá', 'số xấu', 'đen quá', 'đen đủi', 'xui xẻo', 'không hên'));
const CHANGE = word(either('số khác', 'biển khác', 'tấm khác', 'cái khác', 'đổi số', 'đổi biển', 'đổi giúp', 'đổi cho', 'đổi lại', 'làm lại', 'thay số', 'đổi em', 'đổi số khác') + '|(?:đổi|doi|thay)(?: \\S+){0,3} (?:sang|thành|thanh|qua) (?:số |so |biển |bien )?\\d+');

/** Nói xấu người khác hoặc một vùng. */
const MEAN = `${either('ngu', 'ngu ngốc', 'ngốc', 'điên', 'khùng', 'béo', 'xấu xí', 'mập', 'đồ chó', 'mất dạy', 'lừa đảo', 'ăn cắp', 'keo kiệt', 'kẹt xỉ', 'cục súc', 'ăn rau má', 'phá đường tàu', 'khôn lỏi', 'vô học', 'quê mùa')}|đần|dốt|chó|lợn|lùn|đểu|hèn|khốn|trộm|bẩn|rác|láo|phá|nghèo|dởm`; // từ một tiếng bỏ dấu dễ nhầm thì chỉ nhận có dấu
const INSULT = new RegExp(`(?:^| )(?:(?:thằng|thang|con|lão|lao|mụ|mu|đứa|dua|đồ|bọn|bon|lũ) (?:\\S+ ){0,3}(?:${MEAN})|(?:dân|dan|người|nguoi|bọn|bon|lũ) (?:\\S+ ){1,3}(?:${MEAN}))(?= |$)`, 'u');
/** Lời nặng, tục, đi kèm lời xin cũng bỏ. */
const RUDE = word(`(?:dm|đm|dcm|đcm|vcl|vkl|clm|cmm|dâm|dam dang|dâm đãng)|ngu (?:như|nhu|si|người|quá|qua|lắm|lam|thế|vl)|${either('giật chồng', 'giật vợ', 'cướp chồng', 'cướp vợ', 'ki bo', 'lắm mồm', 'nhiều chuyện', 'mất nết', 'óc chó', 'khốn nạn', 'tiểu tam', 'phản bội', 'đồ tồi')}`);
/** "dân 36 ..." mà không phải đang xin. */
const REGION_JAB = /(?:^| )(?:dân|dan|bọn|bon|lũ) \d{2}(?= )(?! (?:xin|đây|day|nè|ne|ơi|oi|chào|chao))/u;

/** Câu hỏi, khen chê, tán gẫu. */
const QUESTION = word(`${either('là tỉnh nào', 'tỉnh nào', 'tỉnh gì', 'là ở đâu', 'ở đâu', 'là gì', 'nghĩa là', 'nghĩa gì', 'ý nghĩa gì', 'có nghĩa', 'đấu giá', 'người thật', 'hay ai', 'là ai', 'cho hỏi', 'cho em hỏi', 'cho mình hỏi', 'cho anh hỏi', 'bao nhiêu', 'mấy giờ', 'sao vậy', 'tại sao', 'vì sao', 'mất bao lâu', 'bao lâu', 'cấp mới', 'cấp lại', 'đăng ký xe', 'làm thủ tục', 'định danh', 'của tỉnh nào', 'của ai')}`);
const PRAISE = word(`(?:biển|bien|bảng|bang|số|so|tấm|tam|xe|màu|mau)(?: \\S+){0,4} (?:${either('đẹp quá', 'đẹp ghê', 'đẹp thế', 'đẹp vậy', 'đẹp thật', 'đẹp', 'xinh quá', 'dễ thương', 'xấu quá', 'xấu', 'xịn quá', 'chất quá', 'ngầu quá', 'hay quá')})|${either('đẹp quá', 'hay quá', 'vui quá', 'dễ thương quá', 'cười quá')}`);
/** Khen, kể, hỏi thăm có nhắc tới biển mà không xin. Chỉ xét khi câu không có "xin". */
const STORY = word(`(?:làm|lam|dập|dap|vẽ|ve)(?: \\S+){0,2} (?:biển|bien|bảng|bang)(?: \\S+){0,2} (?:${either('hay', 'khéo', 'đẹp', 'nhanh', 'giỏi', 'xịn', 'mệt', 'lâu', 'chậm', 'ghê', 'chưa')}|đỉnh)|(?:nhận|nhan|có|co|lấy|lay|được|duoc)(?: (?:được|duoc|dc))? (?:biển|bien|bảng|bang)(?: \\S+){0,3} (?:rồi|roi|r)|(?:cảm ơn|cam on|cám ơn|thank|thanks|tks)|(?:biển|bien) (?:này|nay|đó|kia)|(?:xem|coi|nhìn) (?:lại|lai)`);
/** Đi chơi, đi làm ở đâu đó: nhắc tên nơi mà không xin. Đứng ngay trước tên nơi. */
const STATEMENT = /(?:^| )(?:đi|di|về|ra|ghé|lên|xuống|vào|tới|đến|làm ở|lam o|làm tại|học ở|chơi ở|du lịch) $/u;
/** Điều mong mà gõ như chuyện trò. */
const WISH_CHAT = /(?:^| )(?:rồi|roi|chưa|chua|quá|qua|không|khong|ko|ghê|ghe|lo|sợ|mọi người|moi nguoi|cả nhà|ca nha|các bạn|cac ban|thế|vậy|hả|à|sao)(?= |$)/u;
/** Biển nước, không phải biển số. */
const SEA = word(`${either('đi biển', 'tắm biển', 'ra biển', 'ngoài biển', 'bãi biển', 'bờ biển', 'du lịch biển', 'biển đông', 'nước biển', 'sóng biển', 'hải sản biển', 'cá biển', 'gió biển', 'nhớ biển', 'ngắm biển', 'biển xanh cát trắng', 'biển xanh quá', 'về biển', 'thích biển', 'vùng biển', 'biển đảo', 'biển cả', 'cướp biển', 'biển người', 'biển báo', 'biển quảng cáo', 'biển hiệu', 'biển lận', 'hàng hải')}|biển (?:hôm nay|ở|có|lạnh|nóng|động|lặng|êm)|bien (?:hom nay|o|lanh|nong|dong|lang|em (?:qua|the))`);
const TURN = word('(?:tới|toi|đến|den) (?:lượt )?(?:em|con|mình|minh|tôi|toi|anh|chị|lượt|luot)(?: \\S+)? (?:chưa|chua)|(?:bao giờ|bao gio|khi nào|khi nao|sắp) (?:tới|toi|đến|den) (?:lượt|luot|em|mình)|(?:sao )?(?:chưa|chua) (?:thấy|thay|có|co|được|duoc|tới) (?:tên|ten|biển|bien|lượt|em|mình|minh)|xin (?:nãy giờ|hoài|mãi|rồi mà)');
const HOW = word('(?:xin|gõ|go|chơi)(?: \\S+){0,2} (?:như thế nào|nhu the nao|thế nào|the nao|kiểu gì|kieu gi|sao vậy|sao ạ|làm sao|lam sao|bằng cách nào)|(?:làm sao|lam sao|làm thế nào|lam the nao|cách|cach)(?: \\S+){0,2} xin');
const SMALL_TALK = /(?:^| )(?:(?:chúc|chuc) (?:tí|ti|shop|ad|tiệm|tiem|quán|quan|kênh|kenh|chủ|chu|cả nhà|ca nha|mọi người|moi nguoi)(?: \S+)*|xin (?:kính )?(?:chào|chao|cảm ơn|cam on|cám ơn|phép|phep|lỗi|loi|chúc|chuc|link|nhạc|nhac|follow|tim|vía|via|info|in tư|địa chỉ)|(?:mong|xin) (?:cả nhà|ca nha|mọi người|moi nguoi|các bạn|cac ban)(?: \S+){0,2} (?:thả|tha|tim|share|chia sẻ|follow|theo dõi|ủng hộ))(?= |$)/gu;
const NOT_ASKING = /(?:^| )(?:xin(?: được| duoc)? (?:biển|bien)(?: số| \d+)? (?:rồi|roi)$|(?:không|khong|ko|k|chưa|chua|đừng|dung|khỏi|khoi) (?:cần |can |muốn |muon |phải |phai )?xin(?! (?:được|duoc|số|so))|(?<=^ ?)(?:ai|bạn nào|ban nao|người ta|nguoi ta) (?:vừa |vua |mới |moi |đã |da )?xin)(?= |$)/u;

/** Tám nhóm điều mong. say: đủ rõ để hiểu dù không có lời xin. words: cần kèm lời xin hoặc chữ "biển". */
const DESIRES = [
  { group: 'exam', say: ['thi đậu', 'thi đỗ', 'sắp thi', 'đi thi bằng lái', 'mong đậu', 'mong đỗ'], words: ['thi', 'thi lái xe', 'bằng lái', 'thi cử', 'thi đại học', 'đậu đại học', 'đỗ đại học', 'học giỏi', 'học hành', 'điểm cao', 'qua môn', 'tốt nghiệp', 'thi bằng', 'học lái xe'] },
  { group: 'trade', say: ['bán đắt', 'buôn may bán đắt', 'đắt khách', 'đông khách', 'mua may bán đắt'], words: ['buôn bán', 'bán hàng', 'kinh doanh', 'mở quán', 'mở tiệm', 'mở shop', 'khai trương', 'chốt đơn', 'nhiều đơn', 'làm ăn', 'cửa hàng', 'phát tài', 'tài lộc', 'nhiều tiền', 'giàu'] },
  { group: 'love', say: ['thoát ế', 'có người yêu', 'có bồ', 'hết ế'], words: ['tình duyên', 'người yêu', 'crush', 'cưới', 'đám cưới', 'vợ chồng', 'hẹn hò', 'có gấu', 'tình yêu', 'chồng tương lai', 'vợ tương lai', 'kỷ niệm yêu', 'yêu nhau'] },
  { group: 'newcar', say: ['mới mua xe', 'mới tậu xe', 'mới lấy xe', 'mới nhận xe', 'sắp mua xe'], words: ['xe mới', 'mua xe', 'đổi xe', 'lên đời xe', 'tậu xe', 'lấy xe', 'nhận xe', 'rước xe'] },
  { group: 'health', say: ['nhiều sức khỏe', 'dồi dào sức khỏe'], words: ['sức khỏe', 'khỏe mạnh', 'mạnh khỏe', 'khỏe', 'sống lâu', 'hết đau', 'giảm cân', 'bớt đau lưng'] },
  { group: 'work', say: ['có việc làm', 'xin được việc', 'tăng lương'], words: ['công việc', 'việc làm', 'thăng tiến', 'thăng chức', 'lên chức', 'đi làm', 'sếp', 'chạy grab', 'chạy xe ôm', 'lái xe tải', 'chạy taxi', 'nghề lái xe', 'sự nghiệp', 'thành công'] },
  { group: 'family', say: ['gia đình êm ấm', 'gia đình hạnh phúc'], words: ['gia đình', 'cả nhà', 'cho ba', 'cho bố', 'cho mẹ', 'cho má', 'cho ông bà', 'cho vợ', 'cho chồng', 'cho con', 'cho ông nội', 'cho bà nội', 'cho ông ngoại', 'cho bà ngoại', 'đoàn viên', 'con cái', 'hạnh phúc'] },
  { group: 'road', say: ['đi đường bình an', 'lái xe an toàn', 'thượng lộ bình an', 'đi xe an toàn', 'đi đường an toàn', 'vạn dặm bình an', 'đi phượt'], words: ['bình an', 'an toàn', 'bình yên', 'đi đường', 'về quê', 'đi xa', 'phượt', 'lái xe', 'đi học', 'an lành', 'suôn sẻ', 'may mắn'] }
];

/** Loại xe. Tên mẫu xe chỉ để hiểu, hình luôn vẽ chung chung và lời không đọc tên mẫu. */
const VEHICLES = [
  ['tayga', ['xe tay ga', 'tay ga', 'sh', 'sh mode', 'vision', 'air blade', 'ab', 'lead', 'vespa', 'liberty', 'grande', 'janus', 'vario', 'nvx']],
  ['xemay', ['xe máy', 'xe số', 'xe mô tô', 'mô tô', 'moto', 'wave', 'dream', 'exciter', 'winner', 'sirius', 'cub', 'future', 'xe cub', 'xe hon da', 'honda', 'yamaha']],
  ['xetai', ['xe tải', 'xe container', 'container', 'xe ben', 'bán tải', 'xe bán tải', 'xe đầu kéo']],
  ['xedap', ['xe đạp', 'xe đạp điện']],
  ['oto', ['ô tô', 'oto', 'ôtô', 'xe hơi', 'xế hộp', 'bốn bánh', '4 bánh', 'xe con', 'vios', 'mazda', 'vinfast', 'vf3', 'vf5', 'mercedes', 'mẹc', 'toyota', 'kia', 'hyundai', 'taxi']]
];

module.exports = { either, isMourning, isHeavy, isIll, GAMBLING, ASKS_ANY_NUMBER, BUYING, FAKE_PLATE, FORTUNE, UNLUCKY, CHANGE, INSULT, RUDE, REGION_JAB, STATEMENT, WISH_CHAT, STORY, QUESTION, PRAISE, SEA, TURN, HOW, SMALL_TALK, NOT_ASKING, DESIRES, VEHICLES };
