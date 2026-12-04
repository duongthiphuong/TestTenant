# Báo cáo kiểm thử — HKG Quản trị phiên (QTP_01–55)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle: https://imeeting.ddns.net/assets/app-CSnCzPtx.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, quan_ly, nguoi_duyet_tl
- Thời điểm: 2026-12-02T11:18:07.142Z → 2026-12-02T11:24:23.772Z
- Run ID: 202612021818 | Môi trường: stag
- Tiến độ: 5 case · PASS 0 · FAIL 0 · BLOCKED 5 · RECORDED 0 · OBSERVED 0 · NOT-RUN 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — 29/29 · Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (5 mẫu)
- Canary: 3624 ms, dòng 10
- Phân tầng: T2 (Playwright). Lane: ui. Security: không chạy.

## Giới hạn của phép đo này
- Chỉ HKG_QTP_01 đến HKG_QTP_55, bỏ ID đã có kết quả đo mới hơn trong `projects/HKG/results`.
- Không bấm «Bắt đầu phiên». Không đổi vai trò. Không chạy case [security]/XSS/IDOR/phát lại API. Không đụng QTP_56 trở đi.
- Bỏ qua vì đã có kết quả: không

## Dọn dẹp
- Đã dọn 4 phiên. CLEANUP_FAILED: 3.
- Còn phiên mang RUN_ID này (kể cả tag ngoài 01–55 nếu sót): 0.

## BLOCKED
### HKG_QTP_43 · TOOL
- locator.fill: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_QTP_43/HKG_QTP_43__loi.png

### HKG_QTP_07 · TOOL
- locator.fill: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_QTP_07/HKG_QTP_07__loi.png

### HKG_QTP_14 · FEATURE
- Form chưa có chỗ gắn chủ đề vào từng nội dung (KS 08/10). Cây đọc được: [không có nút cây]. Thấy ND1/ND2 trên panel=true. Vế «tài liệu đúng nhánh Nội dung» Blocked, không Failed. Nhóm tài liệu không thấy → Blocked Q-HKG-148.
- Bằng chứng: evidence/HKG_QTP_14/HKG_QTP_14__cay.png

### HKG_QTP_31 · FEATURE
- Không có ô tìm — không kết hợp được từ khóa với bộ đếm và người chuẩn bị. Spec mismatch, không Failed.

### HKG_QTP_37 · TOOL
- locator.fill: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_QTP_37/HKG_QTP_37__loi.png

## Bài học UI / TC đề xuất
| 1 | Không thấy control mới ngoài khảo sát 08/10 trong các màn đã mở | — | chưa |
