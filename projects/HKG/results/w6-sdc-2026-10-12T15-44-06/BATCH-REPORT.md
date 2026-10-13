# Báo cáo kiểm thử — HKG wave 6 (w6-sdc)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c933c09 · bundle app-DGInWKRp.js   | Tài khoản: admin_A
- Thời điểm: 2026-10-12T15:44:06.199Z → 2026-10-12T15:47:57.029Z

- Run ID: 202610122244 | Môi trường: stag
- Tiến độ: 4 case · PASS 2 · FAIL 0 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 1
- Cổng dụng cụ đo: ĐẠT — 10 dòng phòng, ô tìm, nút Thêm mới, 4 alias, fixture PNG  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_SDC_43 — Tick «QA-AUTOTEST Thư ký» → «Thêm vào sơ đồ phòng họp» → avatar, đã xếp 1/4
- Priority: P0 · blockedCause: FEATURE
- Thực tế: Không thấy nút «Thêm vào sơ đồ phòng họp» sau khi tick. Thẻ người: {"cb":0,"btns":["(icon)"],"html":"<div cla =\"d-flex\"><div cla =\"avatar-rounded rounded-circle \"  tyle=\"background-color: rgb(13, 110, 253); width: 32px; height: 32px; font- ize: 16px; min-width: 32px;\">< pan cla =\"avatar-text\"  tyle=\"color: rgb(255, 255, 255);\">QT</ pan></div><div  tyle=\"width: calc(100% - 43px);\"><div cla =\"m -2 f -16 fw-400\" title=\" QA-AUTOTEST Thư ký\"> QA-AUTOTEST Thư ký</div><div cla =\"m -2 f -12 attendee-item\"  tyle=\"color: gray;\"> Email: <email> t.local</div><div cla =\"m -2 f -14 attendee-item\"  ty"}
- Bằng chứng: evidence/HKG_SDC_43/HKG_SDC_43__buoc4-sau-chon-so-do.png · evidence/HKG_SDC_43/HKG_SDC_43__buoc5-da-tick.png
- Dọn: phiên f742243a: deletes:403→cancel:200→deletes:204; còn 0 phiên sau dọn · xóa phòng → «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_43 202610122244 Phòng» sau tìm lại

## NOT-RUN
### HKG_SDC_11 — [security] thanh_vien phát lại request lưu sơ đồ của phiên bằng token mình → 4xx
- Priority: P0 · blockedCause: GATE
- Thực tế: Lane `security` chưa được gọi tên trong lượt yêu cầu này (cổng cứng run-tc Phase 5.5, điều kiện 3) — không chạy.

## PASS
### HKG_SDC_20 — Phòng có 1 ảnh sơ đồ → chọn ảnh → «Xác nhận» → popup Sắp xếp hiện ảnh
- Priority: P0
- Thực tế: Popup Sắp xếp ban đầu: «Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4» · «Chưa có sơ đồ nào được chọn». Popup chọn: 1 ảnh («Chọn sơ đồ phòng họp Quản lý phòng họp Xác nhận»). Sau chọn ảnh + Xác nhận: «Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4»; còn chữ «Chưa có sơ đồ nào được chọn» = false; vùng sơ đồ lớn trong popup Sắp xếp = 4; nút «Chọn tất cả» bật = true. (Đối chiếu L-03 / ADO #7985: bug ghi «vẫn Chưa có sơ đồ… / Chọn tất cả disabled» — lượt này KHÔNG tái hiện; 1 lượt, chưa phải recheck chính thức theo verify-bug.)
- Bằng chứng: evidence/HKG_SDC_20/HKG_SDC_20__buoc3-popup-sap-xep.png · evidence/HKG_SDC_20/HKG_SDC_20__buoc4-popup-chon-so-do.png · evidence/HKG_SDC_20/HKG_SDC_20__buoc5-da-chon-anh.png · evidence/HKG_SDC_20/HKG_SDC_20__buoc6-sau-xac-nhan.png
- Dọn: phiên f642243a: deletes:403→cancel:200→deletes:204; còn 0 phiên sau dọn · xóa phòng → «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_20 202610122244 Phòng» sau tìm lại

### HKG_SDC_80 — Chọn sơ đồ → xếp 4 người → Lưu popup → Lưu phiên → mở lại thấy sơ đồ + 4 vị trí
- Priority: P0
- Thực tế: Sau xếp: «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4». Toast Lưu popup: «Lưu sơ đồ chỗ ngồi thành công». Toast Lưu phiên: «Cập nhật phiên họp thành công». Mở lại: «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4».
- Bằng chứng: evidence/HKG_SDC_80/HKG_SDC_80__buoc4-sau-chon-so-do.png · evidence/HKG_SDC_80/HKG_SDC_80__buoc5-da-xep-4.png · evidence/HKG_SDC_80/HKG_SDC_80__buoc8-mo-lai.png
- Dọn: phiên f842243a: deletes:403→cancel:200→deletes:204; còn 0 phiên sau dọn · xóa phòng → «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_80 202610122244 Phòng» sau tìm lại
