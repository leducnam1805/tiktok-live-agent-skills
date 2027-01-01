---
name: phan-tich-buoi-live
description: Phân tích một buổi live đã phát từ file bình luận, tìm câu bị sót, nguyên nhân và việc nên sửa. Dùng khi người dùng hỏi "sao nhiều người nhắn mà không đọc", "phân tích bình luận hôm qua", "khách hay xin gì".
---

# Phân tích một buổi live

Yêu cầu của người dùng: $ARGUMENTS

Mỗi live giữ dữ liệu riêng trong `output/<mã-live>/data/`; live đã chép ra ngoài thì ở `data/` của bản đó. Các lệnh `bun` và `node` bên dưới chạy trong thư mục của live, `output/<mã-live>/`, trừ khi có ghi khác.

Bước này chỉ đọc dữ liệu, chạy được cả lúc đang live. Không sửa code, không động vào `data/`.

## 1. Chọn đúng buổi

```bash
bun khung/cong-cu/phan-tich-buoi.mjs --cac-buoi
```

Rồi lấy chỉ số của mọi buổi để so, lệnh này chỉ đọc và không in tên ai:

```bash
bun ../../.claude/skills/phan-tich-buoi-live/chi-so-buoi.mjs
```

Nó in tỉ lệ người bình luận, giờ chờ, giọng có kịp không, quà, người quay lại. Live đã chép ra ngoài thì vẫn chạy ở `output/<mã-live>/` và ghi thêm đường dẫn tới `data/live-history.sqlite` của bản đó. Mốc để so nằm ở mục **Đo sau mỗi buổi** trong `template/BAI-HOC-LIVE.md`.

- Người dùng không nói buổi nào thì lấy buổi mới nhất, và nói rõ đó là buổi nào.
- Giờ trong tên file là giờ Việt Nam lúc kết nối.
- Buổi của bản live ông đồ cũ nằm ở `Ong-Do-Xin-Chu\data\binh-luan`. Chỉ đọc khi người dùng nhờ xem buổi ở đó, và không ghi gì vào thư mục đó.
- Chỉ bình luận từ phòng live thật mới vào file. Bình luận thử ở trang quản trị thì không.

## 2. Giao agent `phan-tich-binh-luan`

Đưa cho nó thư mục của live, đường dẫn file của buổi và câu hỏi của người dùng. Nó trả về bảng câu bị sót theo nguyên nhân, kèm đề xuất.

Nếu câu hỏi liên quan tới quà, thời gian chờ hoặc so nhiều buổi thì truy vấn thêm `data/live-history.sqlite`. Ý nghĩa từng bảng và câu lệnh mẫu có trong `khung/README.md`, mục **Lịch sử live**. Mở ở chế độ chỉ đọc.

## 3. Tự kiểm tra lại

- Lấy vài câu trong báo cáo, chạy `bun khung/cong-cu/thu-binh-luan.mjs "<câu>"`. Câu mà code hiện tại đã hiểu thì không phải việc cần sửa nữa: buổi đó chạy bản cũ.
- Tách hai chuyện khác nhau: **không hiểu lời xin** (sửa cách hiểu) và **hiểu nhưng không đọc** (giọng tạo chậm, tắt giọng, màn hình tải lại, rớt kết nối).
- Mỗi người chỉ ở lại khoảng một phút, nên xem cả giờ chờ: hiểu đúng mà làm quá trễ thì người xin có thể đã đi.
- So hai buổi thì ghi giờ phát, số người và bản code có đổi không. Chênh vài phần trăm ở buổi ít người chưa nói lên điều gì.
- Con số nào là suy đoán thì ghi là suy đoán.

## 4. Trả lời

Mở đầu bằng câu trả lời cho điều người dùng hỏi. Rồi đến:

1. Bảng nguyên nhân: bao nhiêu bình luận, bao nhiêu người, ví dụ.
2. Từ một đến năm việc nên sửa, việc giúp được nhiều người nhất đứng đầu.
3. Tính năng nào gần như không ai dùng, tính theo số người. Đề xuất ngừng làm thêm, không tự bỏ.
4. Hỏi một câu: có muốn sửa luôn không. Đồng ý thì làm theo skill `sua-chu-de`.

Số liệu và câu ví dụ phải chép từ kết quả công cụ hoặc file CSV; không đủ dữ liệu thì nói không đủ.

Số liệu mới trái với `template/BAI-HOC-LIVE.md` thì nói ra và đề xuất sửa file đó, chỉ ghi số gộp.

Không nêu tên hay ID người xem nếu người dùng không hỏi. Không chép file bình luận ra khỏi `data/`.
