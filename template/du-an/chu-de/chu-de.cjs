'use strict';

const { createMatcher } = require('../khung/lib/comment-text.cjs');
const { spokenName } = require('../khung/lib/gifts.cjs');

/**
 * Chủ đề mẫu, nhỏ nhất mà vẫn chạy được: người xem xin một lời chúc.
 * Tạo live mới bằng template/cong-cu/tao-du-an.mjs rồi thay nội dung ở đây. Các mục: xem khung/HUONG-DAN-THEM-CHU-DE.md.
 */
const WISHES = [
  { id: 'binh-an', group: 'peace', name: 'Bình An', line: 'Đi đâu cũng gặp điều lành, về nhà có người chờ.' },
  { id: 'vui-ve', group: 'peace', name: 'Vui Vẻ', line: 'Mỗi ngày có một chuyện đáng cười.' },
  { id: 'hoc-gioi', group: 'study', name: 'Học Giỏi', line: 'Học đâu nhớ đó, vào phòng thi thật bình tĩnh.' },
  { id: 'dat-khach', group: 'work', name: 'Đắt Khách', line: 'Mở cửa là có người ghé, ai mua cũng quay lại.' }
];
const KEYWORDS = {
  study: ['thi', 'học', 'đỗ', 'điểm cao'],
  work: ['buôn bán', 'bán hàng', 'công việc', 'đắt khách'],
  peace: ['bình an', 'sức khỏe', 'gia đình', 'vui vẻ']
};
const pickOne = (items) => items[Math.floor(Math.random() * items.length)];

module.exports = {
  name: 'Xin lời chúc',
  host: { name: 'Người dẫn', voice: 'maichi' },
  nouns: { item: 'lời chúc', ask: 'xin lời chúc' },
  groups: { peace: 'Bình an', study: 'Học hành', work: 'Công việc' },
  filler: ['loi', 'chuc'],
  invite: 'Gõ "xin lời chúc" và điều bạn mong nhé.',
  sample: { comment: 'Xin lời chúc thi tốt', speech: 'Xin chào cả nhà, mời mọi người vào xin lời chúc.' },
  howTo: [{ on: 'Bình luận', does: '“xin lời chúc thi tốt”' }, { on: 'Thả tim', does: 'làm đầy thanh', likeBar: true }],

  /** Trả về null nếu không phải lời xin; group trống thì bốc trong mọi nhóm. */
  readComment(clean) {
    const match = createMatcher(clean);
    if (!match.has('lời chúc')) return null;
    const group = Object.keys(KEYWORDS).find((key) => KEYWORDS[key].some((word) => match.has(word)));
    return { kind: group ? 'wish' : 'ask', group };
  },

  /** given: mã những thứ người này đã nhận trong buổi, để khỏi cho trùng. */
  pickItem(wish, { given }) {
    const suited = WISHES.filter((item) => !wish?.group || item.group === wish.group);
    const fresh = suited.filter((item) => !given.includes(item.id));
    return pickOne(fresh.length ? fresh : suited);
  },

  /** speech là câu đọc lên, tối đa 160 ký tự. */
  present: ({ item, name }) => ({ blessing: item.line, speech: `Tặng ${spokenName(name)} lời chúc ${item.name}. ${item.line}` })
};
