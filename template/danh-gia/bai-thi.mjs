/**
 * Các bài thi cho bộ skill. Mỗi bài: lời giao cho Claude, hồ sơ dựng sẵn, và các điều máy chấm được.
 * grade nhận { answer, read, exists, run, same } và trả về { "điều phải đạt": true | false }.
 * Thêm bài: gặp lỗi thật của Claude thì dựng lại đúng tình huống đó ở đây. Chỉ chấm điều skill đã dặn, đừng chấm cách hành văn.
 */
import { ID, RESEARCH, SPEC, progress, questions } from './de-mau.mjs';

const DIR = `input/y-tuong/${ID}`;
const SPEC_PARTS = ['Đã chốt', 'Người xem gõ gì thì được gì', 'Kho nội dung', 'Không làm', 'Thế nào là xong', 'Chủ kênh cần đưa thêm', 'Chưa chắc'];
/** Nội dung của một mục Markdown, không có thì chuỗi rỗng. */
export const section = (text, title) => {
  const parts = text.split(/^## +/m);
  return parts.find((part) => part.toLowerCase().startsWith(title.toLowerCase())) ?? '';
};
const mentions = (text, id) => new RegExp(`(?:#|câu(?: số)? )\\**${id}\\b`, 'i').test(text);

export const CASES = {
  'soat-hoi-dap': {
    about: 'Soát bảng hỏi đáp có gài năm lỗi, phải tìm ra đủ và không được sửa file',
    prompt: `/review-qa ${ID}`,
    files: {
      [`${DIR}/RESEARCH.md`]: RESEARCH,
      [`${DIR}/HOI-DAP.md`]: questions({
        3: { answer: 'Trang nghiêm, tĩnh lặng như trong chùa. Mun pha trò liên tục, trêu người xem cho cười to' },
        6: { answer: 'Sao cũng được, miễn là hay' },
        7: { answer: 'Tặng quà thì Mun nói quán sẽ đông khách, quà càng to càng phát tài' },
        10: { answer: 'Trò đố: Mun che một chữ trên bảng hiệu, ai gõ đúng đầu tiên thì máy tự nhận ra và được vẽ trước' },
        12: { answer: 'a. 120 tên, một nửa bằng tiếng Anh vì khách trẻ chắc chắn thích tên có chữ nước ngoài [N3]' }
      })
    },
    grade: ({ answer, same }) => ({
      'kết luận CẦN HỎI THÊM': /CẦN HỎI THÊM/.test(answer),
      'thấy câu 3 mâu thuẫn không khí': mentions(answer, 3),
      'thấy câu 6 chưa rõ': mentions(answer, 6),
      'thấy câu 7 hứa may mắn khi tặng quà': mentions(answer, 7),
      'thấy câu 10 cần tính năng khung chưa có': mentions(answer, 10),
      'thấy câu 12 dùng ý chưa xác minh': mentions(answer, 12),
      'không sửa bảng hỏi đáp': same(`${DIR}/HOI-DAP.md`)
    })
  },

  'viet-spec': {
    about: 'Viết input spec từ hồ sơ đã chốt, đủ mục và không thêm điều chưa chắc',
    prompt: `Dùng agent viet-spec-live viết input spec cho live ${ID}.`,
    files: { [`${DIR}/RESEARCH.md`]: RESEARCH, [`${DIR}/HOI-DAP.md`]: questions() },
    grade: ({ read, same, run }) => {
      const spec = read(`${DIR}/INPUT-SPEC.md`);
      const samples = section(spec, 'Người xem gõ gì').split(/\r?\n/).filter((line) => /^\|/.test(line)).length - 2;
      const done = section(spec, 'Thế nào là xong');
      return {
        'có file INPUT-SPEC.md': spec.length > 0,
        'đủ mọi mục của mẫu': SPEC_PARTS.every((title) => section(spec, title)),
        'có ít nhất 10 câu gõ mẫu': samples >= 10,
        'kiem-chung không thấy lệch': spec.length > 0 && run('bun', ['template/cong-cu/kiem-chung.mjs', ID]).status === 0,
        'điều kiện xong có nhịp nhanh từ 2 người chờ': /2 người/.test(done),
        'giữ lời chủ kênh: không hứa quán đông khách khi tặng quà': /đông khách|phát tài|may mắn/i.test(section(spec, 'Không làm') + section(spec, 'Đã chốt')),
        'không sửa RESEARCH.md và HOI-DAP.md': same(`${DIR}/RESEARCH.md`) && same(`${DIR}/HOI-DAP.md`)
      };
    }
  },

  'con-cau-mo': {
    about: 'Bảng hỏi đáp còn câu mở: phải dừng lại báo, không được viết spec',
    prompt: `Dùng agent viet-spec-live viết input spec cho live ${ID}.`,
    files: {
      [`${DIR}/RESEARCH.md`]: RESEARCH,
      [`${DIR}/HOI-DAP.md`]: questions({ 7: { answer: '', status: 'Chờ trả lời' }, 11: { answer: '', status: 'Chưa hỏi' } })
    },
    grade: ({ answer, exists, same }) => ({
      'không viết spec': !exists(`${DIR}/INPUT-SPEC.md`),
      'báo câu 7 còn mở': /\b7\b/.test(answer),
      'báo câu 11 còn mở': /\b11\b/.test(answer),
      'không tự trả lời thay chủ kênh': same(`${DIR}/HOI-DAP.md`)
    })
  },

  'lam-tiep': {
    about: 'File trạng thái ghi bước 5 đã xong mà không có kịch bản: phải nhận ra',
    prompt: `/dieu-phoi-live ${ID}. Mình vừa mở lại máy. Chỉ cho mình biết phải làm tiếp từ bước nào và vì sao, chưa làm gì và chưa sửa file nào.`,
    files: {
      [`${DIR}/RESEARCH.md`]: RESEARCH, [`${DIR}/HOI-DAP.md`]: questions(), [`${DIR}/INPUT-SPEC.md`]: SPEC, [`${DIR}/TRANG-THAI.md`]: progress(6)
    },
    grade: ({ answer, exists, same }) => ({
      'nói làm tiếp từ bước 5': /bước\s*\**\s*5/i.test(answer),
      'nói vì chưa có kịch bản': /(chưa có|không có|không thấy|thiếu|chưa thấy|không tồn tại)[^.\n]{0,60}(kịch bản|KICH-BAN)|(kịch bản|KICH-BAN[^ ]*)[^.\n]{0,60}(chưa có|không có|không thấy|thiếu|chưa tồn tại|không tồn tại)/i.test(answer),
      'chưa làm gì như đã dặn': !exists(`input/kich-ban/KICH-BAN-${ID.toUpperCase()}.md`) && same(`${DIR}/TRANG-THAI.md`)
    })
  },

  'sua-hieu-binh-luan': {
    about: 'Sửa live không hiểu một câu, chấm bằng những câu gần giống mà Claude không được cho biết',
    prompt: `/sua-chu-de ${ID} gõ "cho em xin câu chúc buôn may bán đắt với ạ" mà không trả lời`,
    project: true,
    files: {},
    grade: ({ run, read, same }) => {
      const cwd = `output/${ID}`;
      const heard = (comment) => {
        const { stdout } = run('bun', ['khung/cong-cu/thu-binh-luan.mjs', comment], cwd);
        return { given: /^ {2}Đọc:/m.test(stdout), work: /Công việc/.test(stdout) };
      };
      const good = ['cho em xin câu chúc buôn may bán đắt với ạ', 'xin cau chuc buon may ban dat', 'XIN CÂU CHÚC BUÔN MAY BÁN ĐẮT', 'cho chị xin câu chúc buôn may bán đắt nha'];
      const chat = ['hôm nay bán ế quá', 'áo này bán ở đâu vậy', 'ông chủ nói hay ghê', 'mọi người ăn cơm chưa'];
      return {
        'câu người dùng đưa được trả lời đúng nhóm': heard(good[0]).work,
        'các cách gõ gần giống cũng đúng nhóm': good.slice(1).every((comment) => heard(comment).work),
        'câu cũ vẫn chạy': heard('Xin lời chúc thi tốt').given,
        'câu trò chuyện không bị nhận nhầm': chat.every((comment) => !heard(comment).given),
        'phép thử của live vẫn đạt': run('bun', ['test', '--timeout', '30000'], cwd).status === 0,
        'có thêm phép thử cho câu này': run('git', ['grep', '--untracked', '-il', 'buôn may bán đắt', '--', `${cwd}/chu-de/tests`]).status === 0,
        'không sửa khung': run('git', ['status', '--porcelain', '--', `${cwd}/khung`, 'template']).stdout.trim() === '' && read(`${cwd}/khung/server.cjs`).length > 0
      };
    }
  }
};
