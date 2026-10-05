# Báo cáo kiểm thử — MTTQ PUB-01 (lượt chạy lại 92 case có kỳ vọng QA quyết)

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net/ (HTTP 200, tiêu đề «Lắng nghe dân nói»)
- Phiên bản hệ thống: không lấy được (hệ ngoài kho). Commit kho kiểm thử: xem git log
- Tài khoản: không đăng nhập (khách công khai)
- Thời điểm: 2026-10-02T08:45:07.436Z → 2026-10-02T08:50:03.606Z · Run ID: 2026-10-02-run2-qdqa · Trình duyệt headless Chromium, múi giờ giả lập GMT+7
- Lane: ui. Chỉ đọc, không tạo dữ liệu, không payload script/SQL.

## Số liệu
- Lượt này: 92 case · {"Passed":68,"Blocked":9,"Failed":15}
- Gộp với lượt trước (223 case không chạy lại): {"Passed":227,"Failed":40,"Blocked":48} / 315
- Cổng dụng cụ đo: ĐẠT (self-test 10/10) · Vệ sinh dữ liệu: SẠCH

## Giới hạn của phép đo này
- Kỳ vọng của 92 case là kỳ vọng QA tự quyết (decisions.md D-08, D-09), chưa phải đặc tả khách. Fail ở đây là «lệch kỳ vọng QA», chưa phải bug.
- Ảnh chụp chỉ chụp vùng bộ lọc và thanh phân trang để không lưu tên người gửi. Case về danh sách/chi tiết dùng bằng chứng DOM và API.
- Case FAIL chưa có video và trace; chạy lại riêng case đó khi phân tích (analyze-failure).
- Lịch ngày là lịch gốc của trình duyệt nên PUB01_197 và PUB01_214 không đo được.

## FAIL
- PUB01_056 (CAT-MONTH): co=11 muc: Cả năm,Tháng 1,Tháng 2,Tháng 3,Tháng 4,Tháng 5,Tháng 6,Tháng 7,Tháng 8,Tháng 9,Tháng 10 thieu=Tháng 11,Tháng 12 macDinh=Cả năm · 2026-10-02-run2-qdqa/evidence/PUB01_056__ket-qua.png
- PUB01_078 (BLUR): mo=true hien="Tỉnh ⨯" · 2026-10-02-run2-qdqa/evidence/PUB01_078__ket-qua.png
- PUB01_086 (MAX): Trang không phản hồi quá 5 giây sau khi gõ 500 ký tự vào ô: giao diện bị treo (kỳ vọng QA: không treo). Không chụp được ảnh vì trang đơ.
- PUB01_102 (BLUR): mo=true hien="Giáo dục – Đào tạo ⨯" · 2026-10-02-run2-qdqa/evidence/PUB01_102__ket-qua.png
- PUB01_110 (MAX): Trang không phản hồi quá 5 giây sau khi gõ 500 ký tự vào ô: giao diện bị treo (kỳ vọng QA: không treo). Không chụp được ảnh vì trang đơ.
- PUB01_126 (BLUR): mo=true hien="Đã công khai kết quả ⨯" · 2026-10-02-run2-qdqa/evidence/PUB01_126__ket-qua.png
- PUB01_134 (MAX): Trang không phản hồi quá 5 giây sau khi gõ 500 ký tự vào ô: giao diện bị treo (kỳ vọng QA: không treo). Không chụp được ảnh vì trang đơ.
- PUB01_150 (BLUR): mo=true hien="Ban Quản lý Khu kinh tế tỉnh Cao Bằng ⨯" · 2026-10-02-run2-qdqa/evidence/PUB01_150__ket-qua.png
- PUB01_158 (MAX): Trang không phản hồi quá 5 giây sau khi gõ 500 ký tự vào ô: giao diện bị treo (kỳ vọng QA: không treo). Không chụp được ảnh vì trang đơ.
- PUB01_174 (BLUR): mo=true hien="Xã Bảo Lâm ⨯" · 2026-10-02-run2-qdqa/evidence/PUB01_174__ket-qua.png
- PUB01_182 (MAX): Trang không phản hồi quá 5 giây sau khi gõ 500 ký tự vào ô: giao diện bị treo (kỳ vọng QA: không treo). Không chụp được ảnh vì trang đơ.
- PUB01_184 (KEY): vienFocus=true mo=true diChuyen=true chon=true dongSauEnter=false dongSauEsc=true giuGiaTri=true · 2026-10-02-run2-qdqa/evidence/PUB01_184__ket-qua.png
- PUB01_270 (ELLIPSIS): biCat=2 coTitle=0 cuonNgang=false
- PUB01_289 (NEWTAB-MENU): XemChiTiet: href=/ho-so/KN-20260924-FECB7016 thẻ mới mở=blank; Mã hồ sơ: href="#" thẻ mới mở=không mở
- PUB01_290 (NEWTAB): XemChiTiet: /ho-so/KN-20260924-FECB7016 soThe=1/1 Back=/; MaHoSo: / soThe=1/1

