# BLUEPRINT — Test case giao diện theo design · App cán bộ Trung tâm (MB-TT) · ELearning

> Ngày: 23/12/2026 · Mode: gen-testcase manual · **Trạng thái: CHỜ QA DUYỆT (Cổng 2) — chưa sinh test case.**
> Nguồn: `docs/ui-prototype-claude-20261223/project/MB-TT-*.dc.html` và bản chữ `../text/`. Prototype dùng dữ liệu mẫu; **chưa có app để chạy**, mọi nhãn là «theo design».
> Phạm vi: **33 file design** (đề bài ước khoảng 34), gộp biến thể thành **23 màn logic** · **4931 case ước tính**.

## 0. Quy ước để QA duyệt

1. **Cách đếm checklist:** số gạch đầu dòng lá của từng mục × số control áp dụng. Đây là **trần trên**: khi gen, dòng không áp dụng được ghi `–` kèm lý do, không lặng lẽ bỏ. Phần bổ sung của 10.2 được tính thêm ngoài 10.1.
2. **Gộp biến thể (cần QA đồng ý):** biến thể của một màn được coi là các trạng thái của màn đó; §1, §22, §23 và control chung tính một lần, khác biệt viết thành nhánh riêng. Nếu không đồng ý, mỗi file biến thể thêm ít nhất 36 case.
3. **Phần trùng nghiệp vụ:** 694 case cũ viết theo đặc tả (chủ yếu web). ID ghi ở «Case cũ đã phủ» chỉ phủ logic; case mới chỉ kiểm giao diện/hành vi trên app.
4. **Ngưỡng:** design/đặc tả không ghi độ dài, dung lượng, định dạng → case biên ghi số đo, không chấm (D-29).
5. **Phân mức P0..P3** của phần checklist là ước tính theo tỉ lệ từng mục, sẽ chốt lại khi gen.
6. **Kỹ thuật:** EP, BVA (chỉ nơi có số trên design/đặc tả: điểm 0–10, sĩ số, số lựa chọn 1..5), DT (điều kiện hoàn thành), ST (lớp, đăng ký, khảo sát, đồng bộ offline), EG, CL.

## 1. Happy path (sinh trước, P0)

| # | Luồng | Màn | Kết quả mong đợi theo design |
|---|---|---|---|
| H1 | Tạo khoá → soạn bài | Tạo khoá học → Chi tiết → Soạn bài giảng | Khoá có trong danh sách, bài «Đã soạn» |
| H2 | Sửa lớp và lịch | Chi tiết khoá → Form lớp → Lịch học | Buổi sinh đúng, không trùng lịch |
| H3 | Điểm danh và minh chứng | Buổi học → Điểm danh → Ảnh | Có mặt được ghi, hết «Thiếu ảnh minh chứng» |
| H4 | Đăng ký học | Đăng ký học → Duyệt | Vào «Đã duyệt», đã gửi thông báo |
| H5 | Hồ sơ và thẻ | Thêm học viên → Thẻ QR → In | Thẻ quét được khi điểm danh |
| H6 | Kết thúc và kết quả | Chi tiết lớp → Kết quả học tập → Cấp chứng nhận | Chỉ người Đạt được cấp |
| H7 | Khảo sát | Tạo → Mở → Kết quả → Xuất Excel | Số liệu khớp phiếu |

## 2. Control matrix (dữ liệu nhập chính)

`⚠0` = chưa có ngưỡng/định dạng trong design, đặc tả.

| Control | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ | Biên |
|---|---|---|---|---|---|
| Tên khoá / lớp / bài / đợt | trống | tên có dấu | khoảng trắng đầu cuối, ký tự đặc biệt | trống, chỉ khoảng trắng | ⚠0 (Q-NEW-DT-11) |
| Giới thiệu / chuẩn bị / lời giới thiệu | trống | nhiều dòng | emoji, dán từ Word | trống (nếu *) | ⚠0 (Q-NEW-DT-11) |
| Số buổi, số giờ, thời hạn, sĩ số | theo design | số nguyên dương | số thập phân ở giờ | 0, âm, chữ | ⚠0; sĩ số dưới số đã ghi danh |
| Học phí | «Miễn phí» | 500.000 | dán số có dấu chấm | âm, chữ, trống khi tắt miễn phí | ⚠0 (Q-NEW-DT-11) |
| Ảnh bìa, tài liệu, video, ảnh minh chứng | trống | tệp đúng loại | tên có dấu, nhiều tệp | tệp thực thi, tệp hỏng | ⚠0 dung lượng (D-29: ghi số đo) |
| Ngày (học, mở, đóng, kiểm tra, sinh) | theo design | dd/mm/yyyy | gõ tay, chọn lịch | ngày không tồn tại, sai thứ tự | cùng ngày, giao năm |
| Giờ bắt đầu/kết thúc | theo design | khung sáng/chiều | khung riêng từng ngày | kết thúc ≤ bắt đầu | hai buổi liền kề (D-26) |
| Họ tên học viên | trống | tên dân tộc có dấu | hai khoảng trắng | trống | ⚠0 |
| Số điện thoại | +84, gợi ý | 0912 345 678 | có/không số 0 đầu | chữ, thiếu số | thiếu/thừa 1 chữ số |
| Điểm kiểm tra | trống | 7,5 | 7 | chữ, âm, >10 | 0; 10; -0,1; 10,1 |
| Số lựa chọn tối đa | theo design | 2 | — (chỉ nút +/−) | — (không nhập tay) | 1; 5 |
| Ô tìm kiếm | trống | một phần tên | không dấu, hoa/thường | ký tự `% _ <script>` | 1 ký tự; rất dài (ghi số đo) |

## 3. Chi tiết theo màn

## Sheet `DUI-QL Quản lý` (prefix `DUIQL`)

### 1. Màn Quản lý (hub + số liệu)

- **File design:** `MB-TT-QuanLy.dc.html`
- **Control đọc được:** Thẻ điều hướng Khoá học · Lịch học (badge 1) · Hồ sơ học viên (5) · Thẻ QR · Đăng ký học (12) · Khảo sát; listbox năm học 2026–2027 / 2025–2026 / 2024–2025; KPI Lớp đang mở (hoặc Lớp đã mở) · Học viên · Lượt người học · Chuyên cần TB; biểu đồ tháng + «Xem/Ẩn bảng số liệu»; thôn so chỉ tiêu; lớp theo hình thức; chuyên cần theo tuần («Mục tiêu 80%»); «Đóng quản lý trung tâm»
- **Checklist áp dụng (đủ cả mục):** §1 Giao diện chung (19) · §3 Droplist (18) · §12 Link ×7 (70) · §22 Responsive/dark mode (10) · §23 I18n/đối chiếu prototype (7) · §13.1 Nút chung (9) · §15.2 Hiển thị cột/thẻ (14) · §15.4 Rỗng/lỗi (6)
- **Case cũ đã phủ (nghiệp vụ, không sinh lại):** TTHS_01–05 (4 khối, +1 lượt, «-», quyền), TTKH_02, TTKH_15, KSL_10
- **Ước tính:** checklist 153 + nhánh mới 13 = **166**
- **Chỗ hở:** Q-NEW-DT-10 (nguồn «Mục tiêu 80%»), Q-NEW-DT-13
- **Lệch design:** Không có khối 06 chỉ số và cảnh báo (STT 109–111 yêu cầu). Ngưỡng chỉ số 6 hiển thị theo năm học, D-34 tính theo năm dương lịch. «Nhà văn hóa xã» đứng chung danh sách thôn.

```text
Màn Quản lý (hub + số liệu)
├─ Bộ chọn năm học
│  ├─ [P1] Đổi năm → toàn bộ KPI, biểu đồ, thôn, hình thức, chuyên cần đổi cùng kỳ
│  ├─ [P1] Năm hiện hành ghi «Số liệu đến <ngày>», năm đã qua ghi «Kết quả cả năm học»
│  ├─ [P2] Nhãn đổi «Lớp đang mở/so với cùng kỳ» ↔ «Lớp đã mở/so với năm trước»
│  └─ [P2] Năm không có dữ liệu → trạng thái rỗng, không chia cho 0 (Q-NEW-DT-13)
├─ Nhất quán số học
│  ├─ [P1] Tổng tháng = KPI Lượt người học
│  ├─ [P1] Bảng số liệu: Chênh lệch = Năm này − Năm trước từng tháng
│  ├─ [P1] % thôn = đạt / chỉ tiêu; vượt 100% không tràn thanh
│  ├─ [P1] Tổng lớp theo 4 hình thức = tổng lớp; tỉ lệ «Trực tuyến và kết hợp» tính lại đúng
│  └─ [P2] «Xem/Ẩn bảng số liệu» bật tắt, giữ năm đang chọn
└─ Điều hướng & badge
   ├─ [P2] Mỗi thẻ mở đúng màn
   ├─ [P2] Badge Lịch học/Hồ sơ/Đăng ký khớp số việc trong màn đích, hết việc thì ẩn (Q-NEW-DT-13)
   ├─ [P2] «Đóng quản lý trung tâm» về màn cá nhân cán bộ
   └─ [P1] Vai Cán bộ Trung tâm: thẻ và số liệu chỉ trong phạm vi lớp được phân công
```

## Sheet `DUI-KH Khóa học` (prefix `DUIKH`)

### 2. Danh sách khoá học

- **File design:** `MB-TT-KhoaHoc.dc.html`
- **Control đọc được:** Ô tìm theo tên; chip Tất cả / Mở đăng ký / Đang học / Đã kết thúc (kèm số); thẻ khoá (trạng thái, hình thức, tên, chương trình, «N Lớp · n ở thôn», x/y Học viên, N buổi); «Không có khoá học phù hợp»; «Tạo khoá học»
- **Checklist áp dụng (đủ cả mục):** §1 Giao diện chung (19) · §22 Responsive/dark mode (10) · §23 I18n/đối chiếu prototype (7) · §2.1 Textbox chung (29) · §2.6 Ô tìm kiếm (8) · §13.1 Nút chung (9) · §15.2 Hiển thị cột/thẻ (14) · §15.4 Rỗng/lỗi (6)
- **Case cũ đã phủ (nghiệp vụ, không sinh lại):** LH_20, TTKH_01, TTTI_14, LH_14–16 (hiển thị portal)
- **Ước tính:** checklist 102 + nhánh mới 6 = **108**
- **Chỗ hở:** Q-NEW-DT-5 (không có Nháp/Công bố/Khóa)
- **Lệch design:** Không có thao tác công bố (D-24) và không có chip Nháp/Đã khóa (D-32).

