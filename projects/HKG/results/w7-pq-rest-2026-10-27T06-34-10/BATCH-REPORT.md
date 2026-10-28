# Báo cáo PQ rest 23–27 · 57 · 61

## Dấu vân tay môi trường
- URL: https://hopkhonggiay.ddns.net · Run ID 202610271334 · 2026-10-27T06:34:10.412Z
- Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_uy_quyen
- Tiến độ: 4 · PASS 2 · FAIL 0 · RECORDED 0 · BLOCKED 2
- Dọn: QA-AUTOTEST PQ_24 A <RUN_ID>: sạch; QA-AUTOTEST PQ_24 B <RUN_ID>: sạch; QA-AUTOTEST PQ_25 A <RUN_ID>: sạch; QA-AUTOTEST PQ_25 B <RUN_ID>: sạch; QA-AUTOTEST PQ_27 <RUN_ID>: sạch

## BLOCKED
### HKG_PQ_27
- Lỗi chạy: tk is not defined

### HKG_PQ_57
- Lỗi chạy: page.waitForSelector: Timeout 20000ms exceeded.

## PASS
### HKG_PQ_24
- A: lưới found=true cóQT=true panelOpen=true; B: found=true cóQT=false panelOpen=false unauth=false urlB=/admin/meetings
- Bằng chứng: evidence/HKG_PQ_24/HKG_PQ_24__panel-A.png · evidence/HKG_PQ_24/HKG_PQ_24__panel-B.png

### HKG_PQ_25
- A: found=true cóQT=true panelOpen=true unauth=false; B: found=false cóQT=false panelOpen=false unauth=false
- Bằng chứng: evidence/HKG_PQ_25/HKG_PQ_25__panel-A.png · evidence/HKG_PQ_25/HKG_PQ_25__panel-B.png
