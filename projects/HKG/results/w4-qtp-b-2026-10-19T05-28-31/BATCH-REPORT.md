# Báo cáo kiểm thử — HKG Quản trị phiên (nửa sau)

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://hopkhonggiay.ddns.net`
- **Commit:** `cf338ca` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-10-19T05:47:11.408Z
- **Tài khoản:** adm***
- **Run ID:** `202610191228`
- **Ghi chú:** bundle https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_duyet_tl
- Thời điểm chạy: 2026-10-19T05:28:31.442Z → 2026-10-19T05:47:11.408Z
- Run ID: 202610191228 | Môi trường: stag | Script: projects/HKG/run-w4-qtp-b.js
- Tiến độ: 51 dòng · PASS 0 · FAIL 0 · BLOCKED 0 · NOT-RUN 7 · INVALIDATED 44
- Cổng dụng cụ đo: ĐẠT — measurement-integrity (29 đạt), alias + fixture + BASE
- Cổng môi trường: ĐẠT — admin_A vào được Trang chủ, API by-username 200
- Vệ sinh dữ liệu: INVALIDATED — HKG_QTP_73:NGAN_BAT_THUONG
- Phân tầng: T2 (Playwright, logic cố định). T1: 0. T3: 0.
- Lane: ui. Không chạy security, không chạy perf, không chạy et.

## Giới hạn của phép đo này

- Chỉ HKG_QTP_56–106, trừ case đã có kết quả đo và trừ 93–99 cùng mọi case [security]/XSS/IDOR.
- Không đụng QTP_01–55. Không bấm «Bắt đầu phiên». Không đổi vai trò tài khoản.
- Không tạo bug ticket. FAIL là Potential Failure.
- **Lượt này INVALIDATED (E-04). Không trích số PASS/FAIL sang báo cáo khác.**

## INVALIDATED

- HKG_QTP_73: NGAN_BAT_THUONG — 16 ký tự, trung vị batch 85

## Dọn dẹp

- Đã xóa theo id đã tạo: 33 sạch / 0 lỗi
- Sweeper dọn thêm: 0
- Đọc lại phiên QA-AUTOTEST đúng RUN_ID của runner này (không tính QTP_01–55): còn 0

## Bài học UI / TC đề xuất

| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Tab Thành phần placeholder: Tìm kiếm theo tiêu đề phiên họp | Tìm kiếm theo tiêu đề | Tìm kiếm theo tên | HKG_QTP_77 | chưa |

## Sổ câu hỏi

### Q-run-1 — Nút khi chưa chọn
- Phát sinh ở: HKG_QTP_57
- Vấn đề: Q-HKG-149: Duyệt=disabled; Từ chối=disabled.

### Q-run-2 — Duyệt lẫn trạng thái
- Phát sinh ở: HKG_QTP_59
- Vấn đề: TL1=APPROVED, TL2=APPROVED, nút=clicked, toast=Duyệt tài liệu thành công

### Q-run-3 — [Spec UI cũ] Duyệt cả nội dung ND1 QA (2 tài liệu) → chỉ tài liệu ND1 «Đã duyệt», tài liệu ND2 QA giữ Chờ duyệt
- Phát sinh ở: HKG_QTP_61
- Vấn đề: Thấy nhánh hoặc nút nhưng không có control «Duyệt cả nội dung» để bấm — không suy ra PASS. Cây: « Tiêu đề Thành phần chuẩn bị Hạn truy cập Trạng thái Hành động QA-AUTOTEST QTP_61 202610191228 QA-AUTOTEST QTP_61 202610191228 CĐ1 QA-AUTOTEST QTP_61 202610191228 TL1.pdf admin Chờ duyệt QA-AUTOTEST QTP_61 202610191228 TL2.pdf admin Chờ duyệt QA-AUTOTEST ND1 QTP_61 QA-AUTOTEST ND2 QTP_61 ». Nút liên quan: Đã duyệt: 0/2 | Từ chối: 0/2 | Chờ duyệt: 2/2 | Duyệt | Từ chối | Từ chối duyệt. File: ["WAIT_APPROVE","WAIT_APPROVE"].

### Q-run-4 — [Spec UI cũ] Từ chối cả nội dung ND1 QA (2 tài liệu) có lý do → chỉ tài liệu ND1 «Bị từ chối», tài liệu ND2 QA giữ Chờ duyệt
- Phát sinh ở: HKG_QTP_104
- Vấn đề: Cùng panel QTP_61: không có thao tác Từ chối cả nội dung ND1 (Q-HKG-149). Cây: « Tiêu đề Thành phần chuẩn bị Hạn truy cập Trạng thái Hành động QA-AUTOTEST QTP_61 202610191228 QA-AUTOTEST QTP_61 202610191228 CĐ1 QA-AUTOTEST QTP_61 202610191228 TL1.pdf admin Chờ duyệt QA-AUTOTEST QTP_61 202610191228 TL2.pdf admin Chờ duyệt QA-AUTOTEST ND1 QTP_61 QA-AUTOTEST ND2 QTP_61 ». Nút liên quan: Đã duyệt: 0/2 | Từ chối: 0/2 | Chờ duyệt: 2/2 | Duyệt | Từ chối | Từ chối duyệt. File: ["WAIT_APPROVE","WAIT_APPROVE"].

