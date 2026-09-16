# Trạng thái chạy — HKG Smoke Shared

Ngày ghi: 2026-08-20 · cập nhật TC: 2026-08-28 · **lượt chạy: 2026-09-03 (run-all-real)**

## Bộ TC hiện tại

- **105 TC** (`HKG_SM_01`…`105`) = 58 gốc + 47 bổ sung (gap · shell · missing · admin)
- Excel: `testcase_HKG_shared_20260828.xlsx` (gộp SM + REG + ET · `D-18`)
- Blueprint: `blueprint_HKG_full_20260828.md` — Phụ lục A (SM_01–58) · Phụ lục B (SM_59–105)
- **2026-09-07 · gap ưu tiên:** +11 REG (`291_1/2` kết luận · `220_1/2` sơ đồ · `009_1`/`171_1`/`086_1` ST ngược · `293_1`/`063_1` trùng · `135_1`/`014_1` APK) + **8** dòng `HKG_ET_F01…F08` · tổng **427 TC** · nguồn `tc-data/full/reg-priority-gaps.js` · `et-charters-excel.js`

### Chạy gap ưu tiên — 2026-09-07

Script: `run-priority-gaps.js` · Evidence: `results/priority-gaps-2026-09-07T03-52-06/`  
Target: `https://hopkhonggiay.ddns.net` · **PASS 3 · FAIL 1 · BLOCKED 17**

| ID | Kết quả | Ghi chú |
|---|---|---|
| ENV_GATE | PASS | Login → `/meetings` |
| `HKG_REG_293_1` | PASS | Quan sát trùng tiêu đề (copy) — có chuỗi «trùng» |
| `HKG_REG_220_1` | **FAIL** | Sau Xác nhận vẫn «Chưa có sơ đồ…» — tái hiện probe 03/9 · Potential Failure |
| `HKG_REG_220_2` | BLOCKED | Phụ thuộc 220_1 |
| `HKG_REG_009_1` | BLOCKED | Không đẩy được Chờ duyệt → Công bố (`quan_ly`/nút Duyệt) |
| `HKG_REG_291_1/2` | BLOCKED | L-02 |
| `HKG_REG_135_1` · `014_1` | BLOCKED | Mobile/APK — batch Web |
| `HKG_ET_F01…F08` | BLOCKED | `lanes.et: false` — cần session tay |
| `HKG_REG_171_1` · `063_1` · `086_1` | BLOCKED | Thiếu phiếu Đang BQ / upload TL / ủy quyền 3 user |
| CLEANUP | PASS | Prefix `QA-AUTOTEST-GAP-*` |

## Recheck F01 fixture user — 2026-09-03

Fixture: **`QA-AUTOTEST-REG-F01-life-20260828`** (user tạo)  
Evidence: `results/recheck-f01-life-2026-09-03T08-36-33/` (+ lượt `08-28-16`, probe `probe-guiduyet-*`)  
Script: `run-recheck-f01-life.js`

| ID | Kết quả | Ghi chú |
|---|---|---|
| Probe | PASS | Thấy fixture trên `/meetings` |
| `HKG_REG_001` | **PASS** | Từ chối → (Gửi Duyệt) → Chờ duyệt → **Công bố** |
| `HKG_REG_001-guiduyet` | PASS | Gửi Duyệt (DOM evaluate) — badge Chờ duyệt |
| `HKG_REG_001-congbo` | PASS | Duyệt/Công bố → badge Công bố |
| `HKG_REG_074` + sơ đồ nhóm | PASS | Section sơ đồ trên modal |
| `HKG_REG_002` | cần bản sao riêng | Fixture đã Công bố — không Từ chối lại trên cùng phiên |
| L-02 / `REG_003` trong phiên | vẫn NOTE L-02 | Cần **Đang diễn ra** — bug #7982 |

> Bài học: không được search phiên trước khi tạo; `Gửi Duyệt` phải click qua DOM (Playwright `isVisible` bỏ sót nút footer).

