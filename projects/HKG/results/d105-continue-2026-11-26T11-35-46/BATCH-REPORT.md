# Báo cáo — HKG D-105 continue (sau L-148)

## Dấu vân tay môi trường
- URL: https://imeeting.ddns.net
- Tài khoản: admin_A (+ alias theo case)
- Thời điểm: 2026-11-26T11:36:56.907Z
- Bug đã log: L-148 #8817 (popup Thêm TV thiếu bắt buộc trưởng)

Tiến độ: 4 · PASS 2 · FAIL 2 · BLOCKED 0

## FAIL
### HKG_DV_20
- Application Bug L-148 #8817 · popup không có control chọn trưởng. Preview: Thêm thành viên — QA-AUTOTEST Đơn vị test HKG Đã chọn 0 người dùng Tên đăng nhập Họ tên Email Chức vụ thamdu Lê Quốc Huy thamdu@local.dev — chutoa Nguyễn Văn Minh chutoa@local.dev — hotro Phạm Thu Hà hotro@local.dev — QA_khach QA-AUTOTEST Khách mời QA qa_khach@qa-autotest.local —
- evidence\HKG_DV_20\HKG_DV_20__popup.png
### HKG_NTG_14
- code«» cells=
- evidence\HKG_NTG_14\HKG_NTG_14__row.png

## BLOCKED

## PASS
HKG_DV_07, HKG_NTG_01

## Dọn dẹp
[
  {
    "kind": "group",
    "name": "QA-AUTOTEST NTG_14 202611261835"
  },
  {
    "sweep": "group-api",
    "name": "QA-AUTOTEST NTG_14 202611261835",
    "status": 0
  }
]

## Bài học / TC đề xuất
| # | Quan sát | Ghi chú |
|---|---|---|
| L1 | Popup Thêm TV không có trưởng | L-148 #8817 — đã siết TC |