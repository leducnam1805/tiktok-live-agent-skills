'use strict';

/**
 * KHO THẺ "Rút thẻ đầu năm" (Rùa Xuân). Toàn bộ do Claude sáng tác, chưa ai duyệt. // sáng tác
 * Mỗi thẻ: { id, name, group, line, task }.
 *   group: chung | hoc | viec | giadinh | binhan | diu
 *   line: lời chúc, chỉ "chúc", "mong"
 *   task: một việc nhỏ làm được trong vài phút; thẻ diu không có việc gọi người thân hay ăn cùng ai
 *   line + " " + task tối đa 105 ký tự (để lời đọc kể cả tên 26 ký tự không quá 160)
 */
const mk = (group, rows) => rows.map(([id, name, line, task]) => ({ id, name, group, line, task }));

const CHUNG = mk('chung', [
  ['canh-mai', 'Thẻ Cành Mai', 'Chúc bạn ngày mới nhẹ như cánh mai rơi trên hiên.', 'Đứng dậy và vươn vai ba nhịp.'],
  ['ong-tre', 'Thẻ Ống Tre', 'Mong bạn rút được một điều vui nhỏ từ ống tre hôm nay.', 'Viết điều vui ấy lên một mảnh giấy nhớ.'],
  ['qua-quat', 'Thẻ Quả Quất', 'Chúc bạn một ngày tròn trịa và vàng ươm như quả quất.', 'Tìm quanh bạn một thứ màu vàng và ngắm nó.'],
  ['nang-mai', 'Thẻ Nắng Mai', 'Chúc bạn có chút nắng ấm trên vai buổi sáng.', 'Đứng gần cửa sổ một phút.'],
  ['gio-xuan', 'Thẻ Gió Xuân', 'Mong gió xuân thổi bay những bụi mệt trong lòng bạn.', 'Mở cửa sổ cho gió vào một lát.'],
  ['buoc-chan', 'Thẻ Bước Chân', 'Chúc bạn bước nhẹ, đi chậm mà vẫn tới nơi.', 'Đi bộ quanh nhà vài phút.'],
  ['chen-tra', 'Thẻ Chén Trà', 'Mong bạn có một chén trà ấm đúng lúc cần.', 'Pha một ly nước ấm và uống thật chậm.'],
  ['mam-non', 'Thẻ Mầm Non', 'Chúc bạn có điều gì đó nhú mầm xanh trong ngày.', 'Viết một điều bạn muốn thử làm.'],
  ['la-xanh', 'Thẻ Lá Xanh', 'Chúc bạn thấy một chiếc lá xanh và mỉm cười.', 'Nhìn ra ngoài và tìm một màu xanh.'],
  ['hien-nha', 'Thẻ Hiên Nhà', 'Mong hiên nhà bạn luôn có chỗ cho một buổi sáng chậm.', 'Ngồi yên một phút, không làm gì cả.'],
  ['chim-se', 'Thẻ Chim Sẻ', 'Chúc bạn nghe được một tiếng chim vui tai.', 'Dừng lại nghe quanh mình nửa phút.'],
  ['mua-xuan', 'Thẻ Mưa Xuân', 'Mong cơn mưa xuân rửa nhẹ những bụi lo trong bạn.', 'Nghe tiếng mưa, hoặc tiếng yên, một phút.'],
  ['nu-cuoi', 'Thẻ Nụ Cười', 'Chúc bạn có một nụ cười không cần lý do.', 'Cười với chính mình trong gương.'],
  ['la-dong', 'Thẻ Lá Dong', 'Chúc bạn được gói ghém trong những điều ấm áp.', 'Gấp gọn một chiếc khăn hoặc một chiếc áo.'],
  ['chau-cay', 'Thẻ Chậu Cây', 'Mong chậu cây nhà bạn xanh thêm một chút.', 'Tưới cho cây một ít nước.'],
  ['vat-nang', 'Thẻ Vạt Nắng', 'Chúc bạn tìm thấy một vạt nắng để ngồi.', 'Dời ghế ra chỗ có ánh sáng.'],
  ['hat-giong', 'Thẻ Hạt Giống', 'Mong hạt giống nhỏ trong bạn được tưới đủ nước.', 'Nghĩ một việc nhỏ bạn muốn làm tuần này.']
]);

