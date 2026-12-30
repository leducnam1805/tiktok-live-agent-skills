# Kịch bản live xin biển số xe

29 thg 12, 2026 · @Le Duc Nam

Người xem bình luận tỉnh, con số hoặc điều mình mong. Bác thợ dập ngay một tấm biển số vui, đọc ý nghĩa con số rồi treo lên tường. Code của live này nằm ở `output/bien-so`.

## Bối cảnh và nhân vật

Một xưởng dập biển nhỏ ven đường ngày giáp Tết. Bác thợ đứng sau máy dập, khách dắt xe tới xin biển.

- **Nhân vật chính:** bác thợ biển số, khoảng 50 tuổi, tạp dề da, vui tính, xưng “bác” và gọi khách là “cháu”. Không mặc sắc phục, không giống công an hay cán bộ đăng ký xe.
- **Giọng:** một giọng nam khác giọng ông đồ, chọn khi nghe thử trên máy.
- **Giữa màn hình:** máy dập và tấm biển lớn, từng số nổi lên theo mỗi nhịp dập.
- **Phía sau:** bức tường treo các biển vừa tặng, thay cho dây treo chữ.
- **Phía trước:** khách và xe đứng chờ, có tên trên đầu.
- **Âm thanh:** tiếng máy dập, tiếng còi xe, nhạc nền vui không lời.

Máy dập làm theo số khách xin. Không dùng lồng quay hay bóng số, vì trông giống quay xổ số.

## Một lượt xin biển

Một lượt dài khoảng 18 giây, rút còn khoảng 11 giây khi có hơn 5 người chờ. Ví dụ Minh bình luận “xin biển Đà Nẵng 6868”:

| Giây | Màn hình | Lời nói |
| --- | --- | --- |
| 0 đến 3 | Minh dắt xe tới, bình luận hiện trong bong bóng | Bác thợ: “Minh xin biển. Để bác lên khuôn.” |
| 3 đến 5 | Tấm nhôm trắng trượt vào máy | Giọng người xem đọc bình luận của Minh |
| 5 đến 12 | Máy dập từng số: 43, VUI, rồi 6868 | Tiếng máy theo nhịp |
| 12 đến 17 | Biển lật ra, sáng lên, hiện nghĩa của số | Bác thợ: “Tặng Minh biển Đà Nẵng, sáu tám sáu tám, lộc phát nối nhau. Đi đường bình an nhé.” |
| 17 đến 18 | Biển bay lên tường, xe chạy đi | Một tiếng còi ngắn |

**Các câu khác của bác thợ**

- Vắng khách: “Ai muốn có biển số đẹp thì gõ tỉnh và con số mình thích, bác dập tặng.”
- Đang chờ: “Bác nghe rồi, biển 6868. Còn 2 người nữa tới lượt.”
- Chỉ gõ “em”, “cho em với”: “Cháu muốn biển tỉnh nào, số mấy?”
- Cảm ơn quà: “Cảm ơn Lan đã tặng bông hồng. Bác làm cho Lan tấm viền vàng.”
- Khép buổi: “Bác tắt máy nghỉ tay. Chúc cả nhà lái xe an toàn, đi đến nơi về đến chốn.”

## Gõ gì thì được biển gì

Khách nói rõ số thì được đúng số đó. Phần nào chưa nói thì bác thợ chọn giúp.

| Người xem gõ | Biển nhận được |
| --- | --- |
| “xin biển Đà Nẵng 6868” | `43-VUI 6868` |
| “xin biển 43” | Mã 43, bác chọn 5 số đẹp |
| “xin biển Quảng Nam” | Mã 92; tên tỉnh cũ vẫn được nhận |
| “xin biển 9999” | `VN-VUI 9999`, vì chưa nói tỉnh |
| “xin biển đuôi 79” | 5 số, hai số cuối là 79 |
| “xin biển năm sinh 1998” | Số 1998 |
| “xin biển xe máy Hà Nội” | Biển hai dòng của xe máy |
| “xin biển đi đường bình an”, “buôn bán”, “thi đỗ” | Số có nghĩa hợp điều mong |
| “xin biển” | Bác chọn cả tấm |

