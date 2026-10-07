# Báo cáo kiểm thử — MTTQ PUB-01 Dashboard công khai (chạy lại đủ 315 case)

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net/ (HTTP 200, tiêu đề «L&#x1EAF;ng nghe d&#xE2;n n&#xF3;i»)
- Phiên bản hệ thống: trang công khai không hiện số phiên bản
- Commit kho kiểm thử: 46cfa57 (runner PUB-01 sửa đường dẫn qua biến môi trường, chưa commit lúc chạy)
- Thời điểm: bước 1 xong 2026-10-06T04:03:46.039Z · bước 2 xong 2026-10-06T04:08:17.771Z · chốt 2026-10-06T05:17:34.870Z
- Tài khoản: không đăng nhập (khách công khai) · Trình duyệt: Chromium headless
- Lane: ui. Chỉ đọc, không tạo dữ liệu, không payload script/SQL, không tải nặng.

## Cách chạy
- Nguồn case: sheet «Dashboard công khai» trong testcase_MTTQ.xlsx (315 case). Bản Excel hiện tại mất thẻ kỳ vọng D-08 sau khi tái cấu trúc, nên chạy trên bản sao tạm có áp lại D-08 (`ap-quyet-dinh-pending.js`, 92 case). File testcase thật không bị sửa.
- Bước 1: `run-pub01.mjs` rồi `run-pub01-tiep.mjs` (thư mục `buoc1/`).
- Bước 2: `run-pub01-qdqa.mjs` chấm 87 case theo kỳ vọng D-08/D-09, bỏ 5 case D-10 (thư mục `buoc2-qdqa/`).
- Đo lại: `buoc1b/` chỉ lấy PUB01_292–294; `buoc3-esc-lan1..3/` chạy riêng PUB01_112, PUB01_160.
- Bước 4 (`buoc4-bosung/`, `run-pub01-bosung.mjs`): 20 case payload an toàn thông tin và ký tự đặc biệt, QA cho chạy trên UAT trong lượt 06/10 11:50 (D-13). Chỉ gõ vào ô tìm/ô mã/URL công khai, không lưu dữ liệu. Bằng chứng DOM: số hộp thoại bật lên, số phần tử bị chèn, chuỗi lỗi SQL. Cùng bước: PUB01_261/287/291 mở hồ sơ đầu trang 1 thay cho hồ sơ mẫu đã trôi.
- 12 case ô ngày dùng lịch gốc trình duyệt: Passed theo QA chốt D-13.
- Dữ liệu mẫu (D-13 mục 4): không phải seed. Quét API công khai 702 hồ sơ (chỉ đọc, giãn nhịp): PUB01_296 dùng hồ sơ có tệp `KN-20260924-FECB7016`; PUB01_295 dùng hồ sơ QA-AUTOTEST đã hủy `KN-20261003-0464853C`. PUB01_263 không tạo được dữ liệu (Q-MTTQ-142). Không tạo bản ghi mới, không có gì cần dọn.

## Cổng
- Dụng cụ đo: self-test của từng runner đạt (qdqa 10/10). Vệ sinh dữ liệu thu được: SẠCH (đủ 315 mã duy nhất, không Passed thiếu bằng chứng, không bằng chứng là chuỗi «Đang tải»).
- Đúng hệ: HTTP 200 và tiêu đề «Lắng nghe dân nói».
- Dọn dẹp: không tạo bản ghi nào, không có QA-AUTOTEST cần dọn.

## Số liệu
- Tổng 315 · Passed 261 · Failed 39 · Blocked 15
- Lượt 02/10 cùng phạm vi (2026-10-02-run2-qdqa): Passed 227 · Failed 40 · Blocked 48.

## Đối chứng với lượt 02/10 (15 case đổi trạng thái, đã giải thích)
- PUB01_086/110/134/158/182: Failed → Blocked. D-10 cho bypass, lượt 02/10 vẫn ghi Failed.
- PUB01_261/287/291: Passed → Blocked. Data Issue: hồ sơ mẫu FECB7016 đã trôi khỏi trang 1.
- PUB01_112/160: Passed → Failed (Flaky). Esc không đóng danh sách trong batch, chạy riêng 3/3 PASS.
- PUB01_121/259: Passed → Failed. Droplist Trạng thái thiếu «Tiếp nhận» trong khi danh sách đã có hồ sơ trạng thái này (dữ liệu mới).
- PUB01_292/293/294: lần đầu Failed do runner đọc trang chi tiết trước khi tải xong (Automation Issue); đã thêm chờ, đo lại Passed.

## Failed — chưa phải bug, chờ QA xác nhận
- PUB01_007: thieu=Từ ngày,Đến ngày | PUB01_007
- PUB01_008: cvQuickCode>BUTTON>A>A>A>A>A>A | PUB01_008
- PUB01_020: nhan=31 coCau=false | PUB01_020
- PUB01_038: label=Năm 2025 doi=false kn=10 | PUB01_038
- PUB01_054: label=Tháng 9 doi=false kn=10 | PUB01_054
- PUB01_056: co=11 muc: Cả năm,Tháng 1,Tháng 2,Tháng 3,Tháng 4,Tháng 5,Tháng 6,Tháng 7,Tháng 8,Tháng 9,Tháng 10 thieu=Tháng 11,Tháng 12 macDinh=Cả năm
- PUB01_068: Cấp giải quyết=Cấp giải quyết | PUB01_068
- PUB01_071: hien=Tỉnh ⨯ dong=10 mau= | PUB01_071
- PUB01_078: mo=true hien="Tỉnh ⨯"
- PUB01_092: Lĩnh vực=Lĩnh vực | PUB01_092
- PUB01_095: hien=Giáo dục – Đào tạo ⨯ dong=10 mau= | PUB01_095
- PUB01_102: mo=true hien="Giáo dục – Đào tạo ⨯"
- PUB01_112 [Flaky]: vienFocus=true mo=true diChuyen=true chon=true dongSauEnter=true dongSauEsc=false giuGiaTri=true · Flaky: chạy riêng lại 3 lần đều PASS (buoc3-esc-lan1..3), lượt batch FAIL
- PUB01_116: Trạng thái=Tất cả | PUB01_116
- PUB01_119: hien=Đã công khai kết quả ⨯ dong=5 mau= | PUB01_119
- PUB01_121: muc=6 trung=0 raw=0 doiChieu 6 gia tri tren danh sach, thieu trong droplist=1 (Tiếp nhận)
- PUB01_126: mo=true hien="Đã công khai kết quả ⨯"
- PUB01_140: Đơn vị xử lý=Đơn vị xử lý | PUB01_140
- PUB01_143: hien=Ban Quản lý Khu kinh tế tỉnh Cao Bằng ⨯ dong=0 mau= | PUB01_143
- PUB01_150: mo=true hien="Ban Quản lý Khu kinh tế tỉnh Cao Bằng ⨯"
- PUB01_160 [Flaky]: vienFocus=true mo=true diChuyen=true chon=true dongSauEnter=true dongSauEsc=false giuGiaTri=true · Flaky: chạy riêng lại 3 lần đều PASS (buoc3-esc-lan1..3), lượt batch FAIL
- PUB01_164: Địa bàn=Địa bàn | PUB01_164
- PUB01_167: hien=Xã Bảo Lâm ⨯ dong=10 mau= | PUB01_167
- PUB01_174: mo=true hien="Xã Bảo Lâm ⨯"
- PUB01_184: vienFocus=true mo=true diChuyen=true chon=true dongSauEnter=false dongSauEsc=true giuGiaTri=true
- PUB01_191: cau=false value=2026-01-31 | PUB01_191
- PUB01_195: from=2026-01-31 to=2026-01-01 coCau=false | PUB01_195
- PUB01_208: cau=false value=2026-01-31 | PUB01_208
- PUB01_212: from=2026-01-31 to=2026-01-01 coCau=false | PUB01_212
- PUB01_228: dong=2 mau= | PUB01_228
- PUB01_247: dong=2 mau= | PUB01_247
- PUB01_256: nhan=31 coCau=false | PUB01_256
- PUB01_259: nhanTrenDanhSach=6 khongCoTrongDroplist=1 (Tiếp nhận) theTrang1Sai=4 chiTietTrungCot=true
- PUB01_260: man=10 api=0 | PUB01_260
- PUB01_270: biCat=1 coTitle=0 cuonNgang=false
- PUB01_289: XemChiTiet: href=/ho-so/KN-20261003-8FE1EC92 thẻ mới mở=blank; Mã hồ sơ: href="#" thẻ mới mở=không mở
- PUB01_290: XemChiTiet: /ho-so/KN-20261003-8FE1EC92 soThe=1/1 Back=/; MaHoSo: / soThe=1/1
- PUB01_298: url=/ho-so/KN-20260924-FECB7016 | PUB01_298
- PUB01_299: url=/ho-so/KN-20260924-FECB7016 | PUB01_299

## Blocked
- PUB01_048: Không áp dụng (D-08): Năm và Tháng là giá trị theo lịch, không có trạng thái ngừng. Đề nghị loại case.
- PUB01_064: Không áp dụng (D-08): Năm và Tháng là giá trị theo lịch, không có trạng thái ngừng. Đề nghị loại case.
- PUB01_083: Danh mục không có mục Nguyễn để đối chiếu | PUB01_083
- PUB01_086: Bỏ qua theo D-10: gõ chuỗi dài làm đơ trang, QA tạm bypass
- PUB01_107: Danh mục không có mục Nguyễn để đối chiếu | PUB01_107
- PUB01_110: Bỏ qua theo D-10: gõ chuỗi dài làm đơ trang, QA tạm bypass
- PUB01_131: Danh mục không có mục Nguyễn để đối chiếu | PUB01_131
- PUB01_134: Bỏ qua theo D-10: gõ chuỗi dài làm đơ trang, QA tạm bypass
- PUB01_158: Bỏ qua theo D-10: gõ chuỗi dài làm đơ trang, QA tạm bypass
- PUB01_182: Bỏ qua theo D-10: gõ chuỗi dài làm đơ trang, QA tạm bypass
- PUB01_263 [Data Issue]: Data Issue: không tạo được hồ sơ «chưa gán đơn vị» — hệ thống tự gán đơn vị ngay khi tiếp nhận; quét API công khai 702/702 hồ sơ đều có đơn vị xử lý (06/10). Chờ QA trả lời Q-MTTQ-142
- PUB01_269: Không áp dụng: danh sách dạng bảng 7 cột (Thông tin hồ sơ, Thông tin người gửi, Lĩnh vực, Địa bàn, Đơn vị xử lý, Trạng thái, hành động), không có cột STT (coSTT=false). Ghi TC đề xuất nếu BA muốn cột 
- PUB01_276: Không bắt được chỉ báo đang tải trước khi danh sách hiện | PUB01_276
- PUB01_285: Vùng danh sách (tiêu đề + bảng) không có dòng tổng số hồ sơ; giao diện chỉ hiện số trang. Theo D-08 chỉ ghi TC đề xuất, không chấm Không đạt. coTong=false
- PUB01_287 [Testcase Issue]: Testcase Issue: D-10 mục 3 chốt «Mã hồ sơ» là href="#" không phải lỗi; kỳ vọng cần QA sửa như PUB01_289/290. Đo: bấm chữ mã KN-20261003-8FE1EC92 (href=#) → url=/

## Bài học UI / TC đề xuất
- L1: runner gốc chụp trang ngay khi DOM tải xong, droplist Năm/Tháng và trang chi tiết có lúc chưa kịp tải (buoc1b đọc danh sách năm rỗng). Cần chờ phần tử có dữ liệu trước khi đọc.
- L2: hồ sơ mẫu cố định trên trang 1 sẽ trôi khi có hồ sơ mới. Nên mở bằng tra cứu mã thay vì tìm link trên trang 1.
- L3: case «gõ toàn khoảng trắng» vào combobox: phải bấm mở combobox trước khi gõ, ô nhập ẩn đến khi mở. Đã sửa trong `run-pub01-bosung.mjs --chi-combo` (PUB01_085/109/133/157/181 đo lại 06/10 12:15).
- L4: bản Excel tái cấu trúc mất thẻ [QĐ-QA] của D-08, 92 case quay về PENDING. Cần QA quyết định có áp lại D-08 vào file testcase thật không.
- L5: sheet «Report» không còn trong Excel mới; runner đã bỏ qua khi thiếu.

## Bổ sung 06/10 17:39 — QA duyệt 37 Failed trên sheet, đo lại nhóm nghi lỗi dụng cụ đo
- Sheet lúc duyệt có 37 Failed (PUB01_007, 008 đã được chuyển Passed trên sheet trước đó). Kết luận ghi ở `decisions.md` D-19.
- Không phải lỗi → Passed: 068, 092, 116, 140, 164, 020, 256, 078, 102, 126, 150, 174, 184, 056 (`not-a-bug.md`). Skipped: 191, 208.
- Bug: 195 + 212 → L-43 #8222 · 121 + 259 → L-44 #8223 · 270 → L-45 #8224 (Priority 4).
- PUB01_038, 054 sau đo lại: QA chốt Năm/Tháng chỉ lọc biểu đồ → Testcase Issue, Skipped (D-19 mục 5).
- Đo lại 12 case ở `../202610061747-nhom-c/` (runner `run-pub01-nhom-c.mjs`): Passed 071, 095, 119, 167, 228, 260, 298, 299 · Blocked 143 (Data Issue: 0/655 hồ sơ của Ban Quản lý Khu kinh tế) và 247 (Testcase Issue: nút «Tra cứu» là của ô Tra cứu nhanh) · Failed 038, 054 (nghi Testcase Issue: Năm/Tháng chỉ lọc khối thống kê, chờ QA). Nguyên nhân FAIL cũ: runner đọc dòng theo thẻ trong khi danh sách là bảng → nội dung dòng rỗng (RT-23).
- Sheet sau cập nhật: Pass 289 · Fail 9 · Blocked 4 · Skipped 13.
- 18:25 (D-19 mục 7): sửa câu chữ 21 case, `PUB01_247` → Skipped. Đọc sheet 18:28: **Pass 291 · Fail 7 · Blocked 3 · Skipped 14** (315). Chênh +2 Pass / −2 Fail là `PUB01_112, 160` (Flaky) được đổi sang Passed trực tiếp trên sheet, không qua script — cột «Kết quả thực tế» vẫn giữ ghi chú cũ. Fail còn lại: 195, 212 (L-43) · 121, 259 (L-44) · 270 (L-45) · 289, 290.
- 18:50: chạy lại `PUB01_289, 290` theo kỳ vọng mới → cả hai Passed (`202610061850-pub01-289-290/`); ghi sheet được 289. Đọc sheet 18:52: tab còn **304** dòng (Pass 283 · Fail 4 · Blocked 3 · Skipped 14) — 11 dòng bị xoá trực tiếp trên sheet, không qua script: `PUB01_033, 034, 212, 219, 221, 230, 249, 256, 290, 305, 312`. Excel `testcase_MTTQ.xlsx` vẫn đủ 315 case.
