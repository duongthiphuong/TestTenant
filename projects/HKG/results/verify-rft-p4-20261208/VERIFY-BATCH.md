# VERIFY BATCH — verify-rft-p4-20261208

Gộp từ 15 file VERIFY-*.md

---

# Verify #4280 — BLOCKED

**ADO:** [#4280](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/4280)  
**BUG-LIST:** (không có mục / thiếu Case ID)  
**Ngày verify:** 2026-12-08 · Devon (verify-bug)

## Kết luận

**Verdict: BLOCKED** — MISSING BUG-LIST · không có Case ID gốc → Phase 0 BLOCKED

Không chạy chứng nhân / case gốc. Không đóng ADO.

---

# Verify #4702 — BLOCKED

**ADO:** [#4702](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/4702)  
**BUG-LIST:** (không có mục / thiếu Case ID)  
**Ngày verify:** 2026-12-08 · Devon (verify-bug)

## Kết luận

**Verdict: BLOCKED** — MISSING BUG-LIST · không có Case ID gốc → Phase 0 BLOCKED

Không chạy chứng nhân / case gốc. Không đóng ADO.

---

# Verify #4727 — BLOCKED

**ADO:** [#4727](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/4727)  
**BUG-LIST:** (không có mục / thiếu Case ID)  
**Ngày verify:** 2026-12-08 · Devon (verify-bug)

## Kết luận

**Verdict: BLOCKED** — MISSING BUG-LIST · không có Case ID gốc → Phase 0 BLOCKED

Không chạy chứng nhân / case gốc. Không đóng ADO.

---

# Verify #4728 — BLOCKED

**ADO:** [#4728](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/4728)  
**BUG-LIST:** (không có mục / thiếu Case ID)  
**Ngày verify:** 2026-12-08 · Devon (verify-bug)

## Kết luận

**Verdict: BLOCKED** — MISSING BUG-LIST · không có Case ID gốc → Phase 0 BLOCKED

Không chạy chứng nhân / case gốc. Không đóng ADO.

---

# Verify #4758 — BLOCKED

**ADO:** [#4758](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/4758)  
**BUG-LIST:** (không có mục / thiếu Case ID)  
**Ngày verify:** 2026-12-08 · Devon (verify-bug)

## Kết luận

**Verdict: BLOCKED** — MISSING BUG-LIST · không có Case ID gốc → Phase 0 BLOCKED

Không chạy chứng nhân / case gốc. Không đóng ADO.

---

# Verify #7988 — BLOCKED

**ADO:** [#7988](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/7988)  
**BUG-LIST:** L-130  
**Ngày verify:** 2026-12-08 · Devon (verify-bug)

## Kết luận

**Verdict: BLOCKED** — BUG-LIST L-130 không gắn Case ID → Phase 0 BLOCKED (không dựng lại case từ mô tả)

Không chạy chứng nhân / case gốc. Không đóng ADO.

---

# Verify #8001 — BLOCKED

**ADO:** [#8001](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8001)  
**BUG-LIST:** L-133  
**Ngày verify:** 2026-12-08 · Devon (verify-bug)

## Kết luận

**Verdict: BLOCKED** — BUG-LIST L-133 không gắn Case ID → Phase 0 BLOCKED

Không chạy chứng nhân / case gốc. Không đóng ADO.

---

# Verify #8003 — BLOCKED

**ADO:** [#8003](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8003)  
**BUG-LIST:** L-134  
**Ngày verify:** 2026-12-08 · Devon (verify-bug)

## Kết luận

**Verdict: BLOCKED** — BUG-LIST L-134 không gắn Case ID → Phase 0 BLOCKED

Không chạy chứng nhân / case gốc. Không đóng ADO.

---

# Verify #8005 — VERIFIED

**ADO:** [#8005](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8005) (cùng triệu chứng [#8367](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8367))  
**BUG-LIST:** L-43 · Case `HKG_TSP_164`  
**Title:** [Phiên họp - Tạo mới] Hiện lỗi Tiêu đề không được để trống ngay khi mở form  
**Môi trường:** `https://imeeting.ddns.net` · `admin_A` · commit `b0158ee` · bundle (canary form Thêm mới)  
**Ngày verify:** 2026-12-08 · Devon (verify-bug)

## Kết luận

**Verdict: VERIFIED** — witness PASS · case gốc **PASS 3/3**. ADO không đóng (chờ QA duyệt regression).

Lượt gốc 19/10 (`hopkhonggiay.ddns.net`): vừa mở Thêm mới đã hiện «Tiêu đề không được để trống».  
Recheck 08/12 (`imeeting.ddns.net`): mở form, chờ 500ms, không gõ/không Lưu → lỗi dưới ô=`false` · trong form=`false` · trên trang=`false`.

## E-02 fingerprint

| | Gốc (BUG-LIST) | Recheck |
|--|----------------|---------|
| URL | `https://hopkhonggiay.ddns.net` | `https://imeeting.ddns.net` |
| Bundle | `app-DGInWKRp.js` | (canary OK · form shell) |
| Commit kho test | `96341f8` | `b0158ee` |

**Không BLOCKED E-02:** cùng dòng HKG stag hiện tại; triệu chứng đảo chiều FAIL→PASS.

> Witness gợi ý `HKG_TSP_02` / `HKG_TSP_03`: FAIL (CURRENT-RESULTS cũng FAIL từ 21/10; selector/focus form shell). Đổi chứng nhân cùng group `form-doc` prior PASS: `HKG_TSP_156`.

## Runs

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness (thử) | `HKG_TSP_02` | **FAIL** (focus/value rỗng) | `w2-tsp-rest-2026-12-08T04-33-26` |
| Witness (thử) | `HKG_TSP_03` | **FAIL** (nhãn * lệch shell) | `w2-tsp-rest-2026-12-08T04-34-04` |
| Witness | `HKG_TSP_156` | **PASS** | `w2-tsp-rest-2026-12-08T04-35-30` |
| Gốc #1 | `HKG_TSP_164` | **PASS** | `w2-tsp-rest-2026-12-08T04-36-00` |
| Gốc #2 | `HKG_TSP_164` | **PASS** | `w2-tsp-rest-2026-12-08T04-36-32` |
| Gốc #3 | `HKG_TSP_164` | **PASS** | `w2-tsp-rest-2026-12-08T04-37-00` |

**Actual (đại diện):** `mở form Thêm mới, chờ 500ms, không gõ/không Lưu · lỗi «Tiêu đề không được để trống» dưới ô=false · trong form=false · trên trang=false`

## Evidence

- `projects/HKG/results/w2-tsp-rest-2026-12-08T04-35-30/`
- `projects/HKG/results/w2-tsp-rest-2026-12-08T04-36-00/`
- `projects/HKG/results/w2-tsp-rest-2026-12-08T04-36-32/`
- `projects/HKG/results/w2-tsp-rest-2026-12-08T04-37-00/`

## Đề xuất regression (chờ QA chọn)

| Vòng | Case | Lý do |
|------|------|-------|
| 1 | `HKG_TSP_164` / early-title sau blur·Lưu | Cùng trường Tiêu đề — chỉ báo lỗi đúng lúc |
| 2 | `HKG_TSP_02` / `HKG_TSP_03` (sau khi sửa selector shell) | Form-doc cùng màn Thêm mới |
| 3 | `#8424` / email early validation | Cùng pattern validation sớm khác trường |

**ADO:** không đổi state.

---

# Verify #8441 — VERIFIED

**ADO:** [#8441](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8441)  
**BUG-LIST:** L-75 · Case `HKG_TVT_20`  
**Title:** [Thư viện tài liệu] Lưới chỉ hiển thị một phần dòng và dữ liệu tràn khỏi khung  
**Môi trường:** `https://imeeting.ddns.net` · `admin_A` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-08 · Devon (verify-bug)

## Kết luận

**Verdict: VERIFIED** — witness PASS · case gốc **PASS 3/3** · đo bổ sung `.e-content` vs row **không overflow**. ADO không đóng (chờ QA duyệt regression).

Lượt gốc 21/10 (`hopkhonggiay.ddns.net`): `.e-content` cao 21/25/28 CSS px < row 52/53.44/65 tại 100/80/200%.  
Recheck 08/12 (`imeeting.ddns.net`): runner `HKG_TVT_20` PASS ×3; probe layout `contentH` 628.5 / 853.5 / 184.5 > `rowH` 54.89 · `overflow=false` (kèm cssZoom200).

## E-02 fingerprint

| | Gốc (BUG-LIST) | Recheck |
|--|----------------|---------|
| URL | `https://hopkhonggiay.ddns.net` | `https://imeeting.ddns.net` |
| Bundle | `app-CpUiujqk.js` | `app-c-zdO4bH.js` |
| Commit kho test | (recheck-qa3 21/10) | `b0158ee` |

**Không BLOCKED E-02:** cùng dòng HKG stag; triệu chứng cắt dòng đảo chiều.

> Runner stock chỉ assert toolbar/tree có nhãn — bổ sung probe `.e-content`/`rowH` đối chiếu BUG-LIST (không thay case gốc).

## Runs

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_TVT_02` | **PASS** | `w6-tvt-p2-2026-12-08T04-36-33` |
| Gốc #1 | `HKG_TVT_20` | **PASS** | `w6-tvt-p2-2026-12-08T04-36-33` |
| Gốc #2 | `HKG_TVT_20` | **PASS** | `w6-tvt-p2-2026-12-08T04-37-35` |
| Gốc #3 | `HKG_TVT_20` | **PASS** | `w6-tvt-p2-2026-12-08T04-37-55` |
| Layout probe | `.e-content` vs row | **PASS** (overflow=false) | `verify-rft-p4-20261208/probe-tvt20-layout` |

**Actual (đại diện):** toolbar/cây/cột VN OK · zoom viewport 80%/200% hscroll=false · layout `100% contentH=628.5>rowH=54.89` (gốc 21<52)

## Evidence

- `projects/HKG/results/w6-tvt-p2-2026-12-08T04-36-33/`
- `projects/HKG/results/w6-tvt-p2-2026-12-08T04-37-35/`
- `projects/HKG/results/w6-tvt-p2-2026-12-08T04-37-55/`
- `projects/HKG/results/verify-rft-p4-20261208/probe-tvt20-layout/LAYOUT.json`

## Đề xuất regression (chờ QA chọn)

| Vòng | Case | Lý do |
|------|------|-------|
| 1 | `HKG_TVT_17` / toolbar labels | Cùng FileManager layout |
| 2 | `HKG_TVT_02` / mở màn TVT | Happy path vào thư viện |
| 3 | Zoom native Chrome (không chỉ viewport) | Gần phép đo gốc 21/10 |

**ADO:** không đổi state.

---

# Verify #8512 — REOPEN

**ADO:** [#8512](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8512)  
**L:** L-110 · [Mẫu phiếu] Toast trùng tiêu đề bị chìm dưới popup Sao chép  
**Hệ:** `https://imeeting.ddns.net` · 2026-12-08  
**Case gốc:** `HKG_MP_66`  
**Probe:** `probe-mp66.cjs` (lean — tạo mẫu API + Sao chép UI + đo layer)

## Kết luận

**REOPEN** — witness PASS · case gốc **FAIL** (toast vẫn bị `ant-modal-wrap` che / ngoài viewport). Không ×3.

| Bước | Kết quả |
|------|---------|
| Witness create+list `/admin/votings` | **PASS** |
| `HKG_MP_66` ×1 | **FAIL** · toast có, `top=ant-modal-wrap`, `inViewport=false` (box.y≈−56), z=1 |

## Đối chiếu actual

| Case | 28/10 | 08/12 | So sánh |
|------|-------|-------|---------|
| MP_66 | Toast «…Tiêu đề đã tồn tại…»; elementFromPoint → ant-modal-wrap; covered=true | Toast «…Title already exists…»; elementFromPoint → ant-modal-wrap; covered; y âm | **GIỐNG** lõi (toast dưới modal) · chữ toast EN thêm |

## Ghi chú dụng cụ

- POST `/api/voting` = **403** `{ message: "Title already exists. Please check again!" }` — API chặn đúng; UI toast vẫn dưới wrap.
- Một lượt đo sớm (y&lt;0 + elementFromPoint null) dễ false PASS — probe đã siết `inViewport` + `hitIsToast`.

## Evidence

- `projects/HKG/results/verify-rft-p4-20261208/probe-mp66-2026-12-08T04-38-01`
- Layer: `…/evidence/MP_66_run1/MP66-layer.json` · shot `toast.png`
- Origin: `results/confirm-phiếu-20261028-2026-10-28T05-05-22-908Z/…` (tham chiếu sổ)

---

# Verify #8520 — VERIFIED

**ADO:** [#8520](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8520)  
**L:** L-118 · [Đăng nhập] Tên có khoảng trắng đầu/cuối không trim  
**Hệ:** `https://imeeting.ddns.net` · 2026-12-08  
**Case gốc:** `HKG_DN_17`  
**Probe:** `probe-dn17.cjs` (lean — run-w7-dn2 đánh RECORDED)

## Kết luận

**VERIFIED** — witness PASS · case gốc **PASS 3/3** (trim rồi vào `/admin`).

| Bước | Kết quả |
|------|---------|
| Witness `HKG_DN_29` (normal login) | **PASS** |
| `HKG_DN_17` ×1 | **PASS** · `  QA_TV  ` → `/admin` sider=1 |
| `HKG_DN_17` ×2 | **PASS** |
| `HKG_DN_17` ×3 | **PASS** |

## Đối chiếu actual

| Case | 13/10 (w7-dn2) | 08/12 | So sánh |
|------|----------------|-------|---------|
| DN_17 | Invalid username or password — không vào | trim OK → inApp `/admin` | **KHÁC** — đúng expected D-98 |

## Ghi chú dụng cụ

- OIDC 2026-12: `fillReadonly` (click + remove readonly + fill force) — không `page.fill` trần.
- Alias `thanh_vien` / `QA_TV`.

## Evidence

- `projects/HKG/results/verify-rft-p4-20261208/probe-dn17-2026-12-08T04-34-43`

## Đề xuất scope regression (chờ QA duyệt — H-03)

Dev sửa: trim username trước auth (D-98 / D-31 R-8).

| Vòng | Case | Lý do |
|------|------|-------|
| 1 | `HKG_DN_18` (HOA) · `HKG_DN_15` (chỉ space) | cùng form login / cùng bước submit |
| 2 | `HKG_DN_28` · `HKG_DN_29` | thông báo sai MK / Enter vào app |
| 3 | `HKG_DN_35` (đa alias vào app) | happy path đăng nhập xuyên vai trò |

**Không chạy regression** cho đến khi QA chọn scope.

---

# Verify #8797 — REOPEN

**ADO:** [#8797](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8797)  
**L:** L-164 · Label chồng lấn Input/Dropdown popup soạn thảo giấy mời  
**Hệ:** `https://imeeting.ddns.net` · 2026-12-08  
**Case gốc:** `HKG_LT_8797`

## Kết luận

**REOPEN** — witness StartMeeting PASS · gốc **FAIL** (DOM `getBoundingClientRect` + screenshot).

| Bước | Kết quả |
|------|---------|
| Witness StartMeeting + join | **PASS** (`probe-lt-p4-2026-12-08T04-35-27`) |
| `HKG_LT_8797` | **FAIL** — opened 4/4; overlap trên Chèn bảng + Chèn siêu liên kết (+ pane Phông/Đoạn) |

## Actual lần này vs BUG-LIST

Giống triệu chứng gốc: label float đè viền input (vd. «Số hàng» trên Chèn bảng; «Địa chỉ» / «Văn bản mẹo màn hình» trên Chèn siêu liên kết). Đo DOM: `coversBorder=true` / `overlapY>0` (cross-pair).

## Evidence

- `projects/HKG/results/verify-rft-p4-20261208/probe-lt-p4-2026-12-08T04-46-51` (4/4 + overlap)
- Screens: `evidence/HKG_LT_8797/*chen-bang*`, `*sieu-lien-ket*`
- Probe: `probe-lt-p4-8797-8798-8889.cjs`

Không đóng ADO · không ×3 (FAIL).

---

# Verify #8798 — VERIFIED

**ADO:** [#8798](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8798)  
**L:** L-165 · Dropdown Đoạn văn hiện undefined0/undefined5  
**Hệ:** `https://imeeting.ddns.net` · 2026-12-08  
**Case gốc:** `HKG_LT_8798`

## Kết luận

**VERIFIED** — witness StartMeeting PASS · gốc **PASS 3/3** (không còn chuỗi `/undefined/i` trên pane/dialog Đoạn văn + option/value đọc được).

| Bước | Kết quả |
|------|---------|
| Witness StartMeeting + join | **PASS** |
| `HKG_LT_8798` ×3 | **PASS** · `hasUndefined=false` |

## Evidence

- r1: `projects/HKG/results/verify-rft-p4-20261208/probe-lt-p4-2026-12-08T04-49-06`
- r2–r3: `projects/HKG/results/verify-rft-p4-20261208/probe-lt-p4-x3-2026-12-08T04-50-48`
- Probe: `probe-lt-p4-8797-8798-8889.cjs`

## Đề xuất scope regression (chờ QA)

VÒNG 1: popup Chèn bảng / Chèn siêu liên kết (cùng Syncfusion dlg float-label — liên quan #8797)  
VÒNG 2: HKG_GME_* soạn thảo giấy mời (font/size dropdown)  
Không tự chạy regression.

---

# Verify #8889 — VERIFIED

**ADO:** [#8889](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8889)  
**L:** L-182 · Modal từ chối ủy quyền: title trùng label «Lý do từ chối ủy quyền»  
**Hệ:** `https://imeeting.ddns.net` · 2026-12-08  
**Case gốc:** `HKG_LT_8889`

## Kết luận

**VERIFIED** — witness StartMeeting PASS · gốc **PASS 3/3**.

| Bước | Kết quả |
|------|---------|
| Witness StartMeeting + join | **PASS** |
| `HKG_LT_8889` ×3 | **PASS** · title«Từ chối ủy quyền» · label«Lý do» · `duplicate=false` |

## Actual lần này vs BUG-LIST

Khác triệu chứng gốc: title là hành động «Từ chối ủy quyền», label field «Lý do» (không còn hai chuỗi «Lý do từ chối ủy quyền»).

## Evidence

- r1: `projects/HKG/results/verify-rft-p4-20261208/probe-lt-p4-2026-12-08T04-35-27`
- r2: `projects/HKG/results/verify-rft-p4-20261208/probe-lt-p4-x3-2026-12-08T04-50-48` (run 2)
- r3: `projects/HKG/results/verify-rft-p4-20261208/probe-lt-p4-2026-12-08T04-54-56` (remount sau 1 lượt TOOL `picked=false`)
- Shot: `evidence/HKG_LT_8889/*reject-modal*`

## Đề xuất scope regression (chờ QA)

VÒNG 1: HKG_UQ_34/35 (Hủy/X từ chối ủy quyền)  
VÒNG 2: Đồng ý ủy quyền modal title/label  
Không tự chạy regression.

---
