# Báo cáo kiểm thử — HKG Phiên họp Tạo/Sửa còn thiếu

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin/meetings
- Commit / phiên bản: 2382e76 | Tài khoản: admin_A
- Thời điểm: 2026-10-21T04:35:11.206Z → 2026-10-21T04:40:51.529Z
- Run ID: 202610211135 | Môi trường: stag
- Tiến độ: 8/99 · PASS 2 · FAIL 5 · BLOCKED 1 · RECORDED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: 2/2 · lọc mẫu 4/4 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 8 · Lane: ui

## Giới hạn của phép đo này
Không chạy HKG_TSP_150, TSP_151, TSP_152, TSP_153, TSP_154 (security / XSS / phát lại API). Không bấm «Bắt đầu phiên». Không đổi vai trò. Không sửa phiên không chứa RUN_ID 202610211135. Tab Giấy mời / Email chỉ đụng khi case bắt buộc hoặc khi Lưu cần giấy mời (quan sát 2026-10-12).

## FAIL
### HKG_TSP_54
- [HKG_TSP_54] sau xóa: giá trị=["21-10-2026","11:35","21-10-2026","15:35"] · placeholder=["Chọn một ngày","Giờ bắt đầu","Chọn một ngày","Giờ kết thúc"]
- Bằng chứng: evidence\HKG_TSP_54\HKG_TSP_54__ket-qua.png

### HKG_TSP_64
- [HKG_TSP_64] toast=Thêm mới phiên họp thành công · inline= · tạo=1
- Bằng chứng: evidence\HKG_TSP_64\HKG_TSP_64__ket-qua.png

### HKG_TSP_65
- [HKG_TSP_65] toast=Thêm mới phiên họp thành công · inline= · tạo=1
- Bằng chứng: evidence\HKG_TSP_65\HKG_TSP_65__ket-qua.png

### HKG_TSP_66
- [HKG_TSP_66] toast=Thêm mới phiên họp thành công · inline= · tạo=1
- Bằng chứng: evidence\HKG_TSP_66\HKG_TSP_66__ket-qua.png

### HKG_TSP_96
- [HKG_TSP_96] tạo guests «Không hoạt động» toast=Thêm mới khách mời thành công · trong ô phiên=["QT QA-AUTOTEST TSP_96 202610211135 KM-OFF"]
- Bằng chứng: evidence\HKG_TSP_96\HKG_TSP_96__ket-qua.png

## BLOCKED
### HKG_TSP_113
- [HKG_TSP_113] lỗi dụng cụ/UI: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: —
- blockedCause: TOOL

## RECORDED
—

## INVALIDATED
—

## NOT-RUN
—

HKG_TSP_150, HKG_TSP_151, HKG_TSP_152, HKG_TSP_153, HKG_TSP_154: NOT-RUN — lane security / XSS / phát lại API, lượt này không gọi tên.

## PASS
HKG_TSP_115, HKG_TSP_118

## Dọn dẹp
- HKG_TSP_54: còn 0 · []
- HKG_TSP_113: còn 0 · []
- HKG_TSP_64: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_65: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_66: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_96: còn 0 · []
- HKG_TSP_115: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_118: còn 0 · []
- Còn sót RUN_ID này: 0

## Bài học UI / TC đề xuất
| — | — | — |

## Câu hỏi
—