### Q-run-5 — Duyệt tất cả
- Phát sinh ở: HKG_QTP_62
- Vấn đề: Nút thấy: không có Duyệt tất cả / Từ chối tất cả

### Q-run-6 — Từ chối tất cả rồi Duyệt tất cả tài liệu của phiên — có nút không; có thì mọi tài liệu Chờ duyệt đổi trạng thái — ghi nhận
- Phát sinh ở: HKG_QTP_62
- Vấn đề: Không có nút «Duyệt tất cả» / «Từ chối tất cả» (Q-HKG-149). Không bấm Duyệt thường để khỏi đo nhầm.

### Q-run-7 — ho_tro thấy tài liệu từ chối
- Phát sinh ở: HKG_QTP_65
- Vấn đề: ho_tro thấy TL1=false

### Q-run-8 — Tài liệu Bị từ chối: thành phần khác (ho_tro) có thấy không — ghi nhận
- Phát sinh ở: HKG_QTP_65
- Vấn đề: Q-HKG-150 ghi nhận: sau Từ chối, thanh_vien thấy TL1 ở tài liệu cá nhân=false; ho_tro thấy=false. File do admin_A tải, không phải thanh_vien.

### Q-run-9 — Hạn truy cập quá khứ
- Phát sinh ở: HKG_QTP_67
- Vấn đề: Mở sửa=false; dialog «QA-AUTOTEST QTP_67 202610191228
 20/10/2026
 09:00 - 11:00
Công bố
Bắt đầu phiên họp
Tài liệu
Phiếu biểu quyết
Thành phần tham dự
Lọc theo thành phần chuẩn bị
Tổng: 1
Đã duyệt: 1/1
Từ chối: 0/1
Chờ duyệt: 0/1
Duyệt
Từ chối
	Tiêu đề	Thành ph»

### Q-run-10 — Tài liệu có Hạn truy cập đã qua: người có quyền sửa vẫn thấy ở panel, thành phần khác không thấy — ghi nhận (kể cả đặt được ngày quá khứ không)
- Phát sinh ở: HKG_QTP_67
- Vấn đề: Q-HKG-133: mở form sửa hạn=false. Chưa gõ ngày quá khứ nếu không thấy ô Hạn truy cập. Dialog: «QA-AUTOTEST QTP_67 202610191228
 20/10/2026
 09:00 - 11:00
Công bố
Bắt đầu phiên họp
Tài liệu
Phiếu biểu quyết
Thành phần tham dự
Lọc theo thành phần chuẩn bị
Tổng: 1
Đã duyệt: 1/1
Từ chối: 0/1
Chờ duyệt: 0/1
Duyệt
Từ chối
	Tiêu đề	Thành ph».

### Q-run-11 — Công tắc chuẩn bị sau công bố
- Phát sinh ở: HKG_QTP_69
- Vấn đề: Không thấy nhãn trên tab Tài liệu

### Q-run-12 — Toggle «Chuẩn bị tài liệu sau khi công bố» Tắt → sau Công bố người chuẩn bị không thêm được tài liệu; Bật → thêm được
- Phát sinh ở: HKG_QTP_69
- Vấn đề: Form tab Tài liệu không có nhãn «Chuẩn bị tài liệu sau khi công bố» (Q-HKG-90). Không đoán mã API.

### Q-run-13 — Lý do toàn khoảng trắng
- Phát sinh ở: HKG_QTP_89
- Vấn đề: dòng=QT QA-AUTOTEST Thành viên Email: <email> Người tham dự Tham gia; toast=không

### Q-run-14 — Popup lý do vắng toàn khoảng trắng → không lưu — ghi nhận
- Phát sinh ở: HKG_QTP_89
- Vấn đề: Q-HKG-153 ghi nhận, không chấm đạt/không đạt theo khoảng trắng. Popup «Lý do vắng mặt QA-AUTOTEST Thành viên Lý do vắng mặt * Gửi Hủy». Dòng sau «QT QA-AUTOTEST Thành viên Email: <email> Người tham dự Tham gia». Còn chữ Tham gia=true.

### Q-run-15 — Độ dài lý do vắng
- Phát sinh ở: HKG_QTP_90
- Vấn đề: đã gửi 5000 ký tự; lưu được 5000 ký tự

### Q-run-16 — Lý do vắng 5.000 ký tự → ghi nhận lưu đủ / cắt / báo lỗi (⚠0, 5.000 không phải ngưỡng)
- Phát sinh ở: HKG_QTP_90
- Vấn đề: Q-HKG-117: gửi 5000 ký tự, phần lưu đọc được 5000 ký tự. Không chấm ngưỡng vì spec không có số. Toast «không có».

### Q-run-17 — ND1 không bật đồng bộ thành phần → thành phần riêng ND1 không hiện ở danh sách phiên; ND2 bật đồng bộ → hiện thêm — ghi nhận
- Phát sinh ở: HKG_QTP_81
- Vấn đề: Không thấy công tắc đồng bộ thành phần của nội dung (Q-HKG-154).

### Q-run-18 — Emoji ô tìm
- Phát sinh ở: HKG_QTP_101
- Vấn đề: ô=📁; dòng=10/12
