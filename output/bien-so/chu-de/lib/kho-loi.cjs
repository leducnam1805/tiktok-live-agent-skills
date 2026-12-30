'use strict';

/**
 * Kho lời của Tí. Lời được ghép ở soan-loi.cjs: mở lời + câu vui về số + lời chúc + câu nhắc quê, tối đa 160 ký tự,
 * dài quá thì bị bỏ bớt, nên mỗi mẩu phải ngắn.
 * Chỗ trống: {ten}, {que}, {so} (số đọc ra chữ). Riêng CAM_ON_QUA có {ten} và {qua}.
 * Mã N là số nguồn trong input/y-tuong/bien-so/RESEARCH.md. Chỗ nào không ghi mã thì là sáng tác.
 * Chỉ 68 và 86 được nói "dân gian". Không hứa may mắn, tiền bạc, không nhắc quà ngoài CAM_ON_QUA.
 */

/** Hai số cuối. Trừ 68 và 86, tất cả là lời đùa sáng tác, không được nói là của dân gian. */
const CAP = {
  68: ['Dân gian đọc vui là lộc phát.', 'Sáu tám, dân gian đọc vui là lộc phát đó bạn.', /* N13 */ 'Sáu rồi tám, đọc lên nghe như nhịp thơ lục bát.', 'Đọc vui là sáu người ngồi tám chuyện.',
    'Lộc phát là dân gian đọc vui, còn Tí thấy giống cặp bánh xe.', 'Đọc vui là sáu giờ dậy, tám giờ ra đường.', 'Sáu chữ rồi tám chữ, thêm vần là thành thơ.', 'Số sáu đội thêm cái nón là thành số tám.', 'Đọc vui là sáu con vịt qua đường, tám chiếc xe đứng chờ.', 'Sáu một vòng, tám hai vòng, dập xong muốn chóng mặt.', 'Đọc vui là sáu cây số đường làng, tám lần chào hàng xóm.', 'Đọc vui là sáu người trên xe, tám cái gối ôm.'],
  86: ['Dân gian đọc vui là phát lộc.', 'Tám sáu, dân gian đọc vui là phát lộc đó bạn.', /* N13 */ 'Tám rồi sáu, như thơ lục bát đọc ngược.', 'Đọc vui là tám chuyện sáu ngày, còn một ngày nghỉ.',
    'Phát lộc là dân gian đọc vui, còn Tí thấy hai số tròn trịa.', 'Đọc vui là tám giờ hẹn, sáu người tới đúng giờ.', 'Số tám bỏ nón ra là thành số sáu.', 'Đọc vui là tám bậc thềm, sáu chậu hoa.', 'Đọc vui là tám quả trứng, sáu chú gà con mới nở.', 'Tám có hai vòng, sáu có một vòng, nhìn như chùm chìa khóa.', 'Đọc vui là tám hàng cây, sáu tiếng chim hót.', 'Đọc vui là tám tiếng đi làm, sáu giờ ăn cơm nhà.'],
  39: ['Đọc vui là ba người đi chung, chín câu chuyện kể.', 'Đọc vui là ba người hát, chín người vỗ tay.', 'Ba chín, nghe như ba nồi cơm vừa chín tới.', 'Đọc vui là ba khúc cua, khúc nào cũng chín chắn.',
    'Đọc vui là ba tô phở, chín cọng rau thơm.', 'Đọc vui là ba lần hỏi đường, chín người chỉ giúp.', 'Số ba ôm bụng cười, số chín ngẩng đầu nhìn.', 'Đọc vui là ba cái ghế, chín người nhường nhau ngồi.', 'Đọc vui là ba con mèo, chín cuộn len.', 'Đọc vui là ba giờ chiều, nồi chè vừa chín.', 'Đọc vui là ba đám mây, chín cái áo mưa mang sẵn.', 'Đọc vui là nghĩ ba lần cho chín, rồi mới nổ máy.'],
  79: ['Đọc vui là bảy giờ ra ngõ, chín giờ gặp bạn.', 'Đọc vui là bảy người đi chơi, chín túi đồ ăn.', 'Bảy chín, nghe như bảy trái xoài chín cây.', 'Đọc vui là bảy ngã rẽ, chín lần nhìn gương.',
    'Đọc vui là bảy cây cầu, chín khúc sông.', 'Đọc vui là bảy nốt nhạc, chín người hát theo.', 'Số bảy che nắng cho số chín đứng bên.', 'Đọc vui là bảy ngày nắng, chuối ngoài vườn chín hết.', 'Đọc vui là bảy bước ra sân, chín bước vào bếp.', 'Đọc vui là bảy màu sơn, Tí pha chín lần mới ưng.', 'Đọc vui là bảy chậu hoa, chín con bướm ghé chơi.', 'Bảy chín, như cây dù đứng cạnh quả bóng bay.'],
  49: ['Đọc vui là bốn mùa lái xe chín chắn.', 'Đọc vui là bốn bánh lăn, chín người vẫy chào.', 'Đọc vui là bốn món ăn, món nào cũng chín tới.',
    'Đọc vui là bốn cái ly, chín viên đá.', 'Số bốn căng buồm, số chín thả bóng bay.'],
  53: ['Đọc vui là năm ba người bạn đi chung đường.', 'Đọc vui là năm cây kem, ba người giành nhau.', 'Đọc vui là năm phút soi gương, ba phút đội mũ.',
    'Đọc vui là năm ngón tay, xòe ra đếm tới ba.', 'Số năm đội mũ, số ba ôm gối, nhìn ngộ ghê.'],
  69: ['Đọc vui là hai số quay đầu chào nhau.', 'Sáu chín xoay ngược lại, vẫn đọc là sáu chín.', 'Sáu với chín, như hai con cá bơi vòng tròn.',
    'Đọc vui là sáu giờ nấu cơm, chín giờ rửa chén xong.', 'Sáu cuộn xuống, chín vươn lên, như đang chơi bập bênh.'],
  78: ['Đọc vui là bảy tám bước là tới quán cà phê.', 'Đọc vui là bảy ngày trong tuần, ngày nào cũng tám chuyện.', 'Đọc vui là bảy món trong giỏ, món thứ tám quên ở nhà.',
    'Đọc vui là bảy cây bút chì, tám tờ giấy màu.', 'Số bảy cầm dù che cho số tám.'],
  38: ['Đọc vui là ba người ngồi tám chuyện quên giờ.', 'Ba với tám toàn nét cong, dập vui tay ghê.', 'Đọc vui là ba gói xôi, tám giờ sáng đã hết.',
    'Đọc vui là ba nhịp cầu, tám chiếc xe qua thong thả.', 'Đọc vui là ba chú mèo, tám cái chân thò khỏi thùng.'],
  12: ['Đọc vui là mười hai tháng, tháng nào cũng có chuyến đi.', 'Một rồi hai, cứ đếm từng bước mà đi.',
    'Đọc vui là một ấm trà, hai cái ly.', 'Số một đứng thẳng, số hai cúi chào, lịch sự ghê.', 'Đọc vui là một người lái, hai mắt nhìn đường.'],
  15: ['Đọc vui là đêm rằm, đường về có trăng soi.', 'Đọc vui là mười lăm phút nghỉ, uống ly nước mát.',
    'Đọc vui là một bàn tay, đủ năm ngón vẫy chào.', 'Số một đứng canh nhà, số năm đội mũ đi chơi.', 'Đọc vui là một nồi bánh, năm người canh lửa.'],
  20: ['Đọc vui là hai tay cầm lái, không buông tay nào.', 'Số hai cúi đầu, đẩy số không lăn tròn.',
    'Con vịt số hai đang ngắm cái ao số không.', 'Đọc vui là hai người đi chung, không ai ngủ gật.', 'Đọc vui là hai quả trứng chiên, không bể quả nào.'],
  24: ['Đọc vui là hai mươi bốn tiếng, nhớ ngủ đủ giấc.', 'Đọc vui là hai người bốn mắt, cùng ngắm đường.',
    'Đọc vui là hai cánh cửa, bốn ô kính sáng.', 'Con vịt số hai gặp cánh buồm số bốn.', 'Đọc vui là hai đôi dép, bốn chiếc xếp ngay ngắn.'],
  25: ['Đọc vui là hai người đi xe năm chỗ, tha hồ để đồ.', 'Đọc vui là hai ly trà, năm câu chuyện.',
    'Số hai cúi chào, số năm ngả mũ đáp lại.', 'Đọc vui là hai con mèo, năm con cá khô.', 'Đọc vui là hai bàn tay, mỗi bên năm ngón.'],
  27: ['Đọc vui là hai bánh xe, bảy ngày rong chơi.', 'Số hai như con vịt, số bảy như mái hiên che mưa.',
    'Đọc vui là hai đĩa bánh, bảy người ngồi quanh.', 'Đọc vui là hai đám mây, bảy sắc cầu vồng.', 'Đọc vui là hai giờ trưa nằm, bảy giờ tối mới dậy.'],
  45: ['Đọc vui là bốn bánh dưới đường, năm người trên xe.', 'Bốn rồi năm, bước nào ra bước đó.',
    'Số bốn căng buồm, số năm đội mũ ra khơi.', 'Đọc vui là bốn con đường, năm quán nước mía.', 'Đọc vui là bốn chân bàn, năm tô bún nóng.'],
  47: ['Đọc vui là bốn phương bảy nẻo, nẻo nào cũng có lối về.', 'Đọc vui là bốn người đá cầu, bảy người đứng coi.',
    'Đọc vui là bốn mùa hoa, bảy ngày tưới nước.', 'Số bốn chống tay, số bảy nghiêng mình hóng gió.', 'Đọc vui là bốn giờ chiều, bảy đứa thả diều.'],
  52: ['Đọc vui là năm mươi hai tuần, tuần nào cũng có chủ nhật.', 'Đọc vui là năm bài hát, hai người hát chung.',
    'Đọc vui là năm chiếc lá, hai chú sâu đang ngủ.', 'Số năm đi trước, con vịt số hai bơi theo sau.', 'Đọc vui là năm bậc thang, hai bước là lên tới.'],
  57: ['Đọc vui là năm anh em, bảy cái bánh, chia mãi chưa xong.', 'Đọc vui là năm giờ báo thức, bảy giờ mới dậy.',
    'Đọc vui là năm cửa sổ, bảy luồng gió mát.', 'Số năm đội mũ, số bảy cầm gậy đi dạo.', 'Đọc vui là năm hũ sơn, bảy cây cọ.'],
  80: ['Đọc vui là tám chuyện không hồi kết.', 'Số tám tròn, số không cũng tròn, nhìn là muốn lăn.',
    'Đọc vui là tám bánh xe, không bánh nào xì hơi.', 'Số tám là cặp kính, số không là cái đĩa.', 'Đọc vui là tám người xếp hàng, không ai chen lấn.'],
  83: ['Đọc vui là tám chuyện ba tiếng chưa xong.', 'Tám với ba trông như hai anh em.',
    'Số ba mà khép miệng lại là thành số tám.', 'Đọc vui là tám giờ tối, ba người coi phim.', 'Đọc vui là tám miếng bánh, ba người ăn no.'],
  88: ['Đọc vui là tám chuyện xong lại tám tiếp.', 'Cặp tám đứng cạnh nhau, như bốn cái bánh xe.',
    'Đọc vui là tám giờ sáng hẹn, tám giờ tối còn ngồi.', 'Tám tám, như hai người tuyết đứng cạnh nhau.', 'Đọc vui là tám bạn nhỏ, tám cây kẹo bông.'],
  89: ['Đọc vui là tám chuyện tới khi cơm chín.', 'Tám với chín đứng sát nhau, tròn trịa như chùm bóng bay.',
    'Đọc vui là tám giờ nấu, chín giờ ăn.', 'Đọc vui là tám trái xoài, trái thứ chín còn trên cây.', 'Người tuyết số tám cầm bong bóng số chín.'],
  90: ['Đọc vui là chín chắn, không vội vàng.', 'Chín mươi độ là góc vuông, Tí dập ngay ngắn luôn.',
    'Đọc vui là chín trái ổi, không trái nào còn xanh.', 'Số chín thả bóng, số không lăn theo.', 'Đọc vui là chín lần lên xe, không lần nào quên mũ.'],
  99: ['Đọc vui là lái xe chín chắn, về nhà cơm chín.', 'Cặp chín đứng cạnh, như đôi bóng bay có dây.',
    'Đọc vui là chín giờ tối ngủ, chín giờ sáng mới dậy.', 'Đọc vui là vườn chuối chín, vườn xoài cũng chín.', 'Chín với chín, như hai cái muỗng nằm chung ngăn.']
};

