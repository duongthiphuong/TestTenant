# Báo cáo kiểm thử — HKG Quản trị phiên (nửa sau)

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://hopkhonggiay.ddns.net`
- **Commit:** `32ffb85` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-10-27T10:11:13.274Z
- **Tài khoản:** adm***
- **Run ID:** `202610271706`
- **Ghi chú:** bundle https://hopkhonggiay.ddns.net/assets/app-JXy6TVHG.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_duyet_tl
- Thời điểm chạy: 2026-10-27T10:06:08.879Z → 2026-10-27T10:11:13.274Z
- Run ID: 202610271706 | Môi trường: stag | Script: projects/HKG/run-w4-qtp-b.js
- Tiến độ: 13 dòng · PASS 0 · FAIL 0 · BLOCKED 13 · NOT-RUN 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — measurement-integrity (29 đạt), alias + fixture + BASE
- Cổng môi trường: ĐẠT — admin_A vào được Trang chủ, API by-username 200
- Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (13 mẫu)
- Phân tầng: T2 (Playwright, logic cố định). T1: 0. T3: 0.
- Lane: ui. Không chạy security, không chạy perf, không chạy et.

## Giới hạn của phép đo này

- Chỉ HKG_QTP_56–106, trừ case đã có kết quả đo và trừ 93–99 cùng mọi case [security]/XSS/IDOR.
- Không đụng QTP_01–55. Không bấm «Bắt đầu phiên». Không đổi vai trò tài khoản.
- Không tạo bug ticket. FAIL là Potential Failure.

## FAIL

(không có)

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

### HKG_QTP_80 — Tab Thành phần: không còn ô «Lọc theo vai trò»; nếu còn thì lọc Thư ký + Hỗ trợ rồi X về đủ
- locator.click: Timeout 30000ms exceeded.
- Thực tế: HKG_QTP_80 dừng vì lỗi dụng cụ hoặc dữ liệu: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_QTP_80/HKG_QTP_80__loi.png
- blockedCause: TOOL

### HKG_QTP_76 — Phiên chuẩn 4 thành phần vừa Công bố → «Tổng 4 · Tham gia 0 · Vắng mặt 0 · Chưa phản hồi 4», đủ 4 dòng
- locator.click: Timeout 30000ms exceeded. (cùng lỗi với HKG_QTP_80)
- Thực tế: HKG_QTP_76 dừng vì lỗi dụng cụ hoặc dữ liệu: locator.click: Timeout 30000ms exceeded.
- blockedCause: TOOL

### HKG_QTP_77 — [Spec UI cũ] Mặc định tab Thành phần tham dự: ô tìm, lọc vai trò, bộ đếm, bảng; màu Tổng xanh dương · Tham gia xanh lá · Vắng đỏ · Chưa phản hồi đen
- locator.click: Timeout 30000ms exceeded. (cùng lỗi với HKG_QTP_80)
- Thực tế: HKG_QTP_77 dừng vì lỗi dụng cụ hoặc dữ liệu: locator.click: Timeout 30000ms exceeded.
- blockedCause: TOOL

### HKG_QTP_86 — Dropdown trạng thái có đúng 3 giá trị Tham gia · Vắng mặt · Chưa phản hồi, mặc định Chưa phản hồi, chỉ chọn 1
- locator.click: Timeout 30000ms exceeded. (cùng lỗi với HKG_QTP_80)
- Thực tế: HKG_QTP_86 dừng vì lỗi dụng cụ hoặc dữ liệu: locator.click: Timeout 30000ms exceeded.
- blockedCause: TOOL

### HKG_QTP_82 — Panel có nút Thêm / Xóa thành phần không — ghi nhận (luồng thêm / xóa ở case gốc HKG_DHP_79, HKG_DHP_89)
- locator.click: Timeout 30000ms exceeded. (cùng lỗi với HKG_QTP_80)
- Thực tế: HKG_QTP_82 dừng vì lỗi dụng cụ hoặc dữ liệu: locator.click: Timeout 30000ms exceeded.
- blockedCause: TOOL

### HKG_QTP_92 — [Spec UI cũ] Chuyển tab Tài liệu ↔ Phiếu biểu quyết ↔ Thành phần tham dự → tab đang chọn tô màu, nội dung đổi đúng; tab Phiếu chỉ ghi nhận nút
- locator.click: Timeout 30000ms exceeded. (cùng lỗi với HKG_QTP_80)
- Thực tế: HKG_QTP_92 dừng vì lỗi dụng cụ hoặc dữ liệu: locator.click: Timeout 30000ms exceeded.
- blockedCause: TOOL

### HKG_QTP_79 — Tìm «thanh» → chỉ dòng thanh_vien; tìm «Phòng Công nghệ» → dòng đơn vị
- locator.click: Timeout 30000ms exceeded. (cùng lỗi với HKG_QTP_80)
- Thực tế: HKG_QTP_79 dừng vì lỗi dụng cụ hoặc dữ liệu: locator.click: Timeout 30000ms exceeded.
- blockedCause: TOOL

### HKG_QTP_87 — Phiên Đang diễn ra → dropdown trạng thái tham dự vẫn đổi được (người vào muộn vẫn Tham gia)
- Không bấm được Bắt đầu phiên (nút=missing/missing). Không chấm dropdown Đang diễn ra.
- Thực tế: start=missing; alt=missing
- Bằng chứng: evidence/HKG_QTP_87/HKG_QTP_87__chua-bat-dau.png
- blockedCause: ENV

### HKG_QTP_81 — ND1 tắt đồng bộ thành phần → thành phần riêng ND1 không hiện ở danh sách phiên; ND2 bật đồng bộ → hiện thêm
- Không bấm được icon bút / mở form sửa ND trên list nội dung.
- Thực tế: opened=false; hasText=false; switches=0; snippet=iMeeting Trang chủ Quản lý phiên họp Phiên họp Loại phiên họp Phòng họp Khách mời Lịch họp của tôi Quản lý phiếu Thư viện tài liệu QL lịch đơn vị Quản trị hệ thống Biểu mẫu Tải ứng dụng [người dùng]<email> 99+ Cập nhật phiên họp Người tạo: NT [người dùng] Trạng thái: Công
- Bằng chứng: evidence/HKG_QTP_81/HKG_QTP_81__list.png, evidence/HKG_QTP_81/HKG_QTP_81__form-sua.png
- blockedCause: TOOL

## PASS

(không có)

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