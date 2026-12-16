# Blueprint — TC sâu hơn (checklist control) · màn chức năng chính · 2026-12-16

> **Cổng cứng** — trả lời `ok` / chỉnh phạm vi rồi mới sinh (`K-05`).  
> Prefix đề xuất: **`SATD`** (SmartAttend Deep) — sheet thêm vào `testcase_SmartAttend.xlsx` (1 file).  
> Bộ SATUI gói A (263) **giữ nguyên**; đợt này **chỉ bổ sung** case sâu, không regenerate.

---

## 1. Màn chức năng chính (đề xuất phạm vi sâu)

Ưu tiên theo luồng nghiệp vụ: **đăng nhập → danh mục → học sinh/thiết bị → điểm danh → báo cáo**.

| # | Màn | Path | Vì sao là chính | Control chính (probe) | Độ sâu đề xuất |
|---|---|---|---|---|---|
| **P0-1** | SSO Đăng nhập | `/` + authserver | Cổng vào mọi case | textbox user/MK, checkbox Ghi nhớ, nút Đăng nhập, VNeID | CL auth đầy đủ (mục 21) |
| **P0-2** | Dashboard | `/dashboard` | Giám sát realtime | radio kỳ, KPI, Xuất/Lập lịch, sidebar | EG + radio + presence |
| **P0-3** | Trường học | `/thiet-lap/truong` | Phạm vi tenant/trường | textbox Tên, mã auto, mô tả, lưới, Xuất/Nhập, Thêm/Sửa/Xóa | CL textbox + CRUD + lưới + import |
| **P0-4** | Năm học, khối, lớp | `/khai-bao/danh-muc` | Tiền đề form HS | tab, droplist phụ thuộc, Thêm năm học | CL tab + CRUD + droplist |
| **P0-5** | Thời gian điểm danh | `/thiet-lap/ca` | Rule muộn/sớm | giờ bắt đầu/muộn/về sớm, droplist buổi | CL + ⚠0 phút muộn (Q-SA-11) |
| **P0-6** | Học sinh | `/khai-bao/khuon-mat` | Nghiệp vụ cốt lõi | Họ tên, năm sinh, Trường→Lớp, Xuất/Nhập, ★ face | CL form + CRUD; ★ enroll = Not test / BLOCKED DATA nếu thiếu HW |
| **P0-7** | Thiết bị | `/thiet-lap/thiet-bi` | Nguồn điểm danh | Serial, trường, trạng thái online | CL CRUD; ★ HW Online = ST khi có máy |
| **P0-8** | Khu vực điểm danh | `/thiet-lap/khu-vuc` | Gắn vị trí–TB | Mã/Tên, Xuất/Nhập | CL CRUD rút gọn |
| **P0-9** | Giám sát thiết bị | `/giam-sat` | Vận hành realtime | Serial, Làm mới, Xuất hoạt động | EG + filter; ★ mất kết nối |
| **P0-10** | Lịch sử điểm danh | `/bao-cao/diem-danh` | Kết quả điểm danh | khoảng ngày, mã/họ tên, lớp, lưới | CL date range + tìm + lưới |
| **P0-11** | Điểm danh theo buổi | `/bao-cao/theo-buoi` | Muộn/sớm theo buổi | ngày, lớp, cột muộn/sớm | EG + filter |

### Ngoài phạm vi đợt sâu này (giữ SATUI gói A hiện có)

M06 Lập lịch BC · M08 Chưa ánh xạ · M09 Nghỉ phép · M10 Thẻ (HW Not test) · M12 Sĩ số · M13 Webhook · M16–M17 BC khác · M18 Sao lưu · M19 Đồng bộ 2 máy · M20 Nhập liệu · M24 Lịch học · M25 Nhân viên · M26 Kết nối · M27 HDSD — **không bung CL đầy đủ** trừ khi QA mở thêm.

---

## 2. Độ sâu = gì (so với gói A đang có)