/** Chữ số cuối cùng, dùng khi hai số cuối không có câu riêng. Sáng tác. */
const CHU_SO = {
  0: ['Số không ở cuối, tròn vo như cái bánh xe.', 'Số không ở cuối, đọc vui là không vội gì hết.', 'Dập xong số không, Tí tưởng vừa làm rơi cái vô lăng.',
    'Cuối biển là số không, tròn như miệng đang cười.', 'Số không đứng chót, đọc vui là không quên mũ bảo hiểm.', 'Số không tròn quá, Tí phải giữ kẻo nó lăn mất.'],
  1: ['Số một ở cuối, đứng thẳng như cột đèn bên đường.', 'Cuối biển là số một, Tí dập một nhịp là xong.', 'Số một đứng chót mà dáng như đang dẫn đoàn.',
    'Một ở cuối, đọc vui là đi một vòng rồi về nhà.', 'Số một gọn gàng, khỏi tốn sơn của Tí.', 'Một đứng cuối, đọc vui là một mình một ghế, ngồi cho đã.'],
  2: ['Số hai ở cuối, cong cổ như con vịt đang bơi.', 'Hai ở cuối, đọc vui là hai tay cầm lái cho chắc.', 'Cuối biển là số hai, cúi đầu trông lễ phép ghê.',
    'Số hai có cái đuôi dài, Tí lăn sơn mãi mới hết.', 'Hai đứng chót, đọc vui là hai mắt nhìn đường.', 'Số hai như người đang quỳ buộc dây giày.'],
  3: ['Số ba ở cuối, nằm xuống là thành hai ngọn núi.', 'Ba ở cuối, đọc vui là ba bữa cơm đều về kịp.', 'Cuối biển là số ba, bụng tròn như vừa ăn no.',
    'Số ba nhìn như cái tai đang nghe nhạc.', 'Ba đứng chót, đọc vui là đi ba bước lại cười một cái.', 'Số ba uốn hai vòng, máy của Tí cũng uốn theo.'],
  4: ['Số bốn ở cuối, giống cánh buồm nhỏ đang ra khơi.', 'Bốn ở cuối, đọc vui là bốn bánh lăn đều.', 'Số bốn lộn ngược lại là thành cái ghế.',
    'Cuối biển là số bốn, nhiều góc nên Tí dập thật khéo.', 'Bốn đứng chót, đọc vui là bốn mùa đều có chỗ đi.', 'Số bốn như người chống tay lên hông, đứng ngắm xe.'],
  5: ['Số năm ở cuối, đội mũ lưỡi trai, bụng tròn vo.', 'Năm ở cuối, đọc vui là năm ngón tay vẫy chào bạn.', 'Năm đứng chót, đọc vui là quanh năm xe sạch bóng.',
    'Cuối biển là số năm, trông như cái móc treo chìa khóa.', 'Số năm trên thẳng dưới cong, dập xong thấy đã tay.', 'Đuôi là số năm, đọc vui là nghỉ năm phút rồi đi tiếp.'],
  6: ['Số sáu ở cuối, giống con ốc sên, chậm mà tới.', 'Sáu ở cuối, đọc vui là sáu giờ sáng, đường còn thoáng.', 'Số sáu tròn bụng, ngồi đâu vững đó.',
    'Sáu đứng chót, đọc vui là sáu giờ chiều, về ăn cơm thôi.', 'Cuối biển là số sáu, trồng cây chuối là thành số chín.', 'Số sáu cuộn tròn, y như con mèo của tiệm đang ngủ.'],
  7: ['Số bảy ở cuối, hơi nghiêng như đang hóng gió.', 'Bảy ở cuối, đọc vui là bảy ngày đều có chỗ đi chơi.', 'Số bảy giống mái hiên, trời mưa có chỗ núp.',
    'Cuối biển là số bảy, Tí dập hai nét là gọn.', 'Bảy đứng chót, đọc vui là bảy sắc cầu vồng sau mưa.', 'Số bảy như cây gậy của người đi dạo.'],
  8: ['Số tám ở cuối, như hai bánh xe xếp chồng lên nhau.', 'Tám ở cuối, đọc vui là tám chuyện cả buổi.', 'Số tám nằm xuống là thành cặp mắt kính.',
    'Cuối biển là số tám, uốn lượn như đường đèo.', 'Tám đứng chót, đọc vui là tám giờ pha trà, thong thả rồi đi.', 'Số tám có hai lỗ tròn, Tí tô viền mỏi cả tay.'],
  9: ['Số chín ở cuối, giống quả bóng bay có sợi dây.', 'Chín ở cuối, đọc vui là chín chắn từ lúc nổ máy.', 'Chín đứng chót, đọc vui là cơm chín rồi, về nhà thôi.',
    'Cuối biển là số chín, giống cái muỗng múc canh.', 'Số chín ngẩng cao đầu, nhìn rõ đường phía trước.', 'Đuôi là số chín, đọc vui là nghĩ cho chín rồi mới bấm còi.']
};

