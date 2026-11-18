# CASE-LIST đề xuất — miss bug khi sếp soi trước khách (18/11/2026)

Nguồn: 13 lỗi sếp phát hiện · phân tích gốc so với smoke 17/11 (`smoke-ui-20261117`, không full Excel).  
Checklist headed chạy ngay: [CHECKLIST-headed-customer-walkthrough-20261118.md](CHECKLIST-headed-customer-walkthrough-20261118.md).

**Trạng thái:** QA duyệt **«tất cả»** 18/11 → đã ghi `tc-data` (TCH/KM/TSP/TVT/BM + plan W6/W7). Xuất Excel: `node projects/HKG/testcases/imeeting/xuat-testcase-excel.js`.

Mã case **mới** lấy số tiếp theo sheet hiện có; mã **siết** giữ ID cũ, chỉ cứng expected / bổ sung bước.

| # | Lỗi sếp | Hành động | Case | Nội dung đề xuất | Ưu tiên |
|---|---|---|---|---|---|
| 1 | Menu bị `…` | **Mới** | `HKG_TCH_36` | Sidebar mở đủ: mọi nhãn menu trái **không** truncate `…`; viewport 1440×900 | P1 |
| 1b | (cùng lớp) | **Siết** | `HKG_TCH_09` · `HKG_TCH_14` | Thêm expected: chữ mục đọc đủ, không cắt khi mở nhóm | P2 |
| 2 | Lối tắt lệch | **Mới** | `HKG_TCH_37` | Khối Lối tắt: các ô thẳng hàng, không chồng/tràn; bấm từng lối → đúng URL | P1 |
| 2b | | **Siết** | `HKG_TCH_03` | Từ «ghi nhận» → chấm căn hàng + route đích (sau khi có mock/BA) | P2 |
| 3 | Dashboard scroll | **Mới** | `HKG_TCH_38` | `/admin` 1440×900: vùng hero+thống kê+lối tắt+phiên hôm nay không bắt buộc scroll dọc — hoặc expected theo BA nếu design cho scroll | P1 |
| 4 | KM xem lỗi / sửa được | **Siết** | `HKG_KM_47` · `HKG_KM_122` | Thêm nhánh **Xem** (readonly) sau Lưu: mở được, đúng data, không lỗi; Sửa vẫn được | P0 |
| 4b | | **Mới** | `HKG_KM_153` | Happy: Thêm → Xem → Sửa → Lưu → Xem lại; cấm màn lỗi/trắng/5xx | P0 |
| 5 | Card người to / thiếu CV·ĐV | **Mới** | `HKG_TSP_165` | ≥2 người (khác chức vụ/đơn vị): card hiện **tên + chức vụ + đơn vị**; mật độ theo mock — **chờ Q-HKG-274** | P1 |
| 5b | | **Siết** | `HKG_TSP_90` · `HKG_TSP_104` | Ngoài số thẻ: assert metadata phân biệt trùng tên; không card chiếm quá lớn (ngưỡng sau khi BA chốt) | P2 |
| 6 | Khung giờ kéo / tạm text | **Mới** | `HKG_TSP_166` | Chọn phòng có phiên nền → vùng giờ: slot bận ≠ trống; kéo được **hoặc** chỉ 1 dòng text (không control giả) — **chờ Q-HKG-275** | P1 |
| 6b | | **Siết** | `HKG_TSP` case timeline (`GHI Q-HKG-101`) | Đóng GHI: chấm theo D-xx sau Q-HKG-275 | P2 |
| 7 | Không thêm ND | **Recheck** | `HKG_TSP_112` · `113` · `114` | Chạy lại **chỉ UI** trên `/admin/meetings/new`; `114` đang FAIL lịch sử — xác minh còn trên build hiện tại | P0 |
| 7b | | **Mới** (nếu 114 không đủ) | `HKG_TSP_167` | Thêm ND trên form tạo mới → Lưu → mở lại thấy ND (UI-only) | P0 |
| 8 | Không thêm người duyệt TL | **Siết / recheck** | nhóm `HKG_TLC_*` gắn người duyệt + bước trên form tạo (`/new` tab Tài liệu) | Chọn được người duyệt, Lưu, mở lại còn; tôn trọng D-42 (duyệt phải trong thành phần) | P0 |
| 8b | | **Mới** | `HKG_TSP_168` | Tab Tài liệu lúc tạo phiên: gán Người duyệt TL → Lưu nháp → mở `/config` còn đúng | P0 |
| 9 | Phiếu có mà Xem trước không | **Mới** | `HKG_TSP_169` | Trong form tạo/sửa: tạo phiếu → tab **Xem trước** phải liệt kê phiếu đó | P0 |
| 10 | KM không avatar / không xóa | **Siết** | `HKG_KM_47` (ảnh) · `HKG_KM_123` (xóa P0) | Assert avatar trên lưới/form chọn; xóa khách chưa dùng → 0 dòng. Recheck trên UI mới | P0 |
| 10b | | **Mới** | `HKG_KM_154` | Khách có ảnh: lưới + popup chọn trong phiên hiện avatar; Xóa thành công | P0 |
| 11 | BQ orphan khi phiên chưa lưu | **Mới** | `HKG_TSP_170` | Tạo BQ/phiếu trong form phiên **chưa Lưu** → thoát không lưu → danh sách phiếu: xóa không 5xx; click thông báo không lỗi. Expected: chặn tạo **hoặc** dọn/orphan an toàn | P0 |
| 12 | Kéo PDF gốc dùng chung | **Mới** | `HKG_TVT_112` | Đứng gốc **Thư viện dùng chung** → kéo PDF: lên đúng gốc hoặc chặn kèm thông báo rõ; không 5xx/im lặng | P0 |
| 12b | | **Siết** | `HKG_TVT_56` | Bổ sung biến thể context = gốc dùng chung (không chỉ «thư mục đang mở» chung chung) | P1 |
| 13 | Thiết kế biểu mẫu trắng | **Recheck** | `HKG_LT_8302` (+ mở màn list/designer) | Màn thiết kế/list **không trắng**; Sửa vẫn thấy file mẫu nếu case đó | P0 |
| 13b | | **Mới** | `HKG_BM_01` (hoặc ID sheet Biểu mẫu tiếp theo) | Bấm «Thiết kế biểu mẫu» → có UI; không blank; console không fatal | P0 |