```text
Danh sách khoá học
├─ Lọc
│  ├─ [P1] Chip trạng thái kết hợp ô tìm (giao hai điều kiện)
│  ├─ [P2] Số trên chip = số thẻ khi chọn chip
│  └─ [P2] Đổi chip khi đang có từ khoá → giữ từ khoá
└─ Thẻ khoá
   ├─ [P2] Số lớp, số lớp ở thôn, học viên x/y, số buổi khớp màn chi tiết
   ├─ [P2] Khoá video hiển thị số bài giảng/thời hạn thay cho số buổi (đúng theo dạng dữ liệu)
   └─ [P2] Chạm thẻ → đúng chi tiết theo hình thức
```

### 3. Tạo khoá học (4 biến thể hình thức)

- **File design:** `MB-TT-KhoaHoc-Tao.dc.html`, `MB-TT-KhoaHoc-Tao-TrucTiep.dc.html`, `MB-TT-KhoaHoc-Tao-TrucTuyen.dc.html`, `MB-TT-KhoaHoc-Tao-Video.dc.html`
- **Control đọc được:** Tên khoá học*; Chương trình*; Hình thức tổ chức* (Trực tiếp/Trực tuyến/Kết hợp/Video bài giảng); «Nền tảng học trực tuyến*»; Giới thiệu*; Ảnh bìa; Số buổi mỗi lớp*, Số giờ mỗi buổi* (video: Thời hạn học*, Số bài giảng «Tự tính»); Đối tượng*; Học phí* + toggle «Miễn phí»; «Điều kiện hoàn thành*» chỉ đọc; toggle cấp chứng nhận; «Cho phép tải bài giảng về máy»; Học viên cần chuẩn bị; toggle «Tham dự đủ số buổi»/«Xem bài giảng video»/«Đạt bài kiểm tra cuối khoá» + stepper; «Lưu nháp», «Tạo khoá học»
- **Checklist áp dụng (đủ cả mục):** §1 Giao diện chung (19) · §3 Droplist ×3 (54) · §18 CRUD (20) · §22 Responsive/dark mode (10) · §23 I18n/đối chiếu prototype (7) · §2.1 Textbox chung ×2 (58) · §2.10 Textarea ×2 (16) · §10.3 Upload ảnh (19) · §10.1 Upload 1 file (40) · §2.7 Textbox số ×3 (45) · §2.8 Chỉ đọc ×2 (8) · §8.3 Toggle điều khiển control khác ×4 (24) · §8.1 Toggle form ×2 (18) · §9.1 Numeric up-down ×2 (24) · §9.2 Phần trăm (13) · §13.1 Nút chung ×2 (18)
  - Ghi chú: Textbox: Tên, Đối tượng. Textarea: Giới thiệu, Chuẩn bị. Droplist: Chương trình, Hình thức, Nền tảng. Toggle điều khiển: Miễn phí, 3 điều kiện. Upload ảnh bìa kiểm cả 10.1 và 10.3.
- **Case cũ đã phủ (nghiệp vụ, không sinh lại):** TTKH_01, TTKH_03, TTKH_04, TTKQ_15, TTKQ_17; LH_06–09 (bắt buộc ở form lớp, không phủ form khoá)
- **Ước tính:** checklist 393 + nhánh mới 22 = **415**
- **Chỗ hở:** Q-NEW-DT-1, -5, -11, -12
- **Lệch design:** Hình thức thứ 4 «Video bài giảng» không có ở STT 12 (3 hình thức). Hai khối «Điều kiện hoàn thành» trùng nhau. Có học phí trả tiền, danh mục không nêu.

```text
Tạo khoá học (4 biến thể hình thức)
├─ Đổi hình thức
│  ├─ [P1] Trực tiếp: có Số buổi/Số giờ, không có Nền tảng
│  ├─ [P1] Trực tuyến/Kết hợp: có «Nền tảng học trực tuyến*»
│  ├─ [P1] Video: Thời hạn học*, Số bài giảng chỉ đọc, «Cho phép tải bài giảng», điều kiện xem video %
│  ├─ [P1] Đổi qua lại hình thức: trường ẩn không bị lưu, trường chung giữ giá trị
│  └─ [P2] Bốn file biến thể chỉ khác hình thức mặc định; chữ đầu màn/gợi ý biến thể Video đúng
├─ Bắt buộc (mỗi trường * một case)
│  ├─ [P1] Bỏ Tên khoá học
│  ├─ [P1] Bỏ Chương trình
│  ├─ [P1] Bỏ Nền tảng khi trực tuyến
│  ├─ [P1] Bỏ Giới thiệu
│  ├─ [P1] Bỏ Số buổi / Số giờ
│  ├─ [P1] Bỏ Thời hạn học khi video
│  ├─ [P1] Bỏ Đối tượng
│  └─ [P1] Tắt «Miễn phí», bỏ trống học phí
├─ Điều kiện hoàn thành
│  ├─ [P0] Tắt cả điều kiện → hiện «Bật ít nhất 1 điều kiện để xét hoàn thành khoá học.» và không tạo được
│  ├─ [P1] Stepper số buổi chặn ở 0/số buổi đã nhập (Q-NEW-DT-12)
│  ├─ [P1] Đổi Số buổi mỗi lớp nhỏ hơn điều kiện đã đặt → điều kiện được cảnh báo/điều chỉnh
│  ├─ [P1] Stepper điểm trong thang /10
│  ├─ [P1] Dòng «Điều kiện hoàn thành*» chỉ đọc khớp toggle/stepper
│  └─ [P1] Hai khối điều kiện/cấp chứng nhận lặp trên màn: bản giao chỉ có một nguồn giá trị (lỗi design)
└─ Lưu
   ├─ [P0] «Tạo khoá học» đủ dữ liệu → khoá xuất hiện ở danh sách, giá trị khớp
   ├─ [P1] «Lưu nháp» khi thiếu trường bắt buộc (Q-NEW-DT-5)
   └─ [P1] Rời màn khi đã nhập dở → hỏi xác nhận
```

### 4. Chi tiết khoá học (4 biến thể)

- **File design:** `MB-TT-KhoaHoc-ChiTiet.dc.html`, `MB-TT-KhoaHoc-ChiTiet-TrucTiep.dc.html`, `MB-TT-KhoaHoc-ChiTiet-TrucTuyen.dc.html`, `MB-TT-KhoaHoc-ChiTiet-Video.dc.html`
- **Control đọc được:** Trạng thái, hình thức, mã khoá, «Sửa»; thống kê Lớp/Học viên/Chỗ còn trống; Tài liệu học tập («Gỡ <file>», «Tải tệp lên»); bài giảng video («Đã soạn»/«Bản nháp», «Soạn bài giảng»); thẻ Bài kiểm tra + «Tạo bài kiểm tra»; tab «Lớp học»/«Buổi học»; «Thêm lớp»; tìm lớp; «Không có lớp phù hợp»
- **Checklist áp dụng (đủ cả mục):** §1 Giao diện chung (19) · §12 Link ×4 (40) · §14 Popup/hộp thoại (12) · §17 Màn xem chi tiết (10) · §18 CRUD (20) · §22 Responsive/dark mode (10) · §23 I18n/đối chiếu prototype (7) · §10.1 Upload 1 file (40) · §10.2 Upload nhiều file (phần thêm) (19) · §2.1 Textbox chung (29) · §2.6 Ô tìm kiếm (8) · §13.1 Nút chung ×3 (27) · §15.4 Rỗng/lỗi (6)
  - Ghi chú: 14: xác nhận gỡ tài liệu (design chưa có). 18: xóa tài liệu.
- **Case cũ đã phủ (nghiệp vụ, không sinh lại):** TTKQ_15–16, TTTI_14, ONTT_08, LH_20
- **Ước tính:** checklist 247 + nhánh mới 13 = **260**
- **Chỗ hở:** Q-NEW-DT-3, -4, -6
- **Lệch design:** Trực tuyến «điểm danh tự động» trái D-33 (Q-EL-94). «Tạo bài kiểm tra» ở khoá lại mở màn kiểm tra của lớp.

```text
Chi tiết khoá học (4 biến thể)
├─ Thông tin & số liệu
│  ├─ [P1] Chỗ còn trống = tổng sĩ số dự kiến − học viên
│  ├─ [P2] Số trên tab = số dòng trong tab
│  ├─ [P2] Tab mặc định «Buổi học»; đổi tab giữ vị trí
│  └─ [P1] «Sửa» mở form đã điền đúng khoá đang xem (design trỏ sang màn Tạo)
├─ Tài liệu & bài giảng
│  ├─ [P0] Gỡ tài liệu phải xác nhận (design không có) và mất sau tải lại
│  ├─ [P0] Bài «Bản nháp» không hiện cho học viên
│  └─ [P1] «Tự tạo N buổi» đúng theo số buổi đã nhập; 3 trạng thái Đã soạn/Bản nháp/Chưa soạn
├─ Lớp của khoá
│  ├─ [P1] «Thêm lớp» tạo lớp mới gắn đúng khoá (design trỏ form sửa)
│  ├─ [P1] Thẻ lớp «Mở đăng ký» mở chi tiết lớp (design trỏ form sửa)
│  └─ [P2] Tìm theo tên lớp và theo đơn vị
└─ Khác biệt biến thể
   ├─ [P1] Trực tuyến: lớp ghi «Phòng học trực tuyến · điểm danh tự động»
   ├─ [P1] Video: số bài giảng ở đầu màn = số dòng danh sách (design ghi 4, liệt kê 3)
   └─ [P2] Video: lớp ghi «Tự học · mở từ…», cán bộ phụ trách
```

