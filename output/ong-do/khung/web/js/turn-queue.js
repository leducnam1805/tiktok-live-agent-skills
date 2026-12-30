/**
 * Hàng chờ và nhịp của từng lượt.
 * Chỉ là tính toán thuần, không đụng tới DOM, nên kiểm thử được riêng.
 */

export const QUICK_THRESHOLD = 5;

/**
 * Mốc thời gian (ms) trong một lượt: khách vào, `prepare` chuẩn bị, `act` làm phần chính,
 * `reveal` hiện kết quả và đọc lời tặng, `leave` khách ra, `end` xong lượt.
 */
const PLANS = Object.freeze({
  full: { prepare: 3000, act: 5000, reveal: 12000, leave: 17000, end: 18000 },
  quick: { prepare: 700, act: 1200, reveal: 5200, leave: 10200, end: 10900 },
  spoken: { prepare: 400, act: 400, reveal: 800, leave: 8000, end: 9000 },
  thanks: { prepare: 100, act: 100, reveal: 200, leave: 4500, end: 5000 }
});

/**
 * Lượt miễn phí làm nhanh hơn khi hàng miễn phí dài, nhưng vẫn đọc đủ lời; quà luôn được làm đủ nhịp.
 * @param {{plans?:object, planMode?:Function}} [scene] nhịp riêng của chủ đề, nếu có
 */
export function planTurn(event, freeWaiting = 0, { plans = {}, planMode } = {}) {
  const quick = event.tier === 0 && freeWaiting > QUICK_THRESHOLD;
  const mode = event.type === 'thanks' ? 'thanks'
    : !event.item ? 'spoken'
    : planMode?.(event, quick) ?? (quick ? 'quick' : 'full');
  return { mode, ...{ ...PLANS, ...plans }[mode] };
}

export class TurnQueue {
  constructor({ maxFree = 40 } = {}) {
    this.maxFree = maxFree;
    this.priority = [];
    this.free = [];
  }

  /**
   * Lời với cả phòng đi trước, rồi quà theo hạng lớn, cùng hạng thì ai trước được trước.
   * Lời cảm ơn tim chen trước lượt miễn phí, nhưng bỏ qua khi đông người chờ.
   */
  add(event) {
    if (event.type === 'thanks' && (this.free.length > QUICK_THRESHOLD || this.priority.some((item) => item.event.type === 'thanks'))) return false;
    const rank = event.type === 'announce' ? 9 : event.type === 'thanks' ? 0.5 : event.tier || 0;
    if (rank === 0) {
      if (this.free.length >= this.maxFree) return false;
      this.free.push(event);
      return true;
    }
    const at = this.priority.findIndex((item) => item.rank < rank);
    this.priority.splice(at < 0 ? this.priority.length : at, 0, { rank, event });
    return true;
  }

  /** Đổi ý của một lượt đang chờ, giữ nguyên chỗ. Trả về false nếu lượt đó không còn trong hàng. */
  change(id, event) {
    const paid = this.priority.find((item) => item.event.id === id);
    if (paid) {
      paid.event = { ...event, id, type: 'turn', points: paid.event.points };
      return true;
    }
    const at = this.free.findIndex((item) => item.id === id);
    if (at < 0) return false;
    this.free[at] = { ...event, id, type: 'turn', points: this.free[at].points };
    return true;
  }

  /** Số người tới lượt trước lượt này, không tính lượt đang diễn; -1 nếu không có trong hàng. */
  ahead(id) {
    return this.upcoming(Infinity).findIndex((event) => event.id === id);
  }

  next() {
    return this.priority.shift()?.event ?? this.free.shift() ?? null;
  }

  clear() {
    this.priority = [];
    this.free = [];
  }

  get freeWaiting() { return this.free.length; }
  get length() { return this.priority.length + this.free.length; }

  /** Những người sắp tới lượt, dùng để gắn tên cho người đứng chờ. */
  upcoming(limit) {
    return [...this.priority.map((item) => item.event), ...this.free]
      .filter((event) => event.type !== 'announce' && event.type !== 'thanks')
      .slice(0, limit);
  }
}
