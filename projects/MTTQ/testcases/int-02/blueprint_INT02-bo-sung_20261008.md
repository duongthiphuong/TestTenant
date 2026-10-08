# Blueprint — INT-02 bổ sung: file câu trả lời · hủy rồi tiếp nhận lại · ô upload kết quả (2026-10-08)

> **Trạng thái: CHỜ QA DUYỆT LẦN 2 (cổng 2).** Chưa sinh test case nào.
> Mode: manual · Sheet đích: «phân quyền» trong `testcases/testcase_MTTQ.xlsx` + Google Sheet · ID nối tiếp `INT02_311…`
> Nguồn: `decisions.md` D-28 (Q-MTTQ-148, Q-MTTQ-160, Q-MTTQ-162), D-29 · `docs/phanquyen/nghiep-vu.md` R-02c, R-02d, R-02e, R-06, R-09, R-10, R-17, R-19 · `pending/` Q-MTTQ-164, Q-MTTQ-168…172 · checklist `checklist_case_theo_loai_control.md` §10.1, §10.2
> Đề xuất gốc: D-28 «Đề xuất chờ QA duyệt» (case «Ban tạo hồ sơ thủ công» đã thành `INT02_310`, không lặp ở đây)

## 0. Lịch sử duyệt

| Lượt | QA chốt |
|---|---|
| 1 · 08/10 ~09:40 | G1 đồng ý («đơn vị trả lời» = đơn vị nhập kết quả theo R-02e) · G2: bước gửi lại request trái quyền chạy luôn trong batch phân quyền như `INT02_266` · phạm vi `ok` |
| 2 · 08/10 ~09:44 | Thêm nhánh HĐND «Trả kết quả» rồi đính file (cũ: B2) · thêm nhóm checklist ô upload (cũ: B1), chấp nhận nhiều `⚠0` |
| 3 · 08/10 ~09:55 | `ok` bản 44 TC, đồng ý gộp B3–B7, giữ 200 MB · tài khoản QA: QA tự cập nhật `MTTQ_QA_PASS` trong `.env` · đã sinh `tc-data/bo-sung-20261008.mjs` |
| 4 · 08/10 sau Jordan review | Sửa theo review: tất cả `#1–#29`, `#32` · `#30` giữ mỗi case một hồ sơ · `#31` duyệt thêm 5 case chuyển không hợp lệ (UC-01: 319–321, UC-02: 331–332), mở Q-MTTQ-174 · `#33` giữ vế nosniff (chỉ ghi nhận) · mở Q-MTTQ-173 (quét mã độc). Bộ chưa xuất sheet nên đánh số lại: cũ 319–327 → 322–330, cũ 328–354 → 333–359 (cả trong blueprint) |
| 5 · 08/10 xuất | QA chốt xuất. Excel `testcase_MTTQ.xlsx` tab «phân quyền» dòng 320–384 (`xuat-bo-sung-20261008.mjs`) · Google Sheet tab «phân quyền» dòng 329–393 bằng `taoSheetChucNang` (QA gọi tên: «bổ sung vào sheet phân quyền») qua `day-case-bo-sung-20261008.mjs` · charter, câu hỏi, learnings đã ghi |
| 6 · 08/10 sau dò UI upload 13:33 | QA chọn «tất cả» #1–#20: mọi bước đính file đổi sang hộp thoại «Thêm file đính kèm» → «Tải lên» → «Lưu nháp» (không bấm «Lưu kết quả»); case gửi lại request dùng hai cURL (a) «Tải lên» `petition-result-files`, (b) «Lưu nháp» `UpsertPetitionResult`; 358 sửa `filename=` ở request «Tải lên»; đổi tên nhóm UC-03 thành «Hộp thoại «Thêm file đính kèm» của form kết quả»; thêm `INT02_360` (nhóm mới «Đã tải lên nhưng không lưu kết quả», Q-MTTQ-175); `SAU` ghi documentId (Q-MTTQ-176). #17 (văn bản hồ sơ có số/ngày) và #18 (§10.2 nhiều file) → §8, **chờ duyệt phạm vi trước khi sinh** |

