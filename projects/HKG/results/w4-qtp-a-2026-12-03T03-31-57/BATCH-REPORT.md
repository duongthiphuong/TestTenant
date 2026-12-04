# Báo cáo kiểm thử — HKG Quản trị phiên (QTP_01–55)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle: https://imeeting.ddns.net/assets/app-D2NDhJPC.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, quan_ly, nguoi_duyet_tl
- Thời điểm: 2026-12-03T03:31:57.811Z → 2026-12-03T03:33:54.649Z
- Run ID: 202612031031 | Môi trường: stag
- Tiến độ: 1 case · PASS 0 · FAIL 0 · BLOCKED 1 · RECORDED 0 · OBSERVED 0 · NOT-RUN 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — 29/29 · Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (1 mẫu)
- Canary: 3084 ms, dòng 10
- Phân tầng: T2 (Playwright). Lane: ui. Security: không chạy.

## Giới hạn của phép đo này
- Chỉ HKG_QTP_01 đến HKG_QTP_55, bỏ ID đã có kết quả đo mới hơn trong `projects/HKG/results`.
- Không bấm «Bắt đầu phiên». Không đổi vai trò. Không chạy case [security]/XSS/IDOR/phát lại API. Không đụng QTP_56 trở đi.
- Bỏ qua vì đã có kết quả: HKG_QTP_43=BLOCKED (w4-qtp-a-2026-12-02T11-18-07\RESULT.json); HKG_QTP_07=BLOCKED (w4-qtp-a-2026-12-02T11-18-07\RESULT.json); HKG_QTP_14=BLOCKED (w4-qtp-a-2026-12-02T11-18-07\RESULT.json); HKG_QTP_31=BLOCKED (w4-qtp-a-2026-12-02T11-18-07\RESULT.json); HKG_QTP_37=BLOCKED (w4-qtp-a-2026-12-02T11-18-07\RESULT.json); HKG_QTP_11=BLOCKED (w4-qtp-a-2026-12-03T03-14-26\RESULT.json)

## Dọn dẹp
- Đã dọn 1 phiên. CLEANUP_FAILED: 1.
- Còn phiên mang RUN_ID này (kể cả tag ngoài 01–55 nếu sót): 0.

## BLOCKED
### HKG_QTP_11 · TOOL
- locator.evaluate: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_QTP_11/HKG_QTP_11__loi.png

## Bài học UI / TC đề xuất
| 1 | Không thấy control mới ngoài khảo sát 08/10 trong các màn đã mở | — | chưa |
