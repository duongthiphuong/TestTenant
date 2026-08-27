# HKG High — chạy với fixture QA_Qc (2026-08-27)

## Fingerprint
- URL: `https://hopkhonggiay.ddns.net`
- Phiên: `QA_Qc` · id `3a235453-7e9d-ec49-7945-a286dc0dd1bf` · **Công bố**
- Account: `chu_tri` / `thu_ky` / `ho_tro` / `thanh_vien` / `quan_ly`
- QA xác nhận: QA hỗ trợ cố ý nằm ở Người tham gia

## Kết luận

**Không chạy được case trong phiên** (`HKG_SM_08` và chuỗi điểm danh / phát biểu / phiếu / ghi chú).

| Kiểm | Kết quả |
|---|---|
| Fixture thành phần | Đúng (đã check trước) · thấy trên trang chủ `chu_tri`… |
| Click QA_Qc / mở `/scheduler?meetingId=…` | **AccessDenied** — «Từ chối truy cập» |
| Policy ABP (probe trước) | `chu_tri` / `thanh_vien`: **không** có `MeetingManage.MANAGER_PERSONAL_SCHEDULE` · admin có |

Phân loại: **Environment Issue / Permission** — mời làm chủ trì OK, nhưng user **chưa được cấp quyền module Lịch cá nhân (`/scheduler`)**. Không phải FAIL sản phẩm nghiệp vụ «Bắt đầu phiên».

## Case ghi nhận lượt này

| ID | Status | Lý do |
|---|---|---|
| HKG_SM_08 | BLOCKED | chu_tri không vào được `/scheduler` (AccessDenied) |
| HKG_SM_09 · 52 · 13 · 15 · 16 · 19 · 20 · 22 · 23 · 26 · 29 · 31 · 34 · 35 · 38 · 40 · 43 · 44 · 50 · 51 | BLOCKED | phụ thuộc vào được phiên (sau SM_08) — cùng cổng quyền |
| HKG_SM_27 | BLOCKED | D-04 (giữ) |
| HKG_SM_28 · 32 · 42 | BLOCKED | thiếu account ủy quyền (Q-HKG-01) |
| HKG_SM_30 | BLOCKED | Mobile/APK |

Evidence: `results/probe-qa-qc-join/` · `results/check-QA_Qc/`

## Cần Dev/Admin hệ thống

Cấp cho các user QA (`QA_chutri`, `QA_TK`, `QA_hotro`, `QA_TV`, …) quyền tương đương **Quản lý lịch họp cá nhân** / `MeetingManage.MANAGER_PERSONAL_SCHEDULE` (hoặc role tham gia phiên đúng thiết kế), rồi báo lại để chạy `HKG_SM_08`.
