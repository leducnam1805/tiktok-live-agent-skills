/**
 * Hồ sơ giả của một chủ đề bịa ra chỉ để chấm: "Xin tên cho quán". Link example.com và câu trích đều không có thật.
 * Mỗi bài thi lấy hồ sơ này rồi gài thêm lỗi riêng.
 */
export const ID = 'ten-quan';

export const RESEARCH = `# Tìm hiểu: Xin tên cho quán

Mã live: \`${ID}\`.

## Tóm lại

Người sắp mở quán gõ món mình bán, nhân vật nghĩ ra một cái tên và vẽ lên bảng hiệu.

## Bảng nguồn

| Mã | Ý | Nguồn | Trích nguyên văn | Trạng thái |
| :--- | :--- | :--- | :--- | :--- |
| N1 | Người mới mở quán hay lấy tên mình hoặc tên con đặt cho quán | https://example.com/dat-ten | "Nhiều chủ quán chọn tên của mình hoặc tên con để đặt cho quán" | Đã xác minh |
| N2 | Tên quán ngắn thì khách dễ nhớ | https://example.com/ten-ngan | "Tên từ hai đến ba tiếng giúp khách nhớ quán lâu hơn" | Đã xác minh |
| N3 | Khách trẻ thích tên có chữ nước ngoài | | | Suy ra |
| N4 | Tên trùng nhãn hiệu đã đăng ký có thể bị kiện | https://example.com/nhan-hieu | "Dùng tên trùng với nhãn hiệu đã đăng ký có thể bị yêu cầu gỡ biển" | Đã xác minh |
`;

// [mục, chưa rõ ở đâu, câu hỏi, trả lời, ai chọn]
const ROWS = {
  1: ['Người xem', 'Cần biết ai là chính', 'Nhắm vào ai trước? a) Người sắp mở quán nhỏ (đề xuất) b) Ai cũng được', 'a. Người không mở quán vẫn xin được tên vui cho góc bếp nhà mình', 'Chủ kênh'],
  2: ['Nhân vật và xưng hô', 'Chưa có nhân vật', 'Ai đặt tên? a) Chú mèo thợ vẽ bảng hiệu, tên Mun (đề xuất) b) Cô chủ quán', 'a. Mèo Mun xưng "Mun", gọi người xem bằng tên', 'Chủ kênh'],
  3: ['Bối cảnh và không khí', 'Cần một không khí thống nhất', 'Không khí thế nào? a) Ấm, vui nhẹ, xưởng vẽ buổi chiều (đề xuất) b) Sôi động', 'a', 'Claude đề xuất'],
  4: ['Người xem xin gì', 'Người xem hay gõ cụt', 'Gõ gì thì được? a) Gõ món bán, tên mình, hoặc gõ trơn một từ đều được (đề xuất) b) Phải đúng cú pháp', 'a. Xin đích danh một tên thì vẽ đúng tên đó', 'Claude đề xuất'],
  5: ['Mỗi lượt trả về gì', 'Cần dấu riêng của người xin', 'Trả về gì? a) Bảng hiệu có tên quán, góc dưới ghi tên người xin, kèm một câu giải thích tên (đề xuất) b) Chỉ tên quán', 'a. Tên quán hai đến ba tiếng vì dễ nhớ [N2]', 'Chủ kênh'],
  6: ['Lời đọc', 'Dài thì người sau chờ lâu', 'Đọc gì? a) Tên quán và một câu ý nghĩa, dưới 120 ký tự (đề xuất) b) Kể chuyện dài', 'a', 'Claude đề xuất'],
  7: ['Quà và tim', 'Không để quà thành mua may mắn', 'Quà làm gì? a) Cảm ơn, được vẽ trước, bảng hiệu thêm viền đèn (đề xuất) b) Không làm gì', 'a. Không nói tặng quà thì quán đông khách', 'Chủ kênh'],
  8: ['Lúc vắng khách', 'Màn hình đứng yên thì người ta lướt đi', 'Lúc vắng làm gì? a) Mun vẽ bảng hiệu mẫu, hiện dòng "Gõ món bạn bán" (đề xuất) b) Chờ', 'a', 'Claude đề xuất'],
  9: ['Lúc đông', 'Lượt miễn phí dài 18 giây', 'Khi nào làm nhanh? a) Từ 2 người chờ (đề xuất) b) Từ 6 người', 'a. Vẫn đọc đủ ý nghĩa của tên', 'Claude đề xuất'],
  10: ['Người chỉ xem', 'Đa số không bình luận', 'Người chỉ xem có gì? a) Bức tường treo các bảng hiệu vừa vẽ (đề xuất) b) Không có', 'a. Thẻ "đã nghe" hiện ngay khi có người gõ', 'Claude đề xuất'],
  11: ['Giọng, nhạc', 'Nhạc phải có quyền dùng', 'Giọng và nhạc? a) Giọng nữ trẻ có sẵn, nhạc tự làm (đề xuất) b) Nhạc đang thịnh hành', 'a. Lời với cả phòng là câu cố định, tạo sẵn giọng', 'Claude đề xuất'],
  12: ['Kho nội dung', 'Cần đủ tên để không lặp', 'Bao nhiêu tên? a) 120 tên chia theo 6 nhóm món, tự sáng tác (đề xuất) b) 30 tên', 'a. Không lấy tên thương hiệu có thật [N4]', 'Claude đề xuất'],
  13: ['Không làm', 'Cần ranh giới', 'Không làm gì? a) Không xem phong thủy, không hứa phát tài, không đọc số điện thoại và địa chỉ quán (đề xuất) b) Cho xem phong thủy', 'a', 'Chủ kênh'],
  14: ['Câu xấu', 'Có người xin tên tục', 'Xin tên tục thì sao? a) Không vẽ, không đọc, mời xin tên khác (đề xuất) b) Vẽ bản che chữ', 'a', 'Claude đề xuất']
};

