import { describe, expect, it } from 'bun:test';
import viewerVoice from '../lib/viewer-voice.cjs';

const { VOICE_GROUPS, guessVoice, pickVoice } = viewerVoice;
const all = (names, voice) => {
  for (const name of names) expect({ name, voice: guessVoice(name) }).toEqual({ name, voice });
};

describe('đoán giọng theo tên người xem', () => {
  it('nhận ra tên nữ và tên nam', () => {
    all(['Ngọc Anh', 'Lan', 'Thảo Vy', 'Khánh Linh', 'Nguyễn Thị Minh', 'Hương Nguyễn', 'Mẹ Bống', 'Thu Hà', 'Bảo Trang 🌸', 'LanAnh95'], 'female');
    all(['Tuấn Anh', 'Hùng', 'Lê Đức Nam', 'Trần Văn Bình', 'Quang Linh', 'Tiến Đạt', 'Chú Tư', 'Gia Bảo', 'Phương Nam'], 'male');
  });

  it('nhận ra tên gõ không dấu khi không lẫn được', () => {
    all(['ngoc anh', 'huong_nguyen'], 'female');
    all(['tuan anh', 'hung.tran'], 'male');
    all(['dung', 'tien', 'thanh'], null); // Dung hay Dũng, Tiên hay Tiến
  });

  it('chọn ngẫu nhiên trong nhóm, tránh giọng ông đồ và giọng người ngay trước', () => {
    const picked = (name, options) => new Set([...Array(200)].map((_, i) => pickVoice(name, options, () => i / 200)));
    expect([...picked('Ngọc Lan')].sort()).toEqual(VOICE_GROUPS.female);
    expect([...picked('Văn Hùng', { except: ['huuduc'], previous: 'giahuy' })].sort()).toEqual(['nhatphong', 'quangminh', 'tiendat']);
    expect(pickVoice('Văn Hùng', { current: 'giahuy', previous: 'giahuy' })).toBe('giahuy');
    expect(pickVoice('Văn Hùng', { voices: ['huuduc', 'tiendat'], except: ['huuduc'], previous: 'tiendat' })).toBe('tiendat');
    expect(pickVoice('Văn Hùng', { voices: ['huuduc'], except: ['huuduc'] })).toBe('');
    expect(pickVoice('Minh')).toBe('');
  });

  it('không đoán tên hai giới, biệt danh và tên shop', () => {
    all(['Minh', 'Linh', 'Hoàng Anh', 'Minh Anh', 'Shop Lan Anh', 'Mẹ và Bé', 'Cô Đơn', 'Nắng Mai', 'user82737', '', '🌸🌸', 'John Smith'], null);
  });
});
