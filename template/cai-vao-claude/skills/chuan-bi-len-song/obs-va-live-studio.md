# Cài OBS và TikTok LIVE Studio

Ghi lại từ lần cài thật trên Windows, tháng 12/2026. Giao diện hai phần mềm có thể đã đổi.

## Khung dọc trong OBS

1. Menu **Profile → New**, đặt tên theo chủ đề. Hiện bảng cài tự động thì bấm **Cancel**. Đừng nhầm với menu **Scene Collection** bên cạnh.
2. **Settings → Video**: gõ `1080x1920` vào cả **Base (Canvas)** và **Output (Scaled)**. Cả hai dòng phải hiện **Aspect Ratio 9:16**.
3. Thêm nguồn **Browser**: địa chỉ `http://localhost:3100/?obs=1`, rộng `1080`, cao `1920`, tích **Control audio via OBS**.
4. Hình lệch hoặc bị cắt nửa dưới: bấm chuột phải vào **Browser → Transform → Fit to Screen**.

## Đưa hình lên TikTok

| Cách | Điều kiện | Lưu ý |
| :--- | :--- | :--- |
| Phát thẳng từ OBS bằng khóa luồng | Tài khoản được TikTok cấp khóa | Hình nét nhất, không cần camera. **Settings → Stream → Custom** |
| LIVE Studio, nguồn **OBS Virtual Camera** | Tài khoản được dùng camera ảo | Bấm **Start Virtual Camera** trong OBS trước. Không thấy thì mở lại LIVE Studio |
| LIVE Studio, quay cửa sổ hoặc màn hình có Projector của OBS | Luôn dùng được | Đừng thu nhỏ cửa sổ Projector. Có chủ đề phòng đòi phải thêm camera, nút **Phát LIVE** bị mờ |

- Chữ bị ngược: tắt mục lật hoặc phản chiếu trong cài đặt camera của LIVE Studio.
- Giữ LIVE Studio ở khung dọc.

## Tách tiếng live khỏi tiếng Windows

Nhờ vậy vẫn mở được YouTube hay Zalo mà tiếng không lên live. Cần cài [VB-CABLE](https://vb-audio.com/Cable/).

1. **Windows:** loa mặc định vẫn là loa thường. Chọn CABLE ở đây là mọi tiếng của máy sẽ lên live.
2. **OBS:** **Settings → Audio → Advanced → Monitoring Device**, chọn **CABLE Input (VB-Audio Virtual Cable)**, không chọn "CABLE In 16ch".
3. **OBS, khung Audio Mixer:** bật nghe (hình tai nghe) cho nguồn **Browser**.
4. **LIVE Studio:** chọn micro là **CABLE Output (VB-Audio Virtual Cable)**, bật **micro**, tắt **loa**.
5. **Thử:** bấm một lời với cả phòng ở trang quản trị, vạch cạnh **micro** phải nhảy.

Cài như vậy thì ở máy không nghe thấy tiếng live. Muốn nghe thì mở live bằng điện thoại.

Phát thẳng bằng khóa luồng thì không cần VB-CABLE, vì OBS gửi luôn tiếng của nguồn **Browser**. Khi đó tắt **Desktop Audio** trong Audio Mixer.
