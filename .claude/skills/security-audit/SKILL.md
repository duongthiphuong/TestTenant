---
name: security-audit
description: >-
  Kiểm thử bảo mật, phân quyền API/OData, vòng đời phiên (session/OIDC) và upload bypass — có preset chuyên biệt
  cho stack ABP / ASP.NET Core / OData / OIDC. Gồm 2 phần: bảo mật thụ động (an toàn trên QC/Prod) và kiểm tra
  phân quyền/upload có kiểm soát. Dùng khi user yêu cầu "audit bảo mật", "test phân quyền API", "quét OData",
  hoặc được gọi từ luồng B của site-audit.
---

# Security Audit — Bảo Mật, Phân Quyền API/OData & Session (ABP/OIDC Preset)

## Nguyên tắc an toàn (KHÔNG VI PHẠM)
- **Không phá hoại:** Không brute-force, không DoS/flood, không xóa/sửa dữ liệu thật. Thử sai mật khẩu tối đa 1 lần/tài khoản.
- **Dừng ở mức chứng minh tồn tại:** Tìm thấy IDOR chỉ đọc 1 bản ghi mẫu hoặc `$count=true`; thử IDOR ghi chỉ sửa trên bản ghi `[TEST QC]` do mình tạo rồi khôi phục lại ngay.
- **Che PII/Secret trước khi lưu bằng chứng `.txt`:** Che SĐT, email, ngày sinh thật (`***`), giá trị cookie, Bearer token, mật khẩu (`[pw]`).

---

## Phần 1 — Bảo mật thụ động & Hạ tầng (An toàn trên mọi môi trường)

Chạy bằng `curl` / `openssl` / Playwright (chỉ đọc) trên cả **Frontend host** và **Backend/SSO host**:

| # | Hạng mục | Lệnh / Cách kiểm | Kỳ vọng |
|---|---|---|---|
| 1 | **HTTP → HTTPS** | `curl -I http://<host>/` (cả FE lẫn SSO) | `301` hoặc `308` sang `https://` (không `502`/timeout) |
| 2 | **TLS & Chứng chỉ** | `openssl s_client -connect <host>:443` | Bật TLS 1.2/1.3, tắt TLS 1.0/1.1; cảnh báo nếu cert hết hạn `< 45 ngày` |
| 3 | **Security Headers** | `curl -I https://<host>/` và `/Account/Login` | Có `Strict-Transport-Security` (`max-age>=31536000`), `X-Content-Type-Options: nosniff`, `X-Frame-Options` / `CSP frame-ancestors`, `Referrer-Policy`, `Permissions-Policy`, `CSP` có `default-src`/`script-src` chặt |
| 4 | **Cookie Flags** | Kiểm `Set-Cookie` khi login (cả `.AspNetCore.Antiforgery.*`, `CookieTempDataProvider`, `XSRF-TOKEN`) | Mọi cookie nhạy cảm có `Secure`, `HttpOnly`, `SameSite` phù hợp |
| 5 | **CORS** | `GET`/`OPTIONS` kèm `Origin: https://evil.example` và `Origin: null` | Không phản chiếu `Access-Control-Allow-Origin` lạ kèm `Allow-Credentials: true` |
| 6 | **Exposed Files** | Kiểm `/.env`, `/.git/HEAD`, `/swagger`, `/hangfire`, `/appsettings.json`, `/backup.zip` | Không trả file nhạy cảm (404/302/SPA fallback); ghi nhận `/.well-known/openid-configuration` |
| 7 | **JS Bundle Mining** | Tải các file `.js` ở `/assets/`, kiểm `.js.map` và regex secret/key/URL nội bộ | Không lộ source map, không hardcoded secret/token |
| 8 | **Reverse Proxy IP** | Xem trang Nhật ký bảo mật / Phiên đăng nhập sau khi login từ ngoài | Ghi đúng IP công khai, không phải `127.0.0.1` (`X-Forwarded-For`) |

---

## Phần 2 — Xác thực & Vòng đời phiên (Auth / OIDC / Session)

