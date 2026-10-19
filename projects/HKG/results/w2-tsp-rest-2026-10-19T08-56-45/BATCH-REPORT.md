# Báo cáo kiểm thử — HKG Phiên họp Tạo/Sửa còn thiếu

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin/meetings
- Commit / phiên bản: cf338ca | Tài khoản: admin_A
- Thời điểm: 2026-10-19T08:56:46.010Z → 2026-10-19T08:59:49.097Z
- Run ID: 202610191556 | Môi trường: stag
- Tiến độ: 10/99 · PASS 2 · FAIL 1 · BLOCKED 5 · RECORDED 2 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: 2/2 · lọc mẫu 4/4 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 10 · Lane: ui

## Giới hạn của phép đo này
Không chạy HKG_TSP_150, TSP_151, TSP_152, TSP_153, TSP_154 (security / XSS / phát lại API). Không bấm «Bắt đầu phiên». Không đổi vai trò. Không sửa phiên không chứa RUN_ID 202610191556. Tab Giấy mời / Email chỉ đụng khi case bắt buộc hoặc khi Lưu cần giấy mời (quan sát 2026-10-12).

## FAIL
### HKG_TSP_18
- [HKG_TSP_18] lưới Hoạt động (0)=[] · ô Loại (10) xếp chữ cái=true
- Bằng chứng: evidence\HKG_TSP_18\HKG_TSP_18__ket-qua.png

## BLOCKED
### HKG_TSP_02
- [HKG_TSP_02] lỗi dụng cụ/UI: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_03
- [HKG_TSP_03] lỗi dụng cụ/UI: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_04
- [HKG_TSP_04] lỗi dụng cụ/UI: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_05
- [HKG_TSP_05] lỗi dụng cụ/UI: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_07
- [HKG_TSP_07] lỗi dụng cụ/UI: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: —
- blockedCause: TOOL

## RECORDED
### HKG_TSP_14
- [HKG_TSP_14] Q-HKG-92: sau F5 còn form=true · phiên tạo=0
- Bằng chứng: evidence\HKG_TSP_14\HKG_TSP_14__ket-qua.png

### HKG_TSP_17
- [HKG_TSP_17] Q-HKG-92: esc:form=0 · out:form=1 · x:form=0 · phiên mới=0
- Bằng chứng: evidence\HKG_TSP_17\HKG_TSP_17__ket-qua.png

## INVALIDATED
—

## NOT-RUN
—

HKG_TSP_150, HKG_TSP_151, HKG_TSP_152, HKG_TSP_153, HKG_TSP_154: NOT-RUN — lane security / XSS / phát lại API, lượt này không gọi tên.

## PASS
HKG_TSP_11, HKG_TSP_13

## Dọn dẹp
- HKG_TSP_02: còn 0 · []
- HKG_TSP_03: còn 0 · []
- HKG_TSP_04: còn 0 · []
- HKG_TSP_05: còn 0 · []
- HKG_TSP_07: còn 0 · []
- HKG_TSP_18: còn 0 · []
- HKG_TSP_11: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_13: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_14: còn 0 · []
- HKG_TSP_17: còn 0 · []
- Còn sót RUN_ID này: 0

## Bài học UI / TC đề xuất
| — | — | — |

## Câu hỏi
### Q1 — Q-HKG-92 F5 trên form Thêm mới
### Q2 — Q-HKG-92 Esc / click ngoài / X
