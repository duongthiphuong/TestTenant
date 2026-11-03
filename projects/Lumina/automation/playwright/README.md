# Lumina — Playwright POM suite

Sinh bởi skill `gen-test-script`. Kế hoạch wave: [WAVES.md](./WAVES.md).

```bash
cd projects/Lumina/automation/playwright
npm install
npx playwright install chromium
# E-02: khớp hệ trước khi chạy
$env:LUMINA_TARGET_DU_KIEN='https://lumina.qctechnology.vn'
npm run test:w0
```

Credential: `projects/Lumina/account.md` (User: / Admin: + email/password) hoặc env  
`LUMINA_USER_EMAIL` / `LUMINA_USER_PASS` / `LUMINA_ADMIN_EMAIL` / `LUMINA_ADMIN_PASS`.  
Base URL: `LUMINA_BASE_URL` (mặc định `https://lumina.qctechnology.vn`).

Không commit `.auth/`, report, mật khẩu.

| Wave | Script | Ghi chú |
|---|---|---|
| W0 | `npm run test:w0` | Login + `.auth/admin.json` · `user.json` |
| W1 | `npm run test:w1` | `/thu-muc` · cần `LUMINA_ALLOW_CREATE=1` cho A_DS_02/03 |
| W2 | `npm run test:w2` | `/tro-chuyen` + completion · `LUMINA_ALLOW_CREATE=1` |
| W3 | `npm run test:w3` | filter tên + `reference.chunks` |
| Daily W0–W3 | `npm run test:daily` | cần `LUMINA_ALLOW_CREATE=1` |

Tách khỏi `automation/smoke-*.js` và `automation/ocr-testdata/` — hai đường song song.
