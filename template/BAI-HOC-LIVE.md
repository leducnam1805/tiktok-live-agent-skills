# Bài học từ live thật

Rút ra từ ba buổi live ông đồ cho chữ, 28 đến 30/12/2026: 4.153 người vào, 767 người bình luận. Các skill và agent đọc file này khi làm live mới.

**Dùng cho đúng:** đây là một chủ đề, một kênh, một tuần. Cách người xem cư xử (gõ cụt, ở lại ngắn, ít bình luận) nhiều khả năng giống ở live khác. Họ xin gì thì tùy chủ đề, đừng chép. Số liệu của chính live đang làm luôn thắng file này. Không trích các số này như sự thật chung trong kịch bản hay lời đọc.

## Người xem cư xử thế nào

| Thấy gì | Nên làm gì |
| :--- | :--- |
| 53% người bình luận xin một cái tên, của mình hoặc người thân. Xa phía sau là bình an, gia đình 20%; tiền tài, công việc 13%; thi cử 12% | Mỗi lượt phải có thứ mang dấu riêng của người xin, dễ nhất là tên họ, hiện to trên màn hình |
| Nhiều người chỉ gõ trơn một tên hay một từ | Nhận cả câu gõ trơn. Kèm phép thử để câu trò chuyện không bị nhận nhầm |
| 88 người xin mà không nói xin gì, 65 người chỉ gõ kiểu "con", "em" | Cho ngay một thứ hợp với số đông, hoặc hỏi lại bằng thẻ. Không im lặng |
| Mỗi người ở lại khoảng một phút (ước tính) | Từ lúc gõ tới lúc thấy kết quả nên dưới 60 giây cho 9 trên 10 lượt |
| Nửa số lượt chờ hơn 35 đến 43 giây, 1/10 chờ quá 82 đến 103 giây | Có từ 2 người chờ là làm nhanh, vẫn đọc đủ ý nghĩa |
| 48% người xin gõ lại cùng một điều | Thẻ báo đã nghe phải dễ thấy trên điện thoại. Chưa rõ thẻ có giúp không: trước khi có thẻ là 50% |
| Hơn 80% người vào không bình luận | Người chỉ xem cũng phải có chuyện để xem và để chờ. Lời mời gõ gì luôn hiện trên màn hình |
| 3% người quay lại buổi khác | Đừng dựa vào điểm tích lũy hay bảng xếp hạng dài ngày |
| 33 lần tặng quà, lớn nhất 4 xu; hơn 76.000 tim | Làm kỹ phần thả tim và quà 1 đến 5 xu trước. Quà từ 20 xu thì làm đơn giản |
| Có người kể nỗi lo (sắp thi, mất việc) mà không xin gì | Nhận ra và động viên đúng chuyện của họ. Không hứa kết quả |

## Làm phần lõi trước

Live mới cần đủ sáu điều này rồi mới nghĩ tới phần thêm:

1. Gõ trơn cũng hiểu, và xin đích danh gì thì được đúng thứ đó.
2. Kết quả có tên hoặc dấu riêng của người xin.
3. Đông thì làm nhanh, lời đọc vẫn nói đủ ý nghĩa.
4. Người đã gõ biết ngay là mình được nghe.
5. Câu cố định có giọng tạo sẵn.
6. Lúc vắng màn hình vẫn có chuyện để xem, có dòng chỉ cách gõ.

**Từng làm mà ít người dùng, đừng làm sớm:** kho nội dung riêng cho một nhóm nhỏ (chữ lập trình: 3 trong 767 người), chọn theo nghề hay hoàn cảnh (6 người), hiệu ứng lớn cho quà từ 100 xu (chưa chạy lần nào). Có số liệu của chính live đó cho thấy cần thì mới làm.

## Giọng đọc phải kịp

- Máy đang dùng cần khoảng 2 giây để tạo 1 giây tiếng lúc live, và làm từng câu một. Câu dài gấp đôi thì chờ gấp đôi.
- 113 trong 136 lời với cả phòng và lời cảm ơn tim (83%) bị im vì tới lúc cần mới tạo giọng. Lời tặng có 84% đọc kịp.
- Câu không dành cho riêng ai (lời với cả phòng, cảm ơn tim, đáp lời chúc) phải là **câu cố định**: không chèn tên, số tim, giờ. Tên và số hiện bằng chữ. Tạo sẵn giọng trước khi lên sóng bằng `tao-san-giong.mjs`, xem skill `chuan-bi-len-song`.
- Câu có tên người xem không tạo sẵn được, nên viết ngắn: 160 ký tự là mức tối đa, không phải mức nên dùng.
- Giọng người xem đọc bình luận làm mỗi lượt dài thêm. Đông thì tắt ở trang quản trị.

### Làm nhanh từ 2 người chờ