/** Dạng số. tuquy có thể nằm trong năm số (88889), lap gồm cả 6868 lẫn 6688, nên câu phải đúng cho cả hai. */
const DANG = {
  nguquy: ['Năm số như một, Tí dùng một khuôn dập năm lần.', 'Đếm đi đếm lại vẫn một số, khỏi sợ nhớ nhầm.', 'Dạng này gọi là ngũ quý, nhìn đều tăm tắp.',
    'Đọc một hơi năm tiếng y nhau, nghe như đánh trống.', 'Như năm anh em mặc áo giống nhau, đứng một hàng.', 'Máy kêu đúng một điệu, Tí nhịp chân theo năm cái.'],
  tuquy: ['Bốn số giống nhau, như bốn bánh của một chiếc xe.', 'Dạng này gọi là tứ quý, nhìn một cái là nhớ.', 'Bốn anh em giống hệt, Tí suýt gọi nhầm tên.',
    'Bốn nhịp máy kêu y như nhau, nghe vui tai ghê.', 'Đọc lên như đang vỗ tay bốn cái.', 'Bốn số đứng đều như bốn chân bàn.'],
  tien: ['Số đi lên từng bậc, không vội bậc nào.', /* N16: tăng dần */ 'Đọc lên như đang leo cầu thang, bước nào chắc bước đó.', 'Dập số này khỏi nhìn sổ, cứ đếm tới là xong.',
    'Số sau cao hơn số trước, như chụp hình xếp hàng.', 'Đọc số này y như hồi nhỏ tập đếm.', 'Số nối đuôi nhau, như đoàn xe đi thong thả.'],
  lui: ['Số đi xuống từng bậc, như xe từ từ xuống dốc.', 'Đọc lên như đang đếm ngược chờ đèn xanh.', 'Lùi từng số, như lùi xe vào chỗ đậu, nhớ nhìn gương.',
    'Nghe như đếm ngược tới giờ tan làm.', 'Đi lùi mà vẫn ngay hàng, Tí phục ghê.', 'Số này đọc xong là muốn hô, bắt đầu.'],
  ganh: ['Hai đầu gánh bằng nhau, đi đâu cũng cân.', /* N17: đối xứng */ 'Đọc xuôi hay đọc ngược cũng ra một số.', 'Số ở giữa làm đòn gánh, hai bên đều nhau.',
    'Nhìn như soi gương, bên này có gì bên kia có nấy.', 'Đọc tới giữa rồi quay đầu, như xe đi chợ về.', 'Dạng này gọi là số gánh, cân như cái bập bênh.'],
  lap: ['Số nào cũng có bạn đi cùng.', 'Mỗi số có mặt hai lần, Tí khỏi sợ dập thiếu.', 'Đọc lên có nhịp, như bánh xe lăn đều.',
    'Số có đôi có cặp, nhìn vui mắt ghê.', 'Nghe như có tiếng vọng, đọc một được hai.', 'Số nào cũng dập hai lượt, máy quen tay luôn.'],
  namsinh: ['Số này của riêng bạn, Tí dập thật nắn nót.', 'Năm này đáng nhớ ghê, Tí tô thêm một lớp sơn.', 'Số này khỏi cần học thuộc, nhớ sẵn trong bụng rồi.',
    'Năm sinh lên biển, nhìn là thấy thân.', 'Năm đó có thêm một người dễ thương trên đời.', 'Bánh sinh nhật thì Tí không có, có biển đồ chơi thôi.'],
  ngay: ['Ngày này lên biển rồi, khỏi lo quên.', 'Ngày của riêng bạn, Tí dập thật ngay ngắn.', 'Nhìn biển là nhớ, khỏi cần lật lịch.',
    'Tí ghi bằng máy dập, chắc hơn ghi sổ.', 'Lịch có bao nhiêu ngày, bạn chọn đúng ngày này.', 'Mỗi năm ngày này ghé một lần, biển thì ở lại hoài.']
};

