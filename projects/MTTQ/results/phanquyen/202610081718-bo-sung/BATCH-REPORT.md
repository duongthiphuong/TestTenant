# Báo cáo lượt chạy — INT-02 bổ sung `INT02_311–390` (nhập kết quả giải quyết, file đính kèm, văn bản hồ sơ)

## Dấu vân tay môi trường (`E-02`)

| Mục | Giá trị |
|---|---|
| URL đã bắn vào | `https://ubmattran-caobang.ddns.net` (UAT) — script dừng nếu BASE khác host này |
| Commit kho test | `d364532` (cộng thay đổi chưa commit: `testcases/int-02/chay-bo-sung-20261008.mjs`) |
| Thời điểm | Lượt chính `202610081718-bo-sung`: 2026-10-08 10:18:12Z → 11:00:13Z (17:18–18:00 giờ VN). Lượt bù `202610081810-bo-sung`: 11:10:50Z → 11:18:41Z (18:10–18:18 giờ VN) |
| Tài khoản (alias) | `QA-AT-admin-super`, `QA-AUTOTEST-ban-tinh`, `QA-AT-mttq-tinh`, `QA-AT-mttq-xa-a`, `QA-AT-hdnd-tinh`, `QA-AT-hdnd-xa-a`, `QA-AT-ubnd-tinh`, `QA-AT-ubnd-xa-a`, `QA-AT-songanh`, `QA-AT-so-congthuong`, `QA-AT-viewer-tinh`, `QA-AT-viewer-dv`; admin_A đọc lại và xóa mềm hồ sơ QA |
| Trình duyệt | Chromium 151.0.7922.34 headless (Playwright) |
| Script | `testcases/int-02/chay-bo-sung-20261008.mjs` |
| Kỳ vọng | Sheet «phân quyền», dòng `INT02_311–390` (bộ bổ sung 08/10) |

## Cách đo

- Hồ sơ mỗi case tạo mới bằng API (R-38), chuyển qua từng đơn vị bằng đúng phiên của đơn vị đang giữ. **Thao tác cần đo đi qua UI thật** (Playwright): bấm «Tiếp nhận», «Nhập kết quả», «Thêm file đính kèm», «Tải lên», «Lưu nháp», nút Xóa file, tick «Đây là văn bản hồ sơ».
- Người xem lại (mặc định ADMIN_SUPER) mở khối «Kết quả giải quyết», bấm «Xem thêm» nếu khối thu gọn, rồi tải từng file và so tên và dung lượng với file gốc.
- Case trái quyền phát lại đúng hai request UI gửi: (a) «Tải lên» `POST /api/app/petition-assignment/petition-result-files/{id}`; (b) «Lưu nháp» `POST …/Detail/{id}?handler=UpsertPetitionResult`, mang token antiforgery của chính phiên đó. Admin đọc lại nội dung và file trước và sau khi phát lại.
- Bằng chứng mỗi case bắt đầu bằng `[phiên <userName>]`. Ảnh cuối mỗi case: `evidence/<id>-cuoi.png`.

**Self-test (`E-01a`), đạt 6/6 ở cả hai lượt:**
- 12/12 phiên đúng tài khoản.
- Sở mở được form «Nhập kết quả».
- Bộ đọc danh sách file trong hộp thoại thấy đúng tên file.
- Đối chứng âm khối kết quả: hồ sơ chưa có kết quả đọc ra 0 file.
- Đối chứng dương: tải lên, lưu, rồi tải về đúng tên và dung lượng.
- Bộ đọc file kết quả phía admin (HTML trang chi tiết; DTO `GET /api/app/petition/{id}` **không** trả file kết quả): dương ra 1 file, âm ra 0.

**Vệ sinh dữ liệu (`E-01b`):** không có hai case liên tiếp trùng bằng chứng, không có bằng chứng rỗng, không có giá trị đọc được là chuỗi «Đang tải…». Không lần nào phải thử lại vì lỗi mạng.

## Các lượt trong ngày (`E-04`)

