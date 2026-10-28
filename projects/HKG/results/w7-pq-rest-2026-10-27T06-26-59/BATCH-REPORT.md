# Báo cáo PQ rest 23–27 · 57 · 61

## Dấu vân tay môi trường
- URL: https://hopkhonggiay.ddns.net · Run ID 202610271326 · 2026-10-27T06:26:59.474Z
- Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_uy_quyen
- Tiến độ: 7 · PASS 2 · FAIL 2 · RECORDED 0 · BLOCKED 3
- Dọn: QA-AUTOTEST PQ_23 <RUN_ID>: sạch; QA-AUTOTEST PQ_24 A <RUN_ID>: sạch; QA-AUTOTEST PQ_24 B <RUN_ID>: sạch; QA-AUTOTEST PQ_25 A <RUN_ID>: sạch; QA-AUTOTEST PQ_25 B <RUN_ID>: sạch; QA-AUTOTEST PQ_26 <RUN_ID>: sạch; QA-AUTOTEST PQ_27 <RUN_ID>: sạch; QA-AUTOTEST PQ_61 <RUN_ID>: sạch

## FAIL
### HKG_PQ_24
- A: lưới found=true cóQT=true panelOpen=true unauth=false; B: found=true cóQT=false panelOpen=false unauth=false urlB=/admin/meetings
- Bằng chứng: evidence/HKG_PQ_24/HKG_PQ_24__panel-A.png · evidence/HKG_PQ_24/HKG_PQ_24__panel-B.png

### HKG_PQ_25
- A: found=true cóQT=true panelOpen=true unauth=false; B: found=false cóQT=false panelOpen=false unauth=false
- Bằng chứng: evidence/HKG_PQ_25/HKG_PQ_25__panel-A.png · evidence/HKG_PQ_25/HKG_PQ_25__panel-B.png

## BLOCKED
### HKG_PQ_27
- nút trước [Xác nhận tham gia|Báo vắng]; xóa UI=true; còn trên server=true; XN→«url=https://hopkhonggiay.ddns.net/admin/meetings/398e243a-808e-aacc-222a-f38312b»; sau F5 còn thấy phiên=true
- Bằng chứng: evidence/HKG_PQ_27/HKG_PQ_27__man-cho-truoc.png · evidence/HKG_PQ_27/HKG_PQ_27__sau-xoa.png · evidence/HKG_PQ_27/HKG_PQ_27__sau-xn.png · evidence/HKG_PQ_27/HKG_PQ_27__sau-F5.png

### HKG_PQ_57
- Lỗi chạy: page.fill: Timeout 30000ms exceeded.

### HKG_PQ_61
- Form Sửa không thấy control Chủ đề / Người duyệt / Người chuẩn bị để gán thanh_vien (theo HKG_TLP_21). Không bịa endpoint.
- Bằng chứng: evidence/HKG_PQ_61/HKG_PQ_61__sua-tai-lieu.png

## PASS
### HKG_PQ_23
- ủy quyền UI openOk=true; nút sau Đồng ý: [Tham gia phiên họp]; có Ủy quyền tiếp=false (kỳ vọng không); Báo vắng=false; Tham gia=true; Đồng ý/XN=false
- Bằng chứng: evidence/HKG_PQ_23/HKG_PQ_23__man-cho.png

### HKG_PQ_26
- trước thấy tiêu đề=false/cal=0; PUT/UI status=200; statusAfter={"status":"ANNOUNCED","id":"398e243a-7646-8c49-7972-9f35ee3b3926"}; hasNu=true; sau F5 home=true cal=1; màn chờ mở=true
- Bằng chứng: evidence/HKG_PQ_26/HKG_PQ_26__sau-them.png
