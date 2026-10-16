# Báo cáo kiểm thử — HKG Quản trị phiên (QTP_01–55)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: f3dd38e · bundle: https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, quan_ly, nguoi_duyet_tl
- Thời điểm: 2026-10-16T06:52:07.148Z → 2026-10-16T06:59:37.887Z
- Run ID: 202610161352 | Môi trường: stag
- Tiến độ: 10 case · PASS 1 · FAIL 1 · BLOCKED 3 · RECORDED 5 · OBSERVED 0 · NOT-RUN 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — 29/29 · Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (10 mẫu)
- Canary: 3235 ms, dòng 10
- Phân tầng: T2 (Playwright). Lane: ui. Security: không chạy.

## Giới hạn của phép đo này
- Chỉ HKG_QTP_01 đến HKG_QTP_55, bỏ ID đã có kết quả đo mới hơn trong `projects/HKG/results`.
- Không bấm «Bắt đầu phiên». Không đổi vai trò. Không chạy case [security]/XSS/IDOR/phát lại API. Không đụng QTP_56 trở đi.
- Bỏ qua vì đã có kết quả: HKG_QTP_03=PASS (w4-p0-2026-10-12T10-01-21\RESULT.json); HKG_QTP_32=PASS (w4-p0b-2026-10-12T11-10-45\RESULT.json); HKG_QTP_44=PASS (w4-p0b-2026-10-12T11-10-45\RESULT.json); HKG_QTP_05=BLOCKED (w4-qtp-a-2026-10-14T08-37-11\RESULT.json); HKG_QTP_27=BLOCKED (w4-qtp-a-2026-10-14T08-37-11\RESULT.json); HKG_QTP_53=BLOCKED (w4-qtp-a-2026-10-14T08-37-11\RESULT.json); HKG_QTP_01=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_02=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_13=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_04=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_09=RECORDED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_10=RECORDED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_12=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_16=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_15=FAIL (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_18=FAIL (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_19=RECORDED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_20=FAIL (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_21=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_22=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_23=RECORDED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_24=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_25=RECORDED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_28=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_30=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_47=FAIL (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_11=FAIL (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_29=FAIL (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_34=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_35=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_38=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_39=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_55=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_33=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_36=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_06=RECORDED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_43=FAIL (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_07=RECORDED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_08=RECORDED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_14=BLOCKED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_26=RECORDED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_31=BLOCKED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_17=BLOCKED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_48=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json)

## Dọn dẹp
- Đã dọn 10 phiên. CLEANUP_FAILED: 0.
- Còn phiên mang RUN_ID này (kể cả tag ngoài 01–55 nếu sót): 0.

## FAIL
### HKG_QTP_51
- Lý do API «  QA-AUTOTEST QTP_51 202610161352 thiếu chữ ký  ». Đã cắt hai đầu=false.
- Bằng chứng: evidence/HKG_QTP_51/HKG_QTP_51__truoc.png · evidence/HKG_QTP_51/HKG_QTP_51__popup.png · evidence/HKG_QTP_51/HKG_QTP_51__sau.png

## BLOCKED
### HKG_QTP_49 · TOOL
- không thêm được chủ đề
- Bằng chứng: evidence/HKG_QTP_49/HKG_QTP_49__loi.png

### HKG_QTP_46 · DATA
- DATA: tài liệu không còn sau Lưu (toast «Cập nhật phiên họp thành công»)
- Bằng chứng: evidence/HKG_QTP_46/HKG_QTP_46__loi.png

### HKG_QTP_45 · DATA
- API status=REJECTED. thanh_vien thấy TL1 ở Tài liệu phiên họp=false. File do admin tải, không phải thanh_vien — nếu không thấy thì không Failed.
- Bằng chứng: evidence/HKG_QTP_45/HKG_QTP_45__tu-choi.png · evidence/HKG_QTP_45/HKG_QTP_45__thanh-vien.png

## RECORDED
### HKG_QTP_52
- 5000 ký tự không phải ngưỡng. Toast «Từ chối tài liệu thành công». status=REJECTED. Độ dài lý do lưu=5000.
- Bằng chứng: evidence/HKG_QTP_52/HKG_QTP_52__truoc.png · evidence/HKG_QTP_52/HKG_QTP_52__popup.png · evidence/HKG_QTP_52/HKG_QTP_52__sau.png

### HKG_QTP_54
- Q-HKG-68: sau Esc textarea còn=false; sau bấm góc màn textarea còn=true. Status=WAIT_APPROVE (kỳ vọng giữ Chờ duyệt).
- Bằng chứng: evidence/HKG_QTP_54/HKG_QTP_54__truoc.png · evidence/HKG_QTP_54/HKG_QTP_54__sau-esc.png · evidence/HKG_QTP_54/HKG_QTP_54__bam-ngoai.png

### HKG_QTP_40
- Sau Từ chối, còn nút Duyệt=true. bấm Duyệt trên bản bị từ chối → APPROVED, note còn «».
- Bằng chứng: evidence/HKG_QTP_40/HKG_QTP_40__truoc.png · evidence/HKG_QTP_40/HKG_QTP_40__sau-tu-choi.png · evidence/HKG_QTP_40/HKG_QTP_40__sau-duyet-lai.png

### HKG_QTP_41
- Sau khi Đã duyệt (APPROVED), nút còn [Từ chối: 0/1, Duyệt, Từ chối, Từ chối duyệt].
- Bằng chứng: evidence/HKG_QTP_41/HKG_QTP_41__truoc.png · evidence/HKG_QTP_41/HKG_QTP_41__sau.png

### HKG_QTP_42
- Q-HKG-134 chưa chấm chữ thông báo. chu_tri số thông báo trước=20, sau khi có file chờ, 5 dòng đầu: [[Đã Hủy] Phiên họp "QA-AUTOTEST PLP_06 202610161357" diễn ra từ 09:00 17/10/2026 (GMT+7) đến 11:00 17/10/2026 (GMT+7) tại PH-04 Phòng làm việc Thường trực HĐND xã Mường Nhé (12 chỗ) đã bị hủy bởi "admin" | [Mời] Bạn được admin mời làm chủ trì cho phiên họp "QA-AUTOTEST QTP_42 202610161352" diễn ra từ 09:00 17/10/2026 (GMT+7) đến 11:00 17/10/2026 (GMT+7) tại PH-04 Phòng làm việc Thường trực HĐND xã Mường Nhé (12 chỗ) | [Mời] Bạn được admin mời làm chủ trì cho phiên họp "QA-AUTOTEST PLP_06 202610161357" diễn ra từ 09:00 17/10/2026 (GMT+7) đến 11:00 17/10/2026 (GMT+7) tại PH-04 Phòng làm việc Thường trực HĐND xã Mường Nhé (12 chỗ) | Phiếu biểu quyết QA-AUTOTEST PLP_06 202610161357 DL đã hoạt động. Bạn đã được gán vào thành phần người điều hành của phiếu | [Đã Hủy] Phiên họp "QA-AUTOTEST PLP_CANARY 202610161357" diễn ra từ 08:00 17/10/2026 (GMT+7) đến 08:30 17/10/2026 (GMT+7) tại PH-04 Phòng làm việc Thường trực HĐND xã Mường Nhé (12 chỗ) đã bị hủy bởi "admin"]. Duyệt xong status=APPROVED. thanh_vien 3 thông báo đầu: [[Yêu cầu] admin chỉ định bạn chuẩn bị tài liệu cho phiên họp "QA-AUTOTEST QTP_42 202610161352" diễn ra từ 09:00 17/10/2026 (GMT+7) đến 11:00 17/10/2026 (GMT+7) tại PH-04 Phòng làm việc Thường trực HĐND xã Mường Nhé (12 chỗ) | [Đã Hủy] Phiên họp "QA-AUTOTEST PLP_06 202610161357" diễn ra từ 09:00 17/10/2026 (GMT+7) đến 11:00 17/10/2026 (GMT+7) tại PH-04 Phòng làm việc Thường trực HĐND xã Mường Nhé (12 chỗ) đã bị hủy bởi "admin" | [Mời] Bạn được admin mời tham gia phiên họp "QA-AUTOTEST QTP_42 202610161352" diễn ra từ 09:00 17/10/2026 (GMT+7) đến 11:00 17/10/2026 (GMT+7) tại PH-04 Phòng làm việc Thường trực HĐND xã Mường Nhé (12 chỗ)].
- Bằng chứng: evidence/HKG_QTP_42/HKG_QTP_42__truoc.png · evidence/HKG_QTP_42/HKG_QTP_42__sau.png

## PASS
### HKG_QTP_50
- Toast «Từ chối tài liệu thành công». status=REJECTED, lý do API «Khánh QC 1234323232 $%$#^&$%».
- Bằng chứng: evidence/HKG_QTP_50/HKG_QTP_50__truoc.png · evidence/HKG_QTP_50/HKG_QTP_50__popup.png · evidence/HKG_QTP_50/HKG_QTP_50__sau.png

## Bài học UI / TC đề xuất
| 1 | Không thấy control mới ngoài khảo sát 08/10 trong các màn đã mở | — | chưa |
