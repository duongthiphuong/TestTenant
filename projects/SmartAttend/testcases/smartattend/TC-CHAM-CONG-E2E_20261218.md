# Test case — Chấm công E2E (SATCK)

> Blueprint `blueprint_CK_20261218.md` · QA `ok` 2026-12-18 · **D-08**  
> Nguồn máy: `tc-data/satck.js` · Excel sheet «Chấm công E2E»  
> Charter: `charters_SATCK_ET-CK-01_20261218.md`

## Tóm tắt

| Nhóm | ID | Số case |
|------|-----|---------|
| UC-01 Seed + cleanup | 01–03, 99 | 4 |
| UC-02 Terminals + map | 10–13 | 4 |
| UC-03 Vào EP/BVA | 20–27 | 8 |
| UC-04 Ra EP/BVA | 30–36 | 7 |
| UC-05 DT vào×ra | 40–42 | 3 |
| UC-06 Lặp + EG | 50–54, **53b** | 6 |
| UC-07 Ca chồng | 60–64 | 5 |
| Cleanup cuối | 99 | 1 |
| **Tổng** | | **37** |

> Jordan QA `tất cả` #1–#9 (2026-12-18): `99` cuối sheet · chain BLOCKED · HS riêng case ra · sàn `_61` · `_52` không phá TB seed · `_53b` mã rỗng · chờ ≤60s.

## Quy tắc nhãn (D-08)

| Giờ (seed ca) | Nhãn |
|---------------|------|
| Vào &lt; 08:00 | ngoài ca |
| Vào 08:00–08:14 | đúng giờ |
| Vào 08:15–11:00 | muộn |
| Ra &lt; 10:30 | về sớm |
| Ra 10:30–11:00 | đúng giờ |
| Ra &gt; 11:00 / ngoài mọi ca | ngoài ca |

Chi tiết bước/expected: xem Excel hoặc `tc-data/satck.js`.
