## Sheet 08 · Giấy mời & Email (`HKG_GME_`)

Nguồn: spec `CHGES_1–150` (Cấu hình gửi Email) · `BMTPH_1–111` (Giấy mời) · khảo sát `results/survey-wave6-2026-10-08T11-42-46/BAO-CAO-KHAO-SAT.md` §1–2.
Cổng 2 — QA ủy quyền theo D-30 (gộp rich text email theo nhóm công cụ; dòng Fail / Untest của spec vẫn thành lá).

### Business rule

| Mã | Nội dung | Nguồn |
|---|---|---|
| BR-01 | Khối «Giấy mời» nằm ở form phiên (tab «Thông tin phiên họp»): Tạo mới giấy mời · Tải lên giấy mời · tìm theo tên · bảng Tiêu đề · Hành động | BMTPH_1–7 · Observed KS §1 |
| BR-02 | Thêm / xóa giấy mời chỉ có hiệu lực khi Lưu phiên; «Đóng» hoặc tải lại trang không Lưu thì bỏ | BMTPH_34–37, BMTPH_55–56 |
| BR-03 | Tạo mới bằng trình soạn: «Lưu» → popup «Thông tin giấy mời», «Tên giấy mời *» bắt buộc | BMTPH_44–54 · Observed |
| BR-04 | «Cập nhật thông tin» cần đã chọn biểu mẫu; chưa chọn → «Vui lòng chọn biểu mẫu giấy mời!»; đã chọn → popup «Xác nhận cập nhật biểu mẫu» | BMTPH_50–53 |
| BR-05 | Chỉ giấy mời Word mới sửa nội dung được | BMTPH_57 |
| BR-06 | Tải lên: đuôi doc, docx, xlsx, pdf, pptx, txt, png, jpg, jpeg (UI thêm ppt), tối đa 50MB; ngoài danh sách → «Không đúng định dạng cho phép: …» | BMTPH_78–80, 110 · Observed |
| BR-07 | Tệp chọn vào «File chờ xác nhận (n)» (Xem · Tải xuống · Xóa), chỉ lên máy chủ khi «Xác nhận» | BMTPH_65–68 · Observed |
| BR-08 | Có thể chọn giấy mời từ thư viện tài liệu; đuôi không cho → chặn | BMTPH_69–71, 78, 111 |
| BR-09 | Xem trước toàn màn: tải về, toàn màn hình, < > khi nhiều giấy mời, công cụ ảnh | BMTPH_82–99 |
| BR-10 | Xóa giấy mời có popup xác nhận; Hủy giữ nguyên | BMTPH_101–103 |
| BR-11 | Thành phần phiên xem / tải giấy mời ở màn chờ | Observed KS §1 |
| BR-12 | Công tắc «Gửi Email»: Tắt ẩn trường email; Bật hiện Tiêu đề email (bắt buộc — trống / khoảng trắng → «Vui lòng không bỏ trống trường tiêu đề!»), Chọn mẫu email, trình soạn nội dung | CHGES_2, 15–16 |
| BR-13 | Chọn mẫu: thay tiêu đề + nội dung; chọn lại thì bỏ chọn; tìm không phân biệt HOA-thường; rỗng → «Không tìm thấy mẫu email» | CHGES_23–43 |
| BR-14 | Trình soạn nội dung email: mặc định Times New Roman, cỡ 13, căn trái; bộ công cụ định dạng | CHGES_44–148 |
| BR-15 | Không Lưu phiên khi «Gửi Email» Bật trừ case cố ý kiểm gửi mail có hộp thư test | Brief w6 · Q-HKG-25 |
| BR-17 | «Cập nhật thông tin» với biểu mẫu có trường tự động điền Thời gian bắt đầu, Thời gian kết thúc, Chủ trì, Thư ký, Tất cả nội dung họp của phiên; đổi thông tin phiên rồi cập nhật lại thì giấy mời theo giá trị mới | BMTPH_53–54, 72–73 |
| BR-16 | Sao chép phiên chép tất cả trừ Tiêu đề và phiếu | D-20 |

**Bảng quyết định — công tắc «Gửi Email» × hành động (BR-12, BR-15)**

