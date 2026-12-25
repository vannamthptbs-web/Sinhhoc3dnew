# Chuyển Sinhhoc3dnew (BIOGEN) sang Cloudflare Pages

Lý do: team Vercel Hobby bị tạm dừng (Fluid Active CPU vượt trần) tới 24/01/2027.
Web Sinh là Vite tĩnh + API `POST /api/rpc` (Turso phía máy chủ), chuyển sang
Cloudflare Pages miễn phí, không đụng dữ liệu/tài khoản cũ:

- `functions/api/rpc.ts` dùng chung logic `api/_core.ts` với bản Vercel.
- Hash mật khẩu scrypt và cookie phiên HMAC giữ nguyên định dạng
  (`nodejs_compat` trong `wrangler.toml`) — học sinh/giáo viên đăng nhập bằng
  mật khẩu cũ, không phải tạo lại tài khoản.
- Mô hình `.glb.b64` phục vụ như file tĩnh; hash routing (`/#/…`) không cần rewrite.

## Việc của thầy Nam trên dashboard Cloudflare (khoảng 10 phút)

1. Đăng nhập https://dash.cloudflare.com (tạo tài khoản miễn phí nếu chưa có).
2. **Workers & Pages → Create → Pages → Connect to Git**.
3. Chọn GitHub, cấp quyền cho repo `vannamthptbs-web/Sinhhoc3dnew`, bấm **Begin setup**.
4. Điền:
   - Project name: `sinhhoc3dnew` (địa chỉ sẽ là `sinhhoc3dnew.pages.dev`)
   - Production branch: `main` (đổi từ `cham-truoc` ngày 25/12/2026)
   - Framework preset: `None` (hoặc Vite)
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Root directory: để trống
5. Trước khi Deploy, mở **Environment variables** (nếu màn hình setup không có
   thì Deploy xong vào **Settings → Variables and Secrets → Add**) và thêm
   cho cả **Production** và **Preview**:

   | Tên | Giá trị |
   |---|---|
   | `TURSO_DATABASE_URL` | `libsql://biogen10-vannamthptbs-web.aws-ap-southeast-1.turso.io` |
   | `TURSO_AUTH_TOKEN` | Token Turso — lấy/tạo mới tại https://app.turso.tech (database `biogen10` → Create Token). Dán thẳng vào Cloudflare, **không gửi qua chat**. |
   | `SESSION_SECRET` | Chuỗi bí mật ký cookie phiên. Copy đúng giá trị đang dùng trên Vercel nếu xem được; nếu không, tự đặt một chuỗi dài ngẫu nhiên mới (học sinh chỉ phải đăng nhập lại, mật khẩu không đổi). |

   Không cần `BOOTSTRAP_ADMIN_USERNAME` (admin đã có trong Turso).
6. Bấm **Save and Deploy**, chờ build xong (vài phút), mở `sinhhoc3dnew.pages.dev`.
7. Kiểm tra nhanh: trang chủ hiện đủ bài; mở một bài có mô hình 3D;
   đăng nhập bằng tài khoản giáo viên/học sinh cũ; vào lớp/nộp thử một bài.
   Nếu đăng nhập báo “Hệ thống tài khoản chưa được cấu hình” là thiếu/sai tên
   biến môi trường ở bước 5 — sửa xong phải **Deploy lại** (Deployments →
   ⋯ → Retry deployment) mới nhận biến mới.

## Sau khi test đạt

- Gửi link `sinhhoc3dnew.pages.dev` cho học sinh dùng thay link Vercel đang paused.
- Mỗi lần đẩy nhánh `main`, Cloudflare tự build bản mới; các nhánh khác
  thành bản Preview riêng. Trước khi sửa luôn lấy bản mới nhất của `main` về.
- Địa chỉ Turso ghi trong `wrangler.toml` (mục `[vars]`): khi có tệp này, Cloudflare bỏ qua
  biến kiểu Text đặt trên Dashboard, chỉ nhận biến kiểu Secret.
- Vercel mở lại sau 24/01/2027 thì cân nhắc giữ Cloudflare làm chính cho web
  Sinh (băng thông tĩnh không giới hạn, tách khỏi hạn mức CPU của Giáo viên Plus).

## Test local đã làm (không cần token thật)

```bash
npm run build
npx wrangler pages dev dist --port 8791
# POST /api/rpc {"action":"health"} → {"configured":false} khi chưa đặt env
```

Đã kiểm: trang chủ 200, file mô hình `.glb.b64` tải 200, health/login khi chưa
cấu hình env trả đúng trạng thái, và với Turso giả lập local thì mật khẩu hash
định dạng cũ đăng nhập đúng, cookie phiên cấp/đọc đúng, cookie giả bị từ chối.
Chưa kiểm: đăng nhập thật trên Turso live (cần biến môi trường thầy tự dán ở bước 5).
