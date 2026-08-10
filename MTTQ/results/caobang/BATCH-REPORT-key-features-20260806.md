# Batch report — MTTQ Cao Bằng, chạy thử tính năng key (lần đầu, 2026-08-06)

- Môi trường: https://ubmattran-caobang.ddns.net/ (UAT), tài khoản admin/${MTTQ_ADMIN_PASSWORD}
- Cách chạy: script Playwright (`testcase/cu/scripts-b1-b7/01..07_*.js`) qua
  `mcp__playwright__browser_run_code_unsafe`, KHÔNG dùng file case list có sẵn (chưa có — xem
  `PROMPT-generate-testcase.md`). Đây là 1 lượt chạy thực nghiệm để (a) xác nhận luồng lõi hoạt động
  được đầu-cuối, (b) trả lời thực nghiệm câu hỏi mở #7, (c) dò UI thật cho các script/case sau này.
- Hồ sơ test: **KN-20260806-DDFC00FA** (tracking `TC-20260806-5D891E2D10`, id
  `3a22e894-d994-237b-7b69-2848b9f5114a`), nội dung có tiền tố `QA-AUTOTEST`, tạo qua form nội bộ
  "Thêm hồ sơ thủ công" (không dùng form công khai vì có CAPTCHA ảnh, không tự động hoá được).

## PHÁT HIỆN QUAN TRỌNG NHẤT: quy trình thật trên UAT KHÁC với `WORKFLOW_V4.md`

`WORKFLOW_V4.md`/`ROLE_PERMISSION_MATRIX_V4.md` mô tả 1 state machine cố định B0→B4 (MTTQ→HĐND→UBND→HĐND).
UAT thật đã triển khai đúng yêu cầu "quy trình động" (câu hỏi #12 trong `00_PHAN_TICH_VA_CAU_HOI_LAM_RO.md`
— **ĐÃ XÂY, xác nhận qua `/admin/WorkflowConfig`**): 2 quy trình cấu hình riêng, mỗi quy trình có bước
riêng, xem được trực tiếp trong admin:

- `QT_TINH` — Quy trình cấp tỉnh (đang publish v2, có bản nháp v3)
- `QT_XA` — Quy trình cấp xã/phường (đang publish v1, có bản nháp v2) — **đã chạy thử hết trên quy trình
  này**, 9 bước: B1 Tiếp nhận → B2 Phân loại lĩnh vực·địa bàn·cấp → B3 Phân loại/chuyển UBND → B4 Tiếp
  nhận theo thẩm quyền → B5 Đang xử lý → B6 Nộp kết quả → B7 Phê duyệt → B8 Công khai → B10 Lưu trữ.

Nút bấm thật trên UI (khác hẳn tên gọi "Phân loại B1/B2" trong tài liệu cũ):
`Vào hàng xử lý` → `Phân loại MTTQ → HĐND` (hoặc `Giải quyết ngay`/`Vượt thẩm quyền`) → `HĐND chuyển
UBND` (hoặc `HĐND xã trình lên MTTQ tỉnh`) → `UBND giao / tiếp nhận` → `Bắt đầu`/`Cập nhật tiến độ` →
`Sẵn sàng nộp KQ` → `Nộp kết quả` → `Duyệt & công khai` → `Lưu trữ`.

**Tác động:** mọi case soạn theo `PROMPT-generate-testcase.md` mục "Chuyển bước workflow" (WF-01..08)
PHẢI dùng tên nút/bước thật này, không dùng "Phân loại B1"/"Phân loại B2" như tài liệu V4 cũ nữa. Cần
dò thêm quy trình `QT_TINH` riêng (lượt này chỉ chạy qua `QT_XA`, vì hồ sơ tạo mặc định rơi vào đơn vị
địa bàn cấp xã).

## Câu hỏi #7 — ĐÃ TRẢ LỜI BẰNG THỰC NGHIỆM

> Kết quả xử lý có công khai NGAY khi đơn vị xử lý nộp kết quả, hay PHẢI qua HĐND phê duyệt trước?

**Trả lời: PHẢI qua phê duyệt trước — hệ thống thật đang làm ĐÚNG theo HS-02, KHÔNG theo ghi chú "yêu cầu
thay đổi" ở WF-05 trong `danh-sach-chuc-nang-CHINH-THUC.xlsx`.**

Bằng chứng: ở bước B6 (Nộp kết quả), tick sẵn checkbox "Công khai kết quả" rồi bấm Nộp kết quả — tra cứu
công khai (`/tra-cuu?code=TC-20260806-5D891E2D10`) ngay sau đó vẫn hiện `Trạng thái: Chờ công khai` và
`Kết quả trả lời: "Hồ sơ đang được xử lý. Kết quả công khai sẽ cập nhật tại đây sau khi phê duyệt."` — dù
đã tick "công khai kết quả". Chỉ sau khi bấm `Duyệt & công khai` (vai HĐND) thì trạng thái công khai mới
đổi thành `Đã có kết quả`. Vậy "Công khai kết quả" ở bước nộp chỉ là 1 CỜ Ý ĐỊNH (đánh dấu kết quả này SẼ
công khai một khi được duyệt), không phải nút công khai ngay lập tức. → Đề nghị chốt chính thức với khách
hàng: bỏ ghi chú "yêu cầu thay đổi" ở WF-05 trong `danh-sach-chuc-nang-CHINH-THUC.xlsx` (hành vi thật đã đúng ý HS-02).

## Phát hiện thêm cần khách hàng/dev xác nhận (không chắc là bug hay chủ đích)

