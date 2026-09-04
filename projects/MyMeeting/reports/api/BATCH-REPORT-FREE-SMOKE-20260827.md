# Free smoke — MyMeeting (2026-08-27)

## Dấu vân tay môi trường
- URL: `https://mymeeting.vn` + `:8443` (staging, D-09) · mock `https://integration-sandbox.ddns.net` (HTTP 200)
- Tài khoản: `user_QC` / `user_DEV` (alias) — token lấy lại qua Playwright SPA → `oidc.user` localStorage
- Thời điểm: 2026-08-27T07:41Z → 07:47Z
- Cổng E-01a: **ĐẠT** — `shared/measurement-integrity/selftest.js` 29/29
- Canary API: GET `/api/v2/templates` → 200 JSON (`user_QC`, `user_DEV`)
- Không chạy: folder 04/05 (cần người / tải nặng) · lane security · bộ UI sandbox 54 TC (đã chạy 24/08)

## Kết quả

| Batch | PASS | FAIL | BLOCKED | Báo cáo |
|---|---:|---:|---:|---|
| Folder 01 (Newman, 136 TC) | 131 | 5 | 0 | `BATCH-REPORT-20260827-144332.md` |
| Folder 02 (upload) | 2 | 1 | 3 | `BATCH-REPORT-FOLDER02-20260827-074642.md` |
| Folder 03 (cấu hình + E-01) | 4 | 0 | 0 | `BATCH-REPORT-FOLDER03-20260827-074211.md` |

## FAIL sàn
### Folder 01 (trùng pattern cũ)
- **MM_API_07, 08, 42** — 4xx thân rỗng / mã lệch (Q-MYM-38/39)
- **MM_API_09, 10** — hiện trạng cổng 443 đổi (401 thay vì 200+HTML) — Testcase Issue (Q-MYM-37)

### Folder 02
- **MM_API_62 FAIL** — `user_QC` upload kèm `templateId` của tenant `user_DEV` → **200** — còn BUG-MYM-009 (cách ly tenant ở `/processing/file`)

## BLOCKED (folder 02)
- MM_API_47 — thiếu `.m4a` thật
- MM_API_151/165 — phụ thuộc UC-10 (Q-MYM-50)

## Dọn dẹp
- Sweeper: 0 task `QA-AUTOTEST` sót · folder 02 cleanup DELETE+404: OK

## Vận hành đã làm trong lượt
- `_refresh-tokens.mjs` — lấy lại token khi hết hạn
- `_run-folder02-local.mjs` — path `fake.mp3` + case 62 dùng `ngan.mp3`