## BLOCKED
- PUB01_048 (SPEC): Không áp dụng (D-08): Năm và Tháng là giá trị theo lịch, không có trạng thái ngừng. Đề nghị loại case.
- PUB01_064 (SPEC): Không áp dụng (D-08): Năm và Tháng là giá trị theo lịch, không có trạng thái ngừng. Đề nghị loại case.
- PUB01_197 (TOOL): Ô ngày là input type=date gốc của trình duyệt, lịch gốc không đọc được bằng DOM/ảnh headless. Đồng hồ máy chạy: 2026-10-02T08:48:03.567Z (múi giờ giả lập GMT+7).
- PUB01_214 (TOOL): Ô ngày là input type=date gốc của trình duyệt, lịch gốc không đọc được bằng DOM/ảnh headless. Đồng hồ máy chạy: 2026-10-02T08:48:14.746Z (múi giờ giả lập GMT+7).
- PUB01_263 (DATA): Trong 50 hồ sơ mới nhất không có hồ sơ nào chưa gán đơn vị để đo ô trống. coNull=false
- PUB01_269 (SPEC): Không áp dụng: danh sách dạng bảng 7 cột (Thông tin hồ sơ, Thông tin người gửi, Lĩnh vực, Địa bàn, Đơn vị xử lý, Trạng thái, hành động), không có cột STT (coSTT=false). Ghi TC đề xuất nếu BA muốn cột STT.
- PUB01_285 (SPEC): Vùng danh sách (tiêu đề + bảng) không có dòng tổng số hồ sơ; giao diện chỉ hiện số trang (API có totalCount=687 nhưng không hiển thị). Theo D-08 chỉ ghi TC đề xuất, không chấm Không đạt. coTong=false
- PUB01_295 (DATA): Mã không tồn tại: http=200 thongBaoKhongThay=true loSQL/stack=false loEmail/SDT=false. Nhánh «đã hủy»: chưa có mã hồ sơ đã hủy để đo (thiếu dữ liệu), nên chưa kết luận Đạt cho cả case.
- PUB01_296 (DATA): Trong 10 hồ sơ trang 1 không có hồ sơ nào có tệp công khai để tải

## PASS
PUB01_040, PUB01_046, PUB01_047, PUB01_050, PUB01_051, PUB01_062, PUB01_063, PUB01_066, PUB01_067, PUB01_073, PUB01_074, PUB01_075, PUB01_077, PUB01_079, PUB01_088, PUB01_089, PUB01_091, PUB01_097, PUB01_098, PUB01_099, PUB01_101, PUB01_103, PUB01_112, PUB01_113, PUB01_115, PUB01_121, PUB01_122, PUB01_123, PUB01_125, PUB01_127, PUB01_136, PUB01_137, PUB01_139, PUB01_145, PUB01_146, PUB01_147, PUB01_149, PUB01_151, PUB01_160, PUB01_161, PUB01_163, PUB01_169, PUB01_170, PUB01_171, PUB01_173, PUB01_175, PUB01_185, PUB01_187, PUB01_194, PUB01_201, PUB01_202, PUB01_211, PUB01_218, PUB01_219, PUB01_231, PUB01_240, PUB01_250, PUB01_259, PUB01_265, PUB01_266, PUB01_278, PUB01_279, PUB01_280, PUB01_281, PUB01_282, PUB01_283, PUB01_284, PUB01_286

## Ghi chú lượt này (đối chứng E-04, phân loại E-05)

