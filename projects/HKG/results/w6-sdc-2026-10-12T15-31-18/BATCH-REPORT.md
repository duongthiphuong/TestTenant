# Báo cáo kiểm thử — HKG wave 6 (w6-sdc)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c933c09 · bundle app-DGInWKRp.js   | Tài khoản: admin_A
- Thời điểm: 2026-10-12T15:31:18.258Z → 2026-10-12T15:32:55.584Z

- Run ID: 202610122231 | Môi trường: stag
- Tiến độ: 2 case · PASS 0 · FAIL 0 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 1
- Cổng dụng cụ đo: ĐẠT — 9 dòng phòng, ô tìm, nút Thêm mới, 4 alias, fixture PNG  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_SDC_20 — Phòng có 1 ảnh sơ đồ → chọn ảnh → «Xác nhận» → popup Sắp xếp hiện ảnh
- Priority: P0 · blockedCause: FEATURE
- Thực tế: không thấy popup «Chọn sơ đồ phòng họp»
- Bằng chứng: evidence/HKG_SDC_20/HKG_SDC_20__buoc3-popup-sap-xep.png · evidence/HKG_SDC_20/HKG_SDC_20__buoc4-popup-chon-so-do.png
- Dọn: phiên eb42243a: deletes:403→cancel:200→deletes:204; còn 0 phiên sau dọn · xóa phòng → «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_20 202610122231 Phòng» sau tìm lại

## NOT-RUN
### HKG_SDC_11 — [security] thanh_vien phát lại request lưu sơ đồ của phiên bằng token mình → 4xx
- Priority: P0 · blockedCause: GATE
- Thực tế: Lane `security` chưa được gọi tên trong lượt yêu cầu này (cổng cứng run-tc Phase 5.5, điều kiện 3) — không chạy.
