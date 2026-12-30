import { describe, expect, it } from 'bun:test';
import { TurnQueue, planTurn, QUICK_THRESHOLD } from '../web/js/turn-queue.js';

const single = { id: 'dat', size: 1 };
const free = (user) => ({ type: 'turn', user, tier: 0, item: single });
const gift = (user, tier) => ({ type: 'turn', user, tier, item: single });
const drain = (queue) => {
  const order = [];
  for (let event = queue.next(); event; event = queue.next()) order.push(event.user);
  return order;
};

describe('hàng chờ', () => {
  it('40 người xin cùng lúc thì quà vẫn lên trước, đúng thứ tự', () => {
    const queue = new TurnQueue();
    for (let i = 0; i < 40; i++) queue.add(free(`f${i}`));
    queue.add(gift('nho', 1));
    queue.add(gift('lon', 4));
    queue.add(gift('nho sau', 1));
    expect(queue.length).toBe(43);
    expect(drain(queue)).toEqual(['lon', 'nho', 'nho sau', ...Array.from({ length: 40 }, (_, i) => `f${i}`)]);
    expect(queue.length).toBe(0);
  });

  it('đầy hàng thì từ chối lượt miễn phí nhưng không bao giờ bỏ quà', () => {
    const queue = new TurnQueue({ maxFree: 1 });
    expect(queue.add(free('a'))).toBe(true);
    expect(queue.add(free('b'))).toBe(false);
    for (let i = 0; i < 60; i++) expect(queue.add(gift(`g${i}`, 1))).toBe(true);
    expect(queue.length).toBe(61);
  });

  it('đổi ý của lượt đang chờ mà giữ nguyên chỗ, và đếm đúng số người trước', () => {
    const queue = new TurnQueue();
    for (const user of ['a', 'b', 'c']) queue.add({ ...free(user), id: user, points: 10 });
    queue.add({ type: 'announce', user: 'Cả Nhà' });
    queue.add({ ...gift('quà', 2), id: 'quà' });
    expect(queue.ahead('b')).toBe(2);
    expect(queue.change('b', { type: 'changeTurn', id: 'moi', user: 'b', tier: 0, points: 0, item: { id: 'my', size: 1 } })).toBe(true);
    expect(queue.free[1]).toMatchObject({ id: 'b', type: 'turn', points: 10, item: { id: 'my' } });
    // Lượt có quà cũng đổi được (người tặng vừa kể chuyện buồn), vẫn đứng đúng chỗ của quà.
    expect(queue.change('quà', { ...gift('quà', 2), user: 'Một bạn' })).toBe(true);
    expect(queue.priority.at(-1)).toMatchObject({ rank: 2, event: { id: 'quà', user: 'Một bạn' } });
    expect(queue.change('không có', free('x'))).toBe(false);
    expect(queue.ahead('không có')).toBe(-1);
    expect(drain(queue)).toEqual(['Cả Nhà', 'Một bạn', 'a', 'b', 'c']);
  });

  it('lời với cả phòng đi trước quà và không tính là người chờ', () => {
    const queue = new TurnQueue();
    queue.add(gift('lon', 4));
    queue.add({ type: 'announce', user: 'Cả Nhà' });
    queue.add(free('a'));
    expect(queue.upcoming(5).map((event) => event.user)).toEqual(['lon', 'a']);
    expect(drain(queue)).toEqual(['Cả Nhà', 'lon', 'a']);
  });

  it('lời cảm ơn tim đi sau quà, trước lượt miễn phí, và bỏ qua khi đông người chờ', () => {
    const queue = new TurnQueue();
    const free = (user) => ({ type: 'turn', user, tier: 0 });
    queue.add(free('a'));
    queue.add({ type: 'thanks', user: 'tim' });
    expect(queue.add({ type: 'thanks', user: 'tim nữa' })).toBe(false);
    queue.add({ type: 'turn', user: 'quà', tier: 1 });
    expect(queue.upcoming(5).map((event) => event.user)).toEqual(['quà', 'a']);
    expect([queue.next(), queue.next(), queue.next()].map((event) => event.user)).toEqual(['quà', 'tim', 'a']);
    for (let i = 0; i < 8; i++) queue.add(free(`f${i}`));
    expect(queue.add({ type: 'thanks', user: 'tim' })).toBe(false);
    expect(planTurn({ type: 'thanks' }).mode).toBe('thanks');
  });
});

describe('nhịp của lượt', () => {
  it('chỉ rút ngắn lượt miễn phí khi hàng dài', () => {
    expect(planTurn(free('a'), QUICK_THRESHOLD).mode).toBe('full');
    expect(planTurn(free('a'), QUICK_THRESHOLD + 1).mode).toBe('quick');
    expect(planTurn(gift('a', 1), 40).mode).toBe('full');
  });

  it('không có gì để cho thì chỉ nói, và chủ đề được đặt nhịp riêng', () => {
    expect(planTurn({ tier: 0, item: null }).mode).toBe('spoken');
    expect(planTurn(free('a')).end).toBe(18000);
    const slow = { prepare: 1, act: 2, reveal: 3, leave: 4, end: 5 };
    const scene = { plans: { slow }, planMode: ({ tier }) => (tier === 4 ? 'slow' : undefined) };
    expect(planTurn(gift('a', 4), 0, scene)).toEqual({ mode: 'slow', ...slow });
    expect(planTurn(free('a'), QUICK_THRESHOLD + 1, scene).mode).toBe('quick');
  });
});
