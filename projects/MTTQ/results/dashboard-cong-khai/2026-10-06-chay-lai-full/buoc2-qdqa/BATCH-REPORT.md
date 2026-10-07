# Báo cáo kiểm thử — MTTQ PUB-01 (lượt chạy lại 92 case có kỳ vọng QA quyết)

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net/ (HTTP 200, tiêu đề «Lắng nghe dân nói»)
- Phiên bản hệ thống: không lấy được (hệ ngoài kho). Commit kho kiểm thử: xem git log
- Tài khoản: không đăng nhập (khách công khai)
- Thời điểm: 2026-10-06T04:03:56.719Z → 2026-10-06T04:08:17.771Z · Run ID: buoc2-qdqa · Trình duyệt headless Chromium, múi giờ giả lập GMT+7
- Lane: ui. Chỉ đọc, không tạo dữ liệu, không payload script/SQL.

## Số liệu
- Lượt này: 87 case · {"Passed":64,"Blocked":9,"Failed":14}
- Gộp với lượt trước (223 case không chạy lại): {"Passed":217,"Failed":42,"Blocked":56} / 315
- Cổng dụng cụ đo: ĐẠT (self-test 10/10) · Vệ sinh dữ liệu: SẠCH

## Giới hạn của phép đo này
- Kỳ vọng của 92 case là kỳ vọng QA tự quyết (decisions.md D-08, D-09), chưa phải đặc tả khách. Fail ở đây là «lệch kỳ vọng QA», chưa phải bug.
- Ảnh chụp chỉ chụp vùng bộ lọc và thanh phân trang để không lưu tên người gửi. Case về danh sách/chi tiết dùng bằng chứng DOM và API.
- Case FAIL chưa có video và trace; chạy lại riêng case đó khi phân tích (analyze-failure).
- Lịch ngày là lịch gốc của trình duyệt nên PUB01_197 và PUB01_214 không đo được.

## FAIL
- PUB01_056 (CAT-MONTH): co=11 muc: Cả năm,Tháng 1,Tháng 2,Tháng 3,Tháng 4,Tháng 5,Tháng 6,Tháng 7,Tháng 8,Tháng 9,Tháng 10 thieu=Tháng 11,Tháng 12 macDinh=Cả năm · buoc2-qdqa/evidence/PUB01_056__ket-qua.png
- PUB01_078 (BLUR): mo=true hien="Tỉnh ⨯" · buoc2-qdqa/evidence/PUB01_078__ket-qua.png
- PUB01_102 (BLUR): mo=true hien="Giáo dục – Đào tạo ⨯" · buoc2-qdqa/evidence/PUB01_102__ket-qua.png
- PUB01_112 (KEY): vienFocus=true mo=true diChuyen=true chon=true dongSauEnter=true dongSauEsc=false giuGiaTri=true · buoc2-qdqa/evidence/PUB01_112__ket-qua.png
- PUB01_121 (CATALOG): muc=6 trung=0 raw=0 doiChieu 6 gia tri tren danh sach, thieu trong droplist=1 (Tiếp nhận) · buoc2-qdqa/evidence/PUB01_121__ket-qua.png
- PUB01_126 (BLUR): mo=true hien="Đã công khai kết quả ⨯" · buoc2-qdqa/evidence/PUB01_126__ket-qua.png
- PUB01_150 (BLUR): mo=true hien="Ban Quản lý Khu kinh tế tỉnh Cao Bằng ⨯" · buoc2-qdqa/evidence/PUB01_150__ket-qua.png
- PUB01_160 (KEY): vienFocus=true mo=true diChuyen=true chon=true dongSauEnter=true dongSauEsc=false giuGiaTri=true · buoc2-qdqa/evidence/PUB01_160__ket-qua.png
- PUB01_174 (BLUR): mo=true hien="Xã Bảo Lâm ⨯" · buoc2-qdqa/evidence/PUB01_174__ket-qua.png
- PUB01_184 (KEY): vienFocus=true mo=true diChuyen=true chon=true dongSauEnter=false dongSauEsc=true giuGiaTri=true · buoc2-qdqa/evidence/PUB01_184__ket-qua.png
- PUB01_259 (STATUS): nhanTrenDanhSach=6 khongCoTrongDroplist=1 (Tiếp nhận) theTrang1Sai=4 chiTietTrungCot=true
- PUB01_270 (ELLIPSIS): biCat=1 coTitle=0 cuonNgang=false
- PUB01_289 (NEWTAB-MENU): XemChiTiet: href=/ho-so/KN-20261003-8FE1EC92 thẻ mới mở=blank; Mã hồ sơ: href="#" thẻ mới mở=không mở
- PUB01_290 (NEWTAB): XemChiTiet: /ho-so/KN-20261003-8FE1EC92 soThe=1/1 Back=/; MaHoSo: / soThe=1/1

