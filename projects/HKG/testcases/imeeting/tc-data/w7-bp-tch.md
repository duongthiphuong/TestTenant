## Sheet 02 · Trang chủ (`HKG_TCH_`)

Nguồn: spec iMeeting không có mục riêng cho Trang chủ / chuông / menu người dùng → dựng từ `IMPACT-iMeeting-20261006.md` (§1 bảng route và menu, §3 lỗi đã thấy, §5.1 thẻ phiên → màn chờ, menu mọi vai trò không phải admin), `README.md` §1 (công bố thì hệ thống gửi thông báo mời), khảo sát wave 5 §1.1 (nhóm «Quản lý phiếu» theo vai trò), wave 6 §6 (menu, «QL lịch đơn vị», «Tải ứng dụng», Observed KS 2026-10-08), checklist control (mục 1, 12, 15.4, 17, 19), D-08, D-22, D-29. Khảo sát wave 7 chưa chạy → chuông, khối nội dung ngoài thẻ phiên, menu người dùng, hành vi «Tải ứng dụng» ghi «chưa quan sát» kèm câu dự phòng (R-75).

Cổng 2 — QA ủy quyền (D-30): blueprint áp thẳng, đề xuất GỘP / BỎ đã áp.

### Business rule

| Mã | Nội dung | Nguồn |
|---|---|---|
| BR-01 | Đăng nhập đúng → `/admin` «Trang chủ» | IMPACT §1 |
| BR-02 | Phiên Công bố hiện thành thẻ ở Trang chủ; bấm thẻ → màn chờ `/admin/scheduler?meetingId=…` | IMPACT §5.1; HKG_MC_01 |
| BR-03 | Phạm vi phiên hiện trên Trang chủ theo vai trò — chưa chốt (`nguoi_duyet_tl` không thấy phiên). Bố cục Trang chủ đã quan sát (Observed KS 2026-10-09): lời chào, ô thống kê «Lịch cá nhân», «Phiên họp hôm nay / sắp tới», «Lối tắt»; nghi vấn ô «Đang diễn ra» ≠ badge thẻ «Công bố» chuyển QA | IMPACT §5.1; Q-HKG-94; Q-HKG-237 |
| BR-04 | Menu trái theo vai trò: `admin_A` đủ mục quản trị; vai trò khác chỉ Trang chủ · Quản lý phiên họp (Phiên họp, Lịch họp cá nhân) · Quản lý phiếu · Thư viện tài liệu · Tải ứng dụng; `quan_ly` thêm Loại phiên họp, Phòng họp, Lịch họp đơn vị, Phiếu lấy ý kiến (không Khách mời, Mẫu phiếu, QL lịch đơn vị) | IMPACT §5.1; Khảo sát wave 5 §1.1, wave 6 §6, wave 7 (Observed KS 2026-10-09: menu cả 8 alias) |
| BR-05 | Công bố phiên → hệ thống gửi thông báo mời đến thành phần (chuông «Thông báo» + huy hiệu số nguyên có ở mọi alias — Observed KS 2026-10-09; nội dung danh sách chuông chưa quan sát) | README §1; Q-HKG-238 |
| BR-06 | Thông báo chỉ đến người trong thành phần phiên | README §1; R-59 |
| BR-07 | Chữ trên giao diện đúng chính tả tiếng Việt; chữ tiếng Anh còn sót là Failed | D-29 |
| BR-08 | Tên hiển thị và đơn vị tài khoản seed: «QA-AUTOTEST Chủ trì», «Phòng Công nghệ thông tin» | D-22 |

Bảng quyết định — menu trái theo vai trò:

| Alias | Mục quản trị (Loại phiên · Phòng · Khách mời · Lịch họp đơn vị · Mẫu phiếu · QL lịch đơn vị) | Quản lý phiếu | Lá |
|---|---|---|---|
| `admin_A` | có đủ | Mẫu phiếu · Phiếu lấy ý kiến · Phiếu của tôi | HKG_TCH_09 |
| `chu_tri` | không có | Phiếu lấy ý kiến · Phiếu của tôi (Observed) | HKG_TCH_10 |
| `thanh_vien` | không có | chỉ Phiếu của tôi | HKG_TCH_11 |
| `quan_ly` | Loại phiên · Phòng · Lịch họp đơn vị có; Khách mời · Mẫu phiếu · QL lịch đơn vị không (Observed KS 2026-10-09) | Phiếu lấy ý kiến · Phiếu của tôi | HKG_TCH_12 |
| `thu_ky`, `ho_tro`, `nguoi_duyet_tl`, `nguoi_uy_quyen` | không có (IMPACT §5.1; Observed KS 2026-10-09) | chỉ Phiếu của tôi (Observed) | HKG_TCH_13 |

