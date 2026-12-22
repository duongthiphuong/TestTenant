# Báo cáo kiểm thử — HKG Quản trị phiên (QTP_01–55)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: 056e1291 · bundle: https://imeeting.ddns.net/assets/app-CZGmFnbk.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, quan_ly, nguoi_duyet_tl
- Thời điểm: 2026-12-21T05:31:28.531Z → 2026-12-21T05:33:05.869Z
- Run ID: 202612211231 | Môi trường: stag
- Tiến độ: 2 case · PASS 0 · FAIL 0 · BLOCKED 1 · RECORDED 1 · OBSERVED 0 · NOT-RUN 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — 29/29 · Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (2 mẫu)
- Canary: 3099 ms, dòng 10
- Phân tầng: T2 (Playwright). Lane: ui. Security: không chạy.

## Giới hạn của phép đo này
- Chỉ HKG_QTP_01 đến HKG_QTP_55, bỏ ID đã có kết quả đo mới hơn trong `projects/HKG/results`.
- Không bấm «Bắt đầu phiên». Không đổi vai trò. Không chạy case [security]/XSS/IDOR/phát lại API. Không đụng QTP_56 trở đi.
- Bỏ qua vì đã có kết quả: HKG_QTP_01=PASS (CURRENT-RESULTS.json); HKG_QTP_02=PASS (CURRENT-RESULTS.json); HKG_QTP_03=PASS (CURRENT-RESULTS.json); HKG_QTP_04=PASS (CURRENT-RESULTS.json); HKG_QTP_05=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_06=PASS (CURRENT-RESULTS.json); HKG_QTP_07=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_08=PASS (CURRENT-RESULTS.json); HKG_QTP_09=RECORDED (CURRENT-RESULTS.json); HKG_QTP_10=RECORDED (w4-qtp-a-2026-12-18T10-21-28\RESULT.json); HKG_QTP_11=FAIL (CURRENT-RESULTS.json); HKG_QTP_12=BLOCKED (w4-qtp-a-2026-12-18T10-21-28\RESULT.json); HKG_QTP_13=FAIL (CURRENT-RESULTS.json); HKG_QTP_14=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_15=FAIL (CURRENT-RESULTS.json); HKG_QTP_16=PASS (CURRENT-RESULTS.json); HKG_QTP_17=PASS (CURRENT-RESULTS.json); HKG_QTP_18=FAIL (CURRENT-RESULTS.json); HKG_QTP_19=PASS (CURRENT-RESULTS.json); HKG_QTP_20=PASS (CURRENT-RESULTS.json); HKG_QTP_21=PASS (CURRENT-RESULTS.json); HKG_QTP_22=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_23=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_24=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_25=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_26=PASS (CURRENT-RESULTS.json); HKG_QTP_27=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_28=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_29=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_30=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_31=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_32=PASS (CURRENT-RESULTS.json); HKG_QTP_33=PASS (CURRENT-RESULTS.json); HKG_QTP_34=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_35=PASS (CURRENT-RESULTS.json); HKG_QTP_36=PASS (CURRENT-RESULTS.json); HKG_QTP_37=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_38=PASS (CURRENT-RESULTS.json); HKG_QTP_39=PASS (CURRENT-RESULTS.json); HKG_QTP_40=PASS (CURRENT-RESULTS.json); HKG_QTP_41=PASS (CURRENT-RESULTS.json); HKG_QTP_42=PASS (CURRENT-RESULTS.json); HKG_QTP_43=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_44=PASS (CURRENT-RESULTS.json); HKG_QTP_45=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_46=PASS (CURRENT-RESULTS.json); HKG_QTP_47=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_48=PASS (CURRENT-RESULTS.json); HKG_QTP_49=PASS (CURRENT-RESULTS.json); HKG_QTP_50=PASS (CURRENT-RESULTS.json); HKG_QTP_51=FAIL (CURRENT-RESULTS.json); HKG_QTP_52=PASS (CURRENT-RESULTS.json); HKG_QTP_54=PASS (CURRENT-RESULTS.json); HKG_QTP_55=PASS (CURRENT-RESULTS.json)

## Dọn dẹp
- Đã dọn 2 phiên. CLEANUP_FAILED: 0.
- Còn phiên mang RUN_ID này (kể cả tag ngoài 01–55 nếu sót): 0.

## BLOCKED
### HKG_QTP_12 · DATA
- DATA: không chọn được người chuẩn bị «QA-AUTOTEST Thành viên» — lựa chọn: 
- Bằng chứng: evidence/HKG_QTP_12/HKG_QTP_12__loi.png

## RECORDED
### HKG_QTP_10
- Vế Đã hủy: HTTP hủy 403, Status sau=ANNOUNCED (6 là Đã hủy theo mã wave 2), DATA: tài liệu không còn sau Lưu (toast «QA QA-AUTOTEST Chủ trì đang bận trong khoảng thời gian diễn ra cuộc họp Chi tiết | Cập nhật phiên họp thành công»). Panel: tab [Tài liệu|Phiếu biểu quyết|Thành phần tham dự], nút [Bắt đầu phiên họp, Từ chối: 0/1, Duyệt, Từ chối, Từ chối duyệt], bộ đếm [Tổng: 1 · Đã duyệt: 1/1 · Từ chối: 0/1 · Chờ duyệt: 0/1]. Vế Hoàn thành không dựng: không bấm «Bắt đầu phiên» nên không có phiên Hoàn thành. Q-HKG-147 chưa chấm thao tác trên phiên đã hủy.
- Bằng chứng: evidence/HKG_QTP_10/HKG_QTP_10__da-huy.png

## Câu hỏi
### Qn-1 — HKG_QTP_10
- Q-HKG-147: phiên Đã hủy / Hoàn thành còn Duyệt tài liệu và đổi trạng thái thành phần không? Vế Hoàn thành cần được phép bấm Bắt đầu phiên.
- Cần: BA

## Bài học UI / TC đề xuất
| 1 | Không thấy control mới ngoài khảo sát 08/10 trong các màn đã mở | — | chưa |