### 5. Soạn bài giảng

- **File design:** `MB-TT-SoanBai.dc.html`
- **Control đọc được:** «Xem trước»; Tên bài giảng*; Video bài giảng* («Thêm video», «Quay video», tải lên/quay/dán link); trình soạn (tiêu đề, đậm, nghiêng, ds chấm, ds số, liên kết, ảnh); Tài liệu đính kèm («Gỡ tài liệu», «Tải tệp lên»); Câu hỏi kiểm tra nhanh (thêm/xoá câu); «Lưu nháp», «Lưu»
- **Checklist áp dụng (đủ cả mục):** §1 Giao diện chung (19) · §11 Rich text (27) · §14 Popup/hộp thoại (12) · §18 CRUD (20) · §22 Responsive/dark mode (10) · §23 I18n/đối chiếu prototype (7) · §2.1 Textbox chung ×2 (58) · §2.5 URL (11) · §10.1 Upload 1 file (40) · §10.2 Upload nhiều file (phần thêm) (19) · §13.6 Dòng động (21) · §13.1 Nút chung ×4 (36)
- **Case cũ đã phủ (nghiệp vụ, không sinh lại):** TTTI_14 (bài chỉ tính khi xem hết), TTKQ_33 (bài cuối khóa)
- **Ước tính:** checklist 280 + nhánh mới 11 = **291**
- **Chỗ hở:** Q-NEW-DT-6
- **Lệch design:** Câu hỏi kiểm tra nhanh không có đáp án đúng.

```text
Soạn bài giảng
├─ Bắt buộc & trạng thái
│  ├─ [P1] Bỏ Tên bài giảng
│  ├─ [P1] Bỏ Video
│  ├─ [P1] «Lưu nháp» → Bản nháp, học viên không thấy
│  ├─ [P0] «Lưu» → Đã soạn, học viên thấy đúng nội dung
│  └─ [P1] Rời màn khi chưa lưu → xác nhận
├─ Video
│  ├─ [P1] Ba nguồn tải lên/quay/dán link, chỉ giữ một video, thay video
│  ├─ [P1] Từ chối quyền camera khi quay
│  └─ [P2] Đứt mạng khi đang tải → báo lỗi, không lưu bài hỏng
├─ Câu hỏi nhanh
│  ├─ [P1] Phải đánh dấu được đáp án đúng (design không có) — Q-NEW-DT-6
│  └─ [P2] Câu trống / không có đáp án khi Lưu
└─ Xem trước
   └─ [P2] Xem trước khớp nội dung đang nhập, không lưu
```

## Sheet `DUI-LH Lớp học` (prefix `DUILH`)

### 6. Chi tiết lớp

- **File design:** `MB-TT-LopHoc-ChiTiet.dc.html`
- **Control đọc được:** Trạng thái/hình thức, «Sửa», link khoá, đơn vị, GV, địa điểm, khoảng ngày, Tiến độ 7/10; thống kê 46/50 · 88% · 294 lượt có mặt; tab Học viên/Buổi học; tìm; «Thêm»; «Hiển thị 6 / 46 học viên · sắp xếp theo tên»; trạng thái buổi + banner thiếu ảnh; «Kết thúc khoá học»; «Kết thúc lớp học»
- **Checklist áp dụng (đủ cả mục):** §1 Giao diện chung (19) · §12 Link ×4 (40) · §14 Popup/hộp thoại (12) · §16 Workflow trạng thái (15) · §17 Màn xem chi tiết (10) · §22 Responsive/dark mode (10) · §23 I18n/đối chiếu prototype (7) · §2.1 Textbox chung (29) · §2.6 Ô tìm kiếm (8) · §13.1 Nút chung ×2 (18) · §15.2 Hiển thị cột/thẻ (14) · §15.3 Sắp xếp (6) · §15.4 Rỗng/lỗi (6)
- **Case cũ đã phủ (nghiệp vụ, không sinh lại):** LH_05, LH_17, LH_19, GD_03, GD_09, KSL_01–06, DD_11, TTKQ_14
- **Ước tính:** checklist 194 + nhánh mới 11 = **205**
- **Chỗ hở:** Q-NEW-DT-7, -8
- **Lệch design:** «Kết thúc lớp sẽ khóa điểm danh, chốt lượt người học» trái D-17/D-20/D-32. Không có nút Khóa số liệu/lý do (KSL_*). «Tự động khi vào phòng» trái D-33 (Q-EL-94).

```text
Chi tiết lớp
├─ Số liệu
│  ├─ [P1] Tiến độ, sĩ số, chuyên cần, lượt có mặt khớp dữ liệu điểm danh
│  └─ [P1] «Lượt có mặt» không bị hiểu là «Lượt người học» (D-17: 1 lượt/học viên/lớp)
├─ Tab
│  ├─ [P1] Danh sách đúng «sắp xếp theo tên» (tên Việt có dấu)
│  ├─ [P1] Xem được hết 46 học viên (design chỉ hiện 6, không có tải thêm)
│  ├─ [P1] «Thêm» mở chọn học viên; chặn thêm trùng (đối chiếu GD_09) — màn chưa có
│  ├─ [P2] Bốn kiểu nhãn buổi: đã điểm danh có ảnh / tự động / thiếu ảnh / sắp tới
│  └─ [P2] Banner thiếu ảnh chạm → mở đúng buổi
└─ Kết thúc lớp
   ├─ [P0] «Kết thúc lớp học» phải có hộp xác nhận (design không có)
   ├─ [P0] Kết thúc khi mới 7/10 buổi: cảnh báo số buổi còn lại (Q-NEW-DT-8)
   ├─ [P1] Sau kết thúc: nút ẩn, trạng thái đổi ở mọi màn
   └─ [P1] Câu mô tả hệ quả đúng D-20/D-32: kết thúc khác khóa số liệu
```

### 7. Form lớp (Kết hợp / Trực tuyến / Video)

- **File design:** `MB-TT-LopHoc-Form.dc.html`, `MB-TT-LopHoc-Form-TrucTuyen.dc.html`, `MB-TT-LopHoc-Form-Video.dc.html`
- **Control đọc được:** Thẻ khoá chỉ đọc; Tên lớp*; Đơn vị tổ chức*; Giáo viên* (video: GV hỗ trợ tuỳ chọn); Điểm học tập*; Liên kết phòng học (trực tuyến: URL*); Ngày bắt đầu*/kết thúc* (video: Ngày mở*/đóng*); «Số buổi» chỉ đọc; Học viên dự kiến*/tối đa; thứ T2–CN*; switch «Cùng khung giờ cho các ngày»; Giờ bắt đầu*/kết thúc*; «Lặp lại: Hằng tuần»; tóm tắt, cảnh báo trùng; video: «Chọn từ kho học liệu hoặc tải lên», toggle tải về; «Hủy», «Lưu thay đổi»
- **Checklist áp dụng (đủ cả mục):** §1 Giao diện chung (19) · §3 Droplist ×3 (54) · §5 Date picker ×4 (76) · §18 CRUD (20) · §22 Responsive/dark mode (10) · §23 I18n/đối chiếu prototype (7) · §2.1 Textbox chung ×5 (145) · §2.5 URL (11) · §2.7 Textbox số ×2 (30) · §2.8 Chỉ đọc ×2 (8) · §6.2 Nhóm checkbox (4) · §8.3 Toggle điều khiển control khác (6) · §8.1 Toggle form (9) · §10.1 Upload 1 file (40) · §13.1 Nút chung ×2 (18)
  - Ghi chú: Textbox chung lần 2 = 4 ô giờ/ngày nhập dạng text (bắt đầu, kết thúc × 2 nhóm). 6.2: nhóm chọn thứ. 5: ngày bắt đầu/kết thúc + mở/đóng.
- **Case cũ đã phủ (nghiệp vụ, không sinh lại):** LH_01–04, LH_06–12, LIC_03–08, LIC_12, ONTT_01, DD_14
- **Ước tính:** checklist 457 + nhánh mới 17 = **474**
- **Chỗ hở:** Q-NEW-DT-7, -8, -9
- **Lệch design:** «Lượt người học được ghi về đơn vị này» trái D-18 (lượt về xã của học viên). Trực tuyến URL bắt buộc, khác bản Kết hợp. Không kiểm trùng học viên (LIC_06).

```text
Form lớp (Kết hợp / Trực tuyến / Video)
├─ Sinh buổi
│  ├─ [P0] Số buổi tính từ khoảng ngày × thứ chọn khớp danh sách buổi thực sinh
│  ├─ [P1] Số buổi lệch «khoá quy định N» → cảnh báo/chặn (Q-NEW-DT-8)
│  ├─ [P1] Không chọn thứ → «Chọn ít nhất một ngày trong tuần.»
│  ├─ [P1] Chưa đủ dữ liệu → «Chưa chọn ngày học»
│  ├─ [P1] Tắt «Cùng khung giờ» → khung giờ theo từng ngày; bật lại lấy một khung
│  └─ [P1] Ngày kết thúc trước ngày bắt đầu
├─ Cảnh báo trùng
│  ├─ [P0] Có trùng: không lưu được (D-26), không chỉ cảnh báo
│  ├─ [P1] Thông báo nêu đúng thứ, lớp, số buổi trùng
│  ├─ [P1] Sửa giờ hết trùng → «Không trùng lịch giáo viên và điểm học tập»
│  └─ [P1] Trực tuyến: chỉ kiểm giáo viên
├─ Sửa lớp đang học
│  ├─ [P1] Form điền đúng giá trị hiện có; khoá không đổi được
│  ├─ [P0] Đổi lịch khi đã có 7 buổi điểm danh → buổi đã điểm danh không mất
│  ├─ [P1] Giảm sĩ số dưới 46 đang ghi danh bị chặn
│  └─ [P1] «Hủy» không lưu
└─ Biến thể
   ├─ [P1] Trực tuyến: liên kết bắt buộc (bản Kết hợp: tuỳ chọn «hệ thống tạo phòng khi lập lịch»)
   ├─ [P1] Video: không có lịch/địa điểm; Ngày đóng sau Ngày mở; «Học viên tối đa» để trống
   └─ [P1] Tạo lớp mới (không phải sửa) — design không có màn, Q-NEW-DT-7
```

