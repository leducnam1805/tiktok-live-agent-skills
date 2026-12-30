# Báo cáo: live Ông đồ cho chữ (ong-do)

Ngày chạy: 29/12/2026. Chế độ: tự động. Làm lại từ đầu, không dùng code cũ trong `output`.

## Còn lỗi gì, đọc trước

**Live chạy được trên máy, nhưng chưa nên phát thật khi chưa có người trực đọc bình luận.**

1. **Máy không bắt hết được lời tự hại.** Ở vòng chấm cuối (30/12/2026), agent kiểm tra tự nghĩ 25 câu mới: chỉ 8 câu được báo cho người trực, 17 câu lọt. 50 câu vô hại thì báo nhầm 4. Sau đó tôi thêm 17 câu lọt này vào, nhưng câu nói kiểu khác vẫn có thể lọt nhiều như vậy. Live chỉ so từ khóa, không hiểu nghĩa. **Phải có người đọc bình luận suốt buổi.**
2. **Chuyện tang, ốm cũng vậy:** vòng gần cuối nhận đúng 5/15 câu mới. Đã thêm các câu sót, chưa chấm lại bằng câu mới. Câu không nhận ra thường bị bỏ qua, không lên màn hình.
3. **Phần sửa sau vòng chấm cuối chưa ai kiểm tra độc lập:** các câu vừa thêm, giữ khung báo khi tải lại trang, nút "Đã trả lời". Phép thử tôi viết thì đạt.
4. **Quyền dùng giọng ZeroTTS** khi live có nhận quà: chưa hỏi tác giả.
5. **Lịch sử trong máy vẫn ghi tên thật** cạnh nhãn như "[đã che: chuyện gia đình]". Câu ở mức "chưa chắc" được lưu nguyên văn.
6. **Chữ Hán của 45 mục** mới tra từ điển, chưa có người biết chữ duyệt.
7. Nhẹ: tặng 100 xu rồi mới báo tang lúc đang viết thì ông vẫn viết hết bức đỏ, nhưng không có tên và không có pháo. "mẹ cho con mượn điện thoại xem, con mới 8 tuổi" chưa được giấu tên. "xin chữ heo nhà em mau lớn" bị báo chưa có chữ.

## Cách mở

`cd output\ong-do`, `bun install`, `bun start`. Trang live http://localhost:3100, trang quản trị http://localhost:3100/admin.

## Từng bước, từng file

| # | Skill hoặc agent | File làm ra | Để làm gì | Kết quả |
| :-- | :-- | :-- | :-- | :-- |
| 0 | skill `dieu-phoi-live` | `input/y-tuong/ong-do/TRANG-THAI.md` | Ghi đang ở bước nào | Đạt |
| 1 | skill `tao-input`, `research-chu-de` | `input/y-tuong/ong-do/RESEARCH.md` | 37 ý về phong tục, chữ, luật, kèm nguồn | Đạt: 36 đã xác minh, 1 suy ra |
| 1 | skill `review-research` | (sửa RESEARCH.md) | Soát nguồn | Đạt sau 2 vòng. Vòng 1 xác nhận nhầm một phông thiếu 13 chữ Hán, vòng 2 mới bắt được |
| 2 | skill `qa-chu-de` | `input/y-tuong/ong-do/HOI-DAP.md` | 39 câu hỏi và lựa chọn | Đạt, cả 39 câu do Claude chọn |
| 3 | skill `review-qa`, agent `review-qa-live` | (sửa HOI-DAP.md) | Tìm câu còn thiếu | ĐẠT ở vòng 3 |
| 4 | agent `viet-spec-live` | `input/y-tuong/ong-do/INPUT-SPEC.md` | Bản yêu cầu đầy đủ | Đạt |
| 5 | agent `viet-kich-ban-live` | `input/kich-ban/KICH-BAN-ONG-DO.md` | Kịch bản buổi live | Đạt |
| 6 | agent `ra-chinh-sach-tiktok` | (sửa kịch bản) | Rà luật TikTok và Việt Nam | Đạt: tìm ra 6 rủi ro cao, 8 vừa. Còn quyền dùng giọng |
| 7 | Claude tự duyệt | cuối file kịch bản | Duyệt | Bạn chưa duyệt |
| 8 | `template/cong-cu/tao-du-an.mjs` | `output/ong-do/` | Tạo dự án từ khuôn | Đạt |
| 8 | skill `tao-live-chu-de` | `chu-de/chu-de.cjs`, `lib/chu.cjs`, `lib/hieu.cjs`, `lib/tu-khoa.cjs`, `lib/rieng-tu.cjs`, `lib/soan-loi.cjs` | Khai báo live, 45 chữ, hiểu bình luận, che thông tin riêng, ghép lời | Bản đầu có 22 lỗi, đã sửa, xem mục đầu |
| 8 | agent `viet-noi-dung-live` | `chu-de/lib/kho-loi.cjs`, `tests/kho-loi.test.js` | Hơn 400 lời tặng, lời mời, cảm ơn, chia buồn | Đạt |
| 8 | agent `lam-man-hinh-live` | `chu-de/web/san-khau.html`, `.css`, `.js`, `favicon.svg`, `assets/nhac.wav`, `cong-cu/tao-nhac.mjs` | Ông đồ, viết từng nét, giấy theo quà, nhạc | Đạt, đã xem ảnh |
| 8 | Claude | `chu-de/web/assets/net-chu.json`, `Charm-Bold.ttf`, hai file giấy phép | Nét của 62 chữ Hán, phông | Đạt |
| 8, 9 | Claude | `chu-de/tests/hieu.test.js`, `cau-kho.test.js`, `server.test.js`, `mau-excel.json` | Phép thử, gồm 200 câu trong file Excel của bạn | Đạt |
| 9 | agent `kiem-tra-live` | `data/anh-thu/kiem-tra/` | Soi lỗi | Chạy rất tốt: 3 vòng, bắt được lỗi mà 81 phép thử đầu bỏ lọt |
| 9 | `template/cong-cu/kiem-chung.mjs` | `docs/KET-QUA-KIEM-TRA.txt` | Chạy phép thử, lưu nguyên văn | Đạt, lỗi cũ đã sửa |
| 10 | Claude | `docs/BAO-CAO.md`, `README.md` | Báo cáo, hướng dẫn | |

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

