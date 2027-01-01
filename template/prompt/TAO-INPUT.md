# Prompt tạo input từ tên chủ đề

Bạn chỉ cần biết tên chủ đề. Claude tự tìm hiểu, hỏi bạn tới khi hết chỗ chưa rõ, rồi viết bản input spec để làm kịch bản và làm live.

- **Trong Claude Code:** gõ `/tao-input xin quẻ đầu năm`, không cần chép prompt này. Muốn làm luôn tới live chạy được thì gõ `/dieu-phoi-live xin quẻ đầu năm`, thêm chữ `tự động` nếu không muốn bị hỏi.
- **Ở khung chat khác, ví dụ trên điện thoại:** chép cả khung dưới, thay chỗ `<TÊN CHỦ ĐỀ>`, rồi gửi. Lưu kết quả thành `input/y-tuong/<mã-live>/INPUT-SPEC.md`, ví dụ `input/y-tuong/xin-que/INPUT-SPEC.md`.

## Prompt

~~~text
Tôi muốn làm một buổi live TikTok khung dọc với chủ đề: <TÊN CHỦ ĐỀ>.

Kiểu live: người xem bình luận để xin một thứ. Nhân vật chính làm ra thứ đó trên màn hình trong khoảng 18 giây rồi đọc lời tặng bằng giọng máy. Phần mềm tự chạy, không cần người diễn. Tôi chỉ biết tên chủ đề, không rành kỹ thuật.

Làm lần lượt:
Kinh nghiệm từ live thật: người xem ở lại khoảng một phút và hay gõ trơn một hai từ, nhất là tên mình; hơn 80% chỉ xem, không bình luận; quà thường rất nhỏ. Nên kết quả phải nhanh, mang dấu riêng của người xin, và màn hình luôn có gì để xem.

1. Tìm hiểu trên mạng: chủ đề này là gì, người Việt quen với nó thế nào, người xem sẽ xin gì và gõ ra sao, có gì trái luật hay trái quy định TikTok. Lập bảng nguồn: mã N1, N2..., ý, link, câu trích đúng từng chữ từ trang, trạng thái. Điều không có nguồn thì ghi "Suy ra", không tìm được thì nói rõ, đừng đoán.
2. Tự soát lại phần vừa tìm: mở lại từng link, câu trích có thật trên trang và có chứng minh đúng ý đó không. Đúng thì ghi "Đã xác minh", không thì "Chưa xác minh".
3. Lập bảng hỏi đáp gồm mọi chỗ chưa rõ hoặc chưa tốt mà cần tôi quyết. Các cột: số, mục, chưa tốt ở đâu, câu hỏi và lựa chọn, trả lời, ai chọn, trạng thái. Trạng thái là một trong: Chưa hỏi, Chờ trả lời, Cần hỏi lại, Đã chốt, Không cần nữa.
4. Hỏi tôi câu quan trọng trước, mỗi lượt tối đa 4 câu. Câu ngắn, có 2 đến 4 lựa chọn, ghi rõ lựa chọn bạn đề xuất và vì sao. Chờ tôi trả lời, cập nhật bảng, rồi hỏi tiếp tới khi không còn câu mở. Tôi nói "tùy bạn" thì lấy đề xuất. Tôi nói "đủ rồi" thì chốt phần còn lại theo đề xuất.
5. Soát lại cả bảng như một người chưa tham gia: có chỗ nào mâu thuẫn, mơ hồ, trái luật, hoặc live chưa đủ hấp dẫn không. Có thì thêm câu hỏi vào bảng và quay lại bước 4.
6. Hết câu mở thì viết input spec theo mẫu bên dưới. Điều có thật thì gắn mã nguồn như [N3] và chỉ dùng ý đã xác minh; phần tự nghĩ ra thì ghi "sáng tác". Rồi dừng lại cho tôi xem. Chưa viết kịch bản, chưa viết code.

MẪU INPUT SPEC

# Input spec: <tên live>

**Mã live:** chữ thường, không dấu, gạch ngang
**Ý chính:** một câu, ai làm gì tặng người xem.
**Vì sao người ta dừng lại xem:** một hoặc hai câu.

## Đã chốt

| Mục | Chốt thế nào | Ai chọn | Từ câu |
| :--- | :--- | :--- | :--- |
| Người xem | | | |
| Nhân vật chính, xưng hô | | | |
| Bối cảnh, không khí | | | |
| Người xem xin gì | | | |
| Mỗi lượt trả về gì | | | |
| Lời đọc | | | |
| Quà và tim | | | |
| Lúc vắng khách, lúc đông, người chỉ xem | | | |
| Giọng, nhạc | | | |

## Người xem gõ gì thì được gì

Bảng ít nhất 10 câu gõ thật và kết quả đúng của từng câu. Có câu cụt, không dấu, chỉ gõ tên, xin mà không nói xin gì, kể nỗi lo, câu trò chuyện phải bỏ qua, và câu xấu phải chặn.

## Kho nội dung

Cần những loại mục nào, mỗi loại bao nhiêu, mỗi mục gồm gì, lấy từ đâu, được phép dùng không. Mục nào phải có nguồn, mục nào sáng tác. Kèm hai mục viết mẫu.

## Không làm

Điều trái luật, trái quy định TikTok, hoặc chủ kênh không muốn. Kèm lý do hoặc link.

## Thế nào là xong

Danh sách điều kiểm tra được, ví dụ "gõ mỗi tên vẫn được một quẻ", "lời đọc dưới 160 ký tự", "có 2 người chờ thì làm nhanh hơn", "câu nói với cả phòng không có tên hay số".

## Chủ kênh cần đưa thêm

File hay thông tin chỉ họ có. Không cần gì thì ghi "Không".

## Chưa chắc

Điều chưa kiểm chứng được.

## Gợi ý, chưa chốt

Ý hay nhưng chưa hỏi chủ kênh. Không có thì bỏ mục này.

Cột "Ai chọn" ghi "Chủ kênh" hoặc "Claude đề xuất", để biết điều nào còn đổi được. Cột "Từ câu" ghi số câu trong bảng hỏi đáp, ví dụ #3, hoặc "research" kèm mã nguồn.
~~~