---

## Thứ tự chạy đề xuất (headed)

1. Mục **1–3** (Trang chủ) — 5 phút.  
2. Mục **13** (Biểu mẫu) — nhanh, đang NOT_RUN.  
3. Mục **4 + 10** (Khách mời).  
4. Mục **12** (TVT).  
5. Form tạo phiên **5 → 6 → 7 → 8 → 9 → 11** (cùng một phiên `CW18`, dọn cuối).

---

## Đã ghi `tc-data` (sau duyệt «tất cả»)

| ID | File |
|---|---|
| `HKG_TCH_36`–`38` + siết `03`/`09`/`14` | `tch.js` + `w7-plan-tch.js` |
| `HKG_KM_153`–`154` + siết `47`/`122`/`123` | `km.js` |
| `HKG_TSP_165`–`170` + siết `90`/`104` | `tsp.js` |
| `HKG_TVT_112` + siết `56` | `tvt-a.js` / `tvt-b.js` + `w6-plan-tvt.js` |
| `HKG_BM_01` + siết `HKG_LT_8302` | `log-tay-ado.js` |

---

## Phần B — cùng lớp nguyên nhân (probe 18/11 + phân tích) — **đề xuất thêm**

Chưa ghi `tc-data` (trừ khi QA chọn tiếp). Đã nhét vào checklist headed mục B.

| # | Rủi ro | Căn cứ | Case đề xuất | P |
|---|---|---|---|---|
| B1 | ~~Dropdown `/new` 0 option~~ | **INVALIDATED** 18/11 — QA tay click vẫn có list; probe automation đếm sai (E-01) | Không mở `TSP_171` từ finding này | — |
| B2 | ~~`/admin/dynamic-forms` Not found~~ | **INVALIDATED** — URL đúng `/admin/identity/dynamic-forms` (Quản trị hệ thống › Biểu mẫu). Đã siết `HKG_BM_01` / `LT_8302` theo URL đúng; miss #13 = màn **thiết kế** trắng sau khi vào list | Giữ `HKG_BM_01` (đúng path) | P0 |
| B3 | Tab **Xem trước** thiếu ND / TL / thành phần / giấy mời (không chỉ phiếu) | Cùng lớp #9 | `HKG_TSP_172` | P0 |
| B4 | Orphan: giấy mời / TL / sơ đồ tạo khi phiên **chưa Lưu** | Cùng lớp #11 | `HKG_TSP_173` | P1 |
| B5 | Card Chủ trì · Thư ký · Hỗ trợ · Khách mời cũng thiếu CV/ĐV / to trống | Cùng lớp #5 | Mở rộng `HKG_TSP_165` | P1 |
| B6 | Deep link `/admin/meetings/{id}` (thiếu `/config`) trắng/Not found | Smoke 17/11 | `HKG_DSP_xx` / TCH deep link | P1 |
| B7 | Chuông `99+` / không mark-read; click thông báo orphan | Smoke + probe | Siết `HKG_TCH_21` + case orphan thông báo | P1 |
| B8 | Menu mới «Quản trị hệ thống» — blank / quyền / truncate | Probe thấy mục mới | `HKG_TCH_39` inventory | P2 |
| B9 | Tab Sơ đồ chỗ ngồi trên form tạo (Tổng 0) — empty/broken | Probe tab Sơ đồ | Recheck SDC trên `/new` | P1 |
| B10 | Cột lưới / breadcrumb / tiêu đề dài bị `…` (ngoài menu trái) | Cùng lớp #1 | `HKG_DSP` / `HKG_TCH` visual | P2 |

**Probe 18/11:** `results/probe-customer-risk-…` — B1/B2 **hủy** sau QA đối chứng tay (route/selector sai). Dashboard scroll 1440×900 = khít (boss có thể soi viewport khác).

---

## Việc còn lại

- Xuất Excel + chạy checklist headed (đặc biệt #7–13 + B1/B2).  
- Chưa log ADO (`H-02`) — chờ headed + QA xác nhận.  
- Q-HKG-274 · Q-HKG-275 — BA/PO trước khi cứng #5/#6.  
- QA chọn tiếp phần B: `tất cả B` / `#B1,B2…` / `bỏ qua`.