| Thư mục | Trạng thái | Lý do |
|---|---|---|
| `…1535`, `…1536` | Không chạy batch | Self-test hỏng: bộ đọc file kết quả qua API ra rỗng (DTO không có file) → đổi sang đọc HTML admin |
| `…1537`, `…1539`, `…1545`, `…1547`, `…1559`, `…1658`, `…1705`, `…1709`, `…1716`, `…1803`, `…1808` | Chạy thử, **không dùng số** | Dò và sửa dụng cụ: token antiforgery khi phát lại (319–325), khối kết quả thu gọn «Xem thêm (N)» (375), popup SweetAlert che nút «Tải lên» (346), cách đo viền focus (385), ô ngày văn bản (363–373) |
| `…1549` | Ngắt mạch, **không dùng số** | 4/13 case Blocked vì dụng cụ: phát lại «Lưu nháp» bị 400 antiforgery (token rỗng khi lấy từ trang bị chặn); bộ phân loại coi mọi trang có ô `__RequestVerificationToken` là antiforgery |
| `…1605` | **INVALIDATED — cấm trích số** | Bộ kiểm vệ sinh bắt nhầm nhãn do runner tự viết («chữ «đang tải»=…») ở 350. Ngoài ra lượt này còn các lỗi dụng cụ ở 346, 385 và 344 (đã sửa ở lượt sau) |
| `…1718` | **Sạch — dùng số, trừ 363–373** | 363–373: ô «Ngày văn bản» là bootstrap-datepicker, `fill()` không kích hoạt widget, giá trị bị xóa khi blur → **cả 11 case đo khi ngày rỗng, loại kết quả** |
| `…1810` | **Sạch — dùng số cho 363–373** | Chạy bù 11 case văn bản: gõ phím theo định dạng của widget (`dd/mm/yyyy`), server lưu đúng `documentDate` |

So với lượt `1605` (INVALIDATED nhưng dụng cụ chấm giống): 344, 384, 385 cùng ra Failed; 326 cùng Failed; 346 đổi từ Blocked (dụng cụ) sang Passed ghi nhận sau khi đọc được popup. Kết quả ổn định qua các lượt: 384 Failed ở 3 lượt, 385 không có viền focus ở 4 lượt, 344 bị đổi tên file ở 3 lượt.

## Kết quả

**Passed 62 · Failed 4 · Blocked 14** (80 case). Đã ghi lên sheet «phân quyền» (lượt `1718` cho 69 case, lượt `1810` cho 363–373). Sheet sau khi ghi: Pass 348 · Fail 27 · Blocked 15 · Not Run 0 / 390. Sau `D-30` trạng thái chốt của lượt là **Passed 62 · Failed 4 · Blocked 9 · Skipped 5**; đã ghi Skipped lên sheet bằng `testcases/int-02/doi-skipped-d25.mjs` (thêm «Skipped» vào dropdown cột 11, đọc lại 5/5 khớp). Sheet sau: Pass 348 · Fail 27 · Blocked 10 · Skipped 5 · Not Run 0 / 390.

Trong 62 Passed có các case «[ghi nhận …]»: đạt sàn (không 5xx, không trang lỗi kỹ thuật) và có bằng chứng, nhưng câu hỏi gốc còn mở (Q-MTTQ-169/170/171/174/175/177/178) nên **không chấm** đúng hay sai nghiệp vụ.

### Failed — phân loại sơ bộ (`E-05`; chưa phải bug, chưa log ADO — chờ QA, `H-02`)

| # | Case | Kỳ vọng | Đo được | Nhãn đề xuất |
|---|---|---|---|---|
| 1 | INT02_326 | Ban hủy tiếp nhận ở B1, sau đó có đường «tiếp nhận lại» (BA Q-160) | Hủy (`handler=Cancel`) ra `CANCELLED`. Ban tỉnh, MTTQ tỉnh và ADMIN_SUPER mở hồ sơ đều không có nút ghi nào (`actions=[]`, nút chỉ có «Danh sách», «Lịch sử xử lý chi tiết»). Ban tỉnh và MTTQ tỉnh không tìm thấy hồ sơ trong danh sách | **Requirement Unclear** — chờ `Q-MTTQ-164`; nếu BA giữ Q-160 thì **Application Bug (nghi)**. Kéo theo 327–332 Blocked |
| 2 | INT02_344 | Tên `QA-AUTOTEST '&%#().pdf` hiển thị và tải về giữ đúng tên | Phản hồi «Tải lên», khối kết quả và file tải về đều là `QA-AUTOTEST _().pdf`: mất `'`, `&`, `%`, `#`. Dung lượng đúng (20 480 byte) | **Application Bug (nghi)**; nếu lọc ký tự là chủ ý bảo mật thì **Requirement Unclear** |
| 3 | INT02_384 | Double-click «Xóa» cạnh -a.pdf: chỉ -a.pdf mất | Sau double-click, hộp xác nhận không còn hiện; không file nào bị xóa (form còn 3, 0 request, 0 id chờ xóa); lưu xong admin vẫn thấy 3 file. Bấm đơn + «Đồng ý» xóa đúng file (349, 377–380) | **Application Bug (nghi, UX)** — dữ liệu không mất, nhưng thao tác double-click không có tác dụng |
| 4 | INT02_385 | Tab tới nút «Xóa» thấy viền focus; Enter xóa đúng file | Tab 6 lần tới nút; nút đang focus có `outline: none 0px`, `box-shadow: none`, không đổi style nào so với nút không focus (ảnh `evidence/INT02_385-focus.png`). Enter + Enter xóa đúng -a.pdf | **Application Bug (nghi, a11y)** — thiếu chỉ báo focus |

