# Báo cáo kiểm thử — HKG Mẫu phiếu (NOT_RUN_BASE chức năng)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin · bundle: https://hopkhonggiay.ddns.net/assets/app-CYedtNye.js · repo c1db645
- Tài khoản (alias): admin_A · RUN_ID 202610221327
- Thời điểm: 2026-10-22T06:27:35.314Z → 2026-10-22T06:30:43.024Z
- Cổng dụng cụ đo: ĐẠT — self-test 29/29 · Cổng môi trường: ĐẠT — admin_A vào /admin, OData Users 2xx
- Script: projects/HKG/run-w5-mp-not-run.js
- Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (3 mẫu)

- Tiến độ: 10 case · PASS 3 · FAIL 0 · BLOCKED 3 · OBSERVED 0 · NOT-RUN 4

## Giới hạn của phép đo này
- Phạm vi: HKG_MP_62, HKG_MP_76, HKG_MP_77, HKG_MP_78, HKG_MP_79, HKG_MP_80.
- HKG_MP_81, HKG_MP_82, HKG_MP_87, HKG_MP_88 là lane security — ghi NOT-RUN, không thực thi.
- Q-HKG-172 (phiếu giữ nội dung hay đổi theo mẫu; xóa mẫu đã dùng bị chặn hay xóa được) chỉ ghi nhận, không tự chấm đạt.
- FAIL là Potential Failure (E-05), chưa phải bug. Không tạo ticket.

## FAIL (0)
## BLOCKED (3)
### HKG_MP_62 — Sửa mẫu đã dùng để tạo phiếu — ghi nhận phiếu giữ hay đổi nội dung (Q-HKG-172)
- blockedCause: DATA
- Không lưu nháp phiếu từ mẫu: Vui điền đầy đủ và chính xác thông tin phiếu biểu quyết trước khi lưu HTTP 0 Tạo mới phiếu biểu quyết Bản nháp Cho phép xem thông tin biểu quyết Mẫu phiếu QA-AUTOTEST MP_62 202610221327 Tiêu đề * Chọn thời gian biểu quyết Chọn thời điểm 
- Bằng chứng: results/w5-mp-not-run-2026-10-22T06-27-35/evidence/MP_62/MP_62__sau-luu-nhap.png ; results/w5-mp-not-run-2026-10-22T06-27-35/evidence/MP_62/MP_62__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, đọc lại còn 0

### HKG_MP_76 — Xóa mẫu đã dùng để tạo phiếu — ghi nhận chặn hay xóa được; phiếu giữ nội dung
- blockedCause: TOOL
- Không thấy nút «Thêm mới» ở danh sách mẫu phiếu
- Bằng chứng: results/w5-mp-not-run-2026-10-22T06-27-35/evidence/MP_76/MP_76__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, đọc lại còn 0

### HKG_MP_77 — Tab A xóa mẫu trong khi tab B đang sửa — Lưu báo lỗi, không tạo lại mẫu
- blockedCause: TOOL
- Không thấy nút «Thêm mới» ở danh sách mẫu phiếu
- Bằng chứng: results/w5-mp-not-run-2026-10-22T06-27-35/evidence/MP_77/MP_77__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, đọc lại còn 0

## OBSERVED (0)
## PASS (3)
MP_78 · MP_79 · MP_80

## NOT-RUN (4)
- HKG_MP_81: Tiêu đề HTML onerror — lane security, không thực thi
- HKG_MP_82: Nội dung script — lane security, không thực thi
- HKG_MP_87: Phát lại request sửa mẫu — lane security, không thực thi
- HKG_MP_88: Phát lại request đọc mẫu — lane security, không thực thi
## Bài học UI
| L1 | Form «Tạo mới phiếu biểu quyết»: «Lưu nháp» không lưu khi chưa chọn thời gian (ô giờ/phút, chữ «từ 1 đến 99999»), Người điều hành và người biểu quyết. Chọn mẫu thì Nội dung phiếu đã đổ «QA vấn đề 1 MP_62». | | chưa ghi CASE-LIST |
| L2 | Sau lượt này, `/auth/login` và `/admin` hiện «Địa chỉ chưa được đăng ký» cho https://hopkhonggiay.ddns.net. `/Account/Login` vẫn vào được và OData Users trả 200. | | chưa |

## Dọn dẹp
- Đã chạy sweeper theo từng case và cuối batch, tiền tố QA-AUTOTEST + mã case + RUN_ID 202610221327.
- Đọc lại còn: phiếu 0 · mẫu 0
