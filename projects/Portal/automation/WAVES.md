# Portal (ETP Lạng Sơn) — Wave chạy test & bug regression

Phạm vi kho: **cổng giáo dục đa tenant `*.langson.edu.vn`** (≈628 trường).  
Board ADO `Portal` còn chứa MTTQ / Lắng nghe dân nói / Thôn bản số / Portal Khánh Hòa — **không** gộp vào wave ETP trừ khi QA gọi tên riêng.

Mỗi wave bám sheet trong `testcases/testcase_Portal.xlsx` hoặc runner `testcases/scripts/wave*_runner.mjs`.

**Nguyên tắc**
- ⛔ Hệ **đang vận hành thật** — không mutate theme/logo/banner toàn site; không submit tin hàng loạt; không load test TKB trên tenant dùng chung khi chưa được đồng ý (`README` §6).
- Prefix data: `QA-AUTOTEST` · cleanup bắt buộc (`D-01`) · không commit credential (`D-04`).
- **E-02:** ghi rõ tenant URL + theme (MN/TH/THCS/THPT) ở đầu mọi báo cáo.
- Wave bug regression: chỉ chạy trên tenant UAT/canary đã chốt — không fan-out 628 tenant trừ khi QA yêu cầu.

---

## Tổng quan wave

| Wave | Tên | Sheet / nguồn | Runner | Phụ thuộc |
|---|---|---|---|---|
| **W0** | Nền tảng + theme phủ định | smoke MN / batch ETP | prompts/`etp-mamnon-smoke` | — |
| **W1** | Tòa soạn & nội dung | `Wave 1 - Toa soan` | `wave1_runner.mjs` | W0 |
| **W2** | Đề thi & thời khóa biểu | `Wave 2 - De thi TKB` | `wave2_runner.mjs` | W0 |
| **W3** | Quản trị & tương tác | `Wave 3 - Quan tri` | `wave3_runner.mjs` | W0 |
| **W4** | Bug regression ADO (ETP) | `Bug regression` + `features/bug-regression/auto-testcase.json` | `automation/playwright` · `wave4_runner.mjs` | W0 + module liên quan |

**Daily (POM):** chỉ **W0** — `npm run test:daily` trong `automation/playwright` (auth setup + `PORTAL-W0-01`).  
W1–W3: runner legacy theo lịch. **W4** bug regression: chạy tay / khi RFT (`npm run test:w4`), không nằm daily cho đến khi case hết BLOCKED.

### Tiến độ POM (`automation/playwright`) — 2026-11-04

**Chốt đợt (QA):** ALLOW_CREATE chỉ trên canary UAT khi chạy case mutate · W1 `--all-smoke` (35) · W2+W3 chuyển POM (không giữ legacy làm đích cuối).

