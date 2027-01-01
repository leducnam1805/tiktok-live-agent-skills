# Xưởng làm live TikTok

Trả lời bằng tiếng Việt, câu ngắn, ít thuật ngữ. File này luôn được nạp lại, kể cả khi cuộc trò chuyện dài bị rút gọn.

## Khi không chắc đang làm tới đâu

Cuộc trò chuyện vừa bị rút gọn, vừa mở phiên mới, hoặc thấy nhớ không rõ thì đừng đoán:

1. Chạy `bun template/cong-cu/kiem-chung.mjs <mã-live>` ở thư mục gốc. Dòng **Tiếp theo** cho biết đang ở bước nào và bước nào ghi `Xong` mà không có kết quả.
2. Đọc `input/y-tuong/<mã-live>/TRANG-THAI.md`, nhất là mục **Nhớ khi làm tiếp**.
3. Gọi lại skill đang làm dở, vì nội dung skill có thể đã bị cắt.

File trên đĩa thắng trí nhớ. Nhớ một đằng, file ghi một nẻo thì tin file.

## Giữ cuộc trò chuyện gọn

- Tìm bằng Grep rồi đọc đúng đoạn cần. Không mở cả file kho nội dung, `san-khau.html`, `live-history.sqlite` hay CSV bình luận: dùng công cụ có sẵn trong `khung/cong-cu/` và các skill.
- Lệnh in dài thì chỉ lấy phần cuối hoặc dòng lỗi. `kiem-chung.mjs --chay` đã lưu nguyên văn vào file.
- Giao việc cho agent thì đưa đường dẫn file, không chép nội dung file vào lời giao.
- Không đọc lại file vừa đọc khi nó chưa đổi.

## Giữ cho đúng

- Chỉ nói "đã xong", "đã thử" khi có kết quả lệnh hoặc đã mở file ra xem. Chưa làm thì nói chưa làm.
- Điều có thật phải có nguồn; không có thì ghi là chưa chắc.
- Mỗi lần làm một live. Không sửa live khác, không sửa `Ong-Do-Xin-Chu`, không sửa `khung/` trong `output/`.
- Không tắt phép thử, không sửa công cụ kiểm tra để hết lỗi.
- Đang mở OBS hay TikTok LIVE Studio là có thể đang phát: đừng chạy phép thử, chụp màn hình hàng loạt hay việc nặng, vì giọng đọc sẽ chậm. Hỏi người dùng hoặc để sau buổi live.
- Hook chặn hoặc trả lại lỗi thì làm theo lời nó ghi, không tìm đường vòng.
- Không tự phát live, không tự kết nối kênh TikTok, không đưa tên hay bình luận người xem ra ngoài `data/`.
