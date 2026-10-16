# Báo cáo kiểm thử — HKG Phiên họp Tạo/Sửa còn thiếu

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin/meetings
- Commit / phiên bản: de8b84b | Tài khoản: admin_A
- Thời điểm: 2026-10-16T08:31:34.258Z → 2026-10-16T08:38:20.507Z
- Run ID: 202610161531 | Môi trường: stag
- Tiến độ: 5/99 · PASS 1 · FAIL 3 · BLOCKED 0 · RECORDED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: 2/2 · lọc mẫu 4/4 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 5 · Lane: ui

## Giới hạn của phép đo này
Không chạy HKG_TSP_150, TSP_151, TSP_152, TSP_153, TSP_154 (security / XSS / phát lại API). Không bấm «Bắt đầu phiên». Không đổi vai trò. Không sửa phiên không chứa RUN_ID 202610161531. Tab Giấy mời / Email chỉ đụng khi case bắt buộc hoặc khi Lưu cần giấy mời (quan sát 2026-10-12).

## FAIL
### HKG_TSP_138
- [HKG_TSP_138] toast sửa=Cập nhật phiên họp thành công · giờ phiên=["17-10-2026","09:00","17-10-2026","12:00"] · ND có 09:00 và 10:00=false
- Bằng chứng: evidence\HKG_TSP_138\HKG_TSP_138__ket-qua.png

### HKG_TSP_139
- [HKG_TSP_139] toast=Cập nhật phiên họp thành công · giờ sau khi định giảm=["17-10-2026","09:00","17-10-2026","10:30"] (kỳ vọng vẫn 11:00). Chữ lỗi ghi nhận, chưa chấm đúng câu chữ
- Bằng chứng: evidence\HKG_TSP_139\HKG_TSP_139__ket-qua.png

### HKG_TSP_163
- [HKG_TSP_163] tạo=Thêm mới phiên họp thành công · sửa=Cập nhật phiên họp thành công · mở lại có SUA=false 09:30=false 30 phút=false
- Bằng chứng: evidence\HKG_TSP_163\HKG_TSP_163__ket-qua.png

## BLOCKED
—

## RECORDED
### HKG_TSP_137
- [HKG_TSP_137] Q-HKG-102: giờ phiên trước=["17-10-2026","09:00","17-10-2026","11:00"] sau đổi bắt đầu 10:00=["17-10-2026","10:00","17-10-2026","12:00"] · picker nội dung=[]
- Bằng chứng: evidence\HKG_TSP_137\HKG_TSP_137__ket-qua.png

## INVALIDATED
—

## NOT-RUN
—

HKG_TSP_150, HKG_TSP_151, HKG_TSP_152, HKG_TSP_153, HKG_TSP_154: NOT-RUN — lane security / XSS / phát lại API, lượt này không gọi tên.

## PASS
HKG_TSP_161

## Dọn dẹp
- HKG_TSP_137: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_138: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_139: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_161: còn 0 · [{"step":"delete","status":204,"n":2}]
- HKG_TSP_163: còn 0 · [{"step":"delete","status":204,"n":1}]
- Còn sót RUN_ID này: 0

## Bài học UI / TC đề xuất
| — | — | — |

## Câu hỏi
### Q1 — Q-HKG-102 dời giờ phiên có kéo nội dung
### Q2 — Q-HKG-102 chữ lỗi khi nội dung vượt giờ phiên