/** Số vui theo điều mong. ly là lời đùa sáng tác, đọc ra được từ chính con số. trade không dùng 68, 86. */
const MONG = {
  road: [
    { so: '1515', ly: 'Đọc vui là năm nào cũng đi đến nơi, về đến chốn.' }, { so: '3030', ly: 'Đọc vui là ba mươi cây số một giờ, chậm mà chắc.' },
    { so: '1221', ly: 'Số đi ra rồi quay về, như chuyến xe về tới nhà.' }, { so: '0202', ly: 'Đọc vui là không vội, nhìn gương hai lần rồi mới đi.' },
    { so: '6006', ly: 'Đọc vui là sáu giờ đi, sáu giờ về, không vội.' }, { so: '8118', ly: 'Số tám uốn như đường đèo, số một là đoạn thẳng, cứ từ từ.' },
    { so: '1001', ly: 'Hai số một như hai hàng cây, ở giữa là đường rộng.' }, { so: '2525', ly: 'Đọc vui là hai mắt nhìn đường, năm ngón giữ tay lái.' },
    { so: '4141', ly: 'Đọc vui là bốn bánh một đường, cứ êm mà đi.' }, { so: '5757', ly: 'Đọc vui là năm bảy ngã rẽ, ngã nào cũng nhớ xi nhan.' }
  ],
  trade: [
    { so: '1212', ly: 'Đọc vui là tiệm mở cửa đủ mười hai tháng.' }, { so: '8181', ly: 'Đọc vui là tám giờ mở cửa, một nụ cười chào khách.' },
    { so: '2424', ly: 'Đọc vui là hai người bán, bốn người khen.' }, { so: '3131', ly: 'Đọc vui là ba câu chào, một câu cảm ơn.' },
    { so: '1122', ly: 'Đọc vui là một khách kể với một khách, thành hai người ghé.' }, { so: '7272', ly: 'Đọc vui là bảy ngày mở cửa, hai người thay ca.' },
    { so: '5151', ly: 'Đọc vui là năm người ghé hỏi, một người hẹn mai quay lại.' }, { so: '9191', ly: 'Đọc vui là chín món bày ngay ngắn, một cuốn sổ rõ ràng.' },
    { so: '4242', ly: 'Đọc vui là bốn mùa dọn hàng, hai tay luôn bận.' }, { so: '1357', ly: 'Số cách nhau đều đều, như khách vào tiệm từng tốp.' }
  ],
  exam: [
    { so: '1010', ly: 'Nhìn như hai điểm mười đứng cạnh nhau.' }, { so: '0909', ly: 'Đọc vui là không ẩu, nghĩ cho chín rồi mới viết.' },
    { so: '2233', ly: 'Đọc vui là hai lần đọc câu hỏi, ba lần xem lại bài.' }, { so: '3210', ly: 'Như đếm ngược tới giờ mở bài, hít một hơi thật sâu.' },
    { so: '1200', ly: 'Đọc vui là mười hai giờ đêm, không học nữa, ngủ thôi.' }, { so: '7117', ly: 'Đọc vui là bảy giờ dậy, một bữa sáng no rồi đi thi.' },
    { so: '4554', ly: 'Đọc vui là bốn câu dễ làm trước, năm câu khó làm sau.' }, { so: '2112', ly: 'Đọc vui là hai cây bút, một cục tẩy, vậy là đủ đồ.' },
    { so: '8008', ly: 'Đọc vui là tám giờ tối ngồi học, không ôm điện thoại.' }, { so: '6116', ly: 'Đọc vui là sáu môn, học từng môn một.' }
  ],
  love: [
    { so: '2222', ly: 'Đọc vui là đi đâu cũng có đôi.' }, { so: '1102', ly: 'Đọc vui là một với một, không lẻ loi, thành hai.' },
    { so: '9292', ly: 'Đọc vui là chín bỏ làm mười, hai người cùng nhường.' }, { so: '8282', ly: 'Đọc vui là tám chuyện cả tối, chỉ có hai người.' },
    { so: '2002', ly: 'Đọc vui là hai người ở hai đầu, không ngại đường xa.' }, { so: '1414', ly: 'Đọc vui là một bó hoa, bốn câu ấp úng.' },
    { so: '1313', ly: 'Đọc vui là một lời hỏi thăm, ba ngày còn nhớ.' }, { so: '5252', ly: 'Đọc vui là năm lần hẹn, hai người đều tới sớm.' },
    { so: '7227', ly: 'Đọc vui là bảy ngày trong tuần, hẹn nhau hết hai ngày.' }, { so: '6226', ly: 'Hai số hai đứng giữa, như hai người ngồi sát nhau.' }
  ],
  family: [
    { so: '4444', ly: 'Như bốn người ngồi chung một mâm cơm.' }, { so: '9009', ly: 'Đọc vui là cơm chín rồi, không ai ăn trước.' },
    { so: '8448', ly: 'Đọc vui là tám chiếc đũa, vừa đủ bốn người.' }, { so: '6556', ly: 'Đọc vui là sáu giờ dọn cơm, năm phút sau đủ mặt.' },
    { so: '3311', ly: 'Đọc vui là ba bữa cơm, một mái nhà.' }, { so: '1717', ly: 'Đọc vui là một ấm trà, bảy câu chuyện nhà.' },
    { so: '5005', ly: 'Đọc vui là năm người về ăn cơm, không thiếu ai.' }, { so: '7337', ly: 'Đọc vui là bảy ngày trong tuần, ba thế hệ một nhà.' },
    { so: '2323', ly: 'Đọc vui là hai đĩa rau, ba món mặn, mời cả nhà.' }, { so: '1881', ly: 'Số một như hai cánh cửa, bên trong cả nhà đang tám chuyện.' }
  ],
  health: [
    { so: '1818', ly: 'Số một đứng thẳng, số tám lắc eo, như đang tập thể dục.' }, { so: '6767', ly: 'Đọc vui là sáu ngày tập, ngày thứ bảy ngủ nướng.' },
    { so: '8080', ly: 'Đọc vui là ngủ tám tiếng, không thức khuya.' }, { so: '3535', ly: 'Đọc vui là ba mươi lăm phút đi bộ, chậm cũng được.' },
    { so: '0505', ly: 'Đọc vui là không lười, năm giờ sáng dậy tập.' }, { so: '4343', ly: 'Đọc vui là bốn mùa vận động, ba bữa có rau.' },
    { so: '2828', ly: 'Đọc vui là hai buổi trong ngày, uống đủ tám ly nước.' }, { so: '1616', ly: 'Đọc vui là một vòng hồ, sáu người đi bộ chung.' },
    { so: '5511', ly: 'Đọc vui là vươn vai năm cái, hít sâu một hơi.' }, { so: '2200', ly: 'Đọc vui là hai mươi hai giờ, tắt đèn đi ngủ.' }
  ],
  newcar: [
    { so: '0001', ly: 'Đồng hồ xe vừa nhảy số đầu tiên.' }, { so: '0011', ly: 'Đọc vui là không trầy, không xước, một xe một chủ.' },
    { so: '0012', ly: 'Đọc vui là không bụi, không trầy, một tuần rửa hai lần.' }, { so: '1000', ly: 'Đọc vui là một ngàn cây số đầu, chạy thật êm.' },
    { so: '5050', ly: 'Đọc vui là năm lần ngắm xe, không lần nào chán.' }, { so: '0110', ly: 'Hai số không như hai bánh xe, lăn vòng đầu tiên.' },
    { so: '1331', ly: 'Đọc vui là một chiếc xe mới, ba người xin đi ké.' }, { so: '2121', ly: 'Đọc vui là hai chiếc chìa khóa, một chiếc xe mới.' },
    { so: '4040', ly: 'Đọc vui là bốn bánh mới tinh, không dính hạt bụi nào.' }, { so: '0707', ly: 'Đọc vui là không quên rửa xe, bảy ngày một lần.' }
  ],
  work: [
    { so: '1234', ly: 'Xong việc này mới tới việc kia.' }, { so: '8558', ly: 'Đọc vui là tám giờ vào làm, năm giờ ra về.' },
    { so: '5522', ly: 'Đọc vui là năm ngày làm việc, hai ngày nghỉ ngơi.' }, { so: '6336', ly: 'Đọc vui là sáu việc chia ba người, ai cũng nhẹ.' },
    { so: '7171', ly: 'Đọc vui là bảy việc trong sổ, gạch từng việc một.' }, { so: '3434', ly: 'Đọc vui là ba việc gấp, bốn người cùng làm.' },
    { so: '0901', ly: 'Đọc vui là không trễ, chín giờ họp, không quá một tiếng.' }, { so: '2211', ly: 'Đọc vui là hai tay làm, một ly cà phê bên cạnh.' },
    { so: '5566', ly: 'Đọc vui là năm giờ tan làm, sáu giờ ăn cơm.' }, { so: '7700', ly: 'Đọc vui là bảy giờ tối, không mở máy làm nữa.' }
  ]
};