**Dò lại 08/10 13:08 — ĐÃ DÒ ĐƯỢC** (`results/phanquyen/202610081308-do-form-ket-qua/ket-qua.json`, hồ sơ `KN-20261008-DFF36945` ở B5 Sở NN, đã xóa mềm, đọc lại isDeleted=true). Form `?handler=UpsertPetitionResult` **không có `input type=file`**: chỉ có `PetitionResultContent` (bắt buộc), `PetitionInternalNote`, ẩn `PetitionResultIsPublic`, `MarkPetitionDone`. File đính qua khối riêng «Văn bản / File đính kèm» → nút «Thêm file đính kèm» (bảng cột «Văn bản», «File đính kèm»; mặc định «Chưa có file đính kèm»). Hai nút lưu: «Lưu nháp», «Lưu kết quả». DOM có `data-max-files="10"`, `data-max-bytes="52428800"` (50 MB) — **quan sát, chưa phải spec**, không dùng làm ngưỡng chấm (K-01). Ảnh hưởng tới bộ case: chờ QA duyệt danh sách sửa (K-06).

**Dò UI upload 08/10 13:33 — ĐÃ UPLOAD ĐƯỢC** (`results/phanquyen/202610081333-do-ui-file-ket-qua/ket-qua.json` + `evidence/`, vai QA-AT-songanh, hồ sơ `KN-20261008-12D7B584` ở B5, đã xóa mềm, đọc lại isDeleted=true; lượt 13:31 dừng giữa chừng vì script không bấm được «Tải lên», hồ sơ `KN-20261008-DF7A5C9F` cũng đã xóa mềm).
- Luồng thật gồm hai request tách nhau: «Thêm file đính kèm» mở modal `#modalAddPetitionResultFiles` → chọn file → **«Tải lên»** → `POST /api/app/petition-assignment/petition-result-files/{petitionId}` (multipart, trường `files`) trả 200, file lưu ngay với `fileType: RESULT`, `isPublic: false`, có `documentId`. Sau đó «Lưu nháp» → `POST ?handler=UpsertPetitionResult` (urlencoded, **không mang file**) → 302.
- Modal: vùng «Kéo thả tệp vào đây hoặc bấm để chọn», `input[name=files]` `multiple`, `accept` = danh sách đuôi (.doc…/.pdf/.xls…/ảnh/video/âm thanh/.zip); chữ hướng dẫn «Tối đa 10 tệp, mỗi tệp không quá 50 MB. Định dạng theo cấu hình hệ thống.»; checkbox `AsDocument` «Đây là văn bản hồ sơ (có số/ngày)» → hiện `DocumentNumber` «Số văn bản *» (maxlength 128) và `DocumentDate` «Ngày văn bản»; nút «Gỡ tệp» (sau khi chọn), «Hủy», «Tải lên».
- Sau «Tải lên», form hiện file dưới «File đính kèm» kèm nút «Preview», «Xóa». Sau «Lưu nháp» + tải lại, nút đổi thành «Sửa kết quả giải quyết», «Xem»; khối «Kết quả giải quyết» hiện nội dung + tên file. DTO `GET /api/app/petition/{id}` không có danh sách file kết quả → đọc lại file qua UI.
- Chưa biết: file đã «Tải lên» mà đóng form không lưu thì còn không; xóa mềm hồ sơ có xóa file kết quả không. Chữ hướng dẫn 10 tệp / 50 MB vẫn là **quan sát**, không phải spec (K-01).

**Dò form trước khi viết UC-03 — lượt 09:45 CHƯA DÒ ĐƯỢC.** `do-form-ket-qua-20261008.mjs` (08/10 09:45): mọi tài khoản `QA-AT-*` đăng nhập lỗi bằng mật khẩu trong `.env` (admin vẫn vào được); đếm sai của `QA-AT-mttq-tinh`, `QA-AT-songanh` đã lên 2–3 nên đã dừng thử. Không tạo hồ sơ nào. Vì vậy ô file của form kết quả **chưa biết**: một hay nhiều file (`multiple`), `accept`, ghi chú định dạng/dung lượng, bắt buộc hay không. Các chỗ đó để `⚠0`/`[PENDING]` dưới đây; dò được thì cập nhật blueprint trước khi gen.

## 1. Phân tích requirement

