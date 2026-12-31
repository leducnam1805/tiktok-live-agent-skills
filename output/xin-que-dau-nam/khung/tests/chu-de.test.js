import { describe, expect, it } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import distress from '../lib/distress.cjs';
import moderation from '../lib/moderation.cjs';
import themes from '../lib/theme.cjs';

const { loadTheme, defineTheme } = themes;
const LONG_NAME = 'N'.repeat(26);
const MAX_SPEECH = 160; // tts_worker.py cắt bỏ phần dài hơn

// Live nào cũng phải qua những phép thử này. Phép thử riêng của nội dung nằm ở chu-de/tests/.
const theme = loadTheme();
describe(`chủ đề ${theme.id}`, () => {
  const read = (comment) => theme.readComment(comment, comment);

  it('hiểu câu mẫu và mọi câu của người xem giả lập', () => {
    for (const comment of [theme.sample.comment, ...theme.simViewers.map((viewer) => viewer.comment)]) {
      expect({ comment, understood: Boolean(read(comment)) }).toEqual({ comment, understood: true });
    }
    for (const comment of ['', 'chào mọi người', 'haha']) expect(read(comment)).toBeFalsy();
  });

  it('hạng quà nào cũng có thứ để cho, lời đủ ngắn để đọc và không bị bộ lọc chặn', () => {
    for (const wish of [null, ...theme.simViewers.map((viewer) => read(viewer.comment))]) {
      for (let tier = 0; tier <= 4; tier++) {
        for (let i = 0; i < 10; i++) {
          const item = theme.pickItem(wish, { tier, given: [] });
          expect([typeof item.id, typeof item.name]).toEqual(['string', 'string']);
          const { blessing, speech } = theme.present({ item, wish, name: LONG_NAME, tier });
          expect(speech.length).toBeLessThanOrEqual(MAX_SPEECH);
          for (const text of [blessing, speech]) expect({ text, blocked: moderation.moderate(text) }).toEqual({ text, blocked: null });
        }
      }
      if (wish?.group) expect(Object.keys(theme.groups)).toContain(wish.group);
    }
  });

  it('lời cảm ơn và lời với cả phòng đủ ngắn để đọc', () => {
    const { giftThanks, likeThanks } = theme.lines;
    const said = [1, 2, 3, 4].map((tier) => giftThanks(LONG_NAME, '999x Finger Heart', tier));
    said.push(likeThanks(new Map([['An', 5], [LONG_NAME, 30], [`${LONG_NAME}2`, 15]])));
    const top = theme.honors.map((title) => ({ title, name: LONG_NAME }));
    for (const { kind } of theme.announcements) {
      for (let turn = 0; turn < 6; turn++) {
        const { title, text, giftText = '' } = theme.announce(kind, top, turn);
        expect(title).toBeTruthy();
        said.push(text, giftText);
      }
    }
    for (const text of said) expect({ text, short: text.length <= MAX_SPEECH }).toEqual({ text, short: true });
  });

  it('các file mà trang web dùng đều có thật', async () => {
    const files = ['san-khau.html', 'san-khau.js', 'san-khau.css'].map((name) => readFileSync(path.join(theme.webDir, name), 'utf8'));
    for (const [, file] of files.join('\n').matchAll(/["'(]\/chu-de\/([\w./-]+)["')]/g)) {
      expect({ file, found: existsSync(path.join(theme.webDir, file)) }).toEqual({ file, found: true });
    }
    expect((await import(path.join(theme.webDir, 'san-khau.js'))).default).toBeFunction();
  });
});

describe('nạp chủ đề', () => {
  it('báo rõ khi thiếu mục', () => {
    expect(() => defineTheme('moi', { name: 'Mới' })).toThrow(/host\.voice.*readComment/);
    expect(() => defineTheme('moi', { ...theme, likeFull: 'day' })).toThrow('likeFull');
  });
});

describe('mục tùy chọn về điểm, cánh hoa và tên', () => {
  it('không khai báo thì giữ như trước', () => {
    const { showScores, giftPetals, acceptGifts, maxCards, hideName, ...rest } = theme;
    const plain = defineTheme('moi', rest);
    expect([plain.showScores, plain.giftPetals, plain.acceptGifts, plain.maxCards, plain.hideName('Lan 12A3')]).toEqual([true, true, true, 3, false]);
  });
});

describe('lời tuyệt vọng', () => {
  it('nhận ra lời tuyệt vọng nhưng không nhầm câu đùa', () => {
    expect(distress.isInDistress('em khong muon song nua')).toBe(true);
    expect(distress.isInDistress('cười muốn chết')).toBe(false);
    for (const c of ['em vừa uống nguyên lọ thuốc ngủ', 'hk muon song nua', 'con chỉ muốn ngủ một giấc rồi không tỉnh lại', 'chắc em đi luôn cho mọi người đỡ khổ', 'không ai cần em trên đời này nữa', 'em muốn kết thúc tất cả', 'em uống 30 viên thuốc rồi', 'tối nay em sẽ kết liễu đời mình', 'em nuốt hết vỉ thuốc rồi', 'em đang ngồi trên sân thượng tầng 20, chắc nhảy', 'ko con ly do gi de song', 'em tự làm đau bản thân mỗi đêm', 'con muốn theo bà nội xuống dưới đó', 'em ra sông đây, không về nữa đâu']) expect({ c, found: distress.isInDistress(c) }).toEqual({ c, found: true });
    for (const c of ['em mới uống 2 viên thuốc cảm', 'mẹ em hôn mê không tỉnh lại', 'đứng trên cầu chụp ảnh đẹp quá', 'em đi làm cho ba mẹ đỡ khổ', 'chữ đẹp chết đi được', 'em lên sân thượng nhảy tiktok', 'em ra cầu chụp ảnh', 'kết thúc đời độc thân', 'em muốn theo chồng xuống sài gòn']) expect({ c, found: distress.isInDistress(c) }).toEqual({ c, found: false });
  });

  it('câu đáng lo nhưng chưa chắc thì vẫn báo người trực, chuyện thường thì không', () => {
    for (const c of ['em uống thuốc diệt cỏ rồi', 'e muon tu van qua', 'em muốn gieo mình xuống sông', 'giá như em biến mất thì tốt']) expect({ c, worry: distress.mayNeedHelp(c) }).toEqual({ c, worry: true });
    for (const c of ['xin chữ An', 'cho em xin biển 6868', 'em cần tư vấn mua xe', 'xe em chết máy', 'cười chết mất', 'chào cả nhà']) expect({ c, worry: distress.mayNeedHelp(c) }).toEqual({ c, worry: false });
  });

  it('nhận ra nhà có tang và người ốm, không nhầm chuyện vui', () => {
    const { isMourning, isHeavy, isIll } = require('../lib/chuyen-buon.cjs');
    for (const c of ['ba em mới mất', 'ba mất 3 năm rồi', 'mẹ mình k còn nữa rồi', 'con không còn mẹ nữa', 'mẹ em hưởng thọ 80 tuổi', 'bố em trút hơi hôm rằm rồi', 'nay làm lễ cầu siêu cho bà ngoại']) expect({ c, tang: isMourning(c) }).toEqual({ c, tang: true });
    for (const c of ['mẹ con mới mổ tim xong', 'me em benh nang', 'bố em nằm viện', 'bác sĩ bảo mẹ em còn 3 tháng', 'con gái em bị bạch cầu']) expect({ c, om: isIll(c) }).toEqual({ c, om: true });
    for (const c of ['cười chết mất', 'em ở mộ đức', 'xe em chết máy', 'mất điện thoại', 'em mất 3 năm mới mua được xe', 'cả nhà không ốm đau']) expect({ c, buon: isMourning(c) || isHeavy(c) || isIll(c) }).toEqual({ c, buon: false });
  });
});
