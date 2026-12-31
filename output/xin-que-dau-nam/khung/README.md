# Khung live

Phần chạy chung của mọi live: kết nối TikTok, hàng chờ, giọng đọc, quà, lọc bình luận, khóa nick và lưu lịch sử. Nội dung và hình ảnh riêng nằm ở `chu-de/`, cách viết xem [HUONG-DAN-THEM-CHU-DE.md](HUONG-DAN-THEM-CHU-DE.md). Đường dẫn và lệnh bên dưới tính từ thư mục của live.

Thư mục `khung/` này được chép từ `template/du-an/khung` lúc tạo live. Nên sửa ở bản gốc rồi chạy `cap-nhat-khung.mjs`, để live nào cũng được sửa.

## Cài đặt và chạy

Cần [Bun](https://bun.sh/) từ 1.1.

```powershell
bun install
bun start
```

| Trang | Địa chỉ |
| :--- | :--- |
| Màn hình live và bảng điều khiển | http://localhost:3100 |
| Nguồn cho OBS (Browser Source `1080 × 1920`) | http://localhost:3100/?obs=1 |
| Quản trị và thử lệnh RPC | http://localhost:3100/admin |

Cổng mặc định là `3100`, đổi ở dòng `PORT` trong file `.env`. Muốn mở hai live cùng lúc thì mỗi live một cổng. Mỗi live chỉ mở một màn hình tại một thời điểm, vì mỗi trang tự xếp hàng và tự phát tiếng.

### Giọng đọc

**Dùng lại Python đã cài giọng đọc:** ghi đường dẫn vào dòng `TTS_PYTHON` trong file `.env`, dùng dấu `/`.

```text
TTS_PYTHON=D:/ai/Sample/tiktok/Ong-Do-Xin-Chu/.venv/Scripts/python.exe
```

**Cài riêng cho live này:** cần Python 3.11 đến 3.14 (bản 3.15 chưa cài được trên Windows) và [`uv`](https://github.com/astral-sh/uv). Cài xong thì xóa dòng `TTS_PYTHON`.

```powershell
uv venv --python 3.12 .venv
uv pip install --python .venv\Scripts\python.exe -r khung\requirements.txt
```

Trên macOS và Linux, đường dẫn Python là `.venv/bin/python`.

### Biến môi trường

Ghi trong file `.env`, hoặc đặt trong cửa sổ lệnh trước khi chạy.

| Biến | Tác dụng |
| :--- | :--- |
| `PORT` | Cổng, mặc định `3100` |
| `DATA_DIR` | Nơi lưu dữ liệu, mặc định `data/` |
| `TIKTOK_USER` | Tự kết nối kênh này khi khởi động |
| `DISABLE_TIKTOK_AUTOCONNECT=1` | Không tự kết nối |
| `TTS_PYTHON` | Đường dẫn Python đã cài ZeroTTS |
| `DISABLE_ZEROTTS_WORKER=1` | Chạy không có giọng đọc, lời vẫn hiện thành chữ |
| `HOST_PACE` | Nhịp đọc mặc định, `0.8` đến `1.1`. Nhịp đã lưu ở trang quản trị được ưu tiên hơn |
| `TTS_CACHE_MB` | Dung lượng tối đa của giọng đã tạo trong `data/tts-cache/`, mặc định `1024` |

## Kiểm tra

```bash
bun test          # tất cả
bun test chu-de   # chỉ nội dung của live này
```

`khung/tests/chu-de.test.js` kiểm tra những điều live nào cũng phải đạt, ví dụ lời đọc không quá dài.

```bash
bun khung/cong-cu/thu-binh-luan.mjs "xin ..."   # live hiểu gì, đọc câu nào, không cần mở live
bun khung/cong-cu/phan-tich-buoi.mjs            # tóm tắt buổi live mới nhất
bun khung/cong-cu/xem-server.mjs                # giọng và kết nối TikTok có ổn không
node khung/cong-cu/chup-live.mjs "xin ..."      # chụp màn hình lúc diễn, cách cài ở đầu file
```

## Lọc bình luận và khóa nick

Bình luận được lọc theo [Nguyên tắc cộng đồng của TikTok](https://www.tiktok.com/community-guidelines), vì người phát live chịu trách nhiệm cả về những gì công cụ hiện và đọc lên. Danh sách từ nằm trong `khung/lib/moderation.cjs`.

| Loại | Xử lý |
| :--- | :--- |
| Lời tục, tình dục; chửi bới, xúc phạm; thù ghét, kỳ thị; đe dọa | Không cho, không đọc, và khóa nick ngay từ lần đầu |
| Quảng cáo cờ bạc, hàng cấm, lừa đảo; từ có nhiều nghĩa như "vl" | Bỏ qua bình luận, không khóa. "Xin chữ cho chồng bỏ lô đề" vẫn được nhận |
| Link, số điện thoại | Vẫn nhận lời xin nhưng không hiện, không đọc bình luận |
| Lời tuyệt vọng, kể cả khi kèm lời tục | Không khóa, báo người trực live |

- Nick bị khóa thì bình luận, tim, follow không còn tác dụng và tên không lên bảng vàng. Quà của họ vẫn được cảm ơn và được một lượt chung, vì họ đã trả tiền.
- Xem, khóa tay và mở khóa ở trang quản trị, mục **Nick bị khóa**. Danh sách lưu trong `data/nick-bi-khoa.json`, giữ qua các buổi live.
- Chủ kênh không bị khóa. Lời thử ở trang quản trị chỉ báo kết quả, không khóa ai.
- Phần mềm chỉ đọc được phòng live, không đuổi được người khỏi phòng. Việc đó làm trong ứng dụng TikTok: bấm vào bình luận hoặc tên người đó rồi chọn **Chặn**, hoặc thêm từ khóa trong **Cài đặt bình luận** của phòng live.

## JSON-RPC 2.0 (`POST /rpc`, `ws://localhost:3100/ws`)

```bash
curl -X POST http://localhost:3100/rpc \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"live.comment","params":{"user":"Minh","comment":"xin chữ thi đỗ"}}'
```

| Lệnh | Tham số và tác dụng |
| :--- | :--- |
| `live.getState` | Trạng thái buổi live |
| `live.comment` | Như một bình luận (`user`, `uniqueId`, `comment`) |
| `live.gift` | Như một món quà (`user`, `coins`, `giftName`, `comment`) |
| `live.give` | Cho ngay, không tính giới hạn 10 phút (`user`, `comment`, `coins`) |
| `live.like`, `live.social` | Thả tim (`user`, `count`), follow hoặc chia sẻ (`user`) |
| `live.announce` | Lời với cả phòng (`kind` do chủ đề khai báo) |
| `live.newSession` | Xóa bảng xếp hạng, thứ vừa cho và thanh tim |
| `live.updateSettings` | `musicVolume`, `ttsVolume`, `ttsVoice`, `ttsPace`, `viewerVoiceOn`, `viewerVoicesOff` |
| `live.speak`, `live.ttsStatus` | Đọc một câu (`text`, `voice`, `pace`, `broadcast`), trạng thái giọng |
| `live.blockedUsers`, `live.lockUser`, `live.unlockUser` | Xem, khóa, mở khóa nick (`uniqueId`) |
| `live.connect`, `live.disconnect` | Kết nối kênh (`username`), ngắt |
| `live.setAutoSim` | Giả lập đông người xem (`enabled`) |

## File bình luận theo buổi (`data/binh-luan/`)

Mỗi buổi live có một file mở được bằng Excel, đặt theo giờ Việt Nam lúc live bắt đầu kết nối, ví dụ `data/binh-luan/2026/12/2026-12-28_20h05.csv`. Bình luận được ghi vào file sau khoảng 2 giây. Bình luận thử và giả lập không được ghi.

| Cột | Nội dung |
| :--- | :--- |
| Thời gian, Tên người xem, ID TikTok, Bình luận | Bình luận nguyên văn |
| Live hiểu | `Hiểu rõ`; `Chỉ nói xin chữ`; `Không rõ xin chữ gì` (xin chữ kèm điều live chưa hiểu); `Bỏ qua, có vẻ đang xin`; `Giơ tay, chưa nói chữ gì`; `Trò chuyện`; `Cần quan tâm` (lời tuyệt vọng); `Bị lọc` |
| Điều mong, Đối tượng | Live xếp người xin vào nhóm nào |
| Chữ đã cho, Ghi chú | Chữ miễn phí ông đồ đã tặng cho bình luận đó, hoặc lý do chưa cho |

Muốn cải thiện live thì lọc cột **Live hiểu** lấy các dòng không rõ và các dòng bỏ qua mà có vẻ đang xin, rồi thêm từ khóa trong chủ đề. Tên cột và nhãn đổi theo cách gọi của chủ đề; bảng trên là của ông đồ.

### Live đã đọc gì (`..._da-doc.csv`) và bảng đối chiếu (`..._doi-chieu.csv`)

Hai file nằm cạnh file bình luận của cùng buổi, được viết lại mỗi 10 giây khi có thay đổi.

- `..._da-doc.csv`: mọi câu live đã đọc, theo thứ tự đọc: giờ, loại câu, đọc cho ai, nguyên văn, đã đọc hay phải bỏ và vì sao. Lưu trong bảng `spoken` của `live-history.sqlite`.
- `..._doi-chieu.csv`: mỗi bình luận một dòng. **Kết quả** là `Đã đọc`, `Chưa đọc`, `Đang chờ` hay `Không tính`, kèm **Nguyên nhân**, giờ đọc và câu đã đọc lên.

Kết quả do màn hình live báo về khi câu phát hết. Buổi live trước khi có tính năng này thì không có hai file.

Đang live mà mở file bằng Excel thì file bị khóa; đóng Excel lại, server tự ghi bù những dòng còn thiếu. File có tên người xem nên nằm trong `data/`, không lên git.

## Lịch sử live (`data/live-history.sqlite`)

Đang live mà rớt kết nối TikTok thì server tự nối lại sau 2 giây, rồi thưa dần tới mỗi phút, trong 30 phút. Buổi live kết thúc hoặc bấm **Ngắt** thì không nối lại.

Khi đã kết nối một phòng live, server tự ghi mọi sự kiện vào SQLite để phân tích sau. Dữ liệu giả lập và lệnh gọi qua RPC không được ghi.

- `sessions`: mỗi dòng là một phiên live (`room_id`, `username`, `started_at`, `ended_at`). Kết nối lại cùng phiên thì ghi tiếp vào dòng cũ. `ended_at` trống nếu server tắt khi live chưa kết thúc.
- `events`: mỗi dòng là một sự kiện, cột `type` gồm `comment`, `gift`, `like`, `follow`, `share`, `join`, `viewers`. Một chuỗi combo quà là một dòng. `quantity` là số quà, số tim hoặc số người xem; `coins` là tổng xu.
- `turns`: mỗi dòng là một thứ đã cho trong buổi live (`unique_id`, `nickname`, `comment` là điều mong, `wish_group` là nhóm điều mong, `item` là mã của thứ đã cho, `tier` là hạng quà, `coins`, `event_id` là bình luận được nhận, trống nếu là quà, `started_at` và `written_at` là lúc bắt đầu lượt và lúc cho xong; trừ `created_at` là ra thời gian khách chờ).
- Thời gian là mili giây UTC (Unix epoch).

```sql
-- Người tặng nhiều xu nhất trong từng phiên
SELECT session_id, nickname, SUM(coins) AS coins
FROM events WHERE type = 'gift'
GROUP BY session_id, COALESCE(user_id, unique_id) ORDER BY coins DESC;

-- Người xem mong điều gì nhiều nhất
SELECT wish_group, COUNT(*) AS so_luot FROM turns GROUP BY wish_group ORDER BY so_luot DESC;
```

