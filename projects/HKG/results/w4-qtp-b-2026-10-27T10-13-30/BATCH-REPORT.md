# Báo cáo kiểm thử — HKG Quản trị phiên (nửa sau)

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://hopkhonggiay.ddns.net`
- **Commit:** `32ffb85` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-10-27T10:18:13.507Z
- **Tài khoản:** adm***
- **Run ID:** `202610271713`
- **Ghi chú:** bundle https://hopkhonggiay.ddns.net/assets/app-JXy6TVHG.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_duyet_tl
- Thời điểm chạy: 2026-10-27T10:13:30.685Z → 2026-10-27T10:18:13.508Z
- Run ID: 202610271713 | Môi trường: stag | Script: projects/HKG/run-w4-qtp-b.js
- Tiến độ: 7 dòng · PASS 1 · FAIL 1 · BLOCKED 5 · NOT-RUN 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — measurement-integrity (29 đạt), alias + fixture + BASE
- Cổng môi trường: ĐẠT — admin_A vào được Trang chủ, API by-username 200
- Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (7 mẫu)
- Phân tầng: T2 (Playwright, logic cố định). T1: 0. T3: 0.
- Lane: ui. Không chạy security, không chạy perf, không chạy et.

## Giới hạn của phép đo này

- Chỉ HKG_QTP_56–106, trừ case đã có kết quả đo và trừ 93–99 cùng mọi case [security]/XSS/IDOR.
- Không đụng QTP_01–55. Không bấm «Bắt đầu phiên». Không đổi vai trò tài khoản.
- Không tạo bug ticket. FAIL là Potential Failure.

## FAIL

### HKG_QTP_80 — Lọc vai trò chọn Thư ký + Người hỗ trợ → thu_ky và ho_tro; bấm X → về đủ
- Sau lọc Thư ký + Hỗ trợ: thư ký=true, hỗ trợ=false, thành viên=false.
- Thực tế: Tổng: 5 · Tham gia: 0/5 · Vắng mặt: 0/5 · Chưa phản hồi: 5/5 · tv=false
- Bằng chứng: evidence/HKG_QTP_80/HKG_QTP_80__loc.png, evidence/HKG_QTP_80/HKG_QTP_80__sau-loc.png
- Nhãn: Potential Failure — QA xác nhận; KHÔNG log bug (H-02)

## BLOCKED

### HKG_QTP_70 — thanh_vien (người chuẩn bị) có Chỉnh sửa / Xóa (trong «…») trên tài liệu do chu_tri tải
- locator.click: Timeout 30000ms exceeded.
- Thực tế: HKG_QTP_70 dừng vì lỗi dụng cụ hoặc dữ liệu: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_QTP_70/HKG_QTP_70__loi.png
- blockedCause: TOOL

### HKG_QTP_71 — thanh_vien xóa được tài liệu mình tải khi Chờ duyệt và khi Bị từ chối; khi Đã duyệt — ghi nhận (HKG_TLC_87)
- locator.click: Timeout 30000ms exceeded.
- Thực tế: HKG_QTP_71 dừng vì lỗi dụng cụ hoặc dữ liệu: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_QTP_71/HKG_QTP_71__loi.png
- blockedCause: TOOL

### HKG_QTP_73 — «…» → Chỉnh sửa tên TL1 thành «TL1 sửa» → Lưu → tên mới ở lưới; trạng thái duyệt — ghi nhận giữ hay về Chờ duyệt
- locator.click: Timeout 30000ms exceeded.
- Thực tế: HKG_QTP_73 dừng vì lỗi dụng cụ hoặc dữ liệu: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_QTP_73/HKG_QTP_73__loi.png
- blockedCause: TOOL

### HKG_QTP_74 — «…» → Xóa tài liệu ở panel → popup xác nhận → Xóa → mất dòng, Tổng −1
- locator.click: Timeout 30000ms exceeded.
- Thực tế: HKG_QTP_74 dừng vì lỗi dụng cụ hoặc dữ liệu: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_QTP_74/HKG_QTP_74__loi.png
- blockedCause: TOOL

### HKG_QTP_87 — Phiên Đang diễn ra → dropdown trạng thái tham dự vẫn đổi được (người vào muộn vẫn Tham gia)
- D-93: Đang diễn ra vẫn đổi được. status API=undefined; dropdown khóa=false; đổi Vắng mặt=true (ok); dòng «QT QA-AUTOTEST Thành viên - QA-AUTOTEST Đơn vị test HKG Email: <email> Người tham dự Vắng mặt Vắng m».
- Thực tế: status=undefined; locked=false; changed=true; row=QT QA-AUTOTEST Thành viên - QA-AUTOTEST Đơn vị test HKG Email: <email> Người tham dự Vắng mặt Vắng mặt; opts=Chưa phản hồi|Đã điểm danh|Tham gia|Vắng mặt
- Bằng chứng: evidence/HKG_QTP_87/HKG_QTP_87__dang-dien-ra.png, evidence/HKG_QTP_87/HKG_QTP_87__sau-doi.png
- blockedCause: ENV

## PASS

HKG_QTP_81

## NOT-RUN

(không có)

## Dọn dẹp

- Đã xóa theo id đã tạo: 7 sạch / 0 lỗi
- Sweeper dọn thêm: 0
- Đọc lại phiên QA-AUTOTEST đúng RUN_ID của runner này (không tính QTP_01–55): còn 0

## Bài học UI / TC đề xuất

| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Chưa thấy control mới ngoài các tab đã có trong case | — | chưa |

## Sổ câu hỏi

(không phát sinh câu mới ngoài các Q đã gắn trong từng case)