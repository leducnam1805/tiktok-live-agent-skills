# Báo cáo: live Rút thẻ đầu năm (xin-que-dau-nam)

Ngày chạy: 30/12/2026. Chế độ: tự động. Chủ kênh chưa trả lời câu nào và chưa duyệt kịch bản; mọi lựa chọn dưới đây là Claude đề xuất.

## Còn lỗi gì, đọc trước

**Live chạy được trên máy. KHÔNG nên phát thật khi chưa làm đủ mục "Điều kiện phát thật" trong kịch bản.**

1. **Rủi ro pháp lý chưa chốt.** Điều 20 Nghị định 87/2026/NĐ-CP (ký 27/03/2026, hiệu lực 15/05/2026) phạt 20 đến 30 triệu đồng "tổ chức hoạt động mê tín dị đoan" và buộc nộp lại lợi bất hợp pháp. Điều 320 Bộ luật Hình sự cũng liên quan. Điều 20 nằm ở nhóm "tổ chức lễ hội", chưa thấy định nghĩa "tổ chức" áp vào live hoạt hình. Văn bản gốc Điều 320 chưa mở được (thuvienphapluat trả 403, vbpl.vn không tải). Tôi không phải luật sư: **cần hỏi luật sư một lần trước khi phát.**
2. **Quà đang TẮT** (`acceptGifts: false`) và đã thử ở phía `chu-de/`. Chưa kiểm phía TikTok có tắt được quà không; nếu không tắt được thì rủi ro thu lợi quay lại mức cao.
3. **Bộ 105 thẻ do Claude viết, chưa ai đọc duyệt.** Đã quét bằng máy: không có từ cấm, không số, không tên trường. Máy không bắt được ý nghĩa kém hợp. Vài thẻ nhóm gia đình có việc nhắn hoặc gọi người thân (thẻ dịu thì không).
4. **Giọng, nhạc, chuyển động chưa ai nghe, xem liên tục.** Tôi chỉ xem ảnh tĩnh. Giọng đọc "Rùa Xuân", "quất" có thể bị máy đọc sai.
5. **Máy chỉ so từ khóa, không hiểu nghĩa.** Lời tự hại như "xin quẻ chán đời" nay được thẻ dịu và báo người trực, nhưng câu nói kiểu khác vẫn có thể lọt. **Phải có người ngồi đọc bình luận suốt buổi.**
6. **Quyền dùng giọng ZeroTTS khi live có nhận quà** chưa hỏi tác giả (chỉ cần nếu sau này mở quà).
7. Lỗi nhẹ còn lại: "xin quẻ nhưng đừng bói nhé" không được rút thẻ (cứng); "em có yêu được không", "mình có khỏe không" bị trả "mình không đoán được"; tiếng Anh xin thẻ ("give me a card") chưa hỗ trợ; khung vẫn hiện thẻ báo tim kèm "+N" và thả tim nhỏ, không tắt được từ `chu-de/`; bộ đếm "Hôm nay rùa đã phát N thẻ" lưu trong trình duyệt (OBS xóa bộ nhớ thì về 0), lượt rùa tự rút lúc vắng khách không tính; thẻ chung của rùa ("không đoán điều gì...") chỉ thấy qua tin server gửi, chưa thấy tận mắt trên màn hình vì công cụ chụp không bắt được.
8. Phòng TikTok thật: **chưa thử**.

## Cách mở

`cd output\xin-que-dau-nam`, `bun install`, `bun start`. Trang live http://localhost:3100, trang quản trị http://localhost:3100/admin. Muốn sửa: `/sua-chu-de xin-que-dau-nam ...`. Muốn phát: `/chuan-bi-len-song xin-que-dau-nam` (làm đủ điều kiện ở mục 1 trước).

## Claude đã chọn thay bạn (muốn đổi thì nói câu tương ứng)

| Điều chọn | Vì sao | Muốn đổi, nói |
| :--- | :--- | :--- |
| Hướng "thẻ lời chúc kèm một việc nhỏ", không bói, không số, không quẻ xấu, không hạng | Xin xăm, xin số bị báo luật xếp vào mê tín [N13]; phạt 20 đến 30 triệu [N14] | "đổi hướng làm" |
| Tên trên màn hình "Rút thẻ đầu năm", rùa không bao giờ nói "quẻ", "xăm" | Xa chữ xin xăm mà người gõ "xin quẻ" vẫn được thẻ | "đổi tên thành Xin quẻ" (rủi ro hơn) |
| Nhân vật Rùa Xuân, hiền, ấm, hơi hóm, xưng "mình", giọng nữ `maichi` | Không giống người thật, khác ông đồ | "đổi nhân vật" |
| Cảnh hiên nhà có chậu quất, cành mai, bánh chưng; không đào, đèn lồng, giấy đỏ | Khác live ông đồ cùng mùa Tết | "đổi cảnh" |
| **Quà TẮT, chỉ nhận tim** | Điều 20 khoản 9 buộc nộp lại lợi bất hợp pháp; quà từ người dưới 18 không kiểm được | "mở quà" (cần luật sư và lời tác giả giọng đọc trước) |
| Không số trên thẻ, tên thẻ riêng, 105 thẻ tự viết, 20 thẻ dịu | Số trên thẻ giống xăm đánh số và "xin số" | "thẻ có số" |
| "rút thẻ", "xin thẻ", "xin quẻ" mới rút; "xin xăm", tarot, tử vi, xem hạn, bốc quẻ, gieo quẻ, fortune, lucky: không rút, rùa đáp câu cố định | Cùng lý do mê tín | "cho gõ X cũng rút" |
| Số đề, số may mắn: bỏ qua; "xin lì xì": rùa nói không có lì xì rồi rút thẻ | Không cờ bạc, không hứa tiền | |
| "Chúc mừng năm mới": rùa chúc lại bằng một thẻ chung, không đọc bằng giọng | Khung không cho trả lời bằng giọng mà không tạo lượt | |
| Chuyện buồn, ốm, mất, chán đời, người nhỏ tuổi: thẻ dịu, hiện "Một bạn" | Giống ông đồ, tránh làm đau người đang buồn | |
| Không đếm tim, xu, điểm, bảng xếp hạng; bộ đếm chỉ đếm thẻ đã phát | Rà chính sách | |
| Mỗi người một thẻ miễn phí mỗi 10 phút, không nhận lại thẻ trong 10 thẻ gần nhất | Mặc định của khung | |
| Buổi thử tối đa 15 phút, có người canh | Rà chính sách vòng 2 | |

