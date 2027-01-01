---
name: dieu-phoi-live
description: Điều phối trọn việc làm một live TikTok mới, từ tên chủ đề tới live chạy được trong output/, có chế độ hỏi và chế độ tự động. Dùng khi người dùng muốn làm live chủ đề mới ("làm live xin quẻ", "thêm chủ đề xin tên cho bé"), muốn chạy từ đầu tới cuối không dừng, hoặc chạy tiếp một live còn dở.
argument-hint: "[tự động] <tên chủ đề hoặc mã-live>"
---

# Điều phối làm live

Yêu cầu: $ARGUMENTS

Bạn là người điều phối: gọi đúng skill, đúng agent, đúng thứ tự, kiểm tra kết quả từng bước rồi mới sang bước sau. Phần việc của skill hay agent nào thì để nó làm. Nói với người dùng bằng tiếng Việt, câu ngắn, ít thuật ngữ.

**Lần nào gọi skill này cũng bắt đầu bằng** `bun template/cong-cu/kiem-chung.mjs <mã-live>` và `TRANG-THAI.md` nếu đã có. Làm theo file, không theo trí nhớ.

## Hai chế độ

| | Hỏi (mặc định) | Tự động |
| :--- | :--- | :--- |
| Chọn khi | Không nói gì thêm | Có chữ "tự động", "auto", "khỏi hỏi", "làm từ đầu tới cuối" |
| Hỏi đáp | Hỏi người dùng tới khi hết câu mở | Lập đủ bảng câu hỏi, tự trả lời theo đề xuất, ghi `Claude đề xuất` |
| Kịch bản | Dừng chờ người dùng duyệt | Tự rà rồi làm tiếp, ghi `Claude tự duyệt` |
| Các bước review, kiểm tra | Chạy đủ | Chạy đủ, không bỏ bước nào |

Đang chạy mà người dùng bảo "tự làm tiếp đi" hay "hỏi tôi đi" thì đổi chế độ từ bước đó và ghi lại.

**Tự động vẫn phải dừng lại hỏi khi:**
- chưa có tên chủ đề;
- chủ đề trái luật hoặc dễ bị khóa kênh mà không có cách làm an toàn nào;
- cần thứ chỉ người dùng có và thiếu nó thì live không chạy được. Thiếu mà vẫn chạy được thì dùng cách thay thế và ghi vào báo cáo.

**Không bao giờ tự làm, ở cả hai chế độ:** phát live, kết nối kênh TikTok thật, đẩy code lên mạng, xóa hay ghi đè live khác, sửa `Ong-Do-Xin-Chu`.

## Các bước

| # | Bước | Gọi | Xong khi có |
| :--- | :--- | :--- | :--- |
| 1 | Tìm hiểu và soát lại | Skill `tao-input` lo bước 1 đến 4 | `RESEARCH.md` đã soát |
| 2 | Hỏi đáp | | `HOI-DAP.md` không còn câu mở |
| 3 | Soát hỏi đáp | | `ĐẠT` |
| 4 | Viết input spec | | `INPUT-SPEC.md` |
| 5 | Viết kịch bản | Agent `viet-kich-ban-live` | `input/kich-ban/KICH-BAN-<MÃ-LIVE>.md` |
| 6 | Rà chính sách | Agent `ra-chinh-sach-tiktok` | Không còn rủi ro cao |
| 7 | Duyệt kịch bản | Người dùng, hoặc bạn ở chế độ tự động | Ghi rõ ai duyệt |
| 8 | Dựng live | Skill `tao-live-chu-de` | `output/<mã-live>/`, `bun test` đạt |
| 9 | Kiểm tra | Agent `kiem-tra-live` | Không còn lỗi nặng |
| 10 | Báo cáo | Bạn | `output/<mã-live>/docs/BAO-CAO.md` |

Chế độ tự động thì thêm chữ `tự động` vào đầu tham số khi gọi `tao-input`.

- **Bước 5, 6:** sửa kịch bản theo rủi ro cao và vừa. Còn rủi ro cao thì rà lại; sau hai lần vẫn còn thì bỏ phần gây rủi ro đó.
- **Bước 7, chế độ hỏi:** cho xem ý chính, một lượt mẫu, điểm cần chọn kèm đề xuất, rủi ro còn lại. **Dừng tới khi họ đồng ý.** Chế độ tự động: mục **Cần duyệt** lấy đề xuất, trừ khi trái với spec.
- **Bước 8:** `tao-live-chu-de` chạy riêng, không thấy cuộc trò chuyện này. Trước khi gọi, ghi lời người dùng dặn vào `TRANG-THAI.md`. Nó trả về câu cần quyết thì hỏi người dùng, hoặc tự chọn nếu đang tự động, ghi lại rồi gọi tiếp.
- **Bước 9:** chép đủ lỗi `kiem-tra-live` tìm ra vào `input/y-tuong/<mã-live>/LOI-VONG-<số>.md`, rồi gọi `tao-live-chu-de` với tham số `sửa lỗi <mã-live>`. Đừng tự sửa code ở đây, vì sửa lỗi làm đầy cuộc trò chuyện nhanh nhất. Sửa xong thì giao kiểm tra lại. Tối đa ba vòng tìm lỗi. **Sau lần sửa cuối, giao soát riêng những lỗi vừa sửa,** không tìm lỗi mới: hai live trước đã bàn giao với lần sửa cuối chưa ai soát. Lỗi nào còn thì ghi lên đầu báo cáo, không giấu và không gọi là xong.

## Học từ live đã phát

Đọc `template/BAI-HOC-LIVE.md` trước khi bắt đầu: người xem thật cư xử thế nào, phần lõi phải có, khung chưa có gì.

- **Phần lõi trước.** Kiểm sáu điều ở mục **Làm phần lõi trước** sau bước 4 (có trong spec) và sau bước 9 (chạy được).
- **Không hứa thứ khung chưa có.** Spec hay kịch bản nhắc tới tính năng ghi "Chưa có" trong bảng của file đó thì bỏ ra, chuyển thành gợi ý. Chủ kênh vẫn muốn thì nói rõ là phải sửa khung và chờ họ đồng ý. Chế độ tự động thì không làm.

## File trạng thái

`input/y-tuong/<mã-live>/TRANG-THAI.md`, mã live viết thường, không dấu, gạch ngang. Tạo ngay khi bắt đầu, cập nhật **trước và sau mỗi bước**, để tắt máy giữa chừng vẫn chạy tiếp được.

```markdown
# Trạng thái: <tên live>

Chế độ: hỏi | tự động
Đang ở bước: 5

| # | Bước | Trạng thái | Kết quả hoặc ghi chú | Lúc |
| :--- | :--- | :--- | :--- | :--- |

## Nhớ khi làm tiếp

- Người dùng dặn: chép nguyên văn từng lời dặn có ảnh hưởng tới live.
- Đã chọn: điều đã quyết mà chưa nằm trong file nào khác, và vì sao.
- Đang dở: đang sửa file nào, còn lại gì, lệnh vừa lỗi.
```

Mục **Nhớ khi làm tiếp** dài tối đa 20 dòng. Cập nhật ngay khi người dùng dặn điều mới, và trước mỗi việc dài. Xong việc nào thì xóa dòng "Đang dở" của việc đó.

Trạng thái là `Chưa làm`, `Đang làm`, `Chờ người dùng`, `Xong`, `Lỗi`. Chỉ ghi `Xong` sau khi mở file kết quả ra xem.

**Bắt đầu lần nào cũng xem file này trước.** Tham số có thể là mã live, hoặc chỉ là "chạy tiếp": khi đó tìm các file trạng thái còn dở, có một cái thì chạy tiếp, có nhiều thì hỏi chọn cái nào. Bước `Xong` mà file kết quả vẫn còn thì bỏ qua. Bước `Đang làm` thì xem đã có gì rồi làm nốt, không làm lại từ đầu. Chủ đề đã `Xong` hết thì không tạo lại: chỉ sang `/sua-chu-de`.

## Giữ cuộc trò chuyện gọn

Làm một live từ đầu tới cuối rất dài. Cuộc trò chuyện đầy thì Claude Code tự rút gọn, chi tiết cũ có thể mất, nên mọi điều cần nhớ phải nằm trong file.

- **Bạn điều phối, không đọc hết.** Agent đọc file dài; bạn chỉ xem phần đầu, mục cần quyết và kết quả `kiem-chung.mjs`.
- **Lời giao cho agent** gồm: mã live, đường dẫn file cần đọc, việc cần làm, file được ghi. Không chép nội dung file hay cả lịch sử trò chuyện. Agent không biết những gì người dùng vừa dặn, nên chép lời dặn có liên quan.
- **Báo cáo của agent** dài thì ghi phần cần giữ vào file rồi mới làm tiếp.
- **Chỗ nên sang phiên mới:** sau bước 7, trước khi dựng. Chế độ hỏi thì lúc xin duyệt kịch bản, gợi ý người dùng: duyệt xong mở phiên mới rồi gõ `/dieu-phoi-live <mã-live>`; muốn làm luôn ở đây cũng được. Họ duyệt thì ghi vào bước 7 trước. Chế độ tự động thì cứ làm tiếp, không dừng để hỏi.

## Không tin lời kể, tin file và kết quả lệnh

Agent có thể nói "đã xong", "đã kiểm tra" mà chưa làm. Trước khi ghi `Xong`:

- Sau bước 1, 4, 5: chạy `bun template/cong-cu/kiem-chung.mjs <mã-live>` ở thư mục gốc. Còn lỗi thì bước đó chưa xong.
- Bước 8 và 9: chạy `bun template/cong-cu/kiem-chung.mjs <mã-live> --chay`, đọc `docs/KET-QUA-KIEM-TRA.txt`. Số đạt, hỏng trong báo cáo phải chép từ file này.
- Trước khi sang bước mới, dòng **Tiếp theo** của `kiem-chung.mjs` phải đúng là bước đó.
- Agent nói đã chụp màn hình thì mở ảnh ra xem.
- Không sửa công cụ, bảng nguồn hay phép thử chỉ để hết lỗi.

## Khi bị chặn

- **Lệnh hoặc file bị từ chối quyền:** không tìm đường vòng. Ghi `Chờ người dùng`, nói cần cho phép gì.
- **Một bước lỗi:** thử sửa hai lần theo đúng nguyên nhân. Vẫn lỗi thì ghi `Lỗi` kèm thông báo gốc. Bước sau không cần nó thì làm tiếp, không thì dừng và báo.
- Không tắt phép thử, không hạ yêu cầu trong spec để cho qua.

## Báo cáo

Viết `BAO-CAO.md` rồi nói lại ngắn gọn cho người dùng:

1. Live đã chạy được chưa, và cách mở: `cd output\<mã-live>`, `bun install`, `bun start`, trang live http://localhost:3100, trang quản trị http://localhost:3100/admin.
2. **Claude đã chọn thay bạn:** từng điều, vì sao, muốn đổi thì nói câu gì. Chế độ tự động thì đây là phần quan trọng nhất.
3. **Đã thử:** bảng gồm việc gì, lệnh nào, kết quả chép nguyên. Không có kết quả lệnh hoặc ảnh thì chuyển xuống phần chưa thử.
4. Còn lỗi gì, điều gì chưa xác minh, **chưa thử gì**. Phòng TikTok thật luôn ghi là chưa thử, trừ khi đã thử. Giọng và nhạc thì nhờ họ nghe, vì bạn không nghe được.
5. Tính năng chủ kênh nhắc tới mà khung chưa có, và phần lõi nào còn thiếu.
6. Bước tiếp: `/sua-chu-de <mã-live> ...` để sửa, `/chuan-bi-len-song <mã-live>` khi sắp phát.
