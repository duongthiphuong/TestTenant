## Sheet 11 · Sơ đồ chỗ ngồi (`HKG_SDC_`)

Nguồn: spec `C:\Users\PCTEST\AppData\Local\Temp\w6-spec-sdc.md` gồm hai report của khách (UI cũ) · khảo sát `results/survey-wave6-2026-10-08T11-42-46/BAO-CAO-KHAO-SAT.md` §3.
Quy ước ref trong ghi chú lá: `SĐCN-CH_n` = «(Cấu hình phiên họp) Sơ đồ chỗ ngồi» (SĐCN_1–122) · `SĐCN-TD_n` = «(Tham dự) Sơ đồ chỗ ngồi» (SĐCN_1–127). Hai report cùng đánh số `SĐCN_n` nên phải thêm tiền tố để không nhầm.
Cổng 2 — QA ủy quyền theo D-30. Dữ liệu theo D-30 mục 6: mỗi case tự tạo phòng `QA-AUTOTEST <MÃ> <RUN_ID> Phòng` (có / không ảnh, ảnh lấy từ `shared/upload-fixtures/data/`) + phiên `QA-AUTOTEST <MÃ> <RUN_ID> Phiên` dùng phòng đó; sau case xóa phiên rồi xóa phòng, đọc lại. Không sửa phòng dùng chung.
Helper riêng của sheet: `tc-data/sdc-chung.js` (tạo / dọn phòng, mở popup, vào phòng).

### Business rule

| Mã | Nội dung | Nguồn |
|---|---|---|
| BR-01 | Người tạo phiên (admin_A), Chủ trì, Thư ký được sắp xếp chỗ ngồi; người tham dự, Hỗ trợ, Khách mời chỉ xem | SĐCN-CH_1–6 · SĐCN-TD_1–2 |
| BR-02 | Lối vào ở form phiên: tab «Sơ đồ chỗ ngồi» → «Chọn sơ đồ phòng họp» → popup «Sắp xếp chỗ ngồi» | SĐCN-CH_7, 11 · Observed KS §3 |
| BR-03 | Lối vào trong phòng: panel Thành phần tham dự → nút «Sơ đồ chỗ ngồi» (chu_tri vào được khi phiên Công bố) | SĐCN-TD_1 · Observed KS §3 |
| BR-04 | Popup có thống kê «Tổng | Đã xếp chỗ | Chưa xếp chỗ», hai danh sách (chưa xếp / đã xếp), ô tìm, lọc vai trò, Lưu · Hủy | SĐCN-CH_11 · SĐCN-TD_4–6 · Observed |
| BR-05 | Ảnh sơ đồ lấy từ ảnh của phòng gán cho phiên; chọn đúng 1 ảnh rồi «Xác nhận»; phòng chưa có ảnh → «Phòng họp chưa được cấu hình sơ đồ» | SĐCN-CH_17–22, 107 · SĐCN-TD_13–16 · Observed |
| BR-06 | Người có quyền quản lý phòng họp thấy «Quản lý phòng họp» trong popup chọn sơ đồ; người không có quyền thì không thấy | SĐCN-CH_5, 23 · SĐCN-TD_17–19 |
| BR-07 | Xếp chỗ: tick một / nhiều / «Chọn tất cả» → «Thêm vào sơ đồ phòng họp»; nút chỉ hiện khi đã tick | SĐCN-CH_73–77 · SĐCN-TD_117–118 |
| BR-08 | Bỏ chỗ: tick ở danh sách đã xếp → «Bỏ chọn khỏi sơ đồ phòng họp», «Bỏ chọn tất cả», hoặc icon X trên avatar | SĐCN-CH_90–93, 116 · SĐCN-TD_119–121 |
| BR-09 | Tìm theo tên (icon hoặc Enter, tìm từ cuối, cắt khoảng trắng, không phân biệt HOA-thường); không có → «Không có dữ liệu phù hợp» | SĐCN-CH_78–84, 94–100 · SĐCN-TD_82–103 |
| BR-10 | Lọc vai trò mặc định «Lọc tất cả»; chọn được nhiều vai trò (Chủ trì, Thư ký, Người tham gia, Khách mời, Hỗ trợ) | SĐCN-CH_85–86, 101–102 · SĐCN-TD_91–94, 105–108 |
| BR-11 | «Lưu» popup chỉ lưu tạm — phải Lưu phiên mới ghi; Hủy / X / F5 / Đóng form không Lưu thì bỏ | SĐCN-CH_104–113, 118–122 |
| BR-12 | Sửa sơ đồ đã lưu: đổi chỗ, thêm người mới vào phiên rồi xếp, bỏ người | SĐCN-CH_114–117 · SĐCN-TD_104 |
| BR-13 | Đổi ảnh sơ đồ khi đã xếp: người đã gán giữ chỗ (khách ghi Fail ở UI cũ) | SĐCN-TD_109 |
| BR-14 | Sơ đồ theo nội dung: mặc định hiện sơ đồ phiên; ô chọn phiên / nội dung chọn 1; nội dung có «Đồng bộ từ phiên họp» | SĐCN-CH_9 · SĐCN-TD_7–12 |
| BR-15 | Sao chép phiên chép tất cả trừ Tiêu đề và phiếu → sơ đồ được chép | SĐCN-CH_103 · D-20 |
| BR-16 | Trong phòng: thay đổi kích thước (vừa màn hình / full màn hình) và xoay 180° không làm lệch avatar | SĐCN-TD_77–81 |
| BR-17 | Chỉ định phát biểu từ sơ đồ (phase 2): chỉ người đã điểm danh; Nội dung bắt buộc | SĐCN-TD_63–76, 122–127 · Q-HKG-16 |
| BR-18 | Chữ trên giao diện phải đúng chính tả — «Thư kí» là sai | D-29 · Observed KS §3 |

