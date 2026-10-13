# Báo cáo kiểm thử — HKG wave 6 (w6-sdc)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c933c09 · bundle app-DGInWKRp.js   | Tài khoản: admin_A
- Thời điểm: 2026-10-12T15:48:15.302Z → 2026-10-12T15:49:33.462Z

- Run ID: 202610122248 | Môi trường: stag
- Tiến độ: 2 case · PASS 1 · FAIL 0 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 1
- Cổng dụng cụ đo: ĐẠT — 10 dòng phòng, ô tìm, nút Thêm mới, 4 alias, fixture PNG  ·  Vệ sinh dữ liệu: SẠCH

## NOT-RUN
### HKG_SDC_11 — [security] thanh_vien phát lại request lưu sơ đồ của phiên bằng token mình → 4xx
- Priority: P0 · blockedCause: GATE
- Thực tế: Lane `security` chưa được gọi tên trong lượt yêu cầu này (cổng cứng run-tc Phase 5.5, điều kiện 3) — không chạy.

## PASS
### HKG_SDC_43 — Tick «QA-AUTOTEST Thư ký» → «Thêm vào sơ đồ phòng họp» → avatar, đã xếp 1/4
- Priority: P0
- Thực tế: Sau chọn sơ đồ: «Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4». Sau tick Thư ký + Thêm vào sơ đồ: «Tổng: 4|Đã xếp chỗ: 1/4|Chưa xếp chỗ: 3/4».
- Bằng chứng: evidence/HKG_SDC_43/HKG_SDC_43__buoc4-sau-chon-so-do.png · evidence/HKG_SDC_43/HKG_SDC_43__buoc5-da-tick.png · evidence/HKG_SDC_43/HKG_SDC_43__buoc6-sau-them.png
- Dọn: phiên fa42243a: deletes:403→cancel:200→deletes:204; còn 0 phiên sau dọn · xóa phòng → «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_43 202610122248 Phòng» sau tìm lại
