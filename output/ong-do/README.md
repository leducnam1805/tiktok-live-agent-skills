# Ông đồ cho chữ

```powershell
bun install
bun start
```

`bun install` chỉ cần chạy lần đầu. Mở http://localhost:3100 để xem live, http://localhost:3100/admin để điều khiển, http://localhost:3100/?obs=1 cho OBS. Giọng đọc, cổng, file bình luận và lịch sử: xem [khung/README.md](khung/README.md).

Cả thư mục này là một dự án đầy đủ, chép đi đâu cũng chạy được.

## Live hiểu bình luận thế nào

Xét lần lượt, gặp cái nào trước thì dùng:

1. Lời tuyệt vọng: báo người trực, không cho lượt vui (khung lo).
2. Chữ để trêu, chửi người khác: bỏ qua.
3. Xin số, cờ bạc: không hiện, không đọc, tặng chữ Cần hoặc An.
4. Bói, xem tuổi, giải hạn: chỉ hiện "xin chữ", tặng Cần hoặc An.
5. Nhà có tang, người ốm: lời nhẹ, không pháo hoa, không cánh hoa.
6. Xin đích danh: đúng chữ đó, có quà hay không.
7. Nói điều mong hoặc nghề: chữ hợp với điều đó.
8. Chỉ nói "xin chữ": An, Phúc, Thuận hoặc Hòa.

Chỉ gõ "em", tên người, hoặc tiếng không dấu dễ nhầm như "tin", "hoa" thì live hỏi lại.

## Khi nào không nêu tên người xem

Người nói tới tang, người ốm, chuyện nặng lòng, hoặc cho biết mình còn nhỏ tuổi thì từ lúc đó tới hết buổi chỉ được gọi là "Một bạn", kể cả ở lượt quà và lời cảm ơn. Lượt đang chờ cũng đổi theo. Bố mẹ xin chữ cho con thì vẫn được gọi tên bố mẹ. Câu có chuyện riêng được thay bằng nhãn như `[đã che: chuyện gia đình]` trước khi lưu vào máy; tên tài khoản và ảnh đại diện vẫn nằm trong dữ liệu lưu ở máy này.

## Sửa ở đâu

| Muốn sửa | File |
| :--- | :--- |
| Thêm chữ, nghĩa ngắn | `chu-de/lib/chu.cjs` |
| Lời tặng, lời chia buồn, lời mời, cảm ơn | `chu-de/lib/kho-loi.cjs` |
| Từ khóa: điều mong, nghề, từ phải chặn | `chu-de/lib/tu-khoa.cjs` |
| Thứ tự xét, cách nhận tên chữ | `chu-de/lib/hieu.cjs` |
| Che tên, trường, lớp, địa chỉ | `chu-de/lib/rieng-tu.cjs` |
| Cách chọn chữ theo quà, cách ghép câu | `chu-de/lib/soan-loi.cjs` |
| Tên live, giọng, dòng chữ hướng dẫn, nút cho người trực | `chu-de/chu-de.cjs` |
| Hình, chuyển động, nhạc | `chu-de/web/` |

Thêm một chữ Hán mới thì phải thêm cả nét của chữ đó vào `chu-de/web/assets/net-chu.json`, lấy từ gói `hanzi-writer-data`.

Cách viết từng phần: [khung/HUONG-DAN-THEM-CHU-DE.md](khung/HUONG-DAN-THEM-CHU-DE.md). Sửa xong thì chạy `bun test`.

## Giấy phép

- Nét chữ Hán: `hanzi-writer-data`, Arphic Public License, xem `chu-de/web/assets/ARPHICPL.TXT`.
- Phông Charm: SIL OFL 1.1, xem `chu-de/web/assets/Charm-OFL.txt`.
- Giọng ZeroTTS: **chưa rõ quyền dùng giọng kèm theo khi live nhận quà.** Hỏi tác giả trước khi phát thật.

## Trước khi phát thật

- Chữ Hán của 45 mục mới tra từ điển, **chưa có người biết chữ duyệt**.
- Quyền dùng giọng đọc ZeroTTS khi live có nhận quà: **chưa hỏi tác giả**.
- Chưa thử với phòng TikTok thật, chưa có ai nghe giọng và nhạc.