**Bảng quyết định — vai trò × lối vào × quyền sắp xếp (BR-01, BR-03, BR-06)**

| Vai trò | Lối vào | Sắp xếp được | «Quản lý phòng họp» | Lá |
|---|---|---|---|---|
| admin_A (người tạo phiên) | form phiên | có | có | HKG_SDC_01, HKG_SDC_08 |
| chu_tri | trong phòng | có | không | HKG_SDC_02, HKG_SDC_09 |
| thu_ky | trong phòng (L-02) | có | — | HKG_SDC_03 |
| thanh_vien | trong phòng (L-02); không vào form phiên | không | — | HKG_SDC_04, HKG_SDC_07, HKG_SDC_11 |
| ho_tro | trong phòng (L-02) | không | — | HKG_SDC_05 |
| Khách mời | trong phòng | không | — | HKG_SDC_06 (Blocked Q-HKG-01) |
| Chỉ quyền Quản lý phòng họp | Phòng họp | không có lối vào sơ đồ phiên | — | HKG_SDC_10 (Blocked Q-HKG-167) |
| Người ngoài phiên (API) | — | không đọc được | — | HKG_SDC_12 |

**Bảng quyết định — Lưu popup × Lưu phiên (BR-11)**

| Popup | Form phiên | Kết quả khi mở lại | Lá |
|---|---|---|---|
| Lưu | Lưu | giữ sơ đồ | HKG_SDC_80, HKG_SDC_81, HKG_SDC_82 |
| Hủy / X / F5 | Lưu | không có sơ đồ | HKG_SDC_85, HKG_SDC_86, HKG_SDC_87 |
| Lưu | Đóng / X (không Lưu) | không có sơ đồ | HKG_SDC_88, HKG_SDC_89 |
| Sửa → Hủy / X | — | giữ bản cũ | HKG_SDC_94 |
| Sửa → Lưu | Đóng (không Lưu) | giữ bản cũ | HKG_SDC_95 |

### Cây

{{TREE}}

### Ma trận kỹ thuật

{{TECH}}

### Bảng happy path

