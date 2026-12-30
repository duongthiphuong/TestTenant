# BLUEPRINT L2 — Mai 25/12 · chi tiết cùng mức L1 · ELearning

> **QA duyệt ngày 30/12/2026 (`ok cả 3`).** Đã sinh 542 case còn lại vào `live-bo-sung/.draft_live_nua2.json`. Đã sửa Jordan #1..#38; #39..#42 giữ chờ QA cấp ID. Đã xuất Excel 30/12/2026.
> QA 24/12: «mai cần bung chi tiết cùng mức».
> Cùng luật L1: mỗi control live đủ mặc định / hợp lệ / biến thể / không hợp lệ / biên; mỗi giá trị sai một case; UI đã ghi số thì BVA quanh số đó; spec không số thì đo, không BVA giả.
> Không viết lại ID cũ (TTHS_, TTKH_, TTKQ_, CSSL_, CSKQ_, CSTL_, TTMC_, HLK_, HLN_, HLT_, HLS_, SOTD_, SOBC_, UIW portal/Sở, UIWCH).
> Nguồn: `results/probe-ui-20261224/FORMS.json`, `WALK.json`, `CHECK.md`.
> Dấu vân tay: Đông Kinh `admin_dongkinh` · Sở `so_admin_A` · bundle `index-B5drEDsc.js` · 24/12/2026.
> 2 tài liệu kho mẫu và số portal Sở **không** dùng làm oracle (D-14, R-38). «Kế hoạch 1» không dùng làm dữ liệu kết luận.

Cố ý chưa bung (giống L1): UIWCH nền, lane security §19, MIN/MAX spec không ghi, bàn phím combobox / NBSP / NFD.

Mỗi màn: 1 case chưa đăng nhập + viewport 1366 + 390 (AUDIT-BU-PHU, đo px, D-31).

## Đếm L2

| Prefix | Màn live | TC |
|---|---|---|
| LMTQ | Tổng quan hoạt động TT | 12 |
| LMHS | Hồ sơ Trung tâm + PDF 1 MB + phân công | 52 |
| LMKH | Kế hoạch + form Lập | 50 |
| LMCTI | Chỉ tiêu theo thôn | 16 |
| LMKS | Khảo sát + form Tạo | 40 |
| LMPR | Dữ liệu cá nhân | 14 |
| LMKP | Kinh phí + form Thêm khoản | 42 |
| LMHT | Hướng dẫn và hỗ trợ | 24 |
| LM3 | Số liệu nguồn CS3 | 16 |
| LM6 | Tỷ lệ lớp trực tuyến, kết hợp | 16 |
| LMMC | Hồ sơ minh chứng | 14 |
| LMBC | Báo cáo hoạt động + 4 nút xuất | 28 |
| LM42 | Chỉ số TT 42 | 14 |
| LMGT | Giải trình hậu kiểm (TT) | 12 |
| LMQTD | Tra cứu đoàn thẩm định (TT) | 14 |
| LMHST | Hồ sơ thẩm định `/appraisal/mine` | 8 |
| LMTB | Thông báo + Soạn (120 / 1000) | 48 |
| LMLX | Lớp liên xã (TT) | 16 |
| LMTH | Khóa tự học | 18 |
| LMKHO | Kho tài liệu + form Thêm | 40 |
| LMHLT | Học liệu tỉnh (phía TT) | 16 |
| LMSOTQ | Sở · Tổng quan | 18 |
| LMSOTN | Sở · Tenant cấp dưới | 10 |
| LMSOBC | Sở · Lập báo cáo | 16 |
| LMSON | Sở · Nhắc việc (lời nhắn 0/500) | 18 |
| LMSOHK | Sở · Hậu kiểm + form gửi | 28 |
| LMSOTD | Sở · Tra cứu đoàn thẩm định | 12 |
| LMSOHL | Sở · Học liệu + form Thêm | 36 |
| LMSONN | Sở · Ngôn ngữ học liệu | 20 |
| LMSOM | Sở · Mẫu kế hoạch + form Ban hành | 28 |
| LMSOGV | Sở · Giảng viên dùng chung | 24 |
| LMSOLX | Sở · Lớp liên xã | 12 |
| LMPDK | Portal Đông Kinh | 18 |
| LMPSO | Portal Sở | 14 |
| LMPUB | Route công khai / 404 | 4 |
| **Cộng mai** | 35 nhóm màn | **768** |

Hôm nay L1 đã duyệt: **309**. Tổng hai ngày nếu duyệt L2: **1077**. Happy path mai: **48**.

Không gen: app mobile; UBND xã / thôn / `/organization` (walk bấm «Thôn» không đổi URL — chưa kết luận); Tìm kiếm Ctrl+K chưa dump form.

---

## Cổng Trung tâm — màn còn lại

### LMTQ · Tổng quan · 12

Live: LỚP ĐANG HỌC 0 · LỚP CHỜ KHÓA 0 · LƯỢT «—» · CHỈ SỐ ĐẠT «—» · «Không có việc cần xử lý.» · «Chưa đủ dữ liệu» · «Chưa xác định được năm học…» · «Chưa có thôn nào thuộc phạm vi.»

Không viết lại TTHS tổng quan nghiệp vụ. Case mới đọc **nhãn live**.

```
LMTQ_01 P0 Mở /admin/elearning, đọc 4 KPI live
LMTQ_02 P1 Việc cần xử lý rỗng
LMTQ_03 P1 Bảng 06 chỉ số: câu «Chưa có kết quả…»
LMTQ_04 P1 Tiến độ thôn: câu chưa xác định năm học
LMTQ_05 P1 KPI lớp = 0 khớp «0 lớp»
LMTQ_06 P1 Lượt / chỉ số hiện «—» khi chưa đủ dữ liệu — không chấm thành 0
LMTQ_07 P2 Breadcrumb Trang chủ / Tổng quan…
LMTQ_08 P1 Tạo 1 lớp QA-AUTOTEST rồi về tổng quan: KPI lớp đổi — ghi nhận ô nào tăng
LMTQ_09 P2 Ctrl+K mở ô tìm — chỉ ghi nhận, chưa dump kết quả
LMTQ_10 P0 Chưa đăng nhập mở /admin/elearning
LMTQ_11 P2 Viewport 1366
LMTQ_12 P2 Viewport 390
```

Happy: LMTQ_01, _08.

### LMHS · Hồ sơ Trung tâm · 52

Đã phủ: TTHS hồ sơ nghiệp vụ. Live form: Họ tên, Chức vụ, SĐT công khai; Số QĐ, Ngày QĐ `dd/mm/yyyy`, PDF «tối đa 1 MB»; Tên/URL phần mềm; Tên/URL trang; Lưu hồ sơ; Thêm phân công. Ba khối «Còn thiếu cho Chỉ số 1/2/4». «Điền cả ba mục… hoặc để trống cả ba để gỡ.»

Probe chưa mở form Thêm phân công — case mở form, chép ô live lúc chạy; không bịa field.

