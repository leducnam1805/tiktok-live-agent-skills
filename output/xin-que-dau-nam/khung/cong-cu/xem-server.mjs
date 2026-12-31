/**
 * Xem live đang chạy có ổn không: chủ đề, giọng đọc, kết nối TikTok, bình luận gần nhất.
 * Chỉ đọc trạng thái, dùng được cả lúc đang phát. Chạy: bun khung/cong-cu/xem-server.mjs [cổng]
 */
const port = process.argv[2] || process.env.PORT || 3100;
const url = `http://localhost:${port}`;
const time = (ms) => new Date(ms).toLocaleTimeString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
const get = (route) => fetch(`${url}${route}`, { signal: AbortSignal.timeout(5000) }).then((res) => {
  if (!res.ok) throw new Error(`${route} trả về ${res.status}`);
  return res.json();
});

const VOICE = {
  ready: 'sẵn sàng', starting: 'đang khởi động', loading: 'đang tải mô hình, chờ thêm',
  disabled: 'ĐANG TẮT, do biến DISABLE_ZEROTTS_WORKER', stopped: 'KHÔNG CHẠY, thường do TTS_PYTHON sai hoặc chưa cài', error: 'BỊ LỖI, xem cửa sổ chạy server'
};

function room({ connected, connecting, username, viewerCount, connectedAt, droppedAt, endedAt, lastError }) {
  if (connected) return `đã nối @${username} từ ${time(connectedAt)}, ${viewerCount} người xem`;
  const why = lastError ? ` Lỗi gần nhất: ${lastError}` : '';
  if (connecting) return `đang nối @${username}.${why}`;
  if (endedAt) return `buổi live đã kết thúc lúc ${time(endedAt)}`;
  if (droppedAt) return `MẤT KẾT NỐI từ ${time(droppedAt)}.${why}`;
  return `CHƯA KẾT NỐI kênh nào.${why}`;
}

try {
  const [theme, state] = await Promise.all([get('/api/theme'), get('/api/state')]);
  console.log([
    `Chủ đề: ${theme.name} (${theme.id})`,
    `TikTok: ${room(state.tiktok)}`,
    `Giọng ${theme.host.name}: ${state.tts.voice}, nhịp ${state.tts.pace}, ${VOICE[state.tts.status] ?? state.tts.status}`,
    `Giọng người xem: ${state.settings.viewerVoiceOn ? 'bật' : 'tắt'}`,
    `Giả lập đông người xem: ${state.settings.autoSim ? 'ĐANG BẬT, tắt trước khi lên sóng' : 'tắt'}`,
    `Đã cho từ đầu buổi: ${state.given}`
  ].join('\n'));
} catch (err) {
  console.error(`Không gọi được server ở ${url}: ${err.message}\nServer chưa chạy, hoặc đang chạy ở cổng khác.`);
  process.exitCode = 1;
}
