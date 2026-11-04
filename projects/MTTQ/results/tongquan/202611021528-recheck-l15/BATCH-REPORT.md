# Recheck L-15 — REOPEN (triệu chứng đổi)

## Dấu vân tay môi trường

| Mục | Giá trị |
|---|---|
| URL | `https://ubmattran-caobang.ddns.net` (UAT) — cùng hệ lượt gốc |
| Commit kho test | `0275943` |
| Thời điểm | 2026-11-02 08:28–08:29Z |
| Case gốc | `TQ-01.1` · `TQ-01.5` · `TQ-01.6` (gom L-15) · lượt gốc 2026-08-13 `reports/tongquan/LESSONS.md` |
| Chứng nhân | `TQ-01.4` (lần trước PASS) |
| Tài khoản | `QA-AT-mttq-xa-a`, `QA-AT-mttq-tinh`, `QA-AT-hdnd-tinh`, `QA-AT-ubnd-tinh` (+ `admin` chứng nhân) |
| Script | `testcases/tongquan/recheck-l15.mjs` |
| ADO | #8098 |

## Self-test / chứng nhân

- Phiên nghiệp vụ OK; chưa đăng nhập không vào `/admin/Home`.
- `TQ-01.4` Passed 5/5 (bảng = Processing; không thẻ vượt P+F).

## Chẩn đoán phạm vi (so với gốc 13/08)

| Tài khoản | bảng | P | F | P+F | SUM tháng | Quá hạn | overdue P+F |
|---|---|---|---|---|---|---|---|
| QA-AT-mttq-xa-a | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| QA-AT-mttq-tinh | 0 | 0 | 20 | 20 | 0 | 0 | 0 |
| QA-AT-hdnd-tinh | 9 | 9 | 10 | 19 | 0 | 0 | 0 |
| QA-AT-ubnd-tinh | 7 | 7 | 3 | 10 | 0 | 0 | 0 |
| admin | 25 | 25 | 0 | 25 | 9 | 0 | 0 |

Trước đây SUM tháng = P+F và bảng = P → lệch. Nay SUM tháng **không** bằng P+F (thường = 0).

## 3 lần case gốc

| Lần | TQ-01.1 | TQ-01.5 | TQ-01.6 | L-15 phạm vi cũ (P+F) |
|---|---|---|---|---|
| 1–3 | Passed | Blocked/Passed* | Failed | Passed (không còn lệch kiểu cũ) |

\* `TQ-01.5` Blocked khi tài khoản không có cột lĩnh vực; Passed trên hdnd/ubnd tỉnh.

## Đối chiếu triệu chứng

| | Lượt 13/08 | Lượt 02/11 |
|---|---|---|
| Thẻ Quá hạn vs bảng (`mttq-xa`) | 35 vs 0 (hoặc ~30 vs ~1) | 0 vs 0 — hết lệch kiểu đó |
| TQ-01.1 Chờ/Đang vs bảng | FAIL nhiều tài khoản | **PASS 3/3** |
| Biểu đồ tháng vs bảng | FAIL vì đếm **thừa** (P+F) | FAIL vì đếm **thiếu** (SUM=0, bảng>0) — HTML xác nhận bar value = 0 |

## Kết luận

**REOPEN.** Một phần triệu chứng gốc đã hết (`TQ-01.1`, thẻ Quá hạn không còn đếm thừa so với bảng trên mẫu đo). Case `TQ-01.6` vẫn Failed với hành vi **mới**: biểu đồ «tiếp nhận theo tháng» toàn 0 trong khi bảng còn hồ sơ đang xử lý.

Không chạy regression — case gốc chưa sạch.

## Dev / QA cần biết

- Không mô tả lại «vẫn 30 vs 1» — số đó không còn trên UAT hôm nay.
- Cần xử lý: biểu đồ tháng không phản ánh hồ sơ đang có trên bảng (cùng màn, cùng tài khoản).