```
LMHS_01 P0 Mở màn, đọc 3 khối thiếu CS + 5 heading
LMHS_02 P0 Lưu đủ bộ hồ sơ QA-AUTOTEST (không đụng bản đang thiếu trên tenant nếu đang dùng chung — tạo giá trị mới trên form, Sau case trả lại giá trị đã chép trước khi sửa, R-35)
LMHS_03 P1 Mở lại sau lưu, đúng từng ô
LMHS_04 P1 Khối thiếu CS1 liệt kê đúng mục live
LMHS_05 P1 Khối thiếu CS2
LMHS_06 P1 Khối thiếu CS4
LMHS_07 P1 Ba ô liên hệ: điền cả ba, lưu
LMHS_08 P1 Ba ô liên hệ: để trống cả ba, lưu (câu live)
LMHS_09 P1 Chỉ điền Họ tên, bỏ Chức vụ và SĐT — ghi nhận
LMHS_10 P1 Họ tên mặc định / có dấu
LMHS_11 P2 Họ tên khoảng trắng / đặc biệt
LMHS_12 P1 Chức vụ có dấu
LMHS_13 P1 SĐT 0912345678
LMHS_14 P1 SĐT chữ
LMHS_15 P2 SĐT +84…
LMHS_16 P1 Số QĐ có dấu / số
LMHS_17 P1 Ngày QĐ placeholder + chọn lịch
LMHS_18 P1 Ngày QĐ sai định dạng
LMHS_19 P1 Ngày QĐ 32/04/2027
LMHS_20 P0 PDF: chưa chọn, đọc «Chưa có tệp quyết định.»
LMHS_21 P0 Chọn PDF hợp lệ < 1 MB, lưu, mở lại thấy tên tệp
LMHS_22 P1 PDF đúng 1 MB (UI ghi tối đa 1 MB)
LMHS_23 P1 PDF 1 MB + 1 byte
LMHS_24 P1 File .png / .docx thay PDF
LMHS_25 P2 Đuôi .PDF hoa
LMHS_26 P2 Tên tệp tiếng Việt có dấu
LMHS_27 P1 Tên phần mềm có dấu
LMHS_28 P1 URL phần mềm https://example.invalid/qa
LMHS_29 P1 URL phần mềm thiếu scheme
LMHS_30 P1 URL javascript: — không thành link chạy được
LMHS_31 P1 Tên trang thông tin
LMHS_32 P1 URL trang https://example.invalid/tt
LMHS_33 P1 URL trang sai định dạng
LMHS_34 P1 Bấm Lưu khi không đổi — ghi nhận
LMHS_35 P1 Thêm phân công: form mở, chép ô live
LMHS_36 P1 Lưới nhân sự rỗng: «Chưa có phân công nhân sự.»
LMHS_37 P1 Thêm 1 phân công QA-AUTOTEST nếu form đủ ô — BLOCKED nếu thiếu TK/ô
LMHS_38 P2 Hủy form phân công
LMHS_39 P1 Cột lưới nhân sự đủ 7 cột live
LMHS_40 P2 PDF 0 KB — ghi nhận
LMHS_41 P2 Đổi tệp PDF khác
LMHS_42 P1 F5 sau lưu giữ giá trị
LMHS_43 P2 Double-click Lưu hồ sơ
LMHS_44 P1 URL phần mềm placeholder https://
LMHS_45 P1 URL trang placeholder https://
LMHS_46 P2 Emoji trong tên phần mềm
LMHS_47 P2 Đo MAX từng ô chữ, không BVA giả
LMHS_48 P1 Hồ sơ đang dùng chung: chép giá trị trước, Sau case hoàn nguyên (R-35)
LMHS_49 P0 Chưa đăng nhập
LMHS_50 P2 Viewport 1366
LMHS_51 P2 Viewport 390
LMHS_52 P1 Điền 1 trong 3 ô liên hệ rồi lưu — đối câu «cả ba hoặc trống cả ba»
```

Happy: LMHS_01, _02, _03, _21. Upload bảo mật EICAR: Not covered (lane security).

Ma trận PDF: mặc định _20; hợp lệ _21 _22; không hợp lệ _23 _24; biên 1 MB vì UI đã ghi.

### LMKH · Kế hoạch · 50

Đã phủ: TTKH lập/trình/duyệt. Không dùng «Kế hoạch 1». Live list: «Chưa có mẫu được ban hành.» · Lập kế hoạch · dòng mẫu sẵn (chỉ đọc, không kết luận).

Live form: Năm * · Quý · Tên * · Chuyên đề * · Thời gian dự kiến * · Điểm học tập * · Giáo viên · Đơn vị phối hợp · Kinh phí dự kiến (đồng) * · Số học viên dự kiến * · Hủy · Đóng · Lưu kế hoạch.

Năm mặc định / Quý «Cả năm» / kinh phí 0: lấy từ probe form 24/12 lúc mở — case mặc định **đọc lại lúc chạy**, không copy số cứng nếu UI đổi.

```
LMKH_01 P0 Mở danh sách, đọc mẫu Sở + nút Lập
LMKH_02 P0 Mở form, đủ nhãn live
LMKH_03 P0 Lưu kế hoạch QA-AUTOTEST đủ ô *, thấy trên danh sách
LMKH_04 P1 Mở lại, đúng từng ô
LMKH_05 P1 Năm mặc định (đọc live)
LMKH_06 P1 Quý mặc định (đọc live)
LMKH_07 P1 Đổi Quý từng giá trị live (mỗi quý một lần lưu trong case con lúc gen nếu list ≤5; >5 thì mỗi quý 1 case, cộng ID)
LMKH_08 P0 Bỏ trống Tên
LMKH_09 P0 Bỏ trống Chuyên đề
LMKH_10 P0 Bỏ trống Thời gian
LMKH_11 P0 Bỏ trống Điểm học
LMKH_12 P0 Bỏ trống Kinh phí
LMKH_13 P0 Bỏ trống Số HV
LMKH_14 P1 Bỏ trống Năm
LMKH_15 P1 Tên có dấu
LMKH_16 P1 Tên khoảng trắng
LMKH_17 P2 Tên đặc biệt / emoji (emoji case riêng lúc gen nếu cần — gộp đề xuất: tách LMKH_17 đặc biệt, thêm ID emoji lúc duyệt nếu QA muốn)
LMKH_18 P1 Chuyên đề có dấu
LMKH_19 P1 Thời gian: nhập chuỗi live chấp nhận — ghi nhận định dạng
LMKH_20 P1 Điểm học: mở list, 0 điểm → ghi nhận
LMKH_21 P1 Giáo viên để trống vẫn lưu (không *)
LMKH_22 P1 Đơn vị phối hợp để trống vẫn lưu
LMKH_23 P1 Kinh phí mặc định (đọc live)
LMKH_24 P1 Kinh phí 100000
LMKH_25 P1 Kinh phí 0 — ghi nhận
LMKH_26 P1 Kinh phí -1
LMKH_27 P1 Kinh phí chữ
LMKH_28 P2 Kinh phí thập phân
LMKH_29 P1 Số HV 20
LMKH_30 P1 Số HV 0 — ghi nhận
LMKH_31 P1 Số HV -1
LMKH_32 P1 Số HV chữ
LMKH_33 P1 Hủy form đã nhập
LMKH_34 P1 Đóng form
LMKH_35 P1 Double-click Lưu kế hoạch
LMKH_36 P2 Mẫu Sở: «Chưa có mẫu» — không chọn được mẫu
LMKH_37 P1 Tìm/đọc dòng kế hoạch vừa tạo, không mở «Kế hoạch 1» để kết luận
LMKH_38 P2 Đo MAX tên
LMKH_39 P1 Năm không phải số
LMKH_40 P1 Số HV thập phân
LMKH_41 P2 Kinh phí rất lớn — đo
LMKH_42 P1 Điểm học bỏ chọn sau khi đã chọn
LMKH_43 P1 Quý để trống nếu control cho phép — ghi nhận
LMKH_44 P0 Happy chỉ bắt buộc, tùy chọn trống
LMKH_45 P1 Happy đủ cả GV + đơn vị (tự tạo đơn vị QA-AUTOTEST)
LMKH_46 P2 Trim tên
LMKH_47 P0 Chưa đăng nhập
LMKH_48 P2 Viewport 1366
LMKH_49 P2 Viewport 390
LMKH_50 P1 Sau case xóa kế hoạch QA-AUTOTEST, tìm lại 0 dòng
```

Happy: LMKH_01…_04, _44, _45.

Điều chỉnh lúc gen: LMKH_17 emoji tách thành case riêng → cộng 1, tổng LMKH 51, L2 769. **Tạm giữ 50**, emoji nằm LMKH_17b không dùng; nếu QA giữ emoji riêng thì nói lúc duyệt.

### LMCTI · Chỉ tiêu theo thôn · 16

Đã phủ TTKH chỉ tiêu. Live: Năm học «2026 – 2027» · «Từ 24/12/2026 đến 24/12/2026 · Chưa xác định chỉ tiêu tối thiểu» · «Dữ liệu nguồn chưa được đối soát đầy đủ.» · cột Thôn, Đề xuất, Chỉ tiêu, Chính thức, Tạm tính. Probe không thấy nút giao trên lưới trống thôn.

```
LMCTI_01 P0 Mở màn, đọc năm học + câu live
LMCTI_02 P1 Cảnh báo đối soát
LMCTI_03 P1 «Chưa xác định chỉ tiêu tối thiểu»
LMCTI_04 P1 Đổi Năm học nếu list có giá trị khác
LMCTI_05 P1 Cột đủ 5 cột
LMCTI_06 P1 Lưới thôn: 0 thôn hoặc dòng — ghi nhận, không bịa số
LMCTI_07 P1 Ô chỉ tiêu nếu sửa được: nhập 20 trên thôn QA — BLOCKED nếu không có thôn
LMCTI_08 P1 Chỉ tiêu -1 nếu ô sửa được
LMCTI_09 P1 Chỉ tiêu chữ
LMCTI_10 P2 Chỉ tiêu 1,5 — ghi nhận
LMCTI_11 P1 Không sửa được: ghi nhận chỉ đọc
LMCTI_12 P2 Khoảng ngày trên câu live — chép nguyên văn
LMCTI_13 P0 Chưa đăng nhập
LMCTI_14 P2 Viewport 1366
LMCTI_15 P2 Viewport 390
LMCTI_16 P1 Năm học mặc định khớp năm đang chạy — ghi nhận, năm học thiếu → không Failed công thức
```

### LMKS · Khảo sát · 40

Đã phủ TTKQ khảo sát. Live list: 4 KPI = 0 · Tìm tên đợt hoặc câu hỏi · Tất cả trạng thái · Clear filters · Tạo khảo sát · «Chưa có đợt khảo sát.»

Form: Tên đợt * · Câu hỏi * · Từ ngày * · Đến ngày * · Thôn tham gia * · Lưu bản nháp · Hủy · Đóng.

```
LMKS_01 P0 Mở list, 4 KPI + cột
LMKS_02 P0 Mở form, đủ nhãn
LMKS_03 P0 Lưu nháp đủ ô *, thấy trên list
LMKS_04 P1 Mở lại nháp
LMKS_05 P1 Tìm trống
LMKS_06 P1 Tìm tên đợt vừa tạo
LMKS_07 P1 Tìm không có
LMKS_08 P1 Tìm theo câu hỏi
LMKS_09 P1 Lọc trạng thái mặc định + đổi
LMKS_10 P1 Clear filters
LMKS_11 P1 Tìm + lọc
LMKS_12 P0 Bỏ trống Tên đợt
LMKS_13 P0 Bỏ trống Câu hỏi
LMKS_14 P0 Bỏ trống Từ ngày
LMKS_15 P0 Bỏ trống Đến ngày
LMKS_16 P0 Bỏ trống Thôn
LMKS_17 P1 Tên có dấu
LMKS_18 P1 Câu hỏi xuống dòng
LMKS_19 P1 Từ = Đến
LMKS_20 P1 Từ > Đến
LMKS_21 P1 Ngày sai định dạng
LMKS_22 P1 32/04/2027
LMKS_23 P1 Thôn: chọn giá trị live
LMKS_24 P1 Hủy form
LMKS_25 P1 Đóng form
LMKS_26 P1 Double-click Lưu bản nháp
LMKS_27 P1 KPI tăng sau khi tạo nháp — ghi nhận ô nào tăng
LMKS_28 P2 Tên khoảng trắng
LMKS_29 P2 Câu hỏi đặc biệt
LMKS_30 P2 Đo MAX tên / câu hỏi
LMKS_31 P1 Clear filters khi chưa lọc
LMKS_32 P1 Cột đủ 5 + Thao tác
LMKS_33 P1 Phát hành/mở đợt nếu có nút trên nháp — không có thì ghi nhận
LMKS_34 P1 0 thôn: không lưu được hoặc thôn rỗng — ghi nhận
LMKS_35 P2 Trim tìm
LMKS_36 P2 Tìm đặc biệt
LMKS_37 P0 Chưa đăng nhập
LMKS_38 P2 Viewport 1366
LMKS_39 P2 Viewport 390
LMKS_40 P1 Sau case xóa đợt QA-AUTOTEST
```

Happy: LMKS_01…_04, _06.

### LMPR · Dữ liệu cá nhân · 14

Live: tab Yêu cầu / Tra cứu đồng ý · Lọc trạng thái «Mọi trạng thái» · cột Yêu cầu, Ngày nhận, Hạn xử lý, Trạng thái, Thao tác · «Chưa có yêu cầu nào.» · Trang trước / Trang 1 / Trang sau.

Đã phủ HVDL phía dân nếu có — case mới là màn admin live.