## Sheet `DUI-BH Buổi & lịch học` (prefix `DUIBH`)

### 8. Buổi học

- **File design:** `MB-TT-BuoiHoc.dc.html`
- **Control đọc được:** Chip hình thức, «Thiếu ảnh minh chứng»; 42/46 có mặt; «Điểm danh»; bài giảng («Trình chiếu», «Tải xuống»); «Nội dung buổi học» (rich text); tài liệu tải về; «Thêm ảnh», «Xoá ảnh»; «Đóng», «Lưu»
- **Checklist áp dụng (đủ cả mục):** §1 Giao diện chung (19) · §11 Rich text (27) · §12 Link ×2 (20) · §14 Popup/hộp thoại (12) · §17 Màn xem chi tiết (10) · §22 Responsive/dark mode (10) · §23 I18n/đối chiếu prototype (7) · §10.2 Upload nhiều file (phần thêm) (19) · §10.3 Upload ảnh (19) · §13.1 Nút chung ×5 (45)
- **Case cũ đã phủ (nghiệp vụ, không sinh lại):** TTKQ_10–14, DD_02, ONTT_01
- **Ước tính:** checklist 188 + nhánh mới 8 = **196**
- **Chỗ hở:** Q-NEW-DT-2, -4
- **Lệch design:** «Cần ít nhất 1 ảnh… để buổi học được tính vào báo cáo» — đặc tả/D-17 tính lượt ngay khi có mặt. Chân màn nói nội dung soạn ở khoá nhưng ô sửa được.

```text
Buổi học
├─ Ảnh minh chứng
│  ├─ [P0] Thêm ảnh từ camera và từ máy → hết chip thiếu ảnh
│  ├─ [P0] Xoá ảnh phải xác nhận; xoá ảnh cuối → chip thiếu ảnh trở lại
│  ├─ [P1] Ảnh được nén vẫn đọc được danh sách ký tên
│  └─ [P1] Xoá ảnh ở lớp đã khóa bị chặn/đòi lý do
├─ Trình chiếu & tải
│  ├─ [P1] «Trình chiếu» mở bài; dùng được khi mất mạng sau khi đã tải
│  └─ [P2] «Tải xuống» → «Đã tải xuống», giữ sau khi mở lại
└─ Nội dung
   ├─ [P1] Sửa nội dung + «Lưu» → mở lại còn; «Đóng» khi chưa lưu phải hỏi
   └─ [P1] Sửa ở buổi có đổi nội dung cấp khoá không (Q-NEW-DT-4)
```

### 9. Lịch học

- **File design:** `MB-TT-LichHoc.dc.html`
- **Control đọc được:** Listbox tháng (8/2026–7/2027); lưới tháng (nhãn đọc «hôm nay, N lớp, có trùng lịch»/«không có buổi học»); vuốt đổi tháng/tuần; tay kéo «Thu gọn về một tuần»/«Mở rộng lịch tháng»; nhãn Hôm nay/Sau N ngày/N ngày trước; chú giải; thẻ buổi (sửa, «Nhắc lịch»); hộp sửa: Ngày học*, Bắt đầu*, Kết thúc*, Địa điểm*/Link*, «Huỷ»/«Lưu thay đổi»; hộp nhắc lịch (người nhận, nội dung, «Gửi nhắc lịch»)
- **Checklist áp dụng (đủ cả mục):** §1 Giao diện chung (19) · §3 Droplist (18) · §5 Date picker (19) · §14 Popup/hộp thoại ×2 (24) · §18 CRUD (20) · §22 Responsive/dark mode (10) · §23 I18n/đối chiếu prototype (7) · §2.1 Textbox chung ×3 (87) · §2.5 URL (11) · §2.10 Textarea (8) · §6.2 Nhóm checkbox (4) · §13.1 Nút chung ×4 (36) · §15.4 Rỗng/lỗi (6)
- **Case cũ đã phủ (nghiệp vụ, không sinh lại):** LIC_01–12, HVLH_01–03 (dân xem lịch), HLT_* (tin, thông báo, nhắc lịch)
- **Ước tính:** checklist 269 + nhánh mới 15 = **284**
- **Chỗ hở:** Q-NEW-DT-14; Q-EL-109 (kênh SMS/Zalo)
- **Lệch design:** Thẻ buổi hiện trùng điểm học đã tồn tại (D-26 chặn từ lúc lưu). Không có nút tạo buổi (STT 113 «lập»).

```text
Lịch học
├─ Điều hướng lịch
│  ├─ [P2] Chọn tháng từ listbox
│  ├─ [P2] Vuốt ngang đổi tháng (mở rộng) / tuần (thu gọn); vuốt ngắn không đổi
│  ├─ [P2] Kéo/chạm tay cầm thu gọn–mở rộng, giữ ngày chọn
│  ├─ [P1] Dấu trùng và «N buổi trùng lịch trong tuần này» khớp dữ liệu
│  ├─ [P2] Nhãn tương đối đúng quanh nửa đêm
│  └─ [P3] Biên năm học: tháng 8 và tháng 7
├─ Đổi một buổi
│  ├─ [P0] Lưu → chỉ buổi này đổi, các buổi khác giữ
│  ├─ [P0] Đổi gây trùng điểm/giáo viên → chặn (D-26)
│  ├─ [P1] Học viên, giáo viên, cán bộ thôn nhận thông báo (chữ trên hộp thiếu cán bộ thôn)
│  ├─ [P1] Sửa buổi đã điểm danh bị chặn/cảnh báo
│  └─ [P1] «Huỷ» không đổi
└─ Nhắc lịch
   ├─ [P0] Một chạm «Nhắc lịch» gửi ngay không xác nhận → phải qua hộp chọn người nhận (design chưa nối)
   ├─ [P1] Bỏ chọn hết → «Gửi nhắc lịch» mờ
   ├─ [P1] Số người trong toast = người được chọn
   └─ [P1] Chạm liên tiếp không gửi trùng
```

## Sheet `DUI-DD Điểm danh & thẻ` (prefix `DUIDD`)

### 10. Điểm danh (online / offline)

- **File design:** `MB-TT-DiemDanh.dc.html`, `MB-TT-DiemDanh-Offline.dc.html`
- **Control đọc được:** Banner mất mạng + số lượt chờ; Đã đồng bộ/Ngoại tuyến; đếm x/46; «Quét mã QR học viên» (hộp camera, «Đóng camera», «Xong»); tab «Mã QR»/«Danh sách»; QR buổi, «Hiện toàn màn hình»; lọc Tất cả/Chưa điểm danh/Có mặt; nút trên dòng «Có mặt»/«Chưa điểm danh»; nguồn điểm danh; «Hoàn tất điểm danh»
- **Checklist áp dụng (đủ cả mục):** §1 Giao diện chung (19) · §14 Popup/hộp thoại (12) · §22 Responsive/dark mode (10) · §23 I18n/đối chiếu prototype (7) · §8.2 Toggle trên dòng (7) · §13.1 Nút chung ×3 (27) · §15.2 Hiển thị cột/thẻ (14) · §15.4 Rỗng/lỗi (6)
- **Case cũ đã phủ (nghiệp vụ, không sinh lại):** DD_01–17, HVDDT_01–05, HVDDTH_*, HVQR_*, ONTT_08
- **Ước tính:** checklist 102 + nhánh mới 18 = **120**
- **Chỗ hở:** Q-NEW-DT-15, -16
- **Lệch design:** Chỉ Có mặt/Chưa điểm danh, thiếu Vắng/Đi muộn/Về sớm (D-19, DD_04–07). Tab «quét thẻ» trong code không tới được.

```text
Điểm danh (online / offline)
├─ Quét thẻ
│  ├─ [P0] Quét đúng → «đã điểm danh thành công · giờ», dòng ghi «Quét thẻ»
│  ├─ [P1] Từ chối quyền camera
│  ├─ [P1] Quét liên tiếp nhiều thẻ không phải mở lại camera
│  └─ [P2] «Đóng camera» giải phóng camera
├─ QR buổi
│  ├─ [P1] «Mã chỉ dùng cho buổi N»: mã buổi khác bị từ chối
│  ├─ [P1] «tự đổi sau 24 giây»: mã cũ hết hiệu lực; bản online không ghi (Q-NEW-DT-15)
│  └─ [P2] Toàn màn hình, không tắt màn khi đang chiếu
├─ Danh sách
│  ├─ [P1] Ba bộ lọc khớp bộ đếm
│  ├─ [P1] Dòng ghi đúng nguồn Tự quét QR/Quét thẻ/Cán bộ đánh dấu và «Người điểm danh» + giờ
│  ├─ [P1] Bỏ tick có hoàn tác/xác nhận, không mất do chạm nhầm
│  └─ [P2] «Vừa điểm danh» cập nhật khi học viên tự quét
├─ Offline
│  ├─ [P0] Đánh dấu offline → «Chờ đồng bộ»; có mạng tự đồng bộ đủ, không nhân đôi
│  ├─ [P0] Đóng app / khởi động lại máy khi còn lượt chờ → không mất
│  ├─ [P1] Số «lượt đang lưu trên máy» chỉ đếm lượt chưa đồng bộ (design đếm mọi người có mặt)
│  ├─ [P0] Cùng học viên được máy khác/tự quét trong lúc offline → gộp đúng
│  ├─ [P1] Đồng bộ lỗi (lớp đã khóa, hết phiên) → báo, giữ dữ liệu
│  └─ [P1] Offline mở mặc định tab «Danh sách»; QR tự quét khi mất mạng (Q-NEW-DT-15)
└─ Hoàn tất
   └─ [P1] «Hoàn tất điểm danh» khi còn người chưa đánh dấu → xác nhận, nêu cách ghi (Q-NEW-DT-16)
```

