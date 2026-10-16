# Báo cáo kiểm thử — HKG Phiên họp Tạo/Sửa còn thiếu

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin/meetings
- Commit / phiên bản: de8b84b | Tài khoản: admin_A
- Thời điểm: 2026-10-16T08:24:11.819Z → 2026-10-16T08:26:34.180Z
- Run ID: 202610161524 | Môi trường: stag
- Tiến độ: 10/99 · PASS 0 · FAIL 5 · BLOCKED 5 · RECORDED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: 2/2 · lọc mẫu 4/4 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 10 · Lane: ui

## Giới hạn của phép đo này
Không chạy HKG_TSP_150, TSP_151, TSP_152, TSP_153, TSP_154 (security / XSS / phát lại API). Không bấm «Bắt đầu phiên». Không đổi vai trò. Không sửa phiên không chứa RUN_ID 202610161524. Tab Giấy mời / Email chỉ đụng khi case bắt buộc hoặc khi Lưu cần giấy mời (quan sát 2026-10-12).

## FAIL
### HKG_TSP_83
- [HKG_TSP_83] avatar Chủ trì sau khi chọn=[]
- Bằng chứng: evidence\HKG_TSP_83\HKG_TSP_83__ket-qua.png

### HKG_TSP_102
- [HKG_TSP_102] chi tiết khi chưa chọn (trừ mặc định): Danh sách thành phần tham dự Lọc theo vai trò Tổng: 1 Tham gia: 0/1 Vắng mặt: 0/1 Chưa phản hồi: 1/1 STT Người tham dự Vai trò Trạng thái 1 QC QA-AUTOTEST Chủ trì Email: qa_chutri@qa-autotest.local Chủ trì Chưa phản hồi
- Bằng chứng: evidence\HKG_TSP_102\HKG_TSP_102__ket-qua.png

### HKG_TSP_94
- [HKG_TSP_94] trước 0 thẻ · sau bỏ 1: QA-AUTOTEST Người duyệt TL
- Bằng chứng: evidence\HKG_TSP_94\HKG_TSP_94__ket-qua.png

### HKG_TSP_98
- [HKG_TSP_98] gõ «GT Giàng» → 0 mục
- Bằng chứng: evidence\HKG_TSP_98\HKG_TSP_98__ket-qua.png

### HKG_TSP_100
- [HKG_TSP_100] Người hỗ trợ 70 mục · không giống cá nhân=["QĐ QA-AUTOTEST Đại diện Đơn vị 2 Email: qa_dv2@qa-autotest.local","QĐ QA-AUTOTEST-READY-KEEP Đơn vị 2 Email: qaready_unit2@qa-autotest.local","Ql Quản lý lịch đơn vị Nguyễn Thị Hạnh SĐT: 0901234511 - Email: quanlylich@local.dev"]
- Bằng chứng: evidence\HKG_TSP_100\HKG_TSP_100__ket-qua.png

## BLOCKED
### HKG_TSP_137
- [HKG_TSP_137] lỗi dụng cụ/UI: Cannot find module 'C:\Users\qctec\Downloads\QC\node_modules\jszip'
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_138
- [HKG_TSP_138] lỗi dụng cụ/UI: Cannot find module 'C:\Users\qctec\Downloads\QC\node_modules\jszip'
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_139
- [HKG_TSP_139] lỗi dụng cụ/UI: Cannot find module 'C:\Users\qctec\Downloads\QC\node_modules\jszip'
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_161
- [HKG_TSP_161] lỗi dụng cụ/UI: Cannot find module 'C:\Users\qctec\Downloads\QC\node_modules\jszip'
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_163
- [HKG_TSP_163] lỗi dụng cụ/UI: Cannot find module 'C:\Users\qctec\Downloads\QC\node_modules\jszip'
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
—

## Dọn dẹp
- HKG_TSP_83: còn 0 · []
- HKG_TSP_94: còn 0 · []
- HKG_TSP_98: còn 0 · []
- HKG_TSP_100: còn 0 · []
- HKG_TSP_102: còn 0 · []
- HKG_TSP_137: còn 0 · []
- HKG_TSP_138: còn 0 · []
- HKG_TSP_139: còn 0 · []
- HKG_TSP_161: còn 0 · []
- HKG_TSP_163: còn 0 · []
- Còn sót RUN_ID này: 0

## Bài học UI / TC đề xuất
| — | — | — |

## Câu hỏi
—
