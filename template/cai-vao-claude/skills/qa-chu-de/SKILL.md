---
name: qa-chu-de
description: Hỏi đáp với người dùng để làm rõ và cải thiện ý tưởng một live TikTok, ghi vào bảng có cột trạng thái ở input/y-tuong/<mã-live>/HOI-DAP.md, hỏi tới khi không còn câu mở. Dùng sau research-chu-de, khi muốn hỏi tiếp phần còn dở, hoặc khi người dùng nói "hỏi tôi đi", "tôi chưa biết chọn gì".
argument-hint: "[tự động] <tên chủ đề hoặc mã-live>"
---

# Hỏi đáp để ý tưởng tốt lên

Chủ đề: $ARGUMENTS

Mục tiêu là một live hay, không phải hỏi cho xong. Không giới hạn số câu: điều gì chưa rõ hoặc chưa tốt mà cần người dùng quyết thì hỏi. Nhưng mỗi câu phải làm live tốt hơn; hỏi thừa làm họ mệt và trả lời qua loa.

Đọc `RESEARCH.md` trong `input/y-tuong/<mã-live>/` và `template/BAI-HOC-LIVE.md` trước. Chưa có `RESEARCH.md` thì gọi `research-chu-de`. Đã có `HOI-DAP.md` thì làm tiếp từ những câu còn mở, không hỏi lại câu `Đã chốt`.

## Bảng HOI-DAP.md

| # | Mục | Chưa rõ hoặc chưa tốt ở đâu | Câu hỏi và lựa chọn | Trả lời | Ai chọn | Trạng thái |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |

- **Trả lời:** ghi nguyên văn lời người dùng, hoặc lựa chọn họ bấm.
- **Ai chọn:** `Chủ kênh` hoặc `Claude đề xuất`.
- **Trạng thái:** một trong năm chữ sau.

| Trạng thái | Nghĩa |
| :--- | :--- |
| `Chưa hỏi` | Đã thấy là cần hỏi, chưa đưa ra |
| `Chờ trả lời` | Đã hỏi, người dùng chưa trả lời |
| `Cần hỏi lại` | Đã trả lời nhưng còn mơ hồ, mâu thuẫn hoặc có rủi ro. Ghi lý do vào cột thứ ba |
| `Đã chốt` | Rõ, làm được ngay |
| `Không cần nữa` | Câu trả lời khác đã làm câu này thừa |

Trên bảng ghi một dòng đếm: `Đã chốt 9, còn mở 3`. Câu mở là ba trạng thái đầu. Không xóa dòng nào; đổi ý thì ghi câu trả lời mới, giữ câu cũ trong ngoặc.

## Cách làm

1. **Lập bảng trước khi hỏi.** Đi qua từng mục: người xem, nhân vật và xưng hô, bối cảnh và không khí, thứ người xem xin, cách họ gõ, kết quả mỗi lượt, kho nội dung, quà và tim, lúc vắng khách và lúc đông, lời đọc, giọng và nhạc, điều không làm, rủi ro. Mục nào research đã trả lời bằng ý `Đã xác minh` thì ghi `Đã chốt`, `Claude đề xuất`, kèm mã nguồn. Ý chưa xác minh mà ảnh hưởng tới live thì nói rõ là chưa chắc khi hỏi. Chuyện kỹ thuật như cổng, file, cách lập trình thì tự lo, không đưa vào bảng.
   Cả bảng phải trả lời được các điều live thật đã dạy: kết quả mang dấu riêng của người xin ở đâu, gõ trơn một từ thì được gì, xin mà không nói xin gì thì sao, người kể nỗi lo được đáp thế nào, đông thì cắt bớt phần nào, người chỉ xem có gì để xem.
2. **Hỏi câu quan trọng trước,** mỗi lượt tối đa 4 câu cùng một chuyện, bằng công cụ `AskUserQuestion`. Không có công cụ đó thì đánh số câu, lựa chọn a, b, c, để họ trả lời kiểu "1a 2c". Trước mỗi lượt báo họ còn khoảng bao nhiêu câu.
3. **Cập nhật bảng ngay sau mỗi lượt trả lời,** trước khi hỏi tiếp. Người dùng nghỉ giữa chừng thì hôm sau vẫn làm tiếp được.
4. **Xem câu trả lời kéo theo gì:** câu mới cần thêm, câu nào thành thừa, câu nào phải hỏi lại.
5. **Lặp lại tới khi không còn câu mở.** Rồi báo đã chốt bao nhiêu câu.

## Cách đặt câu hỏi

- Mỗi câu một ý, dưới 20 từ, không thuật ngữ. Có 2 đến 4 lựa chọn, mỗi lựa chọn kèm ví dụ người xem sẽ thấy hay nghe gì.
- Lựa chọn đầu là đề xuất của bạn, ghi "(đề xuất)" và vì sao trong một câu ngắn.
- Không đưa ra lựa chọn trái luật hay dễ bị khóa kênh. Người dùng tự nêu thì nói rủi ro và đưa cách gần nhất làm được.
- Không đưa vào lựa chọn tính năng ghi "Chưa có" trong bảng **Khung có gì, chưa có gì**. Người dùng tự nêu thì nói là phải thêm vào khung trước, và hỏi họ có muốn làm việc đó không.
- Họ trả lời ngoài các lựa chọn thì ghi đúng lời họ, đừng ép về lựa chọn có sẵn.
- Họ nói "tùy bạn" thì lấy đề xuất, ghi `Claude đề xuất`, `Đã chốt`. Họ nói "đủ rồi" hay "khỏi hỏi nữa" thì làm vậy với mọi câu còn mở, trừ câu có rủi ro cao: chọn cách an toàn và nói cho họ biết.

**Phải chờ câu trả lời thật,** trừ chế độ tự động. Không bao giờ tự trả lời rồi ghi là `Chủ kênh`.

## Chế độ tự động

Chỉ khi tham số có chữ "tự động". Vẫn lập đủ bảng, đủ câu hỏi và lựa chọn như sắp hỏi thật, để người dùng xem lại và đổi được. Rồi tự chốt từng câu theo đề xuất: cột trả lời ghi lựa chọn và lý do, **Ai chọn** ghi `Claude đề xuất`, trạng thái `Đã chốt`. Câu có rủi ro thì chọn cách an toàn nhất. Câu người dùng đã trả lời trước đó thì giữ nguyên.

Dưới bảng có mục **Chủ kênh cần đưa thêm:** file hay thông tin chỉ họ có, cũng kèm trạng thái.
