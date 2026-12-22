# Báo cáo kiểm thử — HKG wave 6 (probe-d108-retry)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: 056e1291 · bundle app-CZGmFnbk.js   | Tài khoản: admin_A, chu_tri, thanh_vien, thu_ky, ho_tro
- Thời điểm: 2026-12-21T05:56:28.102Z → 2026-12-21T05:58:15.245Z

- Run ID: 202612211256 | Môi trường: stag
- Tiến độ: 1 case · PASS 0 · FAIL 1 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_PLP_57b — Hủy phiên khi phiếu đang chạy → Đi đến màn phiếu
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: warn=false; nav=false; surveyStatus=Active; dlg «Hủy phiên họp QA-AUTOTEST PLP_57b 202612211256 Lý do hủy * Gửi Hủy»; url=https://imeeting.ddns.net/admin/meetings/59a9253a-034d-c6b0-557f-5b7a63e95894/config
- Bằng chứng: evidence/HKG_PLP_57b/HKG_PLP_57b__sau-gan.png · evidence/HKG_PLP_57b/HKG_PLP_57b__sau-chay.png · evidence/HKG_PLP_57b/HKG_PLP_57b__canh-bao.png · evidence/HKG_PLP_57b/HKG_PLP_57b__sau-huong.png
- Dọn: phiên 59a9253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST PLP_57b 202612211256» sau dọn (đọc lại OData)