| Bước | Lá |
|---|---|
| admin_A mở tab «Sơ đồ chỗ ngồi» → popup «Sắp xếp chỗ ngồi» | HKG_SDC_01 |
| Chọn ảnh sơ đồ của phòng → «Xác nhận» | HKG_SDC_20 |
| Tick một người → «Thêm vào sơ đồ phòng họp» | HKG_SDC_43 |
| «Chọn tất cả» → Thêm | HKG_SDC_46 |
| Lưu popup → Lưu phiên → mở lại giữ sơ đồ | HKG_SDC_80 |
| Đổi chỗ / thêm người / bỏ người → Lưu | HKG_SDC_90, HKG_SDC_91, HKG_SDC_92 |
| chu_tri mở sơ đồ trong phòng, thấy đồng bộ với form phiên | HKG_SDC_106, HKG_SDC_107 |

### Ma trận control

| Control | Loại | Mục checklist đã phủ | Lá |
|---|---|---|---|
| Tab «Sơ đồ chỗ ngồi» · nút «Chọn sơ đồ phòng họp» | tab + button | 10 (bấm, mở đúng màn) | HKG_SDC_01, HKG_SDC_13 |
| Popup «Sắp xếp chỗ ngồi» | modal | 1, 14, 18 (giao diện, zoom, Tab / Esc / bấm ngoài, chính tả) | HKG_SDC_14–18 |
| Popup «Chọn sơ đồ phòng họp» | picker ảnh | 10, 14 (rỗng, 1 ảnh, 2 ảnh, đóng, Xác nhận khi chưa chọn) | HKG_SDC_19–25 |
| Nút «Quản lý phòng họp» + form phòng | button + form | 1, 12 (thông báo riêng; chi tiết trường trỏ HKG_PH_) | HKG_SDC_26–40 |
| «Danh sách chưa xếp chỗ» + «Chọn tất cả» + ô chọn | list + checkbox | 8, 9 (mặc định, cuộn, chọn 1 / nhiều / tất cả) | HKG_SDC_41–46 |
| Nút «Thêm vào sơ đồ phòng họp» | button | 10 (hiện / ẩn theo tick) | HKG_SDC_43–44, HKG_SDC_48 |
| Kéo-thả người / avatar | drag & drop | 16 (thả lên ảnh, đổi chỗ) | HKG_SDC_47, HKG_SDC_90 |
| «Danh sách đã xếp chỗ» + «Bỏ chọn tất cả» + «Bỏ chọn khỏi sơ đồ phòng họp» | list + button | 8, 9, 10 | HKG_SDC_63–66 |
| Icon X trên avatar | button | 10 | HKG_SDC_67, HKG_SDC_92 |
| Ô «Tìm kiếm theo tên» (hai danh sách) | search | 2.6 (đầy đủ, Enter, từ cuối, không có, trim, HOA-thường, không dấu, ký tự đặc biệt, XSS) | HKG_SDC_49–56, HKG_SDC_68–71, HKG_SDC_119 |
| Ô «Lọc theo vai trò» (hai danh sách) | multi-select | 3 (mặc định, 1 / nhiều giá trị, kết hợp tìm) | HKG_SDC_57–61, HKG_SDC_72–74 |
| Ảnh sơ đồ: vừa màn hình / full / xoay | viewer | 13.1 | HKG_SDC_75–79 |
| Nút «Lưu» / «Hủy» / X popup | button | 10, 13.1 (double-click), 18 | HKG_SDC_80–89, HKG_SDC_94–95 |
| Ô chọn phiên / nội dung (trong phòng) | dropdown | 3 (mặc định, liệt kê, chọn 1) | HKG_SDC_100–102 |
| «Đồng bộ từ phiên họp» (nội dung) | button | 10 | HKG_SDC_98–99 |
| «Chỉ định phát biểu» + popup Nội dung | button + text input | 1, 10, 19 (phase 2) | HKG_SDC_111–116 |

### Ranh giới với sheet khác