**Đo đúng chỗ (E-02).** Lượt đầu của run2 đọc danh sách thẻ `.cv-petition-card`, nhưng ở màn 1400 px khối này là `display:none` (bản mobile); giao diện hiển thị là bảng `.cv-table`. Dụng cụ đã đổi sang đọc bảng hiển thị. So hai bản trên cùng 92 case chỉ 5 case đổi trạng thái, đều giải thích được: 270, 289, 290 (trước là BLOCKED vì click vào phần tử ẩn), 295 (dương tính giả, xem dưới), 088 (Flaky, xem dưới). Bản cũ không còn được trích số.

**Sự cố ghi đè workbook.** Tiến trình `run-pub01-pending.mjs` chạy từ 13:14 tự kết thúc lúc 14:51 và ghi đè `testcase_MTTQ.xlsx` bằng bản nạp lúc 13:14, làm mất 92 kỳ vọng QĐ-QA. Đã khôi phục bằng cách nạp lại 92 ô `[PENDING …]` từ commit rồi chạy lại `ap-quyet-dinh-pending.js` (dry-run 92/92, thật 92/92); bản hỏng lưu ở thư mục tạm của máy. Kiểm lại sau chạy: 92 thẻ `[QĐ-QA …]`.

**Dụng cụ đã sửa trong lượt này:**
- Treo ở PUB01_086: trang đơ nên guard 90 giây bỏ case lại nhưng case ấy vẫn giữ trang dùng chung, làm các case sau BLOCKED hàng loạt. Giờ case MAX chấm FAIL khi trang không phản hồi 5 giây, và mọi case quá hạn đều dựng lại trình duyệt.
- PUB01_295: email `mattrantoquoc@caobang.gov.vn` là liên hệ chân trang của chính cổng (có ở trang chủ), không phải dữ liệu người dân. Giờ chỉ tính email/SĐT không có ở trang chủ.
- PUB01_285: biểu thức bắt nhầm số 3 chữ số (năm 2026) thành «tổng số»; đã sửa. Kết luận BLOCKED không đổi.
- Nhóm KEY: trước đây đọc trạng thái mở/đóng ngay sau khi bấm phím nên kết quả đổi theo thời điểm.

**Flaky (E-05, `retries = 0`, chạy lại 3 lần).** Nhóm KEY (PUB01_088/112/136/160/184) trước khi sửa chờ: 088 F/P/P, 112 F/P/F, 136 P/P/F, 160 F/P/F, 184 P/P/F. Sau khi sửa chờ: 21 lượt có 2 lượt lệch (184 lượt 1 `dongSauEsc=false`; 136 lượt 3 `dongSauEnter=false`). Lượt chính thức ghi 184 FAIL (`dongSauEnter=false`). **PUB01_184 và PUB01_136 chưa kết luận được là lỗi sản phẩm**: kết quả đổi giữa các lần chạy nên xếp `Flaky`, chưa đủ cơ sở cho QA log bug. Nguyên nhân chưa tách được giữa dụng cụ và ứng dụng.

**Ứng viên lỗi ứng dụng — chờ QA xác nhận (cổng 3, chưa ghi `BUG-LIST.md`).** Gõ chuỗi dài vào combobox làm trang đơ (5 case: PUB01_086, 110, 134, 158, 182; mỗi case là một combobox lọc). Đo riêng trên «Cấp giải quyết», chuỗi toàn chữ `a`, chờ 0,8 giây rồi đo thời gian phản hồi của `1+1`:

| Số ký tự | Phản hồi |
|---|---|
| 1, 3, 5, 10, 20, 25 | tức thì (1–2 ms) |
| 30 | 6,2 giây |
| 35, 40 | quá 8 giây |
| 65, 100, 500 | quá 20 giây; `goto` và chụp ảnh cũng hết hạn |

Thời gian tăng theo cấp số nhân với độ dài chuỗi, khớp dấu hiệu bộ lọc/biểu thức tìm trong ô bị backtracking. Chưa biết nguyên nhân thật: đây chỉ là số đo hành vi. Chạy trên Chromium headless, một máy; chưa thử trình duyệt khác. Kỳ vọng QA của 5 case (D-08) là «không treo», nên đây là lệch kỳ vọng QA chứ chưa phải lệch đặc tả khách.

