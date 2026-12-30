# Báo cáo: live Tiệm biển xe đồ chơi của Tí (bien-so)

Ngày chạy: 30/12/2026. Chế độ: tự động. Làm lại từ đầu, không dùng code cũ trong `output`.

## Còn lỗi gì, đọc trước

**Live chạy được trên máy, nhưng chưa nên phát thật khi chưa có người trực đọc bình luận.**

1. **Máy không bắt hết được lời tự hại.** Ở vòng chấm cuối (30/12/2026), agent kiểm tra tự nghĩ 25 câu mới: chỉ 8 câu được báo cho người trực, 17 câu lọt. 50 câu vô hại thì báo nhầm 4. Sau đó tôi thêm 17 câu lọt này vào, nhưng câu nói kiểu khác vẫn có thể lọt nhiều như vậy. Live chỉ so từ khóa, không hiểu nghĩa. **Phải có người đọc bình luận suốt buổi.**
2. **Chuyện tang, ốm cũng vậy:** vòng gần cuối nhận đúng 5/15 câu mới. Đã thêm các câu sót, chưa chấm lại bằng câu mới. Câu không nhận ra thường bị bỏ qua, không lên màn hình.
3. **Phần sửa sau vòng chấm cuối chưa ai kiểm tra độc lập:** các câu vừa thêm, giữ khung báo khi tải lại trang, nút "Đã trả lời". Phép thử tôi viết thì đạt.
4. **Quyền dùng giọng ZeroTTS** khi live có nhận quà: chưa hỏi tác giả.
5. **Lịch sử trong máy vẫn ghi tên thật** cạnh nhãn như "[đã che: chuyện gia đình]". Câu ở mức "chưa chắc" được lưu nguyên văn.
6. Lỗi nhẹ còn lại:
   - Bỏ qua: "tam hoa 7", "6868 màu đỏ", "đà nẵng 6868 tím", "vt 7272".
   - Bị che như biển thật: "61 bd 6868", "36 th 6868", "14 qn 6868", "37 na 7979", "43 ha 6868".
   - Ẩn tên nhầm: "con em cưới tuần sau", "vợ em đi rồi, đi làm rồi".
   - Lưu nguyên trong máy: "ngày 15 tháng 8 năm một chín chín tám".

## Cách mở

`cd output\bien-so`, `bun install`, `bun start`. Trang live http://localhost:3100, trang quản trị http://localhost:3100/admin.

## Từng bước, từng file

