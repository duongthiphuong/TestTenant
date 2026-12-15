# Blueprint Wave 2 — TC chi tiết theo từng màn UI · 2026-12-15

> **Cổng cứng** — chưa `ok` → chưa sinh TC (`K-05`).  
> Nguồn màn: probe live `admin_A` · `probe-screens-map-20261215.json` · shots `probe-shots/`.  
> Auth: SSO local `authserver-qctech.ddns.net` (form UserNameOrEmail + Password) — **không** VNeID trong happy path.  
> Wave 1 (`SAT_01`…`84` + bổ sung) **giữ nguyên**; Wave 2 dùng prefix **`SATUI`**, thêm sheet theo màn vào `testcase_SmartAttend.xlsx`.

---

## Đề xuất độ sâu (chọn 1)

| Gói | Nội dung mỗi màn | Ước số TC |
|---|---|---|
| **A · Chi tiết theo màn (đề xuất)** | Mở màn · lưới/empty · tìm/lọc · xóa lọc · 1 happy CRUD (nếu có Thêm) · 1 invalid bắt buộc · Xuất/Nhập nếu có · 1 EG | **~12–16 × 18 màn ≈ 220–280** |
| **B · Full checklist control** | Gói A + đủ checklist textbox/droplist/grid/upload từng field | **400+** (cần ngưỡng BVA từ PO — nhiều `⚠0`) |
| **C · Theo nhóm menu (pha)** | Làm lần lượt: Auth+Dashboard → Danh mục → Học sinh → Thiết bị/GS → Báo cáo → Kết nối | Mỗi pha ~40–70 |

**Mặc định blueprint dưới đây = gói A.** Full CL (gói B) chỉ bung field đã probe; BVA vẫn `⚠0` nếu chưa có số.

---

## Bản đồ màn (probe)

```
LANDING công khai (/sgddtlangson)
   └─ Đăng nhập → SSO authserver-qctech (tenant sgddtlangson)
         └─ callback → /dashboard

Sidebar (probe):
 TỔNG QUAN · DANH MỤC NHÀ TRƯỜNG · HỌC SINH · NHÂN VIÊN · THIẾT BỊ
 GIÁM SÁT · BÁO CÁO · KẾT NỐI VÀ ĐỒNG BỘ · QUẢN TRỊ · TRỢ GIÚP
```

| # | Màn (H1) | Path | Lưới | Control chính (probe) | Ghi chú |
|---|---|---|---|---|---|
| M01 | Landing + SSO Đăng nhập | `/` + authserver | – | text user/email, password, Ghi nhớ, Quên MK, VNeID | P0 |
| M02 | Dashboard / Thống kê | `/dashboard` | – | radio 1 ngày/tuần/tháng, KPI TB, Xuất BC | |
| M03 | Trường học | `/thiet-lap/truong` | ✓ | tìm Tên/mã, Thêm, Xuất/Nhập Excel, Xóa lọc | CRUD |
| M04 | Thiết bị | `/thiet-lap/thiet-bi` | ✓ | Serial, Thêm mới, lọc | ★ HW |
| M05 | Khu vực điểm danh | `/thiet-lap/khu-vuc` | ✓ | Thêm khu vực, Xuất/Nhập | |
| M06 | Lập lịch báo cáo | `/thiet-lap/lich-bao-cao` | ✓ | Phạm vi/Chu kỳ/…, Xem BC đã lưu | |
| M07 | Học sinh (khai báo KM) | `/khai-bao/khuon-mat` | ✓ | tìm, Thêm, Xuất/Nhập, Nhận diện thử, checkbox | ★ face |
| M08 | Định danh chưa ánh xạ | `/khai-bao/chua-anh-xa` | ✓ | Thêm PIN, gợi ý ánh xạ | |
| M09 | Nghỉ phép, bỏ tiết | `/khai-bao/nghi-phep` | ✓ | Thêm đơn | |
| M10 | Thẻ RFID | `/khai-bao/hoc-sinh-the` | ✓ | tìm mã/tên | UI OK; HW thẻ = Not test (D-03) |
| M11 | Giám sát thiết bị | `/giam-sat` | ✓ | Serial, Làm mới, Xuất hoạt động | ★ HW |
| M12 | Giám sát sĩ số | `/giam-sat/truc-tiep` | ✓ | Làm mới | |
| M13 | Địa chỉ nhận cảnh báo | `/giam-sat/canh-bao-webhook` | – | URL https://…, Lưu | |
| M14 | Lịch sử điểm danh | `/bao-cao/diem-danh` | ✓ | từ/đến ngày, mã/họ tên, lớp, Tìm/Xóa lọc | |
| M15 | Điểm danh theo buổi | `/bao-cao/theo-buoi` | ✓ | ngày, lớp, đi muộn/về sớm… | |
| M16 | Hoạt động thiết bị | `/bao-cao/hoat-dong-thiet-bi` | ✓ | khoảng ngày, Tìm | |
| M17 | Báo cáo đã lưu | `/bao-cao/da-luu` | ✓ | chu kỳ, trạng thái | |
| M18 | Sao lưu, khôi phục | `/quan-ly/sao-luu` | – | Tải backup, Chọn file/thư mục/zip, checkbox thay ảnh | upload |
| M19 | Đồng bộ giữa thiết bị | `/quan-ly/dong-bo-thiet-bi` | – | 2 select TB, Chuyển dữ liệu | ★ 2 máy |
| M20 | Giám sát nhập dữ liệu | `/quan-ly/giam-sat-nhap-lieu` | ? | Probe: trống / chưa render | BLOCKED hoặc ET |
| M21 | Meta submenu (probe) | — | — | Đã probe 2026-12-15 → M22–M27 | Q-probe-01 đóng |
| M22 | Năm học, khối, lớp | `/khai-bao/danh-muc` | ✓ | Tab Năm học/Khối/Lớp · Thêm năm học · Xuất/Nhập | DANH MỤC |
| M23 | Thời gian điểm danh | `/thiet-lap/ca` | ✓ | Thêm mới · Xuất/Nhập · cột buổi/muộn/về sớm | DANH MỤC |
| M24 | Lịch học, ngày nghỉ | `/thiet-lap/lich-hoc` | ✓ | Tab Ngày nghỉ / Lịch tuần · Thêm ngày nghỉ · Xuất/Nhập | DANH MỤC |
| M25 | Nhân viên | `/khai-bao/nhan-vien` | ✓ | CRUD · tìm · Xuất/Nhập · Nhận diện thử · ★ face/vân tay | NHÂN VIÊN |
| M26 | Các kết nối | `/ket-noi` | ✓ | Thêm kết nối · Hướng dẫn bên kết nối | KẾT NỐI |
| M27 | Hướng dẫn sử dụng | `/huong-dan` | – | Mục lục chức năng | TRỢ GIÚP |
| — | QUẢN TRỊ leaf | ⚠ chưa thấy path | | admin_A bung menu không ra leaf | Q-probe-02 |

