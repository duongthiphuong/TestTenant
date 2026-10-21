# Báo cáo kiểm thử — HKG Quản trị phiên (QTP_01–55)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle: https://hopkhonggiay.ddns.net/assets/app-B_LPo9Cl.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, quan_ly, nguoi_duyet_tl
- Thời điểm: 2026-10-21T05:31:52.325Z → 2026-10-21T05:38:20.270Z
- Run ID: 202610211231 | Môi trường: stag
- Tiến độ: 10 case · PASS 3 · FAIL 1 · BLOCKED 2 · RECORDED 4 · OBSERVED 0 · NOT-RUN 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — 29/29 · Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (10 mẫu)
- Canary: 3255 ms, dòng 10
- Phân tầng: T2 (Playwright). Lane: ui. Security: không chạy.

## Giới hạn của phép đo này
- Chỉ HKG_QTP_01 đến HKG_QTP_55, bỏ ID đã có kết quả đo mới hơn trong `projects/HKG/results`.
- Không bấm «Bắt đầu phiên». Không đổi vai trò. Không chạy case [security]/XSS/IDOR/phát lại API. Không đụng QTP_56 trở đi.
- Bỏ qua vì đã có kết quả: HKG_QTP_03=PASS (CURRENT-RESULTS.json); HKG_QTP_05=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_27=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_32=PASS (CURRENT-RESULTS.json); HKG_QTP_37=PASS (CURRENT-RESULTS.json); HKG_QTP_40=RECORDED (CURRENT-RESULTS.json); HKG_QTP_41=RECORDED (CURRENT-RESULTS.json); HKG_QTP_42=RECORDED (CURRENT-RESULTS.json); HKG_QTP_44=PASS (CURRENT-RESULTS.json); HKG_QTP_45=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_46=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_49=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_50=PASS (CURRENT-RESULTS.json); HKG_QTP_51=FAIL (CURRENT-RESULTS.json); HKG_QTP_52=RECORDED (CURRENT-RESULTS.json); HKG_QTP_53=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_54=RECORDED (CURRENT-RESULTS.json); HKG_QTP_01=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_02=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_13=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_04=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_09=RECORDED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_10=RECORDED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_12=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_16=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_15=FAIL (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_18=FAIL (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_19=RECORDED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_20=FAIL (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_21=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_22=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_23=RECORDED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_24=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_25=RECORDED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_28=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_30=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_47=FAIL (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_11=FAIL (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_29=FAIL (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_34=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_35=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_38=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_39=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_55=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_33=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_36=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_06=RECORDED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_43=FAIL (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_07=RECORDED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_08=RECORDED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_14=BLOCKED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_26=RECORDED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_31=BLOCKED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_17=BLOCKED (w4-qtp-a-2026-10-15T12-29-47\RESULT.json); HKG_QTP_48=PASS (w4-qtp-a-2026-10-15T12-29-47\RESULT.json)

## Dọn dẹp
- Đã dọn 10 phiên. CLEANUP_FAILED: 0.
- Còn phiên mang RUN_ID này (kể cả tag ngoài 01–55 nếu sót): 0.

## FAIL
### HKG_QTP_11
- UI [Tổng: 3 · Đã duyệt: 1/3 · Từ chối: 1/3 · Chờ duyệt: 1/3], dòng=6. API: APPROVED,REJECTED,WAIT_APPROVE.
- Bằng chứng: evidence/HKG_QTP_11/HKG_QTP_11__ba-trang-thai.png

## BLOCKED
### HKG_QTP_05 · ACCOUNT
- Không có tài khoản Khách mời trong account.md. Không tự tạo tài khoản và không bịa khách (K-01).

### HKG_QTP_07 · FEATURE
- Q-HKG-146: thanh_vien không thấy TL1 ở màn chờ (menu [Tài liệu phiên họp | Tài liệu cá nhân]) cũng không thấy ở URL panel. Vế «thấy mọi tài liệu» Blocked, không Failed. TL2 do chính thanh_vien tải chưa dựng được (đường Gửi Duyệt chưa thành Chờ duyệt ở các lượt trước).
- Bằng chứng: evidence/HKG_QTP_07/HKG_QTP_07__man-cho.png · evidence/HKG_QTP_07/HKG_QTP_07__panel.png

## RECORDED
### HKG_QTP_09
- Q-HKG-147 chưa chấm Pass/Fail phần panel Bản nháp / Chờ duyệt. Quan sát: nhap: Status API=WAITING, nút dòng [Quản trị, Sao chép, Sửa, Xóa], tab [Tài liệu|Phiếu biểu quyết|Thành phần tham dự], nút [Từ chối: 0/0, Duyệt, Từ chối], 5xx=false, trắng=false || cho: Status API=WAITING_APPROVAL, nút dòng [Quản trị, Sao chép, Sửa, Xóa], tab [Tài liệu|Phiếu biểu quyết|Thành phần tham dự], nút [Từ chối: 0/0, Duyệt, Từ chối], 5xx=false, trắng=false. Không bấm Bắt đầu phiên, không đổi trạng thái.
- Bằng chứng: evidence/HKG_QTP_09/HKG_QTP_09__nhap-danh-sach.png · evidence/HKG_QTP_09/HKG_QTP_09__nhap-panel.png · evidence/HKG_QTP_09/HKG_QTP_09__cho-danh-sach.png · evidence/HKG_QTP_09/HKG_QTP_09__cho-panel.png

### HKG_QTP_10
- Vế Đã hủy: HTTP hủy 200, Status sau=CANCELLED (6 là Đã hủy theo mã wave 2), file=1. Panel: tab [Tài liệu|Phiếu biểu quyết|Thành phần tham dự], nút [Từ chối: 0/1, Duyệt, Từ chối, Từ chối duyệt], bộ đếm [Tổng: 1 · Đã duyệt: 0/1 · Từ chối: 0/1 · Chờ duyệt: 1/1]. Vế Hoàn thành không dựng: không bấm «Bắt đầu phiên» nên không có phiên Hoàn thành. Q-HKG-147 chưa chấm thao tác trên phiên đã hủy.
- Bằng chứng: evidence/HKG_QTP_10/HKG_QTP_10__da-huy.png

### HKG_QTP_06
- Q-HKG-146 chưa chấm đường vào. URL /admin/meetings. Thấy TL1=true. Nút duyệt [Từ chối: 0/1, Duyệt, Từ chối, Từ chối duyệt]. Tab [Tài liệu|Phiếu biểu quyết|Thành phần tham dự]. Sàn ok=true. Observed: người duyệt chung thấy nút duyệt.
- Bằng chứng: evidence/HKG_QTP_06/HKG_QTP_06__panel.png

### HKG_QTP_08
- quan_ly thấy TL1. Chưa thêm được TL2 bằng tay quan_ly (đường thêm của người chuẩn bị chưa chốt). Nút [Đóng, Bắt đầu phiên họp, Tổng: 1, Đã duyệt: 0/1, Từ chối: 0/1, Chờ duyệt: 1/1, Duyệt, Từ chối].
- Bằng chứng: evidence/HKG_QTP_08/HKG_QTP_08__chon-don-vi.png · evidence/HKG_QTP_08/HKG_QTP_08__quan-ly.png

## PASS
### HKG_QTP_01
- chu_tri: dòng danh sách=1, nút [Quản trị, Sao chép, Sửa, Xóa], bấm Quản trị=true. URL có administrationMeetingId=true. Tab [Tài liệu* | Phiếu biểu quyết | Thành phần tham dự]. Thiếu tab []. Tiêu đề thấy=true, badge Công bố=true, ngày=true, giờ 09:00-11:00=true, lệch 7h=false. Nút Bắt đầu phiên thấy=true (không bấm).
- Bằng chứng: evidence/HKG_QTP_01/HKG_QTP_01__danh-sach.png · evidence/HKG_QTP_01/HKG_QTP_01__panel.png

### HKG_QTP_02
- thu_ky: thấy dòng=1, nút dòng [Quản trị, Sao chép, Sửa, Xóa], có Quản trị=true, URL panel=true, thiếu tab [không].
- Bằng chứng: evidence/HKG_QTP_02/HKG_QTP_02__danh-sach.png · evidence/HKG_QTP_02/HKG_QTP_02__panel.png

### HKG_QTP_04
- Đối chứng admin mở panel=true (file sau Lưu=1). ho_tro: nút Quản trị=false, URL /admin/meetings, thấy TL1=false, tab=không. Không bấm Bắt đầu phiên.
- Bằng chứng: evidence/HKG_QTP_04/HKG_QTP_04__doi-chung-admin.png · evidence/HKG_QTP_04/HKG_QTP_04__danh-sach-ho-tro.png · evidence/HKG_QTP_04/HKG_QTP_04__mo-url.png

## Câu hỏi
### Qn-1 — HKG_QTP_05
- Cần một tài khoản Khách mời được mời vào phiên QA để chạy HKG_QTP_05.
- Cần: QA

### Qn-2 — HKG_QTP_09
- Q-HKG-147: panel Quản trị ở Bản nháp và Chờ duyệt được mở và thao tác đến đâu?
- Cần: BA

### Qn-3 — HKG_QTP_10
- Q-HKG-147: phiên Đã hủy / Hoàn thành còn Duyệt tài liệu và đổi trạng thái thành phần không? Vế Hoàn thành cần được phép bấm Bắt đầu phiên.
- Cần: BA

## Bài học UI / TC đề xuất
| 1 | Panel Quản trị có nút «Bắt đầu phiên họp» trên header — case QTP_12 kỳ vọng thấy nút này; runner không bấm. | QTP | chưa |