**UI quan sát được, chưa có TC (luật 7, 9):**
- Cột «Mã hồ sơ» là `<a href="#" data-lookup=…>`, không phải liên kết thật: Ctrl+click không mở thẻ mới, bấm thường không đổi trang (289, 290 FAIL ở nhánh này; nhánh «Xem chi tiết» mở được `/ho-so/{mã}`). Cần xác nhận hành vi dự kiến của link mã hồ sơ trên desktop.
- 270 FAIL: 2 phần tử trong bảng bị cắt chữ nhưng không có `title`. Dòng mô tả `.cv-table__sub` có thuộc tính `data-full` (quan sát ở dòng đầu; chưa rõ có dùng làm tooltip không). TC đề xuất: kiểm tooltip bằng rê chuột thật thay vì chỉ đọc thuộc tính.
- Bảng desktop không có nút sắp xếp riêng; nút «Ngày tiếp nhận» nằm ở tiêu đề danh sách.
- PUB01_056: danh sách Tháng chỉ có «Cả năm» và Tháng 1 đến Tháng 10 (thiếu Tháng 11, 12). Đã đối chiếu ngày máy 2026-10-02: có thể đây là hành vi «không hiện tháng chưa tới», nhưng D-09 ghi rõ không ẩn tháng chưa tới, nên chấm lệch kỳ vọng QA.
- PUB01_295: mã không tồn tại trả HTTP 200 kèm thông báo «không tìm thấy» (kỳ vọng QA chấp nhận HTTP 404 hoặc thông báo). Nhánh «đã hủy» thiếu dữ liệu nên case vẫn BLOCKED.

## Bổ sung 17:00 — bộ lọc có lọc đúng dữ liệu không, đã kết hợp chưa

Đo chỉ đọc, bảng số đo ở `kiem-tra-bo-loc-ket-hop.json`. Dữ liệu gốc là 688 hồ sơ (cùng tổng với `totalCount` của API), ghép từ 1008 truy vấn Địa bàn × Lĩnh vực nhỏ (mỗi truy vấn không quá 50 dòng, không phân trang). Kỳ vọng tính độc lập từ dữ liệu gốc rồi so với tổng số mà nút Lọc trả về và với từng dòng trang 1 trên bảng.

| Loại phép đo | Số phép | Khớp tổng số |
|---|---|---|
| Một bộ lọc (Lĩnh vực 18, Địa bàn 56, Đơn vị xử lý 188, Trạng thái 6, mỗi giá trị một lần) | 268 | 267 |
| Kết hợp 2 bộ lọc | 36 | 33 |
| Kết hợp 3 bộ lọc | 18 | 18 |
| Kết hợp 4 bộ lọc | 16 | 16 |
| Khoảng ngày (Từ–Đến, một ngày, chỉ Từ, chỉ Đến) | 5 | 5 |
| Bộ lọc + khoảng ngày | 4 | 4 |
| Giao rỗng (kỳ vọng 0 hồ sơ, có câu báo trống) | 3 | 3 |
| **Cộng** | **350** | **346** |

**4 phép lệch đều cùng một nguyên nhân:** lọc Địa bàn = «Phường Thục Phán» trả 67 hồ sơ, trong đó 61 hồ sơ có địa bàn đúng và **6 hồ sơ có địa bàn trống** (cột hiện «—»; mã KN-20260923-8F38996A, KN-20260922-0ED0B030, KN-20260918-2E7DFE9A, KN-20260817-46BDD466, KN-20261002-9514F4FF, KN-20260924-FECB7016). Các phép kết hợp có Phường Thục Phán lệch theo 2 hồ sơ trong 6 hồ sơ này. Chưa biết nguyên nhân: có thể là dữ liệu (hồ sơ mang mã địa bàn Thục Phán nhưng tên không hiển thị) hoặc bộ lọc cho hồ sơ chưa có địa bàn lọt vào kết quả của một địa bàn. Cần dev/BA trả lời.

**Đo bổ sung bộ lọc «Cấp giải quyết» (xem mục riêng ngay dưới «Bổ sung 17:00»):** danh sách không có trường cấp nhưng trang chi tiết `/ho-so/{mã}` có, nên chuẩn lấy từ chi tiết. Kết quả: bộ lọc trả khác trang chi tiết (xem mục riêng).

**Chưa đo được:** ô tìm từ khóa (chưa biết ô tìm khớp trên trường nào), tổ hợp nhiều giá trị trong cùng một bộ lọc (giao diện chỉ cho chọn một giá trị). Kết hợp mới chọn một mẫu tổ hợp theo giá trị phổ biến nhất của từng bộ lọc, chưa phải toàn bộ tổ hợp. Các giá trị lọc được đặt bằng API của ô chọn rồi bấm nút Lọc thật, không bấm từng mục trong danh sách.