const HOC = mk('hoc', [
  ['trang-giay', 'Thẻ Trang Giấy', 'Chúc bạn có một trang giấy trắng để viết thoải mái.', 'Viết ba dòng bất kỳ, không cần hay.'],
  ['but-muc', 'Thẻ Bút Mực', 'Mong ngòi bút của bạn chạy đều và vui.', 'Chép lại một câu bạn thích.'],
  ['gio-cham', 'Thẻ Giờ Chăm', 'Chúc bạn một khoảng học tĩnh như buổi sáng ngoài hiên.', 'Tắt thông báo điện thoại mười lăm phút.'],
  ['ban-goc', 'Thẻ Bàn Gọn', 'Chúc bạn một bàn học thoáng, đầu óc cũng thoáng.', 'Dọn bàn học, chỉ để lại ba món cần dùng.'],
  ['cau-hoi-hay', 'Thẻ Câu Hỏi Hay', 'Mong bạn dám hỏi điều mình chưa rõ.', 'Ghi một câu hỏi bạn còn thắc mắc.'],
  ['nhip-nghi', 'Thẻ Nhịp Nghỉ', 'Chúc bạn học một đoạn, nghỉ một nhịp, như tre có đốt.', 'Đứng dậy giãn vai vài lần.'],
  ['nhac-lai', 'Thẻ Nhắc Lại', 'Mong điều bạn học hôm nay ở lại với bạn lâu.', 'Nhắc lại một ý vừa học bằng lời của mình.'],
  ['bai-kho', 'Thẻ Bài Khó', 'Chúc bạn kiên nhẫn với bài khó như người gói bánh chưng.', 'Chia bài khó thành ba bước và làm bước đầu.'],
  ['giay-nhap', 'Thẻ Giấy Nháp', 'Mong bạn không ngại nháp xấu, vì nháp là để thử.', 'Nháp thử một ý trong ba phút.'],
  ['mat-sang', 'Thẻ Mắt Sáng', 'Chúc đôi mắt bạn tỉnh táo trước trang vở.', 'Nhìn xa ra ngoài cửa sổ nửa phút.'],
  ['to-ghi-chu', 'Thẻ Tờ Ghi Chú', 'Mong bạn gom những ý rải rác về một chỗ.', 'Ghi ba ý chính vừa học vào một tờ giấy.'],
  ['chu-moi', 'Thẻ Chữ Mới', 'Chúc mỗi ngày bạn thêm một chữ mới trong đầu.', 'Tra và ghi lại một từ mới.'],
  ['gio-som', 'Thẻ Giờ Sớm', 'Mong buổi sáng của bạn đủ yên để học điều khó.', 'Chọn trước việc đầu tiên cho giờ học tới.'],
  ['nuoc-hoc', 'Thẻ Nước Mát', 'Chúc đầu óc bạn mát và tỉnh như ly nước đầy.', 'Rót một ly nước và uống hết.'],
  ['buoc-dau', 'Thẻ Bước Đầu', 'Mong bạn bắt đầu dễ dàng như bước qua ngưỡng cửa.', 'Làm phần dễ nhất của bài trong vài phút.'],
  ['chu-tam', 'Thẻ Chú Tâm', 'Chúc bạn chú tâm được một lúc, vậy là đủ rồi.', 'Đặt hẹn giờ mười phút và học liền.'],
  ['dieu-da-biet', 'Thẻ Điều Đã Biết', 'Mong bạn nhớ mình đã biết nhiều hơn mình nghĩ.', 'Viết ra ba điều bạn đã học được.']
]);

