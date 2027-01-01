---
name: tao-live-chu-de
description: Dựng một live TikTok thành dự án chạy được trong output/, từ input spec và kịch bản đã duyệt. Là bước dựng của dieu-phoi-live; cũng dùng khi sửa lớn một live đang có. Mới chỉ có tên chủ đề thì dùng dieu-phoi-live.
argument-hint: "[sửa lỗi] <mã-live>"
context: fork
agent: general-purpose
background: false
---

# Tạo live chủ đề mới

Kết quả là một dự án đầy đủ trong `output/<mã-live>/`: có khung, thư viện cần cài, nội dung, hình, kịch bản và dữ liệu riêng. Người dùng chạy ngay ở đó hoặc chép cả thư mục ra ngoài đều được. Khung đã lo kết nối TikTok, hàng chờ, giọng đọc, quà, khóa nick và lưu lịch sử. Chủ đề người dùng muốn làm: $ARGUMENTS

Skill này chạy riêng, **không thấy cuộc trò chuyện và không hỏi người dùng được**. Mọi điều cần biết nằm trong file: spec, kịch bản, và mục **Nhớ khi làm tiếp** của `TRANG-THAI.md`. Gặp điều chỉ người dùng quyết được thì làm hết phần không phụ thuộc vào nó, rồi trả về câu hỏi kèm đề xuất. Viết tiếng Việt, câu ngắn, ít thuật ngữ.

**Tham số có chữ "sửa lỗi":** live đã có, đừng dựng lại. Đọc `LOI-VONG-<số>.md` mới nhất trong `input/y-tuong/<mã-live>/`, viết phép thử cho từng lỗi, sửa, đánh dấu lỗi đã sửa trong file đó, rồi làm Bước 3 và Bước 4.

## Ba thư mục ngoài cùng

| Thư mục | Chứa gì |
| :--- | :--- |
| `input/` | Thứ đưa vào: `y-tuong/` (research, hỏi đáp, input spec), `kich-ban/` và `danh-sach/` (Excel, CSV, tài liệu của người dùng) |
| `template/` | Khuôn: `du-an/` là dự án mẫu đầy đủ, `cong-cu/` để tạo live và cập nhật khung |
| `output/` | Thứ làm ra: mỗi live một dự án đầy đủ |

File mới phải nằm trong một trong ba thư mục này, không đặt thêm gì ở ngoài cùng. Live không được gọi file ở ngoài thư mục của nó, để chép đi vẫn chạy.

## Giới hạn

- Chỉ làm trong thư mục dự án này. Không sửa gì ở `Ong-Do-Xin-Chu`: đó là bản đang live thật.
- Không sửa live khác. Live mới cần một chỗ nối mà khung chưa có thì sửa ở `template/du-an/khung/`: thêm mục tùy chọn nhỏ, giữ nguyên mặc định, chạy `bun test` trong `template/du-an/`, rồi `bun template/cong-cu/cap-nhat-khung.mjs <mã-live>`. Không sửa thẳng `khung/` trong `output/`. Cả một tính năng mới, như chào người vào phòng hay trò đố, thì không tự thêm vào khung: trả về để chủ kênh quyết.
- Không kết nối kênh TikTok thật, không đẩy code lên GitHub, trừ khi người dùng nhờ.

## Bước 1: Đủ đầu vào chưa

Cần có `input/y-tuong/<mã-live>/INPUT-SPEC.md` và một kịch bản đã duyệt trong `input/kich-ban/`. Bước 7 của `TRANG-THAI.md` cho biết ai đã duyệt; người dùng tự đưa kịch bản và bảo làm thì cũng là đã duyệt.

**Thiếu một trong hai thì không dựng.** Dừng, trả về còn thiếu file nào và câu "cần chạy skill `dieu-phoi-live`". Người dùng đã có kịch bản duyệt rồi mà chưa có spec thì dùng thẳng kịch bản.

Dựng theo từng phần nhỏ: viết một phần, chạy phép thử của phần đó, ghi vào mục **Nhớ khi làm tiếp** của `TRANG-THAI.md` rồi mới sang phần sau. Đừng viết hết rồi mới thử. Kho nội dung và sân khấu thường dài, nên giao agent viết và chỉ xem lại bằng Grep, lệnh thử bình luận và ảnh chụp.

## Bước 2: Dựng chủ đề