| Công tắc | Tiêu đề email | Hành động | Kết quả | Lá |
|---|---|---|---|---|
| Tắt | — | Lưu | Lưu, không trường email | HKG_GME_97, HKG_GME_98 |
| Bật | trống / khoảng trắng | Lưu | chặn, «Vui lòng không bỏ trống trường tiêu đề!» (CHGES_16) | HKG_GME_102 |
| Bật | hợp lệ | Lưu | lưu + (có thể) gửi mail — cần hộp thư test, thiếu → Blocked | HKG_GME_103–105, HKG_GME_108, HKG_GME_109, HKG_GME_111 |
| Bật | hợp lệ | Đóng không Lưu | không lưu ngầm | HKG_GME_110 |

**Bảng quyết định — trình soạn × biểu mẫu (BR-04)**

| Đã chọn biểu mẫu | Bấm «Cập nhật thông tin» | Popup | Kết quả | Lá |
|---|---|---|---|---|
| Không | có | — | «Vui lòng chọn biểu mẫu giấy mời!» | HKG_GME_23 |
| Có | có | Xác nhận | điền 5 trường tự động của phiên (BMTPH_53) | HKG_GME_25, HKG_GME_27, HKG_GME_43, HKG_GME_155 |
| Có | có | Hủy | giữ nguyên | HKG_GME_26 |

### Cây

{{TREE}}

### Ma trận kỹ thuật

{{TECH}}

### Bảng happy path

| Bước | Lá |
|---|---|
| admin_A mở form phiên, thấy khối Giấy mời + Email | HKG_GME_01 |
| Tạo giấy mời bằng trình soạn → Lưu phiên | HKG_GME_28 |
| Tải lên .docx → Xác nhận → Lưu phiên | HKG_GME_51 |
| Tìm giấy mời theo tên | HKG_GME_09 |
| Sửa nội dung giấy mời → Lưu | HKG_GME_42 |
| Xem trước giấy mời | HKG_GME_76 |
| Xóa 1 trong 2 giấy mời → Lưu | HKG_GME_85 |
| thanh_vien thấy giấy mời ở màn chờ | HKG_GME_90 |
| Bật Gửi Email → chọn mẫu | HKG_GME_113 |
| Bật Gửi Email, chọn mẫu, sửa → Lưu, hộp thư test nhận mail (Blocked nếu thiếu hộp thư) | HKG_GME_109 |

### Ma trận control

| Control | Loại | Mục checklist đã phủ | Lá |
|---|---|---|---|
| Nút «Tạo mới giấy mời» | button | 10 (bấm, mở đúng màn) | HKG_GME_14 |
| Trình soạn giấy mời (DocumentEditor) | rich text / editor | 15 (nhãn, công cụ, Undo/Redo, chèn, xuất) | HKG_GME_14–22, HKG_GME_40–41 |
| «Mở biểu mẫu» / «Cập nhật thông tin» | button + popup | 10, 18 (popup xác nhận, Hủy) | HKG_GME_23–27, HKG_GME_43 |
| Ô «Tên giấy mời *» | text input | 1 (trống, khoảng trắng, đặc biệt, trim, trùng, độ dài) | HKG_GME_34–39, HKG_GME_47–48 |
| Nút «Tải lên giấy mời» / modal | upload | 12 (đuôi hợp lệ / không, hoa, kép, đổi đuôi, 0 byte, biên 50MB, nhiều tệp, kéo-thả, tên đặc biệt) | HKG_GME_50–72 |
| «Chọn từ thư viện tài liệu» | picker | 12, 14 | HKG_GME_73–75 |
| Ô «Tìm kiếm theo tên giấy mời» | search | 2.6 (đầy đủ, chuỗi con, không có, HOA-thường, ký tự đặc biệt) | HKG_GME_09–13 |
| Bảng giấy mời | grid | 8 (dòng, rỗng, nhiều dòng) | HKG_GME_07–08, HKG_GME_11 |
| Icon «Xem» / dialog xem trước | viewer | 13.1 | HKG_GME_76–83 |
| Icon «Tải xuống» | button | 10 | HKG_GME_84 |
| Icon «Xóa» + popup | button + popup | 18 (xác nhận, Hủy, X, Esc) | HKG_GME_85–87 |
| «Sửa tên giấy mời» | inline edit | 1 | HKG_GME_47–49 |
| «Thêm vào thư viện cá nhân» | button | 10 | HKG_GME_88–89 |
| Công tắc «Gửi Email» | toggle | 11 (Tắt / Bật, đổi qua lại, Lưu) | HKG_GME_97–98 |
| Ô «Tiêu đề email» | text input | 1 (ký tự, trống, trim, HTML, trùng, emoji, độ dài) | HKG_GME_101–108, HKG_GME_116 |
| «Chọn mẫu email» / sidebar | picker + search | 2.6, 14 | HKG_GME_112–123 |
| Trình soạn nội dung email | rich text | 15 (gộp theo nhóm công cụ — D-30) | HKG_GME_124–141 |
| Màn chờ: «Xem giấy mời» · «Tải giấy mời» | button | 10, 19 (quyền) | HKG_GME_90–96 |

