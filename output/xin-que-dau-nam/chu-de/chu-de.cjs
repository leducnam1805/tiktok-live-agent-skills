'use strict';

const { readComment, isRaisingHand, hidesViewer, keepText, SHOWN } = require('./lib/hieu.cjs');
const { hidesInName } = require('./lib/rieng-tu.cjs');
const KHO = require('./lib/kho-the.cjs');
const { pickItem, present, pickOne, byId } = require('./lib/soan-loi.cjs');

/**
 * Rút thẻ đầu năm, nhân vật Rùa Xuân. Kịch bản: docs/KICH-BAN-XIN-QUE-DAU-NAM.md.
 * Rùa chỉ chúc và nhắc việc nhỏ: không bói, không số, không thẻ xấu, không hạng, không nói chữ "quẻ", "xăm".
 * Quà TẮT (acceptGifts: false) vì chưa có ý kiến pháp lý; muốn mở quà xem README.md.
 */
const publicItem = ({ id, name, group, line, task }) => ({ id, name, group, blessing: line, meaning: task, gentle: group === 'diu' });
const ROOM = { chao: 'Rùa mở ống thẻ', khep: 'Rùa cất ống thẻ' };

module.exports = {
  name: 'Rút thẻ đầu năm',
  host: { name: 'Rùa Xuân', voice: 'maichi', pace: 0.95 },
  nouns: { item: 'thẻ', ask: 'rút thẻ' },
  groups: { chung: 'Lời chúc chung', hoc: 'Học hành', viec: 'Công việc', giadinh: 'Gia đình', binhan: 'Bình an', diu: 'Thẻ dịu' },
  filler: ['the', 'rut', 'rua', 'xuan'],
  invite: 'Gõ "rút thẻ", mình gửi bạn một lời chúc đầu xuân nhé.',
  sample: { comment: 'xin thẻ cho cả nhà', speech: 'Xin chào cả nhà, mình là Rùa Xuân. Ai muốn một thẻ lời chúc đầu xuân thì gõ rút thẻ nhé.' },
  everyone: 'Cả Nhà',
  unnamedViewer: 'Bạn xem live',
  howTo: [
    { on: 'Gõ', does: 'rút thẻ' },
    { on: 'Lời chúc vui đầu năm,', does: 'không phải bói toán' },
    { on: 'Rùa hoạt hình,', does: 'mọi giọng đọc là giọng máy' },
    { on: 'Đừng ghi', does: 'họ tên, trường, lớp, năm sinh' }
  ],

  // Rà chính sách: không số xu, không điểm, không bảng xếp hạng, không thanh tim, không thưởng, QUÀ TẮT.
  acceptGifts: false,
  showScores: false,
  giftPetals: false,
  maxCards: 2,
  likeFull: '',
  hideName: hidesInName,
  // Người kể chuyện buồn, người còn nhỏ tuổi: tới hết buổi chỉ gọi là "Một bạn". Chuyện riêng thì che trước khi lưu.
  anonymousViewer: 'Một bạn',
  hidesViewer,
  keepText,

  announcements: [{ kind: 'chao', label: 'Chào mở buổi' }, { kind: 'khep', label: 'Khép buổi' }],
  announce(kind, _top, turn) {
    const list = KHO.CA_PHONG[kind];
    const { id, text } = list[turn % list.length];
    return { title: ROOM[kind], text, item: { ...publicItem(byId.get(id)), mood: 'plain' }, verse: '', meaning: '', giftText: text };
  },

  readComment,
  isRaisingHand,
  pickItem,
  present,
  publicItem,
  // Màn hình và giọng chỉ dùng lời đã chuẩn hóa "xin thẻ", không bao giờ nguyên văn bình luận.
  showComment: () => SHOWN,
  sayComment: () => SHOWN,
  library: () => ({ items: KHO.THE.map(publicItem), invites: KHO.MOI }),

  simViewers: [
    { user: 'Ngọc Anh', uniqueId: 'sim.ngocanh', comment: 'rút thẻ' },
    { user: 'Tuấn Kiệt', uniqueId: 'sim.tuankiet', comment: 'xin thẻ cho cả nhà' },
    { user: 'Thu Hà', uniqueId: 'sim.thuha', comment: 'xin quẻ cho con thi đại học' },
    { user: 'Văn Hùng', uniqueId: 'sim.vanhung', comment: 'xin thẻ công việc năm nay' },
    { user: 'Mai Linh', uniqueId: 'sim.mailinh', comment: 'xin lì xì' },
    { user: 'Chị Hoa', uniqueId: 'sim.chihoa', comment: 'xin thẻ cho mẹ đang nằm viện' },
    { user: 'Quốc Bảo', uniqueId: 'sim.quocbao', comment: 'xin thẻ cho gia đình' }
  ],

  lines: {
    readFor: (name, words) => `${name} nhắn, ${words}`,
    giftThanks: (name) => `Cảm ơn ${String(name || 'bạn')}.`,
    likeThanks: () => pickOne(KHO.CAM_ON_TIM),
    greetingReply: () => pickOne(KHO.DAP_LOI_CHUC)
  }
};
