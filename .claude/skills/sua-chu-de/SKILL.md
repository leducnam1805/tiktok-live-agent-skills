---
name: sua-chu-de
description: Sửa một chủ đề live đang có, gồm cách hiểu bình luận, kho nội dung, lời đọc, giọng, nhạc, hình ảnh, từ bị lọc. Dùng khi người dùng nói "gõ câu này mà không hiểu", "thêm chữ này", "đổi nhạc", "chữ bị che", "đọc sai".
---

# Sửa một chủ đề

Yêu cầu của người dùng: $ARGUMENTS

Mỗi live là một dự án đầy đủ trong `output/<mã-live>/`. Các lệnh `bun` và `node` bên dưới chạy trong thư mục của live, `output/<mã-live>/`, trừ khi có ghi khác.

Người dùng đã chép live ra ngoài và đang phát bản đó thì hỏi họ muốn sửa bản nào, vì hai bản không tự đồng bộ. Ngoài trường hợp đó, chỉ sửa trong thư mục dự án này. Bản live ông đồ ở `Ong-Do-Xin-Chu` là bản riêng, không sửa ở đó. Người dùng nói "ông đồ" thì sửa `output/ong-do` ở đây, và nhắc họ rằng bản kia không đổi theo.

## 1. Thấy lỗi trước khi sửa

| Loại | Cách thấy lỗi | Sửa ở đâu |
| :--- | :--- | :--- |
| Không hiểu, hiểu sai bình luận | `bun khung/cong-cu/thu-binh-luan.mjs "<nguyên văn>"` | `output/<mã-live>/chu-de/lib/` |
| Thiếu nội dung, lời đọc dở | Lệnh trên in cả lời tặng | `output/<mã-live>/chu-de/lib/`; việc nhiều thì giao agent `viet-noi-dung-live` |
| Hình ảnh, chữ bị che, chuyển động | Chụp bằng `chup-live.mjs`, cách chạy ở đầu file `khung/cong-cu/chup-live.mjs` | `output/<mã-live>/chu-de/web/`; việc nhiều thì giao agent `lam-man-hinh-live` |
| Người xem chờ lâu | `chi-so-buoi.mjs` của skill `phan-tich-buoi-live`, dòng giờ chờ | `web/san-khau.js`: nhanh từ 2 người chờ, đoạn mã trong `template/BAI-HOC-LIVE.md`; rút ngắn lời đọc |
| Lời với cả phòng, cảm ơn tim không có tiếng | `bun ../../.claude/skills/chuan-bi-len-song/tao-san-giong.mjs --liet-ke` báo câu nào đổi theo tên hoặc số | Viết lại thành câu cố định, rồi tạo sẵn giọng như skill `chuan-bi-len-song` |
| Giọng, nhịp, âm lượng | Trang quản trị, không cần sửa code | Muốn đổi mặc định thì sửa `host` trong `chu-de.cjs` |
| Nhạc nền | Nghe trên trang live | `web/assets/nhac/`; chỉ dùng bài tự làm hoặc có quyền phát |
| Từ tục lọt qua, hoặc câu lành bị khóa nick | Lệnh thử bình luận ghi rõ vì sao bị lọc | `template/du-an/khung/lib/moderation.cjs`, rồi cập nhật khung như bên dưới |

Người dùng xin thêm tính năng đã thấy ở bản ông đồ riêng (chào khách, đố chữ, đồng hồ tặng quà, lưu ảnh...) thì tra bảng **Khung có gì, chưa có gì** trong `template/BAI-HOC-LIVE.md` trước. Khung chưa có thì nói rõ đó là việc thêm vào khung, lớn hơn một lần sửa, và hỏi họ có làm không.

README của từng chủ đề ghi rõ muốn sửa gì thì vào file nào. Đọc nó trước.

## 2. Sửa

- Viết phép thử bằng đúng câu người dùng đưa, kèm vài cách gõ gần giống: không dấu, viết hoa, thêm "ạ".
- Viết luôn phép thử cho những câu **không** được nhận nhầm. Nới cách hiểu mà không thử phía này thì câu trò chuyện sẽ thành lời xin.
- Sửa theo cách người xem hay gõ, không vá riêng cho một câu.
- Người xem xin đích danh thứ gì thì phải được đúng thứ đó.
- Chữ mới mà live sẽ hiện hoặc đọc to thì xét cả trường hợp tục, xúc phạm, thông tin riêng.
- Chủ đề ông đồ: danh sách đối tượng và chữ Hán được tạo bằng script. Sửa thẳng `audiences.json` hay `strokes.json` là mất khi chạy lại; cách làm ở README của chủ đề.

## 3. Kiểm tra

```bash
bun test
bun khung/cong-cu/thu-binh-luan.mjs --file <file .csv của một buổi thật>
```

Lệnh thứ hai liệt kê những câu nay được hiểu khác lúc live. Đọc cả danh sách: câu nào tệ đi thì sửa tiếp. Có sửa hình thì chụp lại và mở ảnh ra xem.

### Khi phải sửa khung

Mỗi live giữ một bản `khung/` riêng. Sửa ở bản gốc `template/du-an/khung/`, không sửa thẳng trong live. Rồi ở thư mục chứa `input`, `template`, `output`:

1. Chạy `bun test` trong `template/du-an/`.
2. `bun template/cong-cu/cap-nhat-khung.mjs <mã-live>`. Live khác cũng cần bản sửa thì hỏi người dùng trước khi chạy `--tat-ca`. Lệnh báo live đã tự sửa khung thì xem khác nhau ở đâu, đừng ghi đè ngay.
3. Chạy lại `bun test` trong live vừa cập nhật.

## 4. Đưa lên live

Sửa file chưa làm live đang chạy đổi theo. Báo người dùng tự làm, vì live sẽ ngưng khoảng một hai phút:

1. Ở cửa sổ chạy server bấm `Ctrl+C`, chạy lại `bun start`, chờ dòng `[ZeroTTS] Sẵn sàng`.
2. Trong OBS, bấm chuột phải vào nguồn **Browser**, chọn **Refresh**. Bỏ bước này thì màn hình vẫn dùng hình cũ.
3. Tải lại trang quản trị, bấm **Kết nối**.

Chỉ sửa hình, CSS hoặc nhạc thì cần mỗi bước 2. Không tự tắt server của người dùng.
