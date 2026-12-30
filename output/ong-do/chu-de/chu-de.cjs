'use strict';

const { giftLabel } = require('../khung/lib/gifts.cjs');
const { ITEMS, byId } = require('./lib/chu.cjs');
const { readComment, isRaisingHand, hidesViewer, keepText } = require('./lib/hieu.cjs');
const { hidesInName } = require('./lib/rieng-tu.cjs');
const KHO = require('./lib/kho-loi.cjs');
const { pickItem, present, pickOne, fill, nameFor, startUpper } = require('./lib/soan-loi.cjs');

/** Ông đồ cho chữ. Kịch bản: docs/KICH-BAN-ONG-DO.md. Kho chữ: lib/chu.cjs, lời: lib/kho-loi.cjs, từ khóa: lib/tu-khoa.cjs. */
const publicItem = ({ id, name, han, size, group, meaning, mood, quiet, opener }) => ({ id, name, han, size, group, meaning, mood, quiet, opener });
const ROOM = { tang: 'Tặng cả nhà', chao: 'Ông đồ mở chiếu', khep: 'Ông đồ rửa bút' };

module.exports = {
  name: 'Ông đồ cho chữ',
  host: { name: 'Ông đồ', voice: 'huuduc', pace: 0.92 },
  nouns: { item: 'chữ', ask: 'xin chữ' },
  groups: { peace: 'Bình an, gia đình', health: 'Sức khỏe', study: 'Học hành, thi cử', work: 'Công việc, buôn bán', love: 'Tình duyên, cưới hỏi', self: 'Rèn mình' },
  filler: ['chu', 'ong', 'do', 'viet', 'buc'],
  invite: 'Ai mong điều gì thì nói ông nghe, ông viết cho một chữ.',
  sample: { comment: 'xin chữ cho con đi thi', speech: 'Ông tặng Lan chữ Chí, nghĩa là ý chí. Mong cháu nhà mình bình tĩnh, làm bài hết sức mình.' },
  everyone: 'Cả Nhà',
  unnamedViewer: 'Bạn xem live',
  howTo: [
    { on: 'Ai xin cũng được chữ,', does: 'không cần tặng quà' },
    { on: 'Chữ tặng trên màn hình,', does: 'chụp lại để giữ' },
    { on: 'Đừng ghi', does: 'họ tên, trường, lớp của bé' },
    { on: 'Ông đồ hoạt hình, mọi giọng đọc là giọng máy.', does: 'Chữ là lời chúc, không phải bói toán' }
  ],

  // Rà chính sách: không số xu, không điểm, không bảng xếp hạng, không thưởng khi đủ tim.
  showScores: false,
  giftPetals: false,
  maxCards: 2,
  likeFull: '',
  hideName: hidesInName,
  // Người kể chuyện buồn, người còn nhỏ tuổi: tới hết buổi chỉ gọi là "Một bạn". Chuyện riêng thì che trước khi lưu.
  anonymousViewer: 'Một bạn',
  hidesViewer,
  keepText,

  announcements: [{ kind: 'tang', label: 'Tặng chữ cả phòng' }, { kind: 'chao', label: 'Chào mở buổi' }, { kind: 'khep', label: 'Khép buổi' }],
  announce(kind, _top, turn) {
    const { id, text, gift } = KHO.CA_PHONG[kind][turn % KHO.CA_PHONG[kind].length];
    const item = byId.get(id);
    return { title: ROOM[kind], text, item: { ...item, mood: 'plain' }, verse: gift, meaning: item.meaning, giftText: gift };
  },

  readComment,
  isRaisingHand,
  pickItem,
  present,
  publicItem,
  showComment: (_raw, wish) => wish.shown,
  library: () => ({ items: ITEMS.map(publicItem), invites: KHO.MOI, tales: KHO.KE }),

  simViewers: [
    { user: 'Ngọc Anh', uniqueId: 'sim.ngocanh', comment: 'xin chữ An' },
    { user: 'Tuấn Kiệt', uniqueId: 'sim.tuankiet', comment: 'con 2k9 nam nay thi dh' },
    { user: 'Thu Hà', uniqueId: 'sim.thuha', comment: 'Xin chữ cho con gái thi đại học' },
    { user: 'Văn Hùng', uniqueId: 'sim.vanhung', comment: 'bán đắt nha ông' },
    { user: 'Mai Linh', uniqueId: 'sim.mailinh', comment: 'Xin chữ thoát ế' },
    { user: 'Chị Hoa', uniqueId: 'sim.chihoa', comment: 'mong mẹ em mau khỏi bệnh' },
    { user: 'Quốc Bảo', uniqueId: 'sim.quocbao', comment: 'Cho tôi xin chữ Nhẫn' },
    { user: 'Bích Ngọc', uniqueId: 'sim.bichngoc', comment: 'xin chữ An Khang' }
  ],

  lines: {
    readFor: (name, words) => `${name} nhắn, ${words}`,
    giftThanks: (name, giftName) => {
      const ten = nameFor(name);
      const text = startUpper(fill(pickOne(KHO.CAM_ON_QUA), { ten, qua: giftLabel(giftName) }));
      return text.length <= 160 ? text : `Cảm ơn ${ten} đã tặng ${giftLabel(giftName)}.`;
    },
    likeThanks: () => pickOne(KHO.CAM_ON_TIM),
    greetingReply: () => pickOne(KHO.DAP_LOI_CHUC)
  }
};
