# Full lifecycle HKG — kết quả 2026-09-17

## Phiên giữ trên web (SKIP_CLEANUP)

| Phiên | Trạng thái | Ghi chú |
|---|---|---|
| `QA-AUTOTEST-FL3-2026091707-life` | **Đang diễn ra** | Best — đã Bắt đầu + vào phòng + diễn biến |
| `QA-AUTOTEST-FL2-2026091707-life` | Công bố | Đã xác nhận / báo vắng / ủy quyền |
| `QA-AUTOTEST-FULL-2026091707-life` | Công bố | Lượt 1 |

Mở: `https://hopkhonggiay.ddns.net/` → login `chu_tri` → click tên phiên → **Tham gia phiên họp**.

## Đã chạy được (đo thật)

1. Tạo phiên (Sao chép) → Gửi duyệt → `quan_ly` Công bố  
2. Multi-acc: **Xác nhận tham gia** (thanh_vien, thu_ky, chu_tri) · **Báo vắng** (ho_tro) · mở **Ủy quyền**  
3. **Bắt đầu phiên họp** → badge **Đang diễn ra** · log Diễn biến  
4. Trong phòng click toolbar: Tài liệu · Ghi chú · Biểu quyết · Thành phần · Chat · Hỗ trợ · Điều hành  

## Chưa xong / blocker

| Mục | Lý do |
|---|---|
| Gắn phiếu vào phiên | Form «Tạo mới phiếu biểu quyết» bắt buộc **thời gian biểu quyết** (giờ/phút). Pass3 không còn toast lỗi nhưng panel Biểu quyết trong phòng vẫn **Không có phiếu** — cần seed lại (chọn mẫu + giờ + Hoàn thành rồi verify tab Phiếu lấy ý kiến trước publish) |
| % tỉ lệ biểu quyết | Phụ thuộc có phiếu + Khởi chạy + đủ người vote — chưa đo được % |

## Script

- `run-full-lifecycle.js` · `run-full-lifecycle-pass2.js` · `run-full-lifecycle-pass3.js`
- Evidence: `results/full-life-p2-*` · `results/full-life-p3-*` · `results/_fl3-verify/`
