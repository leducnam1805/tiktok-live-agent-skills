# Viết nội dung cho một live

Mỗi live là một dự án đầy đủ. Phần riêng của live nằm trong `chu-de/`, không phải sửa `khung/`.

## Các bước

1. **Viết kịch bản trước,** lưu vào `input/kich-ban/`: nhân vật chính là ai, người xem xin gì, gõ câu nào, được trả về cái gì, quà lớn thì khác gì, màn hình trông ra sao.
2. **Tạo dự án từ khuôn,** ở thư mục chứa `input`, `template`, `output`: `bun template/cong-cu/tao-du-an.mjs <mã-live> "<Tên live>" <file kịch bản>`. Mã viết thường, không dấu, nối bằng dấu gạch ngang. Dự án nằm ở `output/<mã-live>/`; các bước sau làm trong đó.
3. **Sửa `chu-de/chu-de.cjs`:** cách hiểu bình luận, kho nội dung, lời thoại.
4. **Sửa `chu-de/web/`:** hình ảnh và chuyển động.
5. **Viết lại `chu-de/tests/`:** bản chép từ khuôn thử nội dung mẫu, nên sẽ báo lỗi khi nội dung đã đổi.
6. **Kiểm tra:** `bun install` rồi `bun test`. `khung/tests/chu-de.test.js` báo mục còn thiếu.
7. **Xem thử:** `bun start`, mở http://localhost:3100, dùng các nút **Thử như người xem** và **Giả lập đông người xem**.

```text
chu-de/
├── chu-de.cjs          # bắt buộc
├── lib/                # nên có khi nội dung dài: hiểu bình luận, kho nội dung, lời đọc
├── web/
│   ├── san-khau.html   # bắt buộc: phần hình, được đặt vào trong khung 1080 × 1920
│   ├── san-khau.css    # bắt buộc
│   ├── san-khau.js     # bắt buộc: chuyển động từng lượt
│   ├── favicon.svg     # nên có
│   └── assets/         # hình, nhạc; gọi bằng /chu-de/assets/...
└── tests/              # nên có, nhất là cho phần hiểu bình luận
```

## Khung đã lo sẵn

Kết nối và tự nối lại TikTok, hàng chờ và thứ tự ưu tiên quà, một lượt miễn phí mỗi 10 phút, đọc bình luận bằng giọng theo tên, cảm ơn quà và tim, thẻ báo "đã nghe", lọc lời tục và khóa nick, báo khi có lời tuyệt vọng, bảng xếp hạng, file bình luận, lịch sử, trang quản trị. Chủ đề không cần viết lại các phần này.

## `chu-de.cjs`: mục bắt buộc

| Mục | Ý nghĩa |
| :--- | :--- |
| `name` | Tên buổi live |
| `host` | `{ name, voice, pace }`: tên nhân vật chính, giọng ZeroTTS, nhịp đọc (không ghi thì là 1) |
| `nouns` | `{ item, ask }`: thứ được cho và cách gọi lời xin, ví dụ `'chữ'` và `'xin chữ'` |
| `groups` | Các nhóm điều mong, `{ mã: 'Tên hiện ra' }` |
| `invite` | Lời mời khi vắng khách |
| `sample` | `{ comment, speech }`: bình luận mẫu và câu nghe thử giọng |
| `readComment(clean, raw)` | Hiểu bình luận. Trả về `null` nếu không phải lời xin, còn lại xem bảng dưới |
| `pickItem(wish, { tier, given })` | Chọn thứ để cho, trả về ít nhất `{ id, name, group }`. `tier` là hạng quà từ 0 đến 4, `given` là các mã người này đã nhận. `wish` có thể trống, khi người tặng quà chưa nói muốn gì |
| `present({ item, wish, name, tier })` | Lời tặng: `{ blessing, meaning, speech }`. `speech` là câu đọc lên, tối đa 160 ký tự; `meaning` không bắt buộc |

`readComment` trả về:

| Trường | Ý nghĩa |
| :--- | :--- |
| `kind` | `'wish'`: nói rõ điều mong; `'named'`: xin đích danh một thứ; `'ask'`: chỉ nói là xin |
| `group` | Mã nhóm trong `groups` |
| `item` | Thứ được xin đích danh, nếu có |
| `greets` | `true` nếu là lời chúc nhân vật chính |
| `key` | Tùy chọn: chuỗi nhận dạng lời xin. Có `key` thì khung so `key` để biết người đang chờ có đổi ý không, thay vì so `item` và `group` |

Có `anonymous: true` thì cả lượt đó, kể cả lời cảm ơn quà, hiện `anonymousViewer` (mặc định "Một bạn") thay cho tên và ảnh của người xin.

Câu không thành lời xin nhưng vẫn có chuyện riêng thì khai báo `hidesViewer(raw, { distress })` trong `chu-de.cjs`, trả về `true`, hoặc trả về một lời xin nhẹ nhàng nếu là chuyện buồn, để lượt đang chờ và quà sau đó dùng lời ấy. Từ lúc đó tới hết buổi, tên người ấy không hiện ở lượt, thẻ, quà hay lời cảm ơn; mọi lượt đang chờ cũng được đổi theo. Sân khấu có thể khai báo `hideViewer({ viewer, user, as })` (so theo `event.viewer`, đừng so theo tên vì hai người có thể trùng tên) để đổi tên đang hiện và gỡ món đã trưng; lượt đang diễn được đánh dấu `event.hidden`.

Muốn thêm trường riêng cũng được, khung chuyển nguyên `wish` sang `pickItem` và `present`.

## `chu-de.cjs`: mục tùy chọn

