---
name: chuan-bi-len-song
description: Chuẩn bị phát một buổi live, gồm chạy server, OBS, TikTok LIVE Studio, âm thanh tách riêng, chạy thử và danh sách kiểm trước giờ phát. Dùng khi người dùng nói "chuẩn bị live", "bật live biển số xe", "phát lên TikTok thế nào".
---

# Chuẩn bị lên sóng

Chủ đề và ghi chú của người dùng: $ARGUMENTS

Đi từng phần, mỗi lần đưa người dùng một phần rồi chờ họ làm xong. Bạn không bấm được trong OBS và LIVE Studio, nên chỉ rõ tên nút. Tên nút có thể khác theo phiên bản; họ không thấy nút thì xin ảnh chụp màn hình.

Không bấm **Phát LIVE** hay **Kết nối** thay người dùng. Không xin, không nhận khóa luồng (stream key); ảnh chụp có khóa thì nhắc họ che.

## 1. Server

```powershell
cd <thư mục chứa input, template, output>\output\<mã-live>
bun install
bun start
```

Đưa người dùng đường dẫn đầy đủ của máy họ, đừng để nguyên dấu `<...>`. `bun install` chỉ cần lần đầu. Live đã chép ra ngoài thì vào thư mục đó. Đường dẫn Python cho giọng đọc và cổng nằm trong file `.env` của live.

Chờ dòng `[ZeroTTS] Sẵn sàng`, rồi tự kiểm tra bằng `bun khung/cong-cu/xem-server.mjs`, chạy trong thư mục của live. Cửa sổ này phải mở suốt buổi live.

### Tạo sẵn giọng cho câu cố định

Làm trước khi lên sóng, sau khi đã chọn xong giọng và nhịp đọc. Bỏ bước này thì lời với cả phòng và lời cảm ơn tim thường bị im, vì máy tạo giọng không kịp. Trong thư mục của live:

```bash
bun ../../.claude/skills/chuan-bi-len-song/tao-san-giong.mjs
```

Lần đầu có thể mất khoảng 20 phút tùy số câu, nên bật server sớm; lần sau dùng lại giọng đã lưu nên nhanh. Lệnh tự dừng nếu đang nối phòng live. Đổi giọng, nhịp hoặc sửa lời thì chạy lại. Live đã chép ra ngoài thì vào thư mục đó và ghi đường dẫn đầy đủ tới file `.mjs`.

Trước đó một ngày, hoặc sau khi sửa code: `bun test` trong thư mục của live.

## 2. OBS và LIVE Studio

Làm lần đầu, đổi máy, hoặc hình hay tiếng có vấn đề thì đọc [obs-va-live-studio.md](obs-va-live-studio.md). Đã cài rồi thì chỉ cần:

- Nguồn **Browser** trỏ tới `http://localhost:3100/?obs=1`, rộng 1080, cao 1920. Cổng khác thì theo `.env`; bản ông đồ cũ dùng cổng `3000`.
- Bấm chuột phải vào **Browser**, chọn **Refresh**.
- Đóng mọi tab trang live khác, chỉ giữ trang quản trị. Mở hai màn hình live thì tiếng phát hai lần.

## 3. Chạy thử một phút

1. Trong OBS bấm **Start Recording**.
2. Ở http://localhost:3100/admin gửi một bình luận, một món quà 100 xu và một lời với cả phòng.
3. Bấm **Stop Recording**, xem lại: lời nói rõ hơn nhạc, không rè, không nghe hai lần, chữ không bị cắt hay ngược.
4. Bấm **Bắt đầu buổi mới** để xóa dữ liệu thử.

## 4. Kiểm trước khi bấm Phát LIVE

- [ ] Tiêu đề và chủ đề phòng đúng với buổi hôm nay, không phải của buổi trước.
- [ ] Vạch âm lượng nhảy khi nhân vật chính nói; tiếng Windows không lọt vào.
- [ ] **Giả lập đông người xem** đang tắt.
- [ ] Tiêu đề hoặc lời giới thiệu có nói đây là giọng máy.
- [ ] Giọng câu cố định đã tạo xong: bấm thử một lời với cả phòng, nghe được tiếng ngay.
- [ ] Có sẵn một câu hướng dẫn cách gõ để chủ kênh tự đăng và ghim, ví dụ "Gõ tên bạn để nhận ...". Hơn 80% người vào không bình luận.
- [ ] Đóng hết file bình luận đang mở trong Excel.
- [ ] Có người ngồi trực: để ý khung báo lời tuyệt vọng, và chặn người quấy phá trong ứng dụng TikTok.

## 5. Ngay sau khi lên sóng

Phải lên sóng rồi mới kết nối được.

1. Trang quản trị: nhập `@tên_kênh`, bấm **Kết nối**, chờ dòng báo đã kết nối.
2. Bấm lời mở đầu trong mục **Lời với cả phòng**.
3. Mở live bằng điện thoại với tài khoản khác: nghe tiếng, gửi một bình luận mẫu, thả tim. Nhân vật chính phải trả lời.
4. Xem khung bình luận của TikTok có che phần lời ở phía dưới, hay che thẻ báo đã nghe không.
5. Mỗi người chỉ ở lại khoảng một phút, nên nhắc người trực lặp lại lời mời gõ gì đều đặn.

Trục trặc giữa buổi thì dùng skill `xu-ly-su-co-live`. Live xong thì dùng `phan-tich-buoi-live`.
