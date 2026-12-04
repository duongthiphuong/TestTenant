# Báo cáo kiểm thử — HKG Quản trị phiên (nửa sau)

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://imeeting.ddns.net`
- **Commit:** `d9d803e` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-03T04:08:52.336Z
- **Tài khoản:** adm***
- **Run ID:** `202612031107`
- **Ghi chú:** bundle https://imeeting.ddns.net/assets/app-D2NDhJPC.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_duyet_tl
- Thời điểm chạy: 2026-12-03T04:07:53.420Z → 2026-12-03T04:08:52.336Z
- Run ID: 202612031107 | Môi trường: stag | Script: projects/HKG/run-w4-qtp-b.js
- Tiến độ: 1 dòng · PASS 0 · FAIL 0 · BLOCKED 1 · NOT-RUN 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — measurement-integrity (29 đạt), alias + fixture + BASE
- Cổng môi trường: ĐẠT — admin_A vào được Trang chủ, API by-username 200
- Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (1 mẫu)
- Phân tầng: T2 (Playwright, logic cố định). T1: 0. T3: 0.
- Lane: ui. Không chạy security, không chạy perf, không chạy et.

## Giới hạn của phép đo này

- Chỉ HKG_QTP_56–106, trừ case đã có kết quả đo và trừ 93–99 cùng mọi case [security]/XSS/IDOR.
- Không đụng QTP_01–55. Không bấm «Bắt đầu phiên». Không đổi vai trò tài khoản.
- Không tạo bug ticket. FAIL là Potential Failure.

## FAIL

(không có)

## BLOCKED

### HKG_QTP_101 — Từ khóa emoji «📁» ở ô tìm theo tiêu đề → không lỗi, không trả toàn bộ danh sách, emoji hiện nguyên trong ô (tách từ HKG_QTP_22)
- locator.evaluate: Timeout 30000ms exceeded.
- Thực tế: HKG_QTP_101 dừng vì lỗi dụng cụ hoặc dữ liệu: locator.evaluate: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_QTP_101/HKG_QTP_101__loi.png
- blockedCause: TOOL

## PASS

(không có)

## NOT-RUN

(không có)

## Dọn dẹp

- Đã xóa theo id đã tạo: 1 sạch / 0 lỗi
- Sweeper dọn thêm: 0
- Đọc lại phiên QA-AUTOTEST đúng RUN_ID của runner này (không tính QTP_01–55): còn 0

## Bài học UI / TC đề xuất

| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Chưa thấy control mới ngoài các tab đã có trong case | — | chưa |

## Sổ câu hỏi

(không phát sinh câu mới ngoài các Q đã gắn trong từng case)