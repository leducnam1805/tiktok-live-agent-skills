# Tiệm biển xe đồ chơi của Tí

```powershell
bun install
bun start
```

`bun install` chỉ cần chạy lần đầu. Mở http://localhost:3100 để xem live, http://localhost:3100/admin để điều khiển, http://localhost:3100/?obs=1 cho OBS. Giọng đọc, cổng, file bình luận và lịch sử: xem [khung/README.md](khung/README.md).

Cả thư mục này là một dự án đầy đủ, chép đi đâu cũng chạy được.

## Live hiểu bình luận thế nào

Xét lần lượt, gặp cái nào trước thì dùng:

1. Lời tuyệt vọng: báo người trực, không cho lượt vui (khung lo).
2. Nhà có tang: biển ghi NHỚ. Người ốm nặng: biển ghi THƯƠNG. Hiện "Một bạn", không tên, không ảnh.
3. Lô đề, biển giả, né phạt, nói xấu người hay vùng miền: bỏ qua.
4. Hỏi mua, gắn xe thật: một thẻ trả lời chung cho cả phòng, nhiều nhất hai phút một lần.
5. Biển số thật, số điện thoại, ngày sinh đủ, địa chỉ: không hiện, không đọc, không dùng số đó.
6. Xem mệnh, hợp tuổi: biển không số, Tí nói không xem mệnh.
7. Tên tỉnh, thành phố, mã tỉnh, con số, ngày, năm sinh, dạng số như ngũ quý: đúng tấm đã xin.
8. Nói điều mong: số đọc vui hợp với điều đó. Chỉ nói "xin biển": lấy theo sổ của tiệm.

Câu hiện và đọc luôn được dựng lại từ điều đã hiểu, không phải câu gốc.

## Sửa ở đâu

| Muốn sửa | File |
| :--- | :--- |
| Lời tặng, câu vui về số, lời mời, cảm ơn | `chu-de/lib/kho-loi.cjs` |
| Từ khóa: điều mong, loại xe, từ phải chặn | `chu-de/lib/tu-khoa.cjs` |
| Tên tỉnh, tên gọi khác, mã tỉnh | `chu-de/lib/tinh.cjs` |
| Thứ tự xét, cách đọc con số | `chu-de/lib/hieu.cjs` |
| Nhận biển thật, địa chỉ, tên riêng | `chu-de/lib/rieng-tu.cjs` |
| Cách ghép câu, chọn số, màu, xe | `chu-de/lib/soan-loi.cjs` |
| Đổi số ra chữ để đọc | `chu-de/lib/doc-so.cjs` |
| Tên live, giọng, dòng hướng dẫn, nút cho người trực | `chu-de/chu-de.cjs` |
| Hình, chuyển động, âm thanh | `chu-de/web/` |

Cách viết từng phần: [khung/HUONG-DAN-THEM-CHU-DE.md](khung/HUONG-DAN-THEM-CHU-DE.md). Sửa xong thì chạy `bun test`.

## Bình luận lưu trong máy

Câu có thông tin riêng được lưu thành nhãn, ví dụ "[đã che: ngày sinh]". Vì vậy công cụ phân tích bình luận có thể tính khác lúc live với những dòng đó. Khi ai xin xóa dữ liệu thì xóa cả lịch sử trong `data/` và dòng của họ trong danh sách khóa nick.

## Trước khi phát thật

- Quyền dùng giọng đọc ZeroTTS khi live có nhận quà: **chưa hỏi tác giả, chưa có thì không phát thật có nhận quà.**
- Chưa thử với phòng TikTok thật, chưa có ai nghe giọng và nhạc.
