# Báo cáo kiểm thử — HKG Quản trị phiên (QTP_01–55)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 5ad13c9 · bundle: https://hopkhonggiay.ddns.net/assets/app-JXy6TVHG.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, quan_ly, nguoi_duyet_tl
- Thời điểm: 2026-10-23T10:58:01.715Z → 2026-10-23T10:58:14.543Z
- Run ID: 202610231758 | Môi trường: stag
- Tiến độ: 9 case · PASS 0 · FAIL 0 · BLOCKED 9 · RECORDED 0 · OBSERVED 0 · NOT-RUN 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — 29/29 · Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (9 mẫu)
- Canary: 3370 ms, dòng 10
- Phân tầng: T2 (Playwright). Lane: ui. Security: không chạy.

## Giới hạn của phép đo này
- Chỉ HKG_QTP_01 đến HKG_QTP_55, bỏ ID đã có kết quả đo mới hơn trong `projects/HKG/results`.
- Không bấm «Bắt đầu phiên». Không đổi vai trò. Không chạy case [security]/XSS/IDOR/phát lại API. Không đụng QTP_56 trở đi.
- Bỏ qua vì đã có kết quả: HKG_QTP_01=PASS (CURRENT-RESULTS.json); HKG_QTP_02=PASS (CURRENT-RESULTS.json); HKG_QTP_03=PASS (CURRENT-RESULTS.json); HKG_QTP_04=PASS (CURRENT-RESULTS.json); HKG_QTP_05=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_06=RECORDED (CURRENT-RESULTS.json); HKG_QTP_07=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_08=RECORDED (CURRENT-RESULTS.json); HKG_QTP_09=RECORDED (CURRENT-RESULTS.json); HKG_QTP_10=RECORDED (CURRENT-RESULTS.json); HKG_QTP_11=FAIL (CURRENT-RESULTS.json); HKG_QTP_12=PASS (CURRENT-RESULTS.json); HKG_QTP_13=FAIL (CURRENT-RESULTS.json); HKG_QTP_14=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_15=FAIL (CURRENT-RESULTS.json); HKG_QTP_16=PASS (CURRENT-RESULTS.json); HKG_QTP_17=RECORDED (CURRENT-RESULTS.json); HKG_QTP_18=FAIL (CURRENT-RESULTS.json); HKG_QTP_19=RECORDED (CURRENT-RESULTS.json); HKG_QTP_20=PASS (CURRENT-RESULTS.json); HKG_QTP_21=PASS (CURRENT-RESULTS.json); HKG_QTP_26=RECORDED (CURRENT-RESULTS.json); HKG_QTP_27=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_32=PASS (CURRENT-RESULTS.json); HKG_QTP_33=PASS (CURRENT-RESULTS.json); HKG_QTP_34=PASS (CURRENT-RESULTS.json); HKG_QTP_35=PASS (CURRENT-RESULTS.json); HKG_QTP_36=PASS (CURRENT-RESULTS.json); HKG_QTP_37=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_38=PASS (CURRENT-RESULTS.json); HKG_QTP_39=PASS (CURRENT-RESULTS.json); HKG_QTP_40=RECORDED (CURRENT-RESULTS.json); HKG_QTP_41=RECORDED (CURRENT-RESULTS.json); HKG_QTP_42=RECORDED (CURRENT-RESULTS.json); HKG_QTP_43=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_44=PASS (CURRENT-RESULTS.json); HKG_QTP_45=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_46=PASS (CURRENT-RESULTS.json); HKG_QTP_48=PASS (CURRENT-RESULTS.json); HKG_QTP_49=PASS (CURRENT-RESULTS.json); HKG_QTP_50=PASS (CURRENT-RESULTS.json); HKG_QTP_51=FAIL (CURRENT-RESULTS.json); HKG_QTP_52=RECORDED (CURRENT-RESULTS.json); HKG_QTP_53=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_54=RECORDED (CURRENT-RESULTS.json); HKG_QTP_55=PASS (CURRENT-RESULTS.json)

## Dọn dẹp
- Đã dọn 0 phiên. CLEANUP_FAILED: 0.
- Còn phiên mang RUN_ID này (kể cả tag ngoài 01–55 nếu sót): 0.

## BLOCKED
### HKG_QTP_22 · DATA
- Không dựng được phiên tài liệu dùng chung (HKG_QTP_12). Không chấm case soi lưới.

### HKG_QTP_23 · DATA
- Không dựng được phiên tài liệu dùng chung (HKG_QTP_12). Không chấm case soi lưới.

### HKG_QTP_24 · DATA
- Không dựng được phiên tài liệu dùng chung (HKG_QTP_12). Không chấm case soi lưới.

### HKG_QTP_25 · DATA
- Không dựng được phiên tài liệu dùng chung (HKG_QTP_12). Không chấm case soi lưới.

### HKG_QTP_28 · DATA
- Không dựng được phiên tài liệu dùng chung (HKG_QTP_12). Không chấm case soi lưới.

### HKG_QTP_30 · DATA
- Không dựng được phiên tài liệu dùng chung (HKG_QTP_12). Không chấm case soi lưới.

### HKG_QTP_47 · DATA
- Không dựng được phiên tài liệu dùng chung (HKG_QTP_12). Không chấm case soi lưới.

### HKG_QTP_31 · FEATURE
- Không có ô tìm — không kết hợp được từ khóa với bộ đếm và người chuẩn bị. Spec mismatch, không Failed.

### HKG_QTP_29 · TOOL
- Runner không có nhánh cho case này trong lượt — không để trống và không ghi PASS.

## Bài học UI / TC đề xuất
| 1 | Không thấy control mới ngoài khảo sát 08/10 trong các màn đã mở | — | chưa |