/** Lời chúc khi người xem vừa nói điều mong vừa tự chọn số. Sáng tác. */
const CHUC_MONG = {
  road: ['Chúc chuyến này của bạn đi êm, về cũng êm.', 'Đường xa thì ghé nghỉ dọc đường, đừng ráng nha.', 'Chúc {ten} đường nào cũng có người chờ ở cuối.', 'Nhắn người nhà giờ về, rồi cứ từ từ mà đi.', 'Chúc bạn lên xe vui, xuống xe cũng vui.'],
  trade: ['Chúc bạn mở cửa gặp khách dễ thương.', 'Chúc {ten} dọn hàng gọn, về nhà sớm.', 'Chúc bạn bán hàng vui, khách quen hay ghé.', 'Nhớ ăn đúng bữa rồi hãy bán tiếp nha.', 'Chúc quầy hàng của bạn lúc nào cũng có tiếng cười.'],
  exam: ['Chúc {ten} làm bài thong thả.', 'Ngủ đủ giấc, vào phòng thi cho tỉnh nha.', 'Chúc bạn đọc kỹ câu hỏi, viết chắc từng ý.', 'Nhớ mang đủ bút với giấy tờ nha.', 'Học tới đâu chắc tới đó là giỏi rồi.'],
  love: ['Chúc {ten} đi có người nhớ, về có người đón.', 'Thương ai thì nhớ chở họ về tận cửa nha.', 'Chúc chuyện thương của bạn cứ nhẹ nhàng mà tới.', 'Thích thì nói một câu tử tế, đừng im hoài nha.', 'Chúc bạn có người nhắn hỏi, đi tới đâu rồi.'],
  family: ['Chúc nhà mình bữa cơm nào cũng đủ mặt.', 'Cuối tuần chở cả nhà đi một vòng nha.', 'Chúc {ten} về tới cửa là nghe tiếng cười.', 'Rảnh thì gọi về nhà hỏi thăm một câu nha.', 'Chúc cả nhà bạn vui từ trong bếp ra tới ngõ.'],
  health: ['Chúc bạn ăn ngon, ngủ đủ, đi lại nhẹ nhàng.', 'Nhớ uống nước, vươn vai một cái nha.', 'Thức khuya vừa vừa thôi nha bạn.', 'Chúc {ten} sáng nào cũng có chút nắng sớm.', 'Đi bộ một vòng đi, xe để Tí trông cho.'],
  newcar: ['Chúc {ten} làm quen xe mới thật thong thả.', 'Xe mới thì cứ chạy êm, tập cho quen tay nha.', 'Chúc xe mới của bạn đi đâu cũng về sạch bóng.', 'Lỡ có trầy một chút cũng đừng buồn nha.', 'Nhớ tìm chỗ bật đèn với gạt nước trước nha.'],
  work: ['Chúc bạn việc gọn, về sớm.', 'Việc nhiều thì làm từng cái, nhớ nghỉ trưa nha.', 'Chúc {ten} đi làm vui, tan làm càng vui.', 'Chúc bạn gặp toàn đồng nghiệp dễ thương.', 'Xong việc thì tắt máy, về nhà thôi nha.']
};

/** Mở lời. {so} có khi là ngày ("hai mươi tháng mười một"), nên không viết "số {so}".
 * {so} hay tận cùng bằng "không", nên ngay sau nó không được là "mới", "tới", "nóng": nghe thành "không mới", "không tới". */
const MO_LOI = {
  que: ['{ten} ơi, biển {que} {so} đây.', 'Biển {que} {so} của {ten} đây nha.', 'Tí dập xong biển {que} {so} cho {ten} rồi.', 'Chào {ten}, đây là biển {que} {so} nha.',
    '{que} có mặt rồi {ten} ơi, biển {so} nè.', '{ten} nhận biển {que} {so} nha.', 'Tí gửi {ten} tấm biển {que}, {so}.', 'Xe {que} tới rồi {ten} ơi, biển {so}.',
    'Có biển {que} cho {ten} rồi nè, {so}.', 'Máy vừa nhả biển {que} {so}, của {ten} đó.', 'Nghe {ten} nhắc {que} là Tí lên khuôn liền, {so}.', '{ten} coi nè, biển {que} vừa ra lò, {so}.',
    'Biển {que} còn thơm mùi sơn, {so}, của {ten} nha.', 'Tí dập mã {que} thật rõ cho {ten}, biển {so}.', 'Tiệm có thêm xe {que}, biển {so} của {ten}.'],
  tron: ['Tí dập cho {ten} biển {so}.', '{ten} ơi, biển {so} đây.', 'Biển {so} của {ten} xong rồi nè.', 'Chào {ten}, đây là biển {so} nha.',
    'Tấm {so} này là của {ten} nha.', 'Máy vừa nhả ra biển {so}, {ten} nhận nha.', 'Ra lò rồi {ten} ơi, tấm {so} nè.', 'Tí cầm ra cho {ten} biển {so} nè.',
    'Xe đồ chơi của {ten} mang biển {so} nha.', 'Có ngay biển {so}, gửi {ten} nè.', 'Sơn vừa ráo, biển {so} của {ten} nha.', 'Tới lượt {ten} rồi, biển {so} đây.',
    'Gửi {ten} tấm biển {so}, còn thơm mùi sơn.', 'Cảm ơn {ten} đã đợi, biển {so} đây nha.']
};