Đã loại trừ cho cả 4 case: môi trường (không 5xx, self-test đạt), dụng cụ (đối chứng dương và âm đạt; nút Xóa chọn theo `data-attachment-id`; viền focus so với bản sao không focus), dữ liệu (hồ sơ mới mỗi case). `retries = 0`, chưa chạy lại 3 lần liên tiếp nên không xét `Flaky`.

### Blocked (14)

| Case | Nguyên nhân |
|---|---|
| 322, 324 | UBND tỉnh (đã chuyển đi) và Viewer tỉnh: (a) «Tải lên» HTTP 403 «Chỉ đơn vị xử lý chính được chuyển bước.»; (b) «Lưu nháp» HTTP 200, server render lại trang, không có câu báo. Admin đọc lại thấy **không ghi được**. Theo TC chỉ chấm Deny khi có 403, «Từ chối truy cập» hoặc thông báo không có quyền → (b) chưa đủ căn cứ. **Báo QA** |
| 325 | IDOR, Sở NN đổi id sang hồ sơ ở Sở Công Thương: (a) 403 «Không tìm thấy hồ sơ.»; (b) HTTP 404. Không ghi được, cả H1 lẫn H2 giữ nguyên. Theo TC, 404 không đủ để chấm Deny. **Báo QA** |
| 327–332 | Tiền điều kiện: 326 Failed (không có đường tiếp nhận lại) |
| 356–359, 374 | Lane security: chưa được gọi tên lane trong lượt, và UAT có dữ liệu công dân thật. **Sau lượt: QA chốt Skipped (`D-30`, 08/10 18:37)** — không chạy, không có số đo |

### Ghi nhận đáng báo QA (không chấm)

- **369 — ngày không tồn tại bị đổi âm thầm:** gõ `31/02/2026` vào ô «Ngày văn bản» thì widget tự đổi thành `03/03/2026`, không báo lỗi; server lưu `2026-03-03`. Phát lại thẳng `2026-02-31` thì server trả 400 «The value '2026-02-31' is not valid for DocumentDate.» (Q-MTTQ-177).
- **366:** ô số văn bản `maxlength=128` (quan sát DOM); phát lại 129 ký tự thì server trả 400 «Trường DocumentNumber phải là một chuỗi với độ dài tối đa là 1…». Bằng chứng bị cắt ở đây, nên con số giới hạn phía server chưa đọc được trọn.
- **371:** đã nhập số rồi bỏ tick thì request không mang số (`documentNumber` rỗng) và file lưu thành file thường. Không cần mở câu hỏi mới.
- **346:** chọn file 0 KB thì hiện ngay popup «Không thể tải lên tệp 0 KB. Vui lòng chọn tệp có dữ liệu.», không gửi request (Q-MTTQ-170).
- **347:** file 200 MB bị chặn ở client với câu «vượt quá 50 MB», không gửi request.
- **352:** mất mạng 8 giây giữa lúc tải 20 MB: request vẫn trả 200, file tải về đủ 20 971 555 byte, không có trạng thái nửa vời.
- **320:** hồ sơ đã xóa mềm: phát lại (a) 403 «Không tìm thấy hồ sơ.», (b) 404, không ghi được.
- **348:** «Lưu nháp» không có file vẫn lưu được nội dung (Q-MTTQ-171).

### Giới hạn của phép đo

