'use strict';

const { giftLabel } = require('../khung/lib/gifts.cjs');
const { readAll } = require('./lib/doc-so.cjs');
const { readComment, isRaisingHand, keepText, hidesViewer } = require('./lib/hieu.cjs');
const { hidesInName } = require('./lib/rieng-tu.cjs');
const KHO = require('./lib/kho-loi.cjs');
const { pickItem, present, pickOne, fillIn, nameFor, upperFirst } = require('./lib/soan-loi.cjs');

/** Tiệm biển xe đồ chơi của Tí. Kịch bản: docs/KICH-BAN-BIEN-SO.md. Hiểu bình luận: lib/hieu.cjs, lời: lib/kho-loi.cjs. */
const publicItem = ({ id, name, head, word, digits, color, vehicle, mood, opener, quiet, hidden, shop }) => ({ id, name, head, word, digits, color, vehicle, mood, opener, quiet, hidden, shop });
/** Tấm biển của tiệm, dùng cho lời với cả phòng và lúc vắng khách. */
const shopPlate = (digits, color, vehicle) => ({ id: `★-VUI ${digits}`, name: `★-VUI ${digits}`, head: '★', word: 'VUI', digits, color, vehicle, mood: 'plain', opener: '', quiet: false, hidden: false, shop: true });
const ROOM = { tang: 'Tặng cả nhà', chao: 'Tí mở tiệm', khep: 'Tí nghỉ tay' };

module.exports = {
  name: 'Tiệm biển xe đồ chơi của Tí',
  host: { name: 'Tí', voice: 'tiendat', pace: 1 },
  nouns: { item: 'biển', ask: 'xin biển' },
  groups: { road: 'Đi đường bình an', trade: 'Buôn bán', exam: 'Thi cử', love: 'Tình duyên', family: 'Gia đình', health: 'Sức khỏe', newcar: 'Xe mới', work: 'Công việc' },
  filler: ['bien', 'bang', 'so', 'xe', 'ti'],
  invite: 'Bạn quê ở đâu, gõ tên tỉnh để Tí dập biển nha.',
  sample: { comment: 'xin biển Đà Nẵng 6868', speech: 'Minh ơi, biển Đà Nẵng sáu tám sáu tám đây. Dân gian đọc vui là lộc phát. Chúc bạn đi đường bình an.' },
  everyone: 'Cả Nhà',
  unnamedViewer: 'Bạn xem live',
  anonymousViewer: 'Một bạn',
  howTo: [
    { on: 'Biển đồ chơi, không gắn xe thật.', does: 'Nhân vật hoạt hình, mọi giọng đọc là giọng máy' },
    { on: 'Mỗi người một biển miễn phí mỗi 10 phút,', does: 'không cần tặng quà' },
    { on: 'Chưa nói số thì Tí lấy theo sổ của tiệm,', does: 'chỉ để vui' }
  ],

  // Rà chính sách: không số xu, không điểm, không bảng xếp hạng, không thưởng khi đủ tim.
  showScores: false,
  giftPetals: false,
  maxCards: 2,
  likeFull: '',
  hideName: hidesInName,
  keepText,
  hidesViewer,
  maxDigits: 99, // khung xét số trên câu gốc; câu hiện ra luôn là câu dựng lại nên nới mức này không lộ gì

  announcements: [{ kind: 'tang', label: 'Tặng biển cả phòng' }, { kind: 'chao', label: 'Chào mở tiệm' }, { kind: 'khep', label: 'Khép buổi' }],
  announce(kind, _top, turn) {
    const { so, text, gift } = KHO.CA_PHONG[kind][turn % KHO.CA_PHONG[kind].length];
    return { title: ROOM[kind], text, item: shopPlate(so, 'tim', 'oto'), verse: gift, giftText: gift };
  },

  readComment,
  isRaisingHand,
  pickItem,
  present,
  publicItem,
  showComment: (_raw, wish) => wish.shown,
  sayComment: readAll,
  library: () => ({ invites: KHO.MOI, samples: KHO.BIEN_MAU, plates: KHO.SO_TAY.slice(0, 12).map((digits, i) => shopPlate(digits, ['tim', 'hong', 'reu', 'nau'][i % 4], ['oto', 'xemay', 'xetai', 'tayga', 'xedap'][i % 5])) }),

  simViewers: [
    { user: 'Ngọc Anh', uniqueId: 'sim.ngocanh', comment: 'xin biển Đà Nẵng 6868' },
    { user: 'Tuấn Kiệt', uniqueId: 'sim.tuankiet', comment: 'thanh hoa' },
    { user: 'Thu Hà', uniqueId: 'sim.thuha', comment: 'xin biển năm sinh 1998' },
    { user: 'Văn Hùng', uniqueId: 'sim.vanhung', comment: 'cho e bảng số sài gòn' },
    { user: 'Mai Linh', uniqueId: 'sim.mailinh', comment: 'biển nào đi đường bình an' },
    { user: 'Chị Hoa', uniqueId: 'sim.chihoa', comment: 'xin biển ngày cưới 20/11' },
    { user: 'Quốc Bảo', uniqueId: 'sim.quocbao', comment: 'biển ngũ quý 8' },
    { user: 'Bích Ngọc', uniqueId: 'sim.bichngoc', comment: 'xin biển Đà Lạt xe máy' }
  ],

  lines: {
    readFor: (name, words) => `${name} nhắn, ${words}`,
    giftThanks: (name, giftName) => {
      const text = upperFirst(fillIn(pickOne(KHO.CAM_ON_QUA), { ten: nameFor(name), qua: giftLabel(giftName) }));
      return text.length <= 160 ? text : `Cảm ơn ${nameFor(name)} đã tặng quà.`;
    },
    likeThanks: () => pickOne(KHO.CAM_ON_TIM)
  }
};