/** Lời chúc chung, luôn là đi an toàn. Phần lớn gọi "bạn" vì mở lời đã có tên. Sáng tác. */
const CHUC = [
  'Chúc bạn đi đường bình an.', 'Chúc {ten} đi nhẹ nhàng, về vui vẻ.', 'Cứ chạy chậm mà chắc nha bạn.', 'Nhớ đội mũ bảo hiểm, cài quai cho chắc nha.',
  'Mệt thì ghé lề nghỉ, đường vẫn còn đó.', 'Chúc bạn đi đâu cũng gặp đèn xanh.', 'Uống rượu bia rồi thì để xe ở nhà nha.', 'Có điện thoại thì tấp vô lề rồi hãy nghe nha.',
  'Chúc bạn tay lái vững, lòng thong thả.', 'Trời mưa đường trơn, chạy chậm lại nha.', 'Chúc chuyến nào của bạn cũng về kịp bữa cơm.', 'Qua ngã tư nhớ ngó hai bên nha.',
  'Chúc bạn xăng đầy bình, đường thoáng.', 'Đi đâu xa nhớ nhắn người nhà một câu nha.', 'Chúc đường bạn đi êm như mới trải nhựa.', 'Ra đường nhường nhau một chút là ai cũng vui.',
  'Chúc bạn ra ngõ gặp chuyện vui.', 'Buồn ngủ thì chợp mắt một lát rồi hãy lái.', 'Chúc {ten} thong dong trên mọi nẻo đường.', 'Đi xa nhớ kiểm tra phanh trước nha.',
  'Chúc bạn đi nắng có mũ, đi mưa có áo.', 'Quẹo thì nhớ bật xi nhan nha bạn.', 'Chúc bạn về tới cửa là nghe mùi cơm.', 'Cứ từ từ, nhà vẫn ở đó chờ bạn.',
  'Chúc bánh xe lăn êm, không dính cây đinh nào.', 'Đi đêm nhớ bật đèn cho sáng nha.', 'Chúc bạn gặp toàn người biết nhường đường.', 'Nhớ giữ khoảng cách với xe trước nha.',
  'Chúc bạn đi vui, về khỏe.', 'Kẹt xe thì hít thở sâu, đừng bấm còi nha.', 'Chúc {ten} đi đâu cũng có chuyện hay để kể.', 'Lên ô tô nhớ thắt dây an toàn nha.',
  'Chúc xe khỏe, người cũng khỏe.', 'Tới nơi rồi hãy trả lời tin nhắn nha.', 'Chúc bạn đậu xe đâu cũng có bóng mát.', 'Trễ vài phút cũng được, miễn tới nơi an toàn.',
  'Chúc đường về nhà lúc nào cũng thấy gần.', 'Chở ai phía sau thì chạy êm êm nha.', 'Chúc bạn sáng đi thong thả, chiều về thảnh thơi.', 'Uống miếng nước rồi hãy lên đường nha.',
  'Chúc bạn khúc cua nào cũng êm.', 'Thấy đèn vàng thì dừng, đừng cố nha.'
];

const NHAC_QUE = ['Lần sau nhớ nói thêm quê nha.', 'Bữa nào ghé lại, kể Tí nghe quê ở đâu nha.', 'Đầu biển đang là ngôi sao, chờ tên quê của bạn.', 'Lần tới thêm tên tỉnh cho Tí nha.',
  'Cho Tí biết quê thì lần sau có mã tỉnh luôn.', 'Mà quê bạn ở đâu vậy, lần sau nhắn Tí với.', 'Còn thiếu tên quê, để dành lần sau nha.', 'Lần sau nói tên quê, Tí thay ngôi sao cho.'];

const TINH_HUONG = {
  // tang, om: không tên, không con số, không đùa, không đoán chuyện gì xảy ra. om dùng cho cả chuyện nặng lòng khác.
  tang: ['Tí gửi bạn tấm biển này. Mong nhà mình nương tựa nhau.', 'Tấm này Tí làm thật chậm, thật cẩn thận. Gửi bạn, mong bạn giữ gìn sức khỏe.',
    'Tí đặt tấm biển này ở chỗ yên tĩnh nhất trong tiệm. Mong lòng bạn được nhẹ hơn.', 'Tí làm xong rồi, gửi bạn. Mong lúc này bên bạn luôn có người ngồi cùng.',
    'Tấm biển này Tí để riêng cho bạn. Hôm nay mình cứ chậm lại, không sao đâu.', 'Tí không biết nói gì nhiều, chỉ xin gửi bạn tấm biển này. Tí thương.'],
  om: ['Tí gửi bạn tấm biển này. Mong nhà mình có thêm sức, từng ngày một.', 'Tí nghe rồi, Tí thương. Mong mỗi ngày tới dễ chịu hơn một chút.',
    'Tí làm tấm này bằng cả tấm lòng. Mong bạn luôn có người ở bên.', 'Tấm biển của bạn đây. Lo tới đâu cũng nhớ ăn uống, nghỉ ngơi nha.',
    'Tí để tấm này ở chỗ ấm nhất trong tiệm. Mong nhà mình được yên lòng.', 'Tí gửi tấm này, mong bạn đỡ mệt. Mình cứ đi từng bước nhỏ thôi.'],
  // menh: biển bốn ngôi sao, không có số, không ghép thêm câu nào.
  menh: ['Tí không xem mệnh, chỉ làm đồ chơi thôi. Tặng {ten} tấm biển toàn sao, chúc {ten} đi đường an toàn.', 'Chuyện mệnh tuổi thì Tí chịu, Tí chỉ rành máy dập. Gửi {ten} tấm biển bốn ngôi sao nha.',
    'Tí là thợ đồ chơi, không biết coi tuổi đâu. Biển của {ten} toàn sao, sáng cả tiệm luôn.', 'Hợp hay không thì Tí không dám nói. Tí dập cho {ten} bốn ngôi sao, nhớ lái xe thong thả nha.',
    'Sổ của Tí chỉ ghi màu sơn, không ghi mệnh. Tặng {ten} tấm biển đầy sao nè.', 'Tí không đoán được gì đâu, chỉ biết chúc {ten} đi đến nơi, về đến chốn. Biển ngôi sao đây nha.'],
  // cap: khớp lượt miễn phí mỗi 10 phút, không ghép thêm câu nào.
  cap: ['Tí dập cho {ten} tấm đầu tiên đây. Khoảng mười phút nữa xin tiếp nha. Chúc hai bạn đi đường bình an.', 'Cặp biển thì Tí làm từng tấm. {ten} nhận trước tấm {so}, chừng mười phút nữa ghé xin tấm kia nha.',
    'Máy của Tí mỗi lượt ra một tấm thôi. Biển {so} của {ten} đây, khoảng mười phút nữa mình làm tiếp nha.', 'Tấm thứ nhất của {ten} là biển {so}. Đợi khoảng mười phút rồi nhắn Tí làm tấm thứ hai nha.',
    'Có đôi thì phải từ từ. {ten} giữ tấm này trước, tầm mười phút nữa xin thêm cho đủ cặp nha.', 'Xong một nửa rồi {ten} ơi, đây là biển {so}. Nửa còn lại, khoảng mười phút nữa nhắn Tí nha.'],
  // mau: thay câu mở lời, biển luôn màu tím.
  mau: ['Tiệm Tí chỉ có màu đồ chơi, biển {so} của {ten} đây.', 'Màu đó tiệm không có, Tí sơn tím cho {ten} nha, biển {so}.', 'Kệ sơn của Tí toàn màu đồ chơi. {ten} nhận biển {so}, sơn tím nha.',
    'Tí chỉ có tím, hồng, xanh rêu với nâu. Biển {so} của {ten} màu tím nè.', 'Xe đồ chơi thì đi với sơn đồ chơi. Tím này là biển {so} của {ten}.', 'Tí lục hết kệ, còn hũ sơn tím là đẹp nhất. Biển {so} đây {ten}.'],
  // xui: thay câu mở lời. Không chê số cũ, không nói số mới tốt hơn.
  xui: ['Số nào cũng vui như nhau, Tí làm tấm khác nha. Biển {so} đây.', 'Tí thấy số nào cũng dễ thương. {ten} muốn đổi thì có biển {so} nè.', '{ten} thích tấm khác thì Tí dập tấm khác, có gì đâu. Biển {so} nha.',
    'Con số chỉ là con số thôi {ten} ơi. Tí đổi cho vui, biển {so} nè.', 'Số nào Tí cũng quý. Lần này tới lượt {so}, của {ten} nha.', 'Có tấm mới cho {ten} đây, {so}. Tấm nào Tí cũng dập kỹ như nhau.']
};