**2 lớp hiển thị công khai tách biệt.** Sau khi `Duyệt & công khai` (B8, "Đã công khai kết quả" ở admin):
- Tra cứu trực tiếp bằng mã (`/tra-cuu?code=...`) → ĐÃ lên trạng thái "Đã có kết quả" ngay.
- Nhưng nhãn "Ẩn trang chủ" trên Workspace KHÔNG tự đổi thành "Công khai trang chủ", và hồ sơ KHÔNG xuất
  hiện trong danh sách/tìm kiếm ở trang chủ công khai (`homepage_snippet_has_petition: false`).

→ Có vẻ có 2 tầng công khai độc lập: (1) tra cứu được bằng mã ngay sau duyệt, (2) xuất hiện trong danh
sách/Dashboard trang chủ cần bấm thêm nút "Ẩn trang chủ"/"Công khai trang chủ" riêng. Nếu đây là chủ đích
(để MTTQ/HĐND kiểm soát hồ sơ nào được "nổi bật" trên trang chủ) thì bình thường; nếu KHÔNG phải chủ đích,
đây là 1 gap giữa "đã duyệt" và "thực sự công khai đầy đủ theo WORKFLOW_V4.md mục 7". Đề nghị hỏi lại đơn
vị phát triển UAT để xác nhận ý đồ thiết kế trước khi ghi vào case chính thức là PASS hay FAIL.

## Tính năng đã chạy thử (golden path, tài khoản admin — chưa test được các role khác, xem giới hạn)

| Mã | Tính năng | Kết quả quan sát |
|---|---|---|
| INT-01 | Đăng nhập | PASS — `admin`/`${MTTQ_ADMIN_PASSWORD}` vào được `/admin/Home` |
| INT-05 | Nhập hồ sơ thủ công | PASS — tạo hồ sơ qua `/admin/Petitions/CreateManual` thành công, có modal cảnh báo nghi trùng (INT-06) xuất hiện đúng lúc bấm Lưu |
| WF-01 | Vào hàng xử lý + Phân loại MTTQ → HĐND | PASS — chuyển B1→B2→B3 thành công, tự gán đơn vị HĐND cùng địa bàn |
| WF-02 | HĐND chuyển UBND | PASS — chuyển B3→B4, tự gán đơn vị UBND cùng địa bàn |
| WF-03 | UBND giao/tiếp nhận | PASS — chuyển B4→B5 ("Đang xử lý") |
| WF-04 | Bắt đầu / Cập nhật tiến độ | MỘT PHẦN — "Bắt đầu" chạy được (trạng thái đổi "Chưa làm"→"Đang làm"); "Cập nhật tiến độ" bị lỗi script (2 nút cùng tên trên trang gây strict-mode ambiguity trong Playwright, script tự nuốt lỗi) — CHƯA xác nhận được tính năng này qua thực nghiệm, cần chạy lại có sửa script |
| WF-05 | Nộp kết quả | PASS — nộp được, xem mục câu hỏi #7 ở trên |
| WF-06 | Phê duyệt & công khai | PASS — "Duyệt & công khai" chuyển B7→B8 thành công |
| PUB-06 | Tra cứu theo mã | PASS — phản ánh đúng trạng thái tại mọi thời điểm (Chờ công khai → Đã có kết quả) |
| PUB-01 | Hiển thị trang chủ | XEM MỤC "2 lớp hiển thị" Ở TRÊN — hồ sơ chưa lên trang chủ dù đã duyệt |

## Giới hạn của lượt chạy này

- Chỉ dùng được 1 tài khoản (`admin`) cho toàn bộ chuỗi — **không kiểm chứng được phân quyền thật** (vd
  tài khoản MTTQ có bị chặn bấm "HĐND chuyển UBND" không) vì admin có vẻ bỏ qua mọi kiểm tra quyền. Case
  permission-negative vẫn cần role thật để chạy, xem `qa/account.md`.
  Cũng vì vậy KHÔNG thử được nhánh `QT_TINH` (quy trình cấp tỉnh, có bước giao sở/ngành riêng) — lượt này
  hồ sơ tạo mặc định rơi vào đơn vị cấp xã nên chỉ đi qua `QT_XA`.
- CAPTCHA trên form công khai `/gui-phan-anh` chặn test tự động PUB-02/03/04/05 qua form thật — chỉ xác
  nhận được form RENDER đúng field (đã dò xong, xem script comment), chưa submit thật qua đường công khai.
- Chưa dọn hồ sơ test `KN-20260806-DDFC00FA` khỏi hệ thống (không thấy nút xóa hồ sơ ở trạng thái đã công
  khai trong lượt dò này) — vẫn còn trên UAT, nhận diện được bằng tiền tố `QA-AUTOTEST` trong nội dung.

## Việc tiếp theo đề xuất

1. Xác nhận với khách hàng 2 phát hiện ở trên (câu hỏi #7 đã có câu trả lời thực nghiệm; cơ chế "2 lớp
   công khai" là chủ đích hay gap).
2. Sửa lỗi strict-mode trong `05_advance_b4_ubnd_receive_and_b5_progress.js` (dùng `.first()`/selector cụ
   thể hơn) rồi chạy lại để xác nhận thật WF-04.
3. Dò thêm quy trình `QT_TINH` (cần tạo hồ sơ ở đơn vị địa bàn cấp tỉnh, có thể có bước giao sở/ngành khác
   với QT_XA).
4. Cập nhật lại `PROMPT-generate-testcase.md`: thay cụm "Phân loại B1/B2" bằng tên bước/nút thật đã dò
   được ở đây, trước khi dùng prompt đó soạn case chính thức cho toàn bộ 30 chức năng.
