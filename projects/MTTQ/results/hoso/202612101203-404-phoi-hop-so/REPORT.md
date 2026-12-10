# Tái hiện 404 — phối hợp Sở Văn hoá cập nhật/hoàn thành tiến độ

- **URL:** `https://ubmattran-caobang.ddns.net` (UAT)
- **Thời điểm:** 2026-12-10 ~12:03 ICT
- **Hồ sơ:** `KN-20261210-1402A968` (đã soft-delete sau đo)
- **Luồng dựng:** Ban dân chủ → MTTQ tỉnh → HĐND tỉnh → UBND tỉnh → **Sở Xây dựng** (xử lý chính) → giao phối hợp **Sở Văn hoá, Thể thao và Du lịch**
- **Tài khoản đo:** `QA-AT-so-xaydung`, `QA-AT-so-vanhoa` (role `SO_NGANH_UBND_TINH`)

## Thao tác nhìn thấy

### Sở Xây dựng (xử lý chính)
- Cập nhật tiến độ
- Giao đơn vị phối hợp
- Lịch sử xử lý chi tiết
- Quay lại UBND giao việc
- Gửi đánh giá (đáy trang)

Ảnh: `so-xd-01b-sau-dong-modal.png`

### Sở Văn hoá (phối hợp) — trước Tiếp nhận
- **Tiếp nhận** (trên card đơn vị phối hợp)
- Lịch sử xử lý chi tiết

Ảnh: `so-vh-01b-sau-dong-modal.png`

### Sở Văn hoá — sau Tiếp nhận
- **Cập nhật tiến độ** (card phối hợp, trạng thái «Đang làm»)

Ảnh: `so-vh-02-sau-tiep-nhan.png`

### Modal «Cập nhật tiến độ» (Sở Văn hoá)
- Nút **Hoàn thành** (xanh)
- Nút **Lưu** (đỏ) — chỉ cập nhật tiến độ
- Nút **Hủy**

Ảnh: `so-vh-03-modal-mo.png`

## Kết quả bắt 404

| Cách đo | Kết quả |
|---|---|
| API `PUT .../petition-assignment/progress/{aid}` | HTTP **200** |
| API `POST .../petition-assignment/complete/{aid}` (có nội dung kết quả) | HTTP **200** |
| API complete thiếu nội dung | HTTP **403** «Vui lòng nhập nội dung kết quả.» |
| UI mở chi tiết hồ sơ bằng `QA-AT-so-vanhoa` | HTTP **200**, không trang 404 |
| UI bấm Hoàn thành trong modal (lượt `bam-hoan-thanh-modal-404`) | **Chưa bắt được HTTP 404** trên network; trang vẫn ở Detail |

**Verdict lượt này:** dựng đúng luồng và chụp đủ thao tác Sở ngành được. **Chưa tái hiện ổn định lỗi 404** khi cập nhật/hoàn thành tiến độ trên UAT bằng automation (API thành công; UI click chưa ra trang 404).

## Ảnh chứng minh thao tác

Xem các file `so-xd-*.png`, `so-vh-*.png` cùng thư mục.