### 11. Thẻ QR

- **File design:** `MB-TT-TheQR.dc.html`
- **Control đọc được:** Xem trước thẻ (tên, ngày sinh · thôn, trung tâm · mã HV); «Học viên không có smartphone (42)»; «Chọn tất cả chưa có thẻ»; ô tìm; dòng chọn được («Chưa có thẻ»/«Đã cấp dd/mm»); «Tải PDF»; «In thẻ (N)»
- **Checklist áp dụng (đủ cả mục):** §1 Giao diện chung (19) · §14 Popup/hộp thoại (12) · §22 Responsive/dark mode (10) · §23 I18n/đối chiếu prototype (7) · §6.3 Checkbox lưới + Tất cả (12) · §2.1 Textbox chung (29) · §2.6 Ô tìm kiếm (8) · §13.5 Xuất file (15) · §13.1 Nút chung (9) · §15.2 Hiển thị cột/thẻ (14) · §15.4 Rỗng/lỗi (6)
- **Case cũ đã phủ (nghiệp vụ, không sinh lại):** HVTHE_01–07, HVHS_20
- **Ước tính:** checklist 141 + nhánh mới 6 = **147**
- **Chỗ hở:** —
- **Lệch design:** —

```text
Thẻ QR
└─ Chọn & in
   ├─ [P1] «Chọn tất cả chưa có thẻ» chỉ chọn đúng nhóm; số trên nút khớp
   ├─ [P1] N = 0 → «In thẻ», «Tải PDF» không bấm được
   ├─ [P0] Chọn người đã cấp (cấp lại) → xác nhận vì mã cũ hết hiệu lực (D-29)
   ├─ [P1] PDF đúng người đã chọn, tên có dấu, QR quét được ở màn Điểm danh
   ├─ [P1] Ô tìm lọc danh sách (design chưa có xử lý), giữ lựa chọn đã tick
   └─ [P1] Cán bộ Trung tâm không thấy/không dùng được cấp thẻ (đối chiếu HVTHE_07)
```

## Sheet `DUI-DK Đăng ký học` (prefix `DUIDK`)

### 12. Đăng ký học

- **File design:** `MB-TT-DangKy.dc.html`
- **Control đọc được:** Tab Chờ duyệt/Đã duyệt/Danh sách chờ; tìm; lọc «Tất cả lớp»; thẻ (nguồn «Tự đăng ký»/«Cán bộ đăng ký hộ · X», lớp, sĩ số); «Từ chối»/«Duyệt»; «Thêm vào danh sách chờ»; «Vị trí chờ: n»; «Duyệt khi có chỗ»; «Đã gửi thông báo cho người đăng ký»
- **Checklist áp dụng (đủ cả mục):** §1 Giao diện chung (19) · §3 Droplist (18) · §14 Popup/hộp thoại (12) · §16 Workflow trạng thái (15) · §22 Responsive/dark mode (10) · §23 I18n/đối chiếu prototype (7) · §2.1 Textbox chung (29) · §2.6 Ô tìm kiếm (8) · §13.1 Nút chung ×4 (36) · §15.2 Hiển thị cột/thẻ (14) · §15.4 Rỗng/lỗi (6)
- **Case cũ đã phủ (nghiệp vụ, không sinh lại):** GD_01–15, HVDK_01–08, HVDKH_01–04, ONLX_10
- **Ước tính:** checklist 174 + nhánh mới 9 = **183**
- **Chỗ hở:** Q-NEW-DT-17
- **Lệch design:** Có hàng chờ duyệt (đối chiếu D-22 đăng ký ngay); «Thêm vào danh sách chờ»/«Duyệt khi có chỗ» thủ công trái D-25, D-35.

```text
Đăng ký học
├─ Lọc
│  ├─ [P1] Tìm + lọc lớp + tab kết hợp; số trên tab khớp
│  └─ [P1] Rỗng ở từng tab có thông báo (design không có)
└─ Xử lý
   ├─ [P0] «Duyệt» → chuyển «Đã duyệt», sĩ số +1 một lần
   ├─ [P0] «Từ chối» phải xác nhận/nêu lý do (design không có)
   ├─ [P1] Lớp «đã đủ 50/50» không có «Duyệt»
   ├─ [P1] Sĩ số đầy trong lúc đang mở màn → bấm Duyệt không vượt sĩ số
   ├─ [P1] Hai người xử lý cùng yêu cầu
   ├─ [P1] Thông báo «Đã gửi…» chỉ hiện khi gửi thành công
   └─ [P2] Đúng nhãn nguồn đăng ký hộ
```

## Sheet `DUI-HV Hồ sơ học viên` (prefix `DUIHV`)

### 13. Danh sách học viên

- **File design:** `MB-TT-HocVien.dc.html`
- **Control đọc được:** Tìm (tên + thôn); chip thôn; checkbox «Không có điện thoại thông minh»; banner «5 cặp hồ sơ nghi trùng» + «Xem và gộp»; «Hiển thị N học viên», «Sắp xếp: Mới cập nhật»; SĐT che; «Cần/Đã cấp thẻ điểm danh»; «Không có học viên phù hợp»; «Nhập Excel», «Thêm học viên»
- **Checklist áp dụng (đủ cả mục):** §1 Giao diện chung (19) · §12 Link ×3 (30) · §22 Responsive/dark mode (10) · §23 I18n/đối chiếu prototype (7) · §2.1 Textbox chung (29) · §2.6 Ô tìm kiếm (8) · §6.1 Checkbox đơn (12) · §15.2 Hiển thị cột/thẻ (14) · §15.3 Sắp xếp (6) · §15.4 Rỗng/lỗi (6)
- **Case cũ đã phủ (nghiệp vụ, không sinh lại):** HVHS_01–03, HVHST_03, HVHST_07, HVHS_07
- **Ước tính:** checklist 141 + nhánh mới 7 = **148**
- **Chỗ hở:** Q-NEW-DT-7
- **Lệch design:** Nghi trùng theo «Trùng họ tên, ngày sinh và thôn», D-27 dùng CCCD.

```text
Danh sách học viên
├─ Lọc
│  ├─ [P1] Tìm + chip thôn + checkbox kết hợp; bộ đếm khớp
│  └─ [P2] Tìm không dấu / theo tên thôn
├─ Hiển thị
│  ├─ [P0] SĐT luôn che ở danh sách
│  ├─ [P2] Thứ tự «Mới cập nhật» đúng sau khi sửa
│  └─ [P2] Nhãn thẻ đổi sau khi cấp thẻ
└─ Nghi trùng
   ├─ [P1] Số cặp khớp dữ liệu; hết cặp thì ẩn banner
   └─ [P1] «Xem và gộp» mở màn gộp (file MB-TT-HocVien-Gop không tồn tại)
```

### 14. Chi tiết học viên + kiểm tra trùng

- **File design:** `MB-TT-HocVien-ChiTiet.dc.html`
- **Control đọc được:** Mã HV, ngày tạo, «Sửa», SĐT đầy đủ, «Cấp thẻ điểm danh», lớp Đang học/Hoàn thành; banner trùng + «Kiểm tra trùng»: bảng so Họ tên/Ngày sinh/Giới tính/Thôn/SĐT, radio «Hồ sơ đã có»/«Hồ sơ này», «Không trùng», «Gộp hồ sơ»
- **Checklist áp dụng (đủ cả mục):** §1 Giao diện chung (19) · §7 Radio ×5 (55) · §12 Link ×2 (20) · §14 Popup/hộp thoại (12) · §17 Màn xem chi tiết (10) · §18 CRUD (20) · §22 Responsive/dark mode (10) · §23 I18n/đối chiếu prototype (7) · §13.1 Nút chung ×5 (45)
  - Ghi chú: 7 × 5 = mỗi trường so sánh một nhóm radio.
- **Case cũ đã phủ (nghiệp vụ, không sinh lại):** HVHS_03, HVHS_07–08, HVHS_20, HVHST_06–07
- **Ước tính:** checklist 198 + nhánh mới 9 = **207**
- **Chỗ hở:** Q-NEW-DT-7, -18
- **Lệch design:** Bảng gộp không có CCCD (D-27, D-33 Q-EL-11). SĐT hiện đầy đủ, danh sách thì che.

```text
Chi tiết học viên + kiểm tra trùng
├─ Gộp
│  ├─ [P0] Chọn lẫn giá trị hai hồ sơ → hồ sơ giữ lại đúng từng trường đã chọn (ô xanh)
│  ├─ [P0] «Gộp hồ sơ» phải xác nhận lần hai (design không có), thao tác khó đảo
│  ├─ [P1] Mặc định «Hồ sơ đã có»
│  ├─ [P1] «Đã gộp vào hồ sơ <mã>.»; hồ sơ bị gộp không còn trong danh sách
│  ├─ [P1] «Không trùng» → «Đã xác nhận không trùng.», banner không quay lại
│  └─ [P1] Đóng popup không đổi gì
└─ Chi tiết
   ├─ [P0] SĐT đầy đủ chỉ hiện với vai được phép (Q-NEW-DT-18)
   ├─ [P1] «Sửa» mở form điền sẵn hồ sơ (design trỏ màn Thêm, không có màn Sửa)
   └─ [P2] Lớp Đang học/Hoàn thành đúng
```

### 15. Thêm học viên