---

## Cây TC (gói A) — prefix `SATUI`

```
FEATURE: SmartAttend UI theo màn          prefix SATUI          dự kiến ~250 TC + 3 charter
│
├─ M01  Landing + SSO Đăng nhập ..................................... 12
│  ├─ [EG] Mở landing · nút Đăng nhập → form SSO .................... 2
│  ├─ [EG] Login admin_A thành công → /dashboard .................... 1   (delta SAT_01)
│  ├─ [EP] Sai MK · trống user · trống MK · user không tồn tại ...... 4
│  ├─ [EG] Ghi nhớ đăng nhập (quan sát) · Quên MK presence .......... 2
│  ├─ [EG] Không bấm VNeID trong happy path; VNeID = charter/Not test 1
│  └─ [EG] Đăng xuất từ app ......................................... 1
│
├─ M02  Dashboard ................................................... 8
│  ├─ [EG] Mở /dashboard sau login · KPI/thiết bị hiện .............. 2
│  ├─ [EP] Đổi radio 1 ngày / 1 tuần / 1 tháng ...................... 3
│  ├─ [EG] Xuất báo cáo (nếu có) · deep link KPI .................... 2
│  └─ [EG] Responsive 1366 & 390 ghi nhận ........................... 1
│
├─ M03  Trường học .................................................. 14
│  ├─ [EG] List + empty/có dữ liệu · cột Mã/Tên/Mô tả/TT ............ 2
│  ├─ [EG] Thêm QA-AUTOTEST-TRUONG-* · Sửa · (Xóa+confirm) .......... 3
│  ├─ [EP] Thêm thiếu tên · tìm có/không ra · Xóa lọc ............... 4
│  ├─ [EG] Xuất Excel · Nhập Excel (1 file hợp lệ + 1 sai đuôi) ..... 3
│  ├─ [BVA] độ dài mã/tên ........................................... ⚠0 Q-SA-07
│  └─ [CL] checklist textbox/grid — gói A rút gọn; full = gói B
│
├─ M04  Thiết bị .................................................... 14
│  ├─ [EG] List · Thêm QA-AUTOTEST-TB-* · tìm Serial ................ 4
│  ├─ [ST] Online/Offline đối chiếu HW .............................. 2
│  ├─ [EP] Thêm thiếu serial · lọc · Xóa lọc ........................ 3
│  ├─ [EG] ★ Khởi động lại / đồng bộ giờ (nếu có trên UI chi tiết) .. 2
│  └─ [EG] GATE firmware Not test mặc định .......................... 1
│
├─ M05  Khu vực điểm danh ........................................... 10
├─ M06  Lập lịch báo cáo ............................................ 10
├─ M07  Học sinh + khuôn mặt ........................................ 18  ★ face/vân tay
│  ├─ [EG] List · Thêm HS · tìm · Xuất/Nhập · Nhận diện thử ......... 8
│  ├─ [EG] ★ Enroll face · enroll vân tay · trạng thái KM trên lưới . 4
│  ├─ [EP] thiếu mã/họ tên · tìm không ra ........................... 3
│  └─ [EG] Checkbox hàng / chọn nhiều (quan sát) .................... 2
│
├─ M08  Định danh chưa ánh xạ ....................................... 10
├─ M09  Nghỉ phép / bỏ tiết ......................................... 10
├─ M10  Thẻ RFID (UI) ............................................... 8   HW thẻ Not test
├─ M11  Giám sát thiết bị ........................................... 12  ★
├─ M12  Giám sát sĩ số .............................................. 8
├─ M13  Webhook cảnh báo ............................................ 8
│  └─ [EP] URL rỗng · không phải https · Lưu hợp lệ ............... 3 + ⚠0 format
├─ M14  Lịch sử điểm danh ........................................... 12
├─ M15  Điểm danh theo buổi ......................................... 12
├─ M16  Hoạt động thiết bị .......................................... 10
├─ M17  Báo cáo đã lưu .............................................. 8
├─ M18  Sao lưu / khôi phục ......................................... 12  upload
├─ M19  Đồng bộ giữa thiết bị ....................................... 10  ★ 2 máy
├─ M20  Giám sát nhập liệu .......................................... 2   presence / BLOCKED
├─ M21  Meta xác nhận bản đồ M22–M27 ................................ 1
├─ M22  Năm học, khối, lớp (3 tab) .................................. ~14
├─ M23  Thời gian điểm danh ......................................... ~12
├─ M24  Lịch học, ngày nghỉ (2 tab) ................................. ~14
├─ M25  Nhân viên + ★ face/vân tay .................................. ~16
├─ M26  Các kết nối ................................................. ~10
├─ M27  Hướng dẫn sử dụng ........................................... 4
│
└─ ⚠ CHỖ HỞ
   ├─ Q-probe-02  QUẢN TRỊ: admin_A không thấy leaf path — thiếu quyền hay chưa có màn?
   ├─ Q-SA-07…12  Ngưỡng BVA (giữ từ wave 1)
   ├─ Q-UI-01     Thông báo lỗi exact khi validation (copy UI)
   ├─ Q-UI-02     Nhập Excel: file mẫu + whitelist đuôi (thêm M22–M25)
   └─ ○ Gói B full checklist — chỉ khi chọn gói B
```

