# Báo cáo kiểm thử — HKG Phiên họp Tạo/Sửa còn thiếu

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin/meetings
- Commit / phiên bản: 32ffb85 | Tài khoản: admin_A
- Thời điểm: 2026-10-26T07:28:12.481Z → 2026-10-26T07:32:26.568Z
- Run ID: 202610261428 | Môi trường: stag
- Tiến độ: 2/99 · PASS 0 · FAIL 1 · BLOCKED 0 · RECORDED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: 2/2 · lọc mẫu 4/4 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 2 · Lane: ui

## Giới hạn của phép đo này
Không chạy HKG_TSP_150, TSP_151, TSP_152, TSP_153, TSP_154 (security / XSS / phát lại API). Không bấm «Bắt đầu phiên». Không đổi vai trò. Không sửa phiên không chứa RUN_ID 202610261428. Tab Giấy mời / Email chỉ đụng khi case bắt buộc hoặc khi Lưu cần giấy mời (quan sát 2026-10-12).

## FAIL
### HKG_TSP_05
- [HKG_TSP_05] số header gập=1 · «Cấu hình nâng cao» gập=false mở lại=false
- Bằng chứng: evidence\HKG_TSP_05\HKG_TSP_05__ket-qua.png

## BLOCKED
—

## RECORDED
### HKG_TSP_39
- [HKG_TSP_39] Q-HKG-85: dán 2 dòng · toast=Thêm mới phiên họp thành công · API="QA-AUTOTEST TSP_39 202610261428 dòng 2"
- Bằng chứng: evidence\HKG_TSP_39\HKG_TSP_39__ket-qua.png

## INVALIDATED
—

## NOT-RUN
—

HKG_TSP_150, HKG_TSP_151, HKG_TSP_152, HKG_TSP_153, HKG_TSP_154: NOT-RUN — lane security / XSS / phát lại API, lượt này không gọi tên.

## PASS
—

## Dọn dẹp
- HKG_TSP_05: còn 0 · []
- HKG_TSP_39: còn 0 · [{"step":"delete","status":204,"n":1}]
- Còn sót RUN_ID này: 0

## Bài học UI / TC đề xuất
| — | — | — |

## Câu hỏi
—
