# Báo cáo kiểm thử — HKG Phiên họp Tạo/Sửa còn thiếu

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin/meetings
- Commit / phiên bản: 32ffb85 | Tài khoản: admin_A
- Thời điểm: 2026-10-26T08:23:09.709Z → 2026-10-26T08:27:43.111Z
- Run ID: 202610261523 | Môi trường: stag
- Tiến độ: 1/99 · PASS 0 · FAIL 1 · BLOCKED 0 · RECORDED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: 2/2 · lọc mẫu 4/4 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 1 · Lane: ui

## Giới hạn của phép đo này
Không chạy HKG_TSP_150, TSP_151, TSP_152, TSP_153, TSP_154 (security / XSS / phát lại API). Không bấm «Bắt đầu phiên». Không đổi vai trò. Không sửa phiên không chứa RUN_ID 202610261523. Tab Giấy mời / Email chỉ đụng khi case bắt buộc hoặc khi Lưu cần giấy mời (quan sát 2026-10-12).

## FAIL
### HKG_TSP_148
- [HKG_TSP_148] toast=Gửi duyệt phiên họp thành công · nguồn=6 QA-AUTOTEST U247_KEEP Phòng Chờ duyệt  · bản sao=6 QA-AUTOTEST U247_KEEP Phòng Chờ duyệt
- Bằng chứng: evidence\HKG_TSP_148\HKG_TSP_148__ket-qua.png

## BLOCKED
—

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
- HKG_TSP_148: còn 0 · [{"step":"delete","status":204,"n":2}]
- Còn sót RUN_ID này: 0

## Bài học UI / TC đề xuất
| — | — | — |

## Câu hỏi
—