### Pattern mỗi màn CRUD/list (gói A)

1. Mở đúng path + H1 đúng  
2. Lưới có cột probe (hoặc empty rõ)  
3. Tìm giá trị có · không có · Xóa lọc  
4. Thêm `QA-AUTOTEST-*` (R-38) + cleanup  
5. Một field bắt buộc trống  
6. Sửa / Xóa + confirm nếu có  
7. Xuất/Nhập nếu nút có trên màn  
8. EG: double submit / Back sau lưu (1 case/màn chọn lọc)

---

## BẢNG HAPPY PATH (màn)

| Màn | Happy | Vai trò | Dữ liệu |
|---|---|---|---|
| M01 | Login SSO → dashboard | admin_A | account.md |
| M03–M06, M09 | Thêm bản ghi QA-AUTOTEST | admin_A | tạo trong case |
| M04/M07/M11/M19 | Có thao tác HW | admin_A + face/vân tay | D-03 |
| M14–M17 | Lọc ra được ≥0 dòng, không 5xx | admin_A | sau điểm danh nếu có |
| M18 | Tải backup dung lượng >0 | admin_A | file tạm |

---

## Liên quan Wave 1

| Wave 1 | Wave 2 |
|---|---|
| `SAT_*` chức năng/Excel | `SATUI_*` theo path/H1 thật |
| Không xóa | Thêm sheet `M03-Truong`, `M07-Hoc-sinh`, … |
| Trùng login/HW | Case Wave 2 ghi «delta / mở rộng SAT_xx» — không copy nguyên |

---

## Charter ET (Wave 2)

- ET-UI-01 · Sidebar + deep link mọi mục menu (timebox 40’)  
- ET-UI-02 · Modal Thêm/Sửa trên Trường·Thiết bị·Học sinh  
- ET-UI-03 · Nhập Excel / backup zip polyglot (cổng giả lập)

---