## BLOCKED
- PUB01_048 (SPEC): Không áp dụng (D-08): Năm và Tháng là giá trị theo lịch, không có trạng thái ngừng. Đề nghị loại case.
- PUB01_064 (SPEC): Không áp dụng (D-08): Năm và Tháng là giá trị theo lịch, không có trạng thái ngừng. Đề nghị loại case.
- PUB01_197 (TOOL): Ô ngày là input type=date gốc của trình duyệt, lịch gốc không đọc được bằng DOM/ảnh headless. Đồng hồ máy chạy: 2026-10-06T04:06:11.999Z (múi giờ giả lập GMT+7).
- PUB01_214 (TOOL): Ô ngày là input type=date gốc của trình duyệt, lịch gốc không đọc được bằng DOM/ảnh headless. Đồng hồ máy chạy: 2026-10-06T04:06:23.032Z (múi giờ giả lập GMT+7).
- PUB01_263 (DATA): Trong 50 hồ sơ mới nhất không có hồ sơ nào chưa gán đơn vị để đo ô trống. coNull=false
- PUB01_269 (SPEC): Không áp dụng: danh sách dạng bảng 7 cột (Thông tin hồ sơ, Thông tin người gửi, Lĩnh vực, Địa bàn, Đơn vị xử lý, Trạng thái, hành động), không có cột STT (coSTT=false). Ghi TC đề xuất nếu BA muốn cột STT.
- PUB01_285 (SPEC): Vùng danh sách (tiêu đề + bảng) không có dòng tổng số hồ sơ; giao diện chỉ hiện số trang. Theo D-08 chỉ ghi TC đề xuất, không chấm Không đạt. coTong=false
- PUB01_295 (DATA): Mã không tồn tại: http=200 thongBaoKhongThay=true loSQL/stack=false loEmail/SDT=false. Nhánh «đã hủy»: chưa có mã hồ sơ đã hủy để đo (thiếu dữ liệu), nên chưa kết luận Đạt cho cả case.
- PUB01_296 (DATA): Trong 10 hồ sơ trang 1 không có hồ sơ nào có tệp công khai để tải

## PASS
PUB01_040, PUB01_046, PUB01_047, PUB01_050, PUB01_051, PUB01_062, PUB01_063, PUB01_066, PUB01_067, PUB01_073, PUB01_074, PUB01_075, PUB01_077, PUB01_079, PUB01_088, PUB01_089, PUB01_091, PUB01_097, PUB01_098, PUB01_099, PUB01_101, PUB01_103, PUB01_113, PUB01_115, PUB01_122, PUB01_123, PUB01_125, PUB01_127, PUB01_136, PUB01_137, PUB01_139, PUB01_145, PUB01_146, PUB01_147, PUB01_149, PUB01_151, PUB01_161, PUB01_163, PUB01_169, PUB01_170, PUB01_171, PUB01_173, PUB01_175, PUB01_185, PUB01_187, PUB01_194, PUB01_201, PUB01_202, PUB01_211, PUB01_218, PUB01_219, PUB01_231, PUB01_240, PUB01_250, PUB01_265, PUB01_266, PUB01_278, PUB01_279, PUB01_280, PUB01_281, PUB01_282, PUB01_283, PUB01_284, PUB01_286

## Dọn dẹp
- Không tạo dữ liệu nghiệp vụ nào, không có QA-AUTOTEST cần dọn (chuỗi QA-AUTOTEST chỉ gõ vào ô tìm/ô lọc, không lưu).
