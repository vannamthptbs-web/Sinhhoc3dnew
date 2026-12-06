# BIOGEN 10 — Cắt chuyển Turso (Nam tự làm phần khóa)

Code đã sẵn: API máy chủ `api/rpc.ts` + `api/_core.ts`, bảng tự tạo khi API gọi lần đầu.
Chưa đặt env = web chạy chế độ khách xem bài/mô hình, đăng nhập báo rõ "chưa cấu hình".

## Anh làm 4 bước (không gửi token/mật khẩu qua chat)

1. Vào https://turso.tech (tài khoản Turso đang dùng cho Giáo viên Plus) → tạo database mới
   tên `biogen10` → tạo token cho database đó (Create Token).
2. Vercel → project `sinhhoc3dnew` → Settings → Environment Variables (Production), thêm:
   - `TURSO_DATABASE_URL` = địa chỉ libsql:// của database biogen10
   - `TURSO_AUTH_TOKEN` = token vừa tạo
   - `SESSION_SECRET` = một chuỗi ngẫu nhiên dài anh tự tạo (giữ riêng tư)
   - `BOOTSTRAP_ADMIN_USERNAME` = tên đăng nhập admin anh muốn (vd `adminnam`)
3. Báo "xong" để em push nhánh này lên main, Vercel deploy.
4. Mở web → Đăng ký đúng tên ở bước 2 với mật khẩu mạnh → tài khoản thành admin đã duyệt.
   Đăng nhập kiểm tra, rồi xóa biến `BOOTSTRAP_ADMIN_USERNAME` trên Vercel.

## Sau cắt chuyển em kiểm chứng live

Khách xem bài; HS đăng ký chờ duyệt → admin duyệt → vào lớp bằng mã → nộp bài (không tự ghi điểm);
GV tạo lớp/bài, chấm bài lớp mình, không chạm lớp GV khác; cấp tài khoản HS hàng loạt bằng Excel;
đặt lại mật khẩu HS/GV. Dữ liệu khởi tạo sạch (cloud cũ không đọc được), nhập lại lớp/HS bằng Excel.

## Giới hạn đã biết

- Quên mật khẩu: chưa gửi email tự động — giáo viên/quản trị đặt lại giúp.
- Đồng bộ Google Sheets cũ còn trong code nhưng không gửi mật khẩu; nên tắt sau cắt chuyển.
- Làm mới dữ liệu theo chu kỳ 20 giây (không realtime tức thì như trước).