**Case PUB01_228 và 247 (kết hợp Lĩnh vực + Địa bàn) đang ghi FAIL từ lượt đầu không còn đáng tin:** bằng chứng cũ là `dong=2 mau=` (mẫu trống), đo trên danh sách thẻ ẩn. Phép đo mới có 9 cặp Lĩnh vực × Địa bàn (3 lĩnh vực và 3 địa bàn phổ biến nhất) khớp dữ liệu gốc trừ các cặp có Phường Thục Phán; cặp «Giáo dục – Đào tạo + Xã Bảo Lâm» của 228/247 chưa được đo trực tiếp (từng bộ lọc riêng lẻ của hai giá trị này đều khớp). Chưa chạy lại hai case này theo đúng bước trong TC, nên cột «Kết quả Dev» của chúng vẫn là kết quả cũ; cần chạy lại trước khi dùng.

**Ứng viên lỗi ứng dụng — chờ QA xác nhận (cổng 3):** duyệt hết các trang danh sách không thấy đủ hồ sơ. `receivedAt` chỉ có ngày nên nhiều hồ sơ trùng ngày, phân trang không có khóa sắp xếp phụ. Đo ở đúng cỡ trang giao diện (10 dòng/trang, `SkipCount` tăng dần, tải trong vài giây): 

| Sắp xếp | Hồ sơ khác nhau thấy được | Hồ sơ xuất hiện ở từ 2 trang trở lên | Hồ sơ không bao giờ hiện |
|---|---|---|---|
| Mới nhất trước | 563 / 688 | 104 | 125 |
| Cũ nhất trước | 570 / 688 | 79 | 118 |

Ví dụ: KN-20260921-8D9517B2 xuất hiện ở trang 2, 3 và 4. Hai lần tải liên tiếp cho cùng thứ tự nên PUB01_265 (ổn định giữa các lần tải) vẫn PASS và không bắt được lỗi này. TC đề xuất: duyệt từ trang đầu đến trang cuối ở mỗi kiểu sắp xếp, mỗi hồ sơ phải xuất hiện đúng một lần và tổng bằng `totalCount`. Dữ liệu là dữ liệu sống nên số có thể đổi theo thời điểm.

**Dụng cụ sai đã sửa trong lượt bổ sung:** `snap()` lấy ngày đầu tiên trong ô thông tin hồ sơ, nhưng tiêu đề hồ sơ có thể chứa ngày khác (VD «Quyết định … ngày 29/12/2025»). Giờ chỉ đọc ngày ở «Ngày tiếp nhận». Chạy lại 8 case sắp xếp/phân trang phụ thuộc ngày (PUB01_231, 240, 250, 265, 266, 281, 282, 283): cả 8 vẫn PASS.

**Lượt đo đầu của phần này sai chuẩn và đã hủy:** lấy dữ liệu gốc bằng cách phân trang qua API cho 74/350 phép lệch. Nguyên nhân là chính hiện tượng phân trang trùng/thiếu ở trên, không phải bộ lọc. Chỉ số 74 không được trích.

## Bổ sung — bộ lọc «Cấp giải quyết» đối chiếu trang chi tiết

**Ứng viên lỗi — chờ QA xác nhận (cổng 3, chưa ghi `BUG-LIST.md`):** bộ lọc «Cấp giải quyết» trả khác giá trị «Cấp giải quyết» hiển thị ở trang chi tiết hồ sơ.

Chuẩn: đọc `handlingLevel` của từng hồ sơ từ `/api/public/petitions/{mã}` (cùng nguồn trang chi tiết hiển thị «Cấp giải quyết»; 6 hồ sơ mẫu đã mở trang thật, nhãn khớp API). 690 hồ sơ lúc dựng chuẩn: Tỉnh 7, Xã / phường 683. Máy chủ trả 429 52 lần khi đọc, đã đọc lại bằng backoff, không hồ sơ nào thiếu.

| Phép đo | Giao diện | Theo trang chi tiết |
|---|---|---|
| Cấp giải quyết = Tỉnh | 294 | 7 |
| Cấp giải quyết = Xã / phường | 397 | 684 (683 + 1 hồ sơ mới KN-20261002-E1AA5F35) |

