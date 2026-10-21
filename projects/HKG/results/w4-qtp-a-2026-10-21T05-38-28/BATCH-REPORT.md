# Báo cáo kiểm thử — HKG Quản trị phiên (QTP_01–55)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle: https://hopkhonggiay.ddns.net/assets/app-B_LPo9Cl.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, quan_ly, nguoi_duyet_tl
- Thời điểm: 2026-10-21T05:38:28.801Z → 2026-10-21T05:41:26.703Z
- Run ID: 202610211238 | Môi trường: stag
- Tiến độ: 10 case · PASS 4 · FAIL 3 · BLOCKED 1 · RECORDED 2 · OBSERVED 0 · NOT-RUN 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — 29/29 · Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (10 mẫu)
- Canary: 3245 ms, dòng 10
- Phân tầng: T2 (Playwright). Lane: ui. Security: không chạy.

## Giới hạn của phép đo này
- Chỉ HKG_QTP_01 đến HKG_QTP_55, bỏ ID đã có kết quả đo mới hơn trong `projects/HKG/results`.
- Không bấm «Bắt đầu phiên». Không đổi vai trò. Không chạy case [security]/XSS/IDOR/phát lại API. Không đụng QTP_56 trở đi.
- Bỏ qua vì đã có kết quả: HKG_QTP_01=PASS (CURRENT-RESULTS.json); HKG_QTP_02=PASS (CURRENT-RESULTS.json); HKG_QTP_03=PASS (CURRENT-RESULTS.json); HKG_QTP_04=PASS (CURRENT-RESULTS.json); HKG_QTP_05=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_06=RECORDED (CURRENT-RESULTS.json); HKG_QTP_07=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_08=RECORDED (CURRENT-RESULTS.json); HKG_QTP_09=RECORDED (CURRENT-RESULTS.json); HKG_QTP_10=RECORDED (CURRENT-RESULTS.json); HKG_QTP_11=FAIL (CURRENT-RESULTS.json); HKG_QTP_27=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_32=PASS (CURRENT-RESULTS.json); HKG_QTP_37=PASS (CURRENT-RESULTS.json); HKG_QTP_40=RECORDED (CURRENT-RESULTS.json); HKG_QTP_41=RECORDED (CURRENT-RESULTS.json); HKG_QTP_42=RECORDED (CURRENT-RESULTS.json); HKG_QTP_44=PASS (CURRENT-RESULTS.json); HKG_QTP_45=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_46=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_49=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_50=PASS (CURRENT-RESULTS.json); HKG_QTP_51=FAIL (CURRENT-RESULTS.json); HKG_QTP_52=RECORDED (CURRENT-RESULTS.json); HKG_QTP_53=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_54=RECORDED (CURRENT-RESULTS.json); HKG_QTP_13=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_12=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_16=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_15=FAIL (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_18=FAIL (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_19=RECORDED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_20=FAIL (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_21=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_22=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_23=RECORDED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_24=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_25=RECORDED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_28=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_30=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_47=FAIL (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_29=FAIL (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_34=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_35=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_38=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_39=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_55=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_33=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_36=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_43=FAIL (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_14=BLOCKED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_26=RECORDED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_31=BLOCKED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_17=BLOCKED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_48=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json)

## Dọn dẹp
- Đã dọn 4 phiên. CLEANUP_FAILED: 0.
- Còn phiên mang RUN_ID này (kể cả tag ngoài 01–55 nếu sót): 0.

## FAIL
### HKG_QTP_13
- Bộ đếm [Tổng: 0 · Đã duyệt: 0/0 · Từ chối: 0/0 · Chờ duyệt: 0/0]; dòng lưới=2; dòng có nút=false; 5xx=false; trang trắng=false.
- Nhãn: Potential Failure — không tạo bug ticket (H-02)
- Bằng chứng: evidence/HKG_QTP_13/HKG_QTP_13__panel-trong.png

### HKG_QTP_15
- Tooltip/nhãn nút trên dòng: [Chỉnh sửa tên | Duyệt | Từ chối duyệt | Xem file | Thêm hành động]. Thiếu so với tên case kỳ vọng: [Tải xuống, Xóa].
- Nhãn: Potential Failure — không tạo bug ticket (H-02). Nếu nút là icon không chữ, đối chiếu ảnh.
- Bằng chứng: evidence/HKG_QTP_15/HKG_QTP_15__truoc-hover.png · evidence/HKG_QTP_15/HKG_QTP_15__hover.png

### HKG_QTP_18
- Sau Enter, 3 dòng: QA-AUTOTEST QTP_UI 202610211238 || QA-AUTOTEST QTP_UI 202610211238 CĐ1 || QA-AUTOTEST QTP_UI 202610211238 TL1.pdf admin Chờ duyệt
- Nhãn: Potential Failure — không tạo bug ticket (H-02)
- Bằng chứng: evidence/HKG_QTP_18/HKG_QTP_18__truoc.png · evidence/HKG_QTP_18/HKG_QTP_18__sau-tim.png

## BLOCKED
### HKG_QTP_14 · FEATURE
- Form chưa có chỗ gắn chủ đề vào từng nội dung (KS 08/10). Cây đọc được: [không có nút cây]. Thấy ND1/ND2 trên panel=true. Vế «tài liệu đúng nhánh Nội dung» Blocked, không Failed. Nhóm tài liệu không thấy → Blocked Q-HKG-148.
- Bằng chứng: evidence/HKG_QTP_14/HKG_QTP_14__cay.png

## RECORDED
### HKG_QTP_19
- Tìm «ND1 QA»: 0 dòng [], cây []. Chủ đề form là cấp phiên, chưa gắn vào nội dung — nếu không lọc theo ND1 thì là Spec mismatch, không kết luận bug.
- Bằng chứng: evidence/HKG_QTP_19/HKG_QTP_19__truoc.png · evidence/HKG_QTP_19/HKG_QTP_19__tim-nd1.png

### HKG_QTP_17
- Thời gian chọn+Lưu 30 file: 13280 ms; mở panel: 4966 ms (không chấm ngưỡng). Phân trang=false (không thấy phân trang). Dòng DOM=33 (lưới có thể không render hết 30). Sàn=true. TL30 sau Duyệt=APPROVED. Đã duyệt API=30/30.
- Bằng chứng: evidence/HKG_QTP_17/HKG_QTP_17__luoi.png · evidence/HKG_QTP_17/HKG_QTP_17__sau-duyet-tl30.png

## PASS
### HKG_QTP_12
- Header tiêu đề=true, Công bố=true, giờ 09:00-11:00=true, lệch 7h=false, nút Bắt đầu phiên thấy=true (không bấm). Cột Tiêu đề/Trạng thái=true. Nút Duyệt·Từ chối=true. Lọc thành phần=true. Ô tìm=true (không thấy → Spec mismatch phần ô tìm, không tính bug). Cây: (không đọc được nút cây). File API=5.
- Bằng chứng: evidence/HKG_QTP_12/HKG_QTP_12__tab-tai-lieu.png

### HKG_QTP_16
- Zoom mô phỏng bằng bề rộng khung (1800px ≈ 80%, 720px ≈ 200%): rong 1800px: tab=3, đếm [Tổng: 5 · Đã duyệt: 0/5 · Từ chối: 0/5 · Chờ duyệt: 5/5], cuộn ngang=false ; hep 720px: tab=3, đếm [không], cuộn ngang=false. Chính tả/font chép trên ảnh để người đọc, máy không chấm chính tả.
- Bằng chứng: evidence/HKG_QTP_16/HKG_QTP_16__rong.png · evidence/HKG_QTP_16/HKG_QTP_16__hep.png

### HKG_QTP_20
- Lưới trống=true; có đúng câu «Không có giá trị hợp lệ»=true; 5xx/trắng=false. Chữ thấy: «QA-AUTOTEST QTP_UI 202610211238 22/10/2026 09:00 - 11:00 Công bố Bắt đầu phiên họp Tài liệu Phiếu biểu quyết Thành phần tham dự Lọc theo thành phần chuẩn bị Tổng: 5 Đã duyệt: 0/5 T»
- Bằng chứng: evidence/HKG_QTP_20/HKG_QTP_20__truoc.png · evidence/HKG_QTP_20/HKG_QTP_20__khong-thay.png

### HKG_QTP_21
- Chữ thường ra TL1=true (3 dòng). Không dấu «Tai lieu mot»: 0 dòng [] — vế không dấu ghi nhận, không có ngưỡng chấm.
- Bằng chứng: evidence/HKG_QTP_21/HKG_QTP_21__truoc.png · evidence/HKG_QTP_21/HKG_QTP_21__chu-thuong.png · evidence/HKG_QTP_21/HKG_QTP_21__khong-dau.png

## Bài học UI / TC đề xuất
| 1 | Không thấy control mới ngoài khảo sát 08/10 trong các màn đã mở | — | chưa |