| Mục | UC-01 File câu trả lời | UC-02 Hủy rồi tiếp nhận lại | UC-03 Ô chọn file của form kết quả |
|---|---|---|---|
| Rule | R-02d vế sau (Q-148): đơn vị trả lời + ADMIN_SUPER | R-19 (Q-160): hủy chỉ ở B1; sau hủy «Hủy tiếp nhận»; vẫn cho tiếp nhận lại | Không có rule riêng — checklist §10.1/§10.2 |
| Chủ thể | Đơn vị nhập kết quả theo R-02e (QA chốt G1): giải quyết ngay (MTTQ/HĐND tỉnh «Trả kết quả», MTTQ/HĐND xã «Xử lý ngay») · UBND xã B4 · Sở được giao B5 | Ai / nút / bước đích: UNSPECIFIED → Q-MTTQ-164 | Đơn vị trả lời (dùng Sở NN B5 làm vai chạy) |
| Lối vào UI | «Nhập kết quả» / «Sửa kết quả giải quyết» → form `?handler=UpsertPetitionResult` có ô file | «Hủy tiếp nhận» ở B1; nút tiếp nhận lại chưa thấy trên UAT 02/10 | Ô file trong form trên |
| Đã phủ | `INT02_264`, `268` (phối hợp, phần riêng) · `INT02_146…210` (ai nhập kết quả) · `INT02_138…235` (file vào hồ sơ) | `INT02_148…266` (ai bấm hủy) · INT-07 | Không |
| Ngưỡng số | — | — | Định dạng, dung lượng, số file: tài liệu không ghi → Q-169, Q-170, Q-171 |

## 2. Cây blueprint

```
FEATURE: INT-02 bổ sung   prefix INT02   dự kiến 49 TC + 1 charter
│
├─ UC-01  Đính kèm file câu trả lời vào kết quả giải quyết ............. 15 TC
│  ├─ [AUTHZ] Happy path — đơn vị trả lời đính file .................... 7
│  │   ├─ Sở NN được giao (B5, luồng tỉnh) nhập kết quả kèm file          INT02_311  P0
│  │   ├─ UBND xã (B4, luồng xã) nhập kết quả kèm file                    INT02_312  P0
│  │   ├─ MTTQ tỉnh «Trả kết quả» (B2→B7M) rồi nhập kết quả kèm file      INT02_313  P1
│  │   ├─ MTTQ xã «Xử lý ngay» (B2→B2P) rồi nhập kết quả kèm file         INT02_314  P1
│  │   ├─ HĐND tỉnh «Trả kết quả» (B3) rồi nhập kết quả kèm file   (MỚI)  INT02_315  P1
│  │   ├─ HĐND xã nút giải quyết ngay ở B3 rồi nhập kết quả kèm file (MỚI)
│  │   │  (tên nút + bước con ghi nhận lúc chạy; không có nút → Blocked) INT02_316  P1
│  │   └─ ADMIN_SUPER đính file vào kết quả hồ sơ đang ở Sở B5 (R-06)     INT02_317  P1
│  ├─ [ST] Vòng đời kết quả ............................................ 1
│  │   └─ Sở NN «Sửa kết quả giải quyết», đính file thứ hai:
│  │      file mới có; file cũ giữ hay bị thay → [PENDING Q-MTTQ-172]    INT02_318  P2
│  ├─ [ST] ✗ Chuyển không hợp lệ (MỚI, lượt 4) ......................... 3
│  │   ├─ Sở gửi lại request nhập kết quả vào hồ sơ «Hủy tiếp nhận» → Deny INT02_319  P1
│  │   ├─ Sở gửi lại request nhập kết quả vào hồ sơ đã xóa mềm (ghi nhận) INT02_320  P2
│  │   └─ Sở sửa kết quả sau khi chuyển khỏi B5 [PENDING Q-MTTQ-174]      INT02_321  P2
│  ├─ [AUTHZ] Deny — không phải đơn vị trả lời ......................... 4
│  │   ├─ UBND tỉnh đã chuyển hồ sơ sang Sở (đã chuyển đi)                INT02_322  P0
│  │   ├─ Sở Công Thương (phối hợp) gửi file vào kết quả CHÍNH            INT02_323  P0
│  │   ├─ VIEWER_TINH gửi file vào kết quả                                INT02_324  P1
│  │   └─ IDOR: Sở NN gửi file vào kết quả hồ sơ đang ở Sở Công Thương     INT02_325  P0
│  └─ [AUTHZ] ⚠0 ADMIN_HDND / ADMIN_UBND đính file câu trả lời ......... 0   → Q-MTTQ-168
│
├─ UC-02  Hủy tiếp nhận rồi tiếp nhận lại (luồng tỉnh, B1 Ban tỉnh) .... 7 TC + ET-01
│  ├─ [ST] Happy path ................................................. 2
│  │   ├─ Tạo → Ban tỉnh Tiếp nhận → Hủy (lý do) → «Hủy tiếp nhận» (cứng)
│  │   │  → ≥1 vai trong {Ban tỉnh, MTTQ tỉnh, ADMIN_SUPER} có đường tiếp
│  │   │  nhận lại (cứng, Q-160); vai/nút/bước đích [PENDING Q-164]       INT02_326  P0
│  │   └─ Sau tiếp nhận lại: rời «Hủy tiếp nhận», chuyển bước tiếp được;
│  │      lịch sử giữ dòng hủy + dòng tiếp nhận lại (326 hỏng → Blocked)   INT02_327  P1
│  ├─ [AUTHZ] Deny ...................................................... 2
│  │   ├─ VIEWER_TINH gửi lại request tiếp nhận lại (mẫu từ 326)          INT02_328  P0
│  │   └─ HDND_TINH (hồ sơ chưa từng tới, R-09) gửi lại request           INT02_329  P0
│  ├─ [ST] ✗ Chuyển không hợp lệ ......................................... 3
│  │   ├─ Lặp lại: tiếp nhận lại 2 lần / double-click                     INT02_330  P2
│  │   ├─ Tiếp nhận lại hồ sơ «Hủy tiếp nhận» đã xóa mềm (MỚI, ghi nhận)  INT02_331  P2
│  │   └─ Hai phiên cùng tiếp nhận lại → một lần thành công (MỚI)         INT02_332  P2
│  └─ [ET] Charter ET-01 · hồ sơ đã hủy ở đâu, ai thấy nút gì · 30 phút
│
├─ UC-03  Ô chọn file của form kết quả (checklist §10.1) — MỚI ......... 27 TC
│  │   Vai chạy: Sở NN đang giữ B5. Mỗi case hồ sơ QA-AUTOTEST mới (R-38).
│  ├─ [CL] Giao diện mặc định .......................................... 3
│  │   ├─ Nhãn, nút chọn file, chữ khi chưa chọn                          INT02_333  P3
│  │   ├─ Ghi chú định dạng/dung lượng trên form: chép nguyên văn; đối
│  │   │  chiếu với hành vi ở 342/346/347 [PENDING Q-169, Q-170]          INT02_334  P3
│  │   └─ «Sửa kết quả giải quyết» hiện file đang có                      INT02_335  P2
│  ├─ [CL] Chọn file ................................................... 5
│  │   ├─ Bấm nút chọn → mở hộp chọn file                                 INT02_336  P3
│  │   ├─ Chọn 1 file QA-AUTOTEST-<TC>.pdf → hiện tên file                INT02_337  P2
│  │   ├─ Chọn lại file khác → tên cập nhật                               INT02_338  P3
│  │   ├─ Đóng hộp chọn không chọn → ô giữ trạng thái cũ                  INT02_339  P3
│  │   └─ Chọn → chọn lại → Cancel → giữ file đã chọn                     INT02_340  P3
│  ├─ [EP] Định dạng ................................................... 2  (+ ⚠0 4 nhánh)
│  │   ├─ File không đuôi (QA-AUTOTEST-khong-duoi) → báo lỗi, không lưu   INT02_341  P2
│  │   ├─ Hai đuôi QA-AUTOTEST.pdf.exe → chặn, không lưu                  INT02_342  P1
│  │   └─ ⚠0 từng định dạng được phép · định dạng cấm (.exe .js .html …)
│  │      · đuôi hoa .PDF · đổi đuôi giả (.exe → .pdf)        → Q-MTTQ-169
│  ├─ [EP] Tên file .................................................... 3
│  │   ├─ «Kết quả trả lời QA-AUTOTEST.pdf» (có dấu, dấu cách)            INT02_343  P2
│  │   ├─ «QA-AUTOTEST '&%#().pdf» (ký tự đặc biệt)                       INT02_344  P2
│  │   └─ Tên 200 ký tự + .pdf → không vỡ giao diện, không lỗi mã hóa     INT02_345  P3
│  ├─ [BVA] Dung lượng ................................................. 2  (+ ⚠0 2 nhánh)
│  │   ├─ File 0 KB → ghi nhận nhận/chặn [PENDING Q-170] + sàn            INT02_346  P2
│  │   ├─ File rất lớn (200 MB, sinh lúc chạy) → báo lỗi, không treo;
│  │   │  nếu HTTP 413 thì thông báo thân thiện, không trang lỗi kỹ thuật
│  │   │  · tiên quyết: QA đồng ý tải nặng trong lượt chạy                INT02_347  P2
│  │   └─ ⚠0 đúng MAX · MAX + 1 byte                         → Q-MTTQ-170
│  ├─ [CL] Gửi / Lưu ................................................... 2
│  │   ├─ Không chọn file rồi Lưu → ghi nhận lưu/chặn [PENDING Q-171]     INT02_348  P2
│  │   └─ Xóa file đã đính kèm ở «Sửa kết quả» (nếu có nút X) → file mất;
│  │      không có nút → ghi nhận, không chấm                              INT02_349  P2
│  ├─ [CL] Trải nghiệm .................................................. 4
│  │   ├─ File 20 MB: có thanh tiến trình / trạng thái đang tải (ghi nhận) INT02_350  P3
│  │   ├─ Bấm Lưu khi chưa tải xong → ghi nhận chờ/chặn; sàn: không tạo
│  │   │  hai kết quả, không 5xx                                           INT02_351  P2
│  │   ├─ DevTools Offline giữa lúc tải → [ASSUMPTION] báo lỗi, không lưu
│  │   │  kết quả hỏng (giả lập mạng, chỉ ghi nhận — R-21)                 INT02_352  P3
│  │   └─ F5 sau khi chọn file, chưa lưu → ô file trống, không có kết quả INT02_353  P3
│  ├─ [AUTHZ] Truy cập và tải file kết quả ............................. 2
│  │   ├─ Đường dẫn tải file kết quả: chưa đăng nhập · VIEWER_DV không
│  │   │  liên quan → bị chặn; đối chứng Sở NN tải được                    INT02_354  P0
│  │   └─ Tải về: tên file đúng, Content-Type khớp loại file, có
│  │      Content-Disposition attachment, trình duyệt không tự chạy        INT02_355  P1
│  ├─ [EG] Bảo mật upload — lane security, KHÔNG chạy trên UAT ......... 4
│  │   ├─ File thử EICAR                                                  INT02_356  P1
│  │   ├─ Nén lồng / zip bomb nhỏ                                         INT02_357  P1
│  │   ├─ Tên file «../QA-AUTOTEST.pdf», «<script>.pdf», «a.php%00.pdf»   INT02_358  P1
│  │   └─ SVG / HTML có script, file polyglot                             INT02_359  P1
│  ├─ [CL] Đã tải lên nhưng không lưu kết quả (lượt 6) ................ 1
│  │   └─ «Tải lên» rồi «Hủy» form → ghi nhận file còn/mất [PENDING Q-175] INT02_360  P2
│  ├─ [CL] ⚠0 §10.2 nhiều file — ô file CÓ `multiple` (dò 13:33) → §8 chờ duyệt
│  └─ [CL] ⚠0 Văn bản hồ sơ (có số/ngày) — mới thấy ở dò 13:33 → §8 chờ duyệt
│
└─ ⚠ CHỖ HỞ — cần quyết trước khi gen
   ├─ Q-MTTQ-168 [BA] admin khối đính file câu trả lời → 2 TC chưa sinh
   ├─ Q-MTTQ-164 [BA, đã có] tiếp nhận lại: ai / nút / bước → 326–330 chỉ chấm «có đường»
   ├─ Q-MTTQ-169 [BA/Dev] định dạng file kết quả: danh sách, kiểm đuôi hay nội dung → 4 nhánh ⚠0
   ├─ Q-MTTQ-170 [BA/Dev] dung lượng tối đa, có nhận 0 KB không → 2 nhánh ⚠0 + 346 chỉ ghi nhận
   ├─ Q-MTTQ-171 [BA/Dev] file kết quả bắt buộc không, một hay nhiều file, giới hạn số file
   │      → 348 chỉ ghi nhận; §10.2 (≈17 TC) chưa sinh
   ├─ Q-MTTQ-172 [BA] sửa kết quả kèm file mới: file cũ giữ hay bị thay → 318 chỉ ghi nhận
   ├─ Q-MTTQ-173 [BA/Dev] upload có phải quét mã độc không → 356 chỉ ghi nhận
   ├─ Q-MTTQ-174 [BA] Sở còn sửa kết quả sau khi chuyển khỏi B5 không → 321 chỉ ghi nhận
   ├─ Q-MTTQ-175 [BA/Dev] file đã «Tải lên» mà không lưu kết quả thì còn không → 360 chỉ ghi nhận
   ├─ Q-MTTQ-176 [Dev] xóa mềm hồ sơ có xóa file kết quả không → dọn file chưa verify được (D-02)
   └─ ○ UC-02 luồng xã: chờ Q-MTTQ-97

MA TRẬN PHỦ                         EP   BVA   DT   ST   EG   CL   AUTHZ  ET
  UC-01 File câu trả lời             –    –     –    4    –    –    11    –
  UC-02 Hủy rồi tiếp nhận lại        –    –     –    5    –    –     2    1
  UC-03 Hộp thoại Thêm file          5    2+⚠0  –    –    4   15     2    –
```

