# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p2b)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: de8b84b · bundle app-DGInWKRp.js   | Tài khoản: admin_A
- Thời điểm: 2026-10-16T09:20:32.397Z → 2026-10-16T09:22:36.937Z

- Run ID: 202610161620 | Môi trường: stag
- Tiến độ: 2 case · PASS 0 · FAIL 2 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_GME_102 — Tiêu đề email toàn khoảng trắng → Lưu bị chặn như trống
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Tiêu đề 3 khoảng trắng: lỗi inline «», toast «Tiêu đề email không được để trống» — LƯU THÀNH CÔNG (sai/lỗi)
- Bằng chứng: evidence/HKG_GME_102/HKG_GME_102__buoc5-khoang-trang.png · evidence/HKG_GME_102/HKG_GME_102__buoc5-sau-luu.png
- Dọn: phiên 3056243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_102 202610161620» sau dọn (đọc lại OData)

### HKG_GME_124 — Trình soạn email: gõ / sửa chữ; mặc định Times New Roman, cỡ 13, căn trái
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Font: "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", sans-serif, Size: 14px, Align: start. [Kỳ vọng: Times New Roman, cỡ 13, căn trái]
- Bằng chứng: evidence/HKG_GME_124/HKG_GME_124__buoc5-go-chu.png · evidence/HKG_GME_124/HKG_GME_124__buoc6-doc-style.png
- Dọn: phiên 3156243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_124 202610161620» sau dọn (đọc lại OData)
