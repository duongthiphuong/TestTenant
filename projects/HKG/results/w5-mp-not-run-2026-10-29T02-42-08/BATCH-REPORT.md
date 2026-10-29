# Báo cáo kiểm thử — HKG Mẫu phiếu (NOT_RUN_BASE chức năng)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin · bundle: https://hopkhonggiay.ddns.net/assets/app-JXy6TVHG.js · repo bb2fb99
- Tài khoản (alias): admin_A · RUN_ID 202610290942
- Thời điểm: 2026-10-29T02:42:08.498Z → 2026-10-29T02:44:19.134Z
- Cổng dụng cụ đo: ĐẠT — self-test 29/29 · Cổng môi trường: ĐẠT — admin_A vào /admin, OData Users 2xx
- Script: projects/HKG/run-w5-mp-not-run.js
- Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (2 mẫu)

- Tiến độ: 2 case · PASS 1 · FAIL 0 · BLOCKED 0 · OBSERVED 1 · NOT-RUN 0

## Giới hạn của phép đo này
- Phạm vi: HKG_MP_62, HKG_MP_76, HKG_MP_77, HKG_MP_78, HKG_MP_79, HKG_MP_80.
- HKG_MP_81, HKG_MP_82, HKG_MP_87, HKG_MP_88 là lane security — ghi NOT-RUN, không thực thi.
- Q-HKG-172 (phiếu giữ nội dung hay đổi theo mẫu; xóa mẫu đã dùng bị chặn hay xóa được) chỉ ghi nhận, không tự chấm đạt.
- FAIL là Potential Failure (E-05), chưa phải bug. Không tạo ticket.

## FAIL (0)
## BLOCKED (0)
## OBSERVED (1)
### HKG_MP_62 — Sửa mẫu đã dùng để tạo phiếu — ghi nhận phiếu giữ hay đổi nội dung (Q-HKG-172)
- ✓ Phiếu nháp tạo từ mẫu — Tạo phiếu biểu quyết thành công
- ✓ Đã lưu nội dung mẫu mới — Cập nhật mẫu phiếu biểu quyết thành công.
- · Q-HKG-172 — phiếu giữ nội dung lúc tạo hay đổi theo mẫu — nội dung đang thấy: ["QA vấn đề 1 MP_62"] · giữ gốc=true · đổi theo mẫu=false
- Bằng chứng: results/w5-mp-not-run-2026-10-29T02-42-08/evidence/MP_62/MP_62__sau-luu-nhap.png ; results/w5-mp-not-run-2026-10-29T02-42-08/evidence/MP_62/MP_62__phieu-sau-sua-mau.png
- Dọn dẹp: phiếu/mẫu xóa 2, đọc lại còn 0

## PASS (1)
MP_76

## NOT-RUN (0)
## Dọn dẹp
- Đã chạy sweeper theo từng case và cuối batch, tiền tố QA-AUTOTEST + mã case + RUN_ID 202610290942.
- Đọc lại còn: phiếu 0 · mẫu 0