1. Tạo dự án từ khuôn, kèm kịch bản đã duyệt. Mã live viết thường, không dấu, gạch ngang:

   ```bash
   bun template/cong-cu/tao-du-an.mjs <mã-live> "<Tên live>" input/kich-ban/KICH-BAN-<MÃ-LIVE>.md
   ```

2. Đọc `output/<mã-live>/khung/HUONG-DAN-THEM-CHU-DE.md`: bảng đầy đủ các mục phải khai báo. Đọc `template/BAI-HOC-LIVE.md`: phần lõi phải có, cách làm nhanh khi đông, và những gì khung chưa có. Chọn mẫu gần nhất để học cách viết, không chép nội dung. Mẫu trong `output/` có thể đã bị xóa hoặc chính là live đang làm; khi đó dùng `template/du-an/chu-de`:
   - `template/du-an/chu-de`: nhỏ nhất, kho nội dung cố định.
   - `output/bien-so/chu-de`: người xem đưa con số hoặc lựa chọn, kết quả ghép tại chỗ.
   - `output/ong-do/chu-de`: kho nội dung lớn, nhận tên riêng, nhiều nhóm người xem.
3. Thay nội dung trong `output/<mã-live>/chu-de/` theo thứ tự:
   - `lib/`: hiểu bình luận và soạn lời, là hàm thuần để thử được.
   - `tests/`: viết cùng lúc với `lib/`. Bản chép từ khuôn thử nội dung mẫu, nên thay hết.
   - `chu-de.cjs`: khai báo cho khung.
   - `web/`: hình, chuyển động, tiếng, và `favicon.svg`.
   - `README.md` ở thư mục của live, không phải trong `chu-de/`: live hiểu bình luận thế nào, muốn sửa gì thì vào file nào.
4. Chia việc khi chủ đề lớn. Không có công cụ gọi agent thì tự làm lần lượt theo đúng yêu cầu trong `.claude/agents/`. Bạn tự viết `chu-de.cjs` và phần hiểu bình luận trước, để dạng dữ liệu cố định. Sau đó hai agent này làm song song được vì mỗi bên một thư mục:
   - `viet-noi-dung-live`: kho nội dung và lời đọc trong `lib/`;
   - `lam-man-hinh-live`: toàn bộ `web/`.

### Những chỗ đã từng vấp

- **Người xem gõ rất ngắn.** Nhiều người chỉ gõ tên hoặc con số, không kèm "xin ...". Nhận cả cách gõ trơn, có dấu và không dấu, nhưng đừng nhận nhầm câu trò chuyện.
- **Xin gì cho đúng nấy.** Người xem nói đích danh thì phải được đúng thứ đó, không đổi sang thứ "hợp hơn".
- **`clean` đã bị rút gọn:** "9999" thành "99", và mất ký hiệu lạ. Cần số hoặc ký hiệu thì đọc từ `raw`.
- **Dãy trên 5 số bị coi là số điện thoại.** Chủ đề cần dãy dài hơn thì đặt `maxDigits`.
- **Lời xin có phần chọn ngẫu nhiên thì cần `key`,** nếu không thì gõ lại cùng một câu sẽ bị coi là đổi ý.
- **Câu đọc tối đa 160 ký tự,** tính cả tên người xem dài 26 ký tự, và càng ngắn càng kịp: máy cần khoảng 2 giây để tạo 1 giây tiếng. Số nên đổi ra chữ để giọng đọc đúng.
- **Câu cho cả phòng phải cố định.** `announce`, `lines.likeThanks`, `lines.greetingReply` không chèn tên, số tim hay giờ, để tạo giọng sẵn được. Mặc định của khung có đọc số tim, nên luôn khai báo `likeThanks` riêng. Ở live ông đồ, 83% các câu này bị im vì tạo giọng không kịp.
- **Đông thì phải nhanh.** Khung chỉ tăng nhịp khi hơn 5 người chờ. Thêm `planMode` để nhanh từ 2 người, đoạn mã trong `template/BAI-HOC-LIVE.md`.
- **Xin mà chưa nói gì** ("em", "xin ạ"): khai báo `isRaisingHand` để hỏi lại, hoặc cho ngay một thứ hợp số đông.
- **Kể nỗi lo mà không xin** (sắp thi, mất việc): nhận là lời xin và chọn lời động viên đúng chuyện. Lời tự hại thì để khung báo người trực.
- **Từ nhiều nghĩa:** liệt kê nghĩa khác của từ khóa chính ("biển" số và đi "biển") rồi viết phép thử cho từng nghĩa.
- **Thông tin riêng:** người xem gõ biển số xe, số điện thoại, địa chỉ thì `showComment` trả về chuỗi rỗng, để không hiện và không đọc.
- **Đặt tên class và id riêng.** Trùng với `khung/web` là vỡ hình. Màu và phông đổi bằng biến `:root` trong `san-khau.css`.
- **Tên người xem là chữ của người lạ:** đưa vào trang bằng `textContent` hoặc `el(...)`, không ghép vào `innerHTML`.

