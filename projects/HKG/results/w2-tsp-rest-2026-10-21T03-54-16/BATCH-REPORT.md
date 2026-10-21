# Báo cáo kiểm thử — HKG Phiên họp Tạo/Sửa còn thiếu

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin/meetings
- Commit / phiên bản: 2382e76 | Tài khoản: admin_A
- Thời điểm: 2026-10-21T03:54:16.410Z → 2026-10-21T04:02:59.939Z
- Run ID: 202610211054 | Môi trường: stag
- Tiến độ: 10/99 · PASS 5 · FAIL 2 · BLOCKED 0 · RECORDED 3 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: 2/2 · lọc mẫu 4/4 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 10 · Lane: ui

## Giới hạn của phép đo này
Không chạy HKG_TSP_150, TSP_151, TSP_152, TSP_153, TSP_154 (security / XSS / phát lại API). Không bấm «Bắt đầu phiên». Không đổi vai trò. Không sửa phiên không chứa RUN_ID 202610211054. Tab Giấy mời / Email chỉ đụng khi case bắt buộc hoặc khi Lưu cần giấy mời (quan sát 2026-10-12).

## FAIL
### HKG_TSP_44
- [HKG_TSP_44] phòng Hoạt động trên lưới=0 · ô Địa điểm=10 · chữ cái=true
- Bằng chứng: evidence\HKG_TSP_44\HKG_TSP_44__ket-qua.png

### HKG_TSP_35
- [HKG_TSP_35] lưu thành công nhưng độ dài API=4999 (cắt im lặng, kỳ vọng không cắt)
- Bằng chứng: evidence\HKG_TSP_35\HKG_TSP_35__ket-qua.png

## BLOCKED
—

## RECORDED
### HKG_TSP_38
- [HKG_TSP_38] Q-HKG-85: toast=Thêm mới phiên họp thành công · API="QA-AUTOTEST TSP_38 202610211054 📢"
- Bằng chứng: evidence\HKG_TSP_38\HKG_TSP_38__ket-qua.png

### HKG_TSP_39
- [HKG_TSP_39] Q-HKG-85: dán 2 dòng · toast=Thêm mới phiên họp thành công · API="QA-AUTOTEST TSP_39 202610211054 dòng 2"
- Bằng chứng: evidence\HKG_TSP_39\HKG_TSP_39__ket-qua.png

### HKG_TSP_41
- [HKG_TSP_41] NBSP: toast=Tiêu đề không được chứa toàn bộ là ký tự khoảng trắng · tạo thêm=0 · title="" · ZWSP: toast=Thêm mới phiên họp thành công · tạo thêm=1 · title="​​​"
- Bằng chứng: evidence\HKG_TSP_41\HKG_TSP_41__ket-qua.png

## INVALIDATED
—

## NOT-RUN
—

HKG_TSP_150, HKG_TSP_151, HKG_TSP_152, HKG_TSP_153, HKG_TSP_154: NOT-RUN — lane security / XSS / phát lại API, lượt này không gọi tên.

## PASS
HKG_TSP_25, HKG_TSP_31, HKG_TSP_32, HKG_TSP_40, HKG_TSP_42

## Dọn dẹp
- HKG_TSP_44: còn 0 · []
- HKG_TSP_25: còn 0 · []
- HKG_TSP_31: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_32: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_35: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_38: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_39: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_40: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_41: còn 0 · []
- HKG_TSP_42: còn 0 · [{"step":"delete","status":204,"n":2}]
- Còn sót RUN_ID này: 0

## Bài học UI / TC đề xuất
| — | — | — |

## Câu hỏi
### Q1 — Q-HKG-104 giới hạn tiêu đề
### Q2 — Q-HKG-78 NBSP / zero-width có coi là khoảng trắng không
