# Báo cáo kiểm thử — HKG wave 6 (ready-tvt-functional)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 96341f8 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-10-19T06:33:52.138Z → 2026-10-19T06:36:24.564Z

- Run ID: 202610191333 | Môi trường: stag
- Tiến độ: 3 case · PASS 1 · FAIL 2 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_TVT_36 — Bấm «Tạo» 2 lần thật nhanh → chỉ 1 thư mục
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Lưới sau «Làm mới»: 2 dòng «QA-AUTOTEST TVT_36 202610191333 TM». Request ghi (POST) = 5: 200 {"cwd":null,"files":[{"path":"/8d03243a-871a-2141-a9fa-9034634d386c/8d03243a-c01a-1f26-f0f ; 200 {"cwd":null,"files":[{"path":"/8d03243a-871a-2141-a9fa-9034634d386c/8d03243a-c01a-1f26-f0f ; 200 {"cwd":{"path":"/8d03243a-871a-2141-a9fa-9034634d386c/8d03243a-c01a-1f26-f0f9-9abe1f6f4d07 ; 200 {"cwd":{"path":"/8d03243a-871a-2141-a9fa-9034634d386c/8d03243a-c01a-1f26-f0f9-9abe1f6f4d07 ; 200 {"cwd":{"path":"/8d03243a-871a-2141-a9fa-9034634d386c/8d03243a-c01a-1f26-f0f9-9abe1f6f4d07.
- Bằng chứng: evidence/HKG_TVT_36/HKG_TVT_36__buoc2-sau-dbl-click.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_36 202610191333…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_41 — Tải lên khi đang ở thư mục cấp 2 → tệp ở đúng thư mục cấp 2, không ở thư mục cha
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Trong TM-B: «QA-AUTOTEST TVT_41 202610191333 Cấp 2.pdf 19/10/2026 13:35 100 KB» (thời gian ≈ hiện tại = true); TM-A: 1 dòng [Cấp 2.pdf] (chỉ TM-B, không tệp = false). Dialog tải: «».
- Bằng chứng: evidence/HKG_TVT_41/HKG_TVT_41__buoc3-trong-TM-B.png · evidence/HKG_TVT_41/HKG_TVT_41__buoc4-TM-A.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_41 202610191333…» sau dọn (đọc lại bằng duyệt lưới)

## PASS
### HKG_TVT_39 — Tải lên tại gốc «Thư viện văn bản» → «Đã hủy tải lên tệp», không có request tải lên, không có tệp mới — ghi nhận chữ thông báo
- Priority: P2
- Thực tế: Thông báo = «Tải lên tệp Duyệt ... QA-AUTOTEST TVT_39 202610191333 Gốc .pdf 0.1 MB Đã hủy tải lên tệp»; request tải lên 2xx = 0; lưới gốc 2→2; tìm «TVT_39 202610191333» ở thư viện cá nhân: 0 dòng, «Không có kết quả» = true. [PENDING Q-HKG-216: chữ thông báo — chép].
- Bằng chứng: evidence/HKG_TVT_39/HKG_TVT_39__buoc2-thong-bao.png · evidence/HKG_TVT_39/HKG_TVT_39__buoc3-tim-trong-ca-nhan.png
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_39 202610191333…» sau dọn (đọc lại bằng duyệt lưới)
