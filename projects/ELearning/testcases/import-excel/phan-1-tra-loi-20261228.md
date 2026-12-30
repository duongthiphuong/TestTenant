# Phần 1 · Trả lời câu hỏi làm rõ — Nhập từ Excel · ELearning

- Ngày ghi: 28/12/2026
- Trạng thái: **QA duyệt ngày 28/12/2026, không chọn G1**. Kịch bản ở `phan-2-kich-ban-20261228.md`.
- Nguồn quy tắc: `.claude/skills/gen-testcase/references/import-excel.md`, checklist 13.7 và 10.1, R-92…R-96, `authz-depth.md`.
- Nguồn dự án: `docs/_extract/danh-muc-chuc-nang.md` STT 14, 76, 114, 139, 60, 103; design `MB-TT-HocVien-NhapExcel`, `MB-TT-HocVien-Them`, `CongQuanTriDonVi`; `decisions.md`; probe live 24/12.
- Đây là đề xuất kiểm thử. Không ghi vào `decisions.md`.

Quy ước khi viết kịch bản và test case:

- **đề xuất**: oracle tạm. Expected ghi «theo đề xuất câu n». Đổi đề xuất thì sửa cả nhóm case gắn câu đó.
- **[CHỐT]**: ghi nhận hành vi thực tế, chưa chấm đạt/không đạt.
- **quan sát**: chỉ ghi nhận, không chấm.
- **chờ BA**: thiếu luật nghiệp vụ, để trống phần đó.
- **Đã chốt (D-xx)**: luật dự án đã có trong `decisions.md`, chấm bình thường.

## Phạm vi

| Luồng | Nguồn | Case hiện có | Ghi chú môi trường |
|---|---|---|---|
| Hồ sơ học viên, web Trung tâm | STT 14 | HVHS_09–12 | Live 24/12 ở `/admin/elearning/learners` chưa thấy nút nhập Excel |
| Hồ sơ học viên, web thôn | STT 76 | HVHST_02, HVHST_05 | Thiếu tài khoản thôn (Q-EL-01) |
| Hồ sơ học viên, app Trung tâm | STT 114, `MB-TT-HocVien-NhapExcel` | UITHV_32–44 | Chưa có bản dựng app; design thiếu màn chọn/tải mẫu (Q-EL-169) |
| Hồ sơ học viên, app thôn | STT 139 | Không có case riêng | Chưa có design app thôn |
| Tài khoản, web quản trị đơn vị | `CongQuanTriDonVi` «Nhập từ Excel» | UIWBP_05 (chỉ lane security) | Danh mục chức năng không nêu nhập Excel tài khoản; thiếu tài khoản quản trị đơn vị (Q-EL-01) |

## Hiện trạng so với checklist 13.7

| Mục 13.7 | Hiện có | Còn thiếu |
|---|---|---|
| Giao diện, tải mẫu, W0 | Mẫu chỉ nằm trong tiên quyết HVHS_09, HVHST_02 | Case W0 đối chiếu header, sheet, named range |
| Định dạng, dung lượng | HVHS_12 (.txt), UIWBP_05 | .xls, CSV, đuôi hoa, không đuôi, hai đuôi, 0 KB, tên tệp, biên dung lượng |
| Tệp hợp lệ toàn bộ | HVHS_09, HVHST_02 | Đối chiếu đủ từng cột, mã hồ sơ, đơn vị giữ |
| Tệp rỗng, chỉ có tiêu đề | Không | Cả hai |
| Lệch tiêu đề cột | Không | Thiếu, thừa, sai tên, sai thứ tự, khoảng trắng, hoa thường, ký tự ẩn, mất dấu * |
| Số dòng tối đa | Không | Biên dòng và cấm bỏ dòng im lặng |
| Dòng trống xen giữa | Không | Dòng rỗng, dòng toàn khoảng trắng |
| Validate từng ô | HVHS_11 (thiếu họ tên), UITHV_33 | Từng cột bắt buộc, kiểu, độ dài, danh mục, ngày |
| Một điều kiện một dòng | HVHST_05 | HVHS_10 kèm dòng đối chứng; UITHV_35, 37, 38, 39 dùng tệp 8 dòng |
| Bảng quyết định trường điều kiện | Không | CCCD theo tuổi, đối chứng HVHS_14–17 |
| Trùng lặp | HVHS_10, UITHV_35, 36 | Trùng trong cùng tệp, trùng CCCD khác SĐT, trùng tên khác CCCD, thôn nhập dòng trùng |
| Lỗi một phần | HVHS_11, UITHV_34, 40 | Đã có trên học viên; thiếu trên tài khoản |
| Báo lỗi và tổng | UITHV_32, 33, 43 | Web chưa kiểm tổng và cách đánh số dòng |
| Xem trước | UITHV_34–41, 44 | Web chưa biết có bước xem trước |
| Ngày tháng | Không | Định dạng, ngày không tồn tại, tương lai, serial |
| Tiếng Việt, emoji, mã hóa CSV | HVHS_09 kiểm dấu | Emoji, mã hóa CSV nếu nhận CSV |
| Công thức, ô gộp, nhiều sheet, sheet ẩn, số 0 đầu | Không | Toàn bộ |
| Mật khẩu, tệp hỏng, tệp đang mở | Không | Toàn bộ |
| Nhập lại, nhập đồng thời | UITHV_41 (chạm hai lần) | Nhập lại cùng tệp, hai người cùng lúc |
| Dữ liệu lớn, lỗi giữa chừng | UITHV_42 | Theo câu 27 |
| Injection | Không | Lane security |
| Quyền | HVHST_05 (phạm vi thôn) | Vai không quyền, chưa đăng nhập, API |
| Nhật ký | Không | Người nhập, thời điểm, số dòng |
| Sau import và dọn | Có dọn theo tiền tố | Đọc lại mã, trạng thái, đơn vị |