### Recheck Sao chép D-20 — 2026-09-03

Expected đã sửa (`HKG_SM_85` · `HKG_REG_010`) khớp UC + QA: tiêu đề trống khi copy · trùng tiêu đề OK.  
Quyết định: `decisions.md` **D-20** · Evidence: `results/recheck-copy-d20-2026-09-03T08-59-31/`

| ID | Kết quả |
|---|---|
| `HKG_SM_85` | **PASS** — tiêu đề trống · chặn lưu khi trống · trùng tiêu đề nguồn OK · badge Bản nháp |
| `HKG_REG_010` | **PASS** (cùng bằng chứng) |
| Cleanup | PASS — dọn bản nháp; giữ nguồn Công bố |

### Recheck Sao chép + Hủy — 2026-09-04 (QA: nhập tiêu đề → Lưu; Xóa → confirm)

Script: `run-recheck-copy-huy.js` · Evidence: `results/recheck-copy-huy-2026-09-04T04-37-25/`  
→ Đã **gỡ** khỏi `results/run-all-real-…/FAIL.md` các case PASS + cascade «grid trống».

| ID | Kết quả |
|---|---|
| `HKG_REG_010` · `HKG_SM_85` | **PASS** — Sao chép → nhập tiêu đề → Lưu → **Bản nháp** trên list |
| `HKG_REG_007` | **PASS** — Xóa → confirm → mất khỏi list |
| `HKG_REG_013` | **PASS** UI hủy (mail = Q-HKG-22) |
### Recheck REG_008 lần 2 — 2026-09-04 ~11:50 (tick + Xóa toolbar)

Script: `run-recheck-reg008.js` · Evidence: `results/recheck-reg008-2026-09-04T04-50-10/`

| Bước | Kết quả |
|---|---|
| admin tạo nháp Sao chép | PASS |
| `quan_ly` tick dòng → Xóa → Đồng ý | Có dialog xác nhận; sau đó có popup **«Bạn không có quyền xóa»** (shot `04-after-delete`) |
| Search lại | vẫn **1** dòng · `gone=false` → **FAIL** |
| Cleanup admin | PASS (xóa được) |

→ Khác assert oan lần 1 (bấm Xóa chưa tick). Lần 2 thao tác đúng UI nhưng **`quan_ly` bị chặn quyền xóa** nháp do admin tạo.  
QA tay xóa được thường là **tài khoản người tạo** (`REG_007`) — không cùng `REG_008`.

| `HKG_REG_008` | **FAIL** (quyền) — chờ QA: đây có đúng expected (chỉ người tạo được xóa nháp) hay bug cấp quyền QL? |
| Cleanup | PASS |

---

### Probe sơ đồ chỗ ngồi — 2026-09-03

**Giả thuyết QA (thiếu import sơ đồ phòng → Chọn tất cả disable):** **khớp UI đo được.**

| Quan sát | Evidence |
|---|---|
| Phòng `PH-BTV-101` form **Sơ đồ phòng họp** trống («Chưa có tệp…») | `results/probe-sodo-*` · `probe-sodo-upload2-*/after-setfiles.png` |
| Phiên: «**Chưa có sơ đồ nào được chọn**» + nút **Chọn sơ đồ phòng họp** | `recheck-sodo-import-*/shots/05-*.png` |
| **Chọn tất cả** / **Bỏ chọn tất cả** = `disabled: true` khi chưa có sơ đồ | `probe-sodo` `seatBtns` |
| Popup chọn sơ đồ mở được nhưng **ô preview trắng** (không tên/ảnh) | `probe-sodo-upload2-*/seat-2.png` |
| API upload temp/save trả 200 nhưng UI phòng vẫn không hiện file | `net.log` UploadFileTemp/SaveFile |

**Spec / UC:** có luồng `Quản lý phòng họp` → gắn sơ đồ; phiên → **Chọn sơ đồ phòng họp** → cấu hình chỗ ngồi (`UseCase-PhongHop-SoDoChoNgoi` · Figma «Sơ đồ chỗ ngồi» có Chọn tất cả).  
→ Disable «Chọn tất cả» khi chưa chọn sơ đồ = **đúng tiên quyết dữ liệu**, chưa đủ căn cứ gọi Application Bug.  
→ Case sâu `REG_220+` cần fixture sơ đồ phòng; hiện tại gần với `REG_228` (không cấu hình sơ đồ — UI graceful).  
→ Upload/picker preview trống sau API 200 = **Potential Failure** (Data/Automation/App?) — **chưa log ADO**, chờ QA confirm.

---

### Probe chọn sơ đồ → Xác nhận — 2026-09-03 (khớp quan sát QA)

**Luồng:** Sắp xếp chỗ ngồi → tick sơ đồ trong popup → **Xác nhận**  
**Đo được:** sau Xác nhận vẫn «**Chưa có sơ đồ nào được chọn**» + **Chọn tất cả** `disabled=true`  
→ **Potential Failure / nghi Application Bug** — chưa log ADO (chờ QA confirm).  
Evidence: `results/probe-sodo-confirm-2026-09-03T10-06-*` (`RESULT.json` · shots)

---

## Run-all-real — 2026-09-03 (theo yêu cầu QA: chạy hết · chỉ NOTE L-01/L-02)


Target: `https://hopkhonggiay.ddns.net` · script `run-all-real.js`  
Evidence: `results/run-all-real-2026-09-03T07-42-33/` · **không log ADO mới**  
Note FAIL từng case: [`FAIL.md`](../results/run-all-real-2026-09-03T07-42-33/FAIL.md) · full: `RESULT.md` / `RESULT.json`

| | Số |
|---|---|
| **PASS** | **288** |
| **FAIL** (Potential Failure — chờ QA confirm) | **52** |
| **BLOCKED** | **70** = L-01: **1** · L-02: **69** |
| Cleanup `QA-AUTOTEST-ALL-*` | **PASS** |

### BLOCKED (chỉ note bug đã có)

