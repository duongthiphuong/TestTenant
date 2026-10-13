# Báo cáo kiểm thử — HKG wave 6 (w6-sdc-room)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c933c09 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien
- Thời điểm: 2026-10-13T14:57:37.395Z → 2026-10-13T14:58:41.636Z

- Run ID: 202610132157 | Môi trường: stag
- Tiến độ: 1 case · PASS 0 · FAIL 0 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, trang Phòng họp, fixture PNG+JPG  ·  Vệ sinh dữ liệu: SẠCH

- Dọn phòng: phòng QA-AUTOTEST SDC_Ra 202610132157 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_Ra 202610132157 Phòng»

## BLOCKED
### HKG_SDC_07 — thanh_vien không có lối vào popup «Sắp xếp chỗ ngồi» của form phiên
- Priority: P1 · blockedCause: SPEC
- Thực tế: thanh_vien có menu «Phiên họp» = true (TC kỳ vọng không có → rẽ nhánh «nếu có»); /admin/meetings mở được nhưng lưới 0 dòng nên vế «không có icon Sửa» (0) không chứng minh gì (E-03); vế dán URL trực tiếp không tách được vì form là popup. Cần tài khoản/dữ liệu để thanh_vien thấy ít nhất 1 dòng phiên hoặc QA chốt cách chấm. Bằng chứng: menu + lưới trống.
- Bằng chứng: evidence/HKG_SDC_07/HKG_SDC_07__menu.png · evidence/HKG_SDC_07/HKG_SDC_07__duong-dan-phien-hop.png
- Dọn: phiên f247243a: deletes:403→cancel:200→deletes:204; còn 0 phiên
