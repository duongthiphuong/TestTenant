# Jordan review — Deep A–E (2026-12-16)

QA «có» = sửa Jordan + chạy P0 smoke.

## Điểm đã vá (#1–#8)

| # | Mục | Sửa |
|---|-----|-----|
| 1 | TCQ_90 hai invalid chữ+âm | Tách **TCQ_90** (chữ) + **TCQ_93** (âm) |
| 2 | TN_CTV_47 BVA thiếu biên | Đổi **EG+ASSUMPTION**; thêm **TN_CTV_53** (min) + **TN_CTV_54** (min+1) |
| 3 | HOM_02 thiếu snapshot quỹ | Snapshot + CLEANUP_FAILED |
| 4 | TCQ_89 biến động quỹ | Snapshot + cleanup bắt buộc |
| 5 | TCQ_84 / DSK_16–17 / KH_15 lưỡng khả | OBS / BLOCKED SPEC rõ |
| 6 | CD_34 hai invalid | Tách **CD_34** (thiếu tên) + **CD_37** (tiền < min) |
| 7 | TCQ_77 hai field | Tách **TCQ_77** (thiếu tiền) + **TCQ_94** (thiếu diễn giải) |
| 8 | DSK_15 | Ghi chú QA + không spam biên bản |

## P0 smoke UAT (lượt 2 — ổn định hơn về cuối)

`results/run-deep-p0-smoke-2026-12-16/` · **26** case · **PASS 19 · FAIL 7 · BLOCKED 0**

FAIL đáng chú ý:
- `/tim-kiem` và một số request QL công đức/thu/public **HTTP 500** hoặc network (UAT không ổn định giữa phiên)
- Tra cứu: path entry vẫn **Q-CONGDUC-18** (chưa chốt URL tra cứu CD)

Lượt 1 (trước khi UAT 500): PASS cao hơn trên admin (QrConfig, BCTC, Bảng vàng, Thu/Chi/Quy/Điểm TN…).
