# Bản đồ công việc 1.0

Giữ file `CLAUDE.md` của một thư mục dự án luôn đúng với mã thật, để mỗi phiên Claude Code mới hiểu dự án ngay mà không phải đọc lại từng file. Dành cho người làm việc với Claude Code trên Windows có thư mục dự án chứa mã/script (.js .ps1 .bat .cmd .py).

## Cần
- Node.js bản 18 trở lên (nodejs.org, bản LTS). Không cài thêm thư viện nào.

## Cài (3 bước)
1. Tải repo này (nút Code > Download ZIP), chép thư mục `ban-do-cong-viec` **vào bên trong thư mục dự án** của bạn (cùng cấp với `CLAUDE.md`).
2. Chạy thử, chỉ in ra màn hình, chưa ghi gì: `node ban-do-cong-viec\ban-do-cong-viec.js`
3. Ghi vào `CLAUDE.md`: `node ban-do-cong-viec\ban-do-cong-viec.js --ghi`

Nó chỉ ghi giữa hai dòng đánh dấu `BAN-DO-CONG-VIEC` ở cuối `CLAUDE.md`; phần bạn tự viết không bị đụng. Mỗi ngày nó sao lưu `CLAUDE.md` một lần (`.bak-YYYYMMDD-ban-do`).

## Lệnh
| Lệnh | Việc |
|---|---|
| (không tham số) | In bản đồ ra màn hình |
| `--ghi` | Làm mới khối bản đồ trong `CLAUDE.md` |
| `--kiem` | Báo chỗ `CLAUDE.md` lệch với mã (nhắc file đã mất, file mã chưa được mô tả); thoát mã 1 nếu lệch |
| `--hook` | Dùng cho hook của Claude Code (xem dưới) |
| `--goc <thư mục>` | Chạy cho thư mục khác thay vì thư mục cha |

## Tự chạy cuối mỗi lượt làm việc (khuyên dùng)
Chép `.claude-mau\settings.json` của repo thành `.claude\settings.json` trong thư mục dự án (nếu đã có file này thì chỉ thêm khối `Stop`). Từ đó cuối mỗi lượt, Claude Code tự làm mới bản đồ và nhắc sửa phần viết tay nếu lệch. Mở phiên Claude Code ngay trong thư mục dự án để hook chạy.

## Cấu hình (`ban-do-cong-viec.json`, không bắt buộc)
- `loai_tru`: tên thư mục thêm vào danh sách bỏ qua. **Hãy liệt kê mọi thư mục chứa hồ sơ, dữ liệu, kết quả chạy** của bạn.
- `duoi_file`: thêm đuôi file mã cần quét (ví dụ `".ts"`).
- `tep_ghi`: tệp đích, mặc định `CLAUDE.md`.
- `danh_sach_json`: tệp JSON dạng danh sách có trường `id` cần liệt kê (chỉ lấy `id`).

## An toàn
- Chỉ đọc file mã. **Không đọc** Word, Excel, PDF, ảnh, `.env`, `.key`, `.pem`, `.bak`.
- Tự bỏ qua thư mục `secrets`, `.git`, `node_modules`, `venv`, `log(s)`, `media`, hồ sơ Chrome, và liên kết tắt (symlink).
- Với JSON trong `danh_sach_json` chỉ lấy trường `id`, không đọc giá trị khác.
- Không kết nối mạng, không gọi AI, không gửi dữ liệu đi đâu. Mã nguồn chỉ một file, đọc được trong vài phút.
- Chỉ ghi duy nhất vào tệp đích.
- Giới hạn: chỉ dùng biểu thức chính quy nên bản đồ là gần đúng (hàm đầu dòng, đường dẫn API dạng `p === '/...'`). Nó giúp hiểu nhanh, không thay thế việc đọc mã.

## Gỡ
Xoá thư mục `ban-do-cong-viec`, xoá `.claude\settings.json` (hoặc khối `Stop`), và xoá khối giữa hai dòng đánh dấu trong `CLAUDE.md` (hoặc khôi phục từ file `.bak`).
