# Lỗi còn lại sau kiểm tra vòng 1 (bien-so)

**Đã sửa hết ngày 30/12/2026, chờ kiểm tra vòng 2 xác nhận.**

## Nặng, chưa sửa
2. Biển thật viết bằng chữ: "hai chín A 12345", "29a mot hai ba bon nam". Tên tài khoản có biển thật thì thử lại.
4. Ngày sinh đủ: "15 / 08 / 1998", "1998/08/15", "15/08 năm 1998", "15 tháng 8 1998", "sinh 15/8 năm 98", "150898", "ngày sinh 15898", "15 8 98", "sinh nhật em 15/8 em sinh năm 1998". Phải che và ẩn tên. "15081998" che rồi nhưng còn hiện tên.
5. Tên lộ quanh chuyện buồn (khung/server.cjs, receiveComment, giveForGift, remindOfTurn): tặng quà trước rồi mới nói; nói trong 3,5 giây bị bỏ vì gõ dồn; thẻ nhắc của lượt đã bắt đầu; câu sau ghi đè điều mong cũ. Hướng sửa: nhớ người đã nói chuyện riêng trong cả buổi, xét trước phần gõ dồn, đổi cả lượt quà đang chờ, không gửi thẻ nhắc cho họ.
6. Bệnh, tang gõ không dấu hoặc lẫn dấu: "xin bien cho me benh nang", "cho ba dang nam vien", "me em om"; "đang hôn mê", "nằm icu", "đang mổ tim", "đau nặng"; "mẹ em ko còn nữa", "bà em ko qua khỏi", "mẹ em ở trên trời", "ông em mới đi rồi".
7. Câu lẫn dấu mất tỉnh: "xin biển da nang 6868", "ha noi 6868 ạ", "sài gon 9999". Hướng sửa: so từng tiếng (có dấu hoặc không dấu) trong tinh.cjs và hàm either của tu-khoa.cjs.
8. "xin bien hoa binh" ra Biên Hòa; "gia lai" không dấu bị coi là biển giả.
9. Trẻ em: "em 17t", "em 16 xin biển", "học cấp 2", "tiểu học", "xin biển bé Na", "cho bé", "cho thằng cu", "sinh nhật con 20/11".

## Vừa, chưa sửa
- keepText chưa che "năm sinh 2012", "em sinh 09", "nhà em 25 nguyễn trãi".
- Lô đề: "xin 1 số", "cho 1 con số", "xin 2 số cuối", "đanh lô", "đánh lo".
- Biển giả: "fake", "giống thật", "giống hệt". Hỏi mua: "bán ko", "gắn xe được ko", "giá bn", "ship cho em", "biển nhôm thật không".
- Nói xấu, tục: "ngu như bò", "ki bo", "giật chồng", "lắm mồm", "dm", "dâm".
- Trò chuyện thành biển: "em có người yêu rồi", "đông khách quá", "tí làm biển khéo ghê", "đi Vũng Tàu", "làm ở Bình Dương 2 năm", "nhận được biển 6868 rồi", "cảm ơn tí biển 6868", "25t", "5 anh em", "honda 67", "exciter 150".
- Sai số: "4 số cuối 6789", "vf8 2025", "air blade 125", "Q1", "đổi sang 7979", "năm số chín", "cặp biển 6868 7979", "ngày cưới 20 11", "30/2", "đaklak", "sgn".
- Buồn nhầm: "xe em chết máy", "đẹp chết mất", "mất 2 tỷ", "tránh tai nạn".
- kho-loi.cjs: mỗi cặp số cần 5 câu, 68/86/79/39 cần khoảng 12.

## Nhẹ
- Câu nhắc quê lặp trong 10 lượt (soan-loi.cjs); bánh xe đè chữ tên ở hàng chờ (san-khau.css .bs-hang); "em chọn 9999" bị bỏ qua; "xin cảm ơn" bị hỏi lại.

Sửa xong thì chạy lại bun test, rồi giao kiem-tra-live vòng 2.
