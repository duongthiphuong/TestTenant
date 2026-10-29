# Báo cáo kiểm thử — HKG Mẫu phiếu (NOT_RUN_BASE chức năng)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin · bundle: https://hopkhonggiay.ddns.net/assets/app-JXy6TVHG.js · repo bb2fb99
- Tài khoản (alias): admin_A · RUN_ID 202610291008
- Thời điểm: 2026-10-29T03:08:57.406Z → 2026-10-29T03:09:52.550Z
- Cổng dụng cụ đo: ĐẠT — self-test 29/29 · Cổng môi trường: ĐẠT — admin_A vào /admin, OData Users 2xx
- Script: projects/HKG/run-w5-mp-not-run.js
- Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (1 mẫu)

- Tiến độ: 1 case · PASS 0 · FAIL 1 · BLOCKED 0 · OBSERVED 0 · NOT-RUN 0

## Giới hạn của phép đo này
- Phạm vi: HKG_MP_62, HKG_MP_76, HKG_MP_77, HKG_MP_78, HKG_MP_79, HKG_MP_80.
- HKG_MP_81, HKG_MP_82, HKG_MP_87, HKG_MP_88 là lane security — ghi NOT-RUN, không thực thi.
- Q-HKG-172 (phiếu giữ nội dung hay đổi theo mẫu; xóa mẫu đã dùng bị chặn hay xóa được) chỉ ghi nhận, không tự chấm đạt.
- FAIL là Potential Failure (E-05), chưa phải bug. Không tạo ticket.

## FAIL (1)
### HKG_MP_76 — Xóa mẫu đã dùng → chặn xóa; phiếu đã tạo còn (D-97 / Q-HKG-172)
- ✗ D-97: chặn xóa mẫu đã dùng — toast «Xóa thành công» · hộp «Xóa mẫu phiếu Bạn có chắc chắn muốn xóa QA-AUTOTEST MP_76 202610291008? Hủy Xóa» · chặn=false · xóa được=true
- ✓ Phiếu còn và nội dung vẫn là nội dung lúc tạo — ["QA vấn đề 1 MP_76"]
- Bằng chứng: results/w5-mp-not-run-2026-10-29T03-08-57/evidence/MP_76/MP_76__phieu-nhap.png ; results/w5-mp-not-run-2026-10-29T03-08-57/evidence/MP_76/MP_76__sau-xoa-mau.png ; results/w5-mp-not-run-2026-10-29T03-08-57/evidence/MP_76/MP_76__phieu-sau-xoa-mau.png
- Dọn dẹp: phiếu/mẫu xóa 1, đọc lại còn 0

## BLOCKED (0)
## OBSERVED (0)
## PASS (0)
—

## NOT-RUN (0)
## Dọn dẹp
- Đã chạy sweeper theo từng case và cuối batch, tiền tố QA-AUTOTEST + mã case + RUN_ID 202610291008.
- Đọc lại còn: phiếu 0 · mẫu 0
