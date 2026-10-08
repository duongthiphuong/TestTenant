# Inventory reuse PASS vs gap — HKG Smoke Shared

> Sinh: 2026-08-20 · căn cứ plan 4 ngày + 9 test report khách trong `docs/HKG_doc/.../Tài liệu Test/`.
> Kho chưa có lượt chạy riêng (`defects/BUG-LIST.md` trống). Mobile **chưa từng** có report.

## Không gen lại (baseline web đã ~PASS)

| Module | ~Pass | ~Fail | ~Untest | Quyết định |
|---|---:|---:|---:|---|
| Loại phiên họp | 108 | 1 | 1 | Skip gen — spot-check nếu build đổi |
| Phòng họp | 161 | 8 | 1 | Skip gen |
| Cấu hình phiên họp | 827 | 13 | 44 | Skip gen hàng loạt; không phủ Untest email/SMS |
| Mẫu phiếu biểu quyết | 90 | 0 | 1 | Skip gen CRUD mẫu |
| Phiếu — CRUD/list/admin | ~550+ trong report phiếu | 0 | ít | Skip CRUD/filter/xóa hàng loạt |
| Quản trị phiên (tài liệu/TP) | 286 | 2 | 6 | Skip trừ khi đụng smoke |
| Sơ đồ chỗ ngồi | 106 | 3 | 21 | Web-only / bỏ đợt smoke nếu thiếu giờ |
| Màn hình chờ (chi tiết) | 374 | 9 | 8 | Reuse report; chỉ lấy 2–3 case xác nhận/báo vắng vào gói mới |

## Gap phải gen (tối giản)

| Gap | Lý do | Vào gói |
|---|---|---|
| Mobile toàn bộ UI đang họp / phiếu / lịch | Không có report mobile; Figma `WtuE9…` mới | Luồng 1–2 · Nền tảng Both/Mobile |
| Tham dự — diễn biến / phát biểu | Report có Untest cao; mobile có feed | UC-04 |
| Tham dự — tài liệu (smoke) | Untest rất lớn trên report; chỉ 1–2 case mở/xem | UC-05 |
| Phiếu trong phiên (khởi chạy → vote → công bố) | `(Tham dự) PBQ` ~24 case; `D-04` chưa tích hợp | UC-06…10 · BLOCKED khởi chạy nếu chưa tích hợp |
| Xác nhận tham dự / ủy quyền chặn vote | Luật D-04; mobile Figma chưa vẽ ủy quyền | UC-11 Web(+Mobile nếu có) · UC-12 Web |

## Quy ước bộ dùng chung

- Prefix ID: `HKG_SM`
- Nền tảng ghi đầu tên case: `[Both]` | `[Web]` | `[Mobile]`
- Biến thể chữ phiếu: Web **Công bố** · Mobile **Công khai kết quả** — cùng nghĩa (`D-12`); ghi text UI thật
- OTP: có mã là đủ (`D-13`); không bịa ngưỡng 4|6
- UC «chưa ưu tiên» (tọa độ / kết luận giao việc / chat emoji…): ngoài scope (`D-17`) — không gen
- **Ngoại lệ QA 2026-08-21:** smoke Web lên lịch Ngày/Thời gian bắt đầu–kết thúc (UC-14 / SM_53–58) — không gen lại cả module Cấu hình phiên
