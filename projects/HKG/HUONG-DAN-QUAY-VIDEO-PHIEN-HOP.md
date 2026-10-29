# Hướng dẫn quay video — luồng một phiên họp (HKG)

Môi trường: `https://hopkhonggiay.ddns.net` · tenant **imeeting**
Phiên demo: **Demo HDSD CCHC 10/2026 (quay tay)**
Trạng thái seed: **Công bố** (chưa bắt đầu) — bạn tự bấm «Bắt đầu phiên họp» khi quay.
URL: https://hopkhonggiay.ddns.net/admin/meetings/scheduler?meetingId=f598243a-2e40-938e-4d95-9a308c69a5ad

> Mật khẩu nằm trong `account.md` (gitignore). File này chỉ ghi **alias** và tên đăng nhập.

## 1. Giấy mời / thành phần đã gắn

| Alias | Đăng nhập | Vai trong phiên (seed) | Ghi chú thao tác chính |
|---|---|---|---|
| `admin_A` | `admin` | Thành viên + admin hệ | Dựng dữ liệu, sửa form phiên nếu cần |
| `chu_tri` | `QA_chutri` | **Chủ trì** | Bắt đầu/kết thúc, điều hành, điểm danh hộ, tài liệu đã duyệt |
| `thu_ky` | `QA_TK` | **Thư ký** | Gần chủ trì: điểm danh, diễn biến, kết luận, tài liệu |
| `quan_tri` | `QA_qtri` | Thành viên (role hệ Quản trị phiên họp) | Panel Quản trị: sửa thành phần, tài liệu, phiếu |
| `nguoi_duyet_tl` | `QA_duyetTL` | **Người duyệt tài liệu** (type 6) | Duyệt/từ chối TL chờ duyệt theo chủ đề được gán |
| `nguoi_chuan_bi_tl` | `QA_cbTL` | Người chuẩn bị TL (gán chủ đề) | Thêm TL → thường **Chờ duyệt** |
| `ho_tro` | `QA_hotro` | **Hỗ trợ** | Xem + hỗ trợ kỹ thuật; **không** thêm TL cuộc họp |
| `thanh_vien` | `QA_TV` | Thành viên | Xác nhận / báo vắng / ủy quyền; biểu quyết; xem TL được share |
| `khach_moi` | `QA_khach` | Thành viên (khách) | Điểm danh cá nhân; **không** thấy TL riêng (không được share) |
| `quan_ly` | `QA_Qli` | Thành viên / QL lịch đơn vị | Duyệt phiên (nếu nháp→chờ duyệt); lịch đơn vị |
| `nguoi_uy_quyen` | `QA_uyquyen` | Thành viên (sẵn sàng nhận ủy quyền) | Đồng ý/Từ chối ủy quyền khi `thanh_vien` ủy |

## 2. Tài liệu đã seed — phân quyền

### Chủ đề A — Hồ sơ trình Ban chỉ đạo (công khai)
- `01_ToTrinh_CCHC_2027.pdf`, `02_BC_Quy3_2026.pdf`, `03_DuThao_KeHoach_2027.docx`, `04_TienDo_NhiemVu.xlsx`
- **Ai xem:** mọi thành phần trong phiên
- Chủ đề có gắn `nguoi_duyet_tl` + `nguoi_chuan_bi_tl`

### Chủ đề B — Hồ sơ nội bộ (không công khai)
- File `05_TaiLieu_NoiBo_ChiShare.pdf`, `06_NhomRieng_PhuLuc.pdf` (`isPublic=false`, đã share)
- Nhóm «Nhóm phụ lục mật» (placeholder ACL nhóm; file demo nằm ở cấp chủ đề B vì API seed không gắn được file vào nhóm)
- **Được share xem:** `chu_tri`, `thu_ky`, `thanh_vien`, `nguoi_duyet_tl`
- **Không share (để đối chứng trên camera):** `ho_tro`, `khach_moi`, `quan_ly`, `nguoi_uy_quyen`, `nguoi_chuan_bi_tl`, `quan_tri`, `admin_A`

