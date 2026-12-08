# HKG — BLOCKED không do bug: nguyên nhân & hướng xử lý

Đối soát Excel cột K/L + RUN-STATUS · 2026-12-07. Tổng BLOCKED trong workbook: **462**.

## Loại trừ (không chạy trong đợt này)

| Nhóm | Số | Lý do |
|---|---:|---|
| Gắn bug / BUG-LIST / L-xx | 31 | Chờ fix bug; không remeasure để «né» ticket |
| SPEC còn mở (Q chưa đóng) | 29 | Cần BA/QA chốt (vd Q-HKG-54, 67, 77) |
| Observed/ghi số đo / R-15 / Lighthouse | 9 | Không phải fail sản phẩm; giữ OBSERVED/RECORDED hoặc đo lại khi có dụng cụ |

## Có thể xử lý / chạy lại

| Nhóm | Số | Nguyên nhân | Hướng giải quyết |
|---|---:|---|---|
| **TOOL** | 125 | Timeout selector, harness UI, browser phụ thiếu, handler không bắt được control | Sửa/ổn định runner nếu lặp; **chạy lại** trên build hiện tại |
| **SPEC đã đóng** | 24 | Trước BLOCKED vì Q-HKG-75/76/106…; quyết định đã có (D-41, D-32…) | **Chấm Pass/Fail** theo quyết định đã chốt; chạy lại |
| **DATA/ACCOUNT/GATE** | 13 | Thiếu fixture/phiên/mail sink; một phần ACCOUNT cũ (khách mời) | Seed lại; `khach_moi` đã có trong account.md → đo lại nhóm SDC/QTP khách |
| **Other / lịch sử** | ~231 | Nhiều case cũ: cần phiên Đang diễn ra, L-02 historically, import hồ sơ | Force `ONLY=` trên runner module; kiểm vào phòng lại (Q-HKG-42 coi L-02 đã fix) |

### Cụm lớn nhất cần force-rerun (`ONLY=`)

| Prefix | ~số | Runner |
|---|---:|---|
| HKG_KL_* | 49 | `run-w6-kl-rest.js` |
| HKG_SDC_* | 35 | `run-wave6-sdc*.js` / `run-w6-sdc-rest.js` |
| HKG_GCN_* | 33 | `run-w4-gcn-b.js` (`ONLY=`) |
| HKG_PLP_* | 26 | `run-w5-plp.js` |
| HKG_GME_* | 26 | `run-wave6-gme*.js` |
| HKG_TSP_* TOOL | 13 | `run-w2-tsp-rest.js` (timeout 15/10) |
| HKG_VDP_* (Q-106 đã đóng) | ~18 | `run-w2-vdp-start.js` (seed Công bố → Bắt đầu; không dùng circuit-break Q-106 của `run-w2-vdp-rest.js`) |

## Lịch chạy đợt này

1. Env-gate + self-test trên `https://imeeting.ddns.net`
2. TSP TOOL cluster (113, 119, 121–131)
3. Force KL blocked / GCN blocked / VDP closed-spec theo runner có sẵn
4. `node projects/HKG/sync-run-status.js` sau mỗi nhóm

## Tiến độ 2026-12-07 (TOOL ~125 → harness + force-rerun)

**UI đổi chung:** form Sửa = **`/admin/meetings/{id}/config`** (`/edit` = 404); tạo = `/new`; nút hàng = `aria-label` (Sửa/Edit, Xóa/Delete, Copy); nhóm tài liệu gốc = **Shared documents**; tab Nội dung: textarea `id^=title` placeholder chữ thường.

**Đã sửa harness:** `run-env-gate-current.js` (EXPECT→imeeting), `run-w2-tsp-rest.js` / `run-w2-lib.js` (openEdit→config), `w4-form.js` + `run-full-tl-d102.cjs` / `d102-handlers` / `w6-gme-p2-lib` (`/config`, Shared documents, Thêm nhóm aria), seed/login (`w3-lib`).

| Cụm | Kết quả chính |
|---|---|
| TSP 121/127–129 | RECORDED / FAIL (hết TOOL) — multi-add nội dung ổn |
| DHP | phần lớn PASS/FAIL/RECORDED |
| QTP/UQ/TLC | QTP 73/74 FAIL; UQ 57–65 ENV; TLC 46/49 FEATURE (hết ô người duyệt chung) |
| TLP | soạn thảo mở được sau Shared documents; còn TOOL khi thiếu «Người duyệt tài liệu» |
| Sổ | BLOCKED ~463 → **389**; PASS ~1771 → **1816** |

**DHP (18):** TOOL = 0 · PASS/FAIL/RECORDED/SPEC đã đo (`wave3-dh-time-rerun-2026-12-07T09-00-27`).

**Còn TOOL cụm GME/TLP:** `GME_140/153` · `TLP_152/161` (upload/reopen hoặc email/RTE flaky) — không còn circuit selector `/edit`. GCN/SDC/VDP còn rải ngoài cụm này.