const VIEC = mk('viec', [
  ['danh-sach', 'Thẻ Danh Sách', 'Chúc việc của bạn gọn như hàng tre thẳng.', 'Ghi ba việc chính của hôm nay.'],
  ['viec-dau', 'Thẻ Việc Đầu', 'Mong bạn mở đầu ngày bằng một việc nhỏ xong ngay.', 'Làm liền một việc dưới hai phút.'],
  ['ghe-ngoi', 'Thẻ Ghế Ngồi', 'Chúc bạn ngồi làm việc thoải mái, lưng thẳng.', 'Chỉnh lại tư thế ngồi và thả vai xuống.'],
  ['hop-thu', 'Thẻ Hộp Thư', 'Mong hộp thư của bạn nhẹ như mây xuân.', 'Xóa vài tin không cần nữa.'],
  ['gio-nghi-trua', 'Thẻ Giờ Nghỉ Trưa', 'Chúc bạn có một giờ nghỉ đúng nghĩa.', 'Rời màn hình và đi vài bước.'],
  ['tay-nghe', 'Thẻ Tay Nghề', 'Mong đôi tay bạn thêm khéo mỗi ngày.', 'Làm thật chậm một việc nhỏ cho gọn đẹp.'],
  ['trao-doi-em', 'Thẻ Trao Đổi Êm', 'Chúc những cuộc trao đổi của bạn êm như trà ấm.', 'Viết sẵn một ý bạn muốn nói.'],
  ['cung-ganh', 'Thẻ Cùng Gánh', 'Mong công việc của bạn có người cùng gánh vui vẻ.', 'Nhắn một lời cảm ơn cho đồng nghiệp.'],
  ['viec-dang-do', 'Thẻ Việc Dang Dở', 'Chúc bạn khép được một việc còn dang dở.', 'Chọn một việc dở và làm cho xong.'],
  ['ngan-keo', 'Thẻ Ngăn Kéo', 'Mong ngăn kéo gọn thì lòng cũng gọn.', 'Dọn một ngăn kéo của bạn.'],
  ['lich-gon', 'Thẻ Lịch Gọn', 'Chúc lịch của bạn có chỗ trống để thở.', 'Chừa một khoảng nghỉ trong lịch hôm nay.'],
  ['nhip-lam', 'Thẻ Nhịp Làm', 'Mong bạn làm đều tay như người gói bánh.', 'Làm hai mươi phút rồi uống một ngụm nước.'],
  ['loi-noi-tot', 'Thẻ Lời Nói Nhẹ', 'Chúc bạn nói được điều khó bằng giọng nhẹ.', 'Tập nói một câu khó thành tiếng.'],
  ['y-moi', 'Thẻ Ý Mới', 'Mong một ý hay ghé thăm bạn như chim sẻ ghé hiên.', 'Viết nhanh một ý, dù chưa hay.'],
  ['goc-lam', 'Thẻ Góc Làm', 'Chúc góc làm việc của bạn dễ chịu và sáng sủa.', 'Lau mặt bàn bằng khăn ẩm.'],
  ['hoi-tho-viec', 'Thẻ Nhịp Thở Việc', 'Mong bạn giữ nhịp thở đều khi việc dồn lại.', 'Hít sâu ba lần trước khi bắt tay vào việc.'],
  ['ket-ngay', 'Thẻ Kết Ngày', 'Chúc bạn khép ngày làm việc nhẹ nhõm.', 'Ghi một việc bạn đã làm tốt hôm nay.']
]);

