# Xưởng làm live TikTok

Nói ý tưởng ở `input/`, dùng khuôn ở `template/`, nhận một live đầy đủ ở `output/`.

| Thư mục | Chứa gì |
| :--- | :--- |
| `input/` | Thứ đưa vào: tìm hiểu và hỏi đáp từng chủ đề (`y-tuong/`), kịch bản (`kich-ban/`), danh sách Excel và CSV (`danh-sach/`) |
| `template/` | Khuôn: dự án mẫu (`du-an/`), công cụ (`cong-cu/`), bài chấm skill (`danh-gia/`), prompt tạo input (`prompt/`), bản cài skill (`cai-vao-claude/`) |
| `output/` | Mỗi live một dự án đầy đủ, ví dụ `output/bien-so/` |
| `.claude/` | Skill và agent cho Claude Code |

Các lệnh bên dưới chạy ở thư mục chứa ba thư mục trên, trừ khi có ghi khác.

## Chạy một live

```powershell
cd output\bien-so
bun install
bun start
```

`bun install` chỉ cần chạy lần đầu. Mở http://localhost:3100/admin để điều khiển, http://localhost:3100/?obs=1 cho OBS.

Muốn đem live đi chỗ khác thì chép cả thư mục `output\bien-so` ra đó rồi chạy y như vậy. Bình luận và lịch sử nằm trong `data\` của chính live đó nên đi theo luôn. Không cần chép `node_modules`.

## Skill và agent cho Claude Code

Mở Claude Code ở thư mục này rồi gõ lệnh, hoặc cứ nói bằng lời thường, Claude tự chọn skill hợp.

| Khi nào | Gõ |
| :--- | :--- |
| Làm một live mới, có hỏi bạn | `/dieu-phoi-live xin quẻ đầu năm` |
| Làm một live mới, tự chạy từ đầu tới cuối | `/dieu-phoi-live tự động xin quẻ đầu năm` |
| Làm tiếp live còn dở | `/dieu-phoi-live chạy tiếp` |
| Chỉ muốn chuẩn bị input, chưa làm live | `/tao-input xin quẻ đầu năm` |
| Sửa live đang có | `/sua-chu-de bien-so gõ "biển đẹp đi bác" mà không hiểu` |
| Sắp phát live | `/chuan-bi-len-song bien-so` |
| Đang live bị trục trặc | `/xu-ly-su-co-live không đọc bình luận` |
| Live xong, muốn biết sót gì | `/phan-tich-buoi-live bien-so` |

### Chỉ biết tên chủ đề cũng làm được

`/dieu-phoi-live` gọi lần lượt các skill và agent dưới đây. Ở chế độ hỏi, bạn trả lời các câu hỏi có sẵn lựa chọn, rồi duyệt kịch bản. Số câu không giới hạn; mệt thì nói "đủ rồi", Claude chốt phần còn lại theo đề xuất.

| Bước | Ai làm | Kết quả, bước 1 đến 5 nằm trong `input/y-tuong/<mã-live>/` |
| :--- | :--- | :--- |
| 1. Tìm hiểu chủ đề | `/research-chu-de` | `RESEARCH.md` |
| 2. Soát lại phần tìm hiểu | `/review-research` | Chỗ cần sửa |
| 3. Hỏi đáp tới khi hết chỗ chưa rõ | `/qa-chu-de` | `HOI-DAP.md`, bảng có cột trạng thái |
| 4. Soát hỏi đáp, chưa đạt thì quay lại bước 3 | `/review-qa` (agent `review-qa-live`) | `ĐẠT` hoặc câu cần hỏi thêm |
| 5. Viết input spec | Agent `viet-spec-live` | `INPUT-SPEC.md` |
| 6. Viết kịch bản, rà chính sách | Agent `viet-kich-ban-live`, `ra-chinh-sach-tiktok` | `input/kich-ban/` |
| 7. Duyệt kịch bản | Bạn | |
| 8. Dựng live | `/tao-live-chu-de` | `output/<mã-live>/` |
| 9. Kiểm tra, sửa lỗi | Agent `kiem-tra-live` | |
| 10. Báo cáo | `/dieu-phoi-live` | `output/<mã-live>/docs/BAO-CAO.md` |

`/tao-input` chỉ chạy năm bước đầu rồi dừng. Tiến độ ghi trong `TRANG-THAI.md` cạnh `RESEARCH.md`, nên tắt máy giữa chừng vẫn làm tiếp được.

**Chế độ tự động** không hỏi và không chờ duyệt: Claude chọn theo đề xuất, ghi lại từng điều đã chọn thay bạn, các bước soát vẫn chạy đủ. Nó không phát live và không kết nối kênh TikTok. Nó chỉ dừng khi chủ đề không có cách làm an toàn, hoặc thiếu thứ chỉ bạn có.

Claude Code còn tự hỏi quyền khi ghi file hay chạy lệnh. Để chạy một mạch, bấm `Shift+Tab` tới khi hiện chế độ **auto** trước khi gõ lệnh; ở bản desktop thì chọn trong menu chế độ quyền ở khung chat. Chế độ này có bộ kiểm tra an toàn chạy ngầm nhưng không bảo đảm tuyệt đối. Đừng dùng `bypassPermissions`, vì chế độ đó bỏ qua gần hết kiểm tra.

Không mở được Claude Code thì chép prompt trong [prompt/TAO-INPUT.md](prompt/TAO-INPUT.md) vào khung chat khác.

Agent là người phụ, làm một việc rồi báo lại. Skill tự gọi chúng; muốn gọi thẳng thì nói "dùng agent kiem-tra-live xem live bien-so".

| Agent | Việc | Sửa file |
| :--- | :--- | :--- |
| `review-qa-live` | Soát bảng hỏi đáp, tìm câu chưa rõ hoặc chưa đủ tốt | Không |
| `viet-spec-live` | Viết input spec từ phần đã chốt | Chỉ `input/y-tuong/` |
| `viet-kich-ban-live` | Soạn kịch bản để bạn duyệt | Chỉ `input/kich-ban/` |
| `ra-chinh-sach-tiktok` | Rà rủi ro theo quy định TikTok và luật | Không |
| `viet-noi-dung-live` | Viết lời chúc, ý nghĩa, lời đọc, từ khóa | Chỉ `chu-de/lib/`, `chu-de/tests/` của live |
| `lam-man-hinh-live` | Vẽ sân khấu, chuyển động, hiệu ứng quà | Chỉ `chu-de/web/` của live |
| `kiem-tra-live` | Soi lỗi trước khi phát | Không |
| `phan-tich-binh-luan` | Tìm bình luận bị sót và nguyên nhân | Không |

**Cài hoặc cập nhật:** mở PowerShell ở thư mục này, chạy `robocopy template\cai-vao-claude .claude /E`, rồi mở lại Claude Code. Lệnh chép đè các file cùng tên trong `.claude/`.

## Bài học từ live thật

[BAI-HOC-LIVE.md](BAI-HOC-LIVE.md) ghi người xem thật cư xử ra sao, phần nào đáng làm trước, và khung còn thiếu gì so với bản ông đồ riêng. Skill và agent đều đọc file này. Có số liệu mới thì sửa ở đó, không phải sửa từng skill.

## Hook: chốt chặn do máy chạy

Hook là đoạn mã Claude Code tự gọi, nên không phụ thuộc vào việc Claude có nhớ lời dặn hay không. Chỉ có hiệu lực khi mở Claude Code ở thư mục này; phiên mở ở `Ong-Do-Xin-Chu` không bị ảnh hưởng. Mã nằm ở `cai-vao-claude/hooks/`, khai báo ở `cai-vao-claude/settings.json`.

| Hook | Lúc nào | Làm gì |
| :--- | :--- | :--- |
| `chan-sua.mjs` | Trước khi Claude ghi file hoặc chạy lệnh | Chặn ghi vào `Ong-Do-Xin-Chu` và `output/<mã-live>/khung/`. Đọc và chép ra thì vẫn được |
| `kiem-truoc-khi-xong.mjs` | Trước khi Claude kết thúc câu trả lời | Live có file chưa lưu vào git thì soát hồ sơ, chạy phép thử nếu code đã đổi. Có lỗi thì trả lại cho Claude |

- Đang mở OBS hoặc TikTok LIVE Studio thì hook không chạy phép thử, chỉ bắt Claude nói rõ là chưa thử.
- Cùng một lỗi chỉ trả lại một lần, mỗi lượt tối đa ba lần. Vì vậy Claude vẫn có thể dừng khi còn lỗi, nhưng phải nói ra.
- Hook chặn lệnh nhận ra các cách ghi file thường gặp, không phải mọi cách. File đã commit thì hook thứ hai không soát nữa.
- Muốn tắt tạm: thêm `"disableAllHooks": true` vào `.claude/settings.local.json`.

## Chấm bộ skill (eval)

Sửa skill xong thì chạy để biết bản mới tốt hơn hay tệ đi. Claude làm năm bài có sẵn đáp án trong một bản sao tạm, máy chấm rồi so với lần trước.

```powershell
bun template\danh-gia\danh-gia.mjs --danh-sach        # xem có bài gì, không tốn hạn mức
bun template\danh-gia\danh-gia.mjs                    # cả bộ
bun template\danh-gia\danh-gia.mjs viet-spec          # một bài
bun template\danh-gia\danh-gia.mjs --ban main         # chấm bản skill ở nhánh main để so
```

- **Tốn hạn mức Claude thật.** Cả bộ hết khoảng 5 phút và lượng dùng tương đương 0,84 USD theo giá API (đo ngày 01/01/2027, model Sonnet). Đừng chạy lúc đang phát live.
- **Đạt hết chưa có nghĩa là bản mới hay hơn.** Lần đầu đạt 28/28, và bản skill cũ (`141ee45`) cũng đạt đủ ở hai bài chạy lại. Hiện bộ này giỏi báo "có gì bị hỏng", chưa đủ khó để phân biệt hai bản đều tốt.
- Claude làm mỗi lần một khác. Một bài tụt một điều chưa chắc là skill tệ đi: chạy lại bài đó với `--lan 3` rồi hãy kết luận.
- Bộ này mới chấm các bước nhỏ: soát hỏi đáp, viết spec, làm tiếp việc dở, sửa cách hiểu bình luận. Chưa chấm việc dựng trọn một live, hình ảnh, giọng đọc, hay lời văn hay dở.
- Claude mắc lỗi mới thì thêm một bài dựng lại đúng lỗi đó vào `danh-gia/bai-thi.mjs`. Kết quả các lần nằm ở `danh-gia/ket-qua.jsonl`.

## Chặn Claude bịa thông tin

Lúc live chạy không có AI tự nghĩ câu trả lời: máy chọn từ kho viết sẵn trong `chu-de/`. Chỗ có thể bịa là lúc Claude làm live, nên có các chốt sau:

- Điều có thật phải nằm trong bảng nguồn của `RESEARCH.md`, kèm link và câu chép nguyên văn từ trang.
- Người viết không được tự ghi `Đã xác minh`. Người soát mở lại trang rồi mới ghi.
- Spec và kịch bản chỉ được dùng ý đã xác minh. Phần tự nghĩ ra thì ghi là sáng tác.
- Báo cáo chỉ ghi "đã thử" khi có kết quả lệnh kèm theo.

Bạn tự kiểm được, không cần tin lời Claude:

```powershell
bun template\cong-cu\kiem-chung.mjs xin-que             # nguồn, hỏi đáp, spec, kịch bản có khớp nhau không
bun template\cong-cu\kiem-chung.mjs xin-que --mo-link   # mở từng link, tìm đúng câu đã trích
bun template\cong-cu\kiem-chung.mjs xin-que --chay      # chạy phép thử, lưu nguyên kết quả
```

Máy biết câu trích có trên trang hay không, chứ không biết trang đó nói đúng hay sai. Điều liên quan tới luật, tín ngưỡng, sức khỏe thì bạn nên tự đọc lại trước khi phát.

## Tự làm, không dùng Claude Code

```powershell
bun template\cong-cu\tao-du-an.mjs xin-que "Xin quẻ đầu năm" input\kich-ban\KICH-BAN-XIN-QUE.md
```

Lệnh này chép khuôn thành `output\xin-que` với nội dung mẫu. Phần cần thay nằm trong `output\xin-que\chu-de`, cách viết ở [HUONG-DAN-THEM-CHU-DE.md](du-an/khung/HUONG-DAN-THEM-CHU-DE.md).

## Sửa khung cho mọi live

Mỗi live giữ một bản khung riêng, nên sửa ở `template\du-an\khung` thì live đã tạo chưa đổi theo. Đưa bản mới vào:

```powershell
bun template\cong-cu\cap-nhat-khung.mjs bien-so      # một live, hoặc ghi đường dẫn nếu đã chép ra ngoài
bun template\cong-cu\cap-nhat-khung.mjs --tat-ca     # mọi live trong output
```

Lệnh không đụng tới nội dung, dữ liệu và `.env` của live. Live nào đã tự sửa khung thì lệnh dừng lại và báo tên file. Đang phát live thì đừng cập nhật.

## Cấu trúc một live

```text
output/bien-so/
├── package.json, bun.lock    # Tên live và thư viện cần cài
├── .env                      # Cài đặt của máy này: Python cho giọng đọc, cổng
├── README.md
├── chu-de/                   # Phần riêng của live: cách hiểu bình luận, nội dung, hình, nhạc
├── khung/                    # Phần chạy chung, chép từ template
├── docs/                     # Kịch bản và tài liệu riêng
└── data/                     # Tự tạo khi chạy: bình luận, lịch sử, giọng đã tạo
```