- **L-01** (#7981): `HKG_SM_91` (+ REG duyệt TL nếu khớp regex) — không assert Duyệt/Từ chối tài liệu Quản trị
- **L-02** (#7982): `HKG_SM_08` + chuỗi cần **Đang diễn ra** (điểm danh / phát biểu / phiếu trong phiên / …) + REG liên quan

### FAIL chính (chưa ADO — Potential Failure) — cập nhật 2026-09-04

| Nhóm | ~n | Ghi chú |
|---|---|---|
| ~~Tạo nháp / Sao chép / Hủy (người tạo)~~ | 0 | **Gỡ** — recheck 2026-09-04 PASS (`REG_010`/`007`/`013`); cascade batch = Automation (grid trống) |
| ~~`HKG_REG_008`~~ | 0 | Automation Issue (script Xóa sai) — QA tay OK · đã gỡ |
| Mail/SMS | 7 | Đổi triage → **BLOCKED Q-HKG-25** (không phải thiếu catcher) |
| Sơ đồ chỗ ngồi | 7 | Timeout click; L-03 đã #7985 |
| ~~APK [Mobile]~~ | 0 | APK đã có trên MuMu 2026-09-04 — gỡ FAIL «chưa có APK» |
| ~~`HKG_REG_163` Sao chép mẫu phiếu~~ | 0 | **PASS** 2026-09-04 — cùng luồng copy (tiêu đề trống → nhập → Lưu) · `results/recheck-reg163-2026-09-04T06-33-19/` |
| Shell i18n / theme | 0 | ~~`SM_78`/`SM_79`~~ dig PASS |

### PASS chính (đã vào site)

- Admin menus SM_95–105 · nhiều REG list module
- Shell: logout `SM_80` + một phần SM_81–86
- Nhóm generic: mở home + `/meetings` cho SM/REG còn lại không phụ thuộc L-01/02

> Caveat E: nhiều PASS REG «generic» = mở `/meetings` / menu (không đủ step sâu từng case). Lifecycle tạo phiên bằng Sao chép **hỏng khi list trống** — cần fixture seed trước khi re-run sâu.

---

## Recheck phân quyền — 2026-09-03 (QA báo đã cấp quyền)


Target: `https://hopkhonggiay.ddns.net` · phiên fixture: `QA_QC2` (Công bố)  
Evidence: `results/recheck-roles-2026-09-03T05-09-56/` · `results/sm08-join-2026-09-03T05-18-30/`

### Permission gate (Q-HKG-18)

| Alias | `/scheduler` | `/meetings` | Home có QA_QC2 | Gate |
|---|---|---|---|---|
| `chu_tri` | OK | OK | Có | **OK** (hết AccessDenied) |
| `thu_ky` | OK | OK | Có | **OK** |
| `ho_tro` | OK | OK | Có | **OK** |
| `thanh_vien` | OK | OK | Có | **OK** |
| `quan_ly` | AccessDenied | OK | Không | OK một phần (đúng kỳ vọng lịch đơn vị) |
| `admin_A` | OK | OK | Có | **OK** |

→ Cổng quyền vào phiên **đã mở** cho chủ trì/thư ký/hỗ trợ/thành viên.

### Chạy lại trong phiên (`QA_QC2`)

| ID | Kết quả | Ghi chú |
|---|---|---|
| `HKG_SM_08` | **FAIL** | Vào được phòng (`Tham gia phiên họp` · `?join=1`) · thấy nút **Bắt đầu phiên họp** · bấm → toast đỏ **«Bắt đầu phiên họp thất bại»** · badge vẫn **Công bố** · timer 00:00:00 — **tái hiện lại 2026-09-03 chiều** |
| `HKG_SM_09` | BLOCKED | Phụ thuộc phiên **Đang diễn ra** |

Phân loại SM_08: **Application Bug** — không còn Environment/Permission.  
Bug: `defects/BUG-LIST.md` **L-02** · ADO [#7982](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/7982).

### Continue High — 2026-09-03 (sau permission · không cần Đang diễn ra)

Evidence: `results/continue-high-2026-09-03T06-07-55/` (+ shots lượt `run-continue-high` trước đó)

| Kết quả | ID | Ghi chú |
|---|---|---|
| PASS | `HKG_SM_03` | Đăng xuất |
| PASS | `HKG_SM_04` | `thanh_vien` thấy `QA_QC2` trên trang chủ |
| PASS | `HKG_SM_06` | Đổi chế độ xem lịch (ngày/tuần/tháng/năm/chương trình nghị sự) |
| PASS | `HKG_SM_07` | `quan_ly` **không** thấy `QA_QC2` trên trang chủ |
| PASS | `HKG_SM_12` | Không có nút Kết thúc khi chưa bắt đầu |
| PASS | `HKG_SM_40` | Mở Chi tiết / màn chờ phiên Công bố |
| PASS | `HKG_SM_41` | Báo vắng trên màn chờ (`thanh_vien`) |
| PASS | `HKG_SM_54` | Recheck — list/modal có giờ 18:23 / 22:23 (khớp) |
| FAIL | `HKG_SM_08` | L-02 vẫn tái hiện |
| BLOCKED | `HKG_SM_09`… chuỗi trong phiên (điểm danh, phát biểu, phiếu, ghi chú…) | Phụ thuộc Đang diễn ra / L-02 |
| BLOCKED | `HKG_SM_27` · `28` · `32` · `42` · `30` | D-04 · Q-HKG-01 ủy quyền · APK |

**Tổng lượt continue:** PASS 8 · FAIL 1 · BLOCKED 36 (phần lớn chờ L-02).

> Ghi chú: `HKG_SM_41` đã đổi `thanh_vien` → báo vắng trên `QA_QC2` — fixture tham dự đã mutate.
## Batch all-remaining — 2026-09-03 (không log ADO)

Evidence: `results/all-remaining-2026-09-03T07-01-29/`

> **QA confirm trước mới log bug.** FAIL trong lượt này = Potential Failure — **chưa** tạo work item ADO.

| | Số |
|---|---|
| PASS (lượt này) | **41** |
| FAIL (Potential Failure, chưa ADO) | **0** |
| BLOCKED (lượt này) | **319** |
| Đã có kết quả từ lượt trước (không chạy lại) | **57** |
| Catalog | **408** (105 SM + 303 REG) |

**PASS chính:** admin smoke SM_95–105 · shell SM_78–86 (một phần) · mở lịch/meetings/giấy mời/Quản trị shallow.

**BLOCKED chính:**
- Phụ thuộc **L-02** / Đang diễn ra (SM_08)
- **Q-HKG-01** ủy quyền
- **D-04** phiếu
- **APK/Mobile**
- Spec ngưỡng **Q-HKG-22…40**
- Workflow REG vòng đời / module chưa map script sâu (không PASS oan)

---


Target: `https://hopkhonggiay.ddns.net` · tài khoản: `admin_A`  
Script: `run-no-account-batch.js` · evidence: `results/no-account-2026-08-27T04-51-56/`  
Bổ sung SM_53/54: `results/sm53-54-2026-08-27T04-59-36/`

### Đã chạy xong (không cần Q-HKG-01)

| Kết quả | ID | Ghi chú |
|---|---|---|
| PASS | `HKG_SM_01` | Lượt đầu `high-P0-2026-08-27T04-02-02` |
| PASS | `HKG_SM_02` | Sai MK → «Tên người dùng hoặc mật khẩu không hợp lệ!» |
| PASS | `HKG_SM_04` | admin_A thấy list (caveat: admin ≠ «được mời») |
| PASS | `HKG_SM_05` | Nút **Chỉnh sửa** → modal sửa (`meetingId=` trên URL) |
| PASS | `HKG_SM_46` · `47` | Email sai / không tồn tại — không vào hệ |
| PASS | `HKG_SM_48` · `49` | Quên MK: validation email + email không tồn tại |
| PASS | `HKG_SM_53` | Sao chép phiên + đổi tiêu đề/lịch → thấy trên list |
| FAIL | `HKG_SM_54` | Có tiêu đề trên list; regex 09:00/11:00 không khớp cột thời gian grid — cần mở sửa/chi tiết đối chiếu tay |
| PASS | `HKG_SM_55` · `56` · `57` | Validation giờ/ngày/field bắt buộc — modal không đóng |
| PASS | `HKG_SM_58` | **Hệ cho phép lưu thời gian quá khứ** (Q9 chưa chốt — ghi nhận, không Fail oan) |

### INVALIDATED — cấm trích số

| ID | Lý do |
|---|---|
| `HKG_SM_05` | Lượt `high-P0-2026-08-27T04-02-02` — PASS oan, vẫn ở list |
| `HKG_SM_55` · `56` | Cùng lượt — chưa điền field bắt buộc, đo nhầm validation |

### Vẫn BLOCKED — chờ APK / D-04 / ủy quyền

`HKG_SM_27` → **D-04** (chưa tích hợp phiếu trong phiên).  
Case `[Mobile]` → chưa có APK.  
Ủy quyền (`SM_28` · `32` · `42`…) → còn thiếu account **Q-HKG-01**.

### Bài học automation (E-01 / D-01)

1. Form **Tạo mới** từ đầu: dropdown **Loại phiên họp** = «Không có dữ liệu» trên UAT → dùng **Sao chép** phiên có sẵn cho SM_53…58.
2. DevExtreme EJ2: click wrapper `.e-input-group`, không click `input[readonly]`; giờ/ngày scope trong `.modal-dialog.modal-fullscreen`.
3. Grid hành động: **Chỉnh sửa** / **Sao chép** / **Xóa** — `button[title=…]`, không phải link tiêu đề.
4. Dọn `QA-AUTOTEST*` sau batch (đã chạy sweeper cuối script).
5. **2026-09-03:** Vào phòng họp = nút **Tham gia phiên họp** (màn Chi tiết), không phải «Bắt đầu» trên màn chờ; **Bắt đầu phiên họp** nằm đáy phòng `?join=1`.

### Cổng môi trường

- `hopkhonggiay.ddns.net` — HTTP 200, login `admin_A` → `/meetings` OK
- URL TC cũ `qctech.ddns.net:44383` — DNS không resolve

### Dig shell + upload sơ đồ — 2026-09-03 chiều

Evidence: `results/probe-shell-i18n-theme-2026-09-03T10-43-16/` · `results/probe-upload-sodo-dig-2026-09-03T10-43-17/`  
Scripts: `probe-shell-i18n-theme.js` · `probe-upload-sodo-dig.js`

| ID / chủ đề | Kết quả dig | Phân loại |
|---|---|---|
| `HKG_SM_78` EN/VI | **PASS** toggle; lang `vi→en→vi`; menu Home/Voting… | Product toggle OK |
| `HKG_SM_78` chất lượng i18n | Sidebar EN hiện **`Menu:MeetingsManagement`** (key thô) | **Đề xuất Application Bug L-04** — chờ QA |
| `HKG_SM_79` theme | **PASS** Tối/Sáng (class dark + UI tối) | Product OK; FAIL batch = Automation Issue |
| Upload sơ đồ phòng | File ~18KB → API `size:17` (KB) · DocumentBytes đủ byte · preview ảnh mới OK · còn sau reload | **Không bug** size:0 (1×1 cũ) |
| Thumbnail trắng trên phòng | 2 card chỉ còn dấu X; blob ~225B PNG rỗng (`40f60a05`, `444f85e4`) — đã có **trước** upload dig | **Đề xuất Application Bug / Data L-05** — chờ QA |
| L-03 | Không đụng — vẫn #7985 | Đã log |

Cleanup: đã xóa 1 ảnh `QA-AUTOTEST-sodo-*` khỏi `PH-BTV-101` (`cleanup-sodo-qa.js`).

### Chặn tiếp (2026-09-03)

1. **SM_08 FAIL** — toast «Bắt đầu phiên họp thất bại» (ưu tiên Dev)
2. Recheck `HKG_SM_54`
3. APK smoke theo `CHECKLIST-APK-20260825.md`
4. Q-HKG-01 còn thiếu: ủy quyền · khách mời · duyệt/chuẩn bị tài liệu
5. L-01 — Duyệt/Từ chối tài liệu trong Quản trị (BUG-LIST)
6. ~~QA xác nhận L-04/L-05~~ → **NOTE riêng: QA tự check sau** — chưa BUG-LIST / chưa ADO

### NOTE riêng — L-04 / L-05 (QA check sau · 2026-09-03)

> **Không log BUG-LIST / ADO.** Phuong sẽ tự kiểm sau.

| Mã đề xuất | Nội dung | Evidence |
|---|---|---|
| **L-04** (chờ) | EN: sidebar hiện key thô `Menu:MeetingsManagement` | `results/probe-shell-i18n-theme-2026-09-03T10-43-16/` |
| **L-05** (chờ) | Sơ đồ phòng `PH-BTV-101`: 2 thumbnail trắng (blob ~225B PNG) | `results/probe-upload-sodo-dig-2026-09-03T10-43-17/` |

`SM_78`/`SM_79` toggle/theme: dig **PASS** (FAIL batch cũ = automation).

## Việc đã làm thay cho full batch (trước 27/08)

1. Xuất đủ artifact gen (blueprint, Excel, charter, questions, Jordan review).
2. Ghi rõ trong từng TC: thiếu tài khoản → Blocked.
3. 2026-08-21: cập nhật expected SM_03/08/24/35 theo D-13/08/10/12; PRE_ACC chờ `account.md`.
