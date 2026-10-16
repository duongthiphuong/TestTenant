# Báo cáo kiểm thử — HKG wave 6 (w6-sdc-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: f3dd38e · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-10-15T07:24:47.994Z → 2026-10-15T07:29:08.088Z

- Run ID: 202610151424 | Môi trường: stag
- Tiến độ: 2 case · PASS 0 · FAIL 0 · BLOCKED 2 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, đơn vị CNTT, trang Phòng họp, fixture PNG/JPG/PDF  ·  Vệ sinh dữ liệu: SẠCH

- Dọn chung: phiên a050243a: deletes:403→cancel:200→deletes:204; còn 0 phiên · phòng QA-AUTOTEST SDC_P2two 202610151424 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2two 202610151424 Phòng» · phòng QA-AUTOTEST SDC_P2duyet 202610151424 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2duyet 202610151424 Phòng» · phòng QA-AUTOTEST SDC_P2swap 202610151424 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2swap 202610151424 Phòng»

## BLOCKED
### HKG_SDC_91 — Thêm nguoi_duyet_tl vào phiên → xếp → Lưu → mở lại có người đó
- Priority: P1 · blockedCause: TOOL
- Thực tế: Chưa đo đúng luồng 4 người đã lưu rồi thêm người thứ 5: runner dựng sẵn 5 người; BLOCKED Automation Issue. Quan sát nền — mở lại sơ đồ: «Tổng: 5|Đã xếp chỗ: 5/5|Chưa xếp chỗ: 0/5»; thấy «Người duyệt TL» = true.
- Bằng chứng: evidence/HKG_SDC_91/HKG_SDC_91__mo-lai.png
- Dọn: phiên a050243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_93 — Đổi sang ảnh sơ đồ khác khi đã xếp
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: Cannot read properties of null (reading 'click')
- Dọn: phiên a250243a: deletes:403→cancel:200→deletes:204; còn 0 phiên