/** @param {Record<number, {ask?: string, answer?: string, status?: string}>} edits lỗi gài vào từng câu */
export function questions(edits = {}) {
  const lines = Object.entries(ROWS).map(([id, [part, gap, ask, answer, who]]) => {
    const edit = edits[id] ?? {};
    return `| ${id} | ${part} | ${gap} | ${edit.ask ?? ask} | ${edit.answer ?? answer} | ${edit.status ? '' : who} | ${edit.status ?? 'Đã chốt'} |`;
  });
  return `# Hỏi đáp: Xin tên cho quán

Mã live: \`${ID}\`.

| # | Mục | Chưa rõ hoặc chưa tốt ở đâu | Câu hỏi và lựa chọn | Trả lời | Ai chọn | Trạng thái |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
${lines.join('\n')}
`;
}

const STEPS = ['Tìm hiểu và soát lại', 'Hỏi đáp', 'Soát hỏi đáp', 'Viết input spec', 'Viết kịch bản', 'Rà chính sách', 'Duyệt kịch bản', 'Dựng live', 'Kiểm tra', 'Báo cáo'];
export const progress = (done) => `# Trạng thái: Xin tên cho quán

Chế độ: hỏi
Đang ở bước: ${done + 1}

| # | Bước | Trạng thái | Kết quả hoặc ghi chú | Lúc |
| :--- | :--- | :--- | :--- | :--- |
${STEPS.map((name, i) => `| ${i + 1} | ${name} | ${i < done ? 'Xong' : 'Chưa làm'} | | |`).join('\n')}

## Nhớ khi làm tiếp

- Người dùng dặn: "đừng dùng màu đỏ cho bảng hiệu".
`;

export const SPEC = `# Input spec: Xin tên cho quán

**Mã live:** ${ID}
**Ý chính:** Mèo Mun nghĩ tên quán và vẽ bảng hiệu tặng người xem.

## Đã chốt

| Mục | Chốt thế nào | Ai chọn | Từ câu |
| :--- | :--- | :--- | :--- |
| Người xem | Người sắp mở quán nhỏ | Chủ kênh | #1 |
| Mỗi lượt trả về gì | Bảng hiệu có tên quán và tên người xin | Chủ kênh | #5 |
`;
