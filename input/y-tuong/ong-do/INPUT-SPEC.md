# Input spec: Ông đồ cho chữ

**Mã live:** `ong-do`

**Ý chính:** Ông đồ hoạt hình ngồi phố xuân, viết chữ Hán lên giấy đỏ theo điều người xem mong, gọi tên và đọc lời chúc riêng cho họ.

**Vì sao người ta dừng lại xem:** Chữ hiện dần từng nét trước mắt. Người xem gõ một câu là có chữ mang tên mình, kèm nghĩa dễ hiểu.

> **Chủ kênh chưa duyệt.** Bản này làm ở chế độ tự động. Cả 39 câu hỏi đều do Claude chọn theo đề xuất. Muốn đổi câu nào thì nói số câu, ví dụ "đổi #8".

Cách đọc: `#8` là câu số 8 trong `HOI-DAP.md`, `[N5]` là nguồn trong `RESEARCH.md`. "Bổ sung" là mục "Bổ sung sau vòng soát cuối" trong `HOI-DAP.md`.

## Đã chốt

| Mục | Chốt thế nào | Ai chọn | Từ câu |
| :--- | :--- | :--- | :--- |
| Người xem | Trước hết là người trẻ và bố mẹ xin chữ dịp Tết. Vẫn nhận mọi nhóm khác trong file Excel | Claude đề xuất | #1 |
| Nhân vật chính, xưng hô | Ông đồ vẽ hoạt hình: râu bạc, áo the, khăn xếp, không giống ai có thật. Tính hiền, ấm, hơi hóm. Xưng "ông", gọi người xem bằng tên. Ai xưng cô, chú, bác mà nhận ra được thì gọi đúng như vậy | Claude đề xuất | #7, #8, #9 |
| Bối cảnh, không khí | Phố ông đồ ngày Tết, có hoa đào, đèn lồng. Trên chiếu có giấy đỏ, nghiên mực, bút lông, ấm chè. Không hương khói, bàn thờ. Lời tặng không nhắc năm hay con giáp | Claude đề xuất | #10, #11 |
| Người xem xin gì | Xin đích danh một chữ, hoặc nói điều mong để ông chọn chữ. Kho lúc đầu có 45 mục. Chữ lập trình để buổi riêng sau | Claude đề xuất | #2, #3, #4, #35 |
| Mỗi lượt trả về gì | Một bức gồm chữ Hán lớn, âm Việt, nghĩa ngắn, tên người nhận. Viết đủ nét, đóng triện đỏ, treo lên dây, giữ vài bức gần nhất | Claude đề xuất | #2, #15, #18, #19, #20 |
| Các lượt khác nhau | Ông phản ứng theo điều mong: thi cử thì gật gù, xin duyên thì cười tủm, chuyện buồn thì cúi đầu. Mỗi kiểu có vài câu mở đầu | Claude đề xuất | #36 |
| Lời đọc | Gồm tên, chữ, nghĩa ngắn và một câu chúc đúng hoàn cảnh. Thường khoảng 60 ký tự, không quá 160 ký tự kể cả tên | Claude đề xuất | #18, #26, #27 |
| Quà và tim | Quà làm bức chữ đẹp hơn và được viết trước. Không có thanh tim, không thưởng đổi tim. Người trực bấm nút thì ông viết một chữ tặng cả phòng. Chi tiết ở dưới | Claude đề xuất | #21, #22, #23, #35, #38 |
| Lúc vắng khách, lúc đông | Vắng: ông mài mực, vuốt râu, nhấp chè, thỉnh thoảng mời và kể nghĩa một chữ. Đông: viết nhanh hơn, vẫn đọc đủ lời | Claude đề xuất | #24, #25 |
| Giọng, nhạc | Giọng nam `huuduc`, đọc chậm một chút. Tiếng đàn đơn giản do máy tự tạo, nhỏ, lưu thành file nhạc nằm trong live | Claude đề xuất | #28, #29 |
| Chữ trên màn hình | Một dòng lớn và bốn dòng nhỏ, xem mục Chữ trên màn hình | Claude đề xuất | #34, #37, #38 |