## Bảng trả lời

### Chung

| Câu | Chỗ mơ hồ | Nội dung dùng để thiết kế | Cách chấm |
|---|---|---|---|
| 1 | Màn live chưa có nút nhập Excel | Vẫn viết case theo STT 14, 76. Khi chạy mà không có nút thì Blocked và ghi Spec mismatch. | Đã chốt (D-12) |
| 2 | Mẫu nhập gồm cột nào | Dùng mẫu tải từ hệ thống. W0 chép nguyên văn từng header, sheet, named range và đối chiếu với các trường của STT 14: họ tên, năm sinh, giới tính, thôn/bản/tổ, số điện thoại. Cột CCCD đối chiếu D-33 Q-EL-11. | Đã chốt (D-31 Q-EL-69) cho việc dùng mẫu hệ thống. Danh sách cột: quan sát |
| 3 | Định dạng tệp được nhận | `.xlsx` được nhận. `.xls` và CSV chỉ chấm khi UI ghi hỗ trợ. Tệp ngoài danh sách UI bị từ chối. | `.xlsx`: đề xuất. `.xls`, CSV: [CHỐT]. Tệp thực thi: đã chốt (D-29 Q-EL-104) |
| 4 | Dung lượng tối đa | Lấy theo UI. UI không ghi số thì đo. Có số mà chưa rõ đơn vị thì đo quanh cả cách hiểu 1024² và 10⁶. Tệp thử lớn về dung lượng, ít dòng. | quan sát (D-29, R-96) |
| 5 | Số dòng tối đa mỗi lần | Chưa có ngưỡng. Chỉ chạy biên khi UI hoặc BA nêu số. Bỏ dòng im lặng luôn là lỗi. | Ngưỡng: chờ BA. Bỏ dòng im lặng: đã chốt (D-31 Q-EL-69) |
| 6 | Tệp rỗng hoặc chỉ có tiêu đề | Báo rõ không có dữ liệu, không tạo bản ghi. | đề xuất |
| 7 | Lệch tiêu đề cột | Thiếu cột bắt buộc thì từ chối cả tệp và nêu tên cột. Thừa cột, sai tên, sai thứ tự, khoảng trắng, hoa thường, zero-width, NBSP, mất dấu * thì ghi nhận. Nếu nhận thì dữ liệu phải vào đúng trường. | Thiếu cột bắt buộc: đề xuất. Các lệch khác: [CHỐT] |
| 8 | Dòng trống hoặc toàn khoảng trắng xen giữa | Ghi nhận bỏ qua hay báo lỗi. Tổng báo cáo bằng thành công + lỗi + bỏ qua. | [CHỐT] |
| 9 | Tệp có cả dòng đúng và dòng lỗi | Lưu dòng đúng hoặc hủy cả tệp đều đạt. Phải báo dòng lỗi, không bỏ dòng im lặng. | Đã chốt (D-31 Q-EL-69) |
| 10 | Cách đánh số dòng lỗi | Báo đủ dòng, cột, lý do. Cách đánh số theo dòng Excel hay STT khi có dòng trống xen giữa thì ghi nhận. | Có dòng, cột, lý do: đề xuất. Cách đánh số: [CHỐT] |
| 11 | Công thức, ô gộp, nhiều sheet, sheet ẩn, filter, table | Ghi nhận cách đọc. Không lỗi máy chủ và không bỏ dòng im lặng. | [CHỐT] |
| 12 | Tệp có mật khẩu, tệp hỏng, tệp đang mở | Báo lỗi dễ hiểu, không lỗi máy chủ, không tạo bản ghi. | đề xuất |
| 13 | Nhật ký nhập | Ghi nhận có lưu người nhập, thời điểm, số dòng không. | quan sát |
| 14 | Web có bước xem trước không | Chưa biết. Có thì kiểm sửa dòng, bỏ dòng, lưu hai lần. Không có thì Not test nhánh này. | quan sát |

