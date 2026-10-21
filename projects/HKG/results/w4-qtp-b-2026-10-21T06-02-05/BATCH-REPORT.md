# Báo cáo kiểm thử — HKG Quản trị phiên (nửa sau)

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://hopkhonggiay.ddns.net`
- **Commit:** `2382e76` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-10-21T06:06:55.918Z
- **Tài khoản:** adm***
- **Run ID:** `202610211302`
- **Ghi chú:** bundle https://hopkhonggiay.ddns.net/assets/app-B_LPo9Cl.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_duyet_tl
- Thời điểm chạy: 2026-10-21T06:02:05.706Z → 2026-10-21T06:06:55.918Z
- Run ID: 202610211302 | Môi trường: stag | Script: projects/HKG/run-w4-qtp-b.js
- Tiến độ: 10 dòng · PASS 3 · FAIL 0 · BLOCKED 7 · NOT-RUN 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — measurement-integrity (29 đạt), alias + fixture + BASE
- Cổng môi trường: ĐẠT — admin_A vào được Trang chủ, API by-username 200
- Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (3 mẫu)
- Phân tầng: T2 (Playwright, logic cố định). T1: 0. T3: 0.
- Lane: ui. Không chạy security, không chạy perf, không chạy et.

## Giới hạn của phép đo này

- Chỉ HKG_QTP_56–106, trừ case đã có kết quả đo và trừ 93–99 cùng mọi case [security]/XSS/IDOR.
- Không đụng QTP_01–55. Không bấm «Bắt đầu phiên». Không đổi vai trò tài khoản.
- Không tạo bug ticket. FAIL là Potential Failure.

## FAIL

(không có)

## BLOCKED

### HKG_QTP_68 — Trạng thái «Bản nháp» / «Thu hồi» (README §4.2) có xuất hiện ở panel không — bộ đếm chỉ 3 trạng thái — ghi nhận
- Có «Thêm tài liệu» ở menu nhưng lượt này chưa hoàn tất nhánh Bản nháp / Hủy duyệt — không chấm bịa.
- Thực tế: menu=Thêm tài liệu Thêm nhóm tài liệu
- Bằng chứng: evidence/HKG_QTP_68/HKG_QTP_68__tv-man-cho.png, evidence/HKG_QTP_68/HKG_QTP_68__tv-tai-lieu.png
- blockedCause: TOOL

### HKG_QTP_69 — Toggle «Chuẩn bị tài liệu sau khi công bố» Tắt → sau Công bố người chuẩn bị không thêm được tài liệu; Bật → thêm được
- Form tab Tài liệu không có nhãn «Chuẩn bị tài liệu sau khi công bố» (Q-HKG-90). Không đoán mã API.
- Thực tế: không có nhãn trên tab Tài liệu
- Bằng chứng: evidence/HKG_QTP_69/HKG_QTP_69__form.png
- blockedCause: SPEC

### HKG_QTP_70 — thanh_vien (người chuẩn bị) không có icon Sửa / Xóa trên tài liệu do chu_tri tải
- chu_tri trên dòng TL1, nút: Chỉnh sửa tên | Duyệt | Từ chối duyệt | Xem file | Thêm hành động. thanh_vien menu «Thêm tài liệu Thêm nhóm tài liệu»; có Sửa/Xóa trong menu=false. Lối panel của thanh_vien chưa đo (Q-HKG-146) nên không PASS cả case.
- Thực tế: icon chu_tri=Chỉnh sửa tên|Duyệt|Từ chối duyệt|Xem file|Thêm hành động; menu tv=Thêm tài liệu Thêm nhóm tài liệu
- Bằng chứng: evidence/HKG_QTP_70/HKG_QTP_70__chu-tri.png, evidence/HKG_QTP_70/HKG_QTP_70__tv-tai-lieu.png
- blockedCause: FEATURE

### HKG_QTP_71 — thanh_vien xóa tài liệu mình tải khi Chờ duyệt và khi Bị từ chối; khi Đã duyệt — ghi nhận
- Cần thanh_vien tự tải TL1/TL2/TL3. Menu hàng chủ đề: «Thêm tài liệu Thêm nhóm tài liệu». Không có «Thêm tài liệu» thì không chấm xóa.
- Thực tế: menu=Thêm tài liệu Thêm nhóm tài liệu
- Bằng chứng: evidence/HKG_QTP_71/HKG_QTP_71__tv-man-cho.png, evidence/HKG_QTP_71/HKG_QTP_71__tv-tai-lieu.png
- blockedCause: FEATURE

### HKG_QTP_73 — Sửa tên TL1 ở panel thành «TL1 sửa» → Lưu → tên mới ở lưới; trạng thái duyệt — ghi nhận giữ hay về Chờ duyệt
- Dòng TL1 không có nút Chỉnh sửa.
- Thực tế: không có nút sửa
- Bằng chứng: evidence/HKG_QTP_73/HKG_QTP_73__khong-nut.png
- blockedCause: FEATURE

### HKG_QTP_74 — Xóa tài liệu ở panel → popup «Bạn có chắc chắc muốn xóa: <tên>» → Xóa → mất dòng, Tổng −1
- Không thấy nút Xóa trên dòng TL1.
- Thực tế: không nút Xóa · Tổng: 2 · Đã duyệt: 2/2 · Từ chối: 0/2 · Chờ duyệt: 0/2
- Bằng chứng: evidence/HKG_QTP_74/HKG_QTP_74__khong-nut.png
- blockedCause: FEATURE

### HKG_QTP_75 — Xem (preview) và Tải xuống TL1 từ panel → đúng file, đúng tên
- Không bắt được sự kiện tải về hoặc không thấy nút Xem/Tải xuống.
- Thực tế: nguồn 102400 byte; tải null
- Bằng chứng: evidence/HKG_QTP_75/HKG_QTP_75__xem.png, evidence/HKG_QTP_75/HKG_QTP_75__tai.png
- blockedCause: TOOL

## PASS

HKG_QTP_72, HKG_QTP_76, HKG_QTP_77

## NOT-RUN

(không có)

## Dọn dẹp

- Đã xóa theo id đã tạo: 9 sạch / 0 lỗi
- Sweeper dọn thêm: 0
- Đọc lại phiên QA-AUTOTEST đúng RUN_ID của runner này (không tính QTP_01–55): còn 0

## Bài học UI / TC đề xuất

| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Tab Thành phần placeholder: Tìm kiếm theo tiêu đề phiên họp | Tìm kiếm theo tiêu đề | Tìm kiếm theo tên | HKG_QTP_77 | chưa |

## Sổ câu hỏi

### Q-run-1 — Công tắc chuẩn bị sau công bố
- Phát sinh ở: HKG_QTP_69
- Vấn đề: Không thấy nhãn trên tab Tài liệu

### Q-run-2 — Toggle «Chuẩn bị tài liệu sau khi công bố» Tắt → sau Công bố người chuẩn bị không thêm được tài liệu; Bật → thêm được
- Phát sinh ở: HKG_QTP_69
- Vấn đề: Form tab Tài liệu không có nhãn «Chuẩn bị tài liệu sau khi công bố» (Q-HKG-90). Không đoán mã API.
