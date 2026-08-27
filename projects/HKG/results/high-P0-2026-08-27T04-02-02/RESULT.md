# HKG High (P0) — kết quả chạy Web

Thời điểm: 2026-08-27T04:02:02Z  
URL: https://hopkhonggiay.ddns.net  
Tài khoản: admin_A

## INVALIDATED một phần (E-04) — đọc trước khi trích số

| ID | Lượt đầu | Vì sao huỷ |
|---|---|---|
| `HKG_SM_05` | PASS | Evidence vẫn là trang **Danh sách phiên họp** — chưa mở chi tiết |
| `HKG_SM_55` | PASS | Form báo «Loại phiên họp/Địa điểm không được để trống»; giờ vẫn 11:02→15:02 — **không đo** validation giờ |
| `HKG_SM_56` | PASS | Cùng lý do — chưa điền dropdown bắt buộc, chưa đổi ngày |

**Cấm trích PASS của 3 case trên.** Recheck: `results/high-P0-recheck-*`.

## Kết quả còn đứng

| ID | Kết quả | Ghi chú |
|---|---|---|
| HKG_SM_01 | PASS | Thoát màn đăng nhập → /meetings (có ảnh) |
| HKG_SM_04 | PASS | admin_A thấy danh sách phiên (admin hệ thống ≠ «được mời» — caveat Q-HKG-01) |
| HKG_SM_05 | INVALIDATED | xem bảng trên |
| HKG_SM_53 | FAIL | Lưu không thấy QA-AUTOTEST trên list — modal thiếu Loại/Địa điểm/Chủ trì |
| HKG_SM_54 | BLOCKED | phụ thuộc SM_53 |
| HKG_SM_55 | INVALIDATED | xem bảng trên |
| HKG_SM_56 | INVALIDATED | xem bảng trên |
| còn lại ~26 High | BLOCKED | Q-HKG-01 / Mobile / D-04 — chi tiết `RESULT.json` |

## Cổng môi trường
- hopkhonggiay.ddns.net HTTP 200 · login admin_A → 302 /meetings
- qctech.ddns.net:44383 (trong TC cũ): DNS không resolve → không dùng

## Circuit breaker
BLOCKED chiếm phần lớn vì Q-HKG-01. Không chạy Medium/Low cho tới khi bổ sung account.