### Hồ sơ học viên

| Câu | Chỗ mơ hồ | Nội dung dùng để thiết kế | Cách chấm |
|---|---|---|---|
| 15 | Cột bắt buộc | Theo dấu * trên form tạo tay và trên mẫu. Ô chỉ có khoảng trắng hoặc NBSP được coi là trống. | Đã chốt (D-31 Q-EL-66). Khoảng trắng, NBSP: đề xuất |
| 16 | CCCD theo tuổi | Trên 14 tuổi thiếu CCCD thì dòng bị lỗi. Dưới 14 tuổi để trống thì nhận. Đúng năm biên 14 tuổi thì ghi nhận. Case ngược: dưới 14 tuổi vẫn điền CCCD thì nhận và lưu đúng. Đối chứng HVHS_14, 15, 17. | Đã chốt (D-33 Q-EL-11, D-31 Q-EL-79). Case ngược: đề xuất |
| 17 | Mẫu không có cột CCCD | Ghi nhận ở W0. Các case CCCD và trùng CCCD chuyển Blocked. | chờ BA (Q-EL-159) |
| 18 | Năm sinh hay ngày sinh | STT 14 ghi năm sinh, design app ghi ngày sinh. W0 xác định cột thực tế. Cột năm sinh: năm tương lai bị từ chối (đối chứng HVHS_16). Cột ngày sinh: thêm bộ định dạng ngày, ngày không tồn tại, serial. | Năm tương lai: đề xuất. Định dạng ngày: [CHỐT] |
| 19 | Giới tính và thôn | Danh mục lấy từ hệ thống đang chạy. Giá trị ngoài danh mục bị từ chối. Sửa sheet danh mục trong tệp để thêm giá trị giả rồi nhập thì bị từ chối. Hoa thường, khoảng trắng, thiếu dấu, gần đúng, mã thay tên thì ghi nhận. | Ngoài danh mục: đề xuất (R-94). Biến thể: [CHỐT] |
| 20 | Số điện thoại | Theo checklist 2.4 và 20 #2. Ô kiểu số làm mất số 0 đầu thì ghi nhận cách xử lý. Không lưu số sai lệch im lặng. | Ký tự đặc biệt: đã chốt (checklist 20 #2). Độ dài, đầu số, mất số 0: [CHỐT] |
| 21 | CCCD sai định dạng | CCCD có chữ, thiếu hoặc thừa chữ số, ô kiểu số mất số 0 đầu. Ghi nhận cách xử lý. | [CHỐT] |
| 22 | Độ dài họ tên, tiếng Việt, emoji | Tiếng Việt có dấu lưu đúng. Emoji và độ dài ghi nhận số đo. | Tiếng Việt: đề xuất. Emoji, độ dài: quan sát |
| 23 | Khóa trùng | Trùng là trùng CCCD. Trùng cả CCCD và SĐT thì báo trùng. Trùng CCCD khác SĐT thì cảnh báo. Trùng họ tên và năm sinh nhưng khác CCCD thì nhận. Trùng chỉ SĐT thì ghi nhận. Đối chứng HVHS_04–06. | Đã chốt (D-27). Chỉ trùng SĐT: [CHỐT] |
| 24 | Trùng trong cùng tệp, nhập lại, nhập đồng thời | Áp cùng khóa trùng câu 23. Không tạo hai hồ sơ im lặng. | đề xuất |
| 25 | Thôn nhập tệp | Dòng thuộc thôn khác không được ghi vào thôn khác. Dòng trùng do thôn nhập được chuyển Trung tâm xử lý gộp, thôn không tự gộp. | Đã chốt (D-30 Q-EL-80, STT 76, D-33 Q-EL-68) |
| 26 | Phiếu đồng ý và kết quả sau nhập | Thiếu phiếu đồng ý thì cảnh báo, không chặn. Sau nhập đọc lại mã hồ sơ, từng trường, thôn. Trạng thái hồ sơ ghi nhận. | Phiếu đồng ý: đã chốt (D-33 Q-EL-73). Trạng thái: quan sát |
| 27 | Dữ liệu lớn và lỗi giữa chừng | Không sinh case hiệu năng hay giả lập mạng mới, theo brief dự án. Giữ UITHV_42. | Ngoài phạm vi đợt này |
| 28 | Ai được nhập | BGD_A, CB_A được nhập. GV_A và DAN_A không được nhập. Chưa đăng nhập bị chặn. | CB_A: đã chốt (D-24). GV_A: đề xuất |

