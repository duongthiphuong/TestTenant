# Báo cáo kiểm thử — HKG wave 6 (probe-d112-115)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A
- Thời điểm: 2026-12-03T13:09:50.492Z → 2026-12-03T13:14:15.327Z

- Run ID: 202612032009 | Môi trường: stag
- Tiến độ: 2 case · PASS 2 · FAIL 0 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## PASS
### HKG_GME_75 — Xóa tệp gốc TV sau chọn → giấy mời phiên còn xem (D-112 / Q-HKG-145)
- Priority: P2
- Thực tế: Toast TV «Thêm vào thư mục cá nhân thành công» (folder=«Tài liệu của tôi»; opts=[Tài liệu của tôi | Tài liệu của tôi | QA-AUTOTEST TVT_SEC 202611261020 | QA-AUTOTEST TVT_SEC 202611261020 | QA-AUTOTEST TVT_SEC 202612031053 | QA-AUTOTEST TVT_SEC 202612031053 | QA-AUTOTEST TVT_111 202612031857 TM | QA-AUTOTEST TVT_111 202612031857 TM]); Lưu «Cập nhật phiên họp thành công»; xóa TV: đã bấm Xóa; dòng GM còn=true; xem ok=true err=false; tải=false. GHI Q-HKG-145: giấy mời chọn từ TV còn xem sau xóa gốc → nghi bản sao.
- Bằng chứng: evidence/HKG_GME_75/HKG_GME_75__them-tv.png · evidence/HKG_GME_75/HKG_GME_75__popup-tv.png · evidence/HKG_GME_75/HKG_GME_75__sau-xoa-tv.png · evidence/HKG_GME_75/HKG_GME_75__xem-sau-xoa-tv.png · evidence/HKG_GME_75/HKG_GME_75__ket-thuc.png
- Dọn: phiên 334e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_75 202612032009» sau dọn (đọc lại OData)

### HKG_GME_89 — Xóa GM phiên sau thêm TV → tệp TV còn (D-112 / Q-HKG-145)
- Priority: P3
- Thực tế: Toast TV «Thêm vào thư mục cá nhân thành công» (folder=«Tài liệu của tôi»; opts=[Tài liệu của tôi | Tài liệu của tôi | QA-AUTOTEST TVT_SEC 202611261020 | QA-AUTOTEST TVT_SEC 202611261020 | QA-AUTOTEST TVT_SEC 202612031053 | QA-AUTOTEST TVT_SEC 202612031053 | QA-AUTOTEST TVT_111 202612031857 TM | QA-AUTOTEST TVT_111 202612031857 TM]); Lưu xóa GM «Cập nhật phiên họp thành công»; Thư viện: còn «QA-AUTOTEST GME_89 202612032009 GM.docx 03/12/2026 20:13 2 KB» ở Tài liệu của tôi. GHI Q-HKG-145: kỳ vọng tệp TV còn sau xóa GM phiên.
- Bằng chứng: evidence/HKG_GME_89/HKG_GME_89__them-tv.png · evidence/HKG_GME_89/HKG_GME_89__tv-sau-xoa-gm.png
- Dọn: thư viện: đã bấm Xóa; còn 0 · phiên 364e253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_89 202612032009» sau dọn (đọc lại OData)