### Ranh giới với sheet khác

- **TSP_08** (wave 2 — Lưu phiên happy) và **TSP_10** (Lưu khi Gửi Email bật + tiêu đề): không lặp; HKG_GME_102, HKG_GME_109 chỉ kiểm phần của khối Email.
- **TSP_110–111** (Gửi Email × Tiêu đề email ở form Thêm mới): không lặp; sheet này kiểm ở form Sửa phiên.
- **TSP_160** (giấy mời trong luồng gửi duyệt): không lặp — chỉ trỏ ID.
- **MC_19** (wave 3 — màn chờ tổng): không lặp; màn chờ xem / tải giấy mời của thanh_vien thuộc sheet này (HKG_GME_90–96).
- Thư viện tài liệu (sheet TVT): sheet này chỉ dùng thư viện làm nguồn chọn giấy mời và đích «Thêm vào thư viện cá nhân»; CRUD thư viện thuộc TVT.
- Sao chép phiên (D-20): chỉ kiểm phần giấy mời được chép (HKG_GME_147).

### Đề xuất GỘP / BỎ

- **Đã gộp (D-30):** CHGES_44–148 (trình soạn nội dung email, ~105 dòng) → 18 lá HKG_GME_124–141 theo nhóm công cụ: mặc định (CHGES_44–50) · kiểu văn bản (51–58) · phông / cỡ (59–66) · đậm / nghiêng / gạch (67–78) · màu (79–86) · căn lề / thụt (87–96) · đầu dòng (97–104) · đánh số (105–110) · hoàn tác (111–112) · ảnh (113–118) · bảng (114) · liên kết (119–124) · cắt / dán (125–130) · xóa định dạng (131–132) · tìm / thay / In (133–140) · Mã HTML (141–146) · độ dài (147–148). CHGES_114 (từng Fail) giữ lá riêng HKG_GME_134.
- **Đã gộp:** BMTPH_78–79 (6 đuôi tài liệu) → HKG_GME_52; 3 đuôi ảnh → HKG_GME_53; BMTPH_87–92 (xem từng định dạng) → HKG_GME_79; Bookmark / TOC / Find → HKG_GME_22.
- **Đã gộp:** tìm mẫu email trim / có dấu / Ctrl+V (CHGES_36–38) → HKG_GME_120.
- **Bổ sung sau review Jordan W6 (UC-13):** chèn icon email CHGES_117–118 → HKG_GME_152 · mở lại sidebar mẫu CHGES_34 → HKG_GME_153 · F5 trước Lưu phiên BMTPH_35, 56 → HKG_GME_154 · cập nhật thông tin sau khi đổi phiên BMTPH_73 → HKG_GME_155. Chọn mẫu → «Đóng» (CHGES_31) phủ bằng HKG_GME_114; thanh_vien mở thẳng URL form Sửa phủ bằng HKG_GME_03.
- **Bỏ:** BMTPH_8–32 (mục sửa tên trong spec để trống) — không có nội dung để thiết kế; sửa tên phủ bằng HKG_GME_47–49 theo UI.

### Ngoài phạm vi

- Gửi mail thật khi Lưu với «Gửi Email» Bật: cần hộp thư test và QA đồng ý (Q-HKG-25) — các lá Lưu khi Bật (HKG_GME_103–105, HKG_GME_108, HKG_GME_109, HKG_GME_111) Blocked nếu thiếu.
- Quản lý biểu mẫu giấy mời và mẫu email (tạo / sửa / xóa): màn không có trên menu iMeeting (Q-HKG-45, Q-HKG-38) — sheet này chỉ dùng dữ liệu có sẵn.
- Comment / chỉnh sửa ở chế độ toàn màn hình (BMTPH_97–99 [Pending]) — chỉ ghi nhận ở HKG_GME_82.
- Cấu hình gửi SMS — không có trên UI (HKG_GME_151, Q-HKG-198).
- Lane `security` (HKG_GME_142–146) chỉ chạy khi người dùng gọi tên lane trong lượt chạy.