| # | Skill, agent hoặc công cụ | File làm ra | Để làm gì | Kết quả |
| :-- | :-- | :-- | :-- | :-- |
| 0 | skill `dieu-phoi-live` | `input/y-tuong/bien-so/TRANG-THAI.md` | Ghi đang ở bước nào | Đạt. Nhờ file này mà chạy tiếp được sau khi bị ngắt giữa chừng |
| 1 | skill `tao-input`, `research-chu-de` | `input/y-tuong/bien-so/RESEARCH.md` | 38 ý về biển số, luật, thói quen người xem, kèm nguồn | Đạt: 36 đã xác minh, 2 suy ra |
| 1 | skill `review-research` | (sửa RESEARCH.md) | Soát nguồn | Đạt sau 2 vòng, bắt được chỗ có thể làm lộ biển số thật |
| 2 | skill `qa-chu-de` | `input/y-tuong/bien-so/HOI-DAP.md` | 48 câu hỏi và lựa chọn | Đạt, cả 48 câu do Claude chọn |
| 3 | skill `review-qa`, agent `review-qa-live` | (sửa HOI-DAP.md) | Tìm câu còn thiếu | Đạt |
| 4 | agent `viet-spec-live` | `input/y-tuong/bien-so/INPUT-SPEC.md` | Bản yêu cầu đầy đủ | Đạt |
| 5 | agent `viet-kich-ban-live` | `input/kich-ban/KICH-BAN-BIEN-SO.md` | Kịch bản buổi live | Đạt, nhưng có tham khảo bản cũ, xem dưới |
| 6 | agent `ra-chinh-sach-tiktok` | (sửa kịch bản) | Rà luật TikTok và Việt Nam | Đạt sau 2 lần rà, 22 điểm sửa. Còn quyền dùng giọng |
| 7 | Claude tự duyệt | cuối file kịch bản | Duyệt | Bạn chưa duyệt |
| 8 | `template/cong-cu/tao-du-an.mjs` | `output/bien-so/` | Tạo dự án từ khuôn | Đạt |
| 8 | skill `tao-live-chu-de` | `chu-de/chu-de.cjs`, và trong `chu-de/lib/`: `hieu.cjs`, `tu-khoa.cjs`, `tinh.cjs`, `doc-so.cjs`, `rieng-tu.cjs`, `soan-loi.cjs` | Khai báo live, hiểu bình luận, từ khóa, tên 63 tỉnh, đọc số, che thông tin riêng, ghép lời | Bản đầu có 9 lỗi nặng, đã sửa qua 3 vòng |
| 8 | agent `viet-noi-dung-live` | `chu-de/lib/kho-loi.cjs`, `chu-de/tests/kho-loi.test.js` | Lời tặng, mời, cảm ơn, chia buồn | Đạt. Bản đầu thiếu câu cho cặp số, đã viết thêm từ 63 lên 153 câu |
| 8 | agent `lam-man-hinh-live` | `chu-de/web/`: `san-khau.html`, `.css`, `.js`, `chu.js`, `favicon.svg`, `assets/nhac.wav`, `cong-cu/tao-nhac.mjs` | Tiệm của Tí, máy dập, 5 loại xe, 6 chuyện vui, nhạc | Đạt, đã xem ảnh. Có lỗi nền biển bị bẹp, đã sửa và đo lại 19 giây không lệch |
| 8, 9 | Claude | `chu-de/tests/hieu.test.js`, `server.test.js`, `README.md` | Phép thử và hướng dẫn | Đạt |
| 9 | agent `kiem-tra-live` | `input/y-tuong/bien-so/LOI-VONG-1.md` (Claude ghi lại), ảnh trong `data/kiem-tra-2`, `-3` | Soi lỗi | Chạy rất tốt: ba vòng đầu có 9, 4 rồi 1 lỗi nặng; bốn lượt sau vẫn thấy lời tự hại lọt |
| 9 | `khung/cong-cu/chup-live.mjs` | `data/anh-thu/` | Chụp màn hình | Đạt, hạn chế cũ đã sửa |
| 9 | `template/cong-cu/kiem-chung.mjs` | `docs/KET-QUA-KIEM-TRA.txt` | Chạy phép thử, lưu nguyên văn | Đạt, lỗi cũ đã sửa |
| 9 | `template/cong-cu/cap-nhat-khung.mjs` | `khung/` | Chép khung mới vào live | Đạt |
| 10 | Claude | `docs/BAO-CAO.md` | Báo cáo này | |

## Đã thử

| Việc | Lệnh | Kết quả chép nguyên |
| :-- | :-- | :-- |
| Toàn bộ phép thử | `bun template/cong-cu/kiem-chung.mjs bien-so --chay` | `bun test: 179 đạt, 0 hỏng, mã thoát 0` |
| Phép thử của khuôn chung | `bun test` trong bản chép của `template/du-an` | `62 pass, 0 fail` |
| Báo người trực (agent chấm bằng câu mới, trước lần thêm cuối) | 25 câu tự hại, 50 câu vô hại | Báo 8/25, báo nhầm 4/50 |
| Biển thật viết lạ (agent chấm bằng câu mới) | 10 câu | Che đủ 10/10 |
| Bảng nguồn | `bun template/cong-cu/kiem-chung.mjs bien-so` (agent chạy) | `Chưa xác minh 0, Đã xác minh 36, Suy ra 2, Sai 0` |
| Lời đọc (agent chạy ở vòng 3) | 11.400 lượt | `dài nhất 160`, `câu lặp trong 10 lượt: 0` |
| Màn hình sau lần sửa cuối | 4 cảnh: kể chuyện buồn lúc đang làm biển, hai cảnh tên gần giống, hai người trùng tên | Trang không báo lỗi. Đã mở ảnh hai cảnh, ở `data/kiem-tra-4` |

**Chưa thử:** phòng TikTok thật, giọng đọc và nhạc bằng tai, trang quản trị, chạy lâu hơn 3,5 phút.

## Lỗi của bộ skill, đã sửa ngày 30/12/2026

