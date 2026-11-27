# Báo cáo — HKG D-105 continue (sau L-148)

## Dấu vân tay môi trường
- URL: https://imeeting.ddns.net
- Tài khoản: admin_A (+ alias theo case)
- Thời điểm: 2026-11-26T11:39:28.104Z
- Bug đã log: L-148 #8817 (popup Thêm TV thiếu bắt buộc trưởng)

Tiến độ: 22 · PASS 5 · FAIL 3 · BLOCKED 14

## FAIL
### HKG_DV_20
- Application Bug L-148 #8817 · popup không có control chọn trưởng. Preview: Thêm thành viên — QA-AUTOTEST Đơn vị test HKG Đã chọn 0 người dùng Tên đăng nhập Họ tên Email Chức vụ thamdu Lê Quốc Huy thamdu@local.dev — chutoa Nguyễn Văn Minh chutoa@local.dev — hotro Phạm Thu Hà hotro@local.dev — QA_khach QA-AUTOTEST Khách mời QA qa_khach@qa-autotest.local —
- evidence\HKG_DV_20\HKG_DV_20__popup.png
### HKG_NTG_14
- code«NND009» cells= apiCode=NND009
- evidence\HKG_NTG_14\HKG_NTG_14__row.png
### HKG_NTG_16
- memOk=false noHead=true cells=|NND010|QA-AUTOTEST NTG_06 202611261838|Cá nhân|1|
- evidence\HKG_NTG_16\HKG_NTG_16__row.png

## BLOCKED
### HKG_MOI_01
- blockedCause=TOOL · chưa mở được control mời Đơn vị trên form phiên · body=Tạo mới phiên họp AD Người tạo admin Bản nháp Thông tin phiên họp Nội dung phiên họp Tài liệu Phiếu lấy ý kiến Sơ đồ chỗ ngồi Xem trước Thông tin chung Tiêu đề
### HKG_MOI_12
- blockedCause=TOOL · chưa mở được control mời Nhóm
### HKG_MOI_03
- blockedCause=FEATURE · phụ thuộc gán trưởng qua popup Thêm TV ĐV — L-148 #8817 chưa fix. Không né Cấu hình › Thay đổi.
### HKG_MOI_04
- blockedCause=FEATURE · phụ thuộc gán trưởng qua popup Thêm TV ĐV — L-148 #8817 chưa fix. Không né Cấu hình › Thay đổi.
### HKG_MOI_06
- blockedCause=FEATURE · phụ thuộc gán trưởng qua popup Thêm TV ĐV — L-148 #8817 chưa fix. Không né Cấu hình › Thay đổi.
### HKG_MOI_07
- blockedCause=FEATURE · phụ thuộc gán trưởng qua popup Thêm TV ĐV — L-148 #8817 chưa fix. Không né Cấu hình › Thay đổi.
### HKG_MOI_08
- blockedCause=FEATURE · phụ thuộc gán trưởng qua popup Thêm TV ĐV — L-148 #8817 chưa fix. Không né Cấu hình › Thay đổi.
### HKG_MOI_11
- blockedCause=FEATURE · phụ thuộc gán trưởng qua popup Thêm TV ĐV — L-148 #8817 chưa fix. Không né Cấu hình › Thay đổi.
### HKG_MOI_23
- blockedCause=FEATURE · phụ thuộc gán trưởng qua popup Thêm TV ĐV — L-148 #8817 chưa fix. Không né Cấu hình › Thay đổi.
### HKG_MOI_25
- blockedCause=FEATURE · phụ thuộc gán trưởng qua popup Thêm TV ĐV — L-148 #8817 chưa fix. Không né Cấu hình › Thay đổi.
### HKG_UQ_88
- blockedCause=FEATURE · phụ thuộc gán trưởng qua popup Thêm TV ĐV — L-148 #8817 chưa fix. Không né Cấu hình › Thay đổi.
### HKG_UQ_89
- blockedCause=FEATURE · phụ thuộc gán trưởng qua popup Thêm TV ĐV — L-148 #8817 chưa fix. Không né Cấu hình › Thay đổi.
### HKG_UQ_91
- blockedCause=FEATURE · phụ thuộc gán trưởng qua popup Thêm TV ĐV — L-148 #8817 chưa fix. Không né Cấu hình › Thay đổi.
### HKG_PLB_80
- blockedCause=FEATURE · phụ thuộc gán trưởng qua popup Thêm TV ĐV — L-148 #8817 chưa fix. Không né Cấu hình › Thay đổi.

## PASS
HKG_DV_07, HKG_NTG_01, HKG_NTG_06, HKG_NTG_27, HKG_NTG_28

## Dọn dẹp
[
  {
    "kind": "group-api",
    "name": "QA-AUTOTEST NTG_14 202611261838",
    "status": 200
  },
  {
    "sweep": "group-api",
    "name": "QA-AUTOTEST NTG_14 202611261838",
    "status": 0,
    "id": "d329253a-3aa9-ba66-87f4-b91d29a64276"
  },
  {
    "kind": "group-api",
    "name": "QA-AUTOTEST NTG_06 202611261838",
    "status": 200
  },
  {
    "sweep": "group-api",
    "name": "QA-AUTOTEST NTG_06 202611261838",
    "status": 0,
    "id": "d329253a-c1c6-aa22-b557-b7a0e4c2562b"
  }
]

## Bài học / TC đề xuất
| # | Quan sát | Ghi chú |
|---|---|---|
| L1 | Popup Thêm TV không có trưởng | L-148 #8817 — đã siết TC |