| | Gói A (SATUI đã có) | Đợt sâu `SATD` (đề xuất) |
|---|---|---|
| Mỗi màn | ~8–16 case: mở, tìm, 1 CRUD, 1 invalid, xuất/nhập presence | **Checklist control** đủ mục đã chọn: textbox, droplist, lưới, nút, popup, CRUD, import |
| BVA | ⚠0 nếu chưa số | Vẫn **⚠0 / BLOCKED SPEC** — không bịa ngưỡng (Q-SA-07…12) |
| ★ HW | Có case đánh dấu | Giữ Not test / BLOCKED DATA theo D-03 |
| Ước số | 263 | **+ ~180–260** case mới trên 11 màn P0 (~20–30/màn) |

### Mục checklist sẽ giữ nguyên (không lược) trên màn P0 CRUD

- Mục 2 Textbox (Tên / Họ tên / Serial / tìm kiếm) — chỗ không có MIN/MAX → `⚠ HỎI QA`
- Mục 3–4 Droplist / combobox phụ thuộc (Trường→Lớp)
- Mục 5 Date (báo cáo P0-10/11)
- Mục 13 Button (Tìm, Xóa lọc, Xuất, Nhập, Thêm)
- Mục 14 Popup confirm xóa
- Mục 15 Lưới (phân trang, empty, cột)
- Mục 18 CRUD
- Mục 21 Auth (chỉ P0-1)

**Cố ý bỏ / không bung** (ghi để duyệt): mục 11 Rich text · 16 Workflow (Q-SA-06 chưa chốt) · 19 Security active · Dark mode.

---

## 3. Cây TC (ASCII)

```
FEATURE: SmartAttend Deep (màn chính)     prefix SATD     ~200–260 TC + 2 charter
│
├─ P0-1  Auth SSO ..................................... ~25  (CL mục 21 + EP sai MK)
├─ P0-2  Dashboard .................................... ~12
├─ P0-3  Trường học ................................... ~35  (textbox Tên + CRUD + lưới + Xuất/Nhập)
├─ P0-4  Năm học / khối / lớp ......................... ~28  (tab + droplist)
├─ P0-5  Thời gian điểm danh .......................... ~22  (⚠0 phút muộn)
├─ P0-6  Học sinh ..................................... ~40  (form + Trường→Lớp + ★ Not test enroll)
├─ P0-7  Thiết bị ..................................... ~25
├─ P0-8  Khu vực ...................................... ~18
├─ P0-9  Giám sát TB .................................. ~15
├─ P0-10 Lịch sử điểm danh ............................ ~22
├─ P0-11 Điểm danh theo buổi .......................... ~18
│
└─ ⚠ CHỖ HỞ
   ├─ Q-SA-07…12  Ngưỡng BVA / phút muộn — case biên số = BLOCKED đến khi chốt
   ├─ Q-SA-06     Workflow điểm danh — không gen ST chuyển trạng thái
   ├─ Q-SA-04     Chỉ admin_A — không gen ma trận quyền
   ├─ Q-UI-02     File mẫu Nhập Excel — case import cần fixture
   └─ D-03        ★ face/vân tay / 2 máy — Not test hoặc BLOCKED DATA
```

---

## 4. Output khi được `ok`

1. Sinh `SATD_*` → **thêm sheet** vào `testcases/testcase_SmartAttend.xlsx` (không file Excel mới).
2. Cập nhật sheet `Tat-ca` / `Tổng quan`.
3. Jordan review → chờ chọn `#…` rồi mới sửa (`H-01`).
4. Charter ET deep (2): form CRUD Trường·HS · báo cáo lọc ngày.

---

## 5. Cần bạn chọn

Trả lời một dòng, ví dụ:

- `ok` — duyệt đúng 11 màn P0 + độ sâu CL như trên  
- `ok + thêm M25 Nhân viên, M18 Sao lưu` — mở thêm màn  
- `chỉ P0-3,P0-6,P0-10` — thu hẹp  
- `chưa ok — …` — chỉnh  

**Chưa có `ok` → chưa sinh hàng loạt.**