- **Phòng họp `HKG_PH_` (wave 1)**: trường phòng (Tên, Kinh độ, Vĩ độ, upload sơ đồ, thư viện) kiểm đầy đủ ở HKG_PH_42–HKG_PH_126. Sheet này chỉ kiểm lối vào từ popup + một lượt Lưu (HKG_SDC_26–29) + thông báo riêng khi mở form từ popup (HKG_SDC_30–40), mỗi lá trỏ ID gốc (D-30 mục 5).
- **Form phiên `HKG_TSP_` (wave 2)**: tab Sơ đồ ở wave 2 chỉ giữ chỗ; Lưu phiên happy là TSP. Sheet này dùng `LUU_PHIEN` làm bước, không kiểm lại form phiên.
- **Ủy quyền (wave 3)**: HKG_SDC_62 chỉ dùng helper `UQ` để dựng dữ liệu, kiểm cách sơ đồ hiển thị người ủy quyền.
- **Điều hành phát biểu `HKG_DHP_` / đăng ký phát biểu `HKG_DBP_` (wave 3)**: duyệt / từ chối / kết thúc phát biểu kiểm ở đó; HKG_SDC_115, HKG_SDC_116 chỉ kiểm lối vào từ sơ đồ.
- **Khách mời `HKG_KM_`**: HKG_SDC_60, HKG_SDC_118 chỉ tạo khách tối thiểu (như HKG_KM_46) để có thành phần Khách mời.
- **Thư viện tài liệu (sheet TVT)**: HKG_SDC_39 chỉ dùng thư viện làm nguồn chọn ảnh; CRUD thư viện thuộc TVT.
- Sao chép phiên (D-20): chỉ kiểm phần sơ đồ được chép (HKG_SDC_104, HKG_SDC_105).

### Đề xuất GỘP / BỎ

- **Đã gộp:** SĐCN-TD_20–62 (form phòng mở từ sơ đồ, ~43 dòng) → 11 lá HKG_SDC_30–40, mỗi lá một thông báo riêng, trỏ HKG_PH_ (D-30 mục 5). SĐCN-CH_24–55 (cùng nội dung ở report cấu hình) gộp vào cùng các lá.
- **Đã gộp:** SĐCN-TD_69–76 (nội dung chỉ định phát biểu hợp lệ: dấu, số, ký tự đặc biệt, HTML, trim, dán, trùng) → HKG_SDC_113 — phase 2, chưa có UI.
- **Đã gộp:** vệ sinh ô tìm danh sách đã xếp (SĐCN-CH_99–100, SĐCN-TD_87–90) → HKG_SDC_71 vì logic dùng chung với danh sách chưa xếp (HKG_SDC_54–56).
- **Đã gộp:** tìm / lọc trong phòng (SĐCN-TD_82–108 phía Tham dự) → một lá parity HKG_SDC_110; chi tiết phủ ở form phiên (HKG_SDC_49–61, HKG_SDC_68–74).
- **Bỏ:** xóa phòng đang được phiên dùng — trùng HKG_PH_118, không tạo lá mới.

### Ngoài phạm vi

- Sơ đồ trong phòng khi phiên «Đang diễn ra», và thu_ky / thanh_vien / ho_tro vào phòng: phụ thuộc L-02 (ADO #7982) — các lá HKG_SDC_03–05, HKG_SDC_96, HKG_SDC_111–116 Blocked tới khi sửa.
- Chỉ định phát biểu (phase 2, Q-HKG-16): giữ lá P3 HKG_SDC_111–116; UI chưa có thì ghi nhận, Not test (D-19).
- Ảnh sơ đồ > 50MB: chưa có file ảnh > 50MB trong `shared/upload-fixtures/` (chỉ có PDF 50MB) — HKG_SDC_38 Blocked tới khi bổ sung fixture.
- Tài khoản khách mời đăng nhập (Q-HKG-01) và tài khoản chia quyền lẻ (Q-HKG-167): HKG_SDC_06, HKG_SDC_10 Blocked.
- Hai người cùng sửa sơ đồ một phiên (Q-HKG-81) và responsive / a11y sâu (Q-HKG-70): chỉ phủ zoom ở HKG_SDC_17.
- Lane `security` (HKG_SDC_11, HKG_SDC_12, HKG_SDC_117–119) chỉ chạy khi người dùng gọi tên lane trong lượt chạy.
