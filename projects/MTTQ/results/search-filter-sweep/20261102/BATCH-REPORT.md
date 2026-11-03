# Sweep search / filter — Lắng nghe dân nói

**Môi trường:** `https://ubmattran-caobang.ddns.net`  
**Tài khoản:** `admin_A`  
**Thời điểm:** 2026-11-02  
**Phạm vi:** mọi màn admin có ô tìm / bộ lọc (discover sidebar + force catalog)  
**Lane:** exploratory UI · evidence trong `shots/`, `sweep-results.json`, `deep-verify.json`, `deep2.json`, `combo-final.json`

---

## Tóm tắt

| Hạng mục | Kết luận |
|---|---|
| Search phân biệt hoa/thường | **Lỗi hệ thống trên nhiều màn** (cùng họ L-69 / #8583) |
| Bộ lọc trạng thái catalog | **Đúng** khi dùng đúng param (`IsActive` hoặc `Status=Active\|Inactive`) |
| Kết hợp Từ khóa + trạng thái | **AND đúng** trên các catalog đã đo |
| Báo cáo / Workflow | Search **không** phân biệt hoa thường (PASS) |
| Identity Users/Roles/CMS | **BLOCKED** — datatable ABP, chưa bắt chắc ô lọc |

---

## 1) Search hoa/thường

| Màn | Token thử | Thường | Hoa | Kết quả |
|---|---|---|---|---|
| Danh mục › Tỉnh/TP | `qa` / `QA` | 0 | 2 | **FAIL** (= L-69) |
| Danh mục › Xã/Phường | `qatk` / `QATK` | 0 | 1 | **FAIL** |
| Danh mục › Lĩnh vực | `lv` / `LV` | 0 | 17 | **FAIL** |
| Danh mục › Nhóm lĩnh vực | `qa` / `QA` | 0 | 4 | **FAIL** |
| Danh mục › Đối tượng | `qa` / `QA` | 0 | 2 | **FAIL** |
| Danh mục › Trạng thái | `new` / `NEW` | 0 | 1 | **FAIL** |
| Danh mục › Cấp đơn vị | `qa` / `QA` | 0 | 2 | **FAIL** |
| Hồ sơ kiến nghị | `kn-202…` / `KN-202…` | 0 | có | **FAIL** |
| Tổng quan | `ubnd` / `UBND` | 0 | 9 | **FAIL** |
| Quản lý thông báo | `hđnd` / `HĐND` | 0 | 376 | **FAIL** |
| Báo cáo | `qa` / `QA` | có | có | **PASS** |
| Cấu hình quy trình | `qt` / `QT` | có | có | **PASS** |
| Thông báo inbox / Users / Roles / CMS / AppVersions / UserGuides | — | — | — | **BLOCKED** (thiếu dữ liệu hoặc ô search ABP chưa đo chắc) |

**Mong muốn chung:** ô Từ khóa không phân biệt hoa/thường.

**Ghi chú HS kiến nghị:** ô mã trên lưới dính ngày (`KN-…D302/11/2026`). Mã thật là `KN-20261102-606938D3` — search đúng mã hoa thì ra 1 HS; chữ thường → rỗng.

---

## 2) Bộ lọc trạng thái (đơn)

| Màn | Param đúng | Hành vi |
|---|---|---|
| Tỉnh/TP, Xã/Phường, Cấp đơn vị | `IsActive=true\|false` | **PASS** — nhãn Đang/Không hoạt động khớp |
| Lĩnh vực, Nhóm lĩnh vực, Đối tượng, Trạng thái (catalog) | `Status=Active\|Inactive` | **PASS** — tách Đang dùng / Ngưng dùng đúng |
| Cùng các màn trên | `IsActive` hoặc `Status=true/false` | **không có tác dụng** (trả full list) — param sai, không phải droplist UI hỏng |

---

## 3) Kết hợp Từ khóa + trạng thái (AND)

| Màn | Thử | Kết luận |
|---|---|---|
| Tỉnh/TP | `Filter=QA` + `IsActive=false` → có; `+ IsActive=true` → 0 | **PASS** |
| Xã/Phường | `Filter=QATK` + inactive → 1; + active → 0 | **PASS** |
| Cấp đơn vị | tương tự QA + inactive | **PASS** |
| Lĩnh vực | `Filter=QA` + `Status=Inactive` → 2; + Active → 0 | **PASS** |
| Đối tượng | tương tự | **PASS** |
| Nhóm lĩnh vực | `QA` + Inactive → 3; `QA` + Active → vẫn 1 (`QAAT01` đang dùng) | **PASS** (đúng AND; có bản ghi Active chứa QA) |
| Trạng thái (catalog) | `NEW` + Active → 1; + Inactive → 0 | **PASS** |

Trên mọi combo trên, `Filter` chữ thường vẫn 0 dù trạng thái đúng → lỗi hoa/thường **còn khi kết hợp**.

---

## 4) PASS / FAIL / BLOCKED (theo màn)

- **FAIL (case-sensitive search):** Tỉnh/TP, Xã/Phường, Lĩnh vực, Nhóm lĩnh vực, Đối tượng, Trạng thái (DM), Cấp đơn vị, Hồ sơ kiến nghị, Tổng quan, Quản lý thông báo  
- **PASS (case-insensitive search):** Báo cáo, Cấu hình quy trình  
- **PASS (status + combo AND):** các catalog ở §2–§3  
- **BLOCKED:** Users, Roles, CMS, Thông báo (inbox), AppVersions, Hướng dẫn, Yêu cầu xóa TK  

---

## 5) Liên quan bug đã log

- **L-69 / ADO #8583** — Tỉnh/TP ô Từ khóa phân biệt hoa thường.  
- Sweep này cho thấy **cùng triệu chứng lan sang hầu hết catalog + Petitions + Home + NotificationManagement**.  
- Báo cáo / Workflow là ngoại lệ (đã xử lý CI).

**Chưa tạo ticket mới** — chờ QA chọn: mở rộng #8583 hay tách bug theo module.

---

## Evidence

`projects/MTTQ/results/search-filter-sweep/20261102/`