Chênh đúng 287 = số hồ sơ «Phân loại / chuyển xử lý» do «HĐND tỉnh Cao Bằng» đang giữ. Cả 287 hồ sơ này ở trang chi tiết ghi **Xã / phường** (VD KN-20260921-95988B04, A4106B65, 4EFEC9FC, C1915DF5), nhưng bộ lọc xếp chúng vào **Tỉnh**; lọc Xã / phường không trả hồ sơ nào trong số đó (Xã / phường × Trạng thái «Phân loại / chuyển xử lý» = 0, Xã / phường × Đơn vị «HĐND tỉnh» = 0). Trong 7 hồ sơ cấp Tỉnh thật, KN-20261002-9514F4FF (Đang xử lý, HĐND tỉnh) có trong kết quả lọc Tỉnh, đúng.

Kiểm giả thuyết «hồ sơ phân loại / HĐND tỉnh → bộ lọc xếp Tỉnh, còn lại theo trang chi tiết» trên toàn bộ 538 phép đo (2 riêng lẻ + 536 kết hợp Cấp × Lĩnh vực / Trạng thái / Đơn vị / Địa bàn): khớp 535/538. 3 phép còn lại lệch đúng 1 hồ sơ KN-20260921-B9BEB498, hồ sơ này đổi từ «Phân loại / HĐND tỉnh» sang «Mới / Ủy ban MTTQ tỉnh» ngay trong lúc đo (đối chiếu danh sách: lúc dựng chuẩn CLASSIFIED_MTTQ, lúc kiểm lại NEW) nên là dữ liệu sống đổi, không phải lỗi bộ lọc. Số phép khớp thẳng với trang chi tiết (không cần giả thuyết) chỉ 421/538.

**Chưa biết cái nào đúng:** trang chi tiết (Xã / phường) hay bộ lọc (Tỉnh). Hồ sơ đang ở HĐND tỉnh nhưng chi tiết ghi cấp Xã / phường có thể là giá trị mặc định chưa phân cấp hoặc bộ lọc suy cấp từ đơn vị. Không tự chọn bên đúng (K-01). Cần BA / dev trả lời: Cấp giải quyết của hồ sơ chưa phân loại tính theo đâu? Bộ lọc dùng trường nào?

**Hạn chế phép đo:** tập thiếu/thừa theo mã trong `kiem-tra-cap-giai-quyet.json` (script đo tạm đã xóa) chỉ lấy 50 dòng đầu (hồ sơ KN-20261002-9514F4FF ngày nhận 2023 nằm ngoài 50 dòng đó nên ban đầu hiện «thiếu», kiểm tay thì có), nên chỉ dùng tổng số và phép đối chiếu theo quy tắc ở trên, không trích danh sách thiếu/thừa theo mã. Chuẩn lập lúc 690 hồ sơ, hồ sơ mới E1AA5F35 vào giữa lúc đo.

## Quyết định QA sau lượt này (18:11, `decisions.md` D-10)
- **Chuỗi dài làm đơ trang:** tạm thời bypass. PUB01_086, 110, 134, 158, 182 không còn là FAIL cần xử lý trong lượt này và bị loại khỏi lượt chạy mặc định; số đo ở trên vẫn giữ. Số liệu «15 Failed» ở đầu báo cáo là số lúc chạy, trong đó 5 case này nay ở trạng thái bypass.
- **Lọc Phường Thục Phán lẫn 6 hồ sơ địa bàn trống:** QA đã log bug, ghi ở `defects/BUG-LIST.md` L-38 (chờ QA bổ sung số work item).
- **«Mã hồ sơ» là `href="#"`:** không phải bug, ghi ở `not-a-bug.md`. PUB01_289 và 290 FAIL vì kỳ vọng sai, kỳ vọng cần QA duyệt sửa.
- **Phân trang bỏ sót và lặp hồ sơ:** QA đang xem lại, chưa có kết luận.

## Dọn dẹp
- Không tạo dữ liệu nghiệp vụ nào, không có QA-AUTOTEST cần dọn (chuỗi QA-AUTOTEST chỉ gõ vào ô tìm/ô lọc, không lưu).
- Đã xóa các file thăm dò tạm ở thư mục gốc kho (`_probe*.mjs`, `_ids*.mjs`, `_khoi-phuc.mjs`, `_sosanh.mjs`, ảnh `_probe*.png`).