/** Hiện trong khung thoại lúc Tí bắt đầu làm. */
const MO_DAU = {
  plain: ['Có ngay, để Tí lên khuôn.', 'Tới liền, máy nóng rồi nè.', 'Để Tí chọn tấm phôi đẹp.', 'Tí nghe rồi, dập liền đây.', 'Coi Tí dập nha.', 'Chờ Tí xíu, xong ngay.'],
  road: ['Đi chậm mà chắc nha.', 'Để Tí đội mũ cho xe đã.', 'Tấm này Tí siết ốc thật chặt.', 'Chuyện đi đường là phải kỹ.', 'Xe này Tí cho chạy từ từ.'],
  exam: ['Chuyện thi cử à, để Tí dập cho ngay ngắn.', 'Thi hả, Tí hồi hộp giùm luôn.', 'Để Tí gọt cây bút chì đã.', 'Hít sâu một cái, Tí làm liền.', 'Tí dập khẽ cho bạn còn học.'],
  love: ['Chuyện này Tí cũng đang mong.', 'Ơ, Tí ngại giùm luôn nè.', 'Khoan, để Tí gãi đầu đã.', 'Nghe mà tay Tí run run.', 'Tí giữ bí mật cho nha.'],
  sad: ['Tí nghe rồi. Tí làm ngay.', 'Dạ, Tí làm thật nhẹ tay.', 'Để Tí làm tấm này thật chậm.', 'Tí hiểu rồi, bạn đợi Tí nha.', 'Tí ở đây, Tí làm cho bạn.']
};

/** Lấy lần lượt từ đầu. Tránh số lặp, năm, và đuôi hay bị gán với lô đề (38, 39, 78, 79, 68, 86, 49, 53, 69). */
const SO_TAY = [
  '2580', '4075', '3170', '6092', '8351', '5724', '9416', '1647', '7302', '0825',
  '4190', '6257', '3584', '1703', '9061', '7428', '2946', '5183', '8640', '3715',
  '0472', '6524', '1895', '9230', '4817', '7045', '5291', '3607', '8164', '2759',
  '6380', '1524', '9702', '0517', '4863', '7290', '3948', '5612', '8027', '1459',
  '6715', '2183', '9054', '7341', '0652', '3897', '5820', '8246', '1097', '4625'
];

/**
 * Có chuỗi này trong số thì bỏ câu vui, chỉ chúc đi đường. Claude tự soạn, chủ kênh thêm bớt được.
 * Mốc lịch sử và ngày lễ trang nghiêm, số gọi khẩn cấp, số gắn với chất cấm hoặc nhóm thù ghét, số gắn với chuyện tang và tuổi hạn, tiếng lóng chê bai.
 */
const NHAY_CAM = [
  '1945', '1954', '1969', '1975', '3004', '30-04', '0209', '02-09', '2707', '27-07', '8964', '0911', '11-09',
  '113', '114', '115',
  '420', '1488',
  '7749', '4953', '5349', '6677'
];

const MOI = [
  'Máy tra dầu xong rồi. Bạn quê ở đâu, gõ tên tỉnh để Tí dập biển nha.', 'Sổ của Tí có đủ các tỉnh. Quê bạn ở đâu, nói Tí nghe nha.',
  'Xe đồ chơi đậu đầy tiệm mà chưa có biển. Bạn muốn xe mang tên quê nào?', 'Ai xa nhà lâu rồi, gõ tên quê vô đây, Tí dập cho một tấm.',
  'Tí đang lau máy cho bóng. Bạn người tỉnh nào, nhắn Tí một tiếng nha.', 'Mỗi tỉnh có mã riêng. Bạn gõ tên quê, Tí tìm mã cho.',
  'Gõ có dấu hay không dấu Tí đều hiểu. Cứ gõ tên quê bạn nha.', 'Giá treo đang chờ thêm một tên quê nữa. Của bạn là tỉnh nào?',
  'Mới vào tiệm hả bạn? Gõ xin biển với tên quê là Tí lên khuôn.', 'Tí chưa biết bạn từ đâu ghé chơi. Kể Tí nghe tên tỉnh nha.',
  'Con mèo của tiệm cũng đang ngóng khách. Bạn quê ở đâu vậy?', 'Quê gần hay quê xa, biển nào Tí cũng làm kỹ như nhau. Bạn gõ tên tỉnh nha.',
  'Đang đi làm xa hả bạn? Gõ tên quê, Tí gắn lên xe đồ chơi cho đỡ nhớ.', 'Tí vừa pha ấm trà. Mời bạn ngồi chơi, kể tên quê cho Tí dập biển.'
];

