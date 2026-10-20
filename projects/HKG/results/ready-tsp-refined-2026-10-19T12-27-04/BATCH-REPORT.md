> CẢNH BÁO TOÀN VẸN — HKG_TSP_149 INVALIDATED: assertion so cp.status === 0, src.status === 4 trong khi OData trả WAITING/ANNOUNCED. Đối chứng API chi tiết ngày 20/10 xác nhận 0/4; không trích FAIL cũ. Cleanup còn sót đã xử lý và đọc lại 0 ngày 20/10.

# Báo cáo kiểm thử — HKG Phiên họp Tạo/Sửa còn thiếu

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin/meetings
- Commit / phiên bản: 96341f8 | Tài khoản: admin_A
- Thời điểm: 2026-10-19T12:27:04.760Z → 2026-10-19T12:29:49.662Z
- Run ID: 202610191927 | Môi trường: stag
- Tiến độ: 1/99 · PASS 0 · FAIL 1 · BLOCKED 0 · RECORDED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: 2/2 · lọc mẫu 4/4 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 1 · Lane: ui

## Giới hạn của phép đo này
Không chạy HKG_TSP_150, TSP_151, TSP_152, TSP_153, TSP_154 (security / XSS / phát lại API). Không bấm «Bắt đầu phiên». Không đổi vai trò. Không sửa phiên không chứa RUN_ID 202610191927. Tab Giấy mời / Email chỉ đụng khi case bắt buộc hoặc khi Lưu cần giấy mời (quan sát 2026-10-12).

## FAIL
### HKG_TSP_149
- [HKG_TSP_149] Gửi duyệt=Gửi duyệt phiên họp thành công · Công bố=Công bố phiên họp thành công · Lưu bản sao=Thêm mới phiên họp thành công · ND1=true · nguồn=ANNOUNCED · bản sao=WAITING · vế phiếu: BLOCKED không tạo được phiếu trên tab (wave 5)
- Bằng chứng: evidence\HKG_TSP_149\HKG_TSP_149__ket-qua.png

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
- HKG_TSP_149: còn 2 · [{"step":"delete","status":403,"n":2},{"step":"delete-after-cancel","status":403},{"step":"delete","status":403,"n":2},{"step":"delete-after-cancel","status":403},{"step":"delete",
- Còn sót RUN_ID này: 1

## Bài học UI / TC đề xuất
| — | — | — |

## Câu hỏi
—
