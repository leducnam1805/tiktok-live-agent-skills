import { afterAll, beforeAll, describe, expect, it } from 'bun:test';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { startLive } from '../../khung/tests/fixtures/live-server.mjs';

/** Chạy server thật với chủ đề mẫu và phòng TikTok giả. Thay nội dung chủ đề thì viết lại các phép thử này theo nội dung mới. */
let room;
let live;
let rpc;
let turnsOf;
let waitFor;
beforeAll(async () => {
  room = await startLive();
  ({ live, rpc, turnsOf, waitFor } = room);
});
afterAll(() => room.stop());

describe('khung chạy với chủ đề mẫu', () => {
  it('cho đúng nhóm điều mong, và dùng lời mặc định khi chủ đề không soạn riêng', async () => {
    live('CHAT', 'Minh', { content: 'Xin lời chúc thi tốt' });
    const turn = await waitFor(() => turnsOf('Minh')[0]);
    expect(turn).toMatchObject({ item: { name: 'Học Giỏi' }, tier: 0, ttsIntro: 'Minh nhắn, Xin lời chúc thi tốt.' });
    live('GIFT', 'Minh', { giftId: '1', gift: { name: 'Rose', diamondCount: 1, type: 2 }, repeatCount: 1 });
    const gift = await waitFor(() => turnsOf('Minh')[1]);
    expect(gift).toMatchObject({ coins: 1, item: { name: 'Học Giỏi' }, ttsIntro: 'Cảm ơn Minh đã tặng bông hồng.' });
  });

  it('chủ đề không tính tới lời tuyệt vọng thì khung vẫn báo người trực và không cho lượt', async () => {
    live('CHAT', 'Buồn', { content: 'em không muốn sống nữa, xin lời chúc' });
    await waitFor(() => room.sent('live.attention').find(({ user }) => user === 'Buồn'));
    live('CHAT', 'Sau Đó', { content: 'xin lời chúc bình an' });
    await waitFor(() => turnsOf('Sau Đó')[0]);
    expect(turnsOf('Buồn')).toEqual([]);
  });

  it('đầy thanh tim vẫn chạy khi chủ đề không có lời với cả phòng', async () => {
    for (let i = 0; i < 20; i++) await rpc('live.like', { user: 'Tim', uniqueId: 'tim', count: 50 });
    expect((await rpc('live.getState')).result.likeFills).toBe(1);
    expect((await rpc('live.announce', { kind: 'opening' })).error.message).toContain('chưa có lời');
  });

  it('trang live có sân khấu của chủ đề, dữ liệu nằm trong thư mục riêng', async () => {
    const page = await fetch(room.url).then((res) => res.text());
    expect(page).toContain('id="tamThe"');
    expect(page).toContain('id="speechText"');
    expect((await fetch(`${room.url}/api/theme`).then((res) => res.json())).name).toBe('Xin lời chúc');
    expect(existsSync(path.join(room.data, 'live-history.sqlite'))).toBe(true);
  });
});

describe('rớt kết nối TikTok', () => {
  const drop = (data = {}) => live('DROP', '', data);
  const tiktok = async () => (await rpc('live.getState')).result.tiktok;
  const settle = async (wanted, ms) => {
    const deadline = Date.now() + ms;
    while (Date.now() < deadline) {
      if ((await tiktok()).connected === wanted) return;
      await Bun.sleep(50);
    }
    throw new Error(`Chờ quá lâu: ${JSON.stringify(await tiktok())}`);
  };

  it('thì tự nối lại, kể cả khi lần đầu chưa được, rồi nhận bình luận tiếp', async () => {
    drop({ failures: 1 });
    await settle(false, 1000);
    expect(await tiktok()).toMatchObject({ connecting: true, username: 'kenh_thu', droppedAt: expect.any(Number) });
    await settle(true, 10000);
    expect(await tiktok()).toMatchObject({ droppedAt: null, lastError: null, connectedAt: expect.any(Number) });
    live('CHAT', 'Sau Khi Rớt', { content: 'xin lời chúc học giỏi' });
    expect((await waitFor(() => turnsOf('Sau Khi Rớt')[0])).item.group).toBe('study');
  }, 15000);

  it('nhưng không nối lại khi buổi live kết thúc hay khi người trực bấm Ngắt', async () => {
    drop({ ended: true });
    await settle(false, 1000);
    await Bun.sleep(2500);
    expect(await tiktok()).toMatchObject({ connected: false, connecting: false, droppedAt: null, endedAt: expect.any(Number) });

    await rpc('live.connect', { username: 'kenh_thu' });
    drop();
    await settle(false, 1000);
    await rpc('live.disconnect');
    await Bun.sleep(2500);
    expect(await tiktok()).toMatchObject({ connected: false, connecting: false });
  }, 10000);
});
