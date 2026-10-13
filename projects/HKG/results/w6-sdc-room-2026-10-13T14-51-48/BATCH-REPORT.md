# Báo cáo kiểm thử — HKG wave 6 (w6-sdc-room)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c933c09 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien
- Thời điểm: 2026-10-13T14:51:48.182Z → 2026-10-13T14:54:13.894Z

- Run ID: 202610132151 | Môi trường: stag
- Tiến độ: 1 case · PASS 0 · FAIL 0 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, trang Phòng họp, fixture PNG+JPG  ·  Vệ sinh dữ liệu: SẠCH

- Dọn phòng: phòng QA-AUTOTEST SDC_Ra 202610132151 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_Ra 202610132151 Phòng» · phòng QA-AUTOTEST SDC_Rb 202610132151 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_Rb 202610132151 Phòng»

## BLOCKED
### HKG_SDC_108 — Trong phòng đổi sang ảnh sơ đồ khác khi đã xếp → người đã gán giữ chỗ
- Priority: P1 · blockedCause: TOOL
- Thực tế: Không chứng minh được ảnh đã đổi (tick trong drawer trước ["false","false"], sau ["false","false"]) — E-01, không ghi PASS/FAIL. Thống kê trước «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4», sau «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4».
- Bằng chứng: evidence/HKG_SDC_108/HKG_SDC_108__truoc-doi.png · evidence/HKG_SDC_108/HKG_SDC_108__sau-doi.png · evidence/HKG_SDC_108/HKG_SDC_108__drawer-sau-doi.png
- Dọn: phiên ed47243a: deletes:403→cancel:200→deletes:204; còn 0 phiên
