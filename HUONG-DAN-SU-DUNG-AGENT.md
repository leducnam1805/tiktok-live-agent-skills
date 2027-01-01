# Hướng dẫn sử dụng agent

Bạn chỉ cần nhớ một lệnh cho mỗi việc. Lệnh đó tự gọi các agent cần thiết theo đúng thứ tự.

## Bắt đầu

1. Mở Claude Code ở đúng thư mục này, nơi có `input`, `template` và `output`. Mở ở thư mục khác thì Claude không thấy các lệnh bên dưới.
2. Gõ lệnh vào khung chat, hoặc nói bằng lời thường, ví dụ "làm cho tôi live xin quẻ đầu năm".
3. Claude hỏi quyền ghi file hay chạy lệnh thì đọc rồi bấm đồng ý.

## Muốn làm gì thì gõ gì

| Bạn muốn | Gõ |
| :--- | :--- |
| Làm live mới, Claude hỏi ý bạn | `/dieu-phoi-live xin quẻ đầu năm` |
| Làm live mới, Claude tự chọn hết | `/dieu-phoi-live tự động xin quẻ đầu năm` |
| Làm tiếp live còn dở | `/dieu-phoi-live chạy tiếp` |
| Chỉ chuẩn bị ý tưởng, chưa dựng live | `/tao-input xin quẻ đầu năm` |
| Sửa live đang có | `/sua-chu-de ong-do gõ "<chép câu của người xem vào đây>" mà không hiểu` |
| Chuẩn bị phát | `/chuan-bi-len-song ong-do` |
| Đang phát thì gặp trục trặc | `/xu-ly-su-co-live không đọc bình luận` |
| Phát xong, muốn biết sót gì | `/phan-tich-buoi-live ong-do` |

`ong-do` và `bien-so` là **mã live**, cũng là tên thư mục trong `output`. Live mới sẽ có mã riêng, viết thường, không dấu, ví dụ `xin-que`.

## Làm một live mới

### Nên chọn chế độ nào

| | Hỏi ý bạn | Tự động |
| :--- | :--- | :--- |
| Cách gọi | Không cần ghi gì thêm | Thêm chữ `tự động` |
| Bạn phải làm | Trả lời câu hỏi có sẵn lựa chọn, duyệt kịch bản | Đọc báo cáo sau khi xong |
| Hợp khi | Live bạn định phát thật | Muốn xem thử một ý tưởng |

Ở chế độ hỏi, mệt thì nói "đủ rồi": Claude chốt các câu còn lại theo đề xuất. Giữa chừng nói "tự làm tiếp đi" hoặc "hỏi tôi đi" để đổi chế độ.

Cả hai chế độ đều không tự phát live và không tự kết nối kênh TikTok.

### Claude làm những bước nào

| Bước | Ai làm | Kết quả nằm ở đâu |
| :--- | :--- | :--- |
| 1. Tìm hiểu chủ đề, soát lại nguồn | Skill `research-chu-de`, `review-research` | `input/y-tuong/<mã-live>/RESEARCH.md` |
| 2. Hỏi đáp | Skill `qa-chu-de` | `HOI-DAP.md`, cùng thư mục |
| 3. Soát hỏi đáp | Agent `review-qa-live` | Đạt, hoặc quay lại bước 2 |
| 4. Viết bản yêu cầu | Agent `viet-spec-live` | `INPUT-SPEC.md`, cùng thư mục |
| 5. Viết kịch bản | Agent `viet-kich-ban-live` | `input/kich-ban/` |
| 6. Rà quy định TikTok và luật | Agent `ra-chinh-sach-tiktok` | Các rủi ro cần sửa |
| 7. **Duyệt kịch bản** | **Bạn**, hoặc Claude nếu chạy tự động | |
| 8. Dựng live | Skill `tao-live-chu-de`, agent `viet-noi-dung-live` và `lam-man-hinh-live` | `output/<mã-live>/` |
| 9. Kiểm tra, sửa lỗi | Agent `kiem-tra-live` | Lỗi được sửa rồi kiểm tra lại, tối đa ba vòng |
| 10. Báo cáo | Skill `dieu-phoi-live` | `output/<mã-live>/docs/BAO-CAO.md` |