Khung chỉ tự chuyển sang nhịp nhanh khi hơn 5 người chờ. Chủ đề muốn sớm hơn thì thêm vào `web/san-khau.js`, không cần sửa khung:

```js
let waiting = 0;
export const planMode = (event, quick) => (event.tier === 0 && (quick || waiting >= 2) ? 'quick' : undefined);

// trong phần createScene trả về, renderQueue nhận tên những người đang chờ:
renderQueue: (names) => { waiting = names.length; /* vẽ hàng chờ như cũ */ },
```

Chủ đề đã có `planMode` hoặc `plans` riêng thì ghép điều kiện này vào. `act` nhận đúng số mili giây của nhịp nhanh, nên chuyển động phải co lại được.

## Khung có gì, chưa có gì

Live ông đồ riêng (`Ong-Do-Xin-Chu`) đã đi trước khung. Trước khi hứa một tính năng trong câu hỏi, spec hay kịch bản thì tra bảng này. Bảng so ngày 01/01/2027; nghi ngờ thì tìm trong `template/du-an/khung/`.

| Tính năng | Ở khung | Làm live mới thì sao |
| :--- | :--- | :--- |
| Hàng chờ, quà, thẻ báo đã nghe, hỏi lại, đổi ý giữ chỗ, lọc, khóa nick, tự nối lại khi rớt, file bình luận | Có | Dùng luôn |
| Làm nhanh từ 2 người chờ | Từ 6 người | Chủ đề tự làm, đoạn mã ở trên |
| Giọng tạo sẵn cho câu cố định | Không tự làm | Chạy `tao-san-giong.mjs` trước khi lên sóng |
| Động viên người lo, hai tên trên một kết quả, hiểu câu hỏi nghĩa | Tùy chủ đề | Chủ đề tự làm trong `chu-de/lib/` |
| Cảnh theo mùa, nhắc "chụp màn hình giữ lại" lúc hiện kết quả | Tùy chủ đề | Chủ đề tự làm trong `chu-de/web/` |
| Tự nối lại khi lần kết nối **đầu tiên** lỗi | Chưa có | Người trực bấm **Kết nối** lại |
| Đồng hồ tự tặng quà chung cho cả phòng | Chưa có | Người trực bấm **Lời với cả phòng** |
| Trợ lý chào người mới vào, nhận ra khách quen | Chưa có | Không hứa |
| Trò đố có người đoán đúng đầu tiên | Chưa có | Không hứa |
| Mục tiêu follow | Chưa có | Không hứa |
| Lưu ảnh kết quả, trang ảnh trong quản trị | Chưa có | Không hứa |
| Can thiệp lúc live: đổi kết quả, trả lời, đưa lên trước, bỏ qua, ngừng đọc | Chưa có | Không hứa |
| Trang thống kê, duyệt bình luận, câu ghim, chính sách | Chưa có | Dùng skill `phan-tich-buoi-live`; câu ghim thì người trực tự gõ |
| Hũ quà vỡ kèm điệu nhảy, tiếng riêng theo mốc tim và quà | Chưa có | `bigGift` làm được phần hình cho quà từ 100 xu |

Chủ kênh muốn một tính năng "Chưa có" thì nói rõ là phải thêm vào khung, việc này lớn hơn dựng một live, và hỏi họ có làm không. Ở chế độ tự động thì không làm, ghi vào **Gợi ý, chưa chốt** của spec và vào báo cáo.

**Chưa biết có hiệu quả không:** chào khách, đồng hồ tặng chữ, đố chữ, không khí Tết, mục tiêu follow, khách quen, lưu ảnh mới thêm vào bản ông đồ riêng ngày 01/01/2027, chưa thử với phòng TikTok thật. Đừng giới thiệu chúng là cách giữ khách đã được chứng minh.

## Đo sau mỗi buổi

`chi-so-buoi.mjs` của skill `phan-tich-buoi-live` in ra các chỉ số dưới đây. Mốc để so là ba buổi ông đồ, không phải chuẩn của TikTok.

| Chỉ số | Ba buổi ông đồ | Nhắm tới |
| :--- | :--- | :--- |
| Người có bình luận trên số người ghi nhận được | 18 đến 20% | Cao hơn |
| 1/10 số lượt chờ quá | 82 đến 103 giây | Dưới 60 giây |
| Lời tặng đọc kịp | 82 đến 84% | Trên 90% |
| Lời với cả phòng, cảm ơn tim đọc kịp | 16 đến 19% | Gần 100%, vì là câu tạo sẵn |
| Người quay lại buổi khác | 3% | Cao hơn |

Có số liệu mới khác với file này thì báo chủ kênh và đề xuất sửa file. Chỉ ghi số gộp, không ghi tên, ID hay nguyên văn bình luận của người xem: thư mục này có thể đưa lên GitHub công khai.
