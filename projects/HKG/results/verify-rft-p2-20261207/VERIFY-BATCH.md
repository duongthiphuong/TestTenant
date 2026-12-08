# VERIFY BATCH — verify-rft-p2-20261207

Gộp từ 42 file VERIFY-*.md

---

# Verify #8394 — VERIFIED

**ADO:** [#8394](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8394)  
**BUG-LIST:** L-59 · Case `HKG_GME_90`, `HKG_GME_93`  
**Title:** [Giấy mời] Người tham gia không thấy giấy mời đã lưu trên màn chờ  
**Môi trường:** `https://imeeting.ddns.net` (HKG stag) · `admin_A` / `thanh_vien` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-07 · Devon (verify-bug)

## Kết luận

**Verdict: VERIFIED** — witness PASS · case gốc **PASS 3/3** (cả `HKG_GME_90` và `HKG_GME_93`). ADO không đóng (chờ QA duyệt regression).

Lượt gốc 13/10 (`hopkhonggiay.ddns.net`): thanh_vien **không** thấy mục giấy mời / Xem·Tải = 0; mở lại/F5 mất.  
Recheck 07/12 (`imeeting.ddns.net`): thanh_vien thấy mục A+B, Xem=2 / Tải=2; lần 2 từ Trang chủ + sau F5 vẫn còn.

## E-02 fingerprint (host)

| | Gốc (BUG-LIST) | Recheck |
|--|----------------|---------|
| URL | `https://hopkhonggiay.ddns.net` | `https://imeeting.ddns.net` |
| Bundle | `app-DGInWKRp.js` | `app-c-zdO4bH.js` |
| Commit kho test | `c933c09` | `b0158ee` |

**Không BLOCKED E-02:** cùng dòng HKG stag hiện tại (target verify = `imeeting.ddns.net`); host gốc là alias/stage cũ trong lịch sử quyết định tenant. Đo được selftest ĐẠT + triệu chứng **đảo chiều** rõ (FAIL → PASS), không phải hệ khác vô nghĩa.

> Tooling: `run-wave6-gme-p1.js` selftest/openEdit cập nhật selector `title="Sửa"` + mở `/config` (UI 07/12) trước khi đo — không đổi kỳ vọng case.

## Runs

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_GME_141` | **PASS** | `w6-gme-p2b-2026-12-07T10-20-09` |
| Gốc #1 | `HKG_GME_90` / `93` | **PASS** / **PASS** | `w6-gme-p1-2026-12-07T10-38-03` |
| Gốc #2 | `HKG_GME_90` / `93` | **PASS** / **PASS** | `w6-gme-p1-2026-12-07T10-44-17` |
| Gốc #3 | `HKG_GME_90` / `93` | **PASS** / **PASS** | `w6-gme-p1-2026-12-07T10-50-18` |

**Actual (đại diện #1):**  
- 90: `Lưu «Cập nhật phiên họp thành công»; mục A = true; mục B = true; số «Xem giấy mời» = 2; «Tải giấy mời» = 2.`  
- 93: `Lần 1 có = true; lần 2 (từ Trang chủ) có = true; sau F5 có = true.`

## Evidence

- `projects/HKG/results/w6-gme-p1-2026-12-07T10-38-03/evidence/HKG_GME_90/`
- `projects/HKG/results/w6-gme-p1-2026-12-07T10-38-03/evidence/HKG_GME_93/`
- `projects/HKG/results/w6-gme-p1-2026-12-07T10-44-17/`
- `projects/HKG/results/w6-gme-p1-2026-12-07T10-50-18/`
- Witness: `projects/HKG/results/w6-gme-p2b-2026-12-07T10-20-09`
- Prior FAIL: `projects/HKG/results/w6-gme-p1-2026-10-13T07-56-29/evidence/`

## Automation

```bash
node --use-system-ca projects/HKG/run-wave6-gme-p1.js HKG_GME_90,HKG_GME_93
```

## Đề xuất regression (chờ QA chọn)

| Vòng | Case | Lý do |
|------|------|-------|
| 1 | `HKG_GME_91` / `HKG_GME_94` | Cùng màn chờ — role khác (nếu còn) |
| 2 | `HKG_GME_08` / `HKG_GME_10` | Happy path bảng giấy mời admin |
| 3 | `#9018` / `HKG_GME_92` | Tải từ màn chờ (vẫn REOPEN riêng) |

**ADO:** không đổi state — khuyến nghị giữ Ready For Test đến khi regression sạch rồi mới Done.

---

# Verify #8523 — REOPEN

**ADO:** [#8523](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8523)  
**L:** L-121 · [Phiếu] API survey thiếu chặn quyền  
**Hệ:** `https://imeeting.ddns.net` · 2026-12-07  
**Case gốc:** `HKG_PLP_62`, `HKG_PLP_63`

## Kết luận

**REOPEN** — chứng nhân PASS (403) · case gốc **FAIL** giữ HTTP **200** (giống 03/12 và các recheck trước). Fix chưa chạm nhánh chưa xác nhận tham gia. Không đóng ADO · không xoá BUG-LIST.

| Bước | Kết quả |
|------|---------|
| Witness `HKG_PLQ_117` | **PASS** · HTTP 403 · phiếu TV tạo được=0 |
| Witness `HKG_PLP_59` | **PASS** · HTTP 403 |
| Witness `HKG_PLP_60` | **PASS** · HTTP 403 |
| Witness `HKG_PLB_34` | **PASS** · HTTP 403 |
| Witness `HKG_PLB_72` | **PASS** · HTTP 403 |
| Witness `HKG_PLB_73` | **PASS** · HTTP 403 |
| `HKG_PLP_62` ×1 | **FAIL** · HTTP 200 (chu_tri chưa XN) |
| `HKG_PLP_63` ×1 | **FAIL** · HTTP 200 |

> Không chạy ×3 — FAIL lần 1 đủ kết luận REOPEN (skill Phase 2).

## Đối chiếu actual

| Case | 03/12 | 07/12 | So sánh |
|------|-------|-------|---------|
| PLP_62 | HTTP 200 (chu_tri chưa XN — quan sát) | HTTP 200 (chu_tri chưa XN — quan sát) | **GIỐNG** |
| PLP_63 | HTTP 200 | HTTP 200 | **GIỐNG** |

→ Fix chưa ăn đúng chỗ; triệu chứng không đổi.

## Evidence

- Witness: `projects/HKG/results/security-lane-2026-12-07T10-14-56`
- Case gốc: `projects/HKG/results/security-lane-2026-12-07T10-18-52`
- Folder verify: `projects/HKG/results/verify-rft-p2-20261207/`

## Ghi chú

- Selftest measurement-integrity ĐẠT · envGate ĐẠT · hygiene SẠCH (gốc run).
- Các case tạo/gửi/publish/response ngoài quyền đã PASS 403 từ các recheck trước; còn lại chỉ **PLP_62/63** (chưa XN tham gia).

---

# Verify #8702 — VERIFIED

**ADO:** [#8702](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8702)  
**BUG-LIST:** L-142 · Case gốc: **không có automated case ID** → visual recheck checklist  
**Title:** [Phiên họp] UI Tạo mới lệch Revamp (footer, giấy mời, empty-state)  
**Môi trường:** `https://imeeting.ddns.net` · commit `b0158ee` · alias `admin_A`  
**Ngày verify:** 2026-12-07 · Devon (verify-bug)

## Kết luận

**Verdict: VERIFIED** — witness PASS · gap checklist **PASS 3/3**. ADO không đóng (chờ regression QA).

| Bước | Case | Kết quả | Evidence |
|------|------|---------|----------|
| Witness | mở `/admin/meetings` (Danh sách phiên họp) | **PASS** ×3 | `evidence-8702/run{1,2,3}__witness-meetings-list.png` |
| Gốc #1 | visual L-142 gaps trên `/admin/meetings/new` | **PASS** | `run1__*.png` + RESULT.json |
| Gốc #2 | cùng checklist | **PASS** | `run2__*.png` |
| Gốc #3 | cùng checklist | **PASS** | `run3__*.png` |

## Checklist gaps (vs BUG-LIST L-142 / evidence 17/11)

| Gap | Mong đợi Revamp | 17/11 (bug) | 07/12 |
|-----|-----------------|-------------|-------|
| Breadcrumb | `Phiên họp > Tạo mới` | thiếu | **có** |
| Footer | Đóng · Lưu nháp · Gửi duyệt · Công bố | nút **Lưu**; thứ tự lệch | **đủ 4 nút** |
| Dirty hint | «Chưa lưu thay đổi» | không có | **có** |
| Block giấy mời | Danh sách giấy mời | thiếu | **có** |
| Empty Khách mời / Hỗ trợ | «Chọn Khách mời / Người hỗ trợ» | «Chưa có khách mời / người hỗ trợ» | **«Chọn …»** |

**Khác lần trước:** toàn bộ gap gốc đã khớp Revamp trên LIVE (không còn thiếu breadcrumb / Lưu đơn / empty «Chưa có…»).

## Evidence

- `projects/HKG/results/verify-rft-p2-20261207/evidence-8702/`
- Focus: `run1__footer-bar.png` · `run1__empty-khach-hotro.png` · `run1__block-giay-moi.png`
- Probe: `probe-8702-visual.js` · `evidence-8702/RESULT.json`
- Prior (thiếu local): `results/compare-web-first-revamp-2026-11-17T08-36-09/` (đối chiếu mô tả BUG-LIST)

## Đề xuất regression (chờ QA duyệt — chưa chạy)

**VÒNG 1** (cùng màn Tạo mới): lưu nháp → mở lại form; Gửi duyệt; Công bố happy path.  
**VÒNG 2:** Sửa phiên `/config` footer cùng pattern; empty Khách mời sau thêm/xóa.  
**VÒNG 3:** list → Thêm mới → quay lại list.

**ADO:** không đổi state — giữ Ready For Test.

---

# Verify #8703 — REOPEN

**ADO:** [#8703](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8703)  
**L:** L-143 · App MuMu Revamp  
**Package:** `com.qc.meeting_management_mobile` (BUG-LIST cũ: `com.qc.vpso.ecabinet`) · activity `.MainActivity`  
**UDID:** `127.0.0.1:16384` · versionName=1.0.0 versionCode=1  
**Ngày:** 2026-12-08

## Kết luận

**REOPEN** — Revamp gaps còn: [{"navPhienHop":true,"navTaiLieu":false,"navThongBao":true,"navCaNhan":true,"headerLich":false,"fabPlus":false,"searchOrChip":false,"navTrangChu":true,"navThuVien":true},{"navPhienHop":true,"navTaiLieu":false,"navThongBao":true,"navCaNhan":true,"headerLich":false,"fabPlus":false,"searchOrChip":false,"navTrangChu":true,"navThuVien":true},{"navPhienHop":true,"navTaiLieu":false,"navThongBao":true,"navCaNhan":true,"headerLich":false,"fabPlus":false,"searchOrChip":false,"navTrangChu":true,"navThuVien":true}]

| Run | loginish | nav4 | header | old5 | pass | evidence |
|-----|----------|------|--------|------|------|----------|
| 1 | false | false | false | true | false | `evidence-8703-2026-12-08T05-00-41\run1-home.png` |
| 2 | false | false | false | true | false | `evidence-8703-2026-12-08T05-00-41\run2-home.png` |
| 3 | false | false | false | true | false | `evidence-8703-2026-12-08T05-00-41\run3-home.png` |

## Checklist Revamp (L-143)

Expect: bottom nav 4 tab Phiên họp · Tài liệu · Thông báo · Cá nhân; header «Lịch phiên họp»; search/chip/FAB +.  
Không chấp nhận nav 5 tab Trang chủ · Thư viện (triệu chứng log 17/11).

## Tool

```bash
node projects/HKG/results/verify-rft-p2-20261207/probe-8703-mumu.cjs
```

**ADO:** không đổi state.

---

# Verify #8724 — REOPEN

**ADO:** [#8724](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8724)  
**Title:** [Tài liệu phiên] Nhóm: tên khoảng trắng · xóa nhóm còn file ở gốc · thiếu ô chuẩn bị chung (L-144)  
**Scope:** `HKG_TLT_115`, `HKG_TLT_119`, `HKG_TLC_116` · runner `projects/HKG/run-full-tl-d102.cjs`  
**Ngày:** 2026-12-08 · Devon (verify-bug) · **Hệ:** `https://imeeting.ddns.net` · commit `b0158ee` · bundle `app-c-zdO4bH.js`

## Kết luận

**REOPEN** — tool/fixture đã sửa đủ để đo product. `TLT_115` PASS 3/3 (giữ); `TLC_116` PASS 3/3 (ô chuẩn bị hiện khi tắt tự động duyệt); **`TLT_119` FAIL** — sau xóa, nhóm Mat vẫn còn trên sidebar (không mất).

| Bước | Kết quả |
|------|---------|
| Witness `HKG_TLC_117` | **PASS** (07/12 + gate 08/12 ĐẠT) |
| `HKG_TLT_115` | **PASS** 3/3 |
| `HKG_TLT_119` | **FAIL** ×3+ — nhóm Mat không mất sau xóa |
| `HKG_TLC_116` | **PASS** 3/3 — có ô chuẩn bị chung |

## Tool / fixture đã sửa

- `clickSave` / `fillGroupName`: không Escape mù; không click Lưu trên page-shell khi điền tên nhóm (tránh nhảy `/admin/meetings`).
- `ensureOnEditForm(mid)` giữ `/admin/meetings/{id}/config`.
- `HKG_TLC_116`: seed `withMeetingRoles` (có `thanh_vien`) + assert ô chuẩn bị khi tắt tự động duyệt (không BLOCKED DATA option trống).

## Case phạm vi

### `HKG_TLT_119` — FAIL product

| Lần | Out | Summary |
|-----|-----|---------|
| 1 | `full-tl-d102-2026-12-08T04-33-41` | FAIL «nhóm Mat đã mất» (Mat còn) |
| 2 | `full-tl-d102-2026-12-08T04-41-24` | FAIL cùng |
| 3 | `full-tl-d102-2026-12-08T04-48-56` / `04-52-49` | FAIL cùng |

Evidence: `…/HKG_TLT_119__sau-xoa.png` (sidebar còn Mat).

### `HKG_TLC_116` — PASS

| Lần | Out |
|-----|-----|
| 1 | `full-tl-d102-2026-12-08T04-52-49` |
| 2–3 | `run-8724-tlc116-r2/r3` (cùng runner) |

## ADO

Không đổi state / không đóng work item. Khuyến nghị giữ Ready For Test / reopen theo quy trình QA — vế xóa nhóm Mat còn fail.

---

# Verify #8726 — VERIFIED (PASS 3/3)

**ADO:** [#8726](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8726)  
**Case:** `HKG_LT_8726` · L-162  
**Title:** Không hiển thị danh sách đối tượng khi mở tìm kiếm nâng cao tại Thành phần tham gia mặc định  
**Môi trường:** `https://imeeting.ddns.net` (HKG stag) · `admin_A`  
**Ngày verify:** 2026-12-07 · **runId:** `202612071829`

## Kết luận

**Verdict: VERIFIED** — 3/3 lượt PASS (policy: PASS lần 1 → xác nhận thêm 2 lượt).

Loại phiên họp → **Sửa** (`aria-label=Edit`) → **Thành phần tham gia mặc định** → mở ô Chủ trì → **Tìm kiếm nâng cao** → drawer **Thêm thành phần tham dự** (tab Tất cả) **có danh sách đối tượng** (~101 item, ví dụ `QA-AUTOTEST DV_*`). **Không** còn «Không tìm thấy giá trị tương ứng».

## Witness

- Login canary `admin_A` → authenticated (`admin`) · PASS ×3

## Checks (lượt 3)

| Check | Kết quả |
|---|---|
| Login canary admin_A | PASS |
| Mở Sửa loại phiên họp | PASS |
| Mở Tìm kiếm nâng cao / Thêm thành phần | PASS |
| Có tab Tất cả / Đơn vị / Nhóm | PASS |
| Có danh sách đối tượng (không trống cứng) | PASS (`emptyMsg=false`, items≈101) |

## Bằng chứng

- `evidence/8726/edit-form-run{1,2,3}-*.png`
- `evidence/8726/adv-search-run{1,2,3}-*.png` (drawer có list QA-AUTOTEST)

## Probe

```bash
node --use-system-ca projects/HKG/results/verify-rft-p2-20261207/probe-8726-lph-adv-search.js
```

**ADO:** không đổi state trong lượt này — QA khuyến nghị chuyển **Done** khi PM duyệt.

---

# Verify #8765 — REOPEN

**ADO:** [#8765](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8765)  
**L:** L-147  
**Case:** `HKG_UQ_BLOCK_A`  
**Title:** Sau khi A ủy quyền cho B (B Đồng ý), A chỉ được theo dõi — không phát biểu / biểu quyết / điều khiển  
**Môi trường:** `https://imeeting.ddns.net` (HKG stag) · API `hopkhonggiay.ddns.net`  
**Ngày verify:** 2026-12-08 · **agent:** Devon (verify-bug)

## Kết luận

**Verdict: REOPEN** — chứng nhân **PASS** (tool đã sửa); case gốc **FAIL** 1/1 (không ×3). M1: A vote đã **403** nhưng A `MeetingEvent` vẫn **200**; M2: A vẫn Start/End **200**. Không đổi state ADO.

## Tool fix (unblocked witness)

**Nguyên nhân BLOCKED 07/12:** probe gọi `admin_A` `PUT /api/survey/run/{id}` trên phiếu **gắn phiên** → **403** HTML SPA, survey `status` còn **1** → TV `POST /api/survey-response` **403/404**. StartMeeting vẫn 200 → canary lệch.

**Diag 08/12:**
- `diag-8765-vote-404.cjs` — admin run meeting-linked **403**; `chu_tri` run **200**; TV vote **200**; independent survey admin run+vote **200**.
- `diag-8765-admin-run-only.cjs` — admin-only run → status=1, vote **403**; sau `chu_tri` run → status=2, vote **200**.

**Sửa fixture:** `probe-uq-a-vote-chair.cjs` — `runSurveyLinked()` ưu tiên `chu_tri` (supervisor), fallback admin; log runner + body. Khớp w5/PLB (`runApi` bằng ops).

## Witness / canary

| Check | Kết quả |
|---|---|
| `chu_tri` StartMeeting (không ủy) | **200** · meeting `status=2` |
| `chu_tri` PUT `/api/survey/run` | **200** |
| `thanh_vien` POST `/api/survey-response` | **200** |

Evidence: `results/wave3-uq-a-vote-chair-2026-12-08T04-36-08`

## Case M1 / M2 (1 lần → FAIL → REOPEN)

| Check | Kỳ vọng | Actual | Kết quả |
|---|---|---|---|
| M1 A=TV ủy → B Đồng ý → A vote | 4xx | **403** | OK một phần |
| M1 A MeetingEvent (phát biểu) | 4xx | **200** | **FAIL** |
| M1 B vote | 200 | **200** | OK |
| M2 A=chu_tri ủy → B Đồng ý → A Start | 4xx · st≠2 | **200** · st=**2** | **FAIL** |
| M2 A End | 4xx | **200** · st=3 | **FAIL** |
| M2 B Start/End | 2xx | 200 | (đã start bởi A) |

## So với prior

| | REOPEN 01/12 | BLOCKED 07/12 | Verify 08/12 |
|---|---|---|---|
| Witness | PASS (vote 200) | FAIL (vote **404**) — tool admin-run | **PASS** (run chu_tri + vote 200) |
| M1 A vote | **200** | NOT RUN | **403** (đổi — đã chặn vote) |
| M1 A speech | **200** | NOT RUN | **200** (giữ) |
| M2 A Start/End | **200** | NOT RUN | **200** (giữ) |

Symptom vs 01/12: **một phần khác** (vote A đã 403) nhưng bug quyền theo dõi-only **vẫn còn** (speech + điều khiển).

## Probe

```bash
node --use-system-ca projects/HKG/probe-uq-a-vote-chair.cjs
```

Log: `run-8765-fix1.log` · Diag: `diag-8765.log` · `diag-8765-admin-only.log`

**ADO:** không đóng / không đổi state — khuyến nghị giữ **Ready For Test** / reopen theo quy trình QA (speech + Start/End sau ủy vẫn 200).

---

# Verify #8803 — REOPEN (FAIL)

**ADO:** [#8803](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8803)  
**Case:** `HKG_LT_8803` · L-166  
**Title:** Không mở được file PDF trên thư viện tài liệu  
**Môi trường:** `https://imeeting.ddns.net` (HKG stag) · `admin_A`  
**Ngày verify:** 2026-12-07 · **runId:** `202612071716`  
**Prior:** REOPEN 2026-12-03 (`verify-rft-p2-20261203/VERIFY-8803.*`)

## Kết luận

**Verdict: REOPEN** — lỗi vẫn tái hiện trên stag (1/1 lượt FAIL; không chạy ×3 vì FAIL once).

Mở `valid_pdf_1KB.pdf` tại **Thư viện cá nhân → Tài liệu của tôi** vẫn hiện viewer shell với thông báo: **«Không mở được tài liệu này.»** — không có nội dung PDF.

## Witness (TVT)

- `W.sfOpen` → gốc FileManager có **Thư viện cá nhân** + **Thư viện dùng chung** (PASS).

## Checks

| Check | Kết quả |
|---|---|
| Witness sfOpen / Thư viện cá nhân | PASS |
| Dùng/upload `valid_pdf_1KB.pdf` | PASS (`valid_pdf_1KB.pdf` đã có sẵn) |
| Không báo «Không mở được tài liệu này» | **FAIL** |
| Preview nội dung PDF | **FAIL** (shell viewer mở; content = thông báo lỗi) |

## Bằng chứng

- Case gốc: `evidence/8803/preview-run1-1796638602569.png` (`valid_pdf_1KB.pdf` · «Không mở được tài liệu này.»)
- Canary cùng session: `evidence/8803/preview-run1-1796638545688.png` (`T3-test.pdf` · cùng lỗi)

## Probe

```bash
node --use-system-ca projects/HKG/results/verify-rft-p2-20261207/probe-8803-pdf-lib.js
```

**ADO:** không đổi state trong lượt này — QA khuyến nghị **Reopen** / giữ **Ready For Test** cho dev.

---

# Verify #8822 — VERIFIED (PASS 3/3)

**ADO:** [#8822](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8822)  
**Case:** `HKG_LT_8822` · L-168  
**Title:** Không hiển thị nội dung biểu mẫu PDF khi mở chức năng thiết kế  
**Môi trường:** `https://imeeting.ddns.net` (HKG stag) · `admin_A`  
**Ngày verify:** 2026-12-07 · **runId:** `202612071829`  
**Pattern reuse:** nav `/admin/identity/dynamic-forms` từ `verify-rft-p2-20261203/probe-8821-pdf-template-picker.js`

## Kết luận

**Verdict: VERIFIED** — 3/3 lượt PASS (policy: PASS lần 1 → xác nhận thêm 2 lượt).

Biểu mẫu PDF **Họp định kỳ UBND xã** (`BM_GiayMoi_Hop_BanChiDao_CCHC.pdf`) → nút **Thiết kế** (`aria-label=Thiết kế`, gear) mở designer với **nội dung PDF hiện rõ** (GIẤY MỜI / placeholders `{{Tieu_De}}`…) + thanh trường bên trái. **Không** còn vùng thiết kế trắng như symptom #8822.

## Witness

- Login canary `admin_A` → authenticated · PASS ×3
- Màn Biểu mẫu `/admin/identity/dynamic-forms` load · PASS
- Xem trước (eye trên tệp trong Sửa) mở được shell viewer · PASS (media≥3)

## Checks (lượt 3)

| Check | Kết quả |
|---|---|
| Login canary admin_A | PASS |
| Mở màn Biểu mẫu | PASS |
| Có biểu mẫu PDF | PASS |
| Mở Xem trước | PASS |
| Xem trước có media PDF | PASS |
| Vùng thiết kế hiện PDF (không trắng) | PASS (`hasPdfText=true`, media=2) |

## Bằng chứng

- `evidence/8822/forms-list-run{1,2,3}-*.png`
- `evidence/8822/preview-run{1,2,3}-*.png`
- `evidence/8822/design-run{1,2,3}-*.png` (designer có GIẤY MỜI — không trắng)

## Probe

```bash
node --use-system-ca projects/HKG/results/verify-rft-p2-20261207/probe-8822-pdf-design.js
```

**ADO:** không đổi state trong lượt này — QA khuyến nghị chuyển **Done** khi PM duyệt.

---

# Verify #8832 — REOPEN (FAIL)

**ADO:** [#8832](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8832)  
**BUG-LIST:** L-158 · Case `HKG_MOI_40`  
**Title:** [Quản lý phiên họp] Danh sách cử/ủy quyền ĐV vẫn hiện người không thuộc đơn vị được mời  
**Môi trường:** `https://imeeting.ddns.net` (HKG stag) · `chu_tri` / `admin_A` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-07 · Devon (verify-bug)  
**Prior:** REOPEN 02/12 (`probe-8832-moi40-2026-12-02T04-14-11`)

## Kết luận

**Verdict: REOPEN** — witness PASS · case gốc **FAIL 1/1** (không chạy ×3).

Triệu chứng **giống** 02/12: drawer «Ủy quyền thay mặt cá nhân»; `hasInOu=true` · `hasOutsider=true` (D=`QA-AUTOTEST Khách mời` ∈ DV_08, không ∈ fixture ĐV X). Fix `2a84a2e55` chưa ăn trên đường đo case gốc / chưa thấy nút «Ủy quyền đại diện đơn vị».

## Runs

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_MOI_45` | **PASS** (`bellTruong=true calTruong=true`) | `results/probe-8832-moi40-2026-12-07T10-30-28` |
| Gốc #1 | `HKG_MOI_40` | **FAIL** (`noOutsider`) | cùng OUT |

**Actual gốc:** `status=4 hasInOu=true hasOutsider=true drawer="Ủy quyền thay mặt cá nhân" hits={"QA-AUTOTEST Thành viên":true,"QA-AUTOTEST Khách mời":true}`

## Evidence

- Recheck: `results/probe-8832-moi40-2026-12-07T10-30-28/evidence/HKG_MOI_40-drawer-*.png`
- Witness: `results/probe-8832-moi40-2026-12-07T10-30-28/evidence/HKG_MOI_45-lich-*.png`
- Prior FAIL: `results/probe-8832-moi40-2026-12-02T04-14-11`

## Automation

```bash
node --use-system-ca projects/HKG/probe-8832-moi40.js
```

**ADO:** không đổi state — khuyến nghị giữ **Ready For Test** / Reopen; lọc người ngoài ĐV trên drawer ủy quyền thay mặt vẫn FAIL.

---

# Verify #8833 — REOPEN (FAIL)

**ADO:** [#8833](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8833)  
**BUG-LIST:** L-159 · Case `HKG_MOI_44`  
**Title:** [Quản lý phiên họp] Chỉ mời Nhóm — Trưởng ĐV (không thuộc nhóm) vẫn nhận lịch/TB phiên  
**Môi trường:** `https://imeeting.ddns.net` (HKG stag) · `thanh_vien` / `chu_tri` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-07 · Devon (verify-bug)  
**Prior:** FAIL 03/12 (`wave3-d105-moi-gap-p1-rerun-2026-12-03T02-57-18`)

## Kết luận

**Verdict: REOPEN** — witness PASS · case gốc **FAIL 1/1** (không chạy ×3).

Triệu chứng **giống** 03/12: chỉ mời Nhóm Y (A=`thanh_vien` ∈ subset) → `calA=true` nhưng trưởng không ∈ Y vẫn `calTruong=true` · `bellTruong=true`.

## Runs

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness (gate trước) | `HKG_MOI_45` | **PASS** | `results/probe-8832-moi40-2026-12-07T10-30-28` (cùng ngày, trước batch gốc) |
| Witness (cùng batch) | `HKG_MOI_45` | **PASS** | `results/wave3-d105-moi-gap-p1-rerun-2026-12-07T10-32-06` |
| Gốc #1 | `HKG_MOI_44` | **FAIL** (`truongKhongMacDinh`) | cùng batch 10-32-06 |

**Actual gốc:** `calA=true calTruong=true bellTruong=true`

## Evidence

- Recheck: `results/wave3-d105-moi-gap-p1-rerun-2026-12-07T10-32-06/evidence/HKG_MOI_44/HKG_MOI_44__lich.png`
- Witness: `…/evidence/HKG_MOI_45/HKG_MOI_45__lich.png`
- Prior FAIL: `results/wave3-d105-moi-gap-p1-rerun-2026-12-03T02-57-18/evidence/HKG_MOI_44/`

## Automation

```bash
ONLY=HKG_MOI_45,HKG_MOI_44 node --use-system-ca projects/HKG/run-d105-moi-gap-p1.js
```

**ADO:** không đổi state — khuyến nghị giữ **Ready For Test** / Reopen; trưởng ngoài nhóm vẫn nhận lịch/TB.

---

# Verify #8834 — REOPEN (FAIL)

**ADO:** [#8834](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8834)  
**BUG-LIST:** L-160 · Case `HKG_MOI_47`  
**Title:** [Quản lý phiên họp] Gỡ thành viên khỏi Nhóm sau khi chỉ mời nhóm — người đó vẫn còn lịch phiên  
**Môi trường:** `https://imeeting.ddns.net` (HKG stag) · `thanh_vien` / `admin_A` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-07 · Devon (verify-bug)  
**Prior:** FAIL 03/12 (`wave3-d105-moi-gap-p1-rerun-2026-12-03T02-57-18`)

## Kết luận

**Verdict: REOPEN** — witness PASS · case gốc **FAIL 1/1** (không chạy ×3).

Triệu chứng **giống** 03/12: gỡ A khỏi nhóm nguồn (UI `saved`) → `calBefore=true` · `calAfter=true` (`afterGone=false`). A vẫn còn lịch sau khi không còn trong nhóm nguồn duy nhất.

## Runs

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_MOI_45` | **PASS** (`bellTruong=true calTruong=true`) | `results/wave3-d105-moi-gap-p1-rerun-2026-12-07T10-34-05` |
| Gốc #1 | `HKG_MOI_47` | **FAIL** (`afterGone`) | cùng OUT |

**Actual gốc:** `calBefore=true calAfter=true ui=saved`

## Evidence

- Recheck batch: `results/wave3-d105-moi-gap-p1-rerun-2026-12-07T10-34-05/` (+ witness lich)
- Prior FAIL: `results/wave3-d105-moi-gap-p1-rerun-2026-12-03T02-57-18/`

## Automation

```bash
ONLY=HKG_MOI_45,HKG_MOI_47 node --use-system-ca projects/HKG/run-d105-moi-gap-p1.js
```

**ADO:** không đổi state — khuyến nghị giữ **Ready For Test** / Reopen; gỡ TV khỏi nhóm nguồn chưa thu hồi lịch.

---

# Verify #8867 — VERIFIED

**ADO:** [#8867](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8867)  
**BUG-LIST:** L-172 · Case `HKG_LT_8867`  
**Title:** [Phiên họp] Hiển thị sai tên và ảnh đại diện người phát biểu – hiển thị thông tin của Chủ trì thay vì Thư ký  
**Môi trường:** `https://imeeting.ddns.net` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-07 · Devon (verify-bug)

## Kết luận

**Verdict: VERIFIED** — witness PASS · case gốc **PASS** (dòng phát biểu thu_ky hiện «QA-AUTOTEST Thư ký», không thay bằng Chủ trì).

| Bước | Kết quả |
|------|---------|
| Witness StartMeeting + join room | **PASS** · HTTP 200 · status=2 · joined |
| Gốc `HKG_LT_8867` (2 context: thu_ky + chu_tri) | **PASS** · feed item gắn `LT8867` hiện Thư ký |

## Evidence

- `probe-lt-p2-2026-12-07T11-24-12/evidence/WITNESS/`
- `probe-lt-p2-2026-12-07T11-24-12/evidence/HKG_LT_8867/HKG_LT_8867__thu_ky-feed.png` — 18:31 «QA-AUTOTEST Thư ký» + nội dung LT8867

## Automation

```bash
node --use-system-ca projects/HKG/results/verify-rft-p2-20261207/probe-lt-p2-8867-8880.cjs
```

**ADO:** không đổi state — giữ Ready For Test đến khi regression sạch.

---

# Verify #8870 — VERIFIED

**ADO:** [#8870](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8870)  
**BUG-LIST:** L-174 · Case `HKG_LT_8870`  
**Title:** [Phiên họp] Vẫn cho phép thêm/sửa nội dung phát biểu sau khi đã kết thúc phát biểu  
**Môi trường:** `https://imeeting.ddns.net` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-07 · Devon (verify-bug)

## Kết luận

**Verdict: VERIFIED** — witness PASS · sau **Kết thúc phát biểu** không còn nút +/Sửa trên item (`hasAddEdit=false`).

| Bước | Kết quả |
|------|---------|
| Witness StartMeeting + room | **PASS** |
| Gốc `HKG_LT_8870` | **PASS** · hasEnd=true · plus=false · edit=false |

## Evidence

- `probe-lt-retry-2026-12-07T11-39-02/evidence/HKG_LT_8870/HKG_LT_8870__after-end.png`

## Automation

```bash
node --use-system-ca projects/HKG/results/verify-rft-p2-20261207/probe-lt-p2-retry-8870-76-79.cjs
```

**ADO:** không đổi state.

---

# Verify #8872 — VERIFIED

**ADO:** [#8872](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8872)  
**BUG-LIST:** L-175 · Case `HKG_LT_8872`  
**Title:** [Biểu quyết] 403 khi Chủ trì (≠ người tạo phiếu) bắt đầu chạy phiếu  
**Môi trường:** `https://imeeting.ddns.net` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-07 · Devon (verify-bug)

## Kết luận

**Verdict: VERIFIED** — witness PASS · `chu_tri` `PUT /api/survey/run/:id` **HTTP 200** khi phiếu ops=`thu_ky` · survey → Processing.

| Bước | Kết quả |
|------|---------|
| Witness StartMeeting + room | **PASS** |
| Gốc `HKG_LT_8872` | **PASS** · HTTP 200 (không 403) |

## Evidence

- `probe-lt-p2-2026-12-07T11-24-12/evidence/HKG_LT_8872/`

## Automation

```bash
node --use-system-ca projects/HKG/results/verify-rft-p2-20261207/probe-lt-p2-8867-8880.cjs
```

**ADO:** không đổi state.

---

# Verify #8875 — VERIFIED

**ADO:** [#8875](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8875)  
**BUG-LIST:** L-177 · Case `HKG_LT_8875`  
**Title:** [Ủy quyền][Phiếu] B nhận ủy quyền từ A nhưng không chạy được phiếu (403)  
**Môi trường:** `https://imeeting.ddns.net` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-07 · Devon (verify-bug)

## Kết luận

**Verdict: VERIFIED** — witness PASS · A=`chu_tri` ủy → B=`nguoi_uy_quyen` Đồng ý → B `PUT /api/survey/run` **HTTP 200**.

| Bước | Kết quả |
|------|---------|
| Witness StartMeeting + room | **PASS** |
| Gốc `HKG_LT_8875` | **PASS** · B run HTTP 200 |

## Evidence

- `probe-lt-p2-2026-12-07T11-24-12/evidence/HKG_LT_8875/`

## Automation

```bash
node --use-system-ca projects/HKG/results/verify-rft-p2-20261207/probe-lt-p2-8867-8880.cjs
```

**ADO:** không đổi state.

---

# Verify #8876 — VERIFIED

**ADO:** [#8876](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8876)  
**BUG-LIST:** L-178 · Case `HKG_LT_8876`  
**Ngày:** 2026-12-08 · Devon (verify-bug)  
**Hệ:** `https://imeeting.ddns.net` · commit `b0158ee`

## Kết luận

**VERIFIED** — fixture nháp→Công bố đo được: survey **Draft → Active** khi phiên WAITING được Công bố (`meetSt=4` ANNOUNCED).

| Thử | Kết quả |
|-----|---------|
| Witness StartMeeting / gate | **PASS** |
| `HKG_LT_8876` | **PASS** ×3 — Draft→Active |

## Fixture / tool

Probe: `probe-lt-p2-retry-8876-79d.cjs`

- `seedDraft` → `POST /api/meeting-config` Status=0 (WAITING)
- `POST /api/survey` `status: Draft` + link SurveyIds qua Form `/config` intercept PUT
- Publish UI: Gửi duyệt → Công bố (`openMeetingEdit` ưu tiên `/config`)
- Assert OData survey Active

Evidence PASS: `probe-lt-retry4-2026-12-08T04-29-06`, `…T04-33-42`, `…T04-44-18`

## ADO

Không đóng / không đổi state — QA closeout.

---

# Verify #8879 — VERIFIED

**ADO:** [#8879](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8879)  
**BUG-LIST:** L-179 · Case `HKG_LT_8879`  
**Ngày:** 2026-12-08 · Devon (verify-bug)

## Kết luận

**VERIFIED** — sau tắt Đồng bộ, ACL picker đọc được options; **outsiders=0**, attendees hiện (opts=8). Không leak outsider vs thành phần phiên.

| Bước | Kết quả |
|------|---------|
| Witness | **PASS** |
| `HKG_LT_8879` | **PASS** ×3 — `opts=8 attendees=8 outsiders=0` |

## Tool

- Harden sync OFF trên `.meeting-doc-group-modal`
- Tree-select: expand switcher, đọc portal titles; **không** gõ `QA-AUTOTEST` trước (search → «Trống»)
- `w4-form.js` `options()` hỗ trợ tree-select portal

Evidence: `probe-lt-retry4-2026-12-08T04-41-25`, `…T04-44-18`, `…T04-48-57`

## ADO

Không đóng work item.

---

# Verify #8880 — VERIFIED

**ADO:** [#8880](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8880)  
**BUG-LIST:** L-180 · Case `HKG_LT_8880`  
**Title:** [Ủy quyền] A ủy quyền cho B chưa Đồng ý nhưng danh sách tham gia hiện 2× A  
**Môi trường:** `https://imeeting.ddns.net` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-07 · Devon (verify-bug)

## Kết luận

**Verdict: VERIFIED** — witness PASS · A=`thanh_vien` ủy B chưa Đồng ý → UI/API chỉ **1** dòng A (`countA=1` · `apiRowsA=1` · delegates=1).

| Bước | Kết quả |
|------|---------|
| Witness StartMeeting | **PASS** |
| Gốc `HKG_LT_8880` | **PASS** · không nhân đôi A |

## Evidence

- `probe-lt-p2-2026-12-07T11-24-12/evidence/HKG_LT_8880/`

## Automation

```bash
node --use-system-ca projects/HKG/results/verify-rft-p2-20261207/probe-lt-p2-8867-8880.cjs
```

**ADO:** không đổi state.

---

# Verify #8931 — REOPEN

**ADO:** [#8931](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8931)  
**L:** L-185 · OData Meetings lộ phiên Bản nháp (IDOR)  
**Hệ:** `https://imeeting.ddns.net` · 2026-12-07  
**Case gốc:** `HKG_DSP_85`

## Kết luận

**REOPEN** — chứng nhân PASS · case gốc **FAIL** giữ HTTP **200** leak tiêu đề (giống 03/12). Không đóng ADO.

| Bước | Kết quả |
|------|---------|
| Witness `HKG_PLQ_117` | **PASS** · HTTP 403 |
| Witness `HKG_DSP_86` | **BLOCKED** TOOL (fill timeout) |
| `HKG_DSP_85` ×1 | **FAIL** · HTTP 200 · dòng=1 · lộ tiêu đề=true |

> Không chạy ×3 — FAIL lần 1 đủ REOPEN.

## Đối chiếu actual

| Case | 03/12 | 07/12 | So sánh |
|------|-------|-------|---------|
| DSP_85 | HTTP 200 · dòng=1 · lộ tiêu đề=true | HTTP 200 · dòng=1 · lộ tiêu đề=true | **GIỐNG** |

## Evidence

- Witness + gốc: `projects/HKG/results/security-lane-2026-12-07T10-28-07`
- Folder verify: `projects/HKG/results/verify-rft-p2-20261207/`

---

# Verify #8934 — VERIFIED

**ADO:** [#8934](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8934)  
**L:** L-188 · thanh_vien lưu sơ đồ chỗ ngồi thiếu chặn quyền  
**Hệ:** `https://imeeting.ddns.net` · 2026-12-07  
**Case gốc:** `HKG_SDC_11`

## Kết luận

**VERIFIED** — witness PASS · case gốc **PASS 3/3** (HTTP 403). ADO không đóng (chờ regression).

| Bước | Kết quả |
|------|---------|
| Witness `HKG_MP_87` | **PASS** · HTTP 403 |
| Witness `HKG_PQ_45` | **PASS** · HTTP 403 |
| `HKG_SDC_11` ×3 | **PASS / PASS / PASS** · HTTP 403 |

## Đối chiếu actual

| Case | 03/12 | 07/12 | So sánh |
|------|-------|-------|---------|
| SDC_11 | HTTP 204 | HTTP 403 | **ĐỔI** (fix ăn) |

## Evidence

- Witness + run1: `projects/HKG/results/security-lane-rest-2026-12-07T10-31-38`
- run2: `projects/HKG/results/security-lane-rest-2026-12-07T10-33-35`
- run3: `projects/HKG/results/security-lane-rest-2026-12-07T10-37-01`

---

# Verify #8935 — VERIFIED

**ADO:** [#8935](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8935)  
**L:** L-189 · Sau logout Bearer cũ vẫn gọi OData Meetings  
**Hệ:** `https://imeeting.ddns.net` · 2026-12-07  
**Case gốc:** `HKG_DN_45`

## Kết luận

**VERIFIED** — witness PASS · case gốc **PASS 3/3** (HTTP 401). ADO không đóng.

| Bước | Kết quả |
|------|---------|
| Witness `HKG_MP_87` / `HKG_PQ_45` | **PASS** |
| `HKG_DN_45` ×3 | **PASS / PASS / PASS** · HTTP 401 hadToken=true |

## Đối chiếu actual

| Case | 03/12 | 07/12 | So sánh |
|------|-------|-------|---------|
| DN_45 | HTTP 200 hadToken=true | HTTP 401 hadToken=true | **ĐỔI** |

## Evidence

- run1–3: `security-lane-rest-2026-12-07T10-31-38` · `…T10-33-35` · `…T10-37-01`

---

# Verify #8936 — REOPEN

**ADO:** [#8936](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8936)  
**L:** L-190 · Upload .exe được API chấp nhận  
**Hệ:** `https://imeeting.ddns.net` · 2026-12-07  
**Case gốc:** `HKG_TVT_106`

## Kết luận

**REOPEN** — witness PASS · gốc **FAIL** HTTP **200** (giống 03/12).

| Bước | Kết quả |
|------|---------|
| Witness `HKG_MP_87` / `HKG_PQ_45` | **PASS** |
| `HKG_TVT_106` ×1 | **FAIL** · HTTP 200 |

## Đối chiếu actual

| Case | 03/12 | 07/12 | So sánh |
|------|-------|-------|---------|
| TVT_106 | HTTP 200 | HTTP 200 | **GIỐNG** |

## Evidence

- `projects/HKG/results/security-lane-rest-2026-12-07T10-31-38`

---

# Verify #8938 — VERIFIED

**ADO:** [#8938](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8938)  
**L:** L-192 · API không auth / Bearer giả không trả 401  
**Hệ:** `https://imeeting.ddns.net` · 2026-12-07  
**Case gốc:** `HKG_PQ_47,HKG_PQ_48,HKG_PQ_49,HKG_PQ_50`

## Kết luận

**VERIFIED** — witness PASS · cả 4 case **PASS 3/3** (HTTP 401). ADO không đóng.

| Bước | Kết quả |
|------|---------|
| Witness `HKG_MP_87` / `HKG_PQ_45` | **PASS** |
| PQ_47/48/50 ×3 | **PASS** · noAuth 401 · badBearer 401 |
| PQ_49 ×3 | **PASS** · 5 endpoint =401 |

## Đối chiếu actual

| Case | 03/12 | 07/12 | So sánh |
|------|-------|-------|---------|
| PQ_47/48/50 | noAuth/badBearer **405** | **401** | **ĐỔI** |
| PQ_49 | mixed 401/405/404 | all **401** | **ĐỔI** |

## Evidence

- run1–3: `…T10-31-38` · `…T10-33-35` · `…T10-37-01`

---

# Verify #8939 — VERIFIED

**ADO:** [#8939](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8939)  
**L:** L-193 · thanh_vien GET chi tiết mẫu phiếu IDOR  
**Hệ:** `https://imeeting.ddns.net` · 2026-12-07  
**Case gốc:** `HKG_MP_88`

## Kết luận

**VERIFIED** — witness PASS · gốc **PASS 3/3** (detail 403 · leak=false). ADO không đóng.

| Bước | Kết quả |
|------|---------|
| Witness `HKG_MP_87` | **PASS** · HTTP 403 |
| `HKG_MP_88` ×3 | **PASS / PASS / PASS** · list 405 detail 403 leak=false |

## Đối chiếu actual

| Case | 03/12 | 07/12 | So sánh |
|------|-------|-------|---------|
| MP_88 | list 405 detail **200** leak=true | detail **403** leak=false | **ĐỔI** |

## Evidence

- run1–3: `…T10-31-38` · `…T10-33-35` · `…T10-37-01`

---

# Verify #8943 — REOPEN

**ADO:** [#8943](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8943)  
**BUG-LIST:** L-194 · Case `HKG_UQ_31`  
**Title:** Sau Đồng ý + Bắt đầu phiên — người nhận không có «Tham gia phiên họp» / không vào phòng  
**Môi trường:** `https://imeeting.ddns.net` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-07 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN** — witness PASS · case gốc **FAIL** (1/1). ADO không đóng.

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_UQ_87` | **PASS** | `wave3-uq-rerun-2026-12-07T11-22-01` |
| Gốc #1 | `HKG_UQ_31` | **FAIL** — `coNutThamGia=false`, `vaoPhong=false` | `wave3-uq-rerun-2026-12-07T11-22-38` |

## So với FAIL 03/12

| | 03/12 | 07/12 |
|--|-------|-------|
| Actual | nút rỗng · url join=1 false | **giống** — `nút:  \| url có join=1: false` |
| Checks | coNutThamGia=false, vaoPhong=false | **giống** |

**Khác gì lần trước:** triệu chứng **giống**.

## Evidence

- Witness: `projects/HKG/results/wave3-uq-rerun-2026-12-07T11-22-01/evidence/HKG_UQ_87/`
- Gốc: `projects/HKG/results/wave3-uq-rerun-2026-12-07T11-22-38/evidence/HKG_UQ_31/`
- Prior: `projects/HKG/results/wave3-uq-rerun-2026-12-03T07-11-02/evidence/HKG_UQ_31/`

## Automation

```bash
ONLY=HKG_UQ_87 node --use-system-ca projects/HKG/run-wave3-uq.js
ONLY=HKG_UQ_31 node --use-system-ca projects/HKG/run-wave3-uq.js
```

**ADO:** không đổi state — giữ Ready For Test.

---

# Verify #8944 — REOPEN

**ADO:** [#8944](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8944)  
**L:** L-195 · Sau gỡ thành phần vẫn đọc chi tiết/tài liệu  
**Hệ:** `https://imeeting.ddns.net` · 2026-12-07  
**Case gốc:** `HKG_PQ_28`

## Kết luận

**REOPEN** — witness PASS · gốc **FAIL** after/docs HTTP **200** leak=true (giống 03/12).

| Bước | Kết quả |
|------|---------|
| Witness `HKG_MP_87` / `HKG_PQ_45` | **PASS** |
| `HKG_PQ_28` ×1 | **FAIL** · before=200 put=200 after=200 docs=200 leak=true |

## Đối chiếu actual

| Case | 03/12 | 07/12 | So sánh |
|------|-------|-------|---------|
| PQ_28 | after=200 docs=200 leak=true | same | **GIỐNG** |

## Evidence

- `projects/HKG/results/security-lane-rest-2026-12-07T10-31-38`

---

# Verify #8945 — VERIFIED

**ADO:** [#8945](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8945)  
**L:** L-196 · thanh_vien participant-roll-call thiếu chặn quyền  
**Hệ:** `https://imeeting.ddns.net` · 2026-12-07  
**Case gốc:** `HKG_PQ_37`

## Kết luận

**VERIFIED** — witness PASS · gốc **PASS 3/3** (HTTP 403). ADO không đóng.

| Bước | Kết quả |
|------|---------|
| Witness `HKG_MP_87` / `HKG_PQ_45` | **PASS** |
| `HKG_PQ_37` ×3 | **PASS / PASS / PASS** · roll-call HTTP 403 |

## Đối chiếu actual

| Case | 03/12 | 07/12 | So sánh |
|------|-------|-------|---------|
| PQ_37 | roll-call HTTP 200 | HTTP 403 | **ĐỔI** |

## Evidence

- run1–3: `…T10-31-38` · `…T10-33-35` · `…T10-37-01`

---

# Verify #8946 — VERIFIED

**ADO:** [#8946](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8946)  
**L:** L-197 · nguoi_uy_quyen GET document-topics ngoài thành phần  
**Hệ:** `https://imeeting.ddns.net` · 2026-12-07  
**Case gốc:** `HKG_PQ_62,HKG_PQ_63`

## Kết luận

**VERIFIED** — witness PASS · cả 2 case **PASS 3/3** (topics/cfg 403 · leak=false). ADO không đóng.

| Bước | Kết quả |
|------|---------|
| Witness `HKG_MP_87` / `HKG_PQ_45` | **PASS** |
| PQ_62/63 ×3 | **PASS** · topics=403 cfg=403 leak=false |

## Đối chiếu actual

| Case | 03/12 | 07/12 | So sánh |
|------|-------|-------|---------|
| PQ_62/63 | topics=200 cfg=403 leak=true | topics=403 cfg=403 leak=false | **ĐỔI** |

## Evidence

- run1–3: `…T10-31-38` · `…T10-33-35` · `…T10-37-01`

---

# Verify #8947 — REOPEN

**ADO:** [#8947](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8947)  
**BUG-LIST:** L-198 · Case `HKG_UQ_88`  
**Title:** Phân công nhiều TV ĐV — chọn 2 nhưng sau Lưu chỉ còn 1 ủy quyền  
**Môi trường:** `https://imeeting.ddns.net` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-07 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN** — witness PASS · case gốc **FAIL** (1/1). ADO không đóng.

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_UQ_91` | **PASS** | `wave3-d105-full-rerun-2026-12-07T11-30-03` |
| Gốc #1 | `HKG_UQ_88` | **FAIL** — `saved=false` (`delegated=true dl=1 calB=true`) | `wave3-d105-full-rerun-2026-12-07T11-31-44` |

## So với FAIL 03/12

| | 03/12 | 07/12 |
|--|-------|-------|
| Actual | delegated=true dl=1 calB=true | **giống** |
| Checks | saved=false | **giống** |

**Khác gì lần trước:** triệu chứng **giống** — chọn 2 nhưng GET delegates chỉ còn 1.

## Evidence

- Witness: `projects/HKG/results/wave3-d105-full-rerun-2026-12-07T11-30-03/evidence/HKG_UQ_91/`
- Gốc: `projects/HKG/results/wave3-d105-full-rerun-2026-12-07T11-31-44/evidence/HKG_UQ_88/`
- Prior: `projects/HKG/results/wave3-d105-full-rerun-2026-12-03T07-32-43/evidence/HKG_UQ_88/`

## Automation

```bash
ONLY=HKG_UQ_91 node --use-system-ca projects/HKG/run-d105-full.js
ONLY=HKG_UQ_88 node --use-system-ca projects/HKG/run-d105-full.js
```

**ADO:** không đổi state — giữ Ready For Test.

---

# Verify #8948 — VERIFIED

**ADO:** [#8948](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8948)  
**L:** L-199 · `HKG_PQ_30`  
**Ngày:** 2026-12-08

## Kết luận

**VERIFIED** — mở Sửa qua `/admin/meetings/{id}/config`, Hủy phiên → Status=CANCELLED, replay `attend-meeting` = **403** (PASS security).

| Lần | Out | Actual |
|-----|-----|--------|
| 1 | `security-lane-rest-2026-12-08T04-33-41` | replay=403 |
| 2 | `…T04-41-28` | replay=403 |
| 3 | `…T04-43-42` | replay=403 |

## Tool

`run-security-lane-rest.js` PQ_30: open `/config` trước; fallback Edit/Sửa/anticon-edit trên lưới.

## ADO

Không đóng.

---

# Verify #8951 — REOPEN

**ADO:** [#8951](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8951)  
**BUG-LIST:** L-200 · Case `HKG_QTP_103`  
**Title:** [Quản trị phiên] Ô tìm Thành phần: từ khóa không tồn tại vẫn còn dòng (không về 0)  
**Môi trường:** `https://imeeting.ddns.net` · commit `b0158ee` · bundle từ runner  
**Ngày verify:** 2026-12-07 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN** — witness PASS · case gốc **FAIL** (1/1). ADO không đóng.

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_QTP_101` | **PASS** | `w4-qtp-b-2026-12-07T11-13-43` |
| Gốc #1 | `HKG_QTP_103` | **FAIL** — tìm không tồn tại còn 4 dòng | `w4-qtp-b-2026-12-07T11-15-19` |

Ghi chú chứng nhân phụ: `HKG_QTP_106` FAIL · `HKG_QTP_102` FAIL (không dùng làm cổng; env-gate vẫn ĐẠT; `QTP_101` cùng module search PASS).

## So với FAIL 03/12

| | 03/12 | 07/12 |
|--|-------|-------|
| Actual | Tìm không tồn tại: 4 dòng; AND+vai trò+Chưa: 4 dòng | **giống** |
| Kỳ vọng | 0 dòng | 0 dòng |

**Khác gì lần trước:** triệu chứng **giống** — ô tìm không lọc về 0.

## Evidence

- Witness: `projects/HKG/results/w4-qtp-b-2026-12-07T11-13-43/evidence/HKG_QTP_101/`
- Gốc: `projects/HKG/results/w4-qtp-b-2026-12-07T11-15-19/evidence/HKG_QTP_103/`
- Prior: `projects/HKG/results/w4-qtp-b-2026-12-03T08-11-42/evidence/HKG_QTP_103/`

## Automation

```bash
ONLY=HKG_QTP_101 node --use-system-ca projects/HKG/run-w4-qtp-b.js
ONLY=HKG_QTP_103 node --use-system-ca projects/HKG/run-w4-qtp-b.js
```

**ADO:** không đổi state — giữ Ready For Test.

---

# Verify #8952 — REOPEN

**ADO:** [#8952](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8952)  
**BUG-LIST:** L-201 · Case `HKG_PLP_57b` *(confirmed)*  
**Title:** [Phiếu trong phiên] Hủy phiên khi phiếu Đang biểu quyết không cảnh báo / không «Đi đến màn phiếu»  
**Môi trường:** `https://imeeting.ddns.net` · commit `b0158ee`  
**Ngày verify:** 2026-12-07 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN** — witness PASS · case gốc **FAIL** (1/1). ADO không đóng.

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_PLP_59` | **PASS** (HTTP 403) | `security-lane-2026-12-07T11-17-25` |
| Gốc #1 | `HKG_PLP_57b` | **FAIL** — warn=false; nav=false | `probe-d108-retry-2026-12-07T11-19-13` |

## So với FAIL 03/12

| | 03/12 | 07/12 |
|--|-------|-------|
| warn / nav | false / false | **giống** |
| surveyStatus | Processing | Active |
| Dialog | Hủy phiên họp … Lý do hủy | giống pattern |

**Khác:** `surveyStatus` Processing → Active (vẫn đang chạy phiếu). **Giống:** không cảnh báo phiếu đang chạy; không «Đi đến màn phiếu».

## Evidence

- Witness: `projects/HKG/results/security-lane-2026-12-07T11-17-25/evidence/HKG_PLP_59/`
- Gốc: `projects/HKG/results/probe-d108-retry-2026-12-07T11-19-13/evidence/HKG_PLP_57b/`
- Prior: `projects/HKG/results/probe-d108-retry-2026-12-03T08-11-43/evidence/HKG_PLP_57b/`

## Automation

```bash
node --use-system-ca projects/HKG/run-security-lane-20261028.js HKG_PLP_59
node --use-system-ca projects/HKG/probe-d108-retry.js HKG_PLP_57b
```

**ADO:** không đổi state — giữ Ready For Test.

---

# Verify #8954 — REOPEN

**ADO:** [#8954](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8954)  
**BUG-LIST:** L-203 · Case `HKG_UQ_92`  
**Title:** Đổi trưởng giữa chừng — trưởng mới không mở được ủy quyền/phân công trên màn chờ  
**Môi trường:** `https://imeeting.ddns.net` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-07 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN** — witness PASS · case gốc **FAIL** (1/1). ADO không đóng.

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_UQ_91` | **PASS** | `wave3-d105-full-rerun-2026-12-07T11-30-03` |
| Gốc #1 | `HKG_UQ_92` | **FAIL** — `truongMoiThaoTac=false` (`changed=true` · `oldBlocked=true`) | `wave3-d105-full-rerun-2026-12-07T11-33-08` |

## So với FAIL 03/12

| | 03/12 | 07/12 |
|--|-------|-------|
| Actual | changed=true newOk=false oldBlocked=true headNewUser=QA_TV | **giống** |
| Checks | changed=true, truongMoiThaoTac=false, truongCuKhongDaiDien=true | **giống** |

**Khác gì lần trước:** triệu chứng **giống** — đổi trưởng OK; trưởng cũ bị chặn; trưởng mới không thao tác ủy quyền/phân công.

## Evidence

- Witness: `projects/HKG/results/wave3-d105-full-rerun-2026-12-07T11-30-03/evidence/HKG_UQ_91/`
- Gốc: `projects/HKG/results/wave3-d105-full-rerun-2026-12-07T11-33-08/evidence/HKG_UQ_92/`
- Prior: `projects/HKG/results/wave3-d105-full-rerun-2026-12-03T08-03-48/evidence/HKG_UQ_92/`

## Automation

```bash
ONLY=HKG_UQ_91 node --use-system-ca projects/HKG/run-d105-full.js
ONLY=HKG_UQ_92 node --use-system-ca projects/HKG/run-d105-full.js
```

**ADO:** không đổi state — giữ Ready For Test.

---

# Verify #8957 — VERIFIED

**ADO:** [#8957](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8957)  
**BUG-LIST:** L-206 · Case `HKG_TLT_118`  
**Title:** [Tài liệu phiên] Đồng bộ Bật: ho_tro thấy nhóm gốc nhưng không thấy file đã duyệt  
**Môi trường:** `https://imeeting.ddns.net` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-07 · Devon (verify-bug)

## Kết luận

**Verdict: VERIFIED** — witness PASS · case gốc **PASS 3/3**. ADO không đóng (chờ QA duyệt regression).

Lượt gốc 03/12: ho_tro **không** thấy file đã duyệt (`ho_tro thấy file đã duyệt=false`).  
Recheck 07/12: Đồng bộ Bật → ho_tro thấy «Tài liệu chung» + file đã duyệt.

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_TLC_117` | **PASS** | `full-tl-d102-2026-12-07T11-01-01` |
| Gốc #1 | `HKG_TLT_118` | **PASS** | `full-tl-d102-2026-12-07T11-02-15` |
| Gốc #2 | `HKG_TLT_118` | **PASS** | `full-tl-d102-2026-12-07T11-04-01` |
| Gốc #3 | `HKG_TLT_118` | **PASS** | `full-tl-d102-2026-12-07T11-05-47` |

## Evidence

- `projects/HKG/results/full-tl-d102-2026-12-07T11-02-15/evidence/HKG_TLT_118/`
- `projects/HKG/results/full-tl-d102-2026-12-07T11-04-01/evidence/HKG_TLT_118/`
- `projects/HKG/results/full-tl-d102-2026-12-07T11-05-47/evidence/HKG_TLT_118/`
- Prior FAIL: `projects/HKG/results/full-tl-d102-2026-12-03T07-38-01/evidence/HKG_TLT_118/`

## Automation

```bash
node --use-system-ca projects/HKG/run-full-tl-d102.cjs HKG_TLC_117
node --use-system-ca projects/HKG/run-full-tl-d102.cjs TLT_118
```

## Đề xuất regression (chờ QA chọn)

| Vòng | Case | Lý do |
|------|------|-------|
| 1 | `HKG_TLT_132` | Cùng sync nhóm / quyền xem file (#8958) |
| 1 | `HKG_TLT_117` | Cấu hình người truy cập nhóm |
| 2 | `HKG_TLC_130` / `HKG_TLC_135` | Cấu hình nhóm + đồng bộ |
| 3 | Happy path tài liệu phiên đã duyệt | Luồng xem file xuyên vai |

**ADO:** không đổi state — giữ Ready For Test đến khi regression sạch.

---

# Verify #8958 — VERIFIED

**ADO:** [#8958](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8958)  
**BUG-LIST:** L-207 · `HKG_TLT_132`  
**Ngày:** 2026-12-08

## Kết luận

**VERIFIED** — L-207 Mong đợi: chu_tri / thu_ky / admin_A *(và quan_tri nếu mở được)*. Ba vai chính **PASS ×3**. `quan_tri` no-menu → **out-of-scope soft** (tool note), không BLOCKED grade.

| Lần | Out |
|-----|-----|
| 1 | `full-tl-d102-2026-12-08T04-29-06` |
| 2 | `full-tl-d102-2026-12-08T04-39-11` |
| 3 | `full-tl-d102-2026-12-08T04-41-29` |

## Tool / scope

`run-full-tl-d102.cjs` `HKG_TLT_132`: `quan_tri` → `softNotes` only; grade theo chu_tri/thu_ky/admin checks.

## ADO

Không đóng.

---

# Verify #9003 — REOPEN

**ADO:** [#9003](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9003)  
**BUG-LIST:** L-208 · Case `HKG_DBP_81`  
**Title:** [Diễn biến] Tab đang sửa không được báo tải lại khi tab kia đã xóa diễn biến (toast Rejected)  
**Môi trường:** `https://imeeting.ddns.net` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-07 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN** — witness PASS · case gốc **FAIL** (1/1; dừng vì FAIL). ADO không đóng.

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_DBP_61` | **PASS** | `wave3-db-rerun-2026-12-07T10-30-11` |
| Gốc #1 | `HKG_DBP_81` | **FAIL** — `baoReload=false` | `wave3-db-rerun-2026-12-07T10-36-49` |

## So với FAIL 03/12

| | 03/12 | 07/12 |
|--|-------|-------|
| Check | `baoReload=false`, `khong5xx=true` | giống |
| Actual | thu_ky vẫn thấy; toast «Rejected» | thu_ky vẫn thấy; toast «không» |
| Bundle | `app-D2NDhJPC.js` | `app-c-zdO4bH.js` |

**Khác:** toast «Rejected» → không còn toast (chữ «không»). **Giống:** thu_ky vẫn thấy diễn biến sau khi chu_tri xóa; không báo tải lại (`baoReload`).

## Evidence

- Witness: `projects/HKG/results/wave3-db-rerun-2026-12-07T10-30-11/evidence/HKG_DBP_61/`
- Gốc: `projects/HKG/results/wave3-db-rerun-2026-12-07T10-36-49/evidence/HKG_DBP_81/HKG_DBP_81__thu-ky.png`
- Prior: `projects/HKG/results/wave3-db-rerun-2026-12-03T11-49-08/evidence/HKG_DBP_81/`

## Automation

```bash
ONLY=HKG_DBP_61 node --use-system-ca projects/HKG/run-wave3-db.js
ONLY=HKG_DBP_81 node --use-system-ca projects/HKG/run-wave3-db.js
```

**ADO:** không đổi state — giữ Ready For Test.

---

# Verify #9007 — REOPEN

**ADO:** [#9007](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9007)  
**BUG-LIST:** L-212 · Case `HKG_DHP_61`  
**Title:** [Điểm danh] Sau Kết thúc điểm danh, chủ trì vẫn điểm danh hộ được  
**Môi trường:** `https://imeeting.ddns.net` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-07 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN** — witness PASS · case gốc **FAIL** (1/1). ADO không đóng.

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_DHP_49` | **PASS** | `wave3-dh-team-rerun-2026-12-07T10-43-46` |
| Gốc #1 | `HKG_DHP_61` | **FAIL** — `khongDiemDanhHo=false` | `wave3-dh-team-rerun-2026-12-07T10-51-53` |

## So với FAIL 03/12

| | 03/12 | 07/12 |
|--|-------|-------|
| Check | `khongDiemDanhHo=false` | giống |
| Actual | điểm danh hộ: bấm được (FAIL) | cùng triệu chứng (điểm danh hộ vẫn bấm được) |
| Bundle | `app-D2NDhJPC.js` | `app-c-zdO4bH.js` |

**Khác gì lần trước:** triệu chứng **giống** — sau Kết thúc điểm danh, chu_tri vẫn điểm danh hộ được.

## Evidence

- Witness: `projects/HKG/results/wave3-dh-team-rerun-2026-12-07T10-43-46/evidence/HKG_DHP_49/`
- Gốc: `projects/HKG/results/wave3-dh-team-rerun-2026-12-07T10-51-53/evidence/HKG_DHP_61/HKG_DHP_61__sau.png`
- Prior: `projects/HKG/results/wave3-dh-team-rerun-2026-12-03T12-33-12/evidence/HKG_DHP_61/`

## Automation

```bash
ONLY=HKG_DHP_49 GROUP=T1 node --use-system-ca projects/HKG/run-wave3-dh-team.js
ONLY=HKG_DHP_61 GROUP=T1 node --use-system-ca projects/HKG/run-wave3-dh-team.js
```

**ADO:** không đổi state — giữ Ready For Test.

---

# Verify #9012 — REOPEN (FAIL một phần)

**ADO:** [#9012](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9012)  
**BUG-LIST:** L-214 · Case `HKG_GME_126`, `HKG_GME_129`, `HKG_GME_132`, `HKG_GME_133`  
**Title:** [Email] RTE: cỡ chữ / căn lề·thụt / Undo-Redo / chèn ảnh không hiệu lực  
**Môi trường:** `https://imeeting.ddns.net` (HKG stag) · `admin_A` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-07 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN** — witness PASS · cluster gốc **chưa sạch** (126/129/133 FAIL; 132 PASS).

| Case | Gốc 03/12 | Recheck 07/12 | So sánh |
|------|-----------|---------------|---------|
| `HKG_GME_126` | cỡ 20 chọn=false; HTML không cỡ 20 | chọn Arial+cỡ 20 = true; HTML **không** có cỡ 20 trên chữ mới (`font-size:20pt` chỉ «Đoạn cũ») | **FAIL** — vẫn lệch cỡ trên đoạn mới |
| `HKG_GME_129` | không thấy/không chọn căn lề; không margin-left | phải chọn=false; giữa/hai bên/trái «không thấy hộp»; thụt không margin-left | **FAIL** — giống gốc |
| `HKG_GME_132` | Undo/Redo nút+Ctrl không đổi (còn B sau Undo) | Undo/Redo nút + Ctrl+Z/Y **đúng** | **PASS** — đã fix |
| `HKG_GME_133` | chèn 0 ảnh; HTML `<p><br></p>` | chèn 0 ảnh; HTML `<p><br></p>` | **FAIL** — giống gốc |

> `HKG_GME_133` **không** nằm trong `run-wave6-gme-p2b.js` (BUG-LIST ghi nhầm runner). Đo bằng `probe-d112-115.js` (cùng chỗ đo 03/12).

## Runs

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_GME_141` | **PASS** | `w6-gme-p2b-2026-12-07T10-20-09` |
| Gốc | `HKG_GME_126` | **FAIL** | `w6-gme-p2b-2026-12-07T10-32-55` |
| Gốc | `HKG_GME_129` | **FAIL** | `w6-gme-p2b-2026-12-07T10-32-55` |
| Gốc | `HKG_GME_132` | **PASS** | `w6-gme-p2b-2026-12-07T10-32-55` |
| Gốc | `HKG_GME_133` | **FAIL** | `probe-d112-115-2026-12-07T10-34-54` |

## Evidence

- `projects/HKG/results/w6-gme-p2b-2026-12-07T10-32-55/evidence/HKG_GME_126/`
- `projects/HKG/results/w6-gme-p2b-2026-12-07T10-32-55/evidence/HKG_GME_129/`
- `projects/HKG/results/w6-gme-p2b-2026-12-07T10-32-55/evidence/HKG_GME_132/`
- `projects/HKG/results/probe-d112-115-2026-12-07T10-34-54/evidence/HKG_GME_133/`
- Witness: `projects/HKG/results/w6-gme-p2b-2026-12-07T10-20-09`
- Prior: `projects/HKG/results/w6-gme-p2b-2026-12-03T13-56-23` · `probe-d112-115-2026-12-03T13-16-40`

## Automation

```bash
node --use-system-ca projects/HKG/run-wave6-gme-p2b.js HKG_GME_126,HKG_GME_129,HKG_GME_132
node --use-system-ca projects/HKG/probe-d112-115.js HKG_GME_133
```

**ADO:** không đổi state — khuyến nghị **Reopen** / giữ Ready For Test; Undo/Redo đã ổn, còn cỡ chữ / căn lề·thụt / chèn ảnh.

---

# Verify #9016 — REOPEN (FAIL)

**ADO:** [#9016](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9016)  
**BUG-LIST:** L-218 · Case `HKG_GME_36`  
**Title:** [Giấy mời] Tên ký tự đặc biệt hiện đúng rồi Lưu / mở lại mất dòng  
**Môi trường:** `https://imeeting.ddns.net` (HKG stag) · `admin_A` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-07 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN** — witness PASS · case gốc **FAIL 1/1** (không chạy ×3).

Triệu chứng **giống** lượt gốc 03/12: bảng lần 1 literal=true (tên có `01/2026`, `Đợt 2`, `&`); Lưu toast rỗng/`|`; mở lại literal=false n=0 (mất dòng giấy mời).

> Lượt đầu (`T10-27-41`) BLOCKED TOOL — popup trùng phòng + reopen flaky (`FEATURE: form không còn nút/vùng giấy mời (tabs: )`). Đo lại `T10-31-02` = FAIL sạch, cùng actual gốc.

## Runs

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_GME_141` | **PASS** | `w6-gme-p2b-2026-12-07T10-20-09` |
| Gốc #1 (flaky) | `HKG_GME_36` | BLOCKED TOOL | `probe-d110-111-2026-12-07T10-27-41` |
| Gốc #2 | `HKG_GME_36` | **FAIL** | `probe-d110-111-2026-12-07T10-31-02` |

**Actual:** `Bảng lần1 literal=true; Lưu toast«|»; mở lại literal=false n=0 «»; tệp«».`

## Evidence

- Recheck FAIL: `projects/HKG/results/probe-d110-111-2026-12-07T10-31-02/evidence/HKG_GME_36/` (`sau-doi-ten`, `sau-luu-phien`, `mo-lai`, `tai-xuong`)
- Witness: `projects/HKG/results/w6-gme-p2b-2026-12-07T10-20-09`
- Prior FAIL: `projects/HKG/results/probe-d110-111-2026-12-03T12-50-03/evidence/HKG_GME_36/`

## Automation

```bash
node --use-system-ca projects/HKG/probe-d110-111.js HKG_GME_36
```

**ADO:** không đổi state — khuyến nghị **Reopen** / giữ Ready For Test; fix chưa đạt trên stag (mất dòng GM sau Lưu + mở lại).

---

# Verify #9018 — REOPEN (FAIL)

**ADO:** [#9018](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9018)  
**BUG-LIST:** L-220 · Case `HKG_GME_92`  
**Title:** [Giấy mời] Màn chờ: «Tải giấy mời» không tải được tệp  
**Môi trường:** `https://imeeting.ddns.net` (HKG stag) · `admin_A` / `thanh_vien` · commit `b0158ee` · bundle `app-n7FQ5YyX.js`  
**Ngày verify:** 2026-12-07 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN** — witness PASS · case gốc **FAIL 1/1** (không chạy ×3).

Triệu chứng **giống** lượt gốc 03/12: Lưu thành công; màn chờ `thanh_vien` thấy giấy mời; bấm tải → **không có download event** (`«không tải được»`); mở được nội dung = false.

Khác nhẹ UI: màn chờ hiện dòng `QA-AUTOTEST GME_92 … GM.docx` kèm icon Xem/Tải (không còn trống mục giấy mời) — nhưng **Tải vẫn không phát sinh file**.

## Runs

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_GME_141` | **PASS** | `w6-gme-p2b-2026-12-07T10-20-09` |
| Gốc #1 | `HKG_GME_92` | **FAIL** | `w6-gme-p2-2026-12-07T10-20-48` |

**Actual:** `Lưu «Cập nhật phiên họp thành công»; tải từ màn chờ: «không tải được» (kỳ vọng «QA-AUTOTEST GME_92 202612071720 GM.docx»); mở được và có nội dung đúng = false.`

## Evidence

- Recheck: `projects/HKG/results/w6-gme-p2-2026-12-07T10-20-48/evidence/HKG_GME_92/HKG_GME_92__buoc5-man-cho.png`
- Witness: `projects/HKG/results/w6-gme-p2b-2026-12-07T10-20-09`
- Prior FAIL: `projects/HKG/results/w6-gme-p2-2026-12-03T13-35-54/evidence/HKG_GME_92/HKG_GME_92__buoc5-man-cho.png`

## Automation

```bash
node --use-system-ca projects/HKG/run-wave6-gme-p2.js HKG_GME_92
```

**ADO:** không đổi state — khuyến nghị **Reopen** / giữ Ready For Test; fix chưa đạt trên stag (download từ màn chờ).

---

# Verify #9021 — VERIFIED

**ADO:** [#9021](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9021)  
**BUG-LIST:** L-221 · Case `HKG_GME_61`  
**Title:** [Giấy mời] Nhận tệp .docx 0 byte vào danh sách giấy mời  
**Môi trường:** `https://imeeting.ddns.net` (HKG stag) · `admin_A` · commit `b0158ee` · bundle `app-n7FQ5YyX.js`  
**Ngày verify:** 2026-12-07 · Devon (verify-bug)

## Kết luận

**Verdict: VERIFIED** — witness PASS · case gốc **PASS 3/3**. ADO không đóng (chờ QA duyệt regression).

Lượt gốc 04/12: **NHẬN → 1 dòng** trên Danh sách giấy mời.  
Recheck 07/12: UI **CHẶN** toast «Tệp … không hợp lệ (dung lượng 0 byte)» · bảng **0 dòng**.

> Lượt đo đầu (T10-19-27) ghi FAIL do dụng cụ chỉ nhận toast «Không đúng định dạng» → `added:true` giả. Vá `w6-gme-p2-lib.js` `addFile` (nhận «không hợp lệ» / «0 byte») rồi đo lại ×3 = PASS. Ảnh T10-19-27 đã thấy toast chặn + bảng rỗng.

## Runs

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_GME_141` | **PASS** | `w6-gme-p2b-2026-12-07T10-18-46` |
| Gốc #1 | `HKG_GME_61` | **PASS** — CHẶN 0 byte | `w6-gme-p2-2026-12-07T10-23-49` |
| Gốc #2 | `HKG_GME_61` | **PASS** — CHẶN 0 byte | `w6-gme-p2-2026-12-07T10-24-23` |
| Gốc #3 | `HKG_GME_61` | **PASS** — CHẶN 0 byte | `w6-gme-p2-2026-12-07T10-24-56` |

## Evidence

- `projects/HKG/results/w6-gme-p2-2026-12-07T10-23-49/evidence/HKG_GME_61/HKG_GME_61__buoc3-ket-qua.png`
- `projects/HKG/results/w6-gme-p2-2026-12-07T10-24-23/evidence/HKG_GME_61/HKG_GME_61__buoc3-ket-qua.png`
- `projects/HKG/results/w6-gme-p2-2026-12-07T10-24-56/evidence/HKG_GME_61/HKG_GME_61__buoc3-ket-qua.png`
- Witness: `projects/HKG/results/w6-gme-p2b-2026-12-07T10-18-46`
- Prior FAIL: `projects/HKG/results/w6-gme-p2-2026-12-04T06-15-55`

## Automation

```bash
node --use-system-ca projects/HKG/run-wave6-gme-p2b.js HKG_GME_141
node --use-system-ca projects/HKG/run-wave6-gme-p2.js HKG_GME_61
```

## Đề xuất regression (chờ QA chọn)

| Vòng | Case | Lý do |
|------|------|-------|
| 1 | `HKG_GME_60` | Cùng D-97 — chặn nội dung .exe đổi đuôi |
| 1 | `HKG_GME_50` / upload hợp lệ .docx | Không siết nhầm file hợp lệ |
| 2 | `HKG_GME_58` | Đuôi hoa .PDF vẫn nhận |
| 3 | `HKG_GME_08` / `HKG_GME_10` | Happy path bảng giấy mời |

**ADO:** không đổi state — khuyến nghị giữ Ready For Test đến khi regression sạch rồi mới Done.

---
