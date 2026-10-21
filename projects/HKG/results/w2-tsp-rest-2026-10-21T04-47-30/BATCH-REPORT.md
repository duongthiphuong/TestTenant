# Báo cáo kiểm thử — HKG Phiên họp Tạo/Sửa còn thiếu

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin/meetings
- Commit / phiên bản: 2382e76 | Tài khoản: admin_A
- Thời điểm: 2026-10-21T04:47:30.295Z → 2026-10-21T04:57:12.765Z
- Run ID: 202610211147 | Môi trường: stag
- Tiến độ: 10/99 · PASS 2 · FAIL 4 · BLOCKED 2 · RECORDED 2 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: 2/2 · lọc mẫu 4/4 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 10 · Lane: ui

## Giới hạn của phép đo này
Không chạy HKG_TSP_150, TSP_151, TSP_152, TSP_153, TSP_154 (security / XSS / phát lại API). Không bấm «Bắt đầu phiên». Không đổi vai trò. Không sửa phiên không chứa RUN_ID 202610211147. Tab Giấy mời / Email chỉ đụng khi case bắt buộc hoặc khi Lưu cần giấy mời (quan sát 2026-10-12).

## FAIL
### HKG_TSP_133
- [HKG_TSP_133] sao chép thêm=19 · toast='Vui lòng kiểm tra thông tin của nội dung số 2' | 'Vui lòng kiểm tra thông tin của nội dung số 3' | 'Vui lòng kiểm tra thông tin của nội dung số 4' | 'Vui lòng kiểm tra thông tin của nội dung số 5' | 'Vui lòng kiểm tra thông tin của nội dung số 6' | 'Vui lòng kiểm tra thông tin của nội dung số 7' | 'Vui lòng kiểm tra thông tin của nội dung số 8' | 'Vui lòng kiểm tra thông tin của nội dung số 9' | 'Vui lòng kiểm tra thông tin của nội dung số 10' | 'Vui lòng kiểm tra thông tin của nội dung số 11' | 'Vui lòng kiểm tra thông tin của nội dung số 12' | 'Vui lòng kiểm tra thông tin của nội dung số 13' | 'Vui lòng kiểm tra thông tin của nội dung số 14' | 'Vui lòng kiểm tra thông tin của nội dung số 15' | 'Vui lòng kiểm tra thông tin của nội dung số 16' | 'Vui lòng kiểm tra thông tin của nội dung số 17' | 'Vui lòng kiểm tra thông tin của nội dung số 18' | 'Vui lòng kiểm tra thông tin của nội dung số 19' | 'Vui lòng kiểm tra thông tin của nội dung số 20' · mở lại số khối chữ ND1=0
- Bằng chứng: evidence\HKG_TSP_133\HKG_TSP_133__ket-qua.png

### HKG_TSP_138
- [HKG_TSP_138] toast sửa=Cập nhật phiên họp thành công · giờ phiên=["22-10-2026","09:00","22-10-2026","12:00"] · ND có 09:00 và 10:00=false
- Bằng chứng: evidence\HKG_TSP_138\HKG_TSP_138__ket-qua.png

### HKG_TSP_139
- [HKG_TSP_139] toast=Cập nhật phiên họp thành công · giờ sau khi định giảm=["22-10-2026","09:00","22-10-2026","10:30"] (kỳ vọng vẫn 11:00). Chữ lỗi ghi nhận, chưa chấm đúng câu chữ
- Bằng chứng: evidence\HKG_TSP_139\HKG_TSP_139__ket-qua.png

### HKG_TSP_149
- [HKG_TSP_149] Gửi duyệt=Gửi duyệt phiên họp thành công · Công bố=Công bố phiên họp thành công · Lưu bản sao=Thêm mới phiên họp thành công · ND1=false · nguồn=ANNOUNCED · bản sao=WAITING · vế phiếu: BLOCKED không tạo được phiếu trên tab (wave 5)
- Bằng chứng: evidence\HKG_TSP_149\HKG_TSP_149__ket-qua.png

## BLOCKED
### HKG_TSP_130
- [HKG_TSP_130] lỗi dụng cụ/UI: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_131
- [HKG_TSP_131] lỗi dụng cụ/UI: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: —
- blockedCause: TOOL

## RECORDED
### HKG_TSP_159
- [HKG_TSP_159] Q-HKG-70: Lighthouse không chạy. Ô không gắn nhãn form-item/label[for]=["typeId00000000-0000-0000-0000-000000000000","name00000000-0000-0000-0000-000000000000","title00000000-0000-0000-0000-000000000000","locationId00000000-0000-0000-0000-000000000000","from00000000-0000-0000-0000-000000000000","from-time00000000-0000-0000-0000-000000000000","to00000000-0000-0000-0000-000000000000","to-time00000000-0000-0000-0000-000000000000","Tìm kiếm theo tên giấy mời","id-meeting-chair","id-meeting-secretary","id-meeting-participant","id-meeting-guest","id-meeting-supporter"]
- Bằng chứng: evidence\HKG_TSP_159\HKG_TSP_159__ket-qua.png

### HKG_TSP_137
- [HKG_TSP_137] Q-HKG-102: giờ phiên trước=["22-10-2026","09:00","22-10-2026","11:00"] sau đổi bắt đầu 10:00=["22-10-2026","10:00","22-10-2026","12:00"] · picker nội dung=[]
- Bằng chứng: evidence\HKG_TSP_137\HKG_TSP_137__ket-qua.png

## INVALIDATED
—

## NOT-RUN
—

HKG_TSP_150, HKG_TSP_151, HKG_TSP_152, HKG_TSP_153, HKG_TSP_154: NOT-RUN — lane security / XSS / phát lại API, lượt này không gọi tên.

## PASS
HKG_TSP_156, HKG_TSP_132

## Dọn dẹp
- HKG_TSP_156: còn 0 · []
- HKG_TSP_159: còn 0 · []
- HKG_TSP_130: còn 0 · []
- HKG_TSP_131: còn 0 · []
- HKG_TSP_132: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_133: còn 0 · []
- HKG_TSP_137: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_138: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_139: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_149: còn 2 · [{"step":"delete","status":403,"n":2},{"step":"delete-after-cancel","status":403},{"step":"delete","status":403,"n":2},{"step":"delete-after-cancel","status":403},{"step":"delete",
- Còn sót RUN_ID này: 1

## Bài học UI / TC đề xuất
| — | — | — |

## Câu hỏi
### Q1 — Q-HKG-70 chuẩn accessibility — Lighthouse không chạy trong lượt này
### Q2 — Q-HKG-102 dời giờ phiên có kéo nội dung
### Q3 — Q-HKG-102 chữ lỗi khi nội dung vượt giờ phiên
