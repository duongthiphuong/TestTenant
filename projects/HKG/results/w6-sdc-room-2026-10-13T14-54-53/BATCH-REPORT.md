# Báo cáo kiểm thử — HKG wave 6 (w6-sdc-room)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c933c09 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien
- Thời điểm: 2026-10-13T14:54:53.172Z → 2026-10-13T14:57:15.281Z

- Run ID: 202610132154 | Môi trường: stag
- Tiến độ: 1 case · PASS 1 · FAIL 0 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, trang Phòng họp, fixture PNG+JPG  ·  Vệ sinh dữ liệu: SẠCH

- Dọn phòng: phòng QA-AUTOTEST SDC_Ra 202610132154 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_Ra 202610132154 Phòng» · phòng QA-AUTOTEST SDC_Rb 202610132154 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_Rb 202610132154 Phòng»

## PASS
### HKG_SDC_108 — Trong phòng đổi sang ảnh sơ đồ khác khi đã xếp → người đã gán giữ chỗ
- Priority: P1
- Thực tế: Ảnh đã đổi (pixel giữa canvas [127,127,127] → [220,30,30]; ảnh thứ hai là PNG đỏ tổng hợp thay JPG của TC vì PNG/JPG fixture cùng màu xám); trước đổi «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4», sau đổi «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4».
- Bằng chứng: evidence/HKG_SDC_108/HKG_SDC_108__truoc-doi.png · evidence/HKG_SDC_108/HKG_SDC_108__sau-doi.png
- Dọn: phiên ef47243a: deletes:403→cancel:200→deletes:204; còn 0 phiên
