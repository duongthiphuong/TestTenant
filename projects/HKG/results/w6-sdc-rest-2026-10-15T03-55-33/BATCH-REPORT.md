# Báo cáo kiểm thử — HKG wave 6 (w6-sdc-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: f3dd38e · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-10-15T03:55:33.880Z → 2026-10-15T04:00:35.045Z

- Run ID: 202610151055 | Môi trường: stag
- Tiến độ: 3 case · PASS 1 · FAIL 0 · BLOCKED 2 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, đơn vị CNTT, trang Phòng họp, fixture PNG/JPG/PDF  ·  Vệ sinh dữ liệu: —

## BLOCKED
### HKG_SDC_29 — Thêm ảnh JPG cho phòng rồi mở lại popup chọn sơ đồ
- Priority: P1 · blockedCause: FEATURE
- Thực tế: Không mở form sửa phòng.
- Dọn: phiên e14f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_90 — Kéo avatar đã lưu sang vị trí khác → Lưu → mở lại
- Priority: P1 · blockedCause: TOOL
- Thực tế: Đã kéo trên canvas và lưu (toast «Lưu sơ đồ chỗ ngồi thành công»; mở lại «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4»). Sơ đồ Fabric không lộ tọa độ avatar nên không chứng minh được «đúng điểm thả» (E-01). Không ghi PASS.
- Bằng chứng: evidence/HKG_SDC_90/HKG_SDC_90__truoc-keo.png · evidence/HKG_SDC_90/HKG_SDC_90__mo-lai.png
- Dọn: phiên e24f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

## PASS
### HKG_SDC_09 — chu_tri: popup chọn sơ đồ có «Quản lý phòng họp» hay không (R-24)
- Priority: P1
- Thực tế: chu_tri vào được trang Phòng họp = false (URL «/auth/unauthorized»); nút «Quản lý phòng họp» = false. Chấm theo R-24.
- Bằng chứng: evidence/HKG_SDC_09/HKG_SDC_09__drawer.png
- Dọn: phiên e14f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên
