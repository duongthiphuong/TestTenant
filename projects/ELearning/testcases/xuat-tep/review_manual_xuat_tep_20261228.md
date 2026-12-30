# Review Manual TC — ELearning xuất tệp

## Review Summary — Manual TC
- Reviewer: Jordan (QA Lead)
- File reviewed: `projects/ELearning/testcases/xuat-tep/.draft_xuat_tep.json`
- Blueprint: `projects/ELearning/testcases/xuat-tep/blueprint_xuat_tep_20261228.md`
- Total TCs: 156 (136 case mới ELX_01–ELX_136, 20 case cũ đã sửa) | Date: 2026-12-28

| Metric | Số lượng |
|--------|---------|
| TC đạt | 14 |
| TC có vấn đề | 142 |
| 🔴 Critical | 2 |
| 🟡 Major | 33 |
| 🟢 Minor | 17 |
| Missing TC | 0 |
| Duplicated TC | 1 |

Quy ước trong đề xuất: `{T}` = `QA-AUTOTEST <TC-ID> <RUN_ID>`. Các quy ước đã duyệt của blueprint (ghi nhận theo D-31, xuất rỗng, nút chỉ có trên design → Not test) được giữ nguyên.

## Scorecard
| Dimension | Score | Nhận xét |
|-----------|-------|----------|
| **Technique Correctness** (áp đúng EP/BVA/DT/ST) | 7/10 | Tag và priority khớp blueprint ở cả 136 case. Một số DT thiếu dữ liệu đối chứng cho từng điều kiện. |
| **Coverage** (độ phủ requirement) | 8/10 | Đủ 136 nhánh, đủ 20 chỉnh sửa. Phần đủ mọi trang của báo cáo hoạt động chưa được dựng. |
| **Clarity** (độ rõ ràng) | 7/10 | Tên case rõ. Còn alias T_A/T_B không định nghĩa và chuỗi «xuống dòng» viết bằng chữ. |
| **Completeness** (đầy đủ thông tin) | 5/10 | Các bước dựng lớp, hồ sơ, kết quả học tập, khảo sát và tệp nhập thiếu trường bắt buộc hoặc lệch form live. |
| **Effectiveness** (khả năng bắt bug) | 6/10 | Nhiều case lọc chưa chứng minh dữ liệu đối chứng có mặt trước khi lọc. Payload công thức có thể Pass giả. |
| **Independence** (độc lập giữa các TC) | 8/10 | Mỗi case tự dựng dữ liệu. Lớp đối chứng dễ trùng lịch với lớp chính. |
| **Phủ mặc định và hợp lệ theo từng control** | 8/10 | Mọi màn xuất có happy path (case mới hoặc case cũ đã liệt kê). Bộ lọc được dùng làm điều kiện xuất theo đúng blueprint. |
| **Overall Quality** | **6/10** | Khung đúng blueprint, nhưng bước dựng dữ liệu và đối chứng cần sửa trước khi chạy. |

## Chi tiết từng TC có vấn đề

### #1 · ELX_130, ELX_131, ELX_132, ELX_133, UIWCH_101 — Payload công thức không tính ra 2
**Severity:** 🔴 Critical   **Kỹ thuật:** EG
**Vấn đề:** Giá trị `=1+1 QA-AUTOTEST …` là công thức sai cú pháp. Kể cả khi hệ thống không vô hiệu hóa, Excel cũng không ra 2, nên kỳ vọng «không bị tính thành 2» luôn đạt. ELX_130 thiếu bước mở màn Kinh phí và thiếu Nguồn thu. ELX_131, ELX_133 không xác nhận dòng của case có trong tệp. ELX_132, ELX_133 thiếu điều kiện Not test của nút design và mẫu nhập.
**Đề xuất:**
- Test Data: `=1+1&"{T}"`.
- Kỳ vọng bước mở tệp: «Tìm thấy dòng chứa «{T}»; không thấy → Blocked. Ô hiển thị nguyên chuỗi `=1+1&"{T}"` (có thể kèm dấu nháy đơn ở đầu) dưới dạng chữ. Nếu ô hiện `2{T}` hoặc thanh công thức cho thấy ô đang là công thức → Failed.»
- ELX_130 bước 1: «Mở «Kinh phí hoạt động», bấm «Thêm khoản», Loại khoản = Khoản thu, Nguồn thu = Ngân sách, số tiền 100000, ngày hôm nay, Nội dung theo Test Data, lưu.»
- ELX_131 bước xuất: «Mở «Báo cáo hoạt động», lọc chương trình «{T} CT», bấm «Xem báo cáo», xuất Excel, mở tệp.»
- ELX_132 thêm tiên quyết: «Bản giao không có nút «Xuất Excel» → Not test kèm lý do.»
- ELX_133 thêm tiên quyết: «Dùng mẫu nhập tải từ hệ thống; không có mẫu → Blocked. Bản giao không có nút «Tải file các dòng lỗi» → Not test kèm lý do.»

### #2 · ELX_96 — Hủy ghi danh không có đường thực hiện
**Severity:** 🔴 Critical   **Kỹ thuật:** CROSS-C
**Vấn đề:** Hủy đăng ký chỉ được chốt cho người dân trước giờ bắt đầu buổi đầu (D-33 Q-EL-77, GD_12). H1 chỉ là hồ sơ, và lớp bắt đầu sau 10 phút nên có thể đã quá giờ khi tới bước hủy.
**Đề xuất:**
- Bước 1: «BGD_A tạo và công bố lớp «{T} L1», sĩ số 30, buổi đầu D+1 08:00–09:00.»
- Thay H1 bằng: «Tự đăng ký tài khoản dân DAN_A trên portal Trung tâm (bypass OTP, D-11), họ tên «{T} H1». DAN_A đăng ký «{T} L1»; BGD_A duyệt nếu có bước duyệt.»
- Bước hủy: «DAN_A hủy đăng ký «{T} L1» trước buổi đầu.» Kỳ vọng: «Hủy được; tab Học viên không còn «{T} H1». Không có nút hủy → Blocked.»

### #3 · ELX_10–ELX_21, ELX_23–ELX_27, ELX_29–ELX_39, ELX_41–ELX_44, ELX_54, ELX_61, ELX_65, ELX_66, ELX_93–ELX_98, ELX_124–ELX_126, ELX_131 — Bước tạo lớp lệch form live
**Severity:** 🟡 Major   **Kỹ thuật:** Chung (helper LOP)
**Vấn đề:** Helper LOP dùng khóa học, giáo viên, điểm học «Điểm học tập trung tâm» và địa điểm. Form live 24/12 không có các ô này; form yêu cầu Chương trình, Thôn tổ chức, Hình thức, Ngày khai giảng, Ngày kết thúc, Sĩ số tối đa và chặn khi chưa có điểm học. Chương trình «{T} CT» chưa được tạo ở bước nào. Lớp thứ hai dùng cùng GV_A và cùng giờ nên trùng lịch.
**Đề xuất:** Thay helper LOP bằng: «BGD_A tạo chương trình «{T} CT» (chọn «Tính vào chỉ số» nếu có) tại «Chương trình, chủ đề» nếu chưa có. Mở «Lớp học», bấm «Tạo lớp»: tên «{T} L1», chương trình «{T} CT», Thôn tổ chức = T_A, hình thức Trực tiếp, khai giảng hôm nay, kết thúc hôm nay, sĩ số tối đa 30, lưu. Nếu form có ô khóa học, giáo viên, điểm học thì điền khóa «{T} KH», GV_A và điểm của T_A. Thêm buổi B1 bắt đầu = hiện tại + 10 phút, dài 30 phút; công bố lớp. Banner thiếu điểm học hoặc không thêm được buổi → Blocked, chép nguyên văn.»
- Với lớp thứ hai: «L2 dùng cùng cách, buổi bắt đầu D+1 08:00–08:30.»
- Tiên quyết chung: «Xã có ít nhất một thôn đang hoạt động T_A (chép tên thật); thiếu → Blocked.»

### #4 · ELX_10–ELX_19, ELX_23–ELX_27, ELX_30–ELX_39, ELX_41–ELX_43, ELX_54, ELX_61, ELX_67, ELX_93, ELX_96–ELX_98, ELX_126 — Bước tạo hồ sơ và ghi danh chưa chạy được
**Severity:** 🟡 Major   **Kỹ thuật:** Chung (helper HV, CM)
**Vấn đề:** T_A, T_B không được định nghĩa; live 24/12 báo chưa có thôn. Màn Hồ sơ học viên live không có nút Thêm học viên. «Tuổi 30» không nói nhập năm sinh hay ngày sinh. Ghi danh không xử lý trạng thái Chờ duyệt.
**Đề xuất:**
- Tiên quyết: «T_A, T_B là hai thôn đang hoạt động của xã, chép tên thật khi chạy; thiếu → Blocked.»
- Helper HV: «BGD_A tạo hồ sơ «{T} H1», giới tính Nữ, năm sinh = năm hiện tại − 30, thôn T_A, CCCD thử 12 số chưa dùng, SĐT thử chưa dùng. Nếu màn Hồ sơ học viên không có nút thêm: tự đăng ký tài khoản dân trên portal (bypass OTP, D-11) với cùng thông tin, rồi BGD_A xác nhận tại «Hồ sơ tự đăng ký». Không tạo được → Blocked.»
- Helper CM: «Ghi danh «{T} H1» vào «{T} L1»; nếu yêu cầu ở «Chờ duyệt» thì BGD_A duyệt để chuyển «Đã xếp lớp». Sau giờ bắt đầu buổi, GV_A (hoặc BGD_A nếu lớp không gán được giáo viên) điểm danh «Có mặt» và lưu.»

### #5 · ELX_80–ELX_92 — Lớp ở nhóm Danh sách lớp thiếu trường bắt buộc
**Severity:** 🟡 Major   **Kỹ thuật:** Chung (helper L)
**Vấn đề:** Helper L không tạo chương trình và không có Thôn tổ chức. ELX_80 và ELX_91 còn thiếu cả chương trình. ELX_84 và ELX_89 công bố lớp chưa có buổi học.
**Đề xuất:** Thay helper L bằng: «BGD_A tạo chương trình «{T} CT» nếu chưa có. Tạo lớp «{T} L1», chương trình «{T} CT», Thôn tổ chức = T_A, hình thức Trực tiếp, khai giảng D+1, kết thúc D+8, sĩ số 30, lưu ở trạng thái Nháp. Không lưu được → Blocked, chép nguyên văn.» Dùng cùng mẫu cho ELX_80 và ELX_91.
- ELX_84, ELX_89 trước khi công bố: «Thêm một buổi D+1 08:00–09:00 cho lớp cần công bố, rồi BGD_A công bố.»

### #6 · ELX_105–ELX_113, ELX_127–ELX_129 — Dựng lớp kết quả học tập thiếu thông tin
**Severity:** 🟡 Major   **Kỹ thuật:** Chung (helper KQ, HV3)
**Vấn đề:** Không nêu hình thức, sĩ số, công bố lớp và độ dài buổi. A, B, C được ghi danh mà chưa tạo hồ sơ. Điều kiện hoàn thành có thể nằm ở khóa học (Q-EL-173).
**Đề xuất:**
- KQ: «BGD_A tạo khóa «{T} KH» thuộc chương trình «{T} CT», đặt điều kiện hoàn thành ≥2 buổi và điểm ≥5 ở khóa hoặc lớp tùy bản giao. Tạo lớp «{T} L1» Trực tiếp, sĩ số 30, giáo viên GV_A; 3 buổi hôm nay, mỗi buổi 10 phút, nối tiếp từ hiện tại + 10 phút; công bố lớp. Tạo bài kiểm tra cuối khóa trên giấy. Không dựng được → Blocked.»
- HV3: «Tạo 3 hồ sơ «{T} A», «{T} B», «{T} C» (Nữ, 30 tuổi, thôn T_A, CCCD và SĐT thử chưa dùng) và ghi danh vào «{T} L1». Trong giờ từng buổi, GV_A điểm danh A và C đủ 3 buổi, B chỉ buổi 1.»

### #7 · ELX_114–ELX_119, ELX_129, ELX_132 — Dựng đợt khảo sát và phiếu thiếu trường
**Severity:** 🟡 Major   **Kỹ thuật:** Chung (helper KS, PH)
**Vấn đề:** Form tạo đợt bắt buộc Đơn vị trả lời và Phạm vi. Không có loại câu «góp ý»; loại đúng là «Trả lời ngắn». Tài khoản dân chưa có bước tự đăng ký. ELX_117, ELX_132 không chọn đáp án câu 1.
**Đề xuất:**
- KS: «BGD_A mở «Tạo đợt khảo sát»: tên «{T} KS», ngày mở D, ngày đóng D+7, Đơn vị trả lời = «Mỗi người 1 phiếu», Phạm vi = tất cả thôn; câu 1 «Chọn một» (Kỹ năng số / Pháp luật), câu 2 «Trả lời ngắn» không bắt buộc; bật «Thông báo trên ứng dụng người dân»; bấm «Mở khảo sát» và xác nhận.»
- PH: «Tự đăng ký tài khoản dân trên app (bypass OTP, D-11), họ tên «{T} DAN_A», thôn T_A. DAN_A mở đợt «{T} KS», chọn Kỹ năng số, nhập góp ý theo Test Data và gửi.» Áp cho cả ELX_117 và ELX_132.

### #8 · ELX_120–ELX_123, ELX_133 — Tệp nhập học viên thiếu dòng nền và điều hướng
**Severity:** 🟡 Major   **Kỹ thuật:** Chung (helper NHAP)
**Vấn đề:** Không nói mở màn nào để bấm «Nhập Excel». Tệp chỉ mô tả trường lỗi, nên dòng có thể lỗi vì thiếu trường khác. Thiếu điều kiện Not test cho nút design.
**Đề xuất:**
- Tiên quyết: «Bản giao không có nút «Tải file các dòng lỗi» → Not test kèm lý do.»
- Dòng nền trong Test Data: «Họ và tên «{T} A», ngày sinh 01/01 của năm hiện tại − 30, giới tính Nữ, thôn T_A, SĐT thử 10 số bắt đầu bằng 0 lưu dạng chữ, và mọi cột bắt buộc khác của mẫu. Chỉ đổi đúng trường lỗi nêu trong case.»
- NHAP: «Mở «Hồ sơ học viên», bấm «Nhập Excel», chọn tệp theo Test Data, chờ màn «Kết quả nhập Excel».»

### #9 · ELX_70–ELX_78, ELX_126 — Tạo khoản kinh phí thiếu thao tác và trường
**Severity:** 🟡 Major   **Kỹ thuật:** Chung (helper KP)
**Vấn đề:** ELX_75, ELX_77 không chọn Nguồn thu bắt buộc. Khoản chi ở ELX_73, ELX_74 không nêu có gắn lớp hay không. ELX_76 đặt điều kiện thiếu nút sửa ở bước xóa.
**Đề xuất:** Helper KP: «Bấm «Thêm khoản», Loại khoản = Khoản thu, Nguồn thu = Ngân sách (không có thì chọn giá trị đầu và chép lại), Số tiền 100000, Ngày hôm nay, Nội dung «{T} K1», lưu. Với Khoản chi: điền các ô bắt buộc form hiển thị; nếu bắt buộc chọn lớp thì gắn lớp «{T} L1» do case tạo.»
- ELX_76 bước sửa: kỳ vọng «Lưu được 150000; không có chức năng sửa → Blocked.» Bước xóa: «Xóa «{T} K2» và xác nhận; không có nút xóa → Blocked.»

### #10 · ELX_02, ELX_04, ELX_07, ELX_09 — Hồ sơ minh chứng và tài liệu số chưa được dựng đủ
**Severity:** 🟡 Major   **Kỹ thuật:** EP / CL / AUTHZ
**Vấn đề:** ELX_02, ELX_04, ELX_07 xuất hồ sơ mà không lập hồ sơ, trong khi bước dọn lại xóa hồ sơ. «Tải tài liệu số thuộc kỳ A» không nói màn nào và cách gắn kỳ. Live có tab riêng từng chỉ số.
**Đề xuất:**
- Bước tài liệu: «BGD_A mở «Kho tài liệu», thêm «{T} TL» vào danh mục (điền Lĩnh vực, Ngôn ngữ), tải PDF mẫu, đánh dấu đã số hóa.»
- Trước mỗi lần xuất: «Mở «Hồ sơ minh chứng», chọn Năm học tương ứng, lập hồ sơ nếu màn yêu cầu; nếu mỗi chỉ số là một tab thì xuất lần lượt các tab thuộc phạm vi.»
- ELX_02, ELX_07 kỳ vọng kỳ B: «Tệp ghi kỳ B và số liệu khớp bước 2. Nếu màn kỳ B cũng hiện «{T} TL» thì vế «không có TL» Blocked, ghi nhận tài liệu không gắn theo kỳ.»

### #11 · ELX_12, ELX_16, ELX_32, ELX_33, ELX_36, TTMC_14 — Lớp đối chứng chưa được chứng minh có trên báo cáo
**Severity:** 🟡 Major   **Kỹ thuật:** EP / CL
**Vấn đề:** Lớp đối chứng không có học viên và không được xem trên báo cáo trước khi lọc (TTMC_14 chỉ ghi ở tiên quyết). Nếu báo cáo không liệt kê lớp 0 lượt thì vế «không có L2» luôn đạt. ELX_12, ELX_33 không tạo chủ đề.
**Đề xuất:**
- Sau khi tạo L2: «Tạo hồ sơ «{T} H2», ghi danh vào L2; L2 có buổi nối tiếp ngay sau buổi L1; sau giờ bắt đầu điểm danh H2 «Có mặt».»
- Thêm bước trước khi lọc: «Mở «Báo cáo hoạt động», lọc chương trình «{T} CT» (với ELX_32 và TTMC_14 thì để tất cả chương trình), xem báo cáo.» Kỳ vọng: «Thấy cả L1 và L2 (đối chứng); không thấy L2 → Blocked.»
- ELX_12, ELX_33 bước đầu: «BGD_A tạo chương trình «{T} CT» kèm hai chủ đề «{T} CĐ1» và «{T} CĐ2».»

### #12 · ELX_11, ELX_31 — Chưa dựng dữ liệu nhiều trang
**Severity:** 🟡 Major   **Kỹ thuật:** EP
**Vấn đề:** Blueprint yêu cầu đủ mọi trang. Case chỉ tạo một lớp và viết «nếu danh sách phân trang», nên lỗi chỉ xuất trang hiện tại không bị bắt.
**Đề xuất:**
- Test Data: «Số lớp bằng cỡ trang P + 1.»
- Bước dựng: «Mở «Báo cáo hoạt động», đọc cỡ trang P của tab «Lớp và lượt học». Tạo P + 1 lớp «{T} 01»… thuộc «{T} CT», khai giảng hôm nay, công bố. Lớp 01 có một học viên Có mặt.»
- Kỳ vọng xuất: «Tệp có đủ P + 1 lớp của case; tổng lớp, tổng lượt khớp màn. Danh sách không phân trang → riêng vế nhiều trang Not test, các vế còn lại vẫn chấm.»

### #13 · ELX_17, ELX_37 — Lọc theo kỳ thiếu điều hướng và kỳ đối chứng rỗng
**Severity:** 🟡 Major   **Kỹ thuật:** EP
**Vấn đề:** Bước lọc không mở màn báo cáo. Kỳ đối chứng «tháng trước» rỗng nên có thể không tải được tệp. Lớp không có ngày kết thúc, trong khi năm học tính theo ngày kết thúc (D-33 Q-EL-44).
**Đề xuất:**
- Bước lọc đầu: «Mở «Báo cáo hoạt động», lọc chương trình «{T} CT», chọn kỳ …, bấm xem báo cáo, xuất Excel.»
- Lớp L1: «Ngày kết thúc = hôm nay.»
- Bước đối chứng: «Lọc tháng trước, xem báo cáo rồi xuất Excel.» Kỳ vọng: «Màn 0 lớp, 0 lượt. Nếu có tệp thì không có «{T} L1»; nếu báo không có dữ liệu thì ghi nhận.»

### #14 · ELX_18, ELX_19, ELX_38, ELX_39 — Lọc kết hợp không kiểm được điều kiện hình thức
**Severity:** 🟡 Major   **Kỹ thuật:** DT / EP
**Vấn đề:** Chỉ có một lớp Trực tiếp, nên nếu bộ lọc hình thức bị bỏ qua thì kết quả vẫn là 1 lượt.
**Đề xuất:**
- Thêm dữ liệu: «Lớp «{T} L2» Trực tuyến cùng «{T} CT», buổi nối tiếp sau L1; học viên «{T} H4» Nữ, thôn T_A, Có mặt ở L2.»
- Kỳ vọng đối chứng: ELX_18, ELX_38 «4 lượt»; ELX_19, ELX_39 thêm bước «Lọc chương trình «{T} CT»» với «3 lượt (đối chứng)».
- Kỳ vọng tệp: «1 lớp «{T} L1», 1 lượt; không có «{T} L2».»

### #15 · ELX_23, ELX_24, ELX_25, ELX_41, ELX_42 — Giả định màn có phần tổng hợp «Cộng đồng học tập»
**Severity:** 🟡 Major   **Kỹ thuật:** CL / EP
**Vấn đề:** Probe live chỉ ghi nút xuất «Cộng đồng học tập». Nếu màn không hiển thị chỉ tiêu thì không có gì để đối chiếu. ELX_23, ELX_24 chọn năm nhưng không bấm «Xem báo cáo».
**Đề xuất:**
- Bước chọn kỳ: «Mở «Báo cáo hoạt động», chọn năm hiện tại, bấm «Xem báo cáo» (hoặc áp dụng bộ lọc).»
- Kỳ vọng ELX_23, ELX_41: «Tệp .xlsx, tiếng Việt đủ dấu. Nếu màn có phần tổng hợp thì từng chỉ tiêu khớp màn. Nếu màn chỉ có nút xuất: chép các chỉ tiêu trong tệp; chỉ tiêu trùng với báo cáo hoạt động cùng kỳ (số lớp, số lượt) phải khớp báo cáo đó; phần còn lại [PENDING Q-EL-200].»
- ELX_25: «Chọn năm hiện tại, bấm «Xem báo cáo», xuất Excel «Cộng đồng học tập».»

### #16 · ELX_26, ELX_43 — Tải lại báo cáo có thể mất bộ lọc
**Severity:** 🟡 Major   **Kỹ thuật:** CROSS-C
**Vấn đề:** «Tải lại báo cáo» có thể đưa bộ lọc về mặc định, khi đó số lượt không còn là 2.
**Đề xuất:** Bước cuối: «Quay lại «Báo cáo hoạt động», lọc lại chương trình «{T} CT», bấm xem báo cáo, xuất Excel lần hai.» Kỳ vọng: «Màn và tệp đều 2 lượt của «{T} L1».»

### #17 · ELX_09, ELX_29, ELX_44, ELX_66, ELX_92, ELX_136 — Dữ liệu xã thứ hai dựng thiếu
**Severity:** 🟡 Major   **Kỹ thuật:** AUTHZ / CL
**Vấn đề:** Lớp «{T} X2» không có chương trình, hình thức, giáo viên. ELX_29, ELX_44, ELX_136 dùng lớp không có lượt. ELX_09 không dọn hồ sơ minh chứng của xã thứ hai.
**Đề xuất:**
- Bước X2: «Ban giám đốc xã thứ hai tạo chương trình «{T} CT2» và lớp «{T} X2» Trực tiếp, khai giảng hôm nay, buổi bắt đầu = hiện tại + 10 phút, công bố; tạo hồ sơ «{T} HX» thuộc thôn của xã thứ hai, ghi danh và điểm danh «Có mặt» sau giờ bắt đầu.»
- ELX_29, ELX_44: thêm H1 Có mặt cho L1. Bước xuất của xã mình: «Mở «Báo cáo hoạt động», giữ kỳ mặc định, xem báo cáo rồi xuất Excel.»
- Dọn: «Ban giám đốc (và cán bộ UBND) xã thứ hai xóa dữ liệu «{T}» của xã mình.»

### #18 · ELX_22, ELX_40, ELX_114, TTMC_16 — Kỳ vọng xuất rỗng tự mâu thuẫn
**Severity:** 🟡 Major   **Kỹ thuật:** EG
**Vấn đề:** Cùng một câu cho phép «tệp chỉ có tiêu đề/số 0» và đòi «không có dòng dữ liệu». Báo cáo tổng hợp hoặc khảo sát có thể xuất các dòng chỉ tiêu bằng 0.
**Đề xuất:** Kỳ vọng: «Báo không có dữ liệu, hoặc tải tệp chỉ có tiêu đề và các chỉ tiêu tổng hợp bằng 0. Không có dòng lớp, dòng phiếu hay dòng góp ý. Không lỗi máy chủ. Ghi nhận hành vi thực tế (D-31).»

### #19 · ELX_50, ELX_51, ELX_100, ELX_101, ELX_102 — Lọc không có dữ liệu nằm ngoài bộ lọc
**Severity:** 🟡 Major   **Kỹ thuật:** EP / DT
**Vấn đề:** Nếu mọi dòng đều khớp bộ lọc thì tệp xuất toàn bộ vẫn Pass (R-87).
**Đề xuất:**
- Bước đầu: «Mở màn, ghi tổng M. Chọn giá trị lọc sao cho có ít nhất 1 dòng khớp và 1 dòng không khớp; ghi tên dòng không khớp X. Không có giá trị như vậy → Blocked.»
- Kỳ vọng xuất: «Đúng K dòng (K < M), mọi dòng thỏa điều kiện lọc, không có X.»
- ELX_51: «Chọn tổ hợp nhóm xã và chip kết quả sao cho có X1 cùng nhóm khác kết quả và X2 khác nhóm cùng kết quả; thiếu một trong hai → Blocked. Tệp không có X1, X2.»

### #20 · ELX_52 — Sắp xếp khi các xã bằng điểm nhau
**Severity:** 🟡 Major   **Kỹ thuật:** EP
**Vấn đề:** Live hiện chỉ có xã «Chưa có kết quả». Hai xã cùng giá trị thì đổi chiều không đổi thứ tự. Không có xã nằm ngoài bộ lọc.
**Đề xuất:**
- Tiên quyết: «Có nhóm gồm ít nhất 2 xã khác mức hoàn thành và ít nhất 1 xã ngoài nhóm; thiếu → Blocked.»
- Kỳ vọng: «Tệp có đúng K xã của nhóm, đúng thứ tự đã chép, không có xã ngoài nhóm.»

### #21 · ELX_54, ELX_55 — Số lượt và giá trị thiếu trên tổng quan Sở
**Severity:** 🟡 Major   **Kỹ thuật:** CROSS-C / CL
**Vấn đề:** ELX_54: L0 có thể là «—», khi đó L0 + 1 không tính được. ELX_55: không bảo đảm có ô thiếu số liệu.
**Đề xuất:**
- ELX_54 kỳ vọng bước 1: «Tệp có dòng xã A. Nếu L0 là «—» hoặc «-», kỳ vọng lần hai là số lượt bằng số trên màn sau khi tải lại và ≥ 1.»
- ELX_55 bước 1: «Chọn một xã có ít nhất một ô chỉ số hiện «—» hoặc «-» trên màn; chép số lớp, số lượt, kết quả chỉ số. Không có xã nào thiếu số liệu → vế giá trị thiếu Blocked.»

### #22 · ELX_61, ELX_62 — Báo cáo tỉnh thiếu đối chứng
**Severity:** 🟡 Major   **Kỹ thuật:** EP
**Vấn đề:** ELX_61 không chứng minh lượt vừa tạo được tính ở năm học hiện tại, nên «không cộng lượt vừa tạo» không kiểm được. ELX_62 không có xã đối chứng và bỏ qua trường hợp chỉ có lọc khu vực.
**Đề xuất:**
- ELX_61: «Trước khi tạo lượt, SO_A lập báo cáo nháp «{T} NAY» năm học hiện tại, ghi L0 của xã A. Sau khi tạo lượt, lập «{T} NAY2»: số lượt = L0 + 1 (đối chứng; lệch → Blocked). Lập «{T} TRUOC» năm học trước và xuất.»
- ELX_62 tiên quyết: «Có ít nhất 2 xã; thiếu → Blocked.» Bước lọc: «Lọc xã A; nếu chỉ có lọc khu vực thì lọc khu vực của xã A.» Kỳ vọng: «Tệp chỉ có xã thuộc bộ lọc, không có xã thứ hai.»

### #23 · ELX_64 — Đối chứng dương của báo cáo tỉnh có thể không có nút xuất
**Severity:** 🟡 Major   **Kỹ thuật:** AUTHZ
**Vấn đề:** Nút «Tải Excel dự thảo» gắn với báo cáo nháp. Mở màn trống có thể không thấy nút.
**Đề xuất:** Bước 1: «SO_A lập báo cáo nháp «{T}» loại Sơ kết, chép URL.» Kỳ vọng: «SO_A thấy «Tải Excel dự thảo» (đối chứng).» Thêm dọn: «SO_A xóa báo cáo nháp «{T}».»

### #24 · ELX_68 — Kiểm mật khẩu trong tệp kết xuất chưa chặt
**Severity:** 🟡 Major   **Kỹ thuật:** CL
**Vấn đề:** Tệp kết xuất có thể là tệp nén, tìm chuỗi trực tiếp sẽ không thấy. Không xác nhận tài khoản thử có trong tệp. Tên đăng nhập có khoảng trắng thường không hợp lệ.
**Đề xuất:**
- Bước 1: «QTHT_A tạo tài khoản cán bộ Trung tâm, tên đăng nhập `qaelx68<RUN_ID>`, họ tên «{T} TK», mật khẩu thử sinh riêng cho case.»
- Bước 2: «Chạy kết xuất; nếu là tệp nén thì giải nén.»
- Bước 3 kỳ vọng: «Tìm thấy `qaelx68<RUN_ID>` hoặc «{T} TK» (đối chứng; không thấy → Blocked). Không có chuỗi mật khẩu thử trong mọi tệp con.»

### #25 · ELX_73, ELX_74 — Lọc kinh phí thiếu đối chứng
**Severity:** 🟡 Major   **Kỹ thuật:** EP / DT
**Vấn đề:** ELX_73 không xác nhận K2 có trên lưới trước khi lọc. ELX_74 không có khoản khác kỳ trong cùng năm, nên điều kiện kỳ không được kiểm.
**Đề xuất:**
- ELX_73 thêm bước: «Để lọc «Thu và chi».» Kỳ vọng: «Có «{T} K1» và «{T} K2» (đối chứng).»
- ELX_74 thêm: «K4 khoản thu cùng năm, thuộc kỳ khác.» Kỳ vọng: «Có K1; không có K2, K3, K4.»

### #26 · ELX_81, ELX_83, ELX_84, ELX_89 — Danh sách lớp thiếu đối chứng và mốc tạo mới
**Severity:** 🟡 Major   **Kỹ thuật:** EP / DT / CROSS-C
**Vấn đề:** ELX_81, ELX_83, ELX_84 không xác nhận lớp bị loại có trên lưới trước khi lọc. ELX_89 không xuất trước khi tạo lớp nên chưa kiểm «vừa tạo».
**Đề xuất:**
- ELX_81, ELX_83, ELX_84 thêm bước: «Mở «Lớp học», tìm «{T}».» Kỳ vọng: «Thấy đủ các lớp của case (đối chứng).»
- ELX_89 bước đầu: «Mở «Lớp học», tìm «{T}», xuất Excel.» Kỳ vọng: «Không có «{T} L1».» Sau đó mới tạo L1.

### #27 · ELX_86, ELX_87, ELX_88 — Kỳ vọng chọn lớp không nêu lớp cụ thể
**Severity:** 🟡 Major   **Kỹ thuật:** DT
**Vấn đề:** Câu kỳ vọng dùng chung không nói lớp nào phải có. Tệp thiếu chính lớp đã chọn vẫn có thể được ghi nhận.
**Đề xuất:**
- ELX_86: «Tệp có «{T} L1». Nếu chỉ có L1: theo lớp đã chọn. Nếu có L1 và L2: theo bộ lọc. Ghi nhận hành vi (D-31). Thiếu L1 hoặc có lớp ngoài kết quả tìm → Failed.»
- ELX_87: tương tự với L1, L2 đã chọn và L3 không chọn.
- ELX_88: «Tệp có L1; không có L3; có hay không L2 thì ghi nhận.»

### #28 · ELX_91 — Cột «Buổi đã học» dạng x/y dễ bị Excel đổi thành ngày
**Severity:** 🟡 Major   **Kỹ thuật:** CL
**Vấn đề:** Lớp tạo ra không có buổi học. Giá trị dạng «1/3» có thể bị Excel hiểu là ngày.
**Đề xuất:** Bước 1 thêm: «Tạo 3 buổi cho lớp.» Kỳ vọng xuất: «Tên lớp đủ 150 ký tự; thời gian khớp lưới; ô Buổi đã học hiển thị «0/3» như lưới, không bị đổi thành ngày.»

### #29 · ELX_92 — Chưa kiểm phạm vi đơn vị đang chọn
**Severity:** 🟡 Major   **Kỹ thuật:** AUTHZ
**Vấn đề:** Design có bộ chọn «Phạm vi đơn vị». Case chỉ kiểm hai tài khoản tách biệt, chưa kiểm việc đổi đơn vị đang chọn.
**Đề xuất:** Thêm bước: «Nếu có tài khoản được chọn nhiều đơn vị ở «Phạm vi đơn vị»: chọn đơn vị A, xuất Excel; đổi sang đơn vị B, xuất Excel.» Kỳ vọng: «Tệp A chỉ có lớp của A, tệp B chỉ có lớp của B. Không có tài khoản nhiều đơn vị → riêng vế này Blocked.»

### #30 · ELX_95 — Nhiều học viên hơn một trang có thể vượt sĩ số
**Severity:** 🟡 Major   **Kỹ thuật:** EP
**Vấn đề:** Lớp không đặt sĩ số, hồ sơ không có thông tin. Vượt sĩ số thì học viên vào danh sách chờ (D-25).
**Đề xuất:** «Đọc cỡ trang P ở tab Học viên. Đặt sĩ số tối đa của «{T} L1» ≥ P + 1. Tạo và ghi danh P + 1 hồ sơ «{T} H01»… (Nữ, 30 tuổi, thôn T_A, CCCD và SĐT thử chưa dùng).» Kỳ vọng: «Tab Học viên có P + 1 học viên, không ai ở danh sách chờ; tệp đủ P + 1.»

### #31 · ELX_97, ELX_98, ELX_122 — SĐT và CCCD trong tệp xuất
**Severity:** 🟡 Major   **Kỹ thuật:** CL / AUTHZ
**Vấn đề:** Q-EL-159 có trong blueprint nhưng không case nào dùng. Design che SĐT. ELX_98: GV_A có thể không được xuất; nếu tệp BGD_A không có cột CCCD thì không có đối chứng.
**Đề xuất:**
- ELX_97, ELX_122: «Nếu SĐT hiển thị đầy đủ thì giữ nguyên chuỗi, còn số 0 đầu. Nếu SĐT bị che: [PENDING Q-EL-159] ghi nhận dạng che; riêng CCCD (ELX_97) vẫn chấm.»
- ELX_98 tiên quyết: «GV_A được phân công lớp «{T} L1» và không được giao quản lý hồ sơ.»
- ELX_98 kỳ vọng: «Tệp BGD_A không có cột CCCD → vế đối chứng Blocked. GV_A không có nút xuất hoặc bị chặn → đạt (không lộ CCCD). Nếu tải được: tìm chuỗi CCCD đầy đủ trong toàn tệp, không thấy.»

### #32 · ELX_107 — Dựng lại lớp sau khi đã kết thúc
**Severity:** 🟡 Major   **Kỹ thuật:** EP
**Vấn đề:** Case kết thúc lớp rồi mới đọc V và yêu cầu dựng lại. «Màn hiển thị hết» với 10 người có thể chỉ vì ngưỡng lớn hơn 10.
**Đề xuất:** «Ghi danh 20 hồ sơ «{T} H01»…«{T} H20» vào «{T} L1» (sĩ số 30). Mở «Kết quả học tập», đọc số dòng hiển thị ban đầu V. Nếu V < 20 thì xuất.» Kỳ vọng: «Tệp đủ 20 học viên. Nếu màn hiển thị cả 20 → Not test kèm lý do.»

### #33 · ELX_110, ELX_111, ELX_112, ELX_113 — Các biến thể kết quả học tập thiếu dựng
**Severity:** 🟡 Major   **Kỹ thuật:** EG / CL / AUTHZ
**Vấn đề:** ELX_110, ELX_113 kết thúc lớp trước giờ học. ELX_111, ELX_112 tạo hồ sơ chỉ có tên. ELX_113 tạo L2 cùng giờ và cùng GV_A.
**Đề xuất:**
- ELX_110, ELX_113: «Chờ qua giờ kết thúc buổi cuối rồi GV_A kết thúc lớp.»
- ELX_111, ELX_112: «Tạo hồ sơ theo Test Data với Nữ, 30 tuổi, thôn T_A, CCCD và SĐT thử; form từ chối tên → ghi nhận thông báo, Blocked.»
- ELX_113: «L2 dùng 3 buổi nối tiếp sau buổi cuối của L1.»

### #34 · ELX_116, ELX_119 — Khảo sát: đợt đang mở không có nút xuất và liên kết sâu chưa rõ
**Severity:** 🟡 Major   **Kỹ thuật:** CROSS-C / AUTHZ
**Vấn đề:** ELX_116: design màn đợt đang mở chỉ có «Gia hạn» và «Đóng khảo sát», nên case gần như chắc chắn Not test. ELX_119: không có cách lấy liên kết sâu trên app.
**Đề xuất:**
- ELX_116: «DAN_A gửi phiếu. BGD_A mở chi tiết đợt đang mở, chép số phiếu = 1. DAN_B gửi phiếu. BGD_A đóng đợt, xuất Excel.» Kỳ vọng: «Tệp có 2 phiếu, có cả góp ý của DAN_A và DAN_B.»
- ELX_119 bước liên kết sâu: «Lấy liên kết sâu của đợt «{T} KS» từ bản dựng hoặc từ Dev; không có → riêng bước này Blocked.»

### #35 · ELX_125, ELX_134, ELX_135, ELX_136 — Mất phiên và gọi API xuất
**Severity:** 🟡 Major   **Kỹ thuật:** ST / AUTHZ
**Vấn đề:** Không mở Network trước khi xuất. Nếu tệp sinh ngay trên trình duyệt thì không có API để gọi lại. ELX_134, ELX_135 không tạo dữ liệu nên tệp đối chứng có thể rỗng. ELX_136 giả định yêu cầu có mã đơn vị.
**Đề xuất:**
- Tiên quyết: «Mở DevTools › Network, bật Preserve log trước bước xuất.»
- ELX_125: «Nếu tệp được sinh trên trình duyệt từ dữ liệu đã tải, ghi nhận; sàn: sau khi tải lại tab 1 thì về trang đăng nhập.»
- ELX_134, ELX_135: thêm dựng L1 có lượt; «BGD_A xuất báo cáo, Copy as cURL yêu cầu xuất. Không có yêu cầu xuất → Not test kèm lý do. Thay token bằng token CB_A (ELX_134) hoặc bỏ token đăng nhập (ELX_135).» Kỳ vọng: «4xx (kỳ vọng 403/401). 400 lỗi token chống giả mạo → Blocked. 2xx có «{T} L1» → Failed; 2xx rỗng → chép thân, Blocked.»
- ELX_136: «Tìm tham số mã đơn vị/Trung tâm trong yêu cầu; không có → Not test kèm lý do. Thay bằng mã của xã thứ hai lấy từ yêu cầu xuất của xã đó.»

### #36 · ELX_01, ELX_03, ELX_06, ELX_08 — Ô ghi chú hồ sơ minh chứng chưa chắc có
**Severity:** 🟢 Minor   **Kỹ thuật:** CL
**Vấn đề:** Case cũ ghi «tiêu đề/ghi chú nếu có ô». Case mới coi ô ghi chú là có sẵn.
**Đề xuất:** Test Data: «Hồ sơ kỳ kiểm thử, tiêu đề/ghi chú «{T}» nếu có ô; không có ô thì chép kỳ và thời điểm lập để dọn đúng bản.»

### #37 · ELX_05 — Case chỉ đọc bị chặn bởi chốt an toàn hồ sơ
**Severity:** 🟢 Minor   **Kỹ thuật:** AUTHZ
**Vấn đề:** Case không tạo hồ sơ nhưng vẫn đòi xã/kỳ kiểm thử riêng.
**Đề xuất:** Tiên quyết: «- Đăng nhập BGD_A trên domain Trung tâm; CB_A không được giao thêm quyền hồ sơ minh chứng; Thiếu tài khoản theo alias → Blocked (Q-EL-01)».

### #38 · ELX_10, ELX_56 — Thiếu quy ước khi không có nút xuất
**Severity:** 🟢 Minor   **Kỹ thuật:** CL
**Vấn đề:** ELX_10 chỉ ghi «Spec mismatch». ELX_56 không nói gì khi thiếu nút.
**Đề xuất:** Kỳ vọng: «Các nút bật được; thiếu nút → Blocked, ghi Spec mismatch.»

### #39 · ELX_13, ELX_14, ELX_15, ELX_34, ELX_35 — Chỉ đếm số lượt
**Severity:** 🟢 Minor   **Kỹ thuật:** EP
**Vấn đề:** Số lượt giảm từ 2 xuống 1 không cho biết lượt còn lại là của ai nếu tệp không có cột tương ứng.
**Đề xuất:** Thêm bước: «Đổi sang giá trị đối chứng (T_B / Nam / 45–55) rồi xuất.» Kỳ vọng: «Cũng 1 lượt; nếu tệp có cột tương ứng thì giá trị là giá trị đối chứng.»

### #40 · ELX_04, ELX_27, ELX_91, ELX_111 — Độ dài tên có thể vượt giới hạn ô
**Severity:** 🟢 Minor   **Kỹ thuật:** CL
**Vấn đề:** 150 hoặc 100 ký tự có thể bị ô nhập chặn. ELX_27 giả định tệp có cột ngày.
**Đề xuất:** «Nếu ô giới hạn ngắn hơn thì dùng đúng độ dài tối đa của ô và chép lại.» ELX_27: «Ô ngày, nếu tệp có, khớp ngày trên màn.»

### #41 · ELX_45, ELX_46, ELX_53 — Bắt buộc hai xã cho case không cần
**Severity:** 🟢 Minor   **Kỹ thuật:** CL / EG
**Vấn đề:** Ba case này chạy được với một xã đang có trên live.
**Đề xuất:** Tiên quyết: «- Đăng nhập SO_A trên domain Sở; Tỉnh có ít nhất 1 xã; Thiếu tài khoản theo alias → Blocked (Q-EL-01)».

### #42 · ELX_46, ELX_70 — Mở CSV bằng Excel theo vùng
**Severity:** 🟢 Minor   **Kỹ thuật:** CL
**Vấn đề:** Excel theo vùng tiếng Việt có thể dồn CSV vào một cột.
**Đề xuất:** «Mở tệp bằng Excel; nếu dồn một cột thì nhập qua Dữ liệu › Từ văn bản/CSV với dấu phân cách của tệp và ghi nhận.»

### #43 · ELX_56–ELX_63, ELX_126, SOBC_04, SOBC_05 — Lập báo cáo tỉnh
**Severity:** 🟢 Minor   **Kỹ thuật:** EP / CL
**Vấn đề:** Chưa rõ báo cáo nháp có ô tên. ELX_57–59 có thể chỉ đối chiếu toàn số 0. ELX_63 không nói bấm nút xuất nào sau phát hành. SOBC_04, SOBC_05 chưa nêu cách lập báo cáo.
**Đề xuất:**
- «Mở «Báo cáo toàn tỉnh», lập báo cáo nháp loại Sơ kết, kỳ năm học hiện tại; đặt tên «{T}» nếu có ô, không có thì chép thời điểm lập.»
- ELX_57–59 tiên quyết: «Có ít nhất một xã có lượt > 0 trong kỳ; nếu không, BGD_A tạo một lượt «{T}» trước.»
- ELX_63: «Bấm nút xuất còn hiển thị sau phát hành, chép tên nút.»
- SOBC_04, SOBC_05: «Lập báo cáo nháp kỳ theo Test Data rồi bấm «Tải Excel dự thảo»; sau case xóa báo cáo nháp.»

### #44 · ELX_67, QTDL_04 — Kiểm dữ liệu trong tệp kết xuất tỉnh
**Severity:** 🟢 Minor   **Kỹ thuật:** CL / EP
**Vấn đề:** ELX_67 không xử lý trường hợp CCCD bị che. QTDL_04 chỉ đếm 1 bản ghi của chính lớp thử.
**Đề xuất:**
- ELX_67: «Nếu CCCD bị che trong tệp kết xuất thì ghi nhận dạng che và chấm phần SĐT.»
- QTDL_04: «Tạo lớp «{T}» với 2 học viên ghi danh.» Kỳ vọng: «Có 1 bản ghi lớp và 2 bản ghi ghi danh của lớp đó.»

### #45 · ELX_69, ELX_124, ELX_127 — Bấm liên tiếp không đòi ít nhất một tệp
**Severity:** 🟢 Minor   **Kỹ thuật:** EG
**Vấn đề:** Không tải được tệp nào thì «mọi tệp mở được» vẫn đúng.
**Đề xuất:** «Có ít nhất 1 tệp tải về; mọi tệp mở được và có cùng nội dung dữ liệu.»

### #46 · ELX_71, ELX_72, ELX_77, ELX_117 — Giá trị lọc và ký tự xuống dòng
**Severity:** 🟢 Minor   **Kỹ thuật:** EP / EG
**Vấn đề:** Danh sách năm và kỳ live chưa được xác nhận. «xuống dòng» viết bằng chữ dễ bị gõ nguyên văn.
**Đề xuất:**
- ELX_71, ELX_72 tiên quyết: «Danh sách Năm có năm trước / danh sách Kỳ có ít nhất 2 kỳ ngoài «Cả năm»; không có → Blocked.»
- ELX_77, ELX_117 Test Data ghi hai dòng thật: dòng 1 `{T}, "trích"` và dòng 2 `dòng hai`.

### #47 · ELX_80, ELX_82, ELX_99 — Bộ lọc mặc định và năm học
**Severity:** 🟢 Minor   **Kỹ thuật:** EP / CL
**Vấn đề:** Design mặc định lọc năm học hiện tại và môi trường thử nghiệm. ELX_82: D+1 cộng 7 ngày có thể vắt sang năm học sau.
**Đề xuất:**
- ELX_80, ELX_99: «Giữ bộ lọc mặc định của màn, ghi N theo dòng tổng của lưới.»
- ELX_82: «L1 khai giảng và kết thúc trong năm học hiện tại.»

### #48 · ELX_104, ELX_105, ELX_106, ELX_108, ELX_115 — Bổ sung vế kiểm
**Severity:** 🟢 Minor   **Kỹ thuật:** CL / EP
**Vấn đề:** ELX_104 không xác nhận tệp có dữ liệu. ELX_105, ELX_106 không kiểm điểm. ELX_108 thừa C. ELX_115 cố định 4 góp ý.
**Đề xuất:**
- ELX_104: «Tệp có ít nhất 1 nhánh (đối chứng).»
- ELX_105, ELX_106: «Mỗi học viên có trong tệp có điểm và kết quả khớp màn.»
- ELX_108: chỉ tạo A và B.
- ELX_115: «Nếu màn hiển thị hết 4 góp ý thì tăng số phiếu tới khi xuất hiện «Xem tất cả N góp ý»; tệp đủ N góp ý.»

### #49 · ELX_126, ELX_128, ELX_129 — Hành vi chung theo nền tảng
**Severity:** 🟢 Minor   **Kỹ thuật:** CL / ST
**Vấn đề:** ELX_126 thiếu Hồ sơ minh chứng, báo cáo xã, kết xuất tỉnh. ELX_128 xóa tài khoản trước dữ liệu lớp. ELX_129 thiếu tệp dòng lỗi.
**Đề xuất:**
- ELX_126 thêm: «XA_A xuất báo cáo hoạt động xã; QTHT_A kết xuất tỉnh; ghi tên tệp. Màn design không có nút thì ghi Not test cho màn đó.»
- ELX_128 dọn: «xóa kết quả → điểm danh/ghi danh → lớp → hồ sơ → khóa học → chương trình → tài khoản «{T} TK».»
- ELX_129 thêm: «Nhập tệp có 1 dòng lỗi, bấm «Tải file các dòng lỗi», ghi tên tệp.»

### #50 · UIWCH_98, UIWCH_99, UIWCH_100, UIWCL_25 — Case design đã sửa còn thiếu chi tiết
**Severity:** 🟢 Minor   **Kỹ thuật:** CL / DT / EG
**Vấn đề:** UIWCH_98 chấm cứng thứ tự cột trong khi quy ước là ghi nhận theo D-31. UIWCH_99, UIWCH_100 chưa nêu màn trong tên. UIWCL_25 lớp thứ nhất không có tên.
**Đề xuất:**
- UIWCH_98: «Không có cột Thao tác; số dòng bằng N; chép thứ tự cột, lệch thứ tự lưới thì ghi nhận (D-31).»
- Tên: «Lớp học: xuất Excel theo bộ lọc trạng thái đang áp dụng» và «Lớp học: xuất Excel khi không có dữ liệu».
- UIWCL_25: «Tạo lớp «QA-AUTOTEST UIWCL_25 <RUN_ID> L1»…».

### #51 · LMKP_09, LMKP_10 — Phân loại và dữ liệu của case kinh phí
**Severity:** 🟢 Minor   **Kỹ thuật:** EP
**Vấn đề:** LMKP_09 là case rỗng nhưng vẫn mang Happy path. LMKP_10 để trống ngày, kỳ vọng «Có», và đòi đủ 6 cột trong khi LMKP_37 cho phép cột lệch.
**Đề xuất:**
- LMKP_09: Kỹ thuật EG, Coverage Error handling.
- LMKP_10: «ngày hôm nay»; kỳ vọng 1 «Lưới có «QA-AUTOTEST LMKP_10 <RUN_ID>»»; kỳ vọng 2 «Các cột có trong tệp khớp dòng trên lưới; cột thiếu so với lưới thì ghi nhận (D-31).»

### #52 · ELX_78 — Trùng với LMKP_10
**Severity:** 🟢 Minor   **Kỹ thuật:** CL
**Vấn đề:** LMKP_10 sau khi sửa đã đối chiếu Ngày và Số tiền với lưới.
**Đề xuất:** Đổi ELX_78 thành: «Khoản thu 1250000 và khoản chi 350000 cùng ngày.» Kỳ vọng: «Ngày khớp lưới; số tiền thu và chi đúng giá trị, dấu hoặc cột phân biệt thu/chi khớp lưới; ghi nhận định dạng (D-31).»

## Đối chiếu Blueprint
| Nhánh blueprint | TC sinh ra | Trạng thái |
|---|---|---|
| Hồ sơ minh chứng Trung tâm | ELX_01–05 | ✅ khớp |
| Hồ sơ minh chứng xã | ELX_06–09 | ✅ khớp |
| Báo cáo hoạt động Trung tâm | ELX_10–29 | ✅ khớp ID, tag, priority; nội dung nhiều trang thiếu (#12) |
| Báo cáo hoạt động xã | ELX_30–44 | ✅ khớp ID, tag, priority; nội dung nhiều trang thiếu (#12) |
| Sở tổng quan toàn tỉnh | ELX_45–55 | ✅ khớp |
| Sở báo cáo toàn tỉnh | ELX_56–64 | ✅ khớp |
| Kết xuất dữ liệu tỉnh | ELX_65–69 | ✅ khớp |
| Kinh phí hoạt động | ELX_70–79 | ✅ khớp |
| Danh sách lớp | ELX_80–92 | ✅ khớp |
| Chi tiết lớp | ELX_93–98 | ✅ khớp |
| AdminCenter | ELX_99–104 | ✅ khớp |
| App kết quả học tập | ELX_105–113 | ✅ khớp |
| App kết quả khảo sát | ELX_114–119 | ✅ khớp |
| App tải file các dòng lỗi | ELX_120–123 | ✅ khớp |
| Chung theo nền tảng | ELX_124–129 | ✅ khớp |
| Lane security | ELX_130–136 | ✅ khớp |

### 20 case cũ đã sửa
| Case | Trạng thái |
|---|---|
| TTMC_01, TTMC_22, UBBC_04, UBBC_06, UITKQ_17, UITKS_14, LMKP_37, LMKP_38 | ✅ Đã sửa đúng blueprint |
| TTMC_14 | ✅ Đã sửa; cần bổ sung #11 |
| TTMC_16 | ✅ Đã sửa; cần bổ sung #18 |
| SOBC_04, SOBC_05 | ✅ Đã sửa; cần bổ sung #43 |
| QTDL_04 | ✅ Đã sửa; cần bổ sung #44 |
| UIWCH_98, UIWCH_99, UIWCH_100, UIWCL_25 | ✅ Đã sửa; cần bổ sung #50 |
| UIWCH_101 | ✅ Đã sửa; cần bổ sung #1 |
| LMKP_09, LMKP_10 | ✅ Đã sửa; cần bổ sung #51 |

## Missing Test Cases
Không có nhánh blueprint bị thiếu. Phần còn hở nằm trong nội dung các case đã nêu ở #12, #29, #49.

## Duplicated Test Cases
- #52: ELX_78 trùng phần đối chiếu Ngày và Số tiền của LMKP_10.
- Các case liệt kê nút (ELX_01, ELX_06, ELX_10, ELX_30) chồng một phần với case cũ nhưng là nhánh đã duyệt theo GRID-G, nên giữ.

## Weak Assertions
Đã gộp vào các phát hiện #1, #18, #27, #39, #45, #48.

## Coverage Report
### Kỹ thuật (136 case mới)
| UC | EP | BVA | DT | ST | EG | CL | AUTHZ | CROSS-C |
|----|----|----|----|----|----|----|----|----|
| UC-01 Minh chứng TT | 1 | – | – | – | – | 3 | 1 | – |
| UC-02 Minh chứng xã | 1 | – | – | – | – | 2 | 1 | – |
| UC-03 Báo cáo TT | 10 | – | 1 | – | 2 | 4 | 2 | 1 |
| UC-04 Báo cáo xã | 8 | – | 1 | – | 1 | 3 | 1 | 1 |
| UC-05 Sở tổng quan | 5 | – | 1 | – | 1 | 3 | – | 1 |
| UC-06 Sở báo cáo | 5 | – | – | 1 | – | 2 | 1 | – |
| UC-07 Kết xuất tỉnh | – | – | – | – | 1 | 4 | – | – |
| UC-08 Kinh phí | 4 | – | 1 | – | 1 | 2 | 1 | 1 |
| UC-09 Danh sách lớp | 5 | – | 4 | – | 1 | 1 | 1 | 1 |
| UC-10 Chi tiết lớp | 1 | – | – | – | 1 | 2 | 1 | 1 |
| UC-11 AdminCenter | 3 | – | – | – | 1 | 2 | – | – |
| UC-12 App kết quả | 3 | – | – | – | 2 | 2 | 1 | 1 |
| UC-13 App khảo sát | 1 | – | – | – | 2 | 1 | 1 | 1 |
| UC-14 App tệp lỗi | – | – | – | – | 2 | 2 | – | – |
| UC-15 Chung | – | – | – | 2 | 2 | 2 | – | – |
| UC-16 Lane security | – | – | – | – | 4 | – | 3 | – |
| **Tổng** | 47 | 0 | 8 | 3 | 21 | 35 | 14 | 8 |

### Business Flows / Platform Checks
| Check | Covered? | TC IDs |
|-------|----------|--------|
| Happy path từng màn | ✅ | ELX_01, 06, 10, 30, 45, 56, 65, 70, 80, 93, 99, 105, 115, 120 và case cũ trong blueprint |
| Xuất theo bộ lọc | ⚠️ thiếu đối chứng ở một số case | ELX_12–19, 32–39, 47–52, 71–74, 81–85, 100–102 |
| Đủ mọi trang | ⚠️ | ELX_11, 31, 75, 80, 95, 107, 115 |
| Xuất rỗng | ✅ | ELX_22, 40, 53, 94, 103, 110, 114 |
| Dữ liệu động | ✅ | ELX_26, 43, 54, 76, 89, 96, 109, 116 |
| Phân quyền, phạm vi | ✅ | ELX_05, 09, 28, 29, 44, 64, 79, 92, 98, 113, 119, 134–136 |
| Công thức | ⚠️ | ELX_130–133, UIWCH_101 |
| Mạng, hiệu năng, responsive | N/A theo phạm vi | – |
