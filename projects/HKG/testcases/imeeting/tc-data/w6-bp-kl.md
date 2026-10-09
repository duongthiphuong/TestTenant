## Sheet 17 · Kết luận (`HKG_KL_`)

Nguồn: report khách «(Tham dự) Kết luận» KL_1–154 (viết cho UI cũ — lệch UI iMeeting ghi «Spec mismatch») · ma trận quyền «Thao tác cho màn hình tham gia» dòng 75–79 (Xem = Chủ trì, Thư kí, Cá nhân / Đơn vị / Nhóm tham gia, Khách mời; Thêm / Sửa / Xóa = Chủ trì, Thư kí) · khảo sát `results/survey-wave6-2026-10-08T11-42-46/BAO-CAO-KHAO-SAT.md` §4, §6, §7.1 (nhãn ghi `[Observed KS 2026-10-08]`) · D-17, D-19, D-29, D-30.
Màn: phòng họp › thanh công cụ đáy icon Điều hành (aria-label «solution») › panel Điều hành › tab «Kết luận». Khảo sát chỉ thấy bằng `chu_tri` khi phiên còn «Công bố»; **chưa quan sát** nút lưu / sửa / xóa kết luận, popup «Tạo văn bản kết luận», nơi người dự xem kết luận → mọi nhãn đó kèm câu dự phòng (R-75) và case gốc (HKG_KL_11 tạo · HKG_KL_28 sửa · HKG_KL_33 xóa · HKG_KL_56 popup · HKG_KL_57 lưu văn bản).
Cổng 2 — QA ủy quyền theo D-30; cổng nghiệp vụ vẫn giữ (PENDING / Blocked), không log bug (H-02).
Dữ liệu: mỗi case dựng phiên `QA-AUTOTEST <MÃ> <RUN_ID> Phiên` Công bố hôm nay (giờ bắt đầu = hiện tại + 10 phút, có `ND1 QA`, `ND2 QA`), kết luận / văn bản `QA-AUTOTEST <MÃ> <RUN_ID> <hậu tố>`; sau case: xóa kết luận và văn bản → thư viện (nếu văn bản có thể vào thư viện, R-74) → phiếu (HKG_KL_59) → `DON_PHIEN`, đọc lại 0 dòng (D-01, D-02). Case cần «Đang diễn ra» hoặc người dự vào phòng gắn `L02` (L-02, ADO #7982) và kết thúc phiên trước khi xóa (`SC3_CHAY`). Nhóm trình soạn KL_RT (HKG_KL_71…87) dùng chung một phiên: HKG_KL_71 dựng, HKG_KL_87 dọn, các case giữa chỉ soạn thử rồi Hủy (R-69).
Helper riêng: `tc-data/kl-chung.js`. Nguồn TC: `kl-a.js` (01–48) · `kl-b.js` (49–96) · `kl.js` gộp.

### Business rule

| Mã | Nội dung | Nguồn |
|---|---|---|
| BR-01 | Tab «Kết luận» nằm trong panel Điều hành của phòng họp, cạnh tab «Diễn biến» | Observed KS §4 · §6 |
| BR-02 | Thanh tab có «Lọc kết luận», «Tạo văn bản kết luận», «Tạo kết luận»; select «Chọn biểu mẫu văn bản kết luận», «Nội dung: <tiêu đề phiên>»; ô «Tìm kiếm kết luận»; ô nhập placeholder «Nhập kết luận...» | Observed KS §4 · KL_1, KL_4 |
| BR-03 | Xem kết luận: Chủ trì, Thư kí, Cá nhân / Đơn vị / Nhóm tham gia, Khách mời. Thêm / Sửa / Xóa: Chủ trì, Thư kí. Người hỗ trợ: KL_2 cho xem, ma trận không liệt kê | Ma trận dòng 75–79 · KL_1–2 · Q-HKG-208 |
| BR-04 | Nội dung kết luận bắt buộc; chỉ khoảng trắng coi như trống; cắt khoảng trắng đầu / cuối | KL_19, KL_25 |
| BR-05 | Nội dung nhận chữ có dấu, số, ký tự đặc biệt, thẻ HTML hiện dạng chữ; cho phép trùng; «không giới hạn» độ dài (không có ngưỡng — ⊘0) | KL_20–27 · Q-HKG-117 |
| BR-06 | Kết luận gắn theo phiên hoặc nội dung đang chọn ở select «Nội dung»; lưu xong hiện ở danh sách | KL_16, KL_37 |
| BR-07 | Sửa / xóa kết luận; xóa xong người tham gia không còn thấy | KL_38–39 |
| BR-08 | Tìm theo nội dung: không phân biệt HOA / thường, cắt khoảng trắng, ký tự đặc biệt không lỗi; không có kết quả → «Không có giá trị hợp lệ» | KL_6–13, KL_28–31 · Q-HKG-107 |
| BR-09 | Lọc theo nội dung, spec cho chọn nhiều; spec mặc định «Không có» nhưng UI mặc định là phiên | KL_14–17, KL_32–34 · Observed KS §4 |
| BR-10 | «Tạo văn bản kết luận» mở mẫu có Tiêu đề, Thành phần tham dự, Nội dung, Biểu quyết (nếu có); lưu, sửa, xóa (popup «Xác nhận xóa <tên>?»), tải xuống, xuất PDF | KL_40–47 · Q-HKG-50 |
| BR-11 | Mở tab hiện toast «Không thể tải danh sách biểu mẫu»; nguồn biểu mẫu chưa rõ | Observed KS §4, §7.1 · Q-HKG-207 |
| BR-12 | Trình soạn văn bản: kiểu văn bản, phông (Times New Roman), cỡ 13, B/I/U, căn lề, thụt lề, danh sách, ảnh, bảng 10 × 10, liên kết, màu, cắt / dán, xóa định dạng (cỡ 12), tìm / thay, in, Mã HTML; nhiều dòng «Thư viện ko hỗ trợ» | KL_48–152 · Q-HKG-209 |
| BR-13 | Kết luận / văn bản không được chạy script | KL_153–154 |
| BR-14 | Tạo / sửa / xóa kết luận khi phiên còn Công bố và sau khi kết thúc — chưa ai chốt | Q-HKG-206 |

Bảng quyết định — vai trò × thao tác (ma trận dòng 75–79; ô «?» = PENDING):

| Vai trò | Xem | Tạo kết luận / văn bản | Sửa | Xóa | Lá UI | Lá API |
|---|---|---|---|---|---|---|
| chu_tri | có | có | có | có | HKG_KL_01, 11, 28, 33 | — |
| thu_ky | có | có | ? với kết luận của chu_tri | ? với kết luận của chu_tri | HKG_KL_02, 31, 36 | — |
| thanh_vien | có | không | không | không | HKG_KL_03, 35, 70 | HKG_KL_93, 94, 95 |
| ho_tro | ? | không | không | không | HKG_KL_04 | HKG_KL_96 |
| Khách mời | có | không | không | không | HKG_KL_05 | — |

### Cây

{{TREE}}

### Ma trận kỹ thuật

{{TECH}}

### Bảng happy path

| Bước | Lá |
|---|---|
| chu_tri vào phòng phiên Công bố → tab «Kết luận» | HKG_KL_01 |
| Tạo kết luận, F5 vẫn còn | HKG_KL_11 |
| Sửa kết luận | HKG_KL_28 |
| Xóa kết luận | HKG_KL_33 |
| Tìm theo từ khóa | HKG_KL_38 |
| Lọc theo ND1 | HKG_KL_50 |
| Mở popup văn bản kết luận | HKG_KL_56 |
| Lưu văn bản kết luận | HKG_KL_57 |
| Xóa văn bản kết luận | HKG_KL_65 |

### Ma trận control

| Control | Loại | Mục checklist đã phủ | Lá |
|---|---|---|---|
| Tab «Kết luận» (icon Điều hành) | Tab / lối vào | quyền theo vai trò, hiển thị, zoom, chính tả | HKG_KL_01–07 |
| Danh sách kết luận | Lưới / danh sách | căn lề, hover, thứ tự, rỗng | HKG_KL_08, 10 |
| Ô «Nhập kết luận...» + nút lưu | Textarea | bắt buộc, khoảng trắng, có dấu, số, ký tự đặc biệt, HTML, trim, dán, trùng, nhiều dòng, emoji, độ dài (⊘0), double-submit, XSS | HKG_KL_11–27, 90 |
| Nút sửa trên dòng | Button | sửa đúng, sửa trống, Hủy / Esc, quyền thư ký, đồng thời, API trái quyền | HKG_KL_28–32, 94 |
| Nút xóa trên dòng + hộp xác nhận | Button / confirm | xóa đúng, Hủy, người xem không còn thấy, quyền thư ký, API trái quyền | HKG_KL_33–36, 95 |
| Ô «Tìm kiếm kết luận» | Search | trống, đúng, HOA / thường, không dấu, ký tự đặc biệt, trim, bộ gõ, dán, không kết quả, tên nội dung / phiên, xóa từ khóa, F5, XSS | HKG_KL_37–48, 91 |
| Select «Nội dung: …» / nút «Lọc kết luận» | Select | danh sách mục, chọn một, chọn nhiều, mục rỗng, kết hợp từ khóa, bỏ lọc, F5 | HKG_KL_12, 49–55 |
| Select «Chọn biểu mẫu văn bản kết luận» | Select | danh sách, toast lỗi tải, tạo theo biểu mẫu | HKG_KL_09, 58 |
| Nút «Tạo văn bản kết luận» + popup | Button / modal | nội dung mẫu, có / không phiếu, thời gian, Hủy / X, tên trống, lưu, sửa | HKG_KL_56–64 |
| Nút xóa văn bản + popup «Xác nhận xóa <tên>?» | Confirm | xác nhận, Hủy, X / Esc / bấm ngoài | HKG_KL_65–67 |
| Tải xuống / Xuất PDF | Button | file mở được, nội dung khớp | HKG_KL_68–69 |
| Trình soạn văn bản kết luận | Rich text | 16 nhóm công cụ (gộp D-30), Mã HTML, XSS qua HTML | HKG_KL_71–87, 92 |

### Ranh giới với sheet khác

- Tab «Diễn biến» cùng panel Điều hành thuộc sheet Diễn biến phiên (wave 3 `dbp` / `dhp`) — sheet này không lặp.
- Vào phòng trái phép (người không thuộc phiên) đã phủ ở wave 3; sheet này chỉ kiểm quyền thao tác trên kết luận của người đã vào phòng.
- Phiếu biểu quyết gắn phiên dựng bằng thao tác của sheet Phiếu (`PL_PHIEN`, wave 5) — HKG_KL_59 chỉ đọc mục Biểu quyết trên văn bản.
- Thư viện tài liệu (sheet 20 `tvt`): văn bản kết luận có vào thư viện hay không chỉ ghi nhận (HKG_KL_57); dọn thư viện dùng `DON_THU_VIEN`.
- Giấy mời dùng cùng trình soạn (Syncfusion) — định dạng mặc định giấy mời chỉ dùng làm đối chiếu ở Q-HKG-209.

### Đề xuất GỘP / BỎ

Đã áp theo D-30:
- Rich text KL_48–152 gộp theo nhóm công cụ vào 17 lá HKG_KL_71–87 (mỗi lá ghi dải mã KL trong cột ref): soạn / hoàn tác HKG_KL_71 (KL_48, 100–102) · kiểu văn bản HKG_KL_72 (KL_49–50) · phông HKG_KL_73 (KL_51–53) · cỡ HKG_KL_74 (KL_54–56) · B/I/U HKG_KL_75 (KL_57–74) · căn lề, thụt lề HKG_KL_76 (KL_75–88, 90, 93–94, 96, 99) · danh sách HKG_KL_77 (KL_104–105, 108, 110–111, 114) · ảnh HKG_KL_78 (KL_116) · bảng HKG_KL_79 (KL_118–120) · liên kết HKG_KL_80 (KL_123–125) · màu HKG_KL_81 (KL_126–131) · cắt / dán HKG_KL_82 (KL_132–134, 137–142) · xóa định dạng HKG_KL_83 (KL_135–136) · tìm / thay HKG_KL_84 (KL_143–147, 149–150) · in HKG_KL_85 (KL_148) · Mã HTML HKG_KL_86 (KL_151–152).
- Mọi dòng «[Untest] Thư viện ko hỗ trợ» (KL_89, 91, 92, 95, 97, 98, 103, 106, 107, 109, 112, 113, 115, 117, 121, 122) gộp một lá ghi nhận HKG_KL_87.
- KL_41–43 (văn bản theo loại phiên) gộp vào cặp có / không phiếu HKG_KL_59–60; KL_46–47 (X / Esc / bấm ngoài) gộp HKG_KL_67.
- Tìm ký tự đặc biệt KL_10 gộp 4 giá trị thăm dò vào HKG_KL_41 (tìm không chặn lưu, R-51 không áp).
- Không đề xuất BỎ thêm.

### Ngoài phạm vi

- Tạo công việc / Giao việc từ kết luận: «chưa ưu tiên» (D-17); khảo sát không thấy control trên tab nên D-19 không kích hoạt.
- Tài khoản khách mời: chưa có (Q-HKG-01) — HKG_KL_05 viết sẵn, Blocked tới khi có.
- Hiệu năng tab khi phiên có nhiều kết luận — không có ngưỡng, không chạy tải lên server dùng chung.
- Nội dung chi tiết từng biểu mẫu văn bản kết luận — chờ Q-HKG-207 xác định nguồn biểu mẫu.
