# Recheck AIS-IMG-FUNC-015 — 2026-12-09

## Kết luận
**PASS** · phân loại FAIL cũ: **Automation Issue** (không mở được droplist Phong cách).

## Quan sát
- Mở listbox Phong cách: có **«Poster quảng cáo»**
- API `/styles`: `name=Poster`, `prompt_hint=advertising poster`
- Khớp `decisions.md` Qa3 / locale UI

## Cập nhật
- `ais-img-2026-12-08T09-53-47`: FAIL → PASS (48 PASS / 6 FAIL)
- Vá `run-ais-img.js` handler FUNC-015 (click trigger theo label + đọc `[role=listbox]`)