const GIADINH = mk('giadinh', [
  ['banh-chung', 'Thẻ Bánh Chưng', 'Chúc nhà mình đầy đủ như nồi bánh chưng đêm cuối đông.', 'Nhắn một lời hỏi thăm cho người thân.'],
  ['mam-com', 'Thẻ Mâm Cơm', 'Mong mâm cơm nhà bạn luôn ấm tiếng nói cười.', 'Giúp bày bát đũa cho bữa tới.'],
  ['cua-nha', 'Thẻ Cửa Nhà', 'Chúc cửa nhà bạn luôn mở rộng đón người thương.', 'Lau tay nắm cửa cho sạch.'],
  ['am-nuoc', 'Thẻ Ấm Nước', 'Mong nhà bạn có tiếng ấm nước reo mỗi sớm.', 'Pha trà hoặc nước ấm cho người trong nhà.'],
  ['chieu-hien', 'Thẻ Chiếu Hiên', 'Chúc cả nhà có buổi ngồi hiên chuyện trò.', 'Rủ một người ngồi cạnh nhau vài phút.'],
  ['loi-hoi-tham', 'Thẻ Lời Hỏi Thăm', 'Mong lời hỏi thăm của bạn đến đúng người.', 'Gọi hoặc nhắn một người thân hôm nay.'],
  ['khung-anh', 'Thẻ Khung Ảnh', 'Chúc những kỷ niệm trong nhà bạn luôn sáng màu.', 'Lau bụi một khung ảnh.'],
  ['bep-am', 'Thẻ Bếp Ấm', 'Mong gian bếp nhà bạn thơm và yên.', 'Dọn gọn một góc bếp.'],
  ['loi-cam-on-nha', 'Thẻ Lời Cảm Ơn Nhà', 'Chúc bạn nói được lời cảm ơn với người trong nhà.', 'Cảm ơn ai đó vì một việc nhỏ họ đã làm.'],
  ['tieng-cuoi-nha', 'Thẻ Tiếng Cười Nhà', 'Mong nhà bạn rộn tiếng cười như ngày gói bánh.', 'Kể một chuyện vui cho người nhà nghe.'],
  ['ghe-chung', 'Thẻ Ghế Chung', 'Chúc nhà bạn luôn còn một chỗ trống cho nhau.', 'Xếp lại gối ghế cho cả nhà.'],
  ['giac-ngu-nha', 'Thẻ Giấc Ngủ Nhà', 'Mong cả nhà ngủ yên, sáng dậy thấy nhẹ.', 'Gấp chăn gối cho gọn gàng.'],
  ['quat-vang', 'Thẻ Quất Vàng', 'Chúc cả nhà quây quần quanh chậu quất vàng.', 'Lau lá cho một chậu cây trong nhà.'],
  ['nha-sach', 'Thẻ Nhà Sạch', 'Mong cả nhà thấy mát lòng khi bước vào cửa.', 'Quét một góc nhà.'],
  ['dieu-thuong', 'Thẻ Điều Thương', 'Chúc bạn nhìn ra điều đáng mến ở người nhà.', 'Nghĩ một điều dễ mến ở người trong nhà.'],
  ['com-chieu', 'Thẻ Cơm Chiều', 'Mong bữa cơm chiều của nhà bạn đủ ấm.', 'Rửa sạch một món rau cho bữa tới.'],
  ['soi-day-nha', 'Thẻ Sợi Dây Nhà', 'Chúc sợi dây thương nhau trong nhà bạn bền chặt.', 'Viết một tin nhắn ngắn cho người thân.']
]);

const BINHAN = mk('binhan', [
  ['hoi-tho', 'Thẻ Hơi Thở', 'Chúc bạn một hơi thở dài, nhẹ như mây.', 'Hít vào bốn nhịp, thở ra thật chậm.'],
  ['yen-long', 'Thẻ Yên Lòng', 'Mong lòng bạn yên như mặt nước giữa ao.', 'Đặt tay lên ngực và thở chậm.'],
  ['chieu-em', 'Thẻ Chiều Êm', 'Chúc bạn một buổi chiều êm ngoài hiên.', 'Ngồi nhìn trời một phút.'],
  ['buoc-nhe', 'Thẻ Bước Nhẹ', 'Mong bước chân bạn nhẹ trên con đường quen.', 'Đi dạo quanh nhà vài phút.'],
  ['mat-ho', 'Thẻ Mặt Hồ', 'Chúc lo nghĩ trong bạn lắng xuống như bùn trong nước.', 'Uống một ngụm nước ấm thật chậm.'],
  ['giac-ngon', 'Thẻ Giấc Ngon', 'Mong giấc ngủ tối nay của bạn êm.', 'Tối nay tắt màn hình sớm hơn một chút.'],
  ['anh-chieu', 'Thẻ Ánh Chiều', 'Chúc ánh chiều rọi ấm lên vai bạn.', 'Đứng nhìn ánh chiều một phút.'],
  ['tinh-tai', 'Thẻ Tĩnh Tại', 'Mong bạn tìm được một góc tĩnh trong ngày ồn ào.', 'Tắt tiếng điện thoại mười phút.'],
  ['cay-tre', 'Thẻ Cây Tre', 'Chúc bạn mềm như tre, gió lay mà không gãy.', 'Vươn vai thật dài như cành tre.'],
  ['la-roi', 'Thẻ Lá Rơi', 'Mong bạn buông nhẹ điều không cần giữ như lá rơi.', 'Viết ra một điều bạn muốn buông.'],
  ['thong-tha', 'Thẻ Thong Thả', 'Chúc bạn thong thả, không cần vội trong hôm nay.', 'Làm thật chậm một việc quen như rửa tay.'],
  ['suong-som', 'Thẻ Sương Sớm', 'Mong sớm mai của bạn trong như sương.', 'Rửa mặt bằng nước mát.'],
  ['tieng-gio', 'Thẻ Tiếng Gió', 'Chúc bạn nghe tiếng gió mà thấy lòng rộng ra.', 'Ra cửa và hít khí trời ba hơi.'],
  ['vua-du', 'Thẻ Vừa Đủ', 'Mong bạn thấy vừa đủ là đã ấm.', 'Kể ra ba điều bạn đang có.'],
  ['doi-tay-am', 'Thẻ Đôi Tay Ấm', 'Chúc đôi tay bạn ấm và thôi siết chặt.', 'Xoa hai bàn tay vào nhau cho ấm.'],
  ['may-troi', 'Thẻ Mây Trôi', 'Mong lòng bạn nhẹ như mây trôi qua hiên.', 'Tìm một đám mây trên trời và nhìn nó.'],
  ['cham-lai', 'Thẻ Chậm Lại', 'Chúc bạn cho phép mình chậm lại một chút.', 'Ngồi xuống và thả lỏng đôi vai.']
]);

