# Xưởng làm live TikTok

Bạn đưa tên một chủ đề, Claude tìm hiểu, viết kịch bản và dựng thành một buổi live chạy được. Trong live, người xem bình luận để xin một thứ, nhân vật chính làm ra thứ đó trên màn hình rồi đọc lời tặng bằng giọng máy.

**Muốn làm, sửa hoặc phát live bằng Claude:** đọc [HUONG-DAN-SU-DUNG-AGENT.md](HUONG-DAN-SU-DUNG-AGENT.md).

## Đang có gì

| Live | Người xem xin gì | Thư mục | Báo cáo |
| :--- | :--- | :--- | :--- |
| Ông đồ cho chữ | Một chữ hoặc một điều mong | [output/ong-do](output/ong-do/README.md) | [BAO-CAO.md](output/ong-do/docs/BAO-CAO.md) |
| Tiệm biển xe đồ chơi của Tí | Biển số xe đồ chơi | [output/bien-so](output/bien-so/README.md) | [BAO-CAO.md](output/bien-so/docs/BAO-CAO.md) |

Cả hai chạy được trên máy, **chưa thử với phòng TikTok thật**. Đọc mục đầu của báo cáo trước khi phát: ở đó ghi những lỗi còn lại.

## Chạy thử một live

Máy cần có [Bun](https://bun.sh). Mở PowerShell ở thư mục này rồi gõ từng dòng, muốn chạy live kia thì đổi `ong-do` thành `bien-so`:

```powershell
cd output\ong-do
bun install
bun start
```

`bun install` chỉ cần lần đầu. Chờ hiện dòng `[ZeroTTS] Sẵn sàng`, rồi mở:

| Trang | Để làm gì |
| :--- | :--- |
| http://localhost:3100 | Xem live. Khung báo "Có người cần được hỏi han ngay" hiện ở đây |
| http://localhost:3100/admin | Điều khiển: gửi bình luận thử, quà thử, kết nối kênh |
| http://localhost:3100/?obs=1 | Địa chỉ đưa vào OBS, khung 1080 × 1920 |

Muốn tắt thì bấm `Ctrl+C` ở cửa sổ PowerShell.

- **Mỗi lần chỉ chạy một live,** vì cả hai cùng dùng cổng 3100. Muốn chạy hai live cùng lúc thì đổi số ở dòng `PORT` trong file `.env` của một live.
- **Giọng đọc đang mượn từ `D:\ai\Sample\tiktok\Ong-Do-Xin-Chu`.** Đổi tên, dời hoặc xóa thư mục đó thì hai live này mất tiếng. Cách cài giọng riêng: mục **Giọng đọc** trong [template/du-an/khung/README.md](template/du-an/khung/README.md).
- **Đừng mở nhiều trang live cùng lúc,** tiếng sẽ phát hai lần.

## Tải từ GitHub về máy khác

File `.env`, thư mục `data` và kết quả phép thử không có trên GitHub. Máy mới chạy được ngay phần hình; muốn có tiếng thì cài giọng riêng hoặc tạo file `.env` trong thư mục của live, có dòng `TTS_PYTHON=` trỏ tới Python đã cài giọng. Cách làm ở mục **Giọng đọc** trong [template/du-an/khung/README.md](template/du-an/khung/README.md).

## Các thư mục

| Thư mục | Chứa gì | Bạn có cần mở không |
| :--- | :--- | :--- |
| `input/` | Thứ đưa vào: `y-tuong/` (tìm hiểu, hỏi đáp, bản yêu cầu), `kich-ban/`, `danh-sach/` (Excel, CSV) | Có, để đọc và duyệt kịch bản |
| `output/` | Mỗi live một thư mục đầy đủ, chép đi chỗ khác vẫn chạy | Có, để chạy live |
| `template/` | Khuôn dùng chung và công cụ để tạo live mới | Không, trừ khi muốn xem phần kỹ thuật ở [template/README.md](template/README.md) |
| `.claude/` | Skill và agent để Claude Code biết cách làm | Không |

Bình luận và lịch sử của buổi live nằm trong thư mục `data` của chính live đó. Trong đó có tên người xem, nên đừng gửi cho người khác.

## Trước khi phát thật

- **Phải có người đọc bình luận suốt buổi.** Live không nhận ra hết lời tự hại: lần kiểm tra ngày 30/12/2026, trong 25 câu mới nó chỉ báo được 8. Các câu lọt đã được thêm vào, nhưng câu nói kiểu khác vẫn có thể lọt.
- Hỏi tác giả giọng ZeroTTS có cho dùng khi live nhận quà không.
- Nghe thử giọng đọc và nhạc.
- Live ông đồ: nhờ người biết chữ Hán xem lại 45 mục chữ.
- Live biển số: xem lại danh sách số nhạy cảm.

`Ong-Do-Xin-Chu` là bản ông đồ riêng, nằm ngoài thư mục này. Sửa ở đây không làm bản đó đổi theo.