Khi quay: 2 cửa sổ panel Tài liệu — `thanh_vien` (thấy A+B gồm 05/06) vs `ho_tro`/`khach_moi` (chỉ thấy A).

> ACL đã đối chứng API `get-document-topics`: `ok=true`.

## 3. Kịch bản quay (một take / nhiều đoạn ghép)

### Đoạn 1 — Giấy mời & phản hồi (trước giờ họp)
1. Đăng nhập `thanh_vien` → Trang chủ / Lịch họp cá nhân → mở phiên demo.
2. Màn hình chờ: **Xác nhận tham dự** (hoặc quay nhánh Báo vắng / Ủy quyền cho `nguoi_uy_quyen`).
3. (Tùy chọn) `nguoi_uy_quyen` đăng nhập → **Đồng ý ủy quyền** → Tham gia.
4. Lặp nhanh với `ho_tro`, `khach_moi`: xác nhận tham dự.

### Đoạn 2 — Chuẩn bị & duyệt tài liệu
1. `nguoi_chuan_bi_tl` → vào phiên / thông báo → thêm 1 file PDF nhỏ vào chủ đề công khai → trạng thái **Chờ duyệt**.
2. `nguoi_duyet_tl` → duyệt file vừa thêm (hoặc từ chối + lý do nếu muốn quay nhánh).
3. Đối chứng phân quyền: `thanh_vien` thấy TL riêng; `ho_tro`/`khach_moi` không thấy TL riêng.

### Đoạn 3 — Bắt đầu phiên & điều hành
1. `chu_tri` → Tham gia phiên họp → **Bắt đầu phiên họp** → badge **Đang diễn ra**.
2. Điểm danh (tự hoặc điểm danh hộ trên panel Thành phần).
3. Bắt đầu lần lượt nội dung trên chương trình.
4. `thanh_vien` đăng ký phát biểu → `chu_tri` duyệt / chỉ định.
5. `thu_ky` ghi diễn biến + kết luận.
6. `ho_tro` mở yêu cầu hỗ trợ (nếu UI có) — nhấn mạnh không thêm được TL cuộc họp.

### Đoạn 4 — Phiếu biểu quyết (nếu cần trong video)
1. `chu_tri` / `quan_tri` tạo hoặc chọn phiếu → Chạy phiếu.
2. `thanh_vien` gửi phiếu; chủ trì công bố kết quả.

### Đoạn 5 — Kết thúc
1. `chu_tri` **Kết thúc phiên họp** → Đã kết thúc / Hoàn thành.
2. Nhắc: phiên đã kết thúc không sửa / không khôi phục.

## 4. Checklist đối chứng nhanh trên camera

| Việc | Acc | Kỳ vọng nhìn thấy |
|---|---|---|
| Bắt đầu phiên | `chu_tri` | Nút Bắt đầu; sau đó Đang diễn ra |
| TL công khai | mọi acc trong phiên | Thấy 01–04 |
| TL riêng | `thanh_vien` | Thấy 05 + nhóm phụ lục |
| TL riêng | `ho_tro` / `khach_moi` | Không thấy 05 / nhóm mật |
| Thêm TL chờ duyệt | `nguoi_chuan_bi_tl` | File Chờ duyệt |
| Duyệt TL | `nguoi_duyet_tl` | Duyệt được file chờ |
| Hỗ trợ không thêm TL | `ho_tro` | Không có / bị chặn thêm TL phiên |

## 5. Ghi chú kỹ thuật

- Seed: `node projects/HKG/seed-demo-manual.cjs`
- Sổ ID: `seed-demo-manual.manifest.json`
- File gốc: `demo-manual-files/`
- Script **không** gọi StartMeeting — giữ Công bố cho bạn điều khiển nhịp quay.
- Tiêu đề phiên ≤ 64 ký tự (giới hạn server).
