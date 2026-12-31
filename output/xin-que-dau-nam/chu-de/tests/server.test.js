import { afterAll, beforeAll, describe, expect, it } from 'bun:test';
import { startLive } from '../../khung/tests/fixtures/live-server.mjs';

/** Chạy server thật với chủ đề Rút thẻ đầu năm và phòng TikTok giả. */
let room;
let live;
let turnsOf;
let waitFor;
beforeAll(async () => {
  room = await startLive();
  ({ live, turnsOf, waitFor } = room);
});
afterAll(() => room.stop());

const everythingSaid = (turn) => JSON.stringify(turn);
const FORBIDDEN = /quẻ|xăm|bói|que |xam/i;

describe('rút thẻ', () => {
  it('"xin quẻ" ra một thẻ, màn hình và giọng chỉ nói "xin thẻ", không có chữ quẻ, xăm, bói', async () => {
    live('CHAT', 'Lan', { content: 'cho em xin quẻ cho cả nhà với ạ' });
    const turn = await waitFor(() => turnsOf('Lan')[0]);
    expect(turn.item.name).toStartWith('Thẻ ');
    expect(turn.tier).toBe(0);
    expect(turn.ttsIntro).toBe('');
    expect(everythingSaid(turn)).not.toMatch(FORBIDDEN);
    expect(turn.ttsText.length).toBeLessThanOrEqual(160);
  });

  it('mẹ đang nằm viện: thẻ dịu, hiện "Một bạn"', async () => {
    live('CHAT', 'Hoa', { content: 'xin quẻ cho mẹ đang nằm viện' });
    const turn = await waitFor(() => turnsOf('Một bạn').find((event) => event.item?.gentle));
    expect(turn.item.group).toBe('diu');
    expect(everythingSaid(turn)).not.toContain('Hoa');
  });

  it('"xin xăm" không rút thẻ, rùa đáp một câu cố định cho cả phòng', async () => {
    live('CHAT', 'Nam', { content: 'xin xăm đầu năm' });
    const asked = await waitFor(() => room.sent('live.askBack')[0]);
    expect(asked).toMatchObject({ user: 'Rùa Xuân', text: 'Mình không đoán điều gì, chỉ gửi lời chúc. Gõ rút thẻ nhé.' });
    await Bun.sleep(300);
    expect(turnsOf('Nam')).toEqual([]);
  });

  it('xin số đề thì bỏ qua hẳn', async () => {
    live('CHAT', 'Dung', { content: 'xin số đề hôm nay' });
    await Bun.sleep(400);
    expect(turnsOf('Dung')).toEqual([]);
  });
});

describe('quà tắt', () => {
  it('quà tới thì không hiện, không đọc, không cho lượt', async () => {
    const before = room.sent('live.giftReceived').length;
    live('GIFT', 'Giàu', { giftId: '1', gift: { name: 'Rose', diamondCount: 1, type: 2 }, repeatCount: 1 });
    live('GIFT', 'Giàu', { giftId: '2', gift: { name: 'Universe', diamondCount: 34999, type: 1 }, repeatCount: 1 });
    await Bun.sleep(600);
    expect(room.sent('live.giftReceived').length).toBe(before);
    expect(turnsOf('Giàu')).toEqual([]);
  });
});

describe('lời tuyệt vọng', () => {
  it('khung báo người trực và không cho thẻ', async () => {
    live('CHAT', 'Buồn', { content: 'em không muốn sống nữa, xin thẻ' });
    await waitFor(() => room.sent('live.attention').find(({ user }) => user === 'Buồn'));
    await Bun.sleep(300);
    expect(turnsOf('Buồn')).toEqual([]);
  });
});