- **File design:** `MB-TT-HocVien-Them.dc.html`
- **Control đọc được:** Họ và tên* («VD: Lò Thị Mai»); Ngày sinh* (dd/mm/yyyy, lịch); Giới tính* (mặc định Nam); Thôn*; Số điện thoại* (+84, «0912 345 678»); checkbox không smartphone; «Hệ thống tự kiểm tra trùng khi lưu.»; «Huỷ», «Lưu học viên»
- **Checklist áp dụng (đủ cả mục):** §1 Giao diện chung (19) · §3 Droplist (18) · §5 Date picker (19) · §7 Radio (11) · §18 CRUD (20) · §22 Responsive/dark mode (10) · §23 I18n/đối chiếu prototype (7) · §2.1 Textbox chung ×2 (58) · §2.4 SĐT (13) · §6.1 Checkbox đơn (12) · §13.1 Nút chung ×2 (18)
  - Ghi chú: Textbox chung: Họ tên, SĐT (ngoài 2.4).
- **Case cũ đã phủ (nghiệp vụ, không sinh lại):** HVHS_01–02, HVHS_04–06, HVHS_13–19, HVHST_01
- **Ước tính:** checklist 205 + nhánh mới 7 = **212**
- **Chỗ hở:** Q-NEW-DT-18
- **Lệch design:** Không có CCCD (D-33 Q-EL-11 bắt buộc từ 14 tuổi) và không ghi nhận phiếu đồng ý (D-33 Q-EL-73, HVHS_19).

```text
Thêm học viên
├─ Bắt buộc
│  ├─ [P1] Lần lượt bỏ Họ tên / Ngày sinh / Thôn / SĐT → báo tại trường
│  └─ [P1] Người không có điện thoại: SĐT vẫn đánh * → ghi Spec mismatch (đối chiếu HVHS_13)
├─ Định dạng
│  ├─ [P1] SĐT có +84 sẵn mà gõ số bắt đầu 0 → lưu đúng một đầu số
│  └─ [P1] Ngày sinh gõ tay và chọn lịch cho cùng kết quả; ngày không tồn tại; ngày tương lai
└─ Lưu
   ├─ [P1] Trùng khi lưu → hiện hồ sơ nghi trùng và lựa chọn, không mất dữ liệu đã nhập
   ├─ [P1] Chạm «Lưu» liên tiếp chỉ tạo một hồ sơ
   └─ [P2] «Huỷ» khi đã nhập → hỏi xác nhận
```

### 16. Nhập Excel

- **File design:** `MB-TT-HocVien-NhapExcel.dc.html`
- **Control đọc được:** Tên file + số dòng + giờ kiểm tra, «Chọn file khác»; đếm Hợp lệ/Trùng/Có lỗi; tab; dòng trùng («Kiểm tra», «Bỏ qua», «Đổi lựa chọn»); popup gộp («Thêm hồ sơ mới»/«Gộp hồ sơ»); dòng lỗi («Sửa», «Bỏ qua», «Sửa lại»); «Tải file các dòng lỗi»; popup sửa dòng; «Lưu N học viên»; «Về danh sách học viên»
- **Checklist áp dụng (đủ cả mục):** §1 Giao diện chung (19) · §5 Date picker (19) · §14 Popup/hộp thoại ×2 (24) · §22 Responsive/dark mode (10) · §23 I18n/đối chiếu prototype (7) · §13.7 Import (30) · §10.1 Upload 1 file (40) · §2.1 Textbox chung ×3 (87) · §2.4 SĐT (13) · §13.5 Xuất file (15) · §13.1 Nút chung ×5 (45) · §15.2 Hiển thị cột/thẻ (14) · §15.4 Rỗng/lỗi (6)
  - Ghi chú: 13.7 và 10.1 cho bước chọn file (màn chưa thiết kế, các case đó PENDING); kèm references/import-excel.md.
- **Case cũ đã phủ (nghiệp vụ, không sinh lại):** HVHS_09–12, HVHST_02, HVHST_05
- **Ước tính:** checklist 329 + nhánh mới 13 = **342**
- **Chỗ hở:** Q-NEW-DT-7, -18
- **Lệch design:** Cột nhập/so trùng không có CCCD.

```text
Nhập Excel
├─ Kết quả kiểm tra
│  ├─ [P1] Hợp lệ + Trùng + Có lỗi = tổng dòng
│  ├─ [P1] Lỗi nêu đúng dòng, cột, lý do («Sai số điện thoại», «Sai thôn/bản/tổ»)
│  └─ [P1] «Còn N dòng chưa xử lý…» khớp và chặn lưu khi N > 0
├─ Xử lý dòng
│  ├─ [P0] «Gộp hồ sơ» cập nhật hồ sơ cũ, không tạo mới
│  ├─ [P1] «Thêm hồ sơ mới» / «Bỏ qua» / «Đổi lựa chọn» đếm lại đúng
│  ├─ [P0] Sửa dòng nhưng vẫn sai → không chuyển sang hợp lệ (design lưu không kiểm)
│  ├─ [P1] Sửa thôn chỉ chọn trong danh mục (design là ô gõ tự do)
│  └─ [P2] Sửa trong app không đổi file gốc
└─ Lưu
   ├─ [P0] Số lưu = thêm mới + gộp − bỏ qua; câu tóm tắt khớp, nút «Lưu N» không gọi gộp là thêm
   ├─ [P0] Chạm «Lưu» hai lần không nhân đôi
   ├─ [P1] Đứt mạng giữa chừng: hoặc lưu đủ hoặc không lưu
   ├─ [P1] «Tải file các dòng lỗi» đúng dòng, đúng lý do, nhập lại được
   └─ [P1] «Chọn file khác» bỏ kết quả cũ
```

## Sheet `DUI-KQ Kết quả & kiểm tra` (prefix `DUIKQ`)

### 17. Kết quả học tập (có / không điểm tối thiểu)

- **File design:** `MB-TT-KetQuaHocTap.dc.html`, `MB-TT-KetQuaHocTap-KhongDiem.dc.html`
- **Control đọc được:** Điều kiện «≥ 8/10 buổi và điểm ≥ 5» / «không yêu cầu điểm tối thiểu»; thống kê Đạt, điểm TB, %; thanh Đạt/Thiếu buổi/Chưa đạt điểm/Chưa có điểm; tab Tất cả/Đạt/Chưa đạt; ô «Nhập» trên dòng; hộp «Nhập điểm kiểm tra» («Điểm bài kiểm tra*», «VD: 7,5», «Điểm phải từ 0 đến 10», «Lưu điểm», «Huỷ»); «Xuất Excel»; «Cấp chứng nhận (N)»
- **Checklist áp dụng (đủ cả mục):** §1 Giao diện chung (19) · §14 Popup/hộp thoại (12) · §22 Responsive/dark mode (10) · §23 I18n/đối chiếu prototype (7) · §2.7 Textbox số ×2 (30) · §13.5 Xuất file (15) · §13.1 Nút chung ×3 (27) · §15.2 Hiển thị cột/thẻ (14) · §15.4 Rỗng/lỗi (6)
- **Case cũ đã phủ (nghiệp vụ, không sinh lại):** TTKQ_15–24, TTKQ_33
- **Ước tính:** checklist 140 + nhánh mới 12 = **152**
- **Chỗ hở:** Q-NEW-DT-19
- **Lệch design:** Hộp «Nhập điểm» và nút mở không nối; ô nhập trên dòng không lưu.

```text
Kết quả học tập (có / không điểm tối thiểu)
├─ Phân loại
│  ├─ [P1] Số trên thống kê/tab/thanh cộng đúng sĩ số
│  ├─ [P1] Không điểm tối thiểu: đạt chỉ theo số buổi; hiện «Điểm kiểm tra chỉ để tham khảo…»
│  └─ [P2] Người vừa thiếu buổi vừa chưa đạt điểm chỉ đếm một nhóm trên thanh
├─ Nhập điểm
│  ├─ [P1] Phẩy thập phân «7,5»; 0 và 10 hợp lệ; -0,1 và 10,1 báo «Điểm phải từ 0 đến 10», «Lưu điểm» mờ
│  ├─ [P1] Hai chữ số thập phân; dấu chấm (Q-NEW-DT-19)
│  ├─ [P0] Nhập trên dòng phải lưu được (design không có nút lưu) và còn sau tải lại
│  ├─ [P1] Lưu → toast nêu Đạt/Chưa đạt điểm, thống kê đổi ngay
│  ├─ [P2] Đường mở hộp nhập điểm (design không có nút mở)
│  └─ [P1] Sửa điểm sau khi đã cấp chứng nhận
└─ Cấp chứng nhận / xuất
   ├─ [P0] «Cấp chứng nhận (N)» có xác nhận; chỉ người Đạt
   ├─ [P1] Bấm lại không cấp trùng
   └─ [P1] Excel khớp danh sách và điểm trên màn
```

### 18. Tạo bài kiểm tra

- **File design:** `MB-TT-KiemTra.dc.html`
- **Control đọc được:** Stepper số buổi (8)/điểm (5); toggle chứng nhận; Tên bài*; radio «Trên ứng dụng»/«Trên giấy»; Thời gian (phút) stepper; Ngày kiểm tra; «Câu hỏi (3) · mỗi câu 3,3 điểm» (thêm/sửa/xoá); «Lưu nháp», «Lưu bài kiểm tra»
- **Checklist áp dụng (đủ cả mục):** §1 Giao diện chung (19) · §5 Date picker (19) · §7 Radio (11) · §14 Popup/hộp thoại (12) · §18 CRUD (20) · §22 Responsive/dark mode (10) · §23 I18n/đối chiếu prototype (7) · §9.1 Numeric up-down ×3 (36) · §8.1 Toggle form (9) · §2.1 Textbox chung (29) · §13.6 Dòng động (21) · §13.1 Nút chung ×2 (18)
- **Case cũ đã phủ (nghiệp vụ, không sinh lại):** TTKQ_15–19, TTKQ_33
- **Ước tính:** checklist 211 + nhánh mới 8 = **219**
- **Chỗ hở:** Q-NEW-DT-3, -19
- **Lệch design:** Soạn bài ở lớp trong khi màn Xem ghi «soạn ở khoá học». Câu hỏi 3,3 điểm cộng 9,9.

