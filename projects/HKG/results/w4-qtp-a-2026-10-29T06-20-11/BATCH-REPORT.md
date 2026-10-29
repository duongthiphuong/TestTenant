# Báo cáo kiểm thử — HKG Quản trị phiên (QTP_01–55)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: bb2fb99 · bundle: https://hopkhonggiay.ddns.net/assets/app-JXy6TVHG.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, quan_ly, nguoi_duyet_tl
- Thời điểm: 2026-10-29T06:20:11.027Z → 2026-10-29T06:22:58.438Z
- Run ID: 202610291319 | Môi trường: stag
- Tiến độ: 3 case · PASS 1 · FAIL 0 · BLOCKED 1 · RECORDED 1 · OBSERVED 0 · NOT-RUN 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — 29/29 · Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (3 mẫu)
- Canary: 3191 ms, dòng 10
- Phân tầng: T2 (Playwright). Lane: ui. Security: không chạy.

## Giới hạn của phép đo này
- Chỉ HKG_QTP_01 đến HKG_QTP_55, bỏ ID đã có kết quả đo mới hơn trong `projects/HKG/results`.
- Không bấm «Bắt đầu phiên». Không đổi vai trò. Không chạy case [security]/XSS/IDOR/phát lại API. Không đụng QTP_56 trở đi.
- Bỏ qua vì đã có kết quả: HKG_QTP_01=PASS (CURRENT-RESULTS.json); HKG_QTP_02=PASS (CURRENT-RESULTS.json); HKG_QTP_03=PASS (CURRENT-RESULTS.json); HKG_QTP_04=PASS (CURRENT-RESULTS.json); HKG_QTP_05=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_06=PASS (CURRENT-RESULTS.json); HKG_QTP_07=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_08=PASS (CURRENT-RESULTS.json); HKG_QTP_09=PASS (CURRENT-RESULTS.json); HKG_QTP_10=FAIL (CURRENT-RESULTS.json); HKG_QTP_11=FAIL (CURRENT-RESULTS.json); HKG_QTP_12=PASS (CURRENT-RESULTS.json); HKG_QTP_13=FAIL (CURRENT-RESULTS.json); HKG_QTP_14=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_15=FAIL (CURRENT-RESULTS.json); HKG_QTP_16=PASS (CURRENT-RESULTS.json); HKG_QTP_17=PASS (CURRENT-RESULTS.json); HKG_QTP_18=FAIL (CURRENT-RESULTS.json); HKG_QTP_19=RECORDED (CURRENT-RESULTS.json); HKG_QTP_20=PASS (CURRENT-RESULTS.json); HKG_QTP_21=PASS (CURRENT-RESULTS.json); HKG_QTP_26=PASS (CURRENT-RESULTS.json); HKG_QTP_27=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_32=PASS (CURRENT-RESULTS.json); HKG_QTP_33=PASS (CURRENT-RESULTS.json); HKG_QTP_34=PASS (CURRENT-RESULTS.json); HKG_QTP_35=PASS (CURRENT-RESULTS.json); HKG_QTP_36=PASS (CURRENT-RESULTS.json); HKG_QTP_37=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_38=PASS (CURRENT-RESULTS.json); HKG_QTP_39=PASS (CURRENT-RESULTS.json); HKG_QTP_40=PASS (CURRENT-RESULTS.json); HKG_QTP_41=PASS (CURRENT-RESULTS.json); HKG_QTP_42=PASS (CURRENT-RESULTS.json); HKG_QTP_43=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_44=PASS (CURRENT-RESULTS.json); HKG_QTP_45=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_46=PASS (CURRENT-RESULTS.json); HKG_QTP_48=PASS (CURRENT-RESULTS.json); HKG_QTP_49=PASS (CURRENT-RESULTS.json); HKG_QTP_50=PASS (CURRENT-RESULTS.json); HKG_QTP_51=FAIL (CURRENT-RESULTS.json); HKG_QTP_52=PASS (CURRENT-RESULTS.json); HKG_QTP_54=PASS (CURRENT-RESULTS.json); HKG_QTP_55=PASS (CURRENT-RESULTS.json); HKG_QTP_53=BLOCKED (principle-scan-20261026\ALL.json); HKG_QTP_22=BLOCKED (w4-qtp-a-2026-10-29T05-34-59\RESULT.json); HKG_QTP_23=BLOCKED (w4-qtp-a-2026-10-29T05-01-24\RESULT.json); HKG_QTP_24=BLOCKED (w4-qtp-a-2026-10-29T05-01-24\RESULT.json); HKG_QTP_25=BLOCKED (w4-qtp-a-2026-10-29T05-01-24\RESULT.json); HKG_QTP_28=BLOCKED (w4-qtp-a-2026-10-29T05-01-24\RESULT.json); HKG_QTP_30=BLOCKED (w4-qtp-a-2026-10-29T05-01-24\RESULT.json); HKG_QTP_47=BLOCKED (w4-qtp-a-2026-10-29T05-01-24\RESULT.json); HKG_QTP_29=BLOCKED (w4-qtp-a-2026-10-21T05-41-35\RESULT.json); HKG_QTP_31=BLOCKED (w4-qtp-a-2026-10-29T05-34-59\RESULT.json)

## Dọn dẹp
- Đã dọn 2 phiên. CLEANUP_FAILED: 0.
- Còn phiên mang RUN_ID này (kể cả tag ngoài 01–55 nếu sót): 0.

## BLOCKED
### HKG_QTP_31 · DATA
- Ô tìm có, nhưng chưa dựng được đúng bộ ba: tài liệu Chờ duyệt do thanh_vien tải + từ khóa TL + lọc đúng người. File form đang mang tác giả admin.

## RECORDED
### HKG_QTP_23
- Dán 500 ký tự (không phải ngưỡng spec). Ô giữ 256 ký tự. Sau Enter sàn ok=true, dòng=0.
- Bằng chứng: evidence/HKG_QTP_23/HKG_QTP_23__truoc.png · evidence/HKG_QTP_23/HKG_QTP_23__500.png

## PASS
### HKG_QTP_22
- «%»: dòng=0, sàn=true, % thành đại diện=false, T_1 khớp TL1=false ; «T_1»: dòng=0, sàn=true, % thành đại diện=false, T_1 khớp TL1=false ; «</table>»: dòng=0, sàn=true, % thành đại diện=false, T_1 khớp TL1=false. Đây là tìm ký tự đặc biệt, không phải case XSS.
- Bằng chứng: evidence/HKG_QTP_22/HKG_QTP_22__truoc.png · evidence/HKG_QTP_22/HKG_QTP_22__kw-.png · evidence/HKG_QTP_22/HKG_QTP_22__kw-T_1.png · evidence/HKG_QTP_22/HKG_QTP_22__kw-table.png

## Bài học UI / TC đề xuất
| 1 | Seed đủ file thất bại — dùng phiên trần; case tìm file có thể FAIL/FEATURE. «TOOL: seed QTP_UI quá 120s (form Lưu/nhóm D-78)» | QTP | chưa |
