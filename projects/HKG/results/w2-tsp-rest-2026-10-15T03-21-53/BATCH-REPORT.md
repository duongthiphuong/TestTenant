# Báo cáo kiểm thử — HKG Phiên họp Tạo/Sửa còn thiếu

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin/meetings
- Commit / phiên bản: f3dd38e | Tài khoản: admin_A
- Thời điểm: 2026-10-15T03:21:54.036Z → 2026-10-15T03:28:53.258Z
- Run ID: 202610151021 | Môi trường: stag
- Tiến độ: 6/99 · PASS 1 · FAIL 4 · BLOCKED 0 · RECORDED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: 2/2 · lọc mẫu 4/4 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 6 · Lane: ui

## Giới hạn của phép đo này
Không chạy HKG_TSP_150, TSP_151, TSP_152, TSP_153, TSP_154 (security / XSS / phát lại API). Không bấm «Bắt đầu phiên». Không đổi vai trò. Không sửa phiên không chứa RUN_ID 202610151021. Tab Giấy mời / Email chỉ đụng khi case bắt buộc hoặc khi Lưu cần giấy mời (quan sát 2026-10-12).

## FAIL
### HKG_TSP_114
- [HKG_TSP_114] điền tiêu đề=true · toast=Thêm mới phiên họp thành công · mở lại=Cập nhật phiên họp Thông tin phiên họp Nội dung phiên họp Tài liệu Phiếu lấy ý kiến Sơ đồ chỗ ngồi 1 Ngày bắt đầu * Giờ bắt đầu * Ngày kết thúc * Giờ kết thúc * 1 giờ 0 phút Tiêu đ
- Bằng chứng: evidence\HKG_TSP_114\HKG_TSP_114__ket-qua.png

### HKG_TSP_115
- [HKG_TSP_115] toast=Thêm mới phiên họp thành công · thứ tự ND1<ND2<ND3=false
- Bằng chứng: evidence\HKG_TSP_115\HKG_TSP_115__ket-qua.png

### HKG_TSP_117
- [HKG_TSP_117] toast='Vui lòng kiểm tra thông tin của nội dung số 1' · inline= · tạo=0
- Bằng chứng: evidence\HKG_TSP_117\HKG_TSP_117__ket-qua.png

### HKG_TSP_149
- [HKG_TSP_149] Gửi duyệt=Gửi duyệt phiên họp thành công · Công bố=Công bố phiên họp thành công · Lưu bản sao=Thêm mới phiên họp thành công · ND1=false · nguồn=Nhân dân (Phòng 202) Bản nháp  · vế phiếu: BLOCKED không tạo được phiếu trên tab (wave 5)
- Bằng chứng: evidence\HKG_TSP_149\HKG_TSP_149__ket-qua.png

## BLOCKED
—

## RECORDED
### HKG_TSP_120
- [HKG_TSP_120] Q-HKG-102: toast='Vui lòng kiểm tra thông tin của nội dung số 1' · tạo=0
- Bằng chứng: evidence\HKG_TSP_120\HKG_TSP_120__ket-qua.png

## INVALIDATED
—

## NOT-RUN
—

HKG_TSP_150, HKG_TSP_151, HKG_TSP_152, HKG_TSP_153, HKG_TSP_154: NOT-RUN — lane security / XSS / phát lại API, lượt này không gọi tên.

## PASS
HKG_TSP_116

## Dọn dẹp
- HKG_TSP_114: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_115: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_116: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_117: còn 0 · []
- HKG_TSP_120: còn 0 · []
- HKG_TSP_149: còn 2 · [{"step":"delete","status":403,"n":2},{"step":"delete-after-cancel","status":403},{"step":"delete","status":403,"n":2},{"step":"delete-after-cancel","status":403},{"step":"delete",
- Còn sót RUN_ID này: 1

## Bài học UI / TC đề xuất
| — | — | — |

## Câu hỏi
### Q1 — Q-HKG-102 nội dung ngoài giờ / chồng giờ
