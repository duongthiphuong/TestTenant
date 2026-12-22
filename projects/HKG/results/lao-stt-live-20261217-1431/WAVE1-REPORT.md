# WAVE 1 — Smoke UI Lào + STT

- RUN_ID: 20261217-1431
- Target: https://imeeting.ddns.net
- CER ngưỡng: ≤ 3% (D-LAO-03)

| Case | Verdict | Note |
|---|---|---|
| LAO_LG_00 | PASS | UI Lao sau login + chọn ລາວ |
| LAO_LG_OBS_lo_existing | FAIL | Đã có task language=lo FAILED: speakersSnapshot is not valid JSON (400) |
| LAO_LG_06 | PASS | Chữ Lào render ổn trên STT list |
| LAO_LG_01 | BLOCKED | Không thấy input[type=file]. formOpened=false. Cần đo tay nút + |

Evidence: `evidence/W1-*.png`