Tiến độ được ghi trong `TRANG-THAI.md`, nên tắt máy giữa chừng vẫn gõ `/dieu-phoi-live chạy tiếp` được.

### Khi Claude báo xong

1. Mở `BAO-CAO.md`, đọc phần **Còn lỗi gì** và phần **Claude đã chọn thay bạn**.
2. Chạy thử theo [README.md](README.md), gửi vài bình luận và một món quà ở trang quản trị.
3. Chỗ nào chưa vừa ý thì dùng `/sua-chu-de`.

## Để Claude không quên và ít làm sai

Claude chỉ nhớ được một lượng chữ trong mỗi cuộc trò chuyện. Đầy thì nó tự rút gọn phần cũ, có thể mất chi tiết. Bộ skill đã ghi mọi thứ cần nhớ ra file, còn bạn nên:

- **Mỗi live một cuộc trò chuyện.** Xong một live hoặc đổi việc thì mở cuộc mới.
- **Duyệt kịch bản xong thì mở cuộc mới,** gõ `/dieu-phoi-live <mã-live>`. Claude đọc file trạng thái rồi dựng tiếp, không hỏi lại.
- **Chọn chế độ hỏi cho live định phát thật.** Bạn duyệt giữa đường thì sai được bắt sớm.
- **Mỗi lần nhờ sửa một việc,** kèm nguyên văn bình luận hoặc ảnh.
- **Thấy Claude nhớ nhầm** thì gõ: "chạy kiem-chung rồi đọc lại TRANG-THAI". Vẫn sai thì mở cuộc mới và gõ `/dieu-phoi-live chạy tiếp`.
- **Muốn xem đầy tới đâu** thì gõ `/context`.

Các cách này giảm sai chứ không hết sai. Trước khi phát vẫn phải đọc báo cáo và tự chạy thử.

## Hai chốt chặn tự động

Khi bạn mở Claude Code ở thư mục này, máy tự làm hai việc, Claude không bỏ qua được bằng cách quên:

- **Chặn sửa nhầm:** Claude không ghi được vào `Ong-Do-Xin-Chu` và phần `khung` của từng live. Muốn sửa `Ong-Do-Xin-Chu` thì mở Claude Code ở chính thư mục đó.
- **Kiểm tra trước khi báo xong:** live nào vừa sửa thì máy chạy phép thử. Có lỗi thì Claude phải sửa hoặc nói rõ còn lỗi gì. Câu trả lời có thể chậm thêm khoảng nửa phút.

Đang mở OBS hoặc TikTok LIVE Studio thì máy không chạy phép thử, để giọng đọc không bị chậm. Khi đó Claude sẽ nói là chưa thử.

## Sửa một live

Nói càng cụ thể càng tốt: chép **nguyên văn** bình luận của người xem, hoặc gửi ảnh chụp màn hình.

| Muốn sửa | Ví dụ |
| :--- | :--- |
| Live không hiểu bình luận | `/sua-chu-de bien-so gõ "6868 màu đỏ" mà không trả lời` |
| Lời đọc | `/sua-chu-de ong-do lời tặng chữ An nghe khô quá, viết thêm vài câu` |
| Hình | `/sua-chu-de ong-do chữ trên giấy bị che mất phần dưới` |
| Nhạc | `/sua-chu-de bien-so đổi nhạc nền chậm hơn` |

Giọng, nhịp đọc và âm lượng thì chỉnh thẳng ở trang quản trị, không cần gọi Claude.

Live đang chạy không tự đổi theo. Sửa xong thì tắt server, chạy lại `bun start`, rồi trong OBS bấm chuột phải vào nguồn **Browser**, chọn **Refresh**.

## Phát live

- **Trước giờ phát:** `/chuan-bi-len-song <mã-live>` dẫn bạn từng phần: server, tạo sẵn giọng, OBS, âm thanh, chạy thử. Lần đầu nên làm sớm khoảng 20 phút để máy tạo giọng. Nút **Phát LIVE** do bạn tự bấm.
- **Khi đang phát:** phải có người đọc bình luận, vì live không nhận ra hết lời tự hại. Thấy khung "Có người cần được hỏi han ngay" thì trả lời người đó bằng lời của mình, đừng để nhân vật diễn. Họ đang gặp nguy hiểm thì khuyên gọi 115 hoặc người thân.
- **Sau khi phát:** `/phan-tich-buoi-live <mã-live>` tìm những câu bị sót và nguyên nhân, kèm giờ chờ và tỉ lệ giọng đọc kịp của từng buổi.