```
LMPR_01 P0 Mở /privacy, tab Yêu cầu
LMPR_02 P1 Tab Tra cứu đồng ý
LMPR_03 P1 Lọc mặc định
LMPR_04 P1 Đổi lọc trạng thái
LMPR_05 P1 Câu rỗng
LMPR_06 P1 Cột đủ 5
LMPR_07 P2 Trang trước disable ở trang 1
LMPR_08 P2 Trang sau khi 0 yêu cầu
LMPR_09 P1 «Yêu cầu của học viên tại Đông Kinh»
LMPR_10 P2 Đổi tab rồi quay lại giữ lưới
LMPR_11 P0 Chưa đăng nhập
LMPR_12 P2 Viewport 1366
LMPR_13 P2 Viewport 390
LMPR_14 P1 Tạo yêu cầu từ tài khoản dân QA nếu portal có lối — không có → BLOCKED, không bịa
```

### LMKP · Kinh phí · 42

Đã phủ TTHS kinh phí. Live: Xuất CSV · Thêm khoản · KPI TỔNG THU/CHI/CÒN LẠI 0 ₫ · Năm 2026 · Cả năm · Thu và chi · cột Nội dung, Ngày, Loại, Lớp, Số tiền, Chứng từ.

Form Thêm khoản (probe): Nguồn thu * · Số tiền * · Ngày * · Nội dung * · Chọn tệp · Hủy · Đóng · Xóa. «Mỗi khoản kèm chứng từ.»

```
LMKP_01 P0 Mở màn, 4 KPI + câu rỗng
LMKP_02 P0 Mở form Thêm khoản
LMKP_03 P0 Lưu khoản thu QA-AUTOTEST đủ *, thấy lưới
LMKP_04 P1 Mở lại khoản
LMKP_05 P1 Lọc Năm mặc định + đổi
LMKP_06 P1 Lọc Kỳ «Cả năm» + đổi
LMKP_07 P1 Lọc Loại «Thu và chi» + đổi
LMKP_08 P1 Kết hợp 3 lọc
LMKP_09 P0 Xuất CSV khi 0 khoản — tải được, không 5xx
LMKP_10 P1 Xuất CSV sau khi có khoản QA — có dòng đó
LMKP_11 P0 Bỏ trống Nguồn thu
LMKP_12 P0 Bỏ trống Số tiền
LMKP_13 P0 Bỏ trống Ngày
LMKP_14 P0 Bỏ trống Nội dung
LMKP_15 P1 Số tiền 100000
LMKP_16 P1 Số tiền 0
LMKP_17 P1 Số tiền -1
LMKP_18 P1 Số tiền chữ
LMKP_19 P2 Số tiền thập phân
LMKP_20 P1 Ngày chọn lịch
LMKP_21 P1 Ngày sai định dạng
LMKP_22 P1 Ngày 32/04/2027
LMKP_23 P1 Nội dung có dấu + xuống dòng
LMKP_24 P1 Không chọn tệp — «kèm chứng từ»: ghi nhận bắt buộc hay không
LMKP_25 P1 Chọn tệp chứng từ hợp lệ
LMKP_26 P1 File chứng từ sai loại — ghi nhận whitelist UI
LMKP_27 P1 Hủy form
LMKP_28 P1 KPI thu tăng đúng số tiền khoản QA
LMKP_29 P1 CÒN LẠI = thu − chi (đọc số, không bịa)
LMKP_30 P1 Khối «Thu chi theo lớp»: chưa chọn lớp
LMKP_31 P1 Chọn lớp QA-AUTOTEST
LMKP_32 P1 Double-click lưu khoản
LMKP_33 P2 Đo MAX nội dung
LMKP_34 P1 Xóa khoản QA nếu có nút Xóa trên form
LMKP_35 P1 Nguồn thu mở list, chép giá trị
LMKP_36 P2 Trim nội dung
LMKP_37 P1 CSV mở được, cột đọc được
LMKP_38 P2 Tên tệp CSV
LMKP_39 P0 Chưa đăng nhập
LMKP_40 P2 Viewport 1366
LMKP_41 P2 Viewport 390
LMKP_42 P1 Sau case xóa khoản QA
```

Happy: LMKP_01…_04, _10.

### LMHT · Hỗ trợ · 24

Live: Tiêu đề * · Mô tả 0/2000 * · Gửi yêu cầu · Làm mới · «Chưa có yêu cầu hỗ trợ.» Hai câu hướng dẫn live.

```
LMHT_01 P0 Mở màn, đọc 2 câu hướng dẫn
LMHT_02 P0 Gửi yêu cầu QA-AUTOTEST đủ tiêu đề + mô tả
LMHT_03 P1 Yêu cầu hiện «Yêu cầu của tôi»
LMHT_04 P0 Bỏ trống Tiêu đề
LMHT_05 P0 Bỏ trống Mô tả
LMHT_06 P1 Tiêu đề có dấu
LMHT_07 P1 Mô tả mặc định counter 0/2000
LMHT_08 P1 Mô tả đúng 2000
LMHT_09 P1 Mô tả 2001
LMHT_10 P2 Mô tả 1999
LMHT_11 P1 Mô tả xuống dòng
LMHT_12 P1 Làm mới danh sách
LMHT_13 P1 Double-click Gửi
LMHT_14 P2 Tiêu đề khoảng trắng
LMHT_15 P2 Mô tả đặc biệt
LMHT_16 P2 Emoji tiêu đề
LMHT_17 P1 Counter tăng khi gõ
LMHT_18 P2 Trim tiêu đề
LMHT_19 P1 Hướng dẫn nhắc mở Lớp học — bấm nếu là link, không thì ghi nhận
LMHT_20 P0 Chưa đăng nhập
LMHT_21 P2 Viewport 1366
LMHT_22 P2 Viewport 390
LMHT_23 P1 Sau case: yêu cầu hỗ trợ thường không xóa được — ghi nhận CLEANUP nếu còn
LMHT_24 P2 Đo MAX tiêu đề
```

BVA mô tả: 1999/2000/2001 vì UI ghi `0 / 2000`.

### LM3 · CS3 nguồn · 16

Đã phủ CSSL. Live: «Xã chưa đặt mốc chuyển sang ghi nhận trên hệ thống.» · Thêm khoảng thời gian · cột Năm học, Khoảng thời gian, Số lượt, Chi tiết, Trạng thái, Thao tác · «Chưa có dữ liệu lịch sử.» Probe chưa mở form thêm.

```
LM3_01 P0 Mở màn, đọc câu mốc sổ
LM3_02 P1 Hai khối Lượt học lịch sử / Dân số 15–60
LM3_03 P1 Câu rỗng lịch sử
LM3_04 P1 Cột đủ 6
LM3_05 P0 Bấm Thêm khoảng thời gian — form mở, chép ô; không mở được → ghi nhận
LM3_06 P1 Thêm khoảng QA nếu form đủ — BLOCKED khi chưa mốc
LM3_07 P1 Bỏ trống từng ô * trên form (mỗi ô một case lúc gen sau khi chép; tạm 1 case «bỏ trống lần lượt» không dùng — tách lúc gen)
LM3_08 P1 Hủy form thêm
LM3_09 P1 Số lượt 0 / âm / chữ nếu có ô số
LM3_10 P1 Không chấm công thức CS3 (đã CSKQ_)
LM3_11 P1 Năm học trên lưới
LM3_12 P2 Chi tiết khoảng
LM3_13 P0 Chưa đăng nhập
LM3_14 P2 Viewport 1366
LM3_15 P2 Viewport 390
LM3_16 P1 Câu TT 42 trên đầu màn — chép, không lấy trí nhớ luật
```

Tách bắt buộc lúc gen sau khi thấy form: nếu 4 ô * thì LM3_07 thành 4 case, cộng 3 → LM3 = 19. **Tạm 16**, gen sẽ dừng hỏi nếu form khác probe.

### LM6 · CS6 · 16

Đã phủ CSTL. Live: Năm 2026 · Mọi hình thức · KPI 0 / 0 / tỷ lệ «—» · «Chưa cấu hình ngưỡng» · «Chưa có lớp để đối soát.»

```
LM6_01 P0 Mở màn, đọc 3 KPI + câu ngưỡng
LM6_02 P1 Lọc Năm mặc định + đổi
LM6_03 P1 Lọc Hình thức mặc định + đổi
LM6_04 P1 Kết hợp 2 lọc
LM6_05 P1 Tỷ lệ «—» khi chưa ngưỡng — không chấm 0%
LM6_06 P1 Cột đối soát đủ 7
LM6_07 P1 Câu rỗng
LM6_08 P1 Tạo lớp Kết hợp QA-AUTOTEST, về màn: dòng hiện hoặc vẫn rỗng — ghi nhận điều kiện «đã khóa sổ»
LM6_09 P1 Không viết lại CSTL công thức
LM6_10 P2 Câu năm dương lịch trên live — chép
LM6_11 P0 Chưa đăng nhập
LM6_12 P2 Viewport 1366
LM6_13 P2 Viewport 390
LM6_14 P1 Đổi năm không có lớp
LM6_15 P1 Hình thức Trực tiếp nếu có trong list
LM6_16 P1 KPI LỚP ĐƯỢC TÍNH = 0 khi 0 lớp
```

### LMMC · Minh chứng · 14

Đã phủ TTMC. Live: Năm học · 6 tab Chỉ số 1…6 · «Chưa cấu hình năm học cho xã.» · câu CS1–3 UBND / CS4–6 Trung tâm.

```
LMMC_01 P0 Mở màn, đọc câu năm học
LMMC_02 P1 Tab Chỉ số 1
LMMC_03 P1 Tab Chỉ số 2
LMMC_04 P1 Tab Chỉ số 3
LMMC_05 P1 Tab Chỉ số 4
LMMC_06 P1 Tab Chỉ số 5
LMMC_07 P1 Tab Chỉ số 6
LMMC_08 P1 Đổi Năm học
LMMC_09 P1 Không lập được hồ sơ khi chưa năm học — ghi nhận nút
LMMC_10 P1 Câu phân vai CS1–3 / CS4–6 chép live
LMMC_11 P0 Chưa đăng nhập
LMMC_12 P2 Viewport 1366
LMMC_13 P2 Viewport 390
LMMC_14 P1 Q-EL-156 thiếu xã/kỳ → BLOCKED phần nộp, vẫn viết case
```

### LMBC · Báo cáo hoạt động · 28

Đã phủ báo cáo STT. Live bộ lọc: Kỳ · Năm * · Trung tâm · Chương trình · Chủ đề · Thôn · Giới tính · Hình thức · Từ tuổi · Đến tuổi · Xem báo cáo · Xóa bộ lọc · Excel · PDF · Cộng đồng học tập · Excel/PDF. Tab Lớp và lượt học / Trạng thái lớp. «Không có lớp trong kỳ đã lọc.»

```
LMBC_01 P0 Mở màn, đọc phạm vi + 2 KPI 0
LMBC_02 P0 Xem báo cáo với Năm mặc định
LMBC_03 P1 Tab Trạng thái lớp
LMBC_04 P1 Xóa bộ lọc
LMBC_05 P1 Lọc Chương trình
LMBC_06 P1 Lọc Chủ đề
LMBC_07 P1 Lọc Thôn
LMBC_08 P1 Lọc Giới tính
LMBC_09 P1 Lọc Hình thức
LMBC_10 P1 Từ tuổi 15 Đến tuổi 60
LMBC_11 P1 Từ tuổi > Đến tuổi
LMBC_12 P1 Từ tuổi chữ
LMBC_13 P1 Bỏ trống Năm rồi Xem
LMBC_14 P1 Đổi Kỳ báo cáo
LMBC_15 P1 Kết hợp 3 lọc
LMBC_16 P0 Xuất Excel khi 0 lớp
LMBC_17 P0 Xuất PDF khi 0 lớp
LMBC_18 P1 Xuất Cộng đồng học tập Excel
LMBC_19 P1 Xuất Cộng đồng học tập PDF
LMBC_20 P1 Tạo lớp QA có học viên rồi lọc đúng chương trình — dòng hiện
LMBC_21 P1 Cột danh sách lớp đủ 6
LMBC_22 P1 Câu rỗng
LMBC_23 P2 File Excel mở được
LMBC_24 P2 File PDF mở được
LMBC_25 P0 Chưa đăng nhập
LMBC_26 P2 Viewport 1366
LMBC_27 P2 Viewport 390
LMBC_28 P1 Trung tâm mặc định Đông Kinh — đọc live
```

Happy: LMBC_01, _02, _16, _20.

### LM42 · Chỉ số TT 42 · 14

Đã phủ CSKQ/CSCB. Live: CHỈ SỐ ĐẠT «— / 6» · «Cần ít nhất 4 chỉ số đạt, trong đó bắt buộc có CS3.» · CS3 «—» · NGƯỠNG «Chưa có» · «Chưa đủ dữ liệu» · «Chưa có cấu hình năm học cho kỳ hiện tại.» · Xem cảnh báo và việc cần làm.

```
LM42_01 P0 Mở màn, đọc KPI live
LM42_02 P1 Câu 4/6 + CS3 chép live — không chấm công thức
LM42_03 P1 Bảng chỉ số rỗng
LM42_04 P1 Khối CS3 chi tiết: công thức «— chưa đủ số liệu»
LM42_05 P1 Lịch sử «Chưa có thay đổi…»
LM42_06 P0 Bấm Xem cảnh báo và việc cần làm
LM42_07 P1 Tab Kết quả / Cảnh báo nếu có
LM42_08 P1 Ngưỡng CS3 «Chưa có» — không bịa %
LM42_09 P1 Năm học thiếu → BLOCKED phần số, vẫn đọc UI
LM42_10 P2 Dân số / mốc / dự báo hiện «—»
LM42_11 P0 Chưa đăng nhập
LM42_12 P2 Viewport 1366
LM42_13 P2 Viewport 390
LM42_14 P1 Đối chiếu nhãn với tổng quan TT — cùng «—», không so số bịa
```

### LMGT · Giải trình TT · 12

Live: 4 KPI 0 · «Sở chưa gửi yêu cầu giải trình nào…» · 0 hồ sơ.

```
LMGT_01 P0 Mở màn, 4 KPI
LMGT_02 P1 Câu rỗng
LMGT_03 P1 Cột đủ 5
LMGT_04 P1 0 hồ sơ
LMGT_05 P1 Không có nút gửi khi Sở chưa yêu cầu — ghi nhận
LMGT_06 P1 Sở gửi yêu cầu QA (cần lớp đã khóa + SO_A) rồi TT thấy dòng — BLOCKED nếu chưa dựng được
LMGT_07 P1 TT gửi giải trình trên hồ sơ đó nếu có nút
LMGT_08 P2 Đính kèm tài liệu giải trình — chép UI
LMGT_09 P0 Chưa đăng nhập
LMGT_10 P2 Viewport 1366
LMGT_11 P2 Viewport 390
LMGT_12 P1 KPI CẦN GIẢI TRÌNH khớp số dòng
```

### LMQTD · Cấp quyền thẩm định TT · 14

Live: Cấp quyền tra cứu · 3 KPI 0 · «Chưa có quyền tra cứu được cấp…». Probe chưa mở form cấp.

```
LMQTD_01 P0 Mở màn, KPI + câu rỗng
LMQTD_02 P0 Bấm Cấp quyền, form mở, chép ô
LMQTD_03 P1 Cấp quyền QA nếu đủ ô + TK đoàn — thiếu Q-EL-142 → BLOCKED
LMQTD_04 P1 Bỏ trống từng ô * (tách lúc gen)
LMQTD_05 P1 Hạn hết hạn trước ngày cấp
LMQTD_06 P1 Hủy form
LMQTD_07 P1 Cột đủ 6
LMQTD_08 P1 Quyền còn hiệu lực đếm
LMQTD_09 P1 Thu hồi nếu có thao tác
LMQTD_10 P2 Hạn đúng ngày cấp
LMQTD_11 P0 Chưa đăng nhập
LMQTD_12 P2 Viewport 1366
LMQTD_13 P2 Viewport 390
LMQTD_14 P1 Breadcrumb UBND xã / Tra cứu…
```

### LMHST · Hồ sơ thẩm định · 8

Live: «Bạn chưa có quyền tra cứu còn hiệu lực.»

```
LMHST_01 P0 Mở /admin/appraisal/mine, đọc câu live
LMHST_02 P1 Không thấy hồ sơ xã khi chưa quyền
LMHST_03 P1 Sau khi được cấp quyền (tiên quyết LMQTD_03 PASS) thì vào được — BLOCKED nếu cấp fail
LMHST_04 P1 Hết hạn quyền thì lại câu chưa có quyền
LMHST_05 P0 Chưa đăng nhập
LMHST_06 P2 Viewport 1366
LMHST_07 P2 Viewport 390
LMHST_08 P1 admin_dongkinh không phải đoàn: câu live đúng vai
```

### LMTB · Thông báo · 48

Đã phủ HLT gửi tin. Live list: Soạn · Đã gửi · Nhắc lịch tự động · Tìm tiêu đề · Loại · «Chưa gửi thông báo nào.»

Soạn: 3 radio người nhận · Loại · Tiêu đề 0/120 · Nội dung 0/1.000 · kênh Trong ứng dụng luôn bật · Zalo/Tammi/SMS «Chưa kết nối · Tỉnh chưa cấu hình» · Gửi · Hủy. Q-EL-109: gửi SMS/Zalo thật = Not test đến khi có cấu hình.

```
LMTB_01 P0 Mở list, tab Đã gửi + 0 thông báo
LMTB_02 P1 Tab Nhắc lịch tự động
LMTB_03 P0 Mở Soạn, đủ 3 bước live
LMTB_04 P1 Radio Lớp học — «Trung tâm chưa có lớp đang mở.»
LMTB_05 P1 Radio Thôn
LMTB_06 P1 Radio Tất cả học viên đang học
LMTB_07 P1 Chỉ một radio được chọn
LMTB_08 P1 Loại mặc định «Thông báo chung»
LMTB_09 P1 Tiêu đề counter 0/120
LMTB_10 P1 Tiêu đề đúng 120
LMTB_11 P1 Tiêu đề 121
LMTB_12 P2 Tiêu đề 119
LMTB_13 P1 Nội dung counter 0/1.000
LMTB_14 P1 Nội dung đúng 1000
LMTB_15 P1 Nội dung 1001
LMTB_16 P2 Nội dung 999
LMTB_17 P1 Nội dung xuống dòng, xem trước cập nhật
LMTB_18 P1 Xem trước đổi theo tiêu đề đang gõ
LMTB_19 P1 Kênh Trong ứng dụng luôn bật, không tắt được — ghi nhận
LMTB_20 P1 Zalo hiện chưa kết nối
LMTB_21 P1 Tammi chưa kết nối
LMTB_22 P1 SMS chưa kết nối
LMTB_23 P1 Tick kênh chưa kết nối rồi Gửi — ghi nhận, không chấm đã gửi SMS
LMTB_24 P0 Gửi kênh trong ứng dụng, 0 người nhận — ghi nhận
LMTB_25 P1 Có lớp + học viên QA rồi gửi trong ứng dụng
LMTB_26 P0 Bỏ trống Tiêu đề
LMTB_27 P0 Bỏ trống Nội dung
LMTB_28 P1 Không chọn người nhận
LMTB_29 P1 Hủy soạn
LMTB_30 P1 Tìm tiêu đề vừa gửi
LMTB_31 P1 Tìm không có
LMTB_32 P1 Lọc loại
LMTB_33 P1 Cột list đủ 6
LMTB_34 P1 Ước tính 0 người nhận
LMTB_35 P2 Placeholder tiêu đề / nội dung
LMTB_36 P2 Emoji tiêu đề (độ dài UI)
LMTB_37 P1 Double-click Gửi
LMTB_38 P2 Câu SMS 160 ký tự — chép, không chấm nhà mạng
LMTB_39 P1 Chọn lớp QA khi đã có lớp mở
LMTB_40 P1 Chọn thôn
LMTB_41 P2 Trim tiêu đề
LMTB_42 P1 Nhắc lịch tự động: lưới/cấu hình — ghi nhận
LMTB_43 P0 Q-EL-109 gửi Zalo/SMS thật → Not test
LMTB_44 P0 Chưa đăng nhập list
LMTB_45 P0 Chưa đăng nhập /compose
LMTB_46 P2 Viewport 1366
LMTB_47 P2 Viewport 390
LMTB_48 P1 Sau case: thông báo đã gửi thường không xóa — ghi nhận
```

BVA: tiêu đề 119/120/121; nội dung 999/1000/1001 — UI đã ghi.

Happy: LMTB_01, _03, _25.

### LMLX · Liên xã TT · 16

Live: «Tỉnh cần ít nhất hai xã đang hoạt động…» · KPI 0 · 0/1 · Tổ chức buổi · Mời giảng viên · hai lưới rỗng. Bấm Tổ chức: form không mở được khi thiếu xã (probe).

```
LMLX_01 P0 Mở màn, đọc câu cần hai xã
LMLX_02 P1 KPI 0 và 0/1
LMLX_03 P0 Bấm Tổ chức buổi — bị chặn, form không lưu
LMLX_04 P1 Bấm Mời giảng viên — ghi nhận mở hay chặn
LMLX_05 P1 Lưới buổi rỗng
LMLX_06 P1 Lưới lời mời rỗng
LMLX_07 P1 Cột buổi đủ 4
LMLX_08 P1 Cột lời mời đủ 4
LMLX_09 P1 Không tạo được buổi khi 1 xã
LMLX_10 P1 Có ≥2 xã (môi trường khác) mới happy tổ chức — BLOCKED trên tenant 1 xã
LMLX_11 P0 Chưa đăng nhập
LMLX_12 P2 Viewport 1366
LMLX_13 P2 Viewport 390
LMLX_14 P1 Breadcrumb
LMLX_15 P2 Nút Tổ chức vẫn hiện khi bị chặn
LMLX_16 P1 Không dùng xã mẫu làm oracle
```

### LMTH · Tự học · 18

Đã phủ TTTI tự học. Live: Tên khóa học mới * · Tạo khóa học · «Chưa có khóa học.» · «Vui lòng nhập tên khóa học mới.»

```
LMTH_01 P0 Mở màn, ô tên + câu rỗng
LMTH_02 P0 Tạo khóa tên QA-AUTOTEST, thấy trên list
LMTH_03 P0 Bỏ trống tên → «Vui lòng nhập tên khóa học mới.»
LMTH_04 P1 Tên chỉ khoảng trắng
LMTH_05 P1 Tên có dấu
LMTH_06 P2 Tên đặc biệt
LMTH_07 P2 Emoji tên
LMTH_08 P2 Đo MAX tên
LMTH_09 P1 Double-click Tạo
LMTH_10 P1 Mở khóa vừa tạo — chép màn chi tiết live
LMTH_11 P2 Trim tên
LMTH_12 P1 Tên 1 ký tự
LMTH_13 P1 Sau tạo, câu «Chưa có khóa học» hết
LMTH_14 P0 Không viết lại tiến độ bài (TTTI)
LMTH_15 P0 Chưa đăng nhập
LMTH_16 P2 Viewport 1366
LMTH_17 P2 Viewport 390
LMTH_18 P1 Sau case xóa/ẩn khóa QA nếu có lối; không có → CLEANUP_FAILED ghi tên
```

### LMKHO · Kho tài liệu · 40

Đã phủ HLK. Không assert 2 tài liệu mẫu / 50%. Live lọc: Ngày tính · Tìm tên · Lĩnh vực · Bản số · Ngôn ngữ · Chương trình. Form: Tên * · Lĩnh vực * · Ngôn ngữ * · Lớp · Chương trình · Lưu vào danh mục.

```
LMKHO_01 P0 Mở kho, đọc khối CS5 — không chấm 2 / 50%
LMKHO_02 P0 Mở form Thêm
LMKHO_03 P0 Lưu tài liệu QA đủ 3 ô *
LMKHO_04 P1 Mở lại tài liệu QA
LMKHO_05 P1 Tìm tên QA
LMKHO_06 P1 Tìm không có
LMKHO_07 P1 Lọc lĩnh vực
LMKHO_08 P1 Lọc bản số
LMKHO_09 P1 Lọc ngôn ngữ
LMKHO_10 P1 Lọc chương trình
LMKHO_11 P1 Đổi Ngày tính
LMKHO_12 P1 Kết hợp tìm + lọc
LMKHO_13 P0 Bỏ trống Tên
LMKHO_14 P0 Bỏ trống Lĩnh vực
LMKHO_15 P0 Bỏ trống Ngôn ngữ
LMKHO_16 P1 Lớp / chương trình để trống vẫn lưu
LMKHO_17 P1 Tên có dấu
LMKHO_18 P1 Hủy form
LMKHO_19 P1 Đính kèm bản số trên tài liệu QA
LMKHO_20 P1 Tải bản số
LMKHO_21 P1 Đính kèm file sai — ghi nhận whitelist
LMKHO_22 P1 Cột đủ 4
LMKHO_23 P1 Phạm vi Nội bộ mặc định — đọc live
LMKHO_24 P2 «Thêm thao tác» mở menu — chép mục
LMKHO_25 P2 Đo MAX tên
LMKHO_26 P2 Emoji tên
LMKHO_27 P1 Double-click Lưu
LMKHO_28 P1 Tỷ lệ «Chưa có ngưỡng áp dụng» — không chấm %
LMKHO_29 P1 KPI không dùng số mẫu
LMKHO_30 P2 Trim tìm
LMKHO_31 P1 Gắn lớp QA nếu ô Lớp có giá trị
LMKHO_32 P1 Hủy đính kèm
LMKHO_33 P2 Tên file bản số có dấu
LMKHO_34 P1 Xóa/ẩn tài liệu QA nếu có
LMKHO_35 P0 Không viết lại HLK_06 công khai
LMKHO_36 P2 Tìm theo nội dung file — đã HLK_04, case này chỉ ô live «Tên hoặc nội dung»
LMKHO_37 P0 Chưa đăng nhập
LMKHO_38 P2 Viewport 1366
LMKHO_39 P2 Viewport 390
LMKHO_40 P1 Sau case dọn tài liệu QA
```

### LMHLT · Học liệu tỉnh phía TT · 16

Đã phủ HLN. Live: «Trung tâm chưa có lớp để gắn…» · 3 KPI 0 · tab Học liệu tỉnh (0) / Đã gắn (0) · tìm tên, lĩnh vực, chủ đề, ngôn ngữ.

```
LMHLT_01 P0 Mở màn, câu chưa có lớp + 3 KPI
LMHLT_02 P1 Tab Đã gắn với lớp (0)
LMHLT_03 P1 Tìm tên
LMHLT_04 P1 Lọc lĩnh vực
LMHLT_05 P1 Lọc chủ đề
LMHLT_06 P1 Lọc ngôn ngữ
LMHLT_07 P1 Tìm không có
LMHLT_08 P1 Cột đủ 4
LMHLT_09 P1 Câu «Sở chưa phát hành…»
LMHLT_10 P1 Tạo lớp QA rồi câu «chưa có lớp» đổi — ghi nhận
LMHLT_11 P1 Gắn học liệu khi Sở chưa phát hành — không gắn được
LMHLT_12 P0 Chưa đăng nhập
LMHLT_13 P2 Viewport 1366
LMHLT_14 P2 Viewport 390
LMHLT_15 P2 Kết hợp 2 lọc
LMHLT_16 P1 Không chấm 0 học liệu là lỗi Sở
```

