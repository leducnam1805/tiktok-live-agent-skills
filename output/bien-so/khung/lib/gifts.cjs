'use strict';

/** Tên quà bằng tiếng Việt và hạng quà, dùng chung cho mọi chủ đề. */

// Tên quà TikTok thường là tiếng Anh, giọng tiếng Việt đọc không ra. Quà lạ thì gọi chung là "món quà".
const GIFTS = {
  rose: 'bông hồng', 'finger heart': 'trái tim nhỏ', heart: 'trái tim', 'heart me': 'trái tim', 'team heart': 'trái tim', perfume: 'lọ nước hoa',
  doughnut: 'chiếc bánh vòng', donut: 'chiếc bánh vòng', 'ice cream cone': 'cây kem', cap: 'chiếc mũ', 'hand hearts': 'đôi tay trái tim',
  'paper crane': 'con hạc giấy', 'little crown': 'chiếc vương miện nhỏ', crown: 'chiếc vương miện', sunglasses: 'chiếc kính râm',
  confetti: 'chùm pháo giấy', coffee: 'tách cà phê', 'money gun': 'khẩu súng tiền', swan: 'con thiên nga', galaxy: 'dải ngân hà',
  fireworks: 'màn pháo hoa', lion: 'con sư tử', whale: 'con cá voi', train: 'đoàn tàu'
};
const VIETNAMESE = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i;

/** "5x Rose" thành "5 bông hồng". */
function giftLabel(giftName) {
  const [, count, raw] = String(giftName || '').normalize('NFC').trim().match(/^(?:(\d+)x )?(.*)$/s);
  const name = raw.trim();
  const known = GIFTS[name.toLowerCase()] || (VIETNAMESE.test(name) ? name.toLowerCase().slice(0, 30) : 'món quà');
  return Number(count) > 1 ? `${count} ${known}` : known;
}


/** Tên để đọc thành tiếng. */
const spokenName = (name) => String(name || '').replace(/[._-]+/g, ' ').replace(/\s+/g, ' ').trim() || 'bạn';

/** Hạng quà theo tổng xu, 0 là lượt miễn phí. Hạng quyết định thứ tự chờ và độ long trọng. */
function giftTier(coins) {
  const value = Number(coins) || 0;
  if (value >= 100) return 4;
  if (value >= 20) return 3;
  if (value >= 5) return 2;
  return value >= 1 ? 1 : 0;
}

module.exports = { giftLabel, giftTier, spokenName };