- **Mã tỉnh:** theo bảng 34 tỉnh, thành của [Thông tư 51/2025/TT-BCA](https://luatvietnam.vn/tin-van-ban-moi/quy-dinh-ve-bien-so-xe-cua-34-tinh-thanh-tu-01-7-2025-186-102811-article.html). Tỉnh có nhiều mã thì chọn một mã của tỉnh đó.
- **Dưới 4 số:** số khách xin nằm cuối biển và được tô nổi, bác điền phần trước cho đủ 5 số.
- **Trên 5 số:** bác hỏi lại, vì biển chỉ có tối đa 5 số.
- **Số lần:** mỗi người một biển miễn phí trong 10 phút; đổi ý khi chưa tới lượt thì vẫn giữ chỗ.

### Nghĩa của số

Đây là cách đọc vui theo dân gian, do bản nháp này tự soạn. Lời đọc chỉ chúc, không hứa may mắn hay tiền bạc.

| Số | Lời đọc |
| --- | --- |
| 68, 86 | Lộc phát, phát lộc |
| 39, 79 | Thần tài ghé cửa |
| 66, 88 | Lộc nối lộc, phát nối phát |
| 99 | Bền lâu |
| 11 | Khởi đầu suôn sẻ |
| 4 | Bốn mùa bình an |
| 7 | Bảy sắc cầu vồng |
| 0 | Tròn đầy |
| Năm sinh | Số của riêng mình, đi đâu cũng nhớ đường về |

Số nào cũng có lời chúc tốt, không chê số của ai là xấu.

## Quà và tim

Quà làm tấm biển đẹp hơn và được làm trước, không làm con số “may” hơn.

| Người xem làm | Kết quả |
| --- | --- |
| Bình luận | Biển nhôm trắng |
| Quà từ 1 xu | Viền bạc, làm trước lượt miễn phí |
| Quà từ 5 xu | Viền vàng, có ánh kim |
| Quà từ 20 xu | Bộ đôi biển ô tô và xe máy cùng số |
| Quà từ 100 xu | Biển lớn mạ vàng, đèn xưởng bật sáng, xe hoa chạy qua |
| Thả tim | Đổ đầy bình sơn; đủ 1.000 tim thì dập một tấm tặng cả phòng |
| Follow, chia sẻ | Bấm còi chào |

## Giữ an toàn cho kênh và người xem

- **Không giống biển thật:** mọi tấm có chữ VUI ở chỗ sê ri và dòng “Biển vui, không dùng để gắn xe”. Biển thật dùng [sê ri một chữ cho ô tô, hai chữ cho mô tô cá nhân](https://lsvn.vn/nhan-dien-mau-sac-seri-ky-hieu-bien-so-xe-cua-co-quan-to-chuc-ca-nhan-tu-nam-2025-a151859.html), nên VUI không trùng xe của ai. Không vẽ quốc huy hay dấu công an.
- **Không cờ bạc:** TikTok [không cho quảng bá cờ bạc và hoạt động giống cờ bạc](https://www.tiktok.com/community-guidelines/en/regulated-commercial-activities). Live không có giải thưởng, không quay số. Bình luận hỏi lô đề, “đánh con gì” thì bỏ qua, không cho số.
- **Giữ kín biển thật:** ai gõ trọn biển số xe của mình thì live không hiện và không đọc bình luận đó. Tấm biển tặng vẫn có đúng số, nhưng sê ri đổi thành VUI.
- **Không mua bán:** không nhận đặt làm biển, không nói giá, không hướng dẫn xin hay đấu giá biển thật.
- **Giữ như live ông đồ:** lời tục thì khóa nick, số điện thoại và link không hiện, lời tuyệt vọng thì báo người trực live.

Chưa tìm thấy quy định nào của TikTok nói riêng về hình biển số xe, nên buổi đầu nên live ngắn để xem phản ứng.

## Cần duyệt

| Điểm | Đề xuất | Cách khác |
| --- | --- | --- |
| Nhân vật | Bác thợ dập biển, nam trung niên | Cô chủ tiệm, hoặc anh thợ trẻ |
| Bối cảnh | Xưởng ven đường, trang trí Tết | Xưởng quanh năm, không có Tết |
| Chữ trên biển | VUI ở chỗ sê ri | Tên khách, ví dụ `43-MINH 6868` |
| Tên buổi live | “Xin biển số vui” | “Xin biển số đẹp” |
