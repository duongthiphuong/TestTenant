# Báo cáo kiểm thử — HKG Quản trị phiên (nửa sau)

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://hopkhonggiay.ddns.net`
- **Commit:** `2382e76` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-10-21T06:10:23.811Z
- **Tài khoản:** adm***
- **Run ID:** `202610211307`
- **Ghi chú:** bundle https://hopkhonggiay.ddns.net/assets/app-B_LPo9Cl.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_duyet_tl
- Thời điểm chạy: 2026-10-21T06:07:03.576Z → 2026-10-21T06:10:23.811Z
- Run ID: 202610211307 | Môi trường: stag | Script: projects/HKG/run-w4-qtp-b.js
- Tiến độ: 13 dòng · PASS 2 · FAIL 2 · BLOCKED 9 · NOT-RUN 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — measurement-integrity (29 đạt), alias + fixture + BASE
- Cổng môi trường: ĐẠT — admin_A vào được Trang chủ, API by-username 200
- Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (4 mẫu)
- Phân tầng: T2 (Playwright, logic cố định). T1: 0. T3: 0.
- Lane: ui. Không chạy security, không chạy perf, không chạy et.

## Giới hạn của phép đo này

- Chỉ HKG_QTP_56–106, trừ case đã có kết quả đo và trừ 93–99 cùng mọi case [security]/XSS/IDOR.
- Không đụng QTP_01–55. Không bấm «Bắt đầu phiên». Không đổi vai trò tài khoản.
- Không tạo bug ticket. FAIL là Potential Failure.

## FAIL

### HKG_QTP_86 — Dropdown trạng thái có đúng 3 giá trị Tham gia · Vắng mặt · Chưa phản hồi, mặc định Chưa phản hồi, chỉ chọn 1
- Mục dropdown: Chưa phản hồi | Đã điểm danh | Tham gia | Vắng mặt. Sau Esc dòng còn Chưa phản hồi=true. Bộ đếm [Tổng: 4 · Tham gia: 0/4 · Vắng mặt: 0/4 · Chưa phản hồi: 4/4].
- Thực tế: mục=Chưa phản hồi|Đã điểm danh|Tham gia|Vắng mặt; còn chưa phản hồi=true; đếm Tổng: 4 · Tham gia: 0/4 · Vắng mặt: 0/4 · Chưa phản hồi: 4/4
- Bằng chứng: evidence/HKG_QTP_86/HKG_QTP_86__dropdown.png
- Nhãn: Potential Failure — QA xác nhận; KHÔNG log bug (H-02)

### HKG_QTP_78 — Bấm bộ đếm «Chưa phản hồi» → chỉ dòng Chưa phản hồi; bấm lại → bỏ lọc
- Sau xác nhận, đếm [Tổng: 4 · Tham gia: 1/4 · Vắng mặt: 0/4 · Chưa phản hồi: 3/4]. Lọc Chưa phản hồi còn thành viên=true (kỳ vọng không). Bấm lại đủ 4 tên=true.
- Thực tế: đếm Tổng: 4 · Tham gia: 1/4 · Vắng mặt: 0/4 · Chưa phản hồi: 3/4; lúc lọc có TV=true; về đủ=true
- Bằng chứng: evidence/HKG_QTP_78/HKG_QTP_78__truoc.png, evidence/HKG_QTP_78/HKG_QTP_78__loc.png, evidence/HKG_QTP_78/HKG_QTP_78__bo-loc.png
- Nhãn: Potential Failure — QA xác nhận; KHÔNG log bug (H-02)

## BLOCKED

### HKG_QTP_80 — Lọc vai trò chọn Thư ký + Người hỗ trợ → thu_ky và ho_tro; bấm X → về đủ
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

### HKG_QTP_89 — Popup lý do vắng toàn khoảng trắng → không lưu — ghi nhận
- Q-HKG-153 ghi nhận, không chấm đạt/không đạt theo khoảng trắng. Popup «Lý do vắng mặt QA-AUTOTEST Thành viên - Phòng Công nghệ thông tin Lý do vắng mặt * Gửi Hủy». Dòng sau «QT QA-AUTOTEST Thành viên - Phòng Công nghệ thông tin Email: <email> Người tham dự Tham gia». Còn chữ Tham gia=true.
- Thực tế: dòng=QT QA-AUTOTEST Thành viên - Phòng Công nghệ thông tin Email: <email> Người tham dự Tham gia; đếm Tổng: 4 · Tham gia: 1/4 · Vắng mặt: 0/4 · Chưa phản hồi: 3/4
- Bằng chứng: evidence/HKG_QTP_89/HKG_QTP_89__popup.png, evidence/HKG_QTP_89/HKG_QTP_89__sau.png
- blockedCause: SPEC

### HKG_QTP_87 — Phiên Đang diễn ra → dropdown trạng thái tham dự bị khóa (chỉ đổi được khi Công bố)
- Case cần phiên Đang diễn ra. Lượt này không bấm «Bắt đầu phiên». Panel phiên Công bố: dropdown khóa=false (không dùng số này để chấm trạng thái Đang diễn ra).
- Thực tế: không bấm Bắt đầu; dropdown khóa lúc Công bố=false
- Bằng chứng: evidence/HKG_QTP_87/HKG_QTP_87__cong-bo.png
- blockedCause: ENV

### HKG_QTP_81 — ND1 không bật đồng bộ thành phần → thành phần riêng ND1 không hiện ở danh sách phiên; ND2 bật đồng bộ → hiện thêm — ghi nhận
- Không thấy công tắc đồng bộ thành phần của nội dung (Q-HKG-154).
- Thực tế: không thấy công tắc
- Bằng chứng: evidence/HKG_QTP_81/HKG_QTP_81__noi-dung.png
- blockedCause: SPEC

## PASS

HKG_QTP_85, HKG_QTP_88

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

### Q-run-1 — Lý do toàn khoảng trắng
- Phát sinh ở: HKG_QTP_89
- Vấn đề: dòng=QT QA-AUTOTEST Thành viên - Phòng Công nghệ thông tin Email: <email> Người tham ; toast=không

### Q-run-2 — Popup lý do vắng toàn khoảng trắng → không lưu — ghi nhận
- Phát sinh ở: HKG_QTP_89
- Vấn đề: Q-HKG-153 ghi nhận, không chấm đạt/không đạt theo khoảng trắng. Popup «Lý do vắng mặt QA-AUTOTEST Thành viên - Phòng Công nghệ thông tin Lý do vắng mặt * Gửi Hủy». Dòng sau «QT QA-AUTOTEST Thành viên - Phòng Công nghệ thông tin Email: <email> Người tham dự Tham gia». Còn chữ Tham gia=true.

### Q-run-3 — ND1 không bật đồng bộ thành phần → thành phần riêng ND1 không hiện ở danh sách phiên; ND2 bật đồng bộ → hiện thêm — ghi nhận
- Phát sinh ở: HKG_QTP_81
- Vấn đề: Không thấy công tắc đồng bộ thành phần của nội dung (Q-HKG-154).
