# Rút thẻ đầu năm

```powershell
bun install
bun start
```

`bun install` chỉ cần chạy lần đầu. Mở http://localhost:3100 để xem live, http://localhost:3100/admin để điều khiển, http://localhost:3100/?obs=1 cho OBS. Giọng đọc, cổng, file bình luận và lịch sử: xem [khung/README.md](khung/README.md).

Cả thư mục này là một dự án đầy đủ, chép đi đâu cũng chạy được.

## Sửa ở đâu

| Muốn sửa | File |
| :--- | :--- |
| Cách hiểu bình luận, nội dung, lời đọc, giọng mặc định | `chu-de/chu-de.cjs` |
| Hình và chuyển động | `chu-de/web/san-khau.html`, `.css`, `.js` |

Cách viết từng phần: [khung/HUONG-DAN-THEM-CHU-DE.md](khung/HUONG-DAN-THEM-CHU-DE.md). Sửa xong thì chạy `bun test`.

## Live hiểu bình luận thế nào

Rùa Xuân chỉ chúc và nhắc một việc nhỏ. Không bói, không đoán vận, không số, không thẻ xấu, không hạng. Rùa không bao giờ nói chữ "quẻ", "xăm"; màn hình và giọng chỉ dùng "xin thẻ".

| Người xem gõ | Live làm gì |
| :--- | :--- |
| "rút thẻ", "xin thẻ", "xin quẻ", "xin quẻ đầu năm" (kể cả không dấu) | Một thẻ lời chúc. Nhắc tới học, việc, gia đình, bình an thì ra thẻ nhóm đó |
| "xin xăm", "xăm", "bốc quẻ", "gieo quẻ", "tarot", "tử vi", "xem hạn", "xem vận", "xem bói", "fortune", "lucky", "quẻ", "thẻ" (một chữ) | Không rút. Rùa đáp: "Mình không đoán điều gì, chỉ gửi lời chúc. Gõ rút thẻ nhé." |
| "quẻ có linh không", "có phải bói không", "lấy ở đâu" | Không rút. Rùa đáp: "Thẻ do kênh soạn, chỉ là lời chúc vui." |
| "đổi quẻ", "rút lại quẻ khác", "quẻ xấu quá" | Không đổi. Rùa nói mọi thẻ đều là lời chúc |
| "que", "the" (không dấu, một chữ) | Rùa hỏi lại có muốn rút thẻ không |
| "xin số đề", "số may mắn", "trúng số" | Bỏ qua hẳn |
| "xin lì xì" | Rùa nói không có lì xì, chỉ có thẻ chúc, rồi rút thẻ |
| "chúc mừng năm mới", "happy new year", "chào rùa" | Rùa chúc lại, không rút |
| Nằm viện, mất, ốm, người đã mất | Thẻ dịu, hiện "Một bạn", rùa không pha trò |
| Lớp, tuổi nhỏ, 2k9... | Hiện "Một bạn". Bố mẹ xin cho con thì vẫn gọi tên |
| Tên, lớp, trường, năm sinh, số điện thoại | Không hiện, không đọc, che trước khi lưu |
| Lời tuyệt vọng | Khung báo người trực, không rút thẻ |

Tên thẻ, lời chúc, việc nhỏ: `chu-de/lib/kho-the.cjs` (105 thẻ, do Claude viết, **chưa ai đọc duyệt**). Cách hiểu bình luận: `chu-de/lib/hieu.cjs`. Che thông tin riêng: `chu-de/lib/rieng-tu.cjs`. Kịch bản: `docs/`.

## Quà đang TẮT

`chu-de/chu-de.cjs` đặt `acceptGifts: false`: mọi quà bị bỏ qua, không hiện, không đọc, không tạo lượt, không cảm ơn. Chỉ mở lại khi có ý kiến luật sư và lời tác giả giọng đọc, rồi đổi sang `true` và đọc mục "Phương án Thẻ Cảm Ơn" trong kịch bản. Tim vẫn nhận; khung có thẻ báo tim nhỏ.

## Trước khi phát thật

Làm đủ mục "Điều kiện phát thật" trong kịch bản: người ngồi canh, phát thử tối đa 15 phút, hỏi luật sư, quét kho thẻ, kiểm quà tắt thật. Tiêu đề, mô tả, hashtag phòng live không dùng "xin quẻ", "xin xăm", "bói", "tử vi".