| Mục | Ý nghĩa |
| :--- | :--- |
| `filler` | Từ không dấu nên bỏ qua khi xét bình luận còn điều gì chưa hiểu |
| `honors`, `honorTitle` | Danh hiệu ba người đầu bảng và tên bảng |
| `everyone`, `unnamedViewer` | Cách gọi cả phòng và người xem không có tên |
| `likeGoal`, `likeFull` | Số tim để đầy thanh, và `kind` của lời với cả phòng khi đầy |
| `announcements`, `announce(kind, top, turn)` | Các nút lời với cả phòng `[{ kind, label }]`, và hàm trả về `{ title, text, item, verse, meaning, giftText }` |
| `howTo` | Các dòng hướng dẫn dưới màn hình: `[{ on, does, likeBar }]` |
| `showScores` | `false` thì màn hình live không hiện số xu, điểm và bảng xếp hạng. Mặc định `true` |
| `maxCards` | Số thẻ báo (quà, tim, lời đã nghe) hiện cùng lúc ở mép trên. Mặc định 3; ba thẻ quà cao tới y 570, mặt nhân vật ở đó thì đặt 2 |
| `acceptGifts` | `false` thì bỏ qua mọi quà: không hiện, không đọc, không tạo lượt, không cảm ơn. Mặc định `true` |
| `giftPetals` | `false` thì quà tới không đánh trống, không thả cánh hoa ngay, vì lúc đó chưa biết người tặng có chuyện buồn không. Mặc định `true` |
| `hideName(raw)` | Trả về `true` khi tên người xem lộ thông tin riêng; khung thay bằng `unnamedViewer` ở mọi chỗ hiện và đọc |
| `simViewers` | Người xem giả lập: `[{ user, uniqueId, comment }]` |
| `library()` | Danh sách những thứ có thể cho, gửi kèm cho trang live |
| `publicItem(item)` | Phần của `item` được gửi ra màn hình. Có `quiet: true` thì khung không thả cánh hoa khi hiện kết quả |
| `showComment(raw, wish)` | Đổi bình luận trước khi hiện và đọc, ví dụ che bớt thông tin riêng. Trả về `null` là dùng cách mặc định |
| `sayComment(text, { wish, item })` | Đổi cách đọc bình luận, ví dụ phiên âm ký hiệu |
| `maxDigits` | Dãy số dài hơn mức này thì coi là số điện thoại, không hiện và không đọc. Mặc định 5 |
| `isRaisingHand(clean, raw)` | Bình luận kiểu "con", "em": muốn xin mà chưa nói gì, live sẽ hỏi lại. Trả về `{ text, as }` thì cả phòng thấy một thẻ mang tên `as`, không nêu ai hỏi, nhiều nhất một thẻ mỗi 2 phút, không đọc, không tốn lượt |
| `keepText(text)` | Che thông tin riêng trong tên và bình luận **trước khi lưu** vào `live-history.sqlite` và file bình luận. Mặc định lưu nguyên |
| `soundsLikeAsking(clean)` | Bình luận có vẻ đang xin nhưng chưa hiểu, để ghi vào file đối chiếu |
| `lines` | Lời đọc riêng: `readFor`, `giftThanks`, `likeThanks`, `greetingReply` |

## `web/san-khau.js`

Export mặc định là hàm `createScene({ $, el, stage, theme, audio, particles, showAvatar, showBanner })`, trả về các hàm khung gọi theo thứ tự trong một lượt:

| Hàm | Lúc gọi |
| :--- | :--- |
| `open(event, plan)` | Khách vào. **Bắt buộc** |
| `prepare(event, plan)` | Chuẩn bị |
| `act(event, ms, plan)` | Phần chính, nên xong trong `ms` mili giây |
| `reveal(event, plan)` | Hiện kết quả, đọc lời tặng |
| `leave(event, plan)` | Khách ra |
| `close(event)` | Dọn sân khấu cho lượt sau. **Bắt buộc**; `event` là `null` khi lượt trước bị lỗi giữa chừng |

`event` có `user`, `avatar`, `comment`, `item`, `tier`, `coins`, `blessing`, `meaning`. Với lời với cả phòng, `event.item` có thể trống, nên hãy kiểm tra trước khi dùng.

Hàm tùy chọn: `renderQueue(names)`, `restore(recentItems)` khi tải lại trang, `idleTurn()` khi vắng khách, `bigGift(key, user)` cho quà từ 100 xu, `onLike(event)`, `onLikeFull()`, `onSocial(event)`; `queueSpots` là số người chờ hiện ra (mặc định 6).

Export tùy chọn: `lines` (lời trên thẻ và khung thoại), `plans` và `planMode` (nhịp từng lượt, xem `khung/web/js/turn-queue.js`), `music` (đường dẫn nhạc nền), `petals` (`true` để có cánh hoa bay suốt buổi, `false` để không bao giờ có, kể cả lượt có quà lớn). Ví dụ nhỏ nhất ở `template/du-an/chu-de/web/san-khau.js`; `output/ong-do/chu-de/web/san-khau.js` có đủ các phần, nếu live đó còn.

## Lưu ý

- Phần giữa màn hình là của chủ đề. Khung chiếm hai góc trên, phần lời thoại và hướng dẫn ở dưới, và chỗ hiện thẻ báo phía trên.
- Đặt tên class và id riêng cho chủ đề để không trùng với khung.
- Chỉ dùng nhạc và hình có quyền phát trên live.
- Chỉ gọi file trong chính dự án này, để chép đi đâu cũng chạy. Thứ gì live nào cũng cần thì đưa vào `template/du-an/khung/lib/` rồi chạy `cap-nhat-khung.mjs`.
