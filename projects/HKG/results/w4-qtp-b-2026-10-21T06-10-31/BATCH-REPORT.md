# Báo cáo kiểm thử — HKG Quản trị phiên (nửa sau)

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://hopkhonggiay.ddns.net`
- **Commit:** `2382e76` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-10-21T06:15:26.271Z
- **Tài khoản:** adm***
- **Run ID:** `202610211310`
- **Ghi chú:** bundle https://hopkhonggiay.ddns.net/assets/app-B_LPo9Cl.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_duyet_tl
- Thời điểm chạy: 2026-10-21T06:10:31.021Z → 2026-10-21T06:15:26.271Z
- Run ID: 202610211310 | Môi trường: stag | Script: projects/HKG/run-w4-qtp-b.js
- Tiến độ: 9 dòng · PASS 0 · FAIL 0 · BLOCKED 0 · NOT-RUN 0 · INVALIDATED 9
- Cổng dụng cụ đo: ĐẠT — measurement-integrity (29 đạt), alias + fixture + BASE
- Cổng môi trường: ĐẠT — admin_A vào được Trang chủ, API by-username 200
- Vệ sinh dữ liệu: INVALIDATED — HKG_QTP_101:NGAN_BAT_THUONG
- Phân tầng: T2 (Playwright, logic cố định). T1: 0. T3: 0.
- Lane: ui. Không chạy security, không chạy perf, không chạy et.

## Giới hạn của phép đo này

- Chỉ HKG_QTP_56–106, trừ case đã có kết quả đo và trừ 93–99 cùng mọi case [security]/XSS/IDOR.
- Không đụng QTP_01–55. Không bấm «Bắt đầu phiên». Không đổi vai trò tài khoản.
- Không tạo bug ticket. FAIL là Potential Failure.
- **Lượt này INVALIDATED (E-04). Không trích số PASS/FAIL sang báo cáo khác.**

## INVALIDATED

- HKG_QTP_101: NGAN_BAT_THUONG — 23 ký tự, trung vị batch 144

## Dọn dẹp

- Đã xóa theo id đã tạo: 9 sạch / 0 lỗi
- Sweeper dọn thêm: 0
- Đọc lại phiên QA-AUTOTEST đúng RUN_ID của runner này (không tính QTP_01–55): còn 0

## Bài học UI / TC đề xuất

| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Tab Phiếu nút: Bắt đầu phiên họp | HKG_QTP_92 | chưa |

## Sổ câu hỏi

### Q-run-1 — [Spec UI cũ] Từ chối cả nội dung ND1 QA (2 tài liệu) có lý do → chỉ tài liệu ND1 «Bị từ chối», tài liệu ND2 QA giữ Chờ duyệt
- Phát sinh ở: HKG_QTP_104
- Vấn đề: Cùng panel QTP_61: không có thao tác Từ chối cả nội dung ND1 (Q-HKG-149). Cây: « Tiêu đề Thành phần chuẩn bị Hạn truy cập Trạng thái Hành động QA-AUTOTEST QTP_61 202610211310 QA-AUTOTEST QTP_61 202610211310 CĐ1 QA-AUTOTEST QTP_61 202610211310 TL1.pdf admin Chờ duyệt QA-AUTOTEST QTP_61 202610211310 TL2.pdf admin Chờ duyệt QA-AUTOTEST ND1 QTP_61 QA-AUTOTEST ND2 QTP_61 ». Nút liên quan: Đã duyệt: 0/2 | Từ chối: 0/2 | Chờ duyệt: 2/2 | Duyệt | Từ chối | Từ chối duyệt. File: ["WAIT_APPROVE","WAIT_APPROVE"].

### Q-run-2 — Độ dài lý do vắng
- Phát sinh ở: HKG_QTP_90
- Vấn đề: đã gửi 5000 ký tự; lưu được 5000 ký tự

### Q-run-3 — Lý do vắng 5.000 ký tự → ghi nhận lưu đủ / cắt / báo lỗi (⚠0, 5.000 không phải ngưỡng)
- Phát sinh ở: HKG_QTP_90
- Vấn đề: Q-HKG-117: gửi 5000 ký tự, phần lưu đọc được 5000 ký tự. Không chấm ngưỡng vì spec không có số. Toast «Từ chối tham gia thành công phiên họp».

### Q-run-4 — Emoji ô tìm
- Phát sinh ở: HKG_QTP_101
- Vấn đề: ô=📁; dòng=10/12
