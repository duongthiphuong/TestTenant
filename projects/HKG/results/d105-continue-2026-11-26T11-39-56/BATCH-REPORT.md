# Báo cáo — HKG D-105 continue (sau L-148)

## Dấu vân tay môi trường
- URL: https://imeeting.ddns.net
- Tài khoản: admin_A (+ alias theo case)
- Thời điểm: 2026-11-26T11:40:31.540Z
- Bug đã log: L-148 #8817 (popup Thêm TV thiếu bắt buộc trưởng)

Tiến độ: 5 · PASS 4 · FAIL 1 · BLOCKED 0

## FAIL
### HKG_NTG_27
- put=0 putOk=false memCount=1 cells=|NND011|QA-AUTOTEST NTG_06 202611261839|Cá nhân|1|
- evidence\HKG_NTG_27\HKG_NTG_27__after.png

## BLOCKED

## PASS
HKG_NTG_14, HKG_NTG_06, HKG_NTG_16, HKG_NTG_28

## Dọn dẹp
[
  {
    "kind": "group-api",
    "name": "QA-AUTOTEST NTG_14 202611261839",
    "status": 200
  },
  {
    "sweep": "group-api",
    "name": "QA-AUTOTEST NTG_14 202611261839",
    "status": 0,
    "id": "d429253a-fbb0-6ef6-73c3-aef60b8288db"
  },
  {
    "kind": "group-api",
    "name": "QA-AUTOTEST NTG_06 202611261839",
    "status": 200
  },
  {
    "ntg27_alt": 0
  },
  {
    "sweep": "group-api",
    "name": "QA-AUTOTEST NTG_06 202611261839",
    "status": 0,
    "id": "d429253a-cbcf-2905-d1bf-a0dc32ad35b9"
  }
]

## Bài học / TC đề xuất
| # | Quan sát | Ghi chú |
|---|---|---|
| L1 | Popup Thêm TV không có trưởng | L-148 #8817 — đã siết TC |