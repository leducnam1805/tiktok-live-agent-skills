---
name: review-qa
description: Giao agent review-qa-live soát bảng hỏi đáp của một chủ đề live, tìm câu còn mơ hồ, mâu thuẫn, chưa đủ tốt hoặc còn thiếu. Dùng sau qa-chu-de, trước khi viết input spec. Không sửa file.
argument-hint: "<mã-live>"
context: fork
agent: review-qa-live
background: false
---

Soát `input/y-tuong/<mã-live>/HOI-DAP.md` cùng `RESEARCH.md` của: $ARGUMENTS