### Cây

{{TREE}}

### Ma trận kỹ thuật

{{TECH}}

### Bảng happy path

| Luồng | Lá |
|---|---|
| Đăng nhập chu_tri → Trang chủ thấy thẻ phiên vừa Công bố | HKG_TCH_01 |
| Bấm thẻ phiên → màn chờ đúng phiên | HKG_TCH_02 |
| Công bố phiên → số chuông tăng 1 | HKG_TCH_17 |
| Mở danh sách chuông → thông báo mời nhắc đúng phiên | HKG_TCH_18 |
| Bấm thông báo → màn chờ đúng phiên | HKG_TCH_19 |

### Ma trận control

| Control | Lá |
|---|---|
| Thẻ phiên (tiêu đề, giờ, địa điểm, badge) | HKG_TCH_01, 02, 04–07, 27, 29 |
| Link / nút ngoài thẻ | HKG_TCH_03 |
| Menu trái (mục, mục con, làm nổi bật, mở / đóng nhóm) | HKG_TCH_09–14 |
| Menu người dùng + «Thông tin tài khoản» | HKG_TCH_15, 16 |
| Chuông: huy hiệu, danh sách, đã đọc, đánh dấu tất cả | HKG_TCH_17–26 |
| Mục «Tải ứng dụng» | HKG_TCH_28 |
| Bố cục, bàn phím Tab, F5, thu nhỏ / zoom | HKG_TCH_29–31 |

### Ranh giới với sheet khác

- Đăng nhập, đăng xuất, hết phiên → `HKG_DN_`; ở đây chỉ mở menu người dùng và thấy mục Đăng xuất (HKG_TCH_15).
- Route trái quyền (mở URL màn quản trị, trang trắng) → `HKG_PQ_`; ở đây chỉ kiểm mục hiện trên menu.
- Quyền vào form phiên và hiển thị lưới Phiên họp → `HKG_TSP_`, `HKG_DSP_`; lối vào phiên từ Trang chủ cùng đích với HKG_MC_01; tạo / Công bố phiên → HKG_VDP_08, 09; hủy phiên → HKG_VDP_29; múi giờ → HKG_TSP_77.
- XSS tiêu đề phiên ở lưới, form, panel → HKG_TSP_150; ở đây chỉ phần thẻ Trang chủ và chuông (HKG_TCH_27).
- Lịch cá nhân / đơn vị (lưới lịch) → `HKG_LH_`.

### Đề xuất GỘP / BỎ

- GỘP: bốn alias `thu_ky`, `ho_tro`, `nguoi_duyet_tl`, `nguoi_uy_quyen` vào một lá HKG_TCH_13 (cùng menu chung).
- GỘP: kiểm từng mục menu trái bằng một lá HKG_TCH_14 (một vòng bấm, chép URL từng mục).
- BỎ: kiểm riêng thứ tự và chữ của từng widget Trang chủ — khảo sát wave 7 (2026-10-09) đã thấy các khối (lời chào, ô thống kê, hôm nay / sắp tới, Lối tắt) nhưng chưa có spec nghiệp vụ cho từng khối; vẫn gom vào HKG_TCH_01, 03, 08, 29 và Q-HKG-237 (đã thu hẹp), không tách lá (giữ số lá, R-53).
- BỎ: nhập chuỗi dài / emoji vào tiêu đề để xem thẻ Trang chủ — đã phủ ở form phiên (`HKG_TSP_`), thẻ Trang chủ chỉ giữ XSS (HKG_TCH_27).

### Ngoài phạm vi

- Vai trò chưa có tài khoản (khách mời, quản trị cuộc họp, chuẩn bị tài liệu) — Q-HKG-01.
- Thông báo đẩy trên app mobile (Figma mobile chỉ tham khảo) và gửi Email mời (D-30: không bật «Gửi Email» trong batch).
- Đổi mật khẩu, sửa thông tin tài khoản — spec không có; `/Account/Manage` đang 500 (IMPACT §3) chỉ ghi nhận ở HKG_TCH_16.
- Tải nặng / nhiều thông báo hàng loạt để thử giới hạn chuông — cần đồng ý rõ ràng.
- Vai trò `nguoi_duyet_tl` không thấy phiên trên Trang chủ (IMPACT §5.1) dùng làm nguồn «Trang chủ rỗng» ở HKG_TCH_08, không có lá riêng.