/** Tấm mẫu lúc vắng. Câu nào cũng nói rõ là của tiệm, không giả người xem. */
const BIEN_MAU = [
  'Tấm này là biển của tiệm. Tí dập thử cho máy khỏi buồn.', 'Tí làm một tấm cho tiệm, coi máy dập còn đều không.', 'Biển của tiệm đây, Tí dập để khỏi quên nghề.',
  'Đang vắng, Tí làm cho tiệm một tấm, nghe máy kêu cho vui.', 'Xe đồ chơi của tiệm cũng cần có biển chứ. Tí làm liền.', 'Tí thử hũ sơn mới trên biển của tiệm. Nhìn cũng được ha.',
  'Biển của tiệm xong rồi. Con mèo gật đầu là Tí yên tâm.', 'Con lăn vừa tra dầu, Tí lăn thử một tấm của tiệm.', 'Tấm này tiệm giữ lại trưng. Coi từng số lên khuôn nè.',
  'Tí dập chậm một tấm của tiệm, cho ai mới vào coi từ đầu.', 'Đồ chơi thôi mà Tí kỹ lắm. Đây là biển của tiệm nha.', 'Tí gõ nhẹ vào máy, ra được một tấm cho tiệm nè.',
  'Tập tay nghề chút xíu. Biển của tiệm, dập cho thẳng hàng.', 'Kệ của tiệm còn trống một ô, Tí làm một tấm bày lên.'
];

/** Chỉ cảm ơn, giọng trung tính: người tặng có thể đang có chuyện buồn. Không hứa làm ngay. */
const CAM_ON_QUA = ['Cảm ơn {ten} đã tặng {qua}.', 'Tí nhận được {qua} của {ten} rồi, cảm ơn nha.', '{ten} tặng {qua}, Tí cảm ơn nhiều.', 'Tí cảm ơn {ten} về {qua} nha.',
  'Có {qua} từ {ten}. Tí xin cảm ơn.', '{ten} ơi, Tí thấy {qua} rồi. Cảm ơn tấm lòng của {ten}.', 'Tí cúi đầu cảm ơn {ten} vì {qua}.', 'Cảm ơn {ten} nhiều nha, {qua} Tí xin nhận.'];

const CAM_ON_TIM = ['Cảm ơn cả nhà đã thả tim cho Tí.', 'Tim bay đầy tiệm rồi, Tí cảm ơn mọi người.', 'Máy đang ồn mà Tí vẫn thấy tim nha. Cảm ơn cả nhà.', 'Tí cười nãy giờ luôn. Cảm ơn mọi người thả tim.',
  'Cả nhà dễ thương ghê, Tí cảm ơn nha.', 'Tim của mọi người làm tiệm ấm hẳn lên. Tí cảm ơn.', 'Tí lau tay, cúi chào, cảm ơn cả nhà.', 'Con mèo cũng ngước lên nhìn tim kìa. Cảm ơn mọi người nha.'];

/** text đọc lúc bắt đầu, gift đọc khi làm xong. */
const CA_PHONG = {
  tang: [
    { so: '1515', text: 'Tấm này Tí tặng cả phòng, ai đang xem cũng có phần.', gift: 'Một năm một năm, năm nào cũng vậy, chúc cả nhà đi đến nơi, về đến chốn.' },
    { so: '2323', text: 'Tí làm một tấm biển chung cho cả nhà mình nè.', gift: 'Hai ba hai ba, đi đâu cũng có nhau. Chúc mọi người lên đường vui, về nhà khỏe.' },
    { so: '4567', text: 'Biển này không của riêng ai, Tí dập tặng mọi người.', gift: 'Số đi từng bậc, mình cũng đi từng đoạn. Chúc cả nhà tay lái vững vàng.' },
    { so: '1234', text: 'Cả nhà đếm theo máy với Tí nha. Một, hai, ba, bốn.', gift: 'Đếm xong là có biển chung rồi. Chúc cả phòng đi chậm mà vui.' },
    { so: '6006', text: 'Người ở nhà, người xa nhà, tấm này Tí tặng hết.', gift: 'Chúc ai còn trên đường sớm về tới cửa, ai ở nhà có người về ăn cơm.' },
    { so: '8080', text: 'Tí đổ đầy hũ sơn rồi, làm cho cả phòng một tấm thật tươi.', gift: 'Biển chung đây. Đi xe máy nhớ đội mũ, đi ô tô nhớ thắt dây an toàn nha.' },
    { so: '2525', text: 'Cảm ơn mọi người ngồi chơi với Tí. Để Tí dập tặng cả nhà một tấm.', gift: 'Tấm này treo giữa tiệm cho ai vào cũng thấy. Chúc mọi người đi đứng thong thả.' }
  ],
  chao: [
    { so: '1357', text: 'Tí mở cửa tiệm rồi đây. Máy tra dầu, sơn pha sẵn, mời cả nhà vào chơi.', gift: 'Tấm đầu tiên là của tiệm. Bạn quê ở đâu, gõ tên tỉnh để Tí dập nha.' },
    { so: '0110', text: 'Chào cả nhà, Tí đây. Tiệm của Tí làm biển đồ chơi cho xe đồ chơi.', gift: 'Máy chạy êm rồi đó. Bạn nói tên quê, Tí lên khuôn cho.' },
    { so: '1001', text: 'Đèn sáng, cửa mở, con mèo cũng dậy rồi. Tí dập tấm mở màn nha.', gift: 'Chào mọi người mới ghé. Biển này để chơi thôi, không phải biển thật nha. Quê bạn ở đâu vậy?' },
    { so: '1212', text: 'Ai vừa vào thì ngồi đây với Tí. Để Tí chạy thử máy cho mọi người coi.', gift: 'Vậy là xong tấm chạy thử. Giờ tới quê của bạn, nhắn Tí tên tỉnh nha.' }
  ],
  khep: [
    { so: '2002', text: 'Tí tắt máy, lau bàn nghỉ tay đây.', gift: 'Chúc cả nhà lái xe an toàn, hẹn gặp lại.' },
    { so: '8008', text: 'Tấm cuối của buổi này, Tí dập thật chậm cho mọi người coi.', gift: 'Cảm ơn cả nhà đã ngồi chơi với Tí. Nghỉ ngơi nha, ra đường nhớ đội mũ.' },
    { so: '3003', text: 'Con mèo ngủ rồi, Tí cũng xin khép cửa tiệm nha.', gift: 'Hẹn mọi người buổi sau. Ai còn trên đường thì cứ từ từ mà về.' },
    { so: '5005', text: 'Tí xếp xe lên kệ, đậy nắp hũ sơn. Buổi này vui ghê.', gift: 'Tí chào cả nhà. Đi đâu thì đi, nhớ về ăn cơm nha.' }
  ]
};

module.exports = { CAP, CHU_SO, DANG, MONG, CHUC_MONG, MO_LOI, CHUC, NHAC_QUE, TINH_HUONG, MO_DAU, SO_TAY, NHAY_CAM, MOI, BIEN_MAU, CAM_ON_QUA, CAM_ON_TIM, CA_PHONG };
