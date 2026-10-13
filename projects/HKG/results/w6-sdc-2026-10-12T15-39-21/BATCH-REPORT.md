# Báo cáo kiểm thử — HKG wave 6 (w6-sdc)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c933c09 · bundle app-DGInWKRp.js   | Tài khoản: admin_A
- Thời điểm: 2026-10-12T15:39:21.977Z → 2026-10-12T15:43:35.485Z

- Run ID: 202610122239 | Môi trường: stag
- Tiến độ: 4 case · PASS 0 · FAIL 1 · BLOCKED 2 · INVALIDATED 0 · NOT-RUN 1
- Cổng dụng cụ đo: ĐẠT — 9 dòng phòng, ô tìm, nút Thêm mới, 4 alias, fixture PNG  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_SDC_20 — Phòng có 1 ảnh sơ đồ → chọn ảnh → «Xác nhận» → popup Sắp xếp hiện ảnh
- Priority: P0 · nhãn: Potential Failure — chưa phân loại (đối chiếu L-03 / ADO #7985)
- Thực tế: Popup Sắp xếp ban đầu: «Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4» · «Chưa có sơ đồ nào được chọn». Popup chọn: 1 ảnh («Chọn sơ đồ phòng họp Quản lý phòng họp Xác nhận»). Sau chọn ảnh + Xác nhận: «Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4»; còn chữ «Chưa có sơ đồ nào được chọn» = false; vùng sơ đồ lớn trong popup Sắp xếp = 4; nút «Chọn tất cả» bật = false. (Đối chiếu L-03 / ADO #7985: bug ghi «vẫn Chưa có sơ đồ… / Chọn tất cả disabled» — lượt này KHÔNG tái hiện; 1 lượt, chưa phải recheck chính thức theo verify-bug.)
- Bằng chứng: evidence/HKG_SDC_20/HKG_SDC_20__buoc3-popup-sap-xep.png · evidence/HKG_SDC_20/HKG_SDC_20__buoc4-popup-chon-so-do.png · evidence/HKG_SDC_20/HKG_SDC_20__buoc5-da-chon-anh.png · evidence/HKG_SDC_20/HKG_SDC_20__buoc6-sau-xac-nhan.png
- Dọn: phiên f242243a: deletes:403→cancel:200→deletes:204; còn 0 phiên sau dọn · xóa phòng → «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_20 202610122239 Phòng» sau tìm lại

## BLOCKED
### HKG_SDC_43 — Tick «QA-AUTOTEST Thư ký» → «Thêm vào sơ đồ phòng họp» → avatar, đã xếp 1/4
- Priority: P0 · blockedCause: FEATURE
- Thực tế: Không thấy nút «Thêm vào sơ đồ phòng họp» sau khi tick.
- Bằng chứng: evidence/HKG_SDC_43/HKG_SDC_43__buoc4-sau-chon-so-do.png · evidence/HKG_SDC_43/HKG_SDC_43__buoc5-da-tick.png
- Dọn: phiên f342243a: deletes:403→cancel:200→deletes:204; còn 0 phiên sau dọn · xóa phòng → «Phòng họp đang được gắn với phiên họp, không được phép xoá: QA-AUTOTEST SDC_43 202610122239 Phòng»; còn 1 dòng «QA-AUTOTEST SDC_43 202610122239 Phòng» sau tìm lại

### HKG_SDC_80 — Chọn sơ đồ → xếp 4 người → Lưu popup → Lưu phiên → mở lại thấy sơ đồ + 4 vị trí
- Priority: P0 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_SDC_80/HKG_SDC_80__buoc4-sau-chon-so-do.png
- Dọn: phiên f442243a: deletes:403→cancel:200→deletes:204; còn 0 phiên sau dọn · xóa phòng → «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_80 202610122239 Phòng» sau tìm lại

## NOT-RUN
### HKG_SDC_11 — [security] thanh_vien phát lại request lưu sơ đồ của phiên bằng token mình → 4xx
- Priority: P0 · blockedCause: GATE
- Thực tế: Lane `security` chưa được gọi tên trong lượt yêu cầu này (cổng cứng run-tc Phase 5.5, điều kiện 3) — không chạy.