### Không bịa nội dung

Lúc live chạy, máy chỉ chọn từ kho viết sẵn trong `chu-de/`, không có AI tự nghĩ câu trả lời. Vì vậy sai sót lọt vào lúc viết kho. Điều có thật phải lấy từ ý `Đã xác minh` trong `RESEARCH.md`; thiếu thì bỏ hoặc viết thành lời chúc bình thường. Không thêm vào live phần gọi AI để tự trả lời người xem, trừ khi người dùng yêu cầu.

### Giữ an toàn cho kênh

- Không quay số, không giải thưởng, không cho số đánh đề. Quà chỉ làm kết quả đẹp hơn và được làm trước, không hứa may mắn hay tiền bạc.
- Không giả giấy tờ, cơ quan nhà nước, thương hiệu hay người có thật.
- Chỉ dùng hình và nhạc tự làm hoặc có quyền phát.

## Bước 3: Kiểm tra

Chạy trong `output/<mã-live>/`:

1. `bun install`, rồi `bun test`. Khi mọi thứ đã xong, về thư mục gốc chạy `bun template/cong-cu/kiem-chung.mjs <mã-live> --chay` để lưu kết quả thật.
2. Thử nhanh bình luận mà không cần mở live: `bun khung/cong-cu/thu-binh-luan.mjs "<bình luận>"`. Công cụ in live hiểu gì, cho gì, đọc câu nào.
3. Chụp màn hình lúc diễn, rồi mở từng ảnh ra xem:

   ```bash
   bun install --no-save playwright-core@1.56.1
   node khung/cong-cu/chup-live.mjs "<bình luận 1>" "<bình luận 2>" --qua 100
   ```

   Máy không có `node` thì thay bằng `bun`. Ảnh nằm trong `data/anh-thu/`. Tìm chữ bị cắt, hình đè lên nhau, khung trống, lỗi trong console.
   Gửi ba, bốn bình luận cùng lúc để thấy nhịp nhanh: kết quả vẫn hiện đủ, không bị cắt giữa chừng.
4. Trong thư mục của live, chạy `bun ../../.claude/skills/chuan-bi-len-song/tao-san-giong.mjs --liet-ke`. Lệnh báo loại câu nào không tạo sẵn được thì viết lại câu đó.
5. Đối chiếu từng dòng ở mục **Thế nào là xong** của `INPUT-SPEC.md`, và sáu điều ở mục **Làm phần lõi trước** của `template/BAI-HOC-LIVE.md`.
6. Không tự gọi `kiem-tra-live`: người gọi skill này sẽ giao, để người soát không phải là người vừa viết.

## Bước 4: Bàn giao

Trả về tối đa 40 dòng, không chép code hay cả kết quả lệnh:

- Dòng đầu: `ĐÃ DỰNG`, `ĐÃ SỬA`, hoặc `CÒN DỞ` kèm lý do.
- Lỗi đã sửa, lỗi chưa sửa, câu cần chủ kênh quyết.
- Thư mục của live và lệnh chạy: `cd output\<mã-live>`, `bun install`, `bun start`. Muốn đem đi thì chép cả thư mục. Trang live http://localhost:3100, trang quản trị http://localhost:3100/admin. Giọng đọc không chạy thì chỉ mục **Giọng đọc** trong `khung/README.md`.
- Đã kiểm tra gì, và **chưa kiểm tra gì**. Phòng TikTok thật thì luôn ghi là chưa thử, trừ khi đã thử.
- Việc tiếp: giao agent `kiem-tra-live`, rồi `chuan-bi-len-song` khi muốn phát.
- Nhờ họ nghe thử giọng và nhạc, vì bạn không nghe được.
