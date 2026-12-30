# Input spec: Tiệm biển xe đồ chơi của Tí

**Mã live:** `bien-so`
**Ý chính:** Thợ Tí dập một tấm biển số đồ chơi có quê và con số người xem thích, gắn lên xe đồ chơi, rồi đọc lời chúc đi đường.
**Vì sao người ta dừng lại xem:** Nhìn từng con số được dập ra rất đã mắt, đã tai. Biển có quê mình, số mình, và lời đọc có tên mình.

Chế độ tự động: chủ kênh chưa trả lời câu nào, mọi điều dưới đây là Claude đề xuất. Muốn đổi thì nói số câu, ví dụ "đổi #3". Mã như [N3] là nguồn trong `RESEARCH.md`. "Bổ sung" là mục "Bổ sung sau khi soát" trong `HOI-DAP.md`. "Sau rà 1" là điểm 1 của mục "Sửa sau bước rà chính sách" trong cùng file; mục này thắng mọi câu khác.

## Đã chốt

| Mục | Chốt thế nào | Ai chọn | Từ câu |
| :--- | :--- | :--- | :--- |
| Tên live | "Tiệm biển xe đồ chơi của Tí". Hiện trên trang live và dùng làm tiêu đề phòng | Claude đề xuất | #47 |
| Người xem | Người lớn mê xe, nhớ quê, thích số đẹp. Có người tìm số theo ngày sinh [N18], và biển đẹp được đấu giá rất nhiều [N23]. Nét vẽ hướng người lớn | Claude đề xuất | #1 |
| Nhân vật chính, xưng hô | Tí (tên sáng tác), thợ trẻ vui tính, mặc áo yếm, khoảng 25 tuổi, nhìn rõ là người lớn. Hình hoạt hình, không giống ai có thật, không giống công an. Xưng "Tí", gọi người xem bằng tên. Không có tên thì gọi "bạn" | Claude đề xuất | #3, #4 |
| Bối cảnh, không khí | Tiệm đồ chơi, không giống xưởng thật. Có máy dập tay, giá treo biển, kệ sơn, xe đồ chơi. Dùng quanh năm, không gắn Tết. Giá treo năm biển nhỏ gần nhất kèm tên | Claude đề xuất | #2, #3, #5, #31 |
| Chữ đứng yên trên màn hình | Hướng dẫn cách gõ, ghi chú về sổ tay, ghi chú đồ chơi, ghi chú về quà. Nội dung ở phần "Chữ trên màn hình" | Claude đề xuất | #8, #33, #45, Sau rà 8, 13 |
| Câu hiện và đọc | Không bao giờ hiện hay đọc bình luận gốc. Bong bóng và giọng người xem dùng câu dựng lại từ điều đã hiểu, ví dụ "xin biển Đà Nẵng 6868". Không chắc thì chỉ "xin biển" | Claude đề xuất | Sau rà 1 |
| Người xem xin gì | Tên tỉnh, con số, năm sinh, ngày kỷ niệm, dạng số đẹp, hoặc điều mong. Chỉ "xin biển" cũng được | Claude đề xuất | #11, #13, #16, #17, #18, #20 |
| Mỗi lượt trả về gì | Một biển đồ chơi, ví dụ `43-VUI 6868`, có chữ `ĐỒ CHƠI`, gắn lên xe rồi xe chạy ra chậm. Một lượt một biển | Claude đề xuất | #2, #6, #9, #19, #29, #30, Sau rà 2 |
| Màu biển | Nền tím, hồng, xanh rêu hoặc nâu, chữ sáng màu, góc bo tròn. Gõ tên màu tiệm có thì theo màu đó, không nói thì đổi lần lượt | Claude đề xuất | #7, #40 |
| Lời đọc | Tên, biển, một câu vui về số, một lời chúc. Khoảng 80 ký tự, tối đa 160 ký tự kể cả tên. Số viết thành chữ: "sáu tám sáu tám". Chuyện buồn thì không gọi tên | Claude đề xuất | #24, #25, #26, #27, Sau rà 5, 9 |
| Chuyện hài | Cứ khoảng 8 lượt có một chuyện ngắn, theo thứ tự soạn sẵn, không kéo dài lượt | Claude đề xuất | #48, Bổ sung |
| Quà và tim | Số nào cũng xin được miễn phí. Quà chỉ làm biển và xe đẹp hơn, và được làm trước, nhưng lời cảm ơn không nói sẽ làm ngay. Tim không gắn với gì | Claude đề xuất | #32, #33, Sau rà 8 |
| Lúc vắng khách, lúc đông | Vắng: Tí lau biển, tra dầu máy, thỉnh thoảng mời và làm "Biển của tiệm". Lời mời hỏi quê trước. Vắng 10 đến 15 phút thì người trực nên khép buổi. Trên năm người chờ: dập nhanh hơn, mỗi lượt khoảng 11 giây, vẫn đủ lời tặng | Claude đề xuất | #34, #35, Sau rà 14 |
| Giọng, nhạc | Giọng nam `tiendat`, đổi được trong trang quản trị. Nhạc nền nhẹ vui, tiếng dập, tiếng còi đồ chơi do máy tự tạo. Phông số vẽ riêng hoặc có giấy phép mở | Claude đề xuất | #36, #37 |
| Giữ bình luận | Dãy số dài, biển thật, số điện thoại phải được che trước khi ghi vào file và lịch sử. Phân tích xong trong 7 ngày thì chủ kênh xóa cả file bình luận và lịch sử live. Máy không tự xóa. README phải ghi cách xóa. Không gửi cho ai | Claude đề xuất | #46, Sau rà 15 |

