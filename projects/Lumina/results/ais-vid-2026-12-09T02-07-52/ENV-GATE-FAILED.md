# ENV GATE FAILED — AIS-VID rerun 2026-12-09

## Dấu vân tay
- URL đã bắn vào / dự kiến: `https://lumina-qctechnology.ddns.me`
- Thời điểm thử: 2026-12-09 ~09:07 ICT
- Run ID dự kiến: `ais-vid-2026-12-09T02-07-52`
- Mục tiêu lượt này: rerun FAIL cascade textarea + FUNC-002/005/006 sau khi vá `gotoTaoVideo`

## Đã thử gì
| Bước | Kết quả |
|---|---|
| DNS `lumina-qctechnology.ddns.me` | OK → `4.194.95.203` |
| TCP/HTTPS `:443` | **TIMEOUT** (~20s) — không bắt tay TLS |
| Playwright `page.request.get(BASE)` timeout 20s | **FAIL** — không có HTTP status |
| Login / quota / textarea | **chưa chạy** (dừng đúng cổng môi trường) |

## Gate snapshot
```json
{
  "login": false,
  "quota": null,
  "textarea": false,
  "http": null
}
```

## Quyết định (E-01 / Phase 0.5)
**KHÔNG chạy batch chính.** Số liệu FAIL/PASS từ môi trường chết sẽ không đáng tin.

## Khi UAT sống lại — lệnh rerun sẵn

```powershell
$env:AIS_VID_ONLY = "AIS-VID-FUNC-002,AIS-VID-FUNC-005,AIS-VID-FUNC-006,AIS-VID-FUNC-015,AIS-VID-SAFE-001,AIS-VID-SAFE-002,AIS-VID-SAFE-003,AIS-VID-SAFE-004,AIS-VID-SAFE-005,AIS-VID-SAFE-007,AIS-VID-SPEC-003,AIS-VID-SPEC-005,AIS-VID-STATE-002,AIS-VID-UI-008,AIS-VID-VI-001,AIS-VID-VI-002,AIS-VID-VI-003,AIS-VID-VI-004,AIS-VID-VI-005"
node projects/Lumina/automation/run-ais-vid.js
```

Ghi chú: `AIS-VID-VAL-005` **không** đưa vào rerun — FAIL thật (maxLength vs D-09), không phải cascade textarea.

## Patch đã có sẵn trong runner (chờ UAT để chứng minh)
- `gotoTaoVideo`: retry ×3, Escape, «Tạo phiên mới»/«Quay lại», reload, re-login `sessionUser`
- `clickMode` / `clickRatio`: click bằng `evaluate` (không phụ thuộc role name)
- FUNC-002/005/006: assert nới theo class/aria khi thiếu `aria-pressed`