- `DT` không áp dụng: quyền phụ thuộc một trục (quan hệ với hồ sơ); ô file không có tổ hợp điều kiện nào spec nêu.
- `BVA` UC-03: hai case biên không cần số (0 KB, rất lớn); MAX / MAX+1 `⚠0` vì không có số (K-01).
- 356–359 ghi tiên quyết R-43: chỉ chạy khi người dùng gọi tên lane security, **và** không chạy trên UAT có dữ liệu công dân thật (learnings 2026-08-27) → trên UAT là `Blocked`. G2 của QA chỉ áp cho bước gửi lại request trái quyền, không áp cho nhóm này.

## 3. Bảng happy path

| Chiều | Giá trị | Case thành công |
|---|---|---|
| UC-01 | Đính file vào kết quả | 311 |
| UC-02 | Hủy rồi tiếp nhận lại | 326 (+ 327) |
| UC-03 | Chọn 1 file rồi lưu, tải lại đúng file | 311 (lưu + tải) · 337 (chọn) |
| Vai — UC-01 | Sở · UBND xã · MTTQ tỉnh · MTTQ xã · HĐND tỉnh · HĐND xã · ADMIN_SUPER | 311 · 312 · 313 · 314 · 315 · 316 · 317 |
| Vai — UC-01 | ADMIN_HDND / ADMIN_UBND | `⚠0` Q-MTTQ-168 |
| Luồng | Tỉnh · Xã | UC-01: 311/313/315 tỉnh, 312/314/316 xã · UC-02 chỉ tỉnh (Q-97) · UC-03 tỉnh (ô file không đổi theo luồng) |
| Lớp dữ liệu | Chưa có kết quả · đã có kết quả | 311 · 318, 335 |
| Lớp dữ liệu | Đã hủy · đã tiếp nhận lại | 326 · 327 |
| Dạng file hợp lệ | .pdf | 311, 337 — nếu form ghi định dạng khác thì đổi theo ghi chú; .pdf bị từ chối → Blocked + Q-169 |
| Vòng đời | Nhập → mở lại thấy file → tải về | 311 |