### Tài khoản

| Câu | Chỗ mơ hồ | Nội dung dùng để thiết kế | Cách chấm |
|---|---|---|---|
| 29 | Nhập Excel tài khoản có thuộc phạm vi không | Danh mục STT 60, 103 không nêu. Viết theo design. Bản giao không có nút thì Not test. | đề xuất |
| 30 | Cột của mẫu tài khoản | Chưa có mẫu. Tạm dùng các trường thấy trên lưới: họ tên, định danh đăng nhập, đơn vị, vai trò, điện thoại. W0 chép cột thật. | quan sát |
| 31 | Luật tạo tài khoản trên import | Thiếu cấp hoặc đơn vị bị từ chối (QTDV_14). Trùng định danh bị từ chối (UBTI_08). Cán bộ xã không nhập được tài khoản xã khác (UBTI_06) và không cấp được vai tỉnh hay quản trị hệ thống (UBTI_07). | Đã chốt (STT 60, 103) |
| 32 | Trạng thái sau nhập | Tài khoản xã dùng được, không chờ tỉnh duyệt. «Chờ kích hoạt» theo design thì ghi nhận. | Đã chốt (D-27). Chờ kích hoạt: chờ BA (Q-EL-192) |
| 33 | Kiêm nhiệm nhiều đơn vị | Một người có hai phân công thì ghi nhận cách biểu diễn trong tệp. | [CHỐT] |

## Mức độ phủ đề xuất cho Phần 2

| Luồng | Cách phủ | Ước lượng |
|---|---|---|
| Web Trung tâm | Đủ nhóm A–N | khoảng 90–110 |
| Web thôn | Chỉ phần khác: mẫu, phạm vi thôn, chuyển gộp, quyền | khoảng 6 |
| App Trung tâm | Mẫu, chọn tệp, happy path, ngày sinh, phạm vi. Validate ô dùng chung với web | khoảng 12 |
| App thôn | Happy path và phạm vi thôn khi có bản dựng | 2 |
| Tài khoản | Đủ nhóm A–N theo cột của mẫu | khoảng 40–50 |

Số chính xác sẽ có ở Phần 2 sau khi QA duyệt bảng trên. Việc dùng chung validate ô giữa web và app là đề xuất gộp **G1**. QA không nêu tên G1 thì app được sinh đủ (R-52).

## Case cũ dự kiến sửa sau khi duyệt

| Case | Nội dung sửa |
|---|---|
| HVHS_09 | Đọc lại đủ từng cột, mã hồ sơ và đơn vị giữ |
| HVHS_10 | Tách dòng đối chứng ra tệp riêng để tệp kiểm trùng chỉ có một dòng (R-93) |
| HVHS_11 | Thêm kiểm tổng thành công + lỗi bằng tổng dòng |
| HVHST_02 | Thêm kiểm thông báo kết quả và đối chiếu từng trường |
| UITHV_32–44 | Ghi rõ dữ liệu của hai dòng trùng. Tiêu chí trùng trên app gắn [PENDING D-27] như UITHV_08 |
| UITHV_35, 37, 38, 39 | Đổi sang tệp một dòng của đúng điều kiện (R-93) |
| UITHV_42 | Xử lý hết dòng trước khi bấm lưu, vì UITHV_34 chặn lưu khi còn dòng chờ |
| UITHV_36, 40 | «Thêm hồ sơ mới» với dòng trùng cả CCCD và SĐT lệch HVHS_05: ghi [PENDING D-27] Spec mismatch |