**Lượt chạy 2026-11-04** (`qc-sgddt-langson.qchub.vn` + tenant từ `docs/tenants/`): lần 1 → **63 passed · 20 skipped · 6 failed**; sửa automation → recheck 5/6 OK; còn **BUGREG_19 FAIL** (không thấy lượt truy cập trên THCS — nghi #7543; ảnh `reports/evidence/bugreg19/`).

**Mutate canary** (`PORTAL_ALLOW_CREATE=1`): **BUGREG_01** ✓ · **BUGREG_08** ✓ · **BUGREG_13** ✓ (tạo/ghim/XB + cleanup); TinTuc POM `pages/tin-tuc.page.ts`. Còn **BUGREG_19 FAIL** (#7543).

| Wave | Script | Trạng thái |
|---|---|---|
| W0 | `tests/dang-nhap` · **`test:daily`** | ✓ pass |
| W1 | `tests/toa-soan` · `npm run test:w1` | ✓ 35 case — đa số pass; vài skip (list trống / full-text) |
| W2 | `tests/de-thi-tkb` · `npm run test:w2` | ✓ 8 smoke pass (sau fix launcher) |
| W3 | `tests/quan-tri` · `npm run test:w3` | ✓ 24 smoke (fix shell SiteContact) |
| W4 | `tests/bug-regression` · `npm run test:w4` | ✓ phần lớn; mutate/CKEditor/Sở admin skip; **BUGREG_19 FAIL**; `_18` DNS Bắc La → skip |
| Legacy | `testcases/scripts/wave*_runner.mjs` | Giữ tạm đến khi QA cắt; đích = POM |

**Tenant targets** (mặc định trong `automation/playwright/data/tenant-targets.json`, lấy từ `docs/tenants/`):

| Env | URL mặc định | Nguồn |
|---|---|---|
| `PORTAL_BASE_URL` | `https://qc-sgddt-langson.qchub.vn` | `testproject.yml` (UAT canary) |
| `PORTAL_SO_GD_BASE_URL` | `https://langson.edu.vn` | `Tenant_So,GDTX,DTNT.xlsx` STT1 Sở |
| `PORTAL_THCS_BASE_URL` | `https://ththcsquocvietph2.langson.edu.vn` | `Tenant_thcs.xlsx` STT1 Deploy=Done |
| `PORTAL_MN_BAC_LA_BASE_URL` | `https://mnbacla.langson.edu.vn` | `Tenant.xlsx` STT94 MN Bắc La |

Ghi đè bằng env nếu QA chốt tenant khác. `PORTAL_ALLOW_CREATE=1` chỉ lúc mutate trên UAT canary.

---

## W0 — Nền tảng + theme phủ định

**Làm gì**
- SSO đăng nhập `quantri` trên 1 tenant
- Crawl menu admin / công khai (giới hạn link)
- Check phủ định MN: **không** Ngân hàng đề thi; **không** Thời khóa biểu (menu + link chặn)
- Ghi theme từ `bodyClass`

**Bug sổ gốc gắn W0:** L-01 (#etest MN), L-02 (login 46 tenant), L-03 (crawl menu), L-04 (tạo tin) — xem `defects/BUG-LIST.md`.

**Xong khi:** login OK trên tenant canary; step 07/08 MN không còn PASS oan theo rule cũ (`decisions.md` D-02).

---

## W1 — Tòa soạn & nội dung

Sheet `Wave 1 - Toa soan` (`PORTAL-W1-*`): tin tức, văn bản, media…

**Bug ADO → case regression đề xuất (W4 gắn W1):**

| ADO | State | Chủ đề |
|---|---|---|
| #7335 | To Do | Tin ghim trang chủ sai (ghim theo cập nhật cuối) |
| #7359 | To Do | Văn bản ghim trang chủ sai |
| #7566 | Ready For Test | Tìm tin chữ thường / hoa không ra |
| #7576 | Ready For Test | Theme THCS — lượt xem / tin nổi bật sai |
| #7660 | Ready For Test | CKEditor không đổi cấp tiêu đề |
| #7648 | Ready For Test* | Không paste được ảnh *(nếu còn mở trên board)* |

\*Xác nhận lại state trên ADO trước khi gắn ID case.

---

## W2 — Đề thi & thời khóa biểu

Sheet `Wave 2 - De thi TKB` (`PORTAL-W2-*`).

| ADO | State | Chủ đề | Cảnh báo |
|---|---|---|---|
| #8408 | To Do | Tạo mẫu lớp THCS rồi THPT → 500 | Chỉ tenant test; cleanup mẫu |
| #7664 | To Do | 2 job TKB cùng `processing` | **Không** cố ý tạo 2 job trên prod/live khi chưa được đồng ý |

---

## W3 — Quản trị & tương tác

Sheet `Wave 3 - Quan tri` (`PORTAL-W3-*`): ý kiến, hỏi đáp, thăm dò, cấu hình…

| ADO | State | Chủ đề |
|---|---|---|
| #7309 | To Do | Quy trình biên tập — trạng thái hành động |
| #7361 | Ready For Test | Kéo thả trang — thả lệch xuống cuối |
| #7393 | To Do | Thăm dò — thanh mức độ / biểu đồ |
| #7401 | To Do | Thăm dò hiện trước ngày xuất bản |
| #7429 | Ready For Test | Người dùng — báo lỗi không rõ |
| #7434 | To Do | Tin thư — gửi email thất bại |
| #7865 | To Do | Portal GD — 500 thăm dò ý kiến |
| #7661 | Ready For Test | CKEditor trang tĩnh — thiếu tạo bảng |
| #7612 | Ready For Test | Double-click tạo nhân sự → trùng bản ghi |

---

## W4 — Bug regression (sheet riêng)

Prefix ID: `PORTAL-BUGREG_NN`  
File: `testcases/testcase_Portal.xlsx` → sheet **`Bug regression`** — đã ghi `PORTAL-BUGREG_01`…`20` (2026-11-03, QA duyệt «tất cả»).

Mỗi case: `Requirement / Rule Ref` = `ADO #id · L-xx · Wx`. Ưu tiên chạy nhóm **Ready For Test** trước.

### Nhóm RFT (ưu tiên recheck)

| ID | ADO | Wave gắn | Scenario ngắn | P |
|---|---|---|---|---|
| PORTAL-BUGREG_01 | #7566 | W1 | Tìm tin: query chữ thường khớp tiêu đề có hoa | P0 |
| PORTAL-BUGREG_02 | #7361 | W3 | Kéo phần tử xuống 1 bậc — vị trí đúng, không nhảy cuối | P0 |
| PORTAL-BUGREG_03 | #7660 | W1 | CKEditor đổi Heading cấp tiêu đề được | P0 |
| PORTAL-BUGREG_04 | #7661 | W3 | CKEditor trang tĩnh có chèn bảng | P1 |
| PORTAL-BUGREG_05 | #7655 | W0/W1 | Theme THCS — chuyên mục không 404 (đếm link hỏng = 0 trên mẫu đã chốt) | P0 |
| PORTAL-BUGREG_06 | #7576 | W1 | THCS: khối lượt xem / tin nổi bật khớp dữ liệu quan sát | P1 |
| PORTAL-BUGREG_07 | #7429 | W3 | Form người dùng — message lỗi rõ khi nhập sai | P1 |
| PORTAL-BUGREG_08 | #7612 | W3 | Click liên tục Tạo nhân sự — không nhân bản bản ghi | P0 |
| PORTAL-BUGREG_09 | #8370 | W0 | Sở GD Lạng Sơn — responsive breakpoint đã chốt | P1 |
| PORTAL-BUGREG_10 | #8372 | W0 | Sở GD — bảng dữ liệu giao diện sau chỉnh | P2 |
| PORTAL-BUGREG_11 | #8374 | W0 | Sở GD — menu điều hướng admin sau chỉnh | P1 |
| PORTAL-BUGREG_12 | #7432 | W1 | Nhuận bút tự điền thông tin *(chỉ UAT; không prod)* | P1 |

### Nhóm To Do (phủ TC formal)

| ID | ADO | Wave gắn | Scenario ngắn | P |
|---|---|---|---|---|
| PORTAL-BUGREG_13 | #7335 | W1 | Tin ghim trang chủ đúng tin được ghim (không theo «cập nhật cuối») | P0 |
| PORTAL-BUGREG_14 | #7359 | W1 | Văn bản ghim tương tự #7335 | P0 |
| PORTAL-BUGREG_15 | #7401 | W3 | Thăm dò chưa tới ngày XB → không hiện công khai | P0 |
| PORTAL-BUGREG_16 | #7865 | W3 | Mở thăm dò ý kiến — không 500 | P0 |
| PORTAL-BUGREG_17 | #8408 | W2 | Tạo mẫu THCS rồi THPT — không 500 | P0 |
| PORTAL-BUGREG_18 | #7866 | W0/W1 | MN Bắc La — tìm kiếm theo ngày trong ô từ khóa | P1 |
| PORTAL-BUGREG_19 | #7543 | W0 | THCS trang chủ — có hiển thị lượt truy cập | P2 |
| PORTAL-BUGREG_20 | #7309 | W3 | Danh sách trạng thái hành động quy trình biên tập hợp lý theo spec/ADO | P1 |

**Cố ý chưa đưa vào wave chạy mặc định:** #7664 (2 job processing — cần đồng ý load), #7434 (email phụ thuộc SMTP), #7393 (UI biểu đồ — cần mockup), #7867 (highlight slide — cosmetic).

---

## Thứ tự chạy gợi ý

```
W0 (1 tenant canary MN + 1 THCS)
  └─ W1 Tòa soạn
       └─ W4 nhóm RFT gắn W1 (#7566, #7660, #7576…)
  └─ W3 Quản trị
       └─ W4 RFT gắn W3 (#7361, #7612, #7429…)
  └─ W2 TKB (cẩn trọng)
       └─ W4 #8408 only
W4 Sở GD (#8370/#8372/#8374) — tenant Sở, tách buổi
```

---

## Không thuộc wave ETP (board ADO lẫn)

- MTTQ · Lắng nghe dân nói · Thôn bản số · Portal Khánh Hòa  
→ project/repo tương ứng (`MTTQ`, `DiGo`, …), không ghi vào sheet Bug regression Portal trừ khi QA đổi phạm vi.