Tổng: happy 9 (311–317, 326, 327) · mặc định 4 (333–336) · hợp lệ khác 7 (318, 335, 337–340, 343) · không hợp lệ / biên / lỗi 29 (gồm 5 case chuyển không hợp lệ thêm ở lượt 4).

## 4. Ma trận control

| Control | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ | Biên |
|---|---|---|---|---|---|
| Nút «Nhập kết quả» | `–` đã phủ ở `INT02_146…210` | 311 | 312–317 | 322, 324 | `–` |
| Ô chọn file form kết quả | 333, 334, 336 | 337 → 311 (lưu) | 338–340, 343–345 | 341, 342, 323, 325 · `⚠0` định dạng (Q-169) | 346, 347 · `⚠0` MAX/MAX+1 (Q-170) |
| Nút «Sửa kết quả giải quyết» | 335 | 318 | 349 | `–` (sửa kết quả người khác: R-02b, bộ cũ) | `–` |
| Đường dẫn tải file kết quả | `–` | 354 (đối chứng) | 355 | 354 | `–` |
| Nút «Hủy tiếp nhận» + lý do | `–` INT-07 | bước dựng của 326 | `–` | `–` bộ cũ | `–` |
| Nút tiếp nhận lại (tên chưa biết) | ghi nhận trong 326 | 326 | `–` chờ Q-164 | 328, 329, 330 | `–` |

## 5. Đề xuất bỏ / gộp — cần QA duyệt

| # | Mục | Đề xuất | Lý do |
|---|---|---|---|
| B3 | Hủy lần hai sau khi đã tiếp nhận lại | Không sinh | Spec im lặng, chỉ ra case ghi nhận; để charter ET-01 quan sát |
| B4 | Checklist «File rất lớn» và «vượt giới hạn máy chủ (413)» | Gộp vào 347 | Chưa biết cả hai ngưỡng nên hai case gửi cùng một file, cùng bước (R-50) |
| B5 | Checklist «Chọn file không hợp lệ rồi Lưu» | Gộp vào 341, 342 | Hai case đó đã bấm Lưu và chấm không lưu |
| B6 | Checklist «Chọn file hợp lệ rồi Lưu», «Lưu xong mở lại thấy đúng file», «Tên file hiển thị đầy đủ» | Trỏ về 311 và 343–345 | Trùng hành vi (R-50) |
| B7 | Checklist «Thay file ở màn Sửa → file cũ không còn truy cập được» | Trỏ về 318 | Cùng câu hỏi Q-172 |