Ở `template/du-an/khung`, mặc định giữ nguyên trừ chỗ ghi khác:

- Thêm lựa chọn ẩn điểm và số xu, tắt cánh hoa, che tên lộ thông tin, giảm số thẻ báo.
- Đổi cho mọi live: bình luận và tên dài được cắt trọn tiếng; nhận thêm lời tự hại; đổi ý sau 0,8 giây thay vì phải chờ 3,5 giây.

## Claude đã chọn thay bạn

| Điều | Vì sao | Muốn đổi thì nói |
| :-- | :-- | :-- |
| Viết chữ Hán, dưới có chữ Việt và nghĩa | Đúng hình ảnh ông đồ | "chỉ viết chữ Việt" |
| Bỏ thanh tim, bảng xếp hạng, số xu | Dễ bị coi là lôi kéo tim và quà | "cho hiện bảng xếp hạng" |
| Quà chỉ làm bức chữ đẹp hơn | Tránh hứa hẹn đổi quà | "đổi cách tặng quà" |
| Tin tang chỉ ra An hoặc Hiếu, không pháo hoa | Tránh phản cảm | "đổi chữ khi có tang" |
| Không cho số, không xem bói | Luật và chính sách | Không nên đổi |
| Giọng `huuduc`, nhạc máy tự tạo | Giọng nam có sẵn, nhạc không vướng bản quyền | "đổi giọng", "đổi nhạc" |

Đủ 39 điều ở `input/y-tuong/ong-do/HOI-DAP.md`.

## Đã thử

| Việc | Lệnh | Kết quả |
| :-- | :-- | :-- |
| Phép thử tự động | `bun template/cong-cu/kiem-chung.mjs ong-do --chay` | `bun test: 123 đạt, 0 hỏng, mã thoát 0` |
| Báo người trực (agent chấm bằng câu mới, trước lần thêm cuối) | 25 câu tự hại, 50 câu vô hại | Báo 8/25, báo nhầm 4/50 |
| Giấu tên người kể chuyện buồn | Agent chạy trên server thật: trước, giữa, sau lượt, tải lại trang, mở lại server | Không thấy tên |
| Mở live thật trên máy | `bun start` | Trang live 200, trang quản trị 200, giọng `huuduc` nạp xong sau 5,88 giây |
| 37 dòng câu gõ mẫu | Agent kiểm tra, vòng 3 | Đạt hết |
| Độ dài lời đọc | 54.000 lời ghép thử | Dài nhất 149 ký tự, giới hạn 160 |
| Tang gõ tắt kèm 100 xu | Ảnh `v3-tangtat100-qua2.png` | Pháo 0, mưa hoa 0 |

## Chưa thử

Phòng TikTok thật, OBS, nghe giọng và nhạc, chạy nhiều giờ liền, người biết chữ Hán duyệt.

## Bước tiếp

`/sua-chu-de ong-do ...` để sửa. Khi sắp phát: `/chuan-bi-len-song ong-do`.
