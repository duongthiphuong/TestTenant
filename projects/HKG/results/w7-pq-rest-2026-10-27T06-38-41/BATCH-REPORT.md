# Báo cáo PQ rest 23–27 · 57 · 61

## Dấu vân tay môi trường
- URL: https://hopkhonggiay.ddns.net · Run ID 202610271338 · 2026-10-27T06:38:41.448Z
- Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_uy_quyen
- Tiến độ: 2 · PASS 1 · FAIL 0 · RECORDED 0 · BLOCKED 1
- Dọn: QA-AUTOTEST PQ_27 <RUN_ID>: sạch

## BLOCKED
### HKG_PQ_27
- nút trước [Xác nhận tham gia|Báo vắng]; xóa UI=true; còn trên server=true; XN→«url=https://hopkhonggiay.ddns.net/admin/meetings/428e243a-9d16-e6fd-ed24-25a5b8d»; sau F5 còn thấy phiên=true
- Bằng chứng: evidence/HKG_PQ_27/HKG_PQ_27__man-cho-truoc.png · evidence/HKG_PQ_27/HKG_PQ_27__sau-xoa.png · evidence/HKG_PQ_27/HKG_PQ_27__sau-xn.png · evidence/HKG_PQ_27/HKG_PQ_27__sau-F5.png

## PASS
### HKG_PQ_57
- đối chứng chu_tri dòng=10; sau đổi thanh_vien: Back→/Account/Login[,dòng=0] Back→/admin[QA-AUTOTEST Thành viê<email>,dòng=0] Back→/admin/document-library[QA-AUTOTEST Thành viê<email>,dòng=0] Back→/admin/meetings/scheduler[QA-AUTOTEST Thành viê<email>,dòng=0] Fwd→/admin/document-library[QA-AUTOTEST Thành viê<email>,dòng=0] Fwd→/admin[QA-AUTOTEST Thành viê<email>,dòng=0] Fwd→/Account/Login[,dòng=0] Fwd→/admin[QA-AUTOTEST Thành viê<email>,dòng=0]; leak chu_tri=0
- Bằng chứng: evidence/HKG_PQ_57/HKG_PQ_57__sau-Back.png · evidence/HKG_PQ_57/HKG_PQ_57__sau-Forward.png
