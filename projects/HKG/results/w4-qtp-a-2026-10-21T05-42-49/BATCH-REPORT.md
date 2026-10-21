# Báo cáo kiểm thử — HKG Quản trị phiên (QTP_01–55)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle: https://hopkhonggiay.ddns.net/assets/app-B_LPo9Cl.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, quan_ly, nguoi_duyet_tl
- Thời điểm: 2026-10-21T05:42:49.161Z → 2026-10-21T05:51:46.345Z
- Run ID: 202610211242 | Môi trường: stag
- Tiến độ: 10 case · PASS 7 · FAIL 0 · BLOCKED 3 · RECORDED 0 · OBSERVED 0 · NOT-RUN 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — 29/29 · Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (10 mẫu)
- Canary: 3228 ms, dòng 10
- Phân tầng: T2 (Playwright). Lane: ui. Security: không chạy.

## Giới hạn của phép đo này
- Chỉ HKG_QTP_01 đến HKG_QTP_55, bỏ ID đã có kết quả đo mới hơn trong `projects/HKG/results`.
- Không bấm «Bắt đầu phiên». Không đổi vai trò. Không chạy case [security]/XSS/IDOR/phát lại API. Không đụng QTP_56 trở đi.
- Bỏ qua vì đã có kết quả: HKG_QTP_01=PASS (CURRENT-RESULTS.json); HKG_QTP_02=PASS (CURRENT-RESULTS.json); HKG_QTP_03=PASS (CURRENT-RESULTS.json); HKG_QTP_04=PASS (CURRENT-RESULTS.json); HKG_QTP_05=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_06=RECORDED (CURRENT-RESULTS.json); HKG_QTP_07=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_08=RECORDED (CURRENT-RESULTS.json); HKG_QTP_09=RECORDED (CURRENT-RESULTS.json); HKG_QTP_10=RECORDED (CURRENT-RESULTS.json); HKG_QTP_11=FAIL (CURRENT-RESULTS.json); HKG_QTP_12=PASS (CURRENT-RESULTS.json); HKG_QTP_13=FAIL (CURRENT-RESULTS.json); HKG_QTP_14=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_15=FAIL (CURRENT-RESULTS.json); HKG_QTP_16=PASS (CURRENT-RESULTS.json); HKG_QTP_17=RECORDED (CURRENT-RESULTS.json); HKG_QTP_18=FAIL (CURRENT-RESULTS.json); HKG_QTP_19=RECORDED (CURRENT-RESULTS.json); HKG_QTP_20=PASS (CURRENT-RESULTS.json); HKG_QTP_21=PASS (CURRENT-RESULTS.json); HKG_QTP_26=RECORDED (CURRENT-RESULTS.json); HKG_QTP_27=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_32=PASS (CURRENT-RESULTS.json); HKG_QTP_37=PASS (CURRENT-RESULTS.json); HKG_QTP_40=RECORDED (CURRENT-RESULTS.json); HKG_QTP_41=RECORDED (CURRENT-RESULTS.json); HKG_QTP_42=RECORDED (CURRENT-RESULTS.json); HKG_QTP_44=PASS (CURRENT-RESULTS.json); HKG_QTP_45=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_46=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_49=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_50=PASS (CURRENT-RESULTS.json); HKG_QTP_51=FAIL (CURRENT-RESULTS.json); HKG_QTP_52=RECORDED (CURRENT-RESULTS.json); HKG_QTP_53=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_54=RECORDED (CURRENT-RESULTS.json); HKG_QTP_22=BLOCKED (w4-qtp-a-2026-10-21T05-41-35\RESULT.json); HKG_QTP_23=BLOCKED (w4-qtp-a-2026-10-21T05-41-35\RESULT.json); HKG_QTP_24=BLOCKED (w4-qtp-a-2026-10-21T05-41-35\RESULT.json); HKG_QTP_25=BLOCKED (w4-qtp-a-2026-10-21T05-41-35\RESULT.json); HKG_QTP_28=BLOCKED (w4-qtp-a-2026-10-21T05-41-35\RESULT.json); HKG_QTP_30=BLOCKED (w4-qtp-a-2026-10-21T05-41-35\RESULT.json); HKG_QTP_47=FAIL (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_29=BLOCKED (w4-qtp-a-2026-10-21T05-41-35\RESULT.json); HKG_QTP_34=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_35=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_38=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_39=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_55=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_33=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_36=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_43=FAIL (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_31=BLOCKED (w4-qtp-a-2026-10-21T05-41-35\RESULT.json); HKG_QTP_48=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json)

## Dọn dẹp
- Đã dọn 10 phiên. CLEANUP_FAILED: 0.
- Còn phiên mang RUN_ID này (kể cả tag ngoài 01–55 nếu sót): 0.

## BLOCKED
### HKG_QTP_43 · FEATURE
- Đối chứng chu_tri có nút [Từ chối: 0/1, Duyệt, Từ chối, Từ chối duyệt]. thanh_vien không vào panel (URL /admin/meetings) — vế nút Blocked theo Q-HKG-146, không Failed.
- Bằng chứng: evidence/HKG_QTP_43/HKG_QTP_43__doi-chung.png · evidence/HKG_QTP_43/HKG_QTP_43__thanh-vien.png

### HKG_QTP_37 · FEATURE
- Vào phòng join=1. setInputFiles=false. API không thấy TL2.docx. Nút thêm panel=true.
- Bằng chứng: evidence/HKG_QTP_37/HKG_QTP_37__panel-nut-them.png · evidence/HKG_QTP_37/HKG_QTP_37__phong.png · evidence/HKG_QTP_37/HKG_QTP_37__sau-tai.png

### HKG_QTP_45 · DATA
- API status=REJECTED. thanh_vien thấy TL1 ở Tài liệu phiên họp=false. File do admin tải, không phải thanh_vien — nếu không thấy thì không Failed.
- Bằng chứng: evidence/HKG_QTP_45/HKG_QTP_45__tu-choi.png · evidence/HKG_QTP_45/HKG_QTP_45__thanh-vien.png

## PASS
### HKG_QTP_34
- admin_A tick=true Duyệt=true. WAIT_APPROVE → APPROVED. Đếm [Tổng: 1 · Đã duyệt: 0/1 · Từ chối: 0/1 · Chờ duyệt: 1/1] → [Tổng: 1 · Đã duyệt: 1/1 · Từ chối: 0/1 · Chờ duyệt: 0/1]. Toast «Duyệt tài liệu thành công».
- Bằng chứng: evidence/HKG_QTP_34/HKG_QTP_34__truoc.png · evidence/HKG_QTP_34/HKG_QTP_34__sau.png

### HKG_QTP_35
- thu_ky Duyệt: WAIT_APPROVE → APPROVED. Toast «Duyệt tài liệu thành công».
- Bằng chứng: evidence/HKG_QTP_35/HKG_QTP_35__truoc.png · evidence/HKG_QTP_35/HKG_QTP_35__sau.png

### HKG_QTP_38
- Sau đóng panel, mở lại và F5: API APPROVED, đếm [Tổng: 1 · Đã duyệt: 1/1 · Từ chối: 0/1 · Chờ duyệt: 0/1].
- Bằng chứng: evidence/HKG_QTP_38/HKG_QTP_38__truoc.png · evidence/HKG_QTP_38/HKG_QTP_38__sau.png · evidence/HKG_QTP_38/HKG_QTP_38__mo-lai-f5.png

### HKG_QTP_39
- Bấm Duyệt hai lần. API status=APPROVED, số file=1, đếm [Tổng: 1 · Đã duyệt: 1/1 · Từ chối: 0/1 · Chờ duyệt: 0/1], toast «Duyệt tài liệu thành công», sàn=true.
- Bằng chứng: evidence/HKG_QTP_39/HKG_QTP_39__truoc.png · evidence/HKG_QTP_39/HKG_QTP_39__sau.png

### HKG_QTP_33
- Trước duyệt ho_tro thấy TL1=false. Sau duyệt thấy=true. HTTP [200]
- Bằng chứng: evidence/HKG_QTP_33/HKG_QTP_33__truoc-duyet.png · evidence/HKG_QTP_33/HKG_QTP_33__sau.png · evidence/HKG_QTP_33/HKG_QTP_33__sau-duyet.png

### HKG_QTP_36
- Đường vào: có TL1. Duyệt → APPROVED. Đếm [Tổng: 1 · Đã duyệt: 1/1 · Từ chối: 0/1 · Chờ duyệt: 0/1].
- Bằng chứng: evidence/HKG_QTP_36/HKG_QTP_36__duong-vao.png · evidence/HKG_QTP_36/HKG_QTP_36__sau.png

### HKG_QTP_46
- Đóng popup. Toast «không có». Vẫn Chờ duyệt=true.
- Bằng chứng: evidence/HKG_QTP_46/HKG_QTP_46__truoc.png · evidence/HKG_QTP_46/HKG_QTP_46__popup.png · evidence/HKG_QTP_46/HKG_QTP_46__sau-dong.png

## Bài học UI / TC đề xuất
| 1 | Panel Quản trị CÓ nút thêm tài liệu (Q-HKG-155). | QTP | chưa |
