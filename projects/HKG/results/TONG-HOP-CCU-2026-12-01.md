# Tổng hợp CCU HKG — 2026-12-01

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay

- UI: `https://imeeting-qc.qchub.vn`
- API origin (bắt lúc login): `https://imeeting.qchub.vn`
- env config CCU: `product-qc` (không phải `prod`)
- Admin alias: `quantri`
- Unique identities: **10** (`qa-ccu-01`…`qa-ccu-10`) — CCU thật
- Ramp mỗi scenario: VU **1 → 5 → 10**, chạy **tuần tự** (1 case/lần)

## Seed

- `results/ccu-seed-users-2026-12-01T05-21-57` — loginOk **10/10**
- Secrets local: `automation/ccu/ccu-secrets.local.json` (gitignore)
- Fixture giữ: 10 user `QA-AUTOTEST-CCU-*` để xoay tăng dần; dọn: `node seed-ccu-users.js --purge`

## Kết quả VU=10 (p95 / errorRate)

| Scenario | p95 (ms) | errorRate | Thư mục kết quả |
|---|---:|---:|---|
| 01-login-lich | 470 | 0% | `ccu-01-login-lich-2026-12-01T05-24-13` |
| 02-vao-phong | 706 | 0% | `ccu-02-vao-phong-2026-12-01T05-25-51` |
| 03-bieu-quyet | 265 | 0% | `ccu-03-bieu-quyet-2026-12-01T05-36-40` |
| 04-mo-tai-lieu | 237 | 0% | `ccu-04-mo-tai-lieu-2026-12-01T05-38-12` |
| 05-nhieu-phien | 594 | 0% | `ccu-05-nhieu-phien-2026-12-01T05-29-27` |
| 06-phat-bieu | 293 | 0% | `ccu-06-phat-bieu-2026-12-01T05-31-07` |
| 07-ghi-chu | 578 | 0% | `ccu-07-ghi-chu-2026-12-01T05-39-50` |

## Ghi chú kỹ thuật

- 03: contract phiếu theo showcase (`/api/survey` + `survey-response` upsertDto).
- 04: gắn TL bằng `PUT /api/meeting-config` (endpoint `meeting-topic-multiple` 404 trên product-qc); đo `get-document-topics`.
- 07: `POST MeetingPersonalNotes` không mở (405/404); đo ghi qua `POST /api/MeetingEvent` type=1 + GET odata PersonalNotes.
- Cleanup phiên: `EndMeeting` / cancel rồi `deletes` (tránh 403 khi phiên đang chạy).

## Cách chạy lại

```powershell
cd projects/HKG/automation/ccu
node run.cjs --scenario 01-login-lich --run --ramp
node run.cjs --all --run --ramp
```
