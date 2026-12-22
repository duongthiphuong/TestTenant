# UI prototype Claude — Layout web app quản trị dùng chung

> **Lưu:** 2026-12-18 · QA (Phuong)  
> **Nguồn:** https://claude.ai/artifact/19i4YevEeBLVx6z2srbCbc (`#page-e24a7705410f`)  
> **Frame UUID:** `01374146-8c71-4e4c-8b34-163468744ac3` · ver `1797583358-5a6e`  
> **Design system:** namespace `trung-tam-hoc-tap-so` (copy từ artifact DS riêng)  
> **Tạo trên files:** 2026-12-15T07:20:00Z

Artifact Claude yêu cầu đăng nhập để xem canvas trên browser; nội dung màn hình đã bắt qua network (`project/*.dc.html`) và lưu offline tại đây. Hash `#page-e24a7705410f` là id runtime Claude — không trùng `pages[].id` trong `canvas.json`; toàn bộ 3 tab canvas đã lưu.

---

## 3 tab canvas

| Tab | Id | Nội dung |
|---|---|---|
| Quản trị | `page-1` | Khung dùng chung + 3 cổng + sub-layout chi tiết |
| Công khai | `page-x042w5` | Web công khai Trung tâm (desktop + mobile khóa học) |
| Mobile – Người dân | `page-ljioam` | App người dân: chào mừng → OTP → lịch / khóa học |

---

## Danh sách màn hình (20)

### A. Quản trị / khung dùng chung

| File | Tiêu đề board | Ghi chú ngắn |
|---|---|---|
| `Main.dc.html` | Đặc tả khung dùng chung | App shell chung 3 cổng · sidebar 264 · navbar 64 · Ctrl+K |
| `CongNghiepVu.dc.html` | Cổng nghiệp vụ – Lớp học | Menu lớp/điểm danh/khóa số liệu/chỉ số TT42 · KPI tăng lượt |
| `CongQuanTriDonVi.dc.html` | Cổng quản trị đơn vị – Tài khoản | Quản trị tỉnh · TK · vai trò · ngưỡng · danh mục |
| `AdminCenter.dc.html` | Cổng vận hành – Nhánh tỉnh | PA3 · 5 tenant/tỉnh · cấp nhánh · sự cố triển khai |
| `ChiTietDacTa.dc.html` | Đặc tả sub-layout chi tiết | Breadcrumb · badge · KPI · tabs · cột phụ |
| `ChiTietLopHoc.dc.html` | Chi tiết lớp học | Trạng thái «Chờ khóa số liệu» · chặn khóa khi thiếu điểm danh |
| `ChiTietHocVien.dc.html` | Chi tiết hồ sơ học viên | Mask định danh · thẻ QR · lượt / buổi có mặt |

### B. Công khai (web dân)

| File | Tiêu đề board |
|---|---|
| `CK-GioiThieu.dc.html` | Trang chủ TT cộng đồng |
| `CK-KhoaHoc.dc.html` | Danh mục khóa học |
| `CK-KhoaHoc-Mobile.dc.html` | Khóa học – điện thoại |
| `CK-TinTuc.dc.html` | Tin tức, thông báo |
| `CK-TinChiTiet.dc.html` | Chi tiết tin |

### C. Mobile người dân

| File | Tiêu đề board |
|---|---|
| `MB-ChaoMung.dc.html` | Chào mừng |
| `MB-DangNhap.dc.html` | Đăng nhập SĐT / OTP (+ VNeID) |
| `MB-NhapMa.dc.html` | Nhập mã 6 số |
| `MB-DangKy.dc.html` | Tạo TK (họ tên, SĐT, năm sinh, xã) |
| `MB-ThanhCong.dc.html` | Tạo TK thành công |
| `MB-TrangChu.dc.html` | Trang chủ HV · chuyên cần · tiến độ |
| `MB-LichHoc.dc.html` | Lịch học |
| `MB-KhoaHoc.dc.html` | Khóa học đang mở |

Mỗi màn có bản text rút: `project/<tên>.txt`. Index: `project/INVENTORY.json` · metadata canvas: `project/canvas.pretty.json` · token DS: `project/ds/trung-tam-hoc-tap-so/tokens.json`.

---

## Đối chiếu nhanh với README nghiệp vụ

| UI prototype | Tài liệu / quyết định hiện có | Ghi chú |
|---|---|---|
| 3 cổng: Vận hành / Quản trị đơn vị / Nghiệp vụ | Tong-quan · D-04 | Khớp cấu trúc |
| Chỉ số tăng lượt + ngưỡng nhóm xã | §4.2 · TT42 | Khớp KPI trên list lớp |
| Khóa số liệu + cảnh báo buổi thiếu điểm danh | Q-EL-05 còn mở | UI đã thể hiện «chặn trước khi khóa» |
| Web công khai: giới thiệu, khóa học, tin | MVP CMS / trang công khai | Khớp; đăng ký web = liên hệ TT/cán bộ thôn |
| App mobile người dân (OTP, lịch, đăng ký lớp) | README: Flutter **sau** / GĐ2+ | **Lệch phạm vi** — cần confirm (Q-EL-15) |
| Đăng nhập VNeID trên mobile | Chưa có trong pending | Cần confirm (Q-EL-16) |
| Mask «số định danh» trên hồ sơ HV | Q-EL-11 CCCD | UI dùng «định danh» + mask |
| PA3: 5 tenant / tỉnh | D-04 PA3 | UI AdminCenter giả định 5 nhóm tenant |

Kế hoạch làm việc: `PLAN.md`. Câu hỏi mới: `../../pending/README.md` (Q-EL-15…).
