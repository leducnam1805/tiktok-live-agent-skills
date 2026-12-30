import { afterAll, beforeAll, describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import chu from '../lib/chu.cjs';
import { startLive } from '../../khung/tests/fixtures/live-server.mjs';

/** Chạy server thật với chủ đề này và phòng TikTok giả. */
let room;
beforeAll(async () => { room = await startLive(); });
afterAll(() => room.stop());

const gift = (name, coins, count = 1) => room.live('GIFT', name, { giftId: '1', gift: { name: 'Rose', diamondCount: coins, type: 2 }, repeatCount: count });

describe('ông đồ trên server thật', () => {
  it('xin đích danh, rồi tặng quà thì vẫn đúng chữ đó và lời cảm ơn trung tính', async () => {
    room.live('CHAT', 'Lan', { content: 'xin chữ Nhẫn' });
    expect((await room.waitFor(() => room.turnsOf('Lan')[0])).item).toMatchObject({ id: 'nhan', han: '忍' });
    gift('Lan', 100);
    expect((await room.waitFor(() => room.turnsOf('Lan')[1])).item.id).toBe('nhan');
  });

  it('có tang rồi tặng 100 xu: An hoặc Hiếu, không cánh hoa, không phơi câu gốc, không nêu tên', async () => {
    const mark = room.events().length;
    const sinceMark = (check) => room.waitFor(() => room.events().slice(mark).filter(({ type }) => type === 'turn').find(check));
    room.live('CHAT', 'Minh', { content: 'ba con mới mất, xin ông một chữ' });
    expect(await sinceMark(({ coins }) => !coins)).toMatchObject({ user: 'Một bạn', avatar: '', uniqueId: '', wish: 'xin chữ', item: { quiet: true } });
    gift('Minh', 100);
    const second = await sinceMark(({ coins }) => coins);
    expect(second.user).toBe('Một bạn');
    expect(['an', 'hieu']).toContain(second.item.id);
    expect(second.item.quiet).toBe(true);
    expect(second.ttsText).toContain('chia buồn');
    expect(JSON.stringify(room.events().slice(mark))).not.toContain('Minh');
  });

  it('đang chờ mà kể chuyện buồn, dù không phải lời xin: đổi sang lời nhẹ, bỏ tên; tuổi nhỏ thì chỉ bỏ tên', async () => {
    room.live('CHAT', 'Yen Buon', { content: 'xin chữ Lộc' });
    const first = await room.waitFor(() => room.turnsOf('Yen Buon')[0]);
    room.live('CHAT', 'Yen Buon', { content: 'ông em mất hôm qua' });
    const sad = await room.waitFor(() => room.events().find((event) => event.replaces === first.id));
    expect(sad).toMatchObject({ user: 'Một bạn', avatar: '', item: { quiet: true } });
    expect(sad.ttsText).not.toContain('Yen');

    room.live('CHAT', 'Ti Nhi', { content: 'xin chữ Học' });
    const child = await room.waitFor(() => room.turnsOf('Ti Nhi')[0]);
    room.live('CHAT', 'Ti Nhi', { content: 'cháu 12 tuổi' });
    expect(await room.waitFor(() => room.events().find((event) => event.replaces === child.id))).toMatchObject({ user: 'Một bạn', item: { id: 'hoc' } });
  });

  it('đã kể chuyện buồn thì xin chung chung vẫn là lời nhẹ, nhật ký trên trang không còn tên', async () => {
    room.live('CHAT', 'Thu Tang', { content: 'xin chữ Lộc' });
    await room.waitFor(() => room.turnsOf('Thu Tang')[0]);
    room.live('CHAT', 'Thu Tang', { content: 'mẹ em mới mất' });
    await room.waitFor(() => room.sent('live.hideViewer').find(({ user }) => user === 'Thu Tang'));
    const state = await fetch(`${room.url}/api/state`).then((res) => res.text());
    expect(state).not.toContain('Thu Tang');
    const mark = room.events().length;
    gift('Thu Tang', 100);
    expect(await room.waitFor(() => room.events().slice(mark).find(({ type, coins }) => type === 'turn' && coins))).toMatchObject({ user: 'Một bạn', calm: true, item: { quiet: true } });
  });

  it('buồn rồi nhắc tuổi thì vẫn lời nhẹ; quà kèm lời buồn giấu tên cả quà sau và báo người trực', async () => {
    room.live('CHAT', 'Gia Hân', { content: 'em không muốn sống nữa' });
    await room.waitFor(() => room.sent('live.attention').find(({ user }) => user === 'Gia Hân'));
    room.live('CHAT', 'Gia Hân', { content: 'em 12 tuổi xin chữ' });
    gift('Gia Hân', 100);
    const mine = () => room.events().filter(({ type, user }) => type === 'turn' && user === 'Một bạn');
    const last = await room.waitFor(() => mine().find(({ item, coins }) => coins && item.quiet));
    expect(last).toMatchObject({ calm: true });
    expect(room.events().filter(({ user }) => user === 'Gia Hân')).toEqual([]);
  });

  it('câu đáng lo mà chưa chắc: báo người trực, không giấu tên', async () => {
    room.live('CHAT', 'Hải Yến', { content: 'em uống thuốc diệt cỏ rồi' });
    expect(await room.waitFor(() => room.sent('live.attention').find(({ user }) => user === 'Hải Yến'))).toMatchObject({ unsure: true });
    expect(room.sent('live.hideViewer').find(({ user }) => user === 'Hải Yến')).toBeUndefined();
    // Mở lại trang thì vẫn còn, bấm "Đã trả lời" mới hết.
    const reopened = () => new Promise((resolve) => {
      const seen = [];
      const page = new WebSocket(`${room.url.replace('http', 'ws')}/ws`);
      page.onmessage = ({ data }) => { const { method, params } = JSON.parse(data); if (method === 'live.attention') seen.push(params.user); };
      setTimeout(() => { page.close(); resolve(seen); }, 400);
    });
    expect(await reopened()).toContain('Hải Yến');
    await room.rpc('live.attentionSeen', {});
    expect(await reopened()).toEqual([]);
  });

  it('bố mẹ xin cho con vẫn được gọi tên', async () => {
    room.live('CHAT', 'Chị Thảo', { content: 'xin chữ cho con gái em lớp 9 đi thi' });
    expect((await room.waitFor(() => room.turnsOf('Chị Thảo')[0])).ttsText).toContain('Thảo');
  });

  it('xin số thì không hiện, không đọc', async () => {
    room.live('CHAT', 'Tuấn', { content: 'cho con xin số đánh đề' });
    const turn = await room.waitFor(() => room.turnsOf('Tuấn')[0]);
    expect([turn.wish, turn.ttsAsk, turn.ttsIntro]).toEqual(['', '', '']);
  });

  it('đang chờ mà gõ chữ khác thì đổi chữ', async () => {
    room.live('CHAT', 'Hoa', { content: 'xin chữ An' });
    await room.waitFor(() => room.turnsOf('Hoa')[0]);
    await Bun.sleep(3600);
    room.live('CHAT', 'Hoa', { content: 'xin chữ Lộc' });
    expect((await room.waitFor(() => room.events().find((event) => event.type === 'changeTurn' && event.user === 'Hoa'))).item.id).toBe('loc');
  }, 10000);

  it('tên lộ thông tin riêng thì gọi là Bạn xem live', async () => {
    room.live('CHAT', 'Bé Na 12A3', { content: 'xin chữ Học' });
    expect((await room.waitFor(() => room.turnsOf('Bạn xem live')[0])).item.id).toBe('hoc');
  });

  it('đủ 1.000 tim không có thưởng, người trực bấm thì mới tặng cả phòng', async () => {
    for (let i = 0; i < 21; i++) await room.rpc('live.like', { user: 'Tim', uniqueId: 'tim', count: 50 });
    expect(room.events().some((event) => event.type === 'announce')).toBe(false);
    await room.rpc('live.announce', { kind: 'tang' });
    expect((await room.waitFor(() => room.events().find((event) => event.type === 'announce'))).item.han).toBeTruthy();
    const theme = await fetch(`${room.url}/api/theme`).then((res) => res.json());
    expect([theme.showScores, theme.giftPetals]).toEqual([false, false]);
  });
});

describe('nét chữ', () => {
  it('đủ nét cho mọi chữ trong 45 mục', () => {
    const strokes = JSON.parse(readFileSync(path.join(import.meta.dir, '../web/assets/net-chu.json'), 'utf8'));
    for (const { han } of chu.ITEMS) for (const char of han) expect({ char, ok: strokes[char]?.strokes.length > 0 && strokes[char].strokes.length === strokes[char].medians.length }).toEqual({ char, ok: true });
  });
});