1. `kiem-chung.mjs` nay soát được kịch bản: bien-so dẫn 15 ý, ong-do dẫn 8 ý của bảng nguồn, không lệch.
2. Skill và agent tìm mẫu ở `template/du-an/chu-de` khi `output` chưa có live nào.
3. Agent viết kịch bản không còn đọc kịch bản chủ đề cũ.
4. Công cụ chụp hình có thêm `--loi "<lời nhắn>"` (quà kèm bình luận) và `--day` (mỗi giây một ảnh).
5. `input/danh-sach/CHINH-SACH-TIKTOK.csv`: 17 dòng luật cũ thay bằng 29 dòng của bản có hiệu lực từ 24/9/2026 và 3 dòng trợ giúp. 160 dòng riêng của bạn giữ nguyên.
6. Phông chữ nằm sẵn trong máy, trang live không tải gì từ mạng.
7. Thư mục thừa trong `.claude` đã chuyển ra ngoài dự án, chưa xóa hẳn.

## Tôi đã sửa trong khuôn chung

**Lần sửa 30/12/2026, áp dụng cho cả hai live:**

- Báo người trực có hai mức. Chắc: báo, giấu tên, lời nhẹ. Chưa chắc: chỉ báo riêng người trực, người xem không bị ảnh hưởng. Khung báo nằm ở trang `/`, không có trong hình OBS, và giữ tới khi bấm "Đã trả lời".
- Nhận ra tang, chuyện nặng, người ốm nằm chung ở `khung/lib/chuyen-buon.cjs`.
- Người đã kể chuyện buồn: gỡ tên khỏi nhật ký và bảng xếp hạng, quà sau không có pháo hoa hay cánh hoa.
- Quà có kèm lời buồn thì băng quà không nêu tên.

**Trước đó:**

Ở `template/du-an/khung`. Live ông đồ trong `output/ong-do` cũng đã nhận các thay đổi này.

- Che bình luận và tên trước khi lưu (`keepText`).
- Lời xin có chuyện riêng thì gọi là "Một bạn", đổi cả lượt đang chờ, quà, thẻ, giá treo (`wish.anonymous`, `hidesViewer`).
- Tìm đúng người bằng mã riêng thay vì theo tên, để không sửa nhầm người trùng tên.
- Trả lời chung một thẻ cho cả phòng khi có người hỏi mua. Chủ đề tắt được cánh hoa.
- "Nóng muốn chết", "lạnh muốn chết" không còn bị coi là lời tuyệt vọng. Thay đổi này áp dụng cho mọi live mới.

## Claude đã chọn thay bạn

Đủ 48 câu ở `HOI-DAP.md`. Những điều đáng xem lại:

| Đã chọn | Vì sao | Muốn đổi thì nói |
| :-- | :-- | :-- |
| Tên "Tiệm biển xe đồ chơi của Tí" | Tên "Xin biển số xe" dễ bị hiểu là làm biển giả | "Đổi tên live thành ..." |
| Biển có chữ VUI, nền tím, hồng, rêu, nâu | Không giống biển thật | "Đổi màu biển" |
| Tí là thợ trẻ, giọng `tiendat` | Khác ông đồ | "Đổi giọng Tí" |
| Gõ "68" ra 6868, không phải mã Kiên Giang | Đoán là phần lớn mê số đẹp | "Gõ 68 thì hiểu là tỉnh" |
| Quà làm biển đẹp hơn và được làm trước, không đổi số | Tránh bị coi là bán may mắn | "Đổi phần quà" |
| Không xem mệnh, không chê số | Tránh mê tín | |
| Nhắc "bé" thì ẩn tên người xem | Bảo vệ trẻ em, nhưng người lớn tự xưng "bé" cũng bị ẩn | "Đừng ẩn tên khi gõ bé" |
| Sáu số liền giống ngày sinh ("191199") thì không hiện | Có thể là ngày sinh | "Cứ làm biển sáu số" |

**Bạn cần đưa thêm:** sự đồng ý của tác giả ZeroTTS; nghe thử giọng và nhạc; xem danh sách số nhạy cảm (113, 115, 1945, 1975, 30/4...).

## Bước tiếp

Sửa thì gọi `/sua-chu-de bien-so ...`. Sắp phát thì gọi `/chuan-bi-len-song bien-so`.
