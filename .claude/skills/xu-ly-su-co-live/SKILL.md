---
name: xu-ly-su-co-live
description: Xử lý trục trặc khi đang phát live, như không đọc bình luận, mất kết nối TikTok, mất tiếng, nghe hai lần, màn hình đen, giấy trống, server tắt. Dùng ngay khi người dùng báo live có vấn đề.
---

# Xử lý sự cố khi đang live

Người dùng báo: $ARGUMENTS

Họ đang phát trực tiếp nên cần cách chữa ngay. Đưa việc phải bấm trước, giải thích sau, mỗi lần tối đa ba bước.

**Không làm khi đang live:** tắt hay khởi động lại server mà họ chưa đồng ý, sửa code của chủ đề đang chạy, xóa gì trong `data/`, chạy `bun test` cả bộ (máy chậm lại, giọng tạo không kịp).

## 1. Xem trạng thái

Các lệnh `bun` và `node` bên dưới chạy trong thư mục của live, `output/<mã-live>/`, trừ khi có ghi khác.

```bash
bun khung/cong-cu/xem-server.mjs
```

Live đã chép ra ngoài thì chạy trong thư mục đó. Đang phát bản `Ong-Do-Xin-Chu` thì server ở cổng `3000` và là dự án khác, lệnh này không dùng được.

## 2. Tìm theo triệu chứng

| Thấy gì | Kiểm tra và chữa |
| :--- | :--- |
| Người xem nhắn mà không ai được trả lời | Trạng thái ghi mất kết nối: nhập `@tên_kênh`, bấm **Kết nối** ở trang quản trị, không cần tắt live. Server có tự nối lại trong 30 phút. Bình luận thử vẫn chạy khi đã rớt, nên đừng lấy đó làm bằng chứng còn kết nối |
| Bấm **Kết nối** báo lỗi | Kênh phải đang phát. Kiểm tra tên kênh, chờ nửa phút sau khi lên sóng rồi bấm lại. Lần nối đầu mà lỗi thì server không tự thử lại |
| Chỉ vài người không được trả lời | Mỗi người một lượt miễn phí trong 10 phút; nick bị khóa; hoặc câu chưa được hiểu. Chạy `bun khung/cong-cu/thu-binh-luan.mjs "<câu>"` để biết là trường hợp nào |
| Có hình nhưng không đọc | Trạng thái giọng không phải "sẵn sàng": xem cửa sổ server. "stopped" thường do dòng `TTS_PYTHON` trong file `.env` của live trỏ sai chỗ |
| Lời với cả phòng, cảm ơn tim bị im, lời tặng vẫn có tiếng | Câu đó chưa được tạo giọng sẵn. Đang live thì cứ để vậy, chữ vẫn hiện; đừng chạy lệnh tạo giọng lúc này. Hết buổi thì làm mục **Tạo sẵn giọng** của skill `chuan-bi-len-song` |
| Người xem phải chờ lâu | Tắt **Giọng người xem** ở trang quản trị, lượt ngắn lại ngay. Hết buổi thì dùng `sua-chu-de` để làm nhanh từ 2 người chờ |
| Đọc sót khi đông người | Giọng tạo chậm hơn nhịp live. Đóng bớt chương trình nặng, tắt **Giọng người xem** ở trang quản trị |
| Người xem không nghe tiếng, máy vẫn chạy | Đường tiếng: xem mục tách tiếng trong `.claude/skills/chuan-bi-len-song/obs-va-live-studio.md` |
| Nghe tiếng hai lần | Có hai màn hình live đang mở. Đóng tab `localhost:3100`, chỉ giữ OBS và trang quản trị |
| Tiếng YouTube, Zalo lọt vào live | LIVE Studio đang bật **loa**. Tắt loa, chỉ dùng micro là CABLE Output |
| Thiếu hình mới, giấy trống, hình cũ | Trong OBS bấm chuột phải vào **Browser → Refresh** |
| Màn hình đen | Refresh **Browser**. Vẫn đen thì mở http://localhost:3100/?obs=1 trong Chrome vài giây: có hình là lỗi ở OBS, không có là lỗi trang. Xong đóng tab đó lại |
| File bình luận không có dòng mới | Đang mở trong Excel. Đóng Excel, server tự ghi bù |
| Cổng đang bị dùng | Có server khác đang chạy. Tìm cửa sổ đó, hoặc đổi `PORT` trong `.env` rồi sửa địa chỉ trong OBS. Không tự tắt tiến trình lạ |
| Có người chửi bới, quấy phá | Khóa nick ở trang quản trị thì live không đọc nữa. Đuổi khỏi phòng phải làm trong ứng dụng TikTok: bấm vào tên, chọn **Chặn** |
| Hiện khung báo lời tuyệt vọng | Người trực trả lời người đó bằng lời của mình ngay, nhẹ nhàng, hỏi họ có an toàn không và gợi ý gọi người thân hoặc 115 nếu đang nguy hiểm. Không đùa, không để nhân vật diễn |

## 3. Cần khởi động lại

Hỏi trước, vì nhân vật chính sẽ ngưng khoảng một hai phút; buổi live TikTok không tắt, lịch sử vẫn còn.

1. `Ctrl+C`, rồi `bun start`, chờ `[ZeroTTS] Sẵn sàng`.
2. OBS: bấm chuột phải vào **Browser → Refresh**.
3. Tải lại trang quản trị, bấm **Kết nối**.

## 4. Sau khi ổn

Nói một câu nguyên nhân là gì, hoặc là chưa biết. Lỗi trong code thì ghi lại, hẹn sửa sau buổi live theo skill `sua-chu-de`.