## 6. Dữ liệu, dọn dẹp, phụ thuộc

- Mỗi case tạo hồ sơ mới qua `/admin/Petitions/CreateManual` bằng `QA-AT-mttq-tinh` / `QA-AT-mttq-xa-a`, nội dung `QA-AUTOTEST <TC_ID> <RUN_ID>` (R-38, R-26, R-30); đưa tới bước cần bằng chính tài khoản đơn vị đang giữ (R-44).
- File thử (dữ liệu thăm dò, K-02) runner sinh lúc chạy: `.pdf` nhỏ hợp lệ, file 0 KB, 20 MB, 200 MB, file không đuôi, `.pdf.exe`, tên dài/có dấu/ký tự đặc biệt. Không lưu file lớn vào repo.
- Tài khoản: 316 cần `QA-AT-hdnd-xa-a`; 323, 325 cần `QA-AT-so-congthuong`; 324, 328 `QA-AT-viewer-tinh`; 329 `QA-AT-hdnd-tinh`; 354 `QA-AT-viewer-dv`.
- 328, 329 lấy mẫu request tiếp nhận lại từ hồ sơ QA-AUTOTEST của chính lượt (R-42); 326 không có đường tiếp nhận lại → 327–330 Blocked.
- 347 (200 MB) và 350 (20 MB) là tải nặng lên UAT dùng chung: tiên quyết QA đồng ý trong chính lượt chạy, chạy từng case.
- «Sau case»: admin xóa mềm hồ sơ, đọc lại ở «Xem hồ sơ đã xóa» + không còn ở «Đang xử lý»/«Theo dõi» (R-25, R-31, R-41).

## 7. Câu hỏi để duyệt

1. Có nhánh nào **thừa**? (UC-03 nhiều case P3 — 333, 336, 338–340, 345, 350, 352, 353)
2. Có nhánh nào **thiếu**?
3. §5 B3–B7: đồng ý bỏ/gộp?
4. 347 dùng 200 MB có ổn không, hay QA cho con số khác cho «file rất lớn»?
5. Priority đã hợp lý chưa?

## 8. Đề xuất mở rộng sau dò UI 13:33 — CHỜ QA DUYỆT (cổng 2, chưa sinh)

QA đã chọn #17, #18 (lượt 6) = đồng ý **đưa vào blueprint**; phạm vi dưới đây cần duyệt riêng trước khi sinh (K-05). Mọi số trong hộp thoại (10 tệp, 50 MB, `maxlength=128`) là **quan sát DOM**, không phải spec → nhánh cần số để `⚠0`, chỉ ghi nhận (K-01).

```
UC-03 Hộp thoại «Thêm file đính kèm» — mở rộng
├─ [CL] Văn bản hồ sơ (có số/ngày) — #17 ............................ ~6
│   ├─ Mặc định: ô tick «Đây là văn bản hồ sơ (có số/ngày)» bỏ trống, ẩn «Số văn bản», «Ngày văn bản»   P3
│   ├─ Tick → hiện «Số văn bản *», «Ngày văn bản»; bỏ tick → ẩn lại, giá trị đã nhập [ghi nhận]          P3
│   ├─ Tick, bỏ trống «Số văn bản» → «Tải lên» bị chặn, có thông báo bắt buộc                           P2
│   ├─ Tick, nhập số + ngày hợp lệ → «Tải lên»; khối «Kết quả giải quyết» hiện số/ngày văn bản           P1
│   ├─ «Số văn bản» 128 / 129 ký tự [ghi nhận theo maxlength DOM, không chấm — cần BA chốt]             P3
│   └─ «Ngày văn bản»: bỏ trống / ngày tương lai / sai định dạng [ghi nhận — spec không ghi]           P3
└─ [CL] §10.2 nhiều file — #18 ........................................ ≈17 (checklist §10.2)
    ├─ chọn nhiều file một lần · thêm dần · gỡ đầu/giữa/cuối · trùng tên · thứ tự hiển thị
    ├─ lô lẫn hợp lệ / không hợp lệ · tổng dung lượng
    └─ ⚠0 MAX_FILES / MAX_FILES + 1 → Q-MTTQ-171 (hộp thoại ghi «Tối đa 10 tệp» — chưa phải spec)
```

