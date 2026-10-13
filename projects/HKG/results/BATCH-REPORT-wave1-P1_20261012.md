# Báo cáo Wave 1 · P1 (Loại phiên họp · Phòng họp · Khách mời) — 2026-10-12 (chưa hoàn tất)
Môi trường: https://hopkhonggiay.ddns.net (stag, dùng chung với các phiên chạy wave 2-4). Tài khoản: admin_A (+ thanh_vien, quan_ly cho case quyền). Bằng chứng: results/w1-p1-lph-*, w1-p1-ph-*, w1-p1-km-*.
Kết quả đã ghi vào cột «Kết quả Dev» của testcase_HKG.xlsx (31 LPH · 38 PH · 30 KM).
## Nghi bug (chờ QA xác nhận — H-02, chưa log ticket)
- HKG_LPH_116: double-click «Lưu» tạo 2 loại trùng tên (3/3 lượt). HKG_KM_121: tương tự 2 khách (4/4). HKG_PH_106 thì đạt (1 dòng).
- HKG_PH_51: server chấp nhận meetingRoomCode tự đặt «PH-QA-AUTOTEST-51» (3/3).
- HKG_PH_109: thay sơ đồ phòng JPG→PNG → mở Sửa còn 2 ảnh, trái D-33 R-17 «một ảnh» (3/3).
- HKG_KM_50: Họ tên toàn khoảng trắng → toast «Yêu cầu của bạn không hợp lệ!», không có lỗi dưới ô (3/3, không tạo bản ghi).
- HKG_KM_94: gõ ngày 32/04/2009 → ô bị xóa trống, không báo lỗi (3/3, khớp quan sát cũ 2026-10-06).
- HKG_KM_124: xóa khách đang gán trong Loại phiên → xóa được, không chặn (D-31 R-7 kỳ vọng chặn) (3/3).
## Blocked do spec: LPH_101 (Q-HKG-52), LPH_143/144, PH_123/124, KM_128 (Q-HKG-67), KM_64 (Q-HKG-60).
## Chưa chạy (cần form phiên 5 tab / thư viện tài liệu / SVG lớn — chưa seed được, KHÔNG bỏ qua): LPH_138,139,140,155,156 · PH_102,144,145 · KM_148.
 Đang dò: loại thành phần phiên (participantType) qua /api/meeting-config: 1 thành viên, 4 chủ trì, 5 thư ký, 6 người duyệt TL, 9 hỗ trợ; khách mời chưa thấy mẫu.
## Dọn dẹp: đã quét theo Run ID, 0 bản ghi test còn sót (1 bản ghi KM_39 sót đã dọn). Script dọn chỉ đụng mã LPH_/PH_/KM_ (có phiên khác chạy song song).
## Chưa chạy: P2, P3 của cả 3 sheet; lane security (7 case Not test).
