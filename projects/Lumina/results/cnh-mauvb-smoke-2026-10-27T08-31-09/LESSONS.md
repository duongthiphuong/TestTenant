# LESSONS — smoke CNH/MAUVB 2026-10-27

## Quan sát UI / API

1. **YC chưa lên build:** `/api/v1/users/me` không có `chức vụ` / `lĩnh vực` / `chuyên môn` (chỉ nickname, email, timezone, language…). Thư viện mẫu VB không thấy trên menu.
2. **False positive marketing:** Landing/trang chủ có chữ “lĩnh vực”, “chuyên môn” trong mô tả sản phẩm → không được coi là form hồ sơ. Lần sau chỉ tin khi thấy **label form + input** hoặc field API.
3. **Credential:** alias `user_A` trong `account.md` **sai mật khẩu** trên UI; `admin` đăng nhập được. Cần cập nhật `account.md` (không commit) hoặc cấp lại mật khẩu user.
4. **Login SPA:** phải `networkidle` + `getByTestId('auth-email'|'auth-password'|'auth-submit')` — `domcontentloaded` + `input[type=text]` timeout.
5. **Marketing “Xuất báo cáo” / “theo mẫu có sẵn”** trên landing ≠ module thư viện mẫu YC-1 — đừng map nhầm với MAUVB.

## TC đề xuất bổ sung (khi YC lên)

- Case probe API: `GET /api/v1/users/me` có đủ 3 field mới (contract test).
- Case đăng nhập âm: mật khẩu lệch → message rõ (đã thấy trên UI).