Câu hỏi để duyệt §8: (1) đồng ý phạm vi #17 ~6 case; (2) đồng ý sinh §10.2 ≈17 case ngay hay chờ Q-171; (3) Priority.

**Lượt 7 · 08/10 15:06 — QA duyệt «Sinh thêm case cho 2 nhóm mới».** Cây chi tiết đã sinh (ID nối tiếp sau 360; mỗi case một hồ sơ mới, dựng tới Sở NN như 311):

```
├─ [CL] Văn bản hồ sơ (có số/ngày) .................................... 9
│   ├─ Mặc định: ô tick bỏ trống, ẩn Số/Ngày; chép chữ hướng dẫn           INT02_361  P3
│   ├─ Tick → hiện Số/Ngày; bỏ tick → ẩn; tick lại → ghi nhận giá trị cũ   INT02_362  P3
│   ├─ Tick, bỏ trống «Số văn bản *» → «Tải lên» bị chặn                   INT02_363  P2
│   ├─ Tick, số + ngày hợp lệ → tải lên, lưu; số/ngày hiện ở kết quả      INT02_364  P1
│   ├─ «Số văn bản» 128 ký tự [PENDING Q-177, maxlength DOM]               INT02_365  P3
│   ├─ «Số văn bản» 129 ký tự [PENDING Q-177]                              INT02_366  P3
│   ├─ «Ngày văn bản» bỏ trống [PENDING Q-177]                             INT02_367  P3
│   ├─ «Ngày văn bản» ngày mai [PENDING Q-177]                             INT02_368  P3
│   └─ «Ngày văn bản» gõ «31/02/2026» [PENDING Q-177]                      INT02_369  P3
├─ [CL] Nhiều file (§10.2) ............................................ 16
│   ├─ Chọn 3 file một lần → tải lên → lưu → đủ 3 file                     INT02_370  P2
│   ├─ Tải lên hai lượt liên tiếp (A rồi B) → đủ 2 file                    INT02_371  P2
│   ├─ Xóa file đầu / giữa / cuối trong 3 file → lưu → còn đúng 2 file     INT02_372–374  P2/P3/P3
│   ├─ Xóa tất cả file → lưu [ghi nhận Q-171 nếu bắt buộc file]            INT02_375  P2
│   ├─ Xóa file rồi «Hủy» form / rồi F5 [phụ thuộc kết quả 349]            INT02_376–377  P2/P3
│   ├─ Sửa: xóa file cũ A + thêm C → lưu → còn B, C                        INT02_378  P2
│   ├─ Double-click «Xóa» → chỉ mất 1 file                                 INT02_379  P3
│   ├─ «Xóa» bằng bàn phím (Tab + Enter); tooltip ghi nhận                 INT02_380  P3
│   ├─ Trùng tên file [PENDING Q-178]                                      INT02_381  P2
│   ├─ Lô lẫn hợp lệ + .pdf.exe [PENDING Q-178]                            INT02_382  P2
│   ├─ Thứ tự file hiển thị [PENDING Q-178]                                INT02_383  P3
│   ├─ VIEWER_TINH không thấy «Xóa» / «Thêm file đính kèm»                 INT02_384  P2
│   └─ Lưu thất bại (bỏ trống nội dung) → danh sách file giữ nguyên        INT02_385  P2
├─ Lượt 8 (Jordan review, QA chọn «tất cả» #1–#16 + thêm #17–#20): thêm 5 case văn bản hồ sơ
│   370 ký tự đặc biệt · 371 nhập số rồi bỏ tick · 372 chỉ dấu cách · 373 tick + 3 file [Q-178] ·
│   374 «Số văn bản» chứa script (nhóm [EG] lane security, Blocked trên UAT).
│   Nhóm nhiều file dời số: 370–385 cũ → 375–390 (chưa xuất nên được đánh số lại)
├─ Trỏ về case có sẵn: upload 1 file → 337 · reset form → 360 · gỡ tệp trong hộp thoại → 338 · đối chiếu danh sách file sau lưu → 370 (DTO không có file)
└─ ⚠0 MAX_FILES / MAX_FILES+1 (Q-171) · tổng dung lượng (Q-178) · nhiều file gần giới hạn (Q-170)
```