---

## Cổng Sở · alias `so_admin_A`

Không viết lại SOTD_01 / SOBC happy. Case mới bám control live.

### LMSOTQ · 18
Tìm xã · Nhóm xã · Sắp xếp · chip Đạt/Đang thực hiện/Không đạt/Chưa có kết quả · Xuất CSV · Lập báo cáo · Xem chi tiết · 1 xã Đông Kinh «Chưa có kết quả».

Happy: mở tổng quan, tìm «Đông Kinh», xuất CSV, lập báo cáo. Tìm không có. Lọc từng chip. Viewport + chưa đăng nhập.

### LMSOTN · 10
Cột Tên, Loại, Tỉnh, Xã · dòng «Trung tâm học tập Phường Đông Kinh». Đọc cây, không sửa tenant. Unauth + viewport.

### LMSOBC · 16
Nháp · Sơ kết / Tổng kết / Báo cáo Bộ · Phát hành nội bộ · Tải Excel dự thảo · In PDF. Happy tải Excel nháp. Phát hành: mutate — Sau case ghi nhận, hỏi hoàn nguyên. Unauth + viewport.

### LMSON · 18
KPI nhắc · list Đông Kinh · Lời nhắn 0/500 · Gửi nhắc việc · lịch sử rỗng. BVA 499/500/501. Gửi nhắc QA rồi đọc lịch sử. Không gửi hàng loạt xã thật ngoài Đông Kinh. Unauth + viewport.

### LMSOHK · 28
Form: Xã và Trung tâm * · Lớp đã khóa · Chỉ số * · Năm học bắt đầu * · Nội dung yêu cầu * · Gửi. Happy gửi khi có lớp khóa QA. Bỏ trống từng *. 0 lớp khóa → list lớp rỗng. KPI 4 ô. Unauth + viewport.

### LMSOTD · 12
Giống LMQTD phía Sở: Cấp quyền, KPI 0, form chép lúc mở. Unauth + viewport.

### LMSOHL · 36
Form: Tên * · Nguồn * · Lĩnh vực * · Chủ đề * · Ngôn ngữ * · Loại nội dung · Địa chỉ HTTPS * placeholder `https://`. Lọc tìm. Happy lưu nháp QA. URL sai / javascript:. Bỏ trống từng *. KPI 4 trạng thái. Danh mục ngôn ngữ. Trình duyệt / phát hành: không viết lại HLS_ nếu đã có — chỉ control live. Unauth + viewport.

### LMSONN · 20
Mã * placeholder `hmn` · Tên * · Lưu · Đổi tên. 5 ngôn ngữ sẵn: không xóa. Thêm mã QA `qa-xx` rồi đổi tên, dọn nếu được. Mã trống / trùng `vi`. BVA độ dài mã: ⚠0. Unauth + viewport.

### LMSOM · 28
Tìm mẫu · tab hiệu lực / thu hồi / loại · Ban hành mẫu. Form: Loại · Tên * · Chuyên đề * · Nội dung. Happy ban hành QA. Bỏ trống tên/chuyên đề. Thu hồi mẫu QA. TT thấy mẫu trên kế hoạch (CROSS). Unauth + viewport.

### LMSOGV · 24
Tìm lĩnh vực · Thêm GV. Form: Họ tên * · Đơn vị * · Lĩnh vực * · Lịch giảng. Happy lưu QA. Bỏ trống từng *. Lưới lời mời rỗng. Unauth + viewport.

### LMSOLX · 12
Cùng câu cần hai xã. Tổ chức buổi không mở form. KPI 0 / 0/1. Unauth + viewport.

Cây ID từng màn Sở sẽ đánh `PREFIX_01…` liên tục lúc gen, đúng số TC ở bảng đếm. QA cần cây từng dòng như LMKH thì nói trước `ok mai`.

---

## Portal

### LMPDK · 18
Không chấm header «Xã Tân Lập» (D-14) — chỉ ghi nhận. Mở trang chủ, menu, tìm nếu có (Q-EL-195), danh sách lớp/khóa, tin, đăng nhập. Viewport 1366/390. Không viết lại UIWTC/UIWKH.

### LMPSO · 14
Số 128 / 42 / 36.540 / 68% không chấm (D-14). Mở trang chủ, menu, viewport, chưa đăng nhập.

### LMPUB · 4
`/download-app` nếu có · trang 404 · điều khoản nếu có trên portal · mở không đăng nhập không 5xx.

---

## Happy path mai (rút)

Mỗi màn có ≥1 case mở thành công. Form có ≥1 case lưu thành công với `QA-AUTOTEST`: LMHS_02, LMKH_03, LMKS_03, LMKP_03, LMHT_02, LMTH_02, LMKHO_03, LMSOHL, LMSONN, LMSOM, LMSOGV, LMSOHK (khi có lớp khóa).

Thiếu năm học / 1 xã / Q-EL-109 / Q-EL-142 → vẫn viết case, chạy BLOCKED hoặc Not test đúng chỗ hở.

## Chỗ hở thêm cho L2

| Câu | Ảnh hưởng |
|---|---|
| Q-EL-109 kênh tin | LMTB_43 |
| Q-EL-142 TK đoàn | LMQTD, LMHST, LMSOTD |
| Q-EL-156 kỳ minh chứng | LMMC |
| Q-EL-195 tìm portal | LMPDK |
| Năm học / mốc / ngưỡng chưa cấu hình | LMTQ, LMCTI, LM3, LM6, LMMC, LM42 |
| Liên xã 1 xã | LMLX, LMSOLX |
| Form Thêm phân công / CS3 / cấp quyền chưa dump ô | LMHS_35, LM3_05, LMQTD_02 — chép lúc gen |
| PDF 1 MB | LMHS_22 _23 — UI đã ghi |
| Hoàn nguyên hồ sơ TT / phát hành báo cáo Sở | R-35 |

## Đã cân nhắc và bỏ qua

- Jordan live nửa sau `#39..#42` (Missing): chưa thêm ID. Bảng đếm 542 giữ nguyên đến khi QA cấp ID mới.

## Not covered L2

- Công thức chỉ số — CSKQ_/CSTL_/TT 42 đã có; case mới không chấm đạt/không đạt.
- App, UBND, thôn, organization, lane security.
- 1957 case cũ.

---

**[Morgan] Blueprint L2 sẵn sàng — 768 TC mai, cùng mức chi tiết L1.**

L1 309 đã `ok`, chưa gen trong file này. L2 chưa `ok` thì chưa sinh case mai.

Trước khi gen L2:
1. 768 đã đủ dày chưa, màn nào còn mỏng?
2. Nhánh thừa (emoji, viewport 390, phát hành báo cáo Sở)?
3. Cây Sở đang rút gọn theo nhóm — cần in từng ID như LMKH không?
4. Gõ **`ok mai`** để gen 768. Gõ **`ok cả hai`** nếu muốn gen luôn L1+L2.

Chưa có `ok mai` thì chưa sinh case L2.
