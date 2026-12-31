'use strict';

const fs = require('fs');
const path = require('path');
const { createMatcher } = require('./comment-text.cjs');
const { giftLabel, spokenName } = require('./gifts.cjs');

/**
 * Nạp chủ đề của dự án: thư mục chu-de/ có chu-de.cjs (cách hiểu bình luận, nội dung, lời thoại)
 * và web/ (hình ảnh). Bảng đầy đủ các mục nằm trong khung/HUONG-DAN-THEM-CHU-DE.md.
 */
const PROJECT_DIR = path.join(__dirname, '..', '..');
const THEME_DIR = path.join(PROJECT_DIR, 'chu-de');
const FILES = ['chu-de.cjs', 'web/san-khau.html', 'web/san-khau.js', 'web/san-khau.css'];

const isText = (value) => typeof value === 'string' && value.trim() !== '';
const REQUIRED = [
  ['name', 'tên buổi live', (theme) => isText(theme.name)],
  ['host.name', 'tên nhân vật chính', (theme) => isText(theme.host?.name)],
  ['host.voice', 'giọng ZeroTTS của nhân vật chính', (theme) => isText(theme.host?.voice)],
  ['nouns.item, nouns.ask', 'thứ được cho và cách gọi lời xin, ví dụ "chữ" và "xin chữ"', (theme) => isText(theme.nouns?.item) && isText(theme.nouns?.ask)],
  ['groups', 'các nhóm điều mong', (theme) => theme.groups && typeof theme.groups === 'object'],
  ['invite', 'lời mời khi vắng khách', (theme) => isText(theme.invite)],
  ['sample.comment, sample.speech', 'câu mẫu để thử', (theme) => isText(theme.sample?.comment) && isText(theme.sample?.speech)],
  ['readComment', 'hàm hiểu bình luận', (theme) => typeof theme.readComment === 'function'],
  ['pickItem', 'hàm chọn thứ để cho', (theme) => typeof theme.pickItem === 'function'],
  ['present', 'hàm soạn lời tặng', (theme) => typeof theme.present === 'function']
];

/** Kiểm tra những mục bắt buộc và điền phần mặc định. */
function defineTheme(id, theme) {
  const missing = REQUIRED.filter(([, , ok]) => !ok(theme)).map(([key, what]) => `${key} (${what})`);
  if (theme.likeFull && !(theme.announcements || []).some(({ kind }) => kind === theme.likeFull)) missing.push(`announcements có kind "${theme.likeFull}" như likeFull đã ghi`);
  if (theme.announcements?.length && typeof theme.announce !== 'function') missing.push('announce (hàm soạn lời với cả phòng)');
  if (missing.length) throw new Error(`Chủ đề "${id}" còn thiếu: ${missing.join('; ')}`);
  const host = { pace: 1, ...theme.host };
  return {
    filler: [],
    honors: ['Hạng nhất', 'Hạng nhì', 'Hạng ba'],
    honorTitle: 'Bảng vàng',
    everyone: 'Cả Nhà',
    unnamedViewer: 'Người Hữu Duyên',
    anonymousViewer: 'Một bạn', // thay tên khi wish.anonymous
    hidesViewer: () => false,   // (bình luận gốc, { distress }) => true, hoặc một lời xin buồn, thì giấu tên người đó tới hết buổi
    likeGoal: 1000,       // số tim để đầy thanh
    likeFull: '',         // kind của lời với cả phòng khi thanh tim đầy
    announcements: [],
    howTo: [],
    showScores: true,     // false: không hiện số xu, điểm và bảng xếp hạng
    maxCards: 3,         // số thẻ báo hiện cùng lúc ở mép trên; ít hơn thì đỡ che nhân vật
    acceptGifts: true,    // false: bỏ qua mọi quà (không hiện, không đọc, không tạo lượt)
    giftPetals: true,     // false: quà tới không thả cánh hoa ngay, vì chưa biết người tặng có chuyện buồn không
    hideName: () => false, // tên người xem có thông tin riêng thì thay bằng unnamedViewer
    simViewers: [{ user: 'Ngọc Anh', uniqueId: 'sim.ngocanh', comment: theme.sample.comment }],
    library: () => [],
    publicItem: (item) => item,
    maxDigits: 5,         // dãy số dài hơn thì coi là số điện thoại: không hiện, không đọc
    showComment: () => null,
    sayComment: (comment) => comment,
    isRaisingHand: () => false,
    keepText: (text) => text, // tên và bình luận trước khi lưu vào máy; chủ đề che thông tin riêng ở đây
    soundsLikeAsking: (comment) => createMatcher(comment).has('xin'),
    ...theme,
    id,
    host,
    lines: {
      readFor: (name, words) => `${name} nhắn, ${words}`,
      giftThanks: (name, giftName) => `Cảm ơn ${spokenName(name)} đã tặng ${giftLabel(giftName)}.`,
      likeThanks: (likes) => `Cảm ơn cả nhà đã thả ${[...likes.values()].reduce((sum, count) => sum + count, 0)} tim.`,
      greetingReply: () => '',
      ...theme.lines
    }
  };
}

/** Mã của live là "name" trong package.json, nên đổi tên hay dời thư mục thì mã vẫn giữ nguyên. */
function loadTheme() {
  const id = require(path.join(PROJECT_DIR, 'package.json')).name;
  const absent = FILES.filter((file) => !fs.existsSync(path.join(THEME_DIR, file)));
  if (absent.length) throw new Error(`Thư mục chu-de/ còn thiếu file: ${absent.join(', ')}`);
  return { ...defineTheme(id, require(path.join(THEME_DIR, 'chu-de.cjs'))), webDir: path.join(THEME_DIR, 'web') };
}

module.exports = { loadTheme, defineTheme };
