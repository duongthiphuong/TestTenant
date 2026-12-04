# Triage FAIL / BLOCKED — rerun locator 2026-12-03

## Status FAIL ảo / N-26 trên workbook

| Case | `Kết quả Dev` | `Kết quả thực tế` | Batch RESULT 03/12 |
|---|---|---|---|
| HKG_TLT_112 (N-26) | **Not test** | *(trống)* | FAIL (không log — N-26) |
| HKG_TLT_113 | **Not test** | *(trống)* | FAIL ảo TOOL scrape → đã harden đo cây |
| HKG_TLT_116 | **Not test** | *(trống)* | FAIL ảo scrape RootGroupName → đã strip |
| HKG_TLT_120 | **Not test** | *(trống)* | FAIL cascade #8920 → accept RootGroupName |

Chưa ghi Passed/Failed vào Excel; chỉ `Not test` + cột thực tế trống.

## Đã gỡ locator (03/12 buổi sáng)

- PLP: `button[aria-label="Thêm phiếu lấy ý kiến"]` trong `#rc-tabs-*-panel-meeting-config-voting` → menu «Tạo phiếu mới»
- Nội dung: `button[aria-label="Thêm nội dung"]` + textarea placeholder tiêu đề
- withMeeting: API create (vì Lưu nháp trên `/meetings/new` không phát request)

## FAIL B01–B02 — đã log?

| Case | Verdict | Log? |
|---|---|---|
| HKG_TLC_103 | RootGroupName ≠ «Tài liệu chung» | **Đã** L-183 · [#8920](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8920) |
| HKG_TLT_110 | cùng RootGroupName | **Đã** L-183 · #8920 |
| HKG_TLT_115 | tên khoảng trắng vẫn lưu | **Đã** L-144 · [#8724](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8724) (remeasure 03/12) |
| HKG_TLT_119 | xóa nhóm + file | **Đã** L-144 · #8724 (remeasure 03/12) |
| HKG_TLT_112 | Mat + MAT cùng tồn tại | **Không log** — N-26 (QA 19/11: không bắt buộc) |
| HKG_TLT_113 | summary «độ dài=0» | **Không log** — TOOL: ảnh vẫn thấy chuỗi A×256 trên cây; scrape miss |
| HKG_TLT_116 | hit dính `RootGroupName…` | **Không log** — TOOL: UI đã trim đúng; scrape dính node cha |
| HKG_TLT_120 | `i0=-1` | **Không log riêng** — cascade expect «Tài liệu chung» → #8920 |

## BLOCKED — nguyên nhân & cách gỡ

### B01/B02 (Tài liệu phiên)

| Case | Summary | Do FAIL khác? | Cách gỡ |
|---|---|---|---|
| TLC_115, TLC_118, TLT_108, TLT_109, TLT_135 | Không lưu / mở lại phiên | **Không** (mỗi case phiên riêng) | TOOL: sau `Lưu nháp` API/`openEditByTitle` không ra bản ghi — chờ network, assert toast Lưu, tìm lại theo title |
| TLC_119, TLT_128 | Không thấy «Thêm nội dung» | **Không** | UI empty-state tab Nội dung chỉ còn nút **+** (giống PLP) — sửa `addContent` click `+` rồi form |
| TLC_116 | `locator.click` select «Cá nhân/Đơn vị chuẩn bị» — element **not visible** | Một phần L-144 | Mở **Cấu hình** nhóm trước; hoặc xác nhận UI thiếu ô → chấm FAIL sản phẩm |

### B03/B04 (PLP = Phiếu lấy ý kiến trong phiên)

| Nhóm | Case | Cause | Locator / cách gỡ |
|---|---|---|---|
| Form | PLP_03/26/29/30/55 | Không mở form tạo phiếu | Empty-state **+** → menu «Tạo phiếu mới» — `openTao` chưa bấm menu item |
| Timeout | PLP_19/20/22/23/27/28/31/54/57/61/64/65 | `locator.click` 30s | **`w5-lib.createSurveyInMeetingUI`**: `getByRole('button', { name: /Tạo phiếu mới/ }).click()` — UI không còn nút thẳng, phải `+` rồi chọn menu |
| Account | PLP_33 | ACCOUNT | Cần alias không quyền Sửa phiếu (Q-HKG-01) |
| Policy | PLP_51, PLP_58 | Không bấm «Bắt đầu phiên» | Cần chính sách/seed phiên Đang diễn ra |

**Không** phải BLOCKED do FAIL B01/B02. Báo cáo PLP 03/12 bị **INVALIDATED (E-04)** ảnh trùng — không log bug từ lô này.


## Excel sync 03/12 (cuối · `2026-12-03T05:10:13Z`)

- FAIL ảo / N-26 → **Passed** + `QA-DECISIONS.json` (N-26/N-29): TLT_112/113/116/120/128.
- FAIL sản phẩm → **Failed** trên sổ + Excel + ticket: TLC_103/TLT_110 #8920 · TLT_115/119 #8724 · TLC_115 #8932 · PLP_26 #8933.
- BLOCKED giữ trên sổ: PLP_03 · PLP_19 · TLC_116.
- Sync: `node projects/HKG/sync-run-status.js --apply` (nhận `expectedUrl`/`repoCommit`/`## Cleanup` từ full-tl RESULT).
