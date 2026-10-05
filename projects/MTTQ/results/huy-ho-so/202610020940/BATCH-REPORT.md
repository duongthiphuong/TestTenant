# Báo cáo kiểm thử — MTTQ · INT-07 Hủy hồ sơ nhập sai

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net (HTTP 200)
- Commit / phiên bản: kho QA `d36e2d4` + thay đổi chưa commit; phiên bản app không đọc được từ UI
- Thời điểm: 2026-10-02T09:40:17.665Z → 2026-10-02T09:40:52.082Z
- Tài khoản (alias): QA-AUTOTEST-ban-tinh (người hủy, D-09) · QA-AT-mttq-tinh (tạo hồ sơ) · các QA-AT-* trong case · admin_A (dọn)

- Run ID: 202610020940 | Môi trường: stag (UAT)
- Tiến độ: 1/1 · PASS 0 · FAIL 0 · BLOCKED 1 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — self-test 7/7 · canary API hủy: ĐẠT (HTTP 200 → /admin/Petitions/Detail/{id})
- Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 1 · Lane: ui 1 · security 0 (tắt — README §6)

## Giới hạn của phép đo này
- Người hủy là Ban dân chủ MTTQ theo D-09 (QA chốt 2026-10-02). Kết luận không áp cho cách hiểu «Ủy ban MTTQ hủy».
- Case «ghi nhận» (PENDING) để Blocked · SPEC kèm hành vi quan sát; sàn bị vi phạm thì Failed.
- Không chạy lane security (24–31) và case đổi cấu hình (39) trên UAT.
- «Lịch sử» đọc từ thân trang chi tiết + popup «Lịch sử xử lý chi tiết».

## FAIL

## BLOCKED
### INT07_04 · DATA — Hủy hồ sơ QT_TINH ở B1 có nguồn Import Excel
- Thực tế: Xem trước báo dòng import lỗi: «	1	Lỗi
Không tìm thấy đơn vị phối hợp: Sở Tài nguyên và Môi trường Cao Bằng
	
QA-AUTOTEST Nguyễn Thị Hoà INT07_04
CONG_DAN_GUI
	15/05/2026	
HĐND Phường Thục Phán
Xã/Phường
	Sản xuất nông, lâm nghiệp và xây dựng nông thôn mới	
QA-AUTOTEST INT07_04 202610020940
	
Đang xử lý tại xã/phường
Chưa có bản ghi lưu (dòng chưa hợp lệ).
	
Sửa
Xóa»
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020940/evidence/INT07_04/INT07_04__xem-truoc.png`

## PASS

## Dọn dẹp
- Đã xóa sau từng case: 2 hồ sơ · xác minh sạch (có trong «đã xóa», không còn ở danh sách thường): 2
- Sweeper theo RUN_ID dọn thêm: 0 · còn sót: 0