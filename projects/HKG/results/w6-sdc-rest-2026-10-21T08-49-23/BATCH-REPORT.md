# Báo cáo kiểm thử — HKG wave 6 (w6-sdc-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle app-B_LPo9Cl.js   | Tài khoản: admin_A, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-10-21T08:49:23.259Z → 2026-10-21T08:52:29.537Z

- Run ID: 202610211549 | Môi trường: stag
- Tiến độ: 1 case · PASS 1 · FAIL 0 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, đơn vị CNTT, trang Phòng họp, fixture PNG/JPG/PDF  ·  Vệ sinh dữ liệu: SẠCH

- Dọn chung: phòng QA-AUTOTEST SDC_P2sv 202610211549 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2sv 202610211549 Phòng»

## PASS
### HKG_SDC_125 — F5 trong phòng khi đang sửa sơ đồ chưa Lưu → giữ bản đã lưu
- Priority: P3
- Thực tế: Trước F5 (chưa Lưu): «Tổng: 4|Đã xếp chỗ: 3/4|Chưa xếp chỗ: 1/4»; sau F5 (URL «/admin/meetings/scheduler?meetingId=d46f243a-3d00-bff8-4aca-3275639ef864&join=1») mở lại: «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4» (kỳ vọng giữ bản đã lưu 4/4).
- Bằng chứng: evidence/HKG_SDC_125/HKG_SDC_125__sau-f5.png
- Dọn: phiên d46f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên
