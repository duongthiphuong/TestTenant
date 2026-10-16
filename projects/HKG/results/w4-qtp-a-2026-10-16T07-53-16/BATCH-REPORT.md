# Báo cáo kiểm thử — HKG Quản trị phiên (QTP_01–55)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c60b21a · bundle: https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, quan_ly, nguoi_duyet_tl
- Thời điểm: 2026-10-16T07:53:16.309Z → 2026-10-16T07:54:33.234Z
- Run ID: 202610161453 | Môi trường: stag
- Tiến độ: 1 case · PASS 0 · FAIL 1 · BLOCKED 0 · RECORDED 0 · OBSERVED 0 · NOT-RUN 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — 29/29 · Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (1 mẫu)
- Canary: 3180 ms, dòng 10
- Phân tầng: T2 (Playwright). Lane: ui. Security: không chạy.

## Giới hạn của phép đo này
- Chỉ HKG_QTP_01 đến HKG_QTP_55, bỏ ID đã có kết quả đo mới hơn trong `projects/HKG/results`.
- Không bấm «Bắt đầu phiên». Không đổi vai trò. Không chạy case [security]/XSS/IDOR/phát lại API. Không đụng QTP_56 trở đi.
- Bỏ qua vì đã có kết quả: HKG_QTP_03=PASS (w4-p0-2026-10-12T10-01-21\RESULT.json); HKG_QTP_32=PASS (w4-p0b-2026-10-12T11-10-45\RESULT.json); HKG_QTP_44=PASS (w4-p0b-2026-10-12T11-10-45\RESULT.json); HKG_QTP_05=BLOCKED (w4-qtp-a-2026-10-14T08-37-11\RESULT.json); HKG_QTP_27=BLOCKED (w4-qtp-a-2026-10-14T08-37-11\RESULT.json); HKG_QTP_53=BLOCKED (w4-qtp-a-2026-10-14T08-37-11\RESULT.json); HKG_QTP_01=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_02=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_13=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_04=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_09=RECORDED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_10=RECORDED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_12=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_16=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_15=FAIL (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_18=FAIL (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_19=RECORDED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_20=FAIL (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_21=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_22=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_23=RECORDED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_24=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_25=RECORDED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_28=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_30=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_47=FAIL (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_11=FAIL (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_29=FAIL (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_34=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_35=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_38=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_39=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_55=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_33=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_36=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_06=RECORDED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_43=FAIL (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_07=RECORDED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_08=RECORDED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_14=BLOCKED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_26=RECORDED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_31=BLOCKED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_17=BLOCKED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_48=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_49=BLOCKED (w4-qtp-a-2026-10-16T06-52-07\RESULT.json); HKG_QTP_46=BLOCKED (w4-qtp-a-2026-10-16T06-52-07\RESULT.json); HKG_QTP_50=PASS (w4-qtp-a-2026-10-16T06-52-07\RESULT.json); HKG_QTP_51=FAIL (w4-qtp-a-2026-10-16T06-52-07\RESULT.json); HKG_QTP_52=RECORDED (w4-qtp-a-2026-10-16T06-52-07\RESULT.json); HKG_QTP_54=RECORDED (w4-qtp-a-2026-10-16T06-52-07\RESULT.json); HKG_QTP_40=RECORDED (w4-qtp-a-2026-10-16T06-52-07\RESULT.json); HKG_QTP_41=RECORDED (w4-qtp-a-2026-10-16T06-52-07\RESULT.json); HKG_QTP_45=BLOCKED (w4-qtp-a-2026-10-16T06-52-07\RESULT.json); HKG_QTP_42=RECORDED (w4-qtp-a-2026-10-16T06-52-07\RESULT.json)

## Dọn dẹp
- Đã dọn 1 phiên. CLEANUP_FAILED: 0.
- Còn phiên mang RUN_ID này (kể cả tag ngoài 01–55 nếu sót): 0.

## FAIL
### HKG_QTP_51
- Lý do API «  QA-AUTOTEST QTP_51 202610161453 thiếu chữ ký  ». Đã cắt hai đầu=false.
- Bằng chứng: evidence/HKG_QTP_51/HKG_QTP_51__truoc.png · evidence/HKG_QTP_51/HKG_QTP_51__popup.png · evidence/HKG_QTP_51/HKG_QTP_51__sau.png

## Bài học UI / TC đề xuất
| 1 | Không thấy control mới ngoài khảo sát 08/10 trong các màn đã mở | — | chưa |