- Playwright không đọc được body multipart có file → «trường gửi» của «Tải lên» trống. Số văn bản và ngày đọc từ phản hồi JSON.
- Hộp chọn file của hệ điều hành và nút Cancel được mô phỏng bằng sự kiện `filechooser` (336, 339, 340).
- 384: double-click do Playwright phát hai click liền nhau; chưa thử với khoảng cách giữa hai click như người thật.
- 322, 324, 325: không ghi được là đã chứng minh, nhưng TC chưa nhận dạng phản hồi «render lại trang» và 404 làm Deny.

## Dọn dữ liệu (`D-01`, `D-02`)

- **Hồ sơ:** 17 lượt `*-bo-sung` trong ngày tạo 215 hồ sơ `QA-AUTOTEST`; cả 215 đã xóa mềm, đọc lại `isDeleted=true` và không còn trong danh sách thường. Lượt chính 72/72, lượt bù 12/12. Không có CLEANUP_FAILED. Chi tiết ở `quet-don.json` và `ket-qua.json` → `don`.
- **Còn 1 hồ sơ `QA-AUTOTEST` chưa xóa nhưng không thuộc batch này:** `KN-20261004-39DA0649`, tạo 04/10, trạng thái NEW, ở Ban dân chủ tỉnh. Chưa tự xóa vì nằm ngoài phạm vi; **cần QA quyết**.
- **File kết quả:** xóa mềm hồ sơ có xóa file kết quả hay không thì chưa xác minh được (Q-MTTQ-176). Mọi `documentId` đã tải lên được ghi ở ghi chú từng case («file chưa xác minh đã dọn»).
- **File thăm dò** (200 MB, 20 MB, 0 KB, `.pdf.exe`…) sinh trong `%TEMP%` và xóa khi lượt chạy kết thúc; không đưa vào repo.

## Bài học (`learnings`) — đã ghi `run-tc` RT-27

- Ô ngày bootstrap-datepicker: `fill()` không qua widget và bị xóa khi blur. Phải gõ phím theo định dạng của widget (`$(el).data('datepicker').o.format`), rồi đọc lại `inputValue` trước khi «Tải lên».
- SweetAlert hiện ngay khi chọn file có thể che nút. Đọc popup như một quan sát trước khi bấm, không để thành timeout.
- Khối kết quả thu gọn sau 2 file («Xem thêm (N)»). Bộ đọc phải bấm mở rộng trước khi kết luận thiếu file.
- Phát lại POST Razor Page: gửi header `RequestVerificationToken` lấy từ cookie `XSRF-TOKEN`. Chỉ phân loại antiforgery khi HTTP 400 hoặc khi bị chuyển tới `httpStatusCode=400`.
- Bộ kiểm «chuỗi mẫu» chỉ xét giá trị đọc từ màn hình, không xét nhãn do runner tự viết.
- Đo viền focus bằng cách so với bản sao không focus; outline có độ dày nhưng `outline-style: none` thì không tính là có viền. Chụp riêng phần tử (ảnh full-page không chụp được vùng cuộn bên trong).

## TC đề xuất (chưa sinh — cần QA duyệt)

- Nút «Sửa» (trình soạn thảo, `editorUrl`) cạnh file trong khối «Kết quả giải quyết»: ai thấy nút, mở ra gì, có ghi đè file không.
- «Xem thêm (N)» / «Thu gọn» của khối kết quả khi có hơn 2 file: số N đúng và mở hết file.
- Ô «Ngày văn bản»: gõ ngày không tồn tại (31/02, 29/02 năm không nhuận) → nên báo lỗi hay tự đổi? Gắn vào Q-MTTQ-177.
- Tên file có ký tự đặc biệt (`'`, `&`, `%`, `#`): quy tắc đổi tên của server — gắn vào kết luận của 344.

## Việc còn treo — cần QA quyết

- Xác nhận phân loại 4 case Failed trước khi log bug (`H-02`).
- 322, 324, 325: chấp nhận «không ghi được + render lại / 404» là Deny, hay giữ Blocked? Nếu chấp nhận thì cần sửa TC (Cổng 2).
- Hồ sơ `KN-20261004-39DA0649` còn sót từ 04/10: có xóa không.
- Câu hỏi mở liên quan: Q-MTTQ-164 (326–332), Q-MTTQ-169/170/171/174/175/176/177/178.
