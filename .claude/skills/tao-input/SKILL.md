---
name: tao-input
description: Chuẩn bị input cho một live TikTok khi người dùng chỉ biết tên chủ đề. Tự research, hỏi đáp tới khi hết chỗ chưa rõ, review riêng, rồi viết input spec, dừng trước kịch bản. Dùng khi họ hỏi cần đưa gì để làm live, hoặc nói "chuẩn bị input cho xin quẻ".
argument-hint: "[tự động] <tên chủ đề>"
---

# Chuẩn bị input từ tên chủ đề

Chủ đề: $ARGUMENTS

Người dùng không rành kỹ thuật và có thể chỉ biết tên chủ đề. Đừng hỏi họ "cần input gì": việc của bạn là tự tìm ra, rồi hỏi những điều cần họ quyết. Chưa có tên chủ đề thì hỏi đúng một câu đó.

Mọi thứ nằm trong `input/y-tuong/<mã-live>/`. Mã live viết thường, không dấu, gạch ngang, ví dụ `xin-que`.

| Bước | Ai làm | Ra gì |
| :--- | :--- | :--- |
| 1. Tìm hiểu | Skill `research-chu-de` | `RESEARCH.md` |
| 2. Soát research | Skill `review-research` | Chỗ cần sửa |
| 3. Hỏi đáp | Skill `qa-chu-de` | `HOI-DAP.md`, bảng có cột trạng thái |
| 4. Soát hỏi đáp | Skill `review-qa`, chạy bằng agent `review-qa-live` | `ĐẠT` hoặc `CẦN HỎI THÊM` |
| 5. Viết spec | Agent `viet-spec-live` | `INPUT-SPEC.md` |

## Chế độ tự động

Tham số có chữ "tự động" thì không dừng hỏi: thêm `tự động` khi gọi `qa-chu-de`, đủ năm bước vẫn chạy. Bước 3 và 4 lặp tối đa ba vòng; sau đó câu nào còn mở thì chọn cách an toàn nhất, ghi rõ lý do, và cho qua bước 5. Không có chữ đó thì là chế độ hỏi.

## Cách chạy

- Làm theo thứ tự, truyền mã live và tên chủ đề cho từng bước. Báo người dùng một câu ngắn khi sang bước mới.
- File của bước nào đã có thì đọc và làm tiếp từ đó. Người dùng đã đưa sẵn tài liệu hay ý tưởng thì đó là đầu vào của bước 1, không hỏi lại điều họ đã nói.
- **Sau bước 2:** chép phán quyết của người soát vào cột trạng thái của bảng nguồn. Chỉ ghi `Đã xác minh` khi người soát ghi vậy. Ý `Sai` thì sửa hoặc bỏ khỏi phần còn lại của file, vẫn giữ dòng trong bảng.
- **Bước 2 báo cần sửa:** sửa `RESEARCH.md` rồi soát lại một lần. Chỗ nào vẫn chưa kiểm chứng được thì ghi vào mục **Chưa tìm được** và đi tiếp.
- **Bước 3 và 4 lặp lại tới khi ĐẠT.** Mỗi lần `CẦN HỎI THÊM` thì đưa câu mới vào bảng với trạng thái `Chưa hỏi`, câu chưa ổn thành `Cần hỏi lại`, tự sửa phần Claude sửa được, rồi hỏi tiếp và soát lại. Người dùng nói "đủ rồi" thì chốt câu còn mở theo đề xuất, soát lần cuối để bắt mâu thuẫn và rủi ro, không hỏi thêm.
- **Chỉ sang bước 5 khi không còn câu mở.** Giao hẳn cho agent `viet-spec-live`, đừng tự viết. Nó trả về câu còn mở thì quay lại bước 3. Có spec rồi thì chạy `bun template/cong-cu/kiem-chung.mjs <mã-live>`; còn lỗi thì chưa xong.
- Chủ đề trái luật hoặc dễ bị khóa kênh thì nói ngay, kèm cách làm an toàn hơn, và để người dùng chọn ở bước 3.

## Khi xong

Cho người dùng xem ý chính của spec, những điều bạn chọn thay họ, thứ họ cần đưa thêm nếu có, và điều chưa chắc. Họ muốn đổi gì thì cập nhật bảng hỏi đáp trước, rồi giao `viet-spec-live` viết lại, để hai file luôn khớp.

Họ gọi thẳng skill này thì dừng ở đây và chỉ bước tiếp: `/dieu-phoi-live <mã-live>`. Đang chạy trong `dieu-phoi-live` thì cập nhật `TRANG-THAI.md` sau mỗi bước và trả việc về cho nó, không dừng.
