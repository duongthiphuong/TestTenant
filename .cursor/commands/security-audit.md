Kiểm thử bảo mật, phân quyền API/OData, vòng đời phiên (OIDC/Session) và upload bypass (có preset ABP/ASP.NET Core/OData).

**Đọc `.claude/skills/security-audit/SKILL.md` và làm theo đúng 4 phần:**
1. Bảo mật thụ động & hạ tầng (HTTP→HTTPS, TLS/cert, headers, cookies, CORS, exposed files, JS secrets, reverse proxy IP).
2. Xác thực & vòng đời phiên (enumeration, open redirect, token storage, revoke token khi logout/khóa/đổi mật khẩu).
3. Phân quyền UI & bề mặt API/OData (`norole` + các role chuẩn, quét mọi `/odata/*`, IDOR đọc & ghi, stack trace OData).
4. Upload bypass (`.exe`/`.html`/`.svg`/magic bytes ở mọi endpoint upload) & input validation.

Luôn che PII/cookie/token trước khi lưu bằng chứng `.txt`.