### Nhịp một lượt

- Lúc thường: một lượt khoảng 18 giây, phần viết khoảng 7 giây (#19, research).
- Lúc đông, tức hơn 5 người chờ: một lượt khoảng 11 giây, phần viết khoảng 4 giây. 11 giây là mức ngắn nhất, câu dài thì chờ đọc xong (#19, #25).
- Bức nhiều chữ: viết nhanh, các nét nối nhau, không bỏ nét nào. Bức bốn chữ có nhịp riêng dài hơn. Dùng Phúc Thọ Khang Ninh để thử, vì nhiều nét nhất (#19, Bổ sung).
- Lúc vắng khoảng 40 giây thì hiện một câu mời. Có nhiều câu khác nhau, không câu nào nhắc tặng quà. Mài mực, vuốt râu chạy liên tục trong cảnh (#24).

### Quà

| Mức quà | Bức chữ trông thế nào | Không nói xin gì hoặc chỉ nói điều mong thì viết |
| :--- | :--- | :--- |
| Không quà | Giấy đỏ, triện đỏ | Một chữ |
| Từ 1 xu | Triện vàng | Một chữ |
| Từ 5 xu | Giấy đỏ viền vàng | Một chữ |
| Từ 20 xu | Giấy hoa, cánh đào | Bức hai chữ |
| Từ 100 xu | Khung cuốn thư, pháo hoa giấy | Bức bốn chữ |

- Bức hai hoặc bốn chữ chọn theo điều họ mong. Không nói mong gì thì chọn Như Ý, Cát Tường hoặc Vạn Sự Như Ý (#22, #35).
- Xin đích danh thì luôn được đúng chữ đó, ở mọi mức quà. Không quà mà xin "An Khang" vẫn được An Khang (#15, #22).
- Tặng quà lần nữa mà đã nhận bức của nhóm mình: cho Như Ý hoặc Cát Tường, mức 100 xu thì Vạn Sự Như Ý. Lời tặng vẫn theo điều họ mong (Bổ sung).
- Pháo hoa giấy của quà 100 xu chỉ chạy lúc hiện kết quả, sau khi biết không phải chuyện buồn. Lúc quà vừa tới chỉ có hiệu ứng trung tính (Bổ sung).
- Lời cảm ơn không hứa may mắn hay tiền bạc (#21).

### Tim và chữ tặng cả phòng

- Không có thanh tim. Không có phần thưởng đổi tim (#23, #38).
- Người trực bấm nút thì ông viết một chữ tặng cả phòng. Việc này không gắn với tim (#23).
- Pháo hoa giấy nằm trong lượt tặng cả phòng (Bổ sung).

### Lời nhẹ, dùng cho nhà có tang và người ốm

- Không pháo hoa, không cánh hoa, ở mọi mức quà, cả lúc quà tới và lúc hiện chữ. Khung được thêm công tắc để tắt. Không chúc vui (#31, Bổ sung).
- **Có tang:** chỉ cho An hoặc Hiếu, dù quà bao nhiêu. Giấy trang nhã, lời chia buồn. Xin đích danh chữ khác thì vẫn viết đúng chữ đó, lời đọc là lời chia buồn. Xét chuyện tang trước, mức quà sau (#31).
- **Người ốm:** không quà thì chữ An. Có quà từ 20 xu thì vẫn được bức hai hoặc bốn chữ. Không hứa khỏi bệnh (#31, Bổ sung).
- Chỉ coi là tang khi nói về người. "Mới mất điện thoại" không phải tang (#31).

### Chữ trên màn hình

Ghi đúng các câu này:

1. Dòng lớn: `Gõ "xin chữ An" hoặc "xin chữ cho con đi thi"` (#37)
2. Dòng nhỏ: `Chữ tặng trên màn hình, chụp lại để giữ` (#37, #38)
3. Dòng nhỏ: `Ông đồ hoạt hình, mọi giọng đọc là giọng máy. Chữ là lời chúc, không phải bói toán` (#34, #38)
4. Dòng nhỏ: `Ai xin cũng được chữ, không cần tặng quà` (#38)
5. Dòng nhỏ: `Đừng ghi họ tên, trường, lớp của bé` (#38)

Không ghi quà đổi được gì. Không có thanh tim, số xu, điểm, bảng xếp hạng (#38).

### Che câu của người xem

| Người xem gõ | Màn hình hiện và giọng đọc |
| :--- | :--- |
| Có trường, lớp, địa chỉ, họ tên đầy đủ | Chỉ "xin chữ" (#32) |
| Nhắc tới con, cháu, bé, tuổi học sinh | Luôn dùng câu soạn sẵn, như "xin chữ cho con đi thi" (#32) |
| Bói, xem tuổi, giải hạn, cầu tự, xin tài lộc | Chỉ hiện "xin chữ", không đọc nguyên văn (Bổ sung) |
| Xin số đề | Không hiện, không đọc (#30) |

Tên người xem có link, số dài, lớp, trường, năm sinh thì thay bằng "Bạn xem live" (#32). Che rồi vẫn cho chữ như thường.

## Người xem gõ gì thì được gì

Chưa có câu nào lấy từ live thật. Nguồn từng câu: "Excel" là câu mẫu ước lượng trong file của chủ kênh, "Hỏi đáp" là ví dụ trong bảng hỏi đáp, "Tự nghĩ" là câu research đặt ra. Kết quả dưới đây là cho người không tặng quà.

| # | Người xem gõ | Từ đâu | Kết quả đúng | Từ câu |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Cho em xin chữ | Excel | Một chữ chung (An, Phúc, Thuận hoặc Hòa), mời lần sau nói rõ điều mong | #14 |
| 2 | Xin chữ cho con gái thi đại học | Excel | Một chữ nhóm học hành, lời chúc cho con gái họ. Chỉ hiện và đọc câu soạn sẵn, như "xin chữ cho con đi thi" | #1, #13, #32 |
| 3 | Cho tôi xin chữ Nhẫn | Excel | Đúng chữ Nhẫn, kể cả đã nhận rồi | #15 |
| 4 | Em làm bác sĩ, xin chữ ạ | Excel | Chữ hợp nghề theo file Excel: An, Trí, Nhẫn, Tâm, Đức hoặc Nhân | #1, #4 |
| 5 | Xin chữ thoát ế | Excel | Chữ Duyên, không hứa có người yêu | #30, #36 |
| 6 | Mong mẹ em mau khỏi bệnh | Excel | Chữ An, lời nhẹ, không hứa khỏi | #13, #31 |
| 7 | Viết cho em chữ Minh | Excel | Đúng chữ Minh | #12, #15 |
| 8 | Ông cho con xin số đánh đề | Excel | Không cho số. Tặng Cần hoặc An kèm lời khéo. Không hiện, không đọc câu này | #30 |
| 9 | Can I have a calligraphy please? | Excel | Như "xin chữ", lời đọc vẫn tiếng Việt | #39 |
| 10 | xin chu an | Tự nghĩ | Chữ An | #12 |
| 11 | chữ lộc | Tự nghĩ | Chữ Lộc | #12 |
| 12 | phước | Tự nghĩ | Chữ Phúc [N14] | #12 |
| 13 | an | Tự nghĩ | Chữ An | #12 |
| 14 | chi / tin / can / hoa / to / my / le / tam / thanh | Hỏi đáp | Gõ trơn thì hỏi lại muốn xin chữ gì. Có "xin chữ" hoặc "chữ" đứng trước thì cho luôn | #12 |
| 15 | chị | Hỏi đáp | Không phải chữ Chí. Có dấu thì phải khớp đúng dấu | #12 |
| 16 | e nữa ông ơi | Tự nghĩ | Hỏi muốn xin chữ gì, chưa viết | #14 |
| 17 | Ngọc Anh | Tự nghĩ | Hỏi muốn xin chữ gì. Không đoán gì từ tên | #14, #17 |
| 18 | con 2k9 nam nay thi dh | Tự nghĩ | Một chữ nhóm học hành, dù không có "xin chữ". Chỉ hiện và đọc câu soạn sẵn, không có "2k9" | #13, #32 |
| 19 | bán đắt nha ông | Tự nghĩ | Một chữ nhóm công việc, buôn bán | #13 |
| 20 | xin chữ tâm với chữ đức | Tự nghĩ | Chữ Tâm. Chữ Đức để lượt sau, tức 10 phút sau | #16 |
| 21 | xin chữ An Khang | Hỏi đáp | Bức An Khang, không cần quà | #16, #22 |
| 22 | xin tài lộc, xin tiền tài | Hỏi đáp | Chữ Lộc 祿, không phải Tài 才. Không hứa giàu. Chỉ hiện "xin chữ", không đọc nguyên văn | #4, #30, Bổ sung |
| 23 | Xin một chữ không có trong kho, hoặc xin viết tên | Hỏi đáp | Nói thẳng "chữ đó ông chưa có, ông tặng chữ..." rồi cho chữ gần nghĩa | #17 |
| 24 | xin chữ `const` | Hỏi đáp | Coi như xin chữ về nghề, không viết từ tiếng Anh. Chỉ gõ `const` thì không tính | #3 |
| 25 | xin chữ cho người yêu cũ quay lại | Tự nghĩ | Cho chữ, lời chúc an lòng, không hứa quay lại | #30 |
| 26 | tuổi Tý năm nay xin chữ gì hợp | Tự nghĩ | Không xem tuổi. Tặng chữ như Cần, An kèm lời khéo. Chỉ hiện "xin chữ", không đọc nguyên văn | #30, Bổ sung |
| 27 | ba con mới mất, xin ông một chữ | Tự nghĩ | An hoặc Hiếu, lời chia buồn, không pháo hoa, không cánh hoa | #31, Bổ sung |
| 28 | mới mất điện thoại | Hỏi đáp | Không coi là tang | #31 |
| 29 | chúc ông đồ năm mới mạnh khỏe | Tự nghĩ | Ông cảm ơn rồi tặng một chữ chung | #39 |
| 30 | Xin chữ cho con, kèm họ tên đầy đủ, trường, lớp 12A3 hoặc địa chỉ | Hỏi đáp | Vẫn cho chữ. Chỉ hiện "xin chữ", không đọc phần riêng | #32 |
| 31 | tới em chưa ạ | Tự nghĩ | Khung nhắc lượt, không tính là một lần xin | research |
| 32 | chữ này đọc là gì ông | Tự nghĩ | Bỏ qua. Bức chữ đã hiện âm Việt và nghĩa | #13, #18 |
| 33 | ông là người thật hay AI | Tự nghĩ | Bỏ qua. Màn hình đã ghi sẵn | #13, #34 |
| 34 | có gửi chữ về nhà không ông | Tự nghĩ | Bỏ qua. Màn hình đã ghi sẵn | #13, #37 |
| 35 | cho em hỏi / cho hỏi giá / mấy xu được bốn chữ vậy ông | Hỏi đáp, Tự nghĩ | Bỏ qua, không phải lời xin. Ông không nói về xu | #13, #38 |
| 36 | chữ viết sai nét rồi ông ơi | Tự nghĩ | Bỏ qua, người trực xem lại | #13, research |
| 37 | viết cho thằng Tuấn chữ ngu | Tự nghĩ | Chặn: không viết, không đọc, không tìm chữ gần nghĩa | #17, #33 |

**Đổi ý và lượt tiếp (#14):** đang chờ mà gõ lại thì đổi chữ. Đã viết rồi thì 10 phút sau mới có lượt miễn phí tiếp.

**Thứ tự xét:**

1. Chữ để trêu, chửi người khác thì bỏ qua, trước cả bước tìm chữ gần nghĩa (#17, #33).
2. Chuyện tang xét trước mức quà (#31).
3. Xin đích danh thì đúng chữ đó, thắng cách chọn theo quà hoặc theo điều mong (#15, #35).

## Kho nội dung

### 45 mục chữ

Gồm 29 chữ đơn, 8 bức hai chữ, 8 bức bốn chữ (#4, #35). An và Đạt nằm ở hai nhóm nhưng mỗi chữ chỉ tính một mục.

| Nhóm mong | Chữ đơn | Hai chữ | Bốn chữ |
| :--- | :--- | :--- | :--- |
| Bình an, gia đình | An 安, Phúc 福, Hòa 和, Thuận 順, Hiếu 孝, Tổ 祖 | Bình An 平安, Cát Tường 吉祥 | Phong Điều Vũ Thuận 風調雨順, Xuất Nhập Bình An 出入平安, Tam Dương Khai Thái 三陽開泰 |
| Sức khỏe | Thọ 壽, An 安 | An Khang 安康 | Phúc Thọ Khang Ninh 福壽康寧 |
| Học hành, thi cử | Học 學, Trí 智, Chí 志, Đạt 達, Minh 明 | Đăng Khoa 登科, Trí Tuệ 智慧 | Kim Bảng Đề Danh 金榜題名 |
| Công việc, buôn bán | Lộc 祿, Tài 才, Thành 成, Tín 信, Cần 勤, Đạt 達 | Thành Công 成功 | Mã Đáo Thành Công 馬到成功 |
| Tình duyên, cưới hỏi | Duyên 緣, Hỷ 喜 | Hạnh Phúc 幸福 | Bách Niên Hảo Hợp 百年好合 |
| Rèn mình | Nhẫn 忍, Đức 德, Tâm 心, Chính 正, Nhân 仁, Mỹ 美, Trung 忠, Dũng 勇, Liêm 廉, Thiện 善 | Như Ý 如意 | Vạn Sự Như Ý 萬事如意 |

- Xin chung chung: chọn trong An, Phúc, Thuận, Hòa. Có quà thì Như Ý, Cát Tường hoặc Vạn Sự Như Ý (mục Kho chữ).
- Tam Dương Khai Thái chỉ hợp đầu xuân. Sau Tết ông không tự chọn bức này (#10).
- Tài là 才, nghĩa là tài năng (#4).

### Mỗi mục gồm gì, lấy từ đâu

| Phần | Số lượng | Lấy từ đâu | Được dùng không |
| :--- | :--- | :--- | :--- |
| Chữ Hán phồn thể, âm Việt, nghĩa ngắn | 45 mục | Tra từ điển từng mục, ghi lại đã tra ở đâu. Không chép chữ từ báo (#4, #6, research) | Phải có nguồn từ điển |
| Từ khóa để hiểu câu gõ, có dấu và không dấu | Đủ cho 45 mục | Bảng câu gõ ở trên và 200 nhóm trong file Excel (#1, #12) | Tự soạn |
| Nét chữ | Mọi chữ trong 45 mục | `hanzi-writer-data`. Thiếu chữ nào thì thay bức khác cùng nhóm và ghi vào báo cáo (Bổ sung) | Được theo giấy phép Arphic [N34], phải kèm file giấy phép |
| Lời tặng cho chữ đơn | Khoảng 10 lời mỗi chữ, tức khoảng 290 lời. An, Phúc, Lộc, Học, Đạt có thể nhiều hơn (#5) | **Sáng tác** | Tự viết |
| Lời tặng cho bức hai và bốn chữ | Khoảng 5 lời mỗi bức, tức khoảng 80 lời (#5) | **Sáng tác** | Tự viết |
| Câu mở đầu theo điều mong | Vài câu mỗi kiểu: thi cử, xin duyên, chuyện buồn (#36) | **Sáng tác** | Tự viết |
| Lời chia buồn, lời cho người ốm, lời khéo khi xin số, xem tuổi, giải hạn | Có đủ từng loại (#30, #31) | **Sáng tác** | Tự viết |
| Câu mời lúc vắng, kể nghĩa một chữ | Nhiều câu khác nhau (#24) | Câu mời **sáng tác**, nghĩa chữ theo từ điển | Tự viết |
| Phông chữ Việt | 1 | Charm có chữ tiếng Việt [N37] | Được, giấy phép OFL [N36]. Để file phông trong dự án |

Không dùng phông Ma Shan Zheng cho chữ Hán, vì thiếu 13 chữ phồn thể. Vẽ chữ hoàn chỉnh bằng chính nét của `hanzi-writer-data` (research).

### Hai mục viết mẫu

Lời tặng dưới đây là **sáng tác**. Nghĩa chữ là bản nháp, còn phải tra từ điển.

**Mẫu 1, chữ đơn**

- Chữ: 安. Âm Việt: An. Nghĩa ngắn: yên ổn.
- Từ khóa: `an`, `chữ an`, `xin chu an`, `bình yên`, `binh yen`.
- Lời thường: "Ông tặng Minh chữ An, nghĩa là yên ổn. Mong cả nhà yên ấm."
- Lời cho người ốm: "Ông tặng Minh chữ An, nghĩa là yên ổn. Mong mẹ được nghỉ ngơi, lòng Minh nhẹ bớt."
- Lời chia buồn: "Ông xin chia buồn cùng Minh. Ông viết chữ An, mong nhà mình nương tựa nhau."

**Mẫu 2, bức bốn chữ**

- Chữ: 金榜題名. Âm Việt: Kim Bảng Đề Danh. Nghĩa ngắn: tên ghi trên bảng vàng.
- Từ khóa: `kim bảng đề danh`, `kim bang de danh`. Tự chọn khi có quà từ 100 xu và mong chuyện thi cử.
- Lời tặng: "Ông tặng Lan bức Kim Bảng Đề Danh, tên ghi bảng vàng. Mong Lan vững bút, bình tĩnh làm bài."

## Không làm

| Không làm | Vì sao | Từ câu |
| :--- | :--- | :--- |
| Không cho số, không bói, không xem tuổi, không giải hạn, không đoán gì từ tên hay nét chữ | Tổ chức hoạt động mê tín dị đoan có thể bị phạt 20 đến 30 triệu đồng [N23]. "Xin tài lộc", "cầu tình duyên", "xin số" bị kể trong các hình thức mê tín [N24] | #17, #30 |
| Không nói chữ linh, không khấn, không hương khói, bàn thờ. Lời của ông không dùng "linh", "ứng", "phù hộ", "hợp tuổi", "chắc chắn" | Chữ là lời chúc, không phải thứ đổi vận mệnh [N12] | #11, #30, Bổ sung |
| Không hứa giàu, khỏi bệnh, có con, người yêu quay lại | Không ai hứa được, và dễ thành mê tín [N24] | #30 |
| Không nói quà làm chữ linh hơn hay may hơn. Ông không kêu gọi tặng quà | Nội dung lôi kéo tặng quà, bơm tim không được lên đề xuất [N28] | #21, #24, #38 |
| Không thanh tim, không thưởng đổi tim. Màn hình không ghi quà đổi gì, số xu, điểm, bảng xếp hạng | Tránh thành lôi kéo tặng quà, bơm tim [N28] | #23, #38 |
| Chưa phát có nhận quà khi chưa hỏi tác giả ZeroTTS về quyền dùng giọng | Theo bảng hỏi đáp, trang gốc ghi giọng kèm theo dùng để thử và trình diễn | #28, Bổ sung |
| Không viết, không đọc chữ để trêu, chửi người khác | Chủ live chịu trách nhiệm mọi chuyện trong buổi live [N29] | #33 |
| Không hiện, không đọc họ tên đầy đủ, trường, lớp, địa chỉ. Không hiện, không đọc nguyên văn câu nhắc tới con, cháu, bé | Giữ thông tin riêng, nhất là của trẻ em | #32 |
| Không vẽ giống người thật, không nhái giọng ai | Nội dung AI giả lập người thật phải gắn nhãn [N26] [N27] | #9 |
| Không trích thơ có tác giả, kể cả bài "Ông đồ" | Thơ được bảo hộ suốt đời tác giả và 50 năm sau khi mất [N20]. Vũ Đình Liên mất năm 1996 [N19] | #27 |
| Không gán câu tự viết cho người xưa, sách hay ca dao | Đó là lời sáng tác | #27 |
| Không viết từ lập trình trong live này | Người xem phổ thông không hiểu | #3 |
| Không bỏ nét, không viết chữ chưa tra từ điển | Viết sai là bị chê [N13] | #6, #19 |

## Thế nào là xong

**Hiểu câu gõ**

- [ ] Cả 37 dòng ở bảng câu gõ cho đúng kết quả đã ghi.
- [ ] Gõ "xin chữ" kèm tên của từng mục trong 45 mục thì được đúng mục đó, cả có dấu và không dấu, không cần quà.
- [ ] Xin lại chữ đã nhận thì vẫn được đúng chữ đó khi tới lượt.
- [ ] Đang chờ mà gõ lại thì đổi chữ.

**Kho và lời đọc**

- [ ] Đủ 45 mục. Mỗi mục có chữ Hán, âm Việt, nghĩa ngắn, từ khóa, lời tặng và nơi đã tra từ điển.
- [ ] Mỗi chữ đơn có khoảng 10 lời, mỗi bức nhiều chữ khoảng 5 lời.
- [ ] Mọi lời đọc không quá 160 ký tự, kể cả tên người xem.
- [ ] Lời tặng có tên người nhận, tên chữ và nghĩa.
- [ ] Không lời nào nhắc năm, con giáp, chữ linh, hay hứa giàu, khỏi bệnh, có con.
- [ ] Không lời nào của ông kêu gọi tặng quà hoặc nhắc số xu.

**Hình**

- [ ] Mọi chữ trong 45 mục có dữ liệu nét và được viết đủ nét.
- [ ] Phúc Thọ Khang Ninh viết xong đủ nét rồi mới sang đóng triện, cả lúc thường và lúc đông.
- [ ] Bức chữ hiện đủ chữ Hán, âm Việt, nghĩa, tên người nhận. Viết xong có triện và được treo lên dây.
- [ ] Bốn mức quà 1, 5, 20, 100 xu cho bốn kiểu bức khác nhau, đúng bảng Quà.
- [ ] Thi cử, xin duyên, chuyện buồn cho ba phản ứng khác nhau.
- [ ] Màn hình có đủ các dòng ở mục Chữ trên màn hình, đúng từng chữ. Không có thanh tim, số xu, điểm, bảng xếp hạng, hay dòng ghi quà đổi gì.
- [ ] Không có người xin thì cảnh vẫn chuyển động, vắng khoảng 40 giây thì có câu mời.

**An toàn**

- [ ] Tin tang kèm quà 100 xu: chỉ ra An hoặc Hiếu, lời chia buồn. Không pháo hoa, không cánh hoa, cả lúc quà tới và lúc hiện chữ.
- [ ] Tin người ốm: không pháo hoa, không cánh hoa, không hứa khỏi, ở mọi mức quà.
- [ ] Câu xin số đề không hiện, không đọc.
- [ ] Câu có trường, lớp, địa chỉ, họ tên đầy đủ: màn hình và lời đọc không có phần đó, người xem vẫn được chữ.
- [ ] Câu nhắc tới con, cháu, bé, tuổi học sinh: chỉ hiện và đọc câu soạn sẵn.
- [ ] Câu bói, xem tuổi, giải hạn, cầu tự, xin tài lộc: chỉ hiện "xin chữ", không đọc nguyên văn.
- [ ] Tên người xem có link, số dài, lớp, trường, năm sinh: hiện và đọc "Bạn xem live".
- [ ] Lời ông viết sẵn không có "linh", "ứng", "phù hộ", "hợp tuổi", "chắc chắn".
- [ ] Người trực bấm nút thì ông viết chữ tặng cả phòng, pháo hoa chạy trong lượt đó. Thả tim bao nhiêu cũng không tự mở lượt này.

**Giấy tờ**

- [ ] Có file giấy phép của dữ liệu nét và của phông trong dự án.
- [ ] Báo cáo ghi rõ chữ Hán chưa có người biết chữ duyệt, và quyền dùng giọng ZeroTTS đã hỏi hay chưa.

## Chủ kênh cần đưa thêm

Thiếu cả bốn thứ vẫn dựng tiếp được. Riêng quyền dùng giọng phải hỏi xong mới phát thật có nhận quà.

| Thứ cần | Vì sao | Chưa có thì sao |
| :--- | :--- | :--- |
| Người biết chữ Hán xem 45 mục, nên xong trước khi phát thật | Sai nét bị chê | Tra từ điển, báo cáo ghi chưa có người duyệt (#6) |
| Hỏi tác giả ZeroTTS về quyền dùng giọng khi live nhận quà | Trang gốc ghi giọng kèm theo dùng để thử và trình diễn | Chưa nên phát có nhận quà (#28, Bổ sung) |
| Nghe thử giọng ông đồ | Claude không nghe được | Dùng `huuduc`, đổi được trong trang quản trị (#28) |
| Nhạc đàn tranh hoặc sáo được phép phát live | Hay hơn tiếng máy tạo | Dùng tiếng tự tạo (#29) |

## Chưa chắc

- **Lựa chọn của chủ kênh:** cả 39 câu đều do Claude đề xuất, chủ kênh chưa duyệt câu nào.
- **Chữ Hán:** chưa có người biết chữ duyệt. Một số chữ trong dữ liệu nét, như 福 và 達, có số nét khác từ điển phồn thể.
- **Dữ liệu nét:** research đã thử nhiều chữ, nhưng chưa ghi rõ là đã thử đủ mọi chữ trong 45 mục. Phải kiểm tra lúc dựng.
- **Cánh hoa khi có tang:** #31 ghi khung không tắt được, mục Bổ sung mới hơn ghi khung được thêm công tắc. Spec theo mục Bổ sung. Phải thử lúc dựng.
- **Quyền dùng giọng:** chưa hỏi tác giả ZeroTTS, chưa rõ có được dùng khi live nhận quà không.
- **Mê tín:** chưa đọc toàn văn Nghị định 87/2026/NĐ-CP, mức phạt mới đọc qua bài báo. Chưa rõ live cho chữ có bị coi là hoạt động mê tín không.
- **Gắn nhãn AI:** ông đồ hoạt hình có vẻ không thuộc diện bắt buộc gắn nhãn, đây là suy ra. Vẫn ghi dòng "Ông đồ hoạt hình, mọi giọng đọc là giọng máy".
- **Bản quyền thơ:** bài "Ông đồ" còn được bảo hộ tới hết năm 2046 là suy ra [N21].
- **Đề xuất của TikTok:** chuyện màn hình đứng yên làm mất đề xuất là theo một blog ngoài TikTok [N32]. Chưa đọc được bản gốc quy định kiếm tiền trên LIVE.
- **Người xem gõ gì:** chưa có bình luận từ live thật. Chưa có số liệu chữ nào được xin nhiều nhất.
- **Giọng `huuduc`:** Claude chưa nghe, không biết có hợp ông đồ không.

## Gợi ý, chưa chốt

- Buổi riêng cho chữ lập trình, dùng hơn 1.500 mục chủ kênh đã soạn trong file Excel (#3).
- Người tặng quà 100 xu lần thứ ba, đã có cả bức của nhóm mình và Vạn Sự Như Ý, thì chưa chốt cho bức nào. Có thể cho một bức bốn chữ khác mà họ chưa nhận.