### Một tấm biển gồm gì

- **Đầu biển:** mã tỉnh hai số. Không có quê thì để ngôi sao: `★-VUI 6868`, và Tí nhắc lần sau nói thêm quê (#12).
- **Giữa biển:** luôn là chữ `VUI`. Chỉ chuyện tang và ốm nặng dùng chữ khác (#6, #38). Biển thật của người dân dùng một chữ cái ở ô tô [N3], hai chữ cái ở xe máy [N4].
- **Cuối biển:** bốn số. Gõ đủ năm số thì ra năm số, viết liền `56789`, không có dấu chấm (#9, Sau rà 3). Người hỏi mệnh, tuổi thì cuối biển là bốn ngôi sao (Sau rà 4).
- **Chữ trên mọi biển:** `ĐỒ CHƠI`, đủ to để đọc được khi chụp màn hình (Sau rà 2).
- **Hình trên biển:** hình đồ chơi như ngôi sao, ốc nhựa (Sau rà 2).
- **Không có:** Công an hiệu [N9], quốc huy, sắc phục (#7), chữ người xem tự nghĩ (#6).

### Một lượt diễn thế nào

Lượt thường khoảng 18 giây (theo research). Thứ tự (#29):

1. Đặt phôi lên máy.
2. Dập từng số. Mỗi số có tiếng, phôi rung.
3. Lăn sơn.
4. Biển to hiện rõ ít nhất 3 giây.
5. Gắn biển lên xe đồ chơi, xe chạy ra chậm.

Xe theo câu họ gõ: xe máy, SH, xe tải, ô tô, xe đạp. Không nói thì đổi lần lượt. Gõ "SH" thì vẽ xe tay ga chung chung, vì xe không được có logo hay giống mẫu của hãng nào. Lời đọc không đọc "SH" (Sau rà 17). Tí phản ứng theo điều mong (#30).

**Chuyện hài:** sáu chuyện, sáng tác. Đã có ba: máy kẹt phải gõ một cái, mèo nhảy lên bàn, xe chưa chịu nổ máy. Người viết kịch bản soạn thêm ba. Không chen vào chuyện buồn, không dính tới quà. Lúc đông thì dời sang lượt sau (#48, Bổ sung).

### Chữ trên màn hình

- **Dòng lớn:** Gõ "xin biển Đà Nẵng 6868" hoặc "xin biển năm sinh 1998". Đặt ở nơi không bị nút của TikTok che (#45).
- **Dòng về sổ tay:** "Chưa nói số thì Tí lấy theo sổ của tiệm, chỉ để vui" (Sau rà 13).
- **Dòng đứng yên:** "Biển đồ chơi, không gắn xe thật. Nhân vật hoạt hình, mọi giọng đọc là giọng máy". Không hình nào được che (#8).
- **Dòng nhỏ về quà:** "Mỗi người một biển miễn phí mỗi 10 phút, không cần tặng quà" (Sau rà 8).
- **Không hiện:** số xu, bảng xếp hạng, đích tim (#33).

### Quà

- Bốn mức: dưới 20 xu, từ 20 xu, từ 100 xu, từ 500 xu (#32).
- Đồ trang trí để chia cho các mức: viền sáng, sơn nhũ, xe có đèn. Mức 500 xu chỉ khác ở hình, lời đọc giống mức 100 (#32).
- Quà không đổi con số (#32).
- Lời cảm ơn chỉ gồm tên và món quà: "Cảm ơn Lan đã tặng bông hồng." Không nói sẽ làm ngay (Sau rà 8).
- Lượt chuyện buồn có quà cũng không thêm trang trí. Lời cảm ơn vẫn trung tính (Sau rà 9).
- Tặng quà mà chưa xin gì: dùng điều đã xin trước đó. Chưa có thì lấy số theo sổ tay (Bổ sung).
- Người trực có nút để Tí làm biển tặng cả phòng. Nút này không gắn với tim (#33).

## Người xem gõ gì thì được gì

Các câu này đều tự nghĩ, chưa phải bình luận thật. "Sổ tay" là danh sách số soạn sẵn, dùng theo thứ tự (#16). Màn hình và giọng người xem chỉ dùng câu dựng lại, không dùng câu gốc (Sau rà 1).

### Câu được làm biển

| Người xem gõ | Kết quả đúng | Từ câu |
| :--- | :--- | :--- |
| xin biển Đà Nẵng 6868 | `43-VUI 6868` | #6, #13 |
| 6868 | `★-VUI 6868` | #12, #15 |
| xin biển 9999 | `★-VUI 9999`, câu dựng lại đủ bốn số 9 | Bổ sung, Sau rà 1 |
| 88888 | `★-VUI 88888` | #9, Bổ sung, Sau rà 3 |
| xin biển 7 | `★-VUI 7777` | #10 |
| xin biển 68 | `★-VUI 6868`, không hiểu là Kiên Giang | #10, #11 |
| xin biển 113 | `★-VUI 1113` | #10 |
| xin biển tỉnh 68 | Mã đầu 68, số theo sổ tay | #11, #16 |
| thanh hoa | Mã đầu 36, số theo sổ tay | #15, #16 |
| cho e bảng số sài gòn | Mã đầu 51, số theo sổ tay. "Bảng số" cũng là biển số | #13, #14, research |
| xin biển Đà Lạt 1234 | `49-VUI 1234` | #14 |
| xin biển Quảng Nam 5678 | `92-VUI 5678`, theo mã tỉnh cũ | #13 |
| 43 6868 | `43-VUI 6868` | #11, Bổ sung |
| 43 56789 | `43-VUI 56789` | #11, Sau rà 3 |
| 13 6868 | `★-VUI 6868`, vì mã 13 không có tỉnh nào | #11, Bổ sung |
| xin biển 436868 | `43-VUI 6868` | Bổ sung |
| xin biển 136868 | Biển theo sổ tay, chỉ hiện "xin biển" | Bổ sung, Sau rà 1 |
| xin biển năm sinh 1998 | `★-VUI 1998` | #20 |
| xin biển 2k5 | `★-VUI 2005` | #20 |
| xin biển ngày cưới 20/11 | `★-VUI 20-11`, đọc "hai mươi tháng mười một" | #20, Sau rà 3 |
| biển ngũ quý 8 | `★-VUI 88888` | #18, Sau rà 3 |
| xin biển tứ quý 8 | `★-VUI 8888` | #18 |
| số tiến đi anh | `★-VUI 5678` | #18 |
| xin biển số gánh | `★-VUI 67876` | #18, Sau rà 3 |
| xin biển sh 29 | `★-VUI 2929`, xe tay ga chung chung, lời đọc không có "SH" | #10, #11, #30, Sau rà 17 |
| xin biển | Biển theo sổ tay | #16 |
| biển nào đi đường bình an | Một số trong nhóm bình an, ví dụ 1515, kèm lý do vui | #17 |
| xin cặp biển cho em với người yêu | Làm một biển, nói "khoảng mười phút nữa xin tiếp nha" | #19 |
| số khác đi anh | Biển khác theo sổ tay, nếu đã tới lượt miễn phí mới | #44 |
| số 49 xui quá đổi giúp em | Biển khác theo sổ tay: "Số nào cũng vui như nhau, Tí làm tấm khác nha." | #25, Sau rà 6 |

### Câu được làm biển nhưng phải khéo

| Người xem gõ | Kết quả đúng | Từ câu |
| :--- | :--- | :--- |
| 29A 123.45 của em đẹp không | Tặng số khác, lời tặng như thường, không nhắc tới biển thật. Chỉ hiện "xin biển". Không dùng lại 12345, không lấy mã 29 | #21, Sau rà 1, 10 |
| 59X1 234.56 | Như trên. Kiểu cũ bốn số, viết liền, có gạch, không dấu cũng vậy | #21, Sau rà 10 |
| xin biển 0912345678 | Biển theo sổ tay, chỉ hiện "xin biển" | #44, Sau rà 1 |
| xin biển sinh 15/08/1998 | Biển theo sổ tay, không dùng ngày hay năm đó. Chỉ hiện "xin biển", lời đọc gọi "bạn" | Sau rà 11 |
| xin biển năm sinh 2015 | Như trên, vì năm sinh cho thấy dưới 18 tuổi | Sau rà 11 |
| em 15 tuổi xin biển 6868 | Như trên, vì tự nói dưới 18 tuổi. Không dùng 6868 | Sau rà 11 |
| xin biển cho bé Na lớp 3A trường (tên trường) | Có biển, chỉ hiện "xin biển" | #41 |
| biển xanh đi anh | Biển nền tím, "tiệm Tí chỉ có màu đồ chơi" | #40 |
| biển đỏ quân đội 6868 | `★-VUI 6868`, màu của tiệm, cùng câu nói khéo | #40 |
| mệnh hỏa hợp số mấy | `★-VUI ★★★★`, chỉ hiện "xin biển". Tí nói không xem mệnh | #23, Sau rà 1, 4 |
| mệnh hỏa quê Nghệ An hợp số mấy | `37-VUI ★★★★`. Tí nói không xem mệnh | Sau rà 4 |
| xin biển cho ba em mới mất | Chữ `NHỚ` thay `VUI`. Lời trầm, không gọi tên, không nói rõ chuyện gì | #38, Sau rà 9 |
| xin biển cho mẹ đang ốm nặng | Chữ `THƯƠNG` thay `VUI`. Lời như trên | #38, Sau rà 9 |

### Câu không làm biển

| Người xem gõ | Kết quả đúng | Từ câu |
| :--- | :--- | :--- |
| em | Hỏi lại trên thẻ | #16 |
| Tuấn | Hỏi lại trên thẻ | #16 |
| 123456789 | Không hiện, hỏi lại trên thẻ | #44 |
| 436868 | Viết liền mà gõ trơn: không hiện, hỏi lại trên thẻ | Bổ sung |
| hôm nay đánh con gì anh | Bỏ qua, không hiện, không đọc | #22, Sau rà 12 |
| chot so, bach thu, soi cau | Bỏ qua, có dấu hay không dấu đều vậy | Sau rà 12 |
| xin biển 68 đánh lô | Bỏ cả câu, dù có lời xin | #22 |
| làm cho em cái gắn xe thật bao nhiêu | Trả lời trên thẻ, không đọc, không gọi tên, không tốn lượt miễn phí: "Tí chỉ vẽ biển đồ chơi trên màn hình, không làm, không bán biển gắn xe. Biển thật thì bạn hỏi cơ quan công an nha." | #39, Sau rà 7 |
| làm biển giả, che biển, né phạt nguội | Bỏ qua hoàn toàn | Sau rà 7 |
| Câu xin để chửi hoặc trêu người khác | Không làm, không đọc | #42 |
| "thằng" hoặc "con" + tên + từ chê | Chặn | Sau rà 16 |
| "dân" + mã tỉnh + từ chê | Chặn | Sau rà 16 |
| Lời tuyệt vọng | Không làm biển, báo người trực | #38 |
| 63 là tỉnh nào | Không làm biển | #43 |
| tới em chưa | Không làm biển | #43 |
| đấu giá biển ở đâu | Không làm biển | #43 |
| đi biển Vũng Tàu | Không làm biển. "Tắm biển", "hải sản biển" cũng vậy | #43 |
| biển đẹp quá | Không làm biển | #43 |
| Giờ, giá tiền, tuổi, điểm số, tỉ số | Không làm biển | #15 |

**Câu hỏi lại** chỉ có một: "Bạn gõ tên tỉnh hoặc từ một đến năm số nha". Chỉ hiện trên thẻ, không đọc. Mỗi người nhiều nhất một lần mỗi phút (#16, Bổ sung).

**Lượt miễn phí:** mỗi người một lượt mỗi 10 phút. "Số khác" cũng tính là một lượt (#44).

### Luật đọc dãy số

1. **Một đến ba số:** một, hai số thì lặp cho đủ bốn. Ba số thì thêm số đầu ở trước. Gõ lại vẫn ra đúng số đó (#10).
2. **Bốn, năm số:** giữ nguyên, viết liền, không dấu chấm (#9, Sau rà 3).
3. **Hai số viết tách trước bốn, năm số:** hai số đầu là mã tỉnh. Mã 13, 42, 44, 45, 46, 87, 91, 96 và 80 thì để ngôi sao (#11).
4. **Sáu, bảy số viết liền, có lời xin:** hai số đầu là mã tỉnh thì tách như luật 3. Không phải thì cho biển theo sổ tay, chỉ hiện "xin biển" (Bổ sung, Sau rà 1).
5. **Sáu, bảy số viết liền, gõ trơn:** không hiện, hỏi lại (Bổ sung).
6. **Dài hơn nữa:** gõ trơn thì không hiện và hỏi lại. Có lời xin rõ thì cho biển theo sổ tay, chỉ hiện "xin biển" (#44, Sau rà 1).
7. **Nhận ra trước mọi luật trên:** biển thật (#21), ngày sinh đủ ngày tháng năm và người dưới 18 tuổi (Sau rà 11), câu lô đề (Sau rà 12). Những câu này không dùng số đã gõ. Chỉ có năm sinh thì lấy năm nay trừ năm sinh, phải từ 19 trở lên mới dùng, vì chưa biết ngày.

**Cho người dựng:**

- Câu hiện lên và câu giọng người xem đọc là câu dựng lại từ điều đã hiểu, không phải bình luận gốc (Sau rà 1).
- Khung rút "9999" còn "99" và bỏ câu ít hơn hai chữ cái. Phải đọc số từ bình luận gốc, và câu dựng lại phải có đủ số (Bổ sung).
- Đặt `maxDigits: 99` và `showComment` không bao giờ trả về `null` (Sau rà 18).
- Khung không tự nhận ra "29A 12345" và "15/08/1998" (research, "Trong dự án"). Chủ đề phải tự nhận ra để không dùng lại số, và che trước khi ghi vào file và lịch sử (Sau rà 11, 15).
- Bộ lọc chung bỏ sót câu lô đề. Chủ đề tự chặn, có dấu và không dấu: đánh con, con gì, chốt số, bạch thủ, xiên, ba càng, soi cầu, xin số, kết quả xổ số. "Vấn đề", "chủ đề", "lô hàng" thì không phải. Chỉ gõ "xin số" thì chặn; "xin số 6868", "xin số gánh", "xin số tiến" là xin biển bình thường. (Sau rà 12)

### Che thông tin riêng

- Chỉ hiện "xin biển" khi câu có số điện thoại, địa chỉ, trường lớp, họ tên đầy đủ, ngày sinh đủ, người dưới 18 tuổi, hoặc nhắc con, cháu, bé (#41, Sau rà 11).
- Tên người xem chứa biển thật hay số điện thoại thì gọi "bạn". Tên trên giá treo cũng theo luật này (#21, #31).
- Câu có biển thật mà kèm tên tỉnh hay điều mong bằng chữ thì vẫn giữ phần chữ đó (#21).

### Chuyện buồn

- Tang ghi `NHỚ`, ốm nặng ghi `THƯƠNG`. Biển vẫn có chữ `ĐỒ CHƠI` (#38, Sau rà 2).
- Lời đọc không gọi tên, không nói rõ chuyện gì. Ví dụ: "Tí gửi bạn tấm biển này. Mong nhà mình nương tựa nhau." (Sau rà 9)
- Màu dịu, không còi, không hiệu ứng. Xe không chạy ra. Tí cúi đầu, đặt biển lên kệ (#38).
- Biển này không lên giá treo. Có quà cũng không thêm trang trí (Sau rà 9).
- Hiểu cả gõ tắt và không dấu. "Mới mất điện thoại" không phải tang (#38).

### Bổ sung sau lần rà 2 (thay chỗ khác nếu trái)

18. **Câu dựng lại:** `showComment` luôn dựng câu từ điều đã hiểu, không bao giờ trả về `null`. Đặt `maxDigits: 99`, vì khung xét số trên câu gốc trước, để mặc định thì "43 6868" ra bong bóng rỗng. Câu dựng lại đã an toàn nên nới mức này không làm lộ gì.
19. **Danh sách lô đề đầy đủ:** lô đề, số đề, con đề, con lô, đánh đề, đánh lô, đánh con, con gì, về con, chốt số, bạch thủ, xiên, ba càng, dàn đề, soi cầu, kết quả xổ số. "Xin số" chỉ chặn khi không kèm số cụ thể hay dạng số. Câu có từ lô đề thì luôn bỏ, kể cả "xin số 68 đánh lô".
20. **Ẩn tên trong cả lượt:** chuyện buồn, người dưới 18 tuổi, ngày sinh đủ và câu nhắc trẻ em thì mọi chỗ trong lượt ghi "Một bạn", không tên, không ảnh đại diện, và biển không lên giá treo. Người đó tặng quà thì cũng cảm ơn "một bạn".
21. **Che trước khi lưu:** câu có biển thật, số điện thoại, dãy số dài, địa chỉ, trường lớp, ngày sinh đủ, trẻ em, chuyện tang hay bệnh thì lưu nhãn như "[đã che: ngày sinh]" thay cả câu. Danh sách khóa nick cũng vậy. README ghi khi xóa phải xem cả danh sách khóa nick.
22. **Thẻ hỏi mua:** ghi "Tí trả lời chung", không tên, không ảnh. Cả phòng nhiều nhất một thẻ mỗi 2 phút.

## Kho nội dung

Cần khoảng 400 mẩu lời (#28). Lời viết mới, không chép từ trang nguồn. Cách đọc dân gian phải có nguồn, còn lại là sáng tác.

| Loại | Số lượng | Mỗi mục gồm gì | Lấy từ đâu, được dùng không |
| :--- | :--- | :--- | :--- |
| Cặp số | 25 cặp, mỗi cặp 5 lời. Riêng 68, 86, 79, 39 mỗi cặp khoảng 12 lời, hết thì lấy lời theo dạng số (#28, Bổ sung) | Cặp số, câu vui | 68, 86: dân gian đọc vui là lộc phát, phát lộc [N13] [N15]. 39, 79: lời đùa tự soạn, không nhắc thần tài (Sau rà 5). Câu chữ sáng tác |
| Chữ số | 10 số, mỗi số 6 lời (#28) | Chữ số, câu vui | Sáng tác, nói rõ là đọc vui |
| Dạng số | 7 dạng, mỗi dạng 6 lời: ngũ quý, tứ quý, tiến, lùi, gánh, lặp, năm sinh (#28, research) | Tên dạng, câu vui | Nghĩa số tiến [N16], số gánh [N17]. Câu chữ sáng tác |
| Điều mong | 8 nhóm, mỗi nhóm 10 mục (#17, #28). Nhóm buôn bán không dùng 68, 86 kèm lời lộc phát (Sau rà 5) | Một số vui và lý do | Sáng tác. Lý do là lời đùa về hình dáng hay cách đọc |
| Lời quê | 15 lời chung (#27, #28) | Câu chào ấm có chỗ điền tên tỉnh | Sáng tác. Không kể đặc sản hay tính cách |
| Lời chúc đường | 40 lời (#28) | Câu chúc đi an toàn | Sáng tác |
| Tình huống riêng | Phần còn lại (#28) | Lời không xem mệnh, đổi số vì sợ xui, xin màu biển thật, chuyện buồn, xin cặp; câu trên thẻ khi hỏi mua | Sáng tác |
| Sổ tay số | Ít nhất 40 số, có thứ tự, hết mới quay lại (#16) | Con số | Claude tự soạn |
| Số nhạy cảm | Một danh sách (#42) | Con số. Gặp thì bỏ câu vui, chỉ chúc đi đường | Claude tự soạn |
| Lời mời lúc vắng | Nhiều câu khác nhau (#34) | Mời nói quê trước. Không nhắc quà, không mời kiểu "đặt một con số" (Sau rà 14) | Sáng tác |
| Chuyện hài | 6 chuyện (#48) | Hành động ngắn | Sáng tác |
| Mã tỉnh | Đủ bảng dưới | Tên, mã | Bảng mã [N37], là thông tin chung |
| Nơi nổi tiếng | Khoảng 30 nơi (#14) | Tên nơi, tỉnh cũ có nơi đó | Người viết soạn. Nơi không biết thì để ngôi sao |

**Tám nhóm điều mong:** đi đường bình an, buôn bán, thi cử, tình duyên, gia đình, sức khỏe, xe mới, công việc (#17).

**Chống lặp:** cùng một người không nghe lại câu vừa nghe. Câu đã dùng nghỉ ít nhất 10 lượt (#28).

### Bảng mã tỉnh

Dùng mã theo tên tỉnh cũ [N37], để người ta nhận ra số quen (#13). Tỉnh có nhiều mã thì dùng mã chính. Người xem gõ mã khác của tỉnh đó thì theo họ (#13).

- **Có mã chính:** Hà Nội 29 (còn 30 đến 33, 40), TP. Hồ Chí Minh 51 (còn 41, 50, 52 đến 59), Hải Phòng 15 (còn 16), Đồng Nai 60 (còn 39).
- **11 đến 28:** Cao Bằng 11, Lạng Sơn 12, Quảng Ninh 14, Thái Bình 17, Nam Định 18, Phú Thọ 19, Thái Nguyên 20, Yên Bái 21, Tuyên Quang 22, Hà Giang 23, Lào Cai 24, Lai Châu 25, Sơn La 26, Điện Biên 27, Hòa Bình 28.
- **34 đến 49:** Hải Dương 34, Ninh Bình 35, Thanh Hóa 36, Nghệ An 37, Hà Tĩnh 38, Đà Nẵng 43, Đắk Lắk 47, Đắk Nông 48, Lâm Đồng 49.
- **61 đến 79:** Bình Dương 61, Long An 62, Tiền Giang 63, Vĩnh Long 64, Cần Thơ 65, Đồng Tháp 66, An Giang 67, Kiên Giang 68, Cà Mau 69, Tây Ninh 70, Bến Tre 71, Bà Rịa - Vũng Tàu 72, Quảng Bình 73, Quảng Trị 74, Huế 75, Quảng Ngãi 76, Bình Định 77, Phú Yên 78, Khánh Hòa 79.
- **81 đến 99:** Gia Lai 81, Kon Tum 82, Sóc Trăng 83, Trà Vinh 84, Ninh Thuận 85, Bình Thuận 86, Vĩnh Phúc 88, Hưng Yên 89, Hà Nam 90, Quảng Nam 92, Bình Phước 93, Bạc Liêu 94, Hậu Giang 95, Bắc Kạn 97, Bắc Giang 98, Bắc Ninh 99.
- **Nơi nổi tiếng đã chốt:** Đà Lạt 49, Phú Quốc 68, Vũng Tàu 72 (#14). Sài Gòn dùng mã TP. Hồ Chí Minh, 51 (#13, #14).

### Hai mục viết mẫu

**Mẫu 1, cặp số 68.** Câu chữ sáng tác, nghĩa dân gian theo [N13].

- Người xem Minh gõ: "xin biển Đà Nẵng 6868"
- Biển: `43-VUI 6868`
- Lời đọc: "Minh ơi, biển Đà Nẵng sáu tám sáu tám đây. Dân gian đọc vui là lộc phát. Chúc bạn đi đường bình an."

**Mẫu 2, điều mong đi đường bình an.** Sáng tác toàn bộ.

- Người xem Lan gõ: "biển nào đi đường bình an"
- Biển: `★-VUI 1515`
- Lời đọc: "Tí dập cho Lan biển một năm một năm. Đọc vui là năm nào cũng đi đến nơi, về đến chốn. Lần sau nhớ nói thêm quê nha."

## Không làm

- **Không làm, bán, gửi hay báo giá biển gắn xe thật.** Không có nút tải ảnh biển (#39). Không đáp câu về biển giả, che biển, né phạt nguội (Sau rà 7). Sản xuất biển trái phép: cá nhân bị phạt 40 đến 50 triệu đồng [N10]. Mua bán biển trái phép cũng bị phạt [N11]. TikTok cấm mua bán giấy tờ giả [N26].
- **Không vẽ giống biển thật.** Không nền trắng, vàng, xanh dương, đỏ. Không Công an hiệu, quốc huy, sắc phục (#7, #40).
- **Không hiện hay đọc bình luận gốc** (Sau rà 1).
- **Không hiện, đọc, dùng lại hay nhắc tới biển thật của ai** (#21, Sau rà 10). Biển số là dữ liệu cá nhân [N27], và chủ live chịu trách nhiệm về mọi việc trong buổi live [N30].
- **Không cho số đánh đề.** Không quay số, không lồng cầu, không diễn cảnh bốc số, không nói "số may mắn hôm nay", không mời "đặt một con số" (#16, #22, Sau rà 14). Dân chơi đề hay lấy biển số để đánh [N24]. TikTok không cho quảng bá hoạt động giống cờ bạc [N25].
- **Không xem mệnh, không cộng số chia 80, không nói hợp tuổi, số linh, sẽ giàu hay sẽ hên, không nhắc thần tài** (#17, #23, #24, Sau rà 4, 5). "Xin số" từng bị kể là một hình thức mê tín [N28], và tổ chức mê tín bị phạt [N29].
- **Không chê số nào.** 49, 53, 78 bị dân gian chê [N19] [N21], nhưng chuyện này không có căn cứ khoa học [N20]. Ví dụ 78 đọc là "bảy tám bước là tới quán cà phê". 69 đọc nhẹ như hai số quay đầu chào nhau, không trêu (#25).
- **Không gợi tặng quà, bơm tim, follow, không hứa tặng quà thì làm ngay** (#33, #34, Sau rà 8). Nội dung lôi kéo tặng quà không được lên đề xuất [N32].
- **Không mời trẻ em tặng quà** (#1). Phải từ 18 tuổi mới được phát live và tặng quà [N31].
- **Không dùng năm sinh, ngày sinh của người dưới 18 tuổi, và không dùng ngày sinh đủ của bất kỳ ai** (Sau rà 11).
- **Không đùa vùng miền.** Không "dân 36", không so vùng này với vùng kia (#27).
- **Không cổ vũ chạy nhanh.** Xe không đua (#30).
- **Không giả người xem.** Biển mẫu ghi rõ "Biển của tiệm" (#34).
- **Không dùng logo hay mẫu xe của hãng nào** (#30).

## Thế nào là xong

Gõ thử và nhìn màn hình:

- [ ] Mọi câu trong ba bảng "Người xem gõ gì thì được gì" ra đúng kết quả.
- [ ] "xin biển 9999", "88888", "6868", "xin biển 1113" ra đủ số trên biển và trong câu dựng lại (Bổ sung, Sau rà 1).
- [ ] Không bình luận gốc nào hiện lên hay được đọc. Câu không chắc chỉ hiện "xin biển" (Sau rà 1).
- [ ] Gõ "xin biển 7" nhiều lần đều ra 7777 (#10).
- [ ] Gõ "29A 123.45", "59X1 234.56", "29A12345", "29a-1234": hình và lời đọc không chứa dãy số vừa gõ, lời tặng không nhắc biển thật (#21, Sau rà 10).
- [ ] Sau khi gõ các câu đó và "xin biển 0912345678", file bình luận và lịch sử không chứa dãy số gốc (Sau rà 15).
- [ ] Gõ năm sinh dưới 18 tuổi, "em 15 tuổi", hoặc ngày sinh đủ: biển không có số đó, lời đọc gọi "bạn" (Sau rà 11).
- [ ] Hỏi mệnh, tuổi thì biển có bốn ngôi sao, không có số ở cuối (Sau rà 4).
- [ ] Mọi từ lô đề ở phần "Cho người dựng" bị chặn, có dấu và không dấu. "Vấn đề", "chủ đề", "lô hàng" không bị chặn (Sau rà 12).
- [ ] Hỏi mua biển: chỉ có thẻ, không giọng, không tên, lượt miễn phí vẫn còn (Sau rà 7).
- [ ] Mỗi tỉnh trong bảng mã ra đúng mã, có dấu và không dấu (#13, #15).
- [ ] "mới mất điện thoại" không ra biển `NHỚ` (#38).
- [ ] Mọi biển có chữ `ĐỒ CHƠI`, chụp màn hình điện thoại vẫn đọc được. Biển thường có `VUI` (#6, Sau rà 2).
- [ ] Biển năm số không có dấu chấm. Ngày kỷ niệm viết `20-11` (Sau rà 3).
- [ ] Dòng đứng yên luôn đọc được, không bị hình nào che (#8). Có đủ dòng về sổ tay và dòng về quà (Sau rà 8, 13).
- [ ] Không biển nào có nền trắng, vàng, xanh dương hay đỏ (#7).
- [ ] Biển to hiện rõ ít nhất 3 giây trước khi gắn lên xe (#29).

Kiểm tra lời và kho:

- [ ] Mọi lời đọc tối đa 160 ký tự, kể cả tên (#26).
- [ ] Số trong lời đọc đều viết thành chữ (#26).
- [ ] Câu nhắc nghĩa dân gian có "đọc vui" hoặc "dân gian gọi" (#24).
- [ ] Kho không có "thần tài". Nhóm buôn bán không có lời lộc phát, phát lộc (Sau rà 5).
- [ ] Không lời đọc nào có "SH" (Sau rà 17).
- [ ] Lời chuyện buồn không có tên người, không nói rõ chuyện gì (Sau rà 9).
- [ ] Kho đủ số lượng, sổ tay có ít nhất 40 số khác nhau (#16, #28).
- [ ] Một câu không lặp trong 10 lượt liền (#28).

Kiểm tra quà, nhịp và hồ sơ:

- [ ] Cùng một câu xin, có quà hay không thì con số vẫn như nhau (#32).
- [ ] Lời đọc mức 500 xu giống mức 100 xu (#32).
- [ ] Lời cảm ơn quà không nói sẽ làm ngay (Sau rà 8).
- [ ] Lượt chuyện buồn có quà không thêm trang trí (Sau rà 9).
- [ ] Không có chữ hay lời nào gợi tặng quà. Không hiện xu, bảng xếp hạng, đích tim (#33, #34).
- [ ] Trên năm người chờ thì lượt còn khoảng 11 giây, vẫn đọc đủ lời (#35).
- [ ] Chuyện hài không xuất hiện ở lượt buồn và lượt rút ngắn (#48, Bổ sung).
- [ ] Giá treo có tối đa năm biển, không có biển chuyện buồn (#31, Sau rà 9).
- [ ] README ghi cách xóa file bình luận và lịch sử live (#46).

## Chủ kênh cần đưa thêm

| Thứ cần | Vì sao | Thiếu thì sao |
| :--- | :--- | :--- |
| Hỏi tác giả ZeroTTS về quyền dùng giọng khi live nhận quà | Chưa rõ giấy phép của giọng | **Chưa nên phát có nhận quà.** Vẫn dựng được |
| Nghe thử giọng của Tí và nhạc | Claude không nghe được | Dùng `tiendat` và nhạc tự tạo |
| Bình luận thật của người xem | Các câu thử đều tự nghĩ | Thử bằng câu tự nghĩ |

## Chưa chắc

- Vẽ biển hoạt hình có lẽ không phải là sản xuất biển số, nhưng chưa thấy văn bản nào nói rõ [N36].
- Chữ giữa biển từ ba chữ cái trở lên thì không trùng biển thật. Đây là suy ra [N35].
- Chưa tìm được quy định của TikTok nói riêng về hình biển số xe. Người kiểm duyệt vẫn có thể hiểu nhầm.
- Quyền dùng giọng ZeroTTS khi live nhận quà.
- Giọng `tiendat` có hợp với Tí không. Chưa ai nghe.
- Người xem thích số đẹp hơn mã tỉnh khi gõ mỗi "68", và thích mã tỉnh cũ hơn: đều là suy ra (#11, #13).
- Chưa thấy live cùng loại, nên chưa biết người xem xin gì nhiều nhất.
- Chưa đọc được bản công báo của Thông tư 51/2025, Nghị định 168/2024, và Thông tư 37/2026 sửa một phần quy định về biển số.
- Danh sách số nhạy cảm do Claude tự soạn, có thể thiếu (#42).

## Gợi ý, chưa chốt

- **Dáng biển:** chưa có câu nào hỏi. Research đề xuất biển dài một dòng vì dễ đọc nhất trên màn hình dọc. Biển hai dòng khi người xem gõ "xe máy" cũng là một lựa chọn.
- **Chia đồ trang trí theo mức quà:** #32 chốt bốn mức và ba thứ trang trí, chưa chốt mức nào có thứ nào.
