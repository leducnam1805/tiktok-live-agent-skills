# Live mẫu: xin lời chúc

```powershell
bun install
bun start
```

`bun install` chỉ cần chạy lần đầu. Mở http://localhost:3100 để xem live, http://localhost:3100/admin để điều khiển, http://localhost:3100/?obs=1 cho OBS. Giọng đọc, cổng, file bình luận và lịch sử: xem [khung/README.md](khung/README.md).

Cả thư mục này là một dự án đầy đủ, chép đi đâu cũng chạy được.

## Sửa ở đâu

| Muốn sửa | File |
| :--- | :--- |
| Cách hiểu bình luận, nội dung, lời đọc, giọng mặc định | `chu-de/chu-de.cjs` |
| Hình và chuyển động | `chu-de/web/san-khau.html`, `.css`, `.js` |

Cách viết từng phần: [khung/HUONG-DAN-THEM-CHU-DE.md](khung/HUONG-DAN-THEM-CHU-DE.md). Sửa xong thì chạy `bun test`.