const DIU = mk('diu', [
  ['hien-nang', 'Thẻ Hiên Nắng', 'Chúc bạn có một buổi sáng yên trước hiên nắng.', 'Mở cửa sổ và hít vài hơi thở chậm.'],
  ['nuoc-am', 'Thẻ Nước Ấm', 'Chúc bạn có một ngụm ấm cho lòng.', 'Uống chậm một ly nước ấm.'],
  ['cua-so', 'Thẻ Cửa Sổ', 'Mong bạn có chút trời rộng để nhìn.', 'Mở cửa sổ và nhìn ra xa.'],
  ['hoi-dai', 'Thẻ Hơi Dài', 'Chúc bạn một hơi thở dài và dịu.', 'Thở ra thật chậm ba lần.'],
  ['chan-am', 'Thẻ Chăn Ấm', 'Mong bạn được ủ ấm như dưới tấm chăn mềm.', 'Khoác thêm một chiếc khăn mỏng.'],
  ['mua-em', 'Thẻ Mưa Êm', 'Chúc bạn một cơn mưa êm ngoài hiên.', 'Ngồi yên nghe tiếng ngoài trời.'],
  ['ban-tay', 'Thẻ Bàn Tay', 'Mong bàn tay bạn được nghỉ và thôi gắng sức.', 'Xòe hai tay ra và thả lỏng.'],
  ['la-mem', 'Thẻ Lá Mềm', 'Chúc bạn mềm lòng với chính mình.', 'Đặt tay lên vai và vỗ nhẹ.'],
  ['anh-som', 'Thẻ Ánh Sớm', 'Mong ánh sớm chạm khẽ lên mắt bạn.', 'Nhắm mắt một phút và thở đều.'],
  ['chiec-goi', 'Thẻ Chiếc Gối', 'Chúc bạn được tựa vào một nơi mềm.', 'Ngả lưng và tựa đầu thật thoải mái.'],
  ['tach-tra-nhe', 'Thẻ Tách Trà Nhẹ', 'Mong tách trà ấm ôm lấy đôi bàn tay bạn.', 'Pha trà nhạt và cầm trong hai tay.'],
  ['cham-cham', 'Thẻ Chầm Chậm', 'Chúc bạn cứ đi chầm chậm, không ai giục.', 'Đi vài bước thật chậm trong nhà.'],
  ['gio-diu', 'Thẻ Gió Dịu', 'Mong làn gió dịu lướt qua má bạn.', 'Ra gần cửa và đón gió một lát.'],
  ['dem-yen', 'Thẻ Đêm Yên', 'Chúc bạn có một khoảng yên trong đêm nay.', 'Hạ ánh sáng xuống thấp và ngồi lặng.'],
  ['vai-tha', 'Thẻ Vai Thả', 'Mong đôi vai bạn nhẹ đi một chút.', 'Nhún vai lên rồi thả xuống ba lần.'],
  ['buoc-co', 'Thẻ Bước Cỏ', 'Chúc bạn một bước chân êm như đi trên cỏ.', 'Đi tất mềm hoặc chân trần vài bước.'],
  ['giot-nang', 'Thẻ Giọt Nắng', 'Mong một giọt nắng nằm lại trên tay bạn.', 'Đưa tay ra chỗ có nắng.'],
  ['mat-nghi', 'Thẻ Mắt Nghỉ', 'Chúc đôi mắt bạn được nghỉ ngơi.', 'Nhắm mắt và áp hai lòng bàn tay lên mắt.'],
  ['dieu-diu', 'Thẻ Điều Dịu', 'Mong bạn tìm được một điều dịu dàng quanh mình.', 'Nhìn quanh và chọn một thứ làm bạn yên.'],
  ['lang-yen', 'Thẻ Lặng Yên', 'Chúc bạn lặng yên một lúc, không cần nói gì.', 'Ngồi im và đếm mười hơi thở.']
]);