## Đã thử

| Việc gì | Lệnh | Kết quả (chép nguyên) |
| :--- | :--- | :--- |
| Phép thử cả dự án | `bun template/cong-cu/kiem-chung.mjs xin-que-dau-nam --chay` | `bun test: 137 đạt, 0 hỏng, mã thoát 0. Nguyên văn: output/xin-que-dau-nam/docs/KET-QUA-KIEM-TRA.txt` |
| Bảng nguồn, hỏi đáp, kịch bản khớp nhau | `bun template/cong-cu/kiem-chung.mjs xin-que-dau-nam` | `Bảng nguồn: 18 ý. Chưa xác minh 0, Đã xác minh 15, Suy ra 3, Sai 0. Hỏi đáp: 32 câu, còn mở 0. Không thấy chỗ nào lệch.` |
| Khung template sau khi thêm `acceptGifts` | `bun test` trong `template/du-an` | 61 đạt, 1 hỏng; chạy lại khi chưa sửa gì cũng 1 hỏng (phông chữ chưa cài, có sẵn từ trước) |
| Quà tắt thật: gửi quà Rose và Universe, không có `live.giftReceived`, không có lượt | `chu-de/tests/server.test.js` | đạt |
| Câu rút thẻ, câu cố định, số đề, chuyện buồn, thông tin riêng (80 phép thử) | `chu-de/tests/hieu.test.js` | đạt |
| 105 thẻ: số lượng, từ cấm theo từ nguyên, độ dài lời đọc ≤ 160 với tên 26 ký tự | `chu-de/tests/kho.test.js` | đạt |
| Server thật nối phòng TikTok giả, khoảng 120 câu ở vòng 1 và 48 + 34 câu ở vòng 2 (do agent `kiem-tra-live` chạy) | `thu-binh-luan.mjs`, script tạm ở `data/kt/` | Vòng 1: 1 lỗi nặng, 4 vừa, 3 nhẹ. Đã sửa. Vòng 2: 0 nặng, 0 vừa, 3 nhẹ (2 đã sửa, 1 chấp nhận) |
| Ảnh màn hình | `chup-live.mjs "rút thẻ" "xin thẻ cho cả nhà" "mẹ em nằm viện xin thẻ"`, tôi mở `1-ket-qua.png` và `3-ket-qua.png` | Không cắt chữ, không đè, thẻ dịu hiện "Một bạn", rùa cúi đầu, không cánh hoa |
| Quét chữ "quẻ", "xăm", "bói" trong lời đọc và chữ hiện | grep và phép thử | Chỉ còn trong comment mã, regex, dòng cố định "không phải bói toán", bình luận giả lập |

## Từng bước

| # | Bước | Kết quả |
| :--- | :--- | :--- |
| 1 | Research + soát | 18 ý, 15 đã xác minh; soát sửa 9 lỗi |
| 2 | Hỏi đáp | 32 câu, cả 32 do Claude đề xuất |
| 3 | Soát hỏi đáp | 3 vòng, vòng cuối chỉ còn chỗ Claude tự sửa |
| 4 | Input spec | `input/y-tuong/xin-que-dau-nam/INPUT-SPEC.md` |
| 5 | Kịch bản | `input/kich-ban/KICH-BAN-XIN-QUE-DAU-NAM.md` |
| 6 | Rà chính sách | Vòng 1: 2 rủi ro cao; vòng 2: không còn cao, 8 vừa, đã sửa. Còn mở: văn bản gốc luật, ý kiến luật sư |
| 7 | Duyệt kịch bản | Claude tự duyệt (chế độ tự động), chủ kênh chưa duyệt |
| 8 | Dựng live | `output/xin-que-dau-nam/`. Thêm tùy chọn `acceptGifts` vào khung `template/du-an/khung/` (mặc định `true`, không đổi live khác) |
| 9 | Kiểm tra | 2 vòng `kiem-tra-live`, hết lỗi nặng và vừa |

## Việc nhờ bạn

- Nghe thử giọng và nhạc (tôi không nghe được); nhờ một người đọc 105 thẻ.
- Hỏi luật sư về live hoạt hình tặng lời chúc đầu năm.
- Nếu muốn hiện số hỗ trợ người tuyệt vọng thì đưa số (tôi không tự bịa số).