Claude làm live mới theo những gì học được từ live ông đồ, ghi ở [template/BAI-HOC-LIVE.md](template/BAI-HOC-LIVE.md). File đó cũng ghi những tính năng ông đồ có mà live mới chưa có.

Không đưa khóa luồng (stream key) hay mật khẩu cho Claude. Ảnh chụp màn hình có khóa luồng thì che lại trước khi gửi.

## Gọi thẳng một agent

Thường bạn không cần làm việc này. Khi muốn làm riêng một việc thì nói như sau:

| Agent | Làm gì | Có sửa file không | Nói ví dụ |
| :--- | :--- | :--- | :--- |
| `kiem-tra-live` | Tìm lỗi trong live | Không | "Dùng agent kiem-tra-live xem live ong-do" |
| `ra-chinh-sach-tiktok` | Rà rủi ro bị khóa kênh | Không | "Dùng agent ra-chinh-sach-tiktok rà kịch bản bien-so" |
| `phan-tich-binh-luan` | Đọc bình luận một buổi, tìm câu bị sót | Không | "Dùng agent phan-tich-binh-luan xem buổi mới nhất của ong-do" |
| `review-qa-live` | Soát bảng hỏi đáp | Không | "Dùng agent review-qa-live soát hỏi đáp xin-que" |
| `viet-spec-live` | Viết bản yêu cầu | Có, trong `input/y-tuong/` | "Dùng agent viet-spec-live viết lại spec xin-que" |
| `viet-kich-ban-live` | Viết kịch bản | Có, trong `input/kich-ban/` | "Dùng agent viet-kich-ban-live viết kịch bản xin-que" |
| `viet-noi-dung-live` | Viết lời tặng, lời mời, cảm ơn | Có, phần nội dung của live | "Dùng agent viet-noi-dung-live viết thêm 20 lời cảm ơn cho ong-do" |
| `lam-man-hinh-live` | Vẽ hình, chuyển động | Có, phần hình của live | "Dùng agent lam-man-hinh-live làm giấy đỏ đẹp hơn cho ong-do" |

Sau khi agent sửa file, nhờ thêm "chạy lại phép thử giúp tôi".

## Tự kiểm tra, không cần tin lời Claude

Mở PowerShell ở thư mục này:

```powershell
bun template\cong-cu\kiem-chung.mjs ong-do
```

Lệnh trên xem nguồn, hỏi đáp, bản yêu cầu và kịch bản có khớp nhau không, và bước nào ghi xong mà không có kết quả. Kết quả tốt là `Không thấy chỗ nào lệch.`

```powershell
bun template\cong-cu\kiem-chung.mjs ong-do --chay
```

Lệnh này chạy toàn bộ phép thử của live. Kết quả tốt là có `0 hỏng`. Đừng chạy lúc đang phát, máy sẽ chậm và giọng đọc không kịp.

Phép thử đạt không có nghĩa là hết lỗi. Giọng, nhạc và phòng TikTok thật thì bạn phải tự nghe, tự thử.

## Khi gặp trục trặc

| Thấy gì | Làm gì |
| :--- | :--- |
| Gõ `/dieu-phoi-live` mà không có lệnh | Kiểm tra đã mở Claude Code đúng thư mục chưa, rồi mở lại |
| Thư mục `.claude` bị mất hoặc hỏng | Chạy `robocopy template\cai-vao-claude .claude /E` ở thư mục này, rồi mở lại Claude Code. Lệnh ghi đè các file cùng tên |
| Claude dừng giữa chừng | Gõ `/dieu-phoi-live chạy tiếp` |
| Claude nói xong mà không có kết quả lệnh kèm theo | Bảo "chạy kiem-chung rồi cho tôi xem kết quả" |
| Live đang phát bị lỗi | `/xu-ly-su-co-live` kèm điều bạn thấy |

`Ong-Do-Xin-Chu` là bản ông đồ riêng. Các lệnh ở đây sửa `output/ong-do`, không sửa bản đó.
