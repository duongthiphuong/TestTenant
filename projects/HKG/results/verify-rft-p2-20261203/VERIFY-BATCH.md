# VERIFY BATCH — verify-rft-p2-20261203

Gộp từ 5 file VERIFY-*.md

---

# Verify #8535 — VERIFIED

**ADO:** [#8535](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8535)  
**Case:** `HKG_TSP_82` · D-72 mỗi phiên 1 Chủ trì  
**Hệ:** `https://imeeting.ddns.net` · 2026-12-03

## Kết luận

**VERIFIED** — witness PASS · case gốc **PASS 3/3**. Chưa Done (chờ regression).

| Bước | Kết quả |
|------|---------|
| Witness `HKG_TSP_01` | **PASS** (sau vá footer Revamp) |
| `HKG_TSP_82` ×3 | **PASS / PASS / PASS** |

## Đo

Trên UI Revamp: mở **Chi tiết thành phần tham dự** → đúng **1** dòng Vai trò «Chủ trì»; không checkbox multi. Không còn `#id-meeting-chair`.

## Evidence

- `w2-p1-2026-12-03T03-10-29` (witness)
- `w2-p1-2026-12-03T03-38-30` · `T03-42-52` · `T03-47-21`

## Đề xuất regression (chờ QA chọn)

| Vòng | Case | Lý do |
|------|------|-------|
| 1 | `HKG_TSP_88` | Ô Thư ký nhiều người (đối chứng không bị siết nhầm) |
| 1 | `HKG_LT_8728` / panel chọn Chủ trì single | Cùng control thành phần |
| 2 | Tạo phiên từ loại có Chủ trì mặc định | Prefill 1 Chủ trì |
| 3 | `HKG_TSP_01` smoke form tạo mới | Chrome footer/tabs |

---

# Verify #8703 — BLOCKED (TOOL / App)

**ADO:** [#8703](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8703)  
**Title:** [HKG][App] UI lịch/Phiên họp lệch Revamp mobile (nav, card, filter, FAB) — QA 17/11  
**State khi lấy query:** Ready For Test · Priority 2 · Assigned Phuong  
**Ngày:** 2026-12-03

## Kết luận lượt này

**BLOCKED TOOL** — không verify được trong lane web automation.

- Scope ticket: **App Android** trên MuMu (`com.qc.vpso.ecabinet`), đối chiếu mockup Revamp mobile.
- Không gộp với web #8702.
- Môi trường verify hiện tại của session: Playwright web `imeeting.ddns.net` — không có emulator MuMu / APK attach trong lượt này.

## Việc cần QA làm tay

1. Mở App trên MuMu (cùng build đã deploy fix).
2. Đối chiếu bottom nav 4 tab: Phiên họp · Tài liệu · Thông báo · Cá nhân.
3. Header «Lịch phiên họp», filter ô vuông, card tag loại, chip danh sách, FAB +.
4. Chụp evidence → comment ADO / đóng Done nếu khớp.

## Regression đề xuất (khi App PASS)

- Vòng 1: màn lịch Tháng/Tuần/Ngày + danh sách phiên + chi tiết.
- Không thay bằng verify web #8702.

---

# Verify #8724 — REOPEN

**ADO:** [#8724](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8724)  
**Title:** [Tài liệu phiên] Nhóm: tên khoảng trắng · xóa nhóm còn file ở gốc · thiếu ô chuẩn bị chung (L-144)  
**Scope:** `HKG_TLT_115`, `HKG_TLT_119`, `HKG_TLC_116` · runner `projects/HKG/run-full-tl-d102.cjs`  
**Ngày:** 2026-12-03 · **Hệ:** `https://imeeting.ddns.net` · commit `d9d803e` · bundle `app-D2NDhJPC.js`

## Kết luận

**REOPEN** — chứng nhân PASS nhưng cả 3 case phạm vi **chưa PASS** ở vòng 1; dừng theo protocol (không chạy ×3).

| Bước | Kết quả |
|------|---------|
| Witness `HKG_TLC_117` | **PASS** |
| Scope batch (lần 1) | **FAIL** `TLT_115`, **FAIL** `TLT_119`, **BLOCKED** `TLC_116` |
| Scope batch (lần 2–3) | **NOT RUN** |

## Witness — `HKG_TLC_117`

- **Lệnh:** `node --use-system-ca projects/HKG/run-full-tl-d102.cjs HKG_TLC_117`
- **Kết quả:** PASS — Thấy ô người duyệt; khóa=null
- **Output:** `projects/HKG/results/full-tl-d102-2026-12-03T03-04-46/`

## Case phạm vi

### `HKG_TLT_115` — REOPEN

- **FAIL (1/1):** Còn input tên nhóm toàn khoảng trắng (check «chặn tên khoảng trắng» = false)
- **Evidence:** `full-tl-d102-2026-12-03T03-06-23/evidence/HKG_TLT_115/HKG_TLT_115__sau.png`

### `HKG_TLT_119` — REOPEN

- **FAIL (1/1):** Xóa nhóm Mat — nhóm mất nhưng file không về đúng kỳ vọng D-102 (vẫn lỗi «nhóm Mat đã mất» / «file không về nhóm gốc»)
- **Evidence:** `.../evidence/HKG_TLT_119/HKG_TLT_119__sau-xoa.png`

### `HKG_TLC_116` — REOPEN

- **BLOCKED (1/1):** Không mở được ô «Cá nhân/Đơn vị chuẩn bị» (select không visible, timeout 30s) — khớp triệu chứng thiếu ô chuẩn bị
- **Evidence:** `.../evidence/HKG_TLC_116/HKG_TLC_116__err.png`

**Batch output:** `projects/HKG/results/full-tl-d102-2026-12-03T03-06-23/`

## ADO

- **Không** chuyển sang Done / Verified.
- **Khuyến nghị QA:** giữ **Ready For Test** hoặc **Reopen** tùy quy trình team; fix chưa được chứng minh trên scope L-144.

---

# Verify #8803 — REOPEN (FAIL)

**ADO:** [#8803](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8803)  
**Case:** `HKG_LT_8803`  
**Title:** Không mở được file PDF trên thư viện tài liệu  
**Môi trường:** `https://imeeting.ddns.net` (HKG stag) · `admin_A`  
**Ngày verify:** 2026-12-03 · **runId:** `202612031005`

## Kết luận

**Verdict: REOPEN** — lỗi vẫn tái hiện trên stag (1/1 lượt FAIL).

Mở `valid_pdf_1KB.pdf` tại **Thư viện cá nhân → Tài liệu của tôi** vẫn hiện toast/modal: **«Không mở được tài liệu này.»** — không có preview nội dung PDF.

## Witness (TVT)

- `W.sfOpen` → gốc FileManager có **Thư viện cá nhân** + **Thư viện dùng chung** (PASS).

## Checks

| Check | Kết quả |
|---|---|
| Upload/dùng PDF hợp lệ | PASS (`valid_pdf_1KB.pdf`) |
| Không báo «Không mở được tài liệu này» | **FAIL** |
| Viewer PDF | Không (chỉ shell modal + thông báo lỗi) |

## Bằng chứng

- `evidence/8803/preview-1796267158169.png`

## Probe

```bash
node --use-system-ca projects/HKG/results/verify-rft-p2-20261203/probe-8803-pdf-lib.js
```

**ADO:** không đổi state trong lượt này — QA khuyến nghị **Reopen** / giữ **Ready For Test** cho dev.

---

# Verify #8821 — PASS (Done candidate)

**ADO:** [#8821](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8821)  
**Case:** `HKG_LT_8821`  
**Title:** Không hiển thị biểu mẫu PDF khi tạo giấy mời từ biểu mẫu  
**Môi trường:** `https://imeeting.ddns.net` (HKG stag) · `admin_A`  
**Ngày verify:** 2026-12-03 · **runId:** `202612031009`–`202612031010`

## Kết luận

**Verdict: PASS** — 3/3 lượt probe ổn định (policy: PASS lần 1 → xác nhận thêm 2 lượt).

Khi admin có biểu mẫu **Loại mẫu = PDF** (8 dòng, gồm Giấy mời), picker **«Chọn biểu mẫu giấy mời»** (mở qua **Tạo mới từ biểu mẫu** trên form phiên Công bố) hiển thị các dòng **`.pdf`** (vd. `BM_GiayMoi_Hop_BanChiDao_CCHC.pdf`), không còn chỉ Word.

## Bước đã chạy

1. `/admin/identity/dynamic-forms` — đếm 11 biểu mẫu; **8 PDF**, **3 Word** (cột Loại mẫu).
2. Sửa phiên QA (`QA-AUTOTEST …`) → **Tạo mới từ biểu mẫu** → đọc danh sách picker.

## Bằng chứng

- `evidence/8821/admin-forms-1796267463474.png`
- `evidence/8821/picker-1796267485580.png` (lượt 3/3)

## Probe

```bash
node --use-system-ca projects/HKG/results/verify-rft-p2-20261203/probe-8821-pdf-template-picker.js
```

**ADO:** không đổi state — QA khuyến nghị chuyển **Done** khi PM duyệt.

---
