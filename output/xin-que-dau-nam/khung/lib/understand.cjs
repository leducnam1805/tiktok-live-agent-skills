'use strict';

const { isInDistress } = require('./distress.cjs');
const { moderate } = require('./moderation.cjs');
const { hasContact } = require('./read-aloud.cjs');
const { cleanComment, isBlockedSpamOrToxic } = require('./viewer-text.cjs');

/** Cách live hiểu bình luận, theo chủ đề đang chạy. Server, file bình luận và công cụ thử đều dùng chung. */
function createUnderstanding(theme) {
  /** Lời mong để hiện trong bong bóng của người xin và lưu lại cho lượt quà sau. */
  function presentWish(raw, wish) {
    if (hasContact(raw, theme.maxDigits)) return ''; // không phơi link, số điện thoại lên màn hình
    const own = wish ? theme.showComment(raw, wish) : null; // chủ đề có thể giữ thêm ký hiệu, hoặc che bớt
    if (own === null) return cleanComment(raw);
    return isBlockedSpamOrToxic(own) ? '' : own;
  }

  /** Live hiểu một bình luận thế nào. */
  function understandComment(raw) {
    // Người đang tuyệt vọng có thể văng tục. Họ cần được hỏi han, không bị khóa.
    const distress = isInDistress(raw);
    if (isBlockedSpamOrToxic(raw)) return { blocked: true, distress, moderation: distress ? null : moderate(raw), wish: null };
    const clean = cleanComment(raw);
    let wish = theme.readComment(clean, raw);
    if (distress && !wish?.distress) wish = null; // chủ đề không tính tới lời tuyệt vọng thì khung không cho lượt vui
    return {
      clean, distress, wish,
      hand: !wish && !distress && theme.isRaisingHand(clean, raw),
      missed: !wish && theme.soundsLikeAsking(clean),
      shown: wish ? presentWish(raw, wish) : ''
    };
  }

  return { presentWish, understandComment };
}

module.exports = { createUnderstanding };
