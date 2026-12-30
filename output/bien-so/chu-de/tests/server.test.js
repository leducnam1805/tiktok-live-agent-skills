import { afterAll, beforeAll, describe, expect, it } from 'bun:test';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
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

const everything = () => JSON.stringify([room.events(), room.sent('live.askBack'), room.sent('live.giftReceived'), room.sent('live.repeat')]);

describe('tiệm biển xe', () => {
  it('bình luận ra đúng biển, tặng quà sau đó vẫn giữ số đã xin', async () => {
    live('CHAT', 'Minh', { content: 'xin biển Đà Nẵng 6868' });
    expect(await waitFor(() => turnsOf('Minh')[0])).toMatchObject({ item: { name: '43-VUI 6868' }, tier: 0, wish: 'xin biển Đà Nẵng 6868' });
    live('GIFT', 'Minh', { giftId: '1', gift: { name: 'Rose', diamondCount: 1, type: 2 }, repeatCount: 1 });
    expect(await waitFor(() => turnsOf('Minh')[1])).toMatchObject({ coins: 1, item: { name: '43-VUI 6868' } });
  });

  it('chuyện buồn và trẻ em: không nơi nào có tên, kể cả khi tặng quà', async () => {
    for (const [user, content] of [['Lan Tang', 'xin biển cho ba em mới mất'], ['Bo Nhi', 'em 15 tuổi xin biển']]) {
      const before = room.events().length;
      live('CHAT', user, { content });
      await waitFor(() => room.events().slice(before).find(({ type }) => type === 'turn'));
      const between = room.events().length;
      live('GIFT', user, { giftId: '1', gift: { name: 'Rose', diamondCount: 1, type: 2 }, repeatCount: 1 });
      const gift = await waitFor(() => room.events().slice(between).find(({ type }) => type === 'turn'));
      expect(gift).toMatchObject({ user: 'Một bạn', avatar: '' });
      expect(everything()).not.toContain(user);
    }
  });

  it('kể chuyện buồn sau khi đã xin hay tặng quà: từ đó không còn tên', async () => {
    const rose = { giftId: '1', gift: { name: 'Rose', diamondCount: 1, type: 2 }, repeatCount: 1 };
    live('GIFT', 'Dung Qua', rose);
    const paid = await waitFor(() => turnsOf('Dung Qua')[0]);
    live('CHAT', 'Dung Qua', { content: 'xin bien cho me benh nang' });
    const changed = await waitFor(() => room.events().find((event) => event.replaces === paid.id));
    expect(changed).toMatchObject({ type: 'changeTurn', user: 'Một bạn', avatar: '', uniqueId: '', tier: paid.tier });
    expect(changed.item.name).toContain('-THƯƠNG ');

    live('CHAT', 'Hai Nhanh', { content: 'xin biển 1234' });
    const first = await waitFor(() => turnsOf('Hai Nhanh')[0]);
    await rpc('live.turnStarted', { id: first.id });
    const mark = room.events().length;
    const cards = room.sent('live.heard').length;
    live('CHAT', 'Hai Nhanh', { content: 'mẹ em mới mất' });
    await waitFor(() => room.sent('live.hideViewer').find(({ user }) => user === 'Hai Nhanh'));
    live('CHAT', 'Hai Nhanh', { content: 'cảm ơn tí biển 6868' });
    live('GIFT', 'Hai Nhanh', rose);
    const gift = await waitFor(() => room.events().slice(mark).find(({ type, coins }) => type === 'turn' && coins));
    expect(gift).toMatchObject({ user: 'Một bạn', avatar: '' });
    expect(gift.item.name).toContain('-NHỚ ');
    live('LIKE', 'Hai Nhanh', { count: 5 });
    await Bun.sleep(300);
    expect(JSON.stringify(room.events().slice(mark))).not.toContain('Hai Nhanh');
    expect(JSON.stringify(room.sent('live.heard').slice(cards))).not.toContain('Hai Nhanh');
  });

  it('nói tuổi hay ngày sinh mà không xin thì vẫn được giấu tên', async () => {
    live('CHAT', 'Ti Nhi', { content: 'cháu đang học tiểu học' });
    await waitFor(() => room.sent('live.hideViewer').find(({ user }) => user === 'Ti Nhi'));
    const mark = room.events().length;
    live('GIFT', 'Ti Nhi', { giftId: '1', gift: { name: 'Rose', diamondCount: 1, type: 2 }, repeatCount: 1 });
    expect(await waitFor(() => room.events().slice(mark).find(({ type }) => type === 'turn'))).toMatchObject({ user: 'Một bạn', avatar: '' });
  });

  it('lượt miễn phí đang chờ cũng đổi theo, kể cả khi câu buồn không phải lời xin', async () => {
    live('CHAT', 'An Cho', { content: 'xin biển 6868' });
    const child = await waitFor(() => turnsOf('An Cho')[0]);
    live('CHAT', 'An Cho', { content: 'cháu đang học tiểu học' });
    const hidden = await waitFor(() => room.events().find((event) => event.replaces === child.id));
    expect(hidden).toMatchObject({ type: 'changeTurn', user: 'Một bạn', avatar: '', uniqueId: '' });
    expect(hidden.item.name).toContain('6868');
    expect(JSON.stringify(hidden)).not.toContain('An Cho');

    live('CHAT', 'Yen Buon', { content: 'xin biển 6868' });
    const first = await waitFor(() => turnsOf('Yen Buon')[0]);
    live('CHAT', 'Yen Buon', { content: 'ông em mới đi rồi' });
    const sad = await waitFor(() => room.events().find((event) => event.replaces === first.id));
    expect(sad.user).toBe('Một bạn');
    expect(sad.item.name).toContain('-THƯƠNG ');
    expect(JSON.stringify(room.events()[room.events().length - 1])).not.toContain('Yen Buon');
  });

  it('kể tang rồi nói tuổi hay nhắc bé: lượt chờ và quà vẫn là tấm NHỚ', async () => {
    live('CHAT', 'Thu Tang', { content: 'ba em mới mất' });
    await waitFor(() => room.sent('live.hideViewer').find(({ user }) => user === 'Thu Tang'));
    live('CHAT', 'Thu Tang', { content: 'em 15 tuổi xin biển' });
    await waitFor(() => room.sent('live.hideViewer').filter(({ user }) => user === 'Thu Tang').length > 1);
    const mark = room.events().length;
    live('GIFT', 'Thu Tang', { giftId: '1', gift: { name: 'Rose', diamondCount: 1, type: 2 }, repeatCount: 1 });
    const gift = await waitFor(() => room.events().slice(mark).find(({ type, coins }) => type === 'turn' && coins));
    expect(gift).toMatchObject({ user: 'Một bạn' });
    expect(gift.item.name).toContain('-NHỚ ');
  });

  it('hỏi mua thì chỉ có một thẻ trả lời chung', async () => {
    live('CHAT', 'Khách Mua', { content: 'gắn xe thật được không' });
    live('CHAT', 'Khách Hai', { content: 'có bán không shop' });
    await waitFor(() => room.sent('live.askBack').find(({ user }) => user === 'Tí trả lời chung'));
    await Bun.sleep(200);
    expect(room.sent('live.askBack').filter(({ user }) => user === 'Tí trả lời chung').length).toBe(1);
    expect(everything()).not.toContain('Khách');
  });

  it('biển thật không nằm lại trong lịch sử hay danh sách khóa', async () => {
    live('CHAT', 'Nam Xe', { content: '29A 123.45 của em đẹp không' });
    live('CHAT', 'Tục Tĩu', { content: 'địt mẹ thằng xe 29A 123.45' });
    await waitFor(() => turnsOf('Nam Xe')[0]);
    await Bun.sleep(300);
    const kept = JSON.stringify([await fetch(`${room.url}/api/history`).then((res) => res.text()).catch(() => ''), (await rpc('live.getState')).result]);
    expect(kept).not.toContain('123.45');
    for (const file of readdirSync(room.data).filter((name) => !/anh|giong/.test(name))) {
      const full = path.join(room.data, file);
      if (statSync(full).isFile()) expect({ file, leaks: readFileSync(full).includes('123.45') }).toEqual({ file, leaks: false });
    }
  });

  it('lời tuyệt vọng vẫn báo người trực và không cho lượt', async () => {
    live('CHAT', 'Buồn', { content: 'em không muốn sống nữa, xin biển' });
    await waitFor(() => room.sent('live.attention').find(({ user }) => user === 'Buồn'));
    live('CHAT', 'Sau Đó', { content: 'xin biển bình an' });
    await waitFor(() => turnsOf('Sau Đó')[0]);
    expect(turnsOf('Buồn')).toEqual([]);
  });

  it('đầy thanh tim không cho gì, người trực vẫn bấm được lời với cả phòng', async () => {
    const before = room.events().filter(({ type }) => type === 'announce').length;
    for (let i = 0; i < 20; i++) await rpc('live.like', { user: 'Tim', uniqueId: 'tim', count: 50 });
    expect(room.events().filter(({ type }) => type === 'announce').length).toBe(before);
    expect((await rpc('live.announce', { kind: 'chao' })).error).toBeUndefined();
  });

  it('trang live đúng chủ đề, dữ liệu nằm trong thư mục riêng', async () => {
    expect((await fetch(`${room.url}/api/theme`).then((res) => res.json())).name).toBe('Tiệm biển xe đồ chơi của Tí');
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
    live('CHAT', 'Sau Khi Rớt', { content: 'xin biển thi đậu' });
    expect((await waitFor(() => turnsOf('Sau Khi Rớt')[0])).item.name).toContain('-VUI ');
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
