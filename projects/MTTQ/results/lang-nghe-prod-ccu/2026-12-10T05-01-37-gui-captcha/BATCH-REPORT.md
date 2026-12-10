# BATCH-REPORT — CCU gửi KN + vượt CAPTCHA (đọc SVG)

## Fingerprint
- URL: `https://langnghedannoi.caobang.gov.vn`
- VU: 10 → 50
- Prefix: `QA-AUTOTEST-PROD-CCU-`
- Cleanup: **CLEANUP_OK**
- Chấm: **OBSERVATION**

| VU | N | OK | Err | Err% | p50 | p95 | max |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 10 | 10 | 2 | 8 | 80.0% | 774 | 953 | 953 |
| 50 | 50 | 1 | 49 | 98.0% | 1254 | 1254 | 1254 |

## HS tạo
Tổng **3**
- KN-20261210-C6113BD3 `3a257081-4b0a-b5df-9bd6-ef88ae4d3100`
- KN-20261210-50D50E3B `3a257081-4b7d-f4d1-5abc-0c6262f99e71`
- KN-20261210-628FCCF5 `3a257081-a859-e054-bad4-36ed29f60e52`

## Quan sát
- **Đã vượt CAPTCHA** bằng cách QA: đọc chữ trong SVG (không tắt captcha server).
- Gửi đồng thời: 10 VU còn ~20% thành công; 50 VU ~2% — lỗi chủ yếu `fetch failed` + **409** concurrency («Dữ liệu bạn gửi đã bị người dùng/khách hàng khác thay đổi…»), cùng kiểu xung đột như CreateManual CCU.
- Cleanup **CLEANUP_OK** — 3 HS đã soft-delete.

## Ghi chú
- CAPTCHA: GET `/api/public/captcha` → đọc SVG → POST `/api/public/captcha/verify` `{captchaId,answer}` → `CaptchaToken`
- Submit: POST `/api/public/petitions` (PascalCase) session login
- Pre-clean probe `KN-20261210-56249E75`: true