```text
Tạo bài kiểm tra
├─ Hình thức kiểm tra
│  ├─ [P1] Đổi Trên ứng dụng ↔ Trên giấy: trường và gợi ý đổi đúng
│  └─ [P1] Trên giấy: không đòi câu hỏi trên app
├─ Điểm
│  ├─ [P0] Tổng điểm bài làm đúng hết = 10 (3 × 3,3 = 9,9)
│  ├─ [P1] Thêm/xoá câu → điểm mỗi câu tính lại
│  └─ [P1] Điều kiện đặt ở lớp khớp điều kiện khoá; đổi có ảnh hưởng khoá không (Q-NEW-DT-3)
└─ Lưu
   ├─ [P1] Bỏ Tên bài; 0 câu hỏi
   ├─ [P1] «Lưu nháp» học viên không thấy
   └─ [P1] Sửa bài sau khi đã có người làm bị chặn/cảnh báo
```

### 19. Xem bài kiểm tra

- **File design:** `MB-TT-KiemTra-Xem.dc.html`
- **Control đọc được:** Chỉ đọc; «Bài kiểm tra được soạn ở khoá học, lớp chỉ xem, không sửa được.»; «Xem kết quả học tập»
- **Checklist áp dụng (đủ cả mục):** §1 Giao diện chung (19) · §12 Link (10) · §17 Màn xem chi tiết (10) · §22 Responsive/dark mode (10) · §23 I18n/đối chiếu prototype (7) · §2.8 Chỉ đọc (4)
- **Case cũ đã phủ (nghiệp vụ, không sinh lại):** TTKQ_15
- **Ước tính:** checklist 60 + nhánh mới 3 = **63**
- **Chỗ hở:** Q-NEW-DT-3
- **Lệch design:** Xem mục trên.

```text
Xem bài kiểm tra
└─ Chỉ đọc
   ├─ [P1] Không sửa được câu hỏi/điều kiện bằng UI và deep link
   ├─ [P2] Nội dung khớp bài đã soạn ở khoá
   └─ [P2] «Xem kết quả học tập» đúng lớp
```

## Sheet `DUI-KS Khảo sát` (prefix `DUIKS`)

### 20. Danh sách khảo sát

- **File design:** `MB-TT-KhaoSat.dc.html`
- **Control đọc được:** Tab Đang mở/Nháp/Đã đóng; «Tìm khảo sát»; thẻ; «Không có khảo sát phù hợp»; «Tạo đợt khảo sát»
- **Checklist áp dụng (đủ cả mục):** §1 Giao diện chung (19) · §22 Responsive/dark mode (10) · §23 I18n/đối chiếu prototype (7) · §2.1 Textbox chung (29) · §2.6 Ô tìm kiếm (8) · §13.1 Nút chung (9) · §15.2 Hiển thị cột/thẻ (14) · §15.4 Rỗng/lỗi (6)
- **Case cũ đã phủ (nghiệp vụ, không sinh lại):** TTKQ_01
- **Ước tính:** checklist 102 + nhánh mới 3 = **105**
- **Chỗ hở:** —
- **Lệch design:** —

```text
Danh sách khảo sát
└─ Lọc
   ├─ [P2] Tab + tìm kết hợp
   ├─ [P1] Thẻ theo tab mở đúng màn (chi tiết / soạn nháp / kết quả)
   └─ [P1] Đợt quá ngày đóng tự sang «Đã đóng»
```

### 21. Chi tiết đợt đang mở

- **File design:** `MB-TT-KhaoSat-ChiTiet.dc.html`
- **Control đọc được:** Số phiếu, % «Học viên đã làm», Qua điện thoại / Cán bộ nhập hộ, biểu đồ, x/y hộ theo thôn, «Gia hạn», «Đóng khảo sát»
- **Checklist áp dụng (đủ cả mục):** §1 Giao diện chung (19) · §5 Date picker (19) · §14 Popup/hộp thoại ×2 (24) · §16 Workflow trạng thái (15) · §17 Màn xem chi tiết (10) · §22 Responsive/dark mode (10) · §23 I18n/đối chiếu prototype (7) · §13.1 Nút chung ×2 (18) · §15.2 Hiển thị cột/thẻ (14)
- **Case cũ đã phủ (nghiệp vụ, không sinh lại):** TTKQ_02–03, HVKS_01–05
- **Ước tính:** checklist 136 + nhánh mới 5 = **141**
- **Chỗ hở:** Q-NEW-DT-7, -20
- **Lệch design:** Nhãn «Học viên đã làm» lệch đơn vị hộ.

```text
Chi tiết đợt đang mở
├─ Số liệu
│  ├─ [P1] Phiếu = điện thoại + nhập hộ; tổng thôn = tổng phiếu
│  └─ [P1] Đơn vị % đúng cách tính: hộ hay người (design ghi «Học viên đã làm» khi đơn vị là hộ)
└─ Gia hạn / đóng
   ├─ [P0] «Đóng khảo sát» phải xác nhận; sau đóng dân và thôn không gửi được
   ├─ [P1] Gia hạn: ngày mới phải sau ngày đóng hiện tại
   └─ [P1] Gửi phiếu đúng lúc đợt vừa đóng
```

### 22. Kết quả khảo sát

- **File design:** `MB-TT-KhaoSat-KetQua.dc.html`
- **Control đọc được:** Số phiếu, %, theo thôn, 4 câu, «Xem tất cả 57 góp ý», «Xuất Excel», «Dùng lại câu hỏi»
- **Checklist áp dụng (đủ cả mục):** §1 Giao diện chung (19) · §17 Màn xem chi tiết (10) · §22 Responsive/dark mode (10) · §23 I18n/đối chiếu prototype (7) · §13.5 Xuất file (15) · §13.1 Nút chung ×2 (18) · §15.4 Rỗng/lỗi (6)
- **Case cũ đã phủ (nghiệp vụ, không sinh lại):** TTKQ_02, HVKS_02, HVKS_04
- **Ước tính:** checklist 85 + nhánh mới 6 = **91**
- **Chỗ hở:** Q-NEW-DT-20
- **Lệch design:** Số liệu mẫu không cộng khớp.

```text
Kết quả khảo sát
├─ Số liệu
│  ├─ [P0] Tổng theo thôn = tổng phiếu (design 340 so với 412)
│  ├─ [P1] Tỉ lệ mỗi câu đúng mẫu số; câu chọn nhiều cho phép tổng > 100%
│  └─ [P2] Đợt 0 phiếu
└─ Thao tác
   ├─ [P1] «Xem tất cả» đủ số góp ý, không lộ danh tính ngoài phạm vi
   ├─ [P1] Excel khớp màn
   └─ [P1] «Dùng lại câu hỏi» tạo nháp mới đủ câu, không đổi đợt cũ
```

### 23. Tạo đợt khảo sát

- **File design:** `MB-TT-KhaoSat-Tao.dc.html`
- **Control đọc được:** Tên đợt*; Lời giới thiệu; Ngày mở*/đóng*; radio Mỗi hộ/Mỗi người 1 phiếu; Phạm vi* «Tất cả thôn/bản/tổ (6)»; thẻ câu hỏi (loại, «Chuyển câu n lên», «Xoá câu», nội dung, lựa chọn thêm/xoá, «Số lựa chọn tối đa», «Bắt buộc trả lời»); «Chọn loại câu hỏi»: Chọn một/Chọn nhiều/Đánh giá (1–5 sao)/Trả lời ngắn; «Thông báo trên ứng dụng người dân», «Giao cán bộ thôn/bản/tổ nhập hộ»; «Lưu nháp», «Mở khảo sát»
- **Checklist áp dụng (đủ cả mục):** §1 Giao diện chung (19) · §3 Droplist ×2 (36) · §5 Date picker ×2 (38) · §7 Radio (11) · §14 Popup/hộp thoại (12) · §18 CRUD (20) · §22 Responsive/dark mode (10) · §23 I18n/đối chiếu prototype (7) · §2.1 Textbox chung ×2 (58) · §2.10 Textarea (8) · §13.6 Dòng động ×2 (42) · §9.1 Numeric up-down (12) · §6.1 Checkbox đơn ×3 (36) · §13.1 Nút chung ×2 (18)
  - Ghi chú: 13.6: danh sách câu hỏi và danh sách lựa chọn. 3: phạm vi, loại câu.
- **Case cũ đã phủ (nghiệp vụ, không sinh lại):** TTKQ_01, TTKQ_04
- **Ước tính:** checklist 327 + nhánh mới 11 = **338**
- **Chỗ hở:** Q-NEW-DT-20
- **Lệch design:** —

```text
Tạo đợt khảo sát
├─ Câu hỏi
│  ├─ [P1] Mỗi loại trong 4 loại hiển thị đúng ở người dân
│  ├─ [P1] Đổi loại câu đã nhập lựa chọn → cảnh báo mất dữ liệu
│  ├─ [P2] «Chuyển lên» đổi thứ tự; câu đầu không chuyển lên
│  ├─ [P1] «Số lựa chọn tối đa» chặn ở 1..5 và không vượt số lựa chọn thực có
│  └─ [P1] Chọn một/nhiều với <2 lựa chọn hoặc lựa chọn trống/trùng
└─ Mở đợt
   ├─ [P0] «Mở khảo sát» có xác nhận vì «không sửa được câu hỏi»
   ├─ [P1] Bỏ Tên / Ngày mở / Ngày đóng / phạm vi; 0 câu hỏi
   ├─ [P1] Ngày mở tương lai → chưa nhận phiếu
   ├─ [P1] Mỗi hộ 1 phiếu: người thứ hai cùng hộ bị chặn/ghi đè
   ├─ [P1] Hai checkbox thông báo/giao thôn đúng tác dụng
   └─ [P2] «Lưu nháp» rồi mở lại giữ đủ
```

## Sheet `DUI-AUDIT Bù phủ` (prefix `DUIAU`)

### AUDIT-BU-PHU (ngoài control từng màn)

- **Control đọc được:** Lớp bắt buộc, áp một lần cho cả app cán bộ; checklist mục 19 (ATTT).
- **Checklist áp dụng (đủ cả mục):** §19 ATTT (40)
- **Case cũ đã phủ (nghiệp vụ, không sinh lại):** TTHS_05, KSL_03–05, DD_17, KSL_11, HVHST_07, ONTT_10–11
- **Ước tính:** checklist 40 + nhánh mới 24 = **64**
- **Chỗ hở:** Q-EL-01 (tài khoản theo vai), Q-EL-37
- **Lệch design:** —

```text
AUDIT-BU-PHU (ngoài control từng màn)
├─ Phân quyền ngoài UI (site-audit B)
│  ├─ [P0] Gọi API ghi (khoá, lớp, lịch) bằng vai không được phép
│  ├─ [P0] Gọi API đọc hồ sơ/SĐT học viên ngoài phạm vi
│  ├─ [P0] Đổi ID lớp/học viên/khảo sát của Trung tâm khác trên deep link
│  ├─ [P0] Cán bộ Trung tâm gọi API gộp hồ sơ, cấp thẻ, cấp chứng nhận, khóa
│  └─ [P1] Link tài liệu/ảnh minh chứng/PDF thẻ mở khi chưa đăng nhập
├─ Upload (B)
│  ├─ [P0] Tệp thực thi đổi đuôi ở ảnh bìa, tài liệu, ảnh minh chứng (D-29)
│  ├─ [P1] Tên tệp chứa script / đường dẫn
│  └─ [P1] Tiêm công thức vào Excel xuất (tên học viên bắt đầu «=»)
├─ Phiên (B)
│  ├─ [P0] Thu hồi quyền / khoá tài khoản khi app đang mở → request kế bị từ chối
│  ├─ [P0] Đăng xuất xoá dữ liệu học viên và hàng chờ offline đúng cách, không mất lượt chưa đồng bộ mà không báo
│  └─ [P1] Hết phiên khi đang nhập form → đăng nhập lại không mất dữ liệu
├─ Heuristic UX (A/C)
│  ├─ [P1] Rà mọi thao tác không đảo ngược có xác nhận
│  ├─ [P1] Mọi lỗi mạng/máy chủ có thông báo, không im lặng
│  ├─ [P1] Không lộ key dịch, mã lỗi thô, dữ liệu mẫu
│  ├─ [P2] Mọi form đóng khi đang nhập dở phải hỏi
│  ├─ [P2] «Đóng quản lý trung tâm» có ở mọi màn (HocVien-NhapExcel thiếu)
│  └─ [P2] Nút quay lại về đúng màn trước
├─ Responsive (D)
│  ├─ [P1] 360 px và 390 px: không tràn ngang trên 23 màn
│  ├─ [P1] Hộp thoại/sheet không bị cắt đáy, có bàn phím ảo vẫn bấm được nút lưu
│  ├─ [P2] Vùng chạm nhỏ, chữ nhỏ: ghi số đo
│  └─ [P3] 1366 px: bố cục không vỡ
└─ Hiệu năng & route (D)
   ├─ [P2] Tải lạnh màn Quản lý, Điểm danh: ghi số đo, ngưỡng PENDING
   ├─ [P2] Danh sách 46+ học viên trên mạng chậm: ghi số đo
   └─ [P1] Mở URL từng màn khi chưa đăng nhập → về đăng nhập, không lộ dữ liệu
```

## 4. Câu hỏi mới (mã tạm, chưa ghi vào `pending/`)

| Mã | Câu hỏi | Chặn phần nào |
|---|---|---|
| Q-NEW-DT-1 | «Video bài giảng» có là hình thức thứ 4 không? Tính vào chỉ số 6 thế nào? | Tạo khoá, form lớp video |
| Q-NEW-DT-2 | Buổi thiếu ảnh minh chứng có bị loại khỏi báo cáo/lượt không? | Buổi học, tổng quan |
| Q-NEW-DT-3 | Bài kiểm tra soạn ở khoá hay ở lớp; lớp được đổi điều kiện hoàn thành không? | Kiểm tra, kết quả |
| Q-NEW-DT-4 | «Nội dung buổi học» sửa ở buổi có hiệu lực cho lớp hay cả khoá? | Buổi học |
| Q-NEW-DT-5 | Công bố khoá/lớp làm ở đâu trên app; «Lưu nháp» đòi trường nào? | Danh sách, tạo khoá |
| Q-NEW-DT-6 | Câu hỏi kiểm tra nhanh đánh dấu đáp án đúng ở đâu? | Soạn bài |
| Q-NEW-DT-7 | Các màn thiếu: gộp hồ sơ (HocVien-Gop), tạo lớp mới, sửa hồ sơ, thêm học viên vào lớp, chọn/tải mẫu Excel, gia hạn/đóng khảo sát, khóa số liệu — bổ sung design hay chỉ làm trên web? | Nhiều màn |
| Q-NEW-DT-8 | Số buổi lệch số khoá quy định, hoặc kết thúc khi chưa đủ buổi: chặn hay cảnh báo? | Form lớp, chi tiết lớp |
| Q-NEW-DT-9 | Liên kết phòng học bắt buộc hay để hệ thống tạo? | Form lớp |
| Q-NEW-DT-10 | «Mục tiêu 80%» chuyên cần lấy từ đâu? | Quản lý |
| Q-NEW-DT-11 | Độ dài tối đa, giới hạn số, học phí có thu tiền không? | Case biên form |
| Q-NEW-DT-12 | Khoảng cho phép của các stepper điều kiện hoàn thành? | Tạo khoá, kiểm tra |
| Q-NEW-DT-13 | Cách đếm badge và hiển thị khi năm không có dữ liệu? | Quản lý |
| Q-NEW-DT-14 | «Nhắc lịch» gửi ngay hay qua hộp chọn người nhận; giới hạn gửi lại? | Lịch học |
| Q-NEW-DT-15 | QR buổi đổi theo chu kỳ không (24 giây)? Mất mạng học viên tự quét được không? | Điểm danh |
| Q-NEW-DT-16 | «Hoàn tất điểm danh»: người chưa đánh dấu ghi Vắng không; Đi muộn/Về sớm nhập ở đâu? | Điểm danh |
| Q-NEW-DT-17 | Đăng ký có cần duyệt không (đối chiếu D-22, D-25, D-35)? | Đăng ký học |
| Q-NEW-DT-18 | App di động thu CCCD và phiếu đồng ý ở đâu; vai nào xem SĐT đầy đủ? | Hồ sơ |
| Q-NEW-DT-19 | Điểm nhận mấy chữ số thập phân, làm tròn; tổng 9,9 xử lý sao? | Kết quả, kiểm tra |
| Q-NEW-DT-20 | Tỉ lệ khảo sát tính theo hộ hay người, mẫu số lấy từ đâu? | Khảo sát |

Câu cũ còn mở dùng lại: Q-EL-01, Q-EL-37, Q-EL-89, Q-EL-109, Q-EL-158. Không hỏi lại các câu đã đóng ở D-29, D-32..D-35.

## 5. Tổng hợp sheet đề xuất

| Sheet | Prefix | File design | Checklist | Nhánh mới | Tổng | P0 | P1 | P2 | P3 |
|---|---|---|---|---|---|---|---|---|---|
| DUI-QL Quản lý | DUIQL | 1 | 153 | 13 | 166 | 1 | 43 | 81 | 41 |
| DUI-KH Khóa học | DUIKH | 10 | 1022 | 52 | 1074 | 61 | 371 | 473 | 169 |
| DUI-LH Lớp học | DUILH | 4 | 651 | 28 | 679 | 35 | 239 | 298 | 107 |
| DUI-BH Buổi & lịch học | DUIBH | 2 | 457 | 23 | 480 | 33 | 165 | 205 | 77 |
| DUI-DD Điểm danh & thẻ | DUIDD | 3 | 243 | 24 | 267 | 13 | 91 | 113 | 50 |
| DUI-DK Đăng ký học | DUIDK | 1 | 174 | 9 | 183 | 12 | 64 | 77 | 30 |
| DUI-HV Hồ sơ học viên | DUIHV | 4 | 873 | 36 | 909 | 52 | 311 | 395 | 151 |
| DUI-KQ Kết quả & kiểm tra | DUIKQ | 4 | 411 | 23 | 434 | 20 | 147 | 189 | 78 |
| DUI-KS Khảo sát | DUIKS | 4 | 650 | 25 | 675 | 31 | 233 | 294 | 117 |
| DUI-AUDIT Bù phủ | DUIAU | 0 | 40 | 24 | 64 | 23 | 28 | 12 | 1 |
| **Tổng** | | **33** | **4674** | **257** | **4931** | **281** | **1692** | **2137** | **821** |

Đề xuất thứ tự gen: happy path → nhánh mới P0/P1 (257 nhánh mới, gồm mọi mức) → checklist theo từng sheet.

## 6. Not covered

| Hạng mục | Lý do |
|---|---|
| STT 110–111 (06 chỉ số, cảnh báo) | Không có màn MB-TT |
| STT 122–125 (phòng trực tuyến, kết hợp, trình chiếu offline, liên xã) | Không có màn MB-TT; chỉ có nút «Trình chiếu» ở Buổi học. Logic: ONTT_*, ONLX_* |
| STT 126–129 (số hóa, tin tức/thông báo, tìm kiếm chung, hướng dẫn) | Không có màn MB-TT |
| Màn cá nhân cán bộ (`MB-CaNhan-CanBo`), đăng nhập | Ngoài tiền tố MB-TT |
| §13.3, §13.4, §15.1 phân trang, §4 combobox | Design không có control; danh sách dài không phân trang → hỏi khi có app |
| §2.3, §2.9, §2.11 (email, slug, mật khẩu), §21 đăng nhập, §24 SEO | Không có control trên các màn này |
| Đối chiếu pixel, màu, font | Chưa có app; đối chiếu khi có bản giao (§23) |
| Chạy thật, đo hiệu năng, kiểm API | Chưa có app/tài khoản (Q-EL-01) |