1. **Chính sách mật khẩu & cấu hình Identity:** đọc `/api/abp/application-configuration` (kiểm `RequiredLength >= 8`, captcha, idle timeout, `PreventEmailEnumeration`).
2. **User Enumeration:** so sánh thông báo lỗi & thời gian phản hồi khi sai mật khẩu vs sai tên đăng nhập.
3. **Open Redirect:** thử `?ReturnUrl=https://evil.example` trên `/Account/Login`, `/Abp/Languages/Switch`, `/connect/authorize`, `/connect/endsession`, `/Account/Logout`.
4. **Token Storage:** kiểm tra `localStorage` / `sessionStorage` xem có lưu `access_token` / `refresh_token` / `id_token` không (rủi ro chiếm phiên lâu dài nếu dính XSS).
5. **Session Revocation (3 kịch bản bắt buộc):**
   - **Đăng xuất:** dùng lại access/refresh token sau khi logout → phải bị từ chối.
   - **Khóa tài khoản:** admin khóa user → login bị chặn và token đang hoạt động bị thu hồi.
   - **Admin đổi mật khẩu:** user đăng nhập giữ access + refresh token → admin đổi mật khẩu user → gọi lại API bằng access token cũ và xin token mới bằng refresh token cũ → **phải bị thu hồi** (nếu vẫn 200 là lỗi Trung bình/Cao).

---

## Phần 3 — Phân quyền UI & Bề mặt API / OData (RBAC + IDOR)

Chuẩn bị tối thiểu: `admin`, `norole` (không vai trò), `user_thuong` (vd Cán bộ), `user_quanly_khac` (vd Thư ký / QL lịch đơn vị không cùng đơn vị).

1. **Phân quyền UI:** đăng nhập từng vai trò, kiểm tra menu hiển thị và truy cập trực tiếp URL quản trị (`/admin/identity/users`, `/admin/meetings/<id>/config`...) → phải chặn `/auth/unauthorized`.
2. **Quét toàn bộ endpoint OData với token `norole` và `user_thuong`:**
   - Gọi `GET /odata/<Entity>?$count=true&$top=3` trên **mọi** entity có trong hệ thống (vd: `Meetings`, `MeetingViews`, `MeetingAttendees`, `MeetingGuests`, `Users`, `VotingList`, `SurveyList`, `ObjectAssigns`...).
   - **Bắt buộc kiểm:**
     - Có trả `200` kèm dữ liệu không thuộc quyền/PII (SĐT, email, ngày sinh) không?
     - Có bất nhất giữa `/odata/Meetings` (0) và `/odata/MeetingViews` (lộ toàn bộ) không?
     - Có endpoint nào làm server crash/đóng kết nối với user thường không?
3. **IDOR Đọc (Horizontal & Vertical):**
   - Admin tạo bản ghi nháp `[TEST QC]`.
   - Dùng token `norole` / `user_thuong` (không được mời) gọi các API chi tiết: `GET /api/.../{id}`, `get-meeting-attendees`, `get-document-topics`, `documents/tree`, `/api/voting/{id}` → phải trả `403` JSON (không `200`, không `302` về `/Error`).
4. **IDOR Ghi (Write IDOR):**
   - Dùng token vai trò trung gian (`thuky` / `qllichdv` không thuộc phiên/đơn vị) gọi `PUT /api/meeting-config/{id}`, `DELETE`, `publish` lên phiên `[TEST QC]` của admin → phải trả `403`. (Nếu `200`, khôi phục tiêu đề ngay và ghi lỗi **Cao**).
5. **Stack Trace & Mã lỗi API:**
   - Gọi OData sai cú pháp: `/odata/Meetings?$top=abc`, `?$filter=badfield eq 1`, `?$select=nope` bằng user thường → kiểm tra có lộ `innererror.stacktrace` hay tên class nội bộ không.
   - Kiểm tra lỗi validate nghiệp vụ có bị trả sai mã `403` (thay vì `400`/`409`) hoặc lỗi quyền bị `302` thay vì `401`/`403` JSON không.

---

## Phần 4 — Upload Bypass & Input Validation

1. **Upload Bypass (test trên MỌI điểm upload: tài liệu, ảnh đại diện, ảnh phòng, mẫu):**
   - Tải lên các file vô hại nhưng sai định dạng: `.exe` (text 86B), `.html` (`<p>test</p>`), `.svg`, `.txt`, và file đuôi `.png` nhưng nội dung là HTML (kiểm magic bytes).
   - Kỳ vọng: server trả `400` (whitelist extension + MIME + magic bytes), input có `accept`. Nếu chấp nhận `200`/`204` → lỗi **Cao**. Nhớ xóa file test / khôi phục ảnh đại diện sau khi test.
2. **XSS & Input Format:**
   - Chèn marker vô hại `<b>TESTQC</b>` vào tiêu đề phiên, họ tên user → xác nhận được HTML-escape khi hiển thị.
   - Nhập SĐT sai định dạng (`abc<xyz>`, 15 chữ số) ở form User và Khách mời.

---

## Đầu ra
- Ghi `findings-B.json` (đúng schema của `audit-report-html`), `security-checklist.json` (23+ hạng mục: `pass` / `warn` / `fail`), và thư mục `shots/B/` chứa ảnh + file `.txt` đã che PII.