const THE = [...CHUNG, ...HOC, ...VIEC, ...GIADINH, ...BINHAN, ...DIU];

const THE_CAM_ON = { id: 'cam-on', name: 'Thẻ Cảm Ơn', group: 'chung', line: 'Cảm ơn bạn đã ghé hiên nhà mình.', task: '' };

// Rùa nói lúc vắng khách. Không nhắc quà, xu, tim.
const MOI = [
  'Mình lau ống tre xong rồi. Bạn nào muốn rút thẻ thì gõ rút thẻ nhé.',
  'Hiên nhà vắng một chút. Ai ghé qua thì gõ rút thẻ, mình gửi một lời chúc.',
  'Ống tre còn nhiều thẻ lắm. Bạn gõ rút thẻ là mình lắc ống ngay.',
  'Mình ngồi hóng gió xuân ngoài hiên. Có ai muốn một lời chúc thì cứ gõ rút thẻ.',
  'Nếu bạn đang cần một lời nhẹ nhàng, cứ gõ rút thẻ. Mình đọc cho bạn nghe.',
  'Mình vừa ngắm chậu quất xong. Bạn nào ghé hiên thì gõ rút thẻ nhé.',
  'Chưa ai rút thẻ à. Không sao, mình chờ. Khi nào bạn muốn thì gõ rút thẻ.',
  'Gõ rút thẻ, hoặc kể mình nghe bạn đang thế nào. Mình chọn lời chúc hợp với bạn.'
];

const CAM_ON_TIM = [
  'Cảm ơn cả nhà đã thả tim cho mình. Hiên nhà ấm hẳn lên.',
  'Mình thấy tim bay lên rồi. Cảm ơn cả nhà ghé hiên.',
  'Cảm ơn cả nhà đã ở lại với mình. Mình vui lắm.',
  'Tim của cả nhà làm hiên xuân sáng thêm. Cảm ơn nhé.',
  'Mình nhận được hết rồi. Cảm ơn cả nhà đã thương Rùa Xuân.'
];

const DAP_LOI_CHUC = [
  'Mình cũng chúc cả nhà bình an và nhẹ lòng.',
  'Cảm ơn cả nhà. Mình cũng chúc mọi người những ngày xuân thật êm.',
  'Mình chúc lại cả nhà một buổi tối ấm và yên.',
  'Cảm ơn lời chúc nhé. Mình mong cả nhà ai cũng có một nụ cười hôm nay.',
  'Nhận được rồi, mình cũng chúc cả nhà thong thả và vui.'
];

const CA_PHONG = {
  chao: [
    { text: 'Chào cả nhà, mình là Rùa Xuân. Ai muốn một lời chúc thì gõ rút thẻ nhé.', id: 'canh-mai' },
    { text: 'Rùa Xuân đây. Hiên nhà mở rồi, ống tre sẵn đó. Bạn nào muốn rút thẻ thì gõ rút thẻ.', id: 'ong-tre' },
    { text: 'Chào cả nhà. Mình pha trà xong rồi. Ai ghé hiên thì gõ rút thẻ nhé.', id: 'chen-tra' }
  ],
  khep: [
    { text: 'Mình cất ống tre nghỉ một lát. Chúc cả nhà yên ấm, hẹn gặp lại.', id: 'hien-nang' },
    { text: 'Hiên nhà sắp đóng cửa rồi. Mình chúc cả nhà một đêm êm. Hẹn gặp lại.', id: 'dem-yen' },
    { text: 'Cảm ơn cả nhà đã ghé hiên. Mình mong mọi người thong thả và bình an.', id: 'thong-tha' }
  ]
};

module.exports = { THE, THE_CAM_ON, MOI, CAM_ON_TIM, DAP_LOI_CHUC, CA_PHONG };
