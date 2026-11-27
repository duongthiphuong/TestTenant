# Báo cáo — HKG D-105 continue (sau L-148)

## Dấu vân tay môi trường
- URL: https://imeeting.ddns.net
- Tài khoản: admin_A (+ alias theo case)
- Thời điểm: 2026-11-26T11:41:08.624Z
- Bug đã log: L-148 #8817 (popup Thêm TV thiếu bắt buộc trưởng)

Tiến độ: 1 · PASS 0 · FAIL 0 · BLOCKED 1

## FAIL

## BLOCKED
### HKG_NTG_27
- blockedCause=TOOL · PUT group-general members HTTP 0; UI drawer trước đó bị mask. memCount=1

## PASS
(chưa)

## Dọn dẹp
[
  {
    "kind": "group-api",
    "name": "QA-AUTOTEST NTG_06 202611261840",
    "status": 200
  },
  {
    "ntg27_alt": 0
  },
  {
    "sweep": "group-api",
    "name": "QA-AUTOTEST NTG_06 202611261840",
    "status": 0,
    "id": "d529253a-666b-b7c6-8020-c40bbf5e8993"
  }
]

## Bài học / TC đề xuất
| # | Quan sát | Ghi chú |
|---|---|---|
| L1 | Popup Thêm TV không có trưởng | L-148 #8817 — đã siết TC |