# Quyết định đã chốt — SmartAttend

Agent bắt buộc đọc trước khi làm (`K-04`). Chưa ai chốt thì thuộc `pending/`.

---

### D-01 · Tên thư mục repo là SmartAttend
- **Chốt:** 2026-12-15 · QA (Trang) — init dự án
- **Kết luận:** folder = `projects/SmartAttend/`. Tên sản phẩm tài liệu: «QC SmartAttend» / «QC-SAT»
  (điểm danh, chấm công thông minh). File danh sách chức năng còn kèm QC eAuth — phạm vi đợt test
  eAuth vẫn mở (Q-SA-01).
- **Ảnh hưởng:** `bug-routing.yml`, mã câu hỏi `Q-SA-*`, đường dẫn báo cáo.

### D-02 · Môi trường giả lập — URL, mutate, không dữ liệu thật
- **Chốt:** 2026-12-15 · QA (Trang)
- **Kết luận:**
  - **BASE_URL:** `https://i-attendance.ddns.net/sgddtlangson`
  - Cấp môi trường: **giả lập** (không phải prod)
  - **Được mutate** dữ liệu (tạo/sửa/xoá) khi test
  - **Không** chứa dữ liệu thật của người dùng sản xuất
- **Ảnh hưởng:** README §6 · cleanup `QA-AUTOTEST` bắt buộc sau case · lane security/tải nặng vẫn
  cần QA gọi tên rõ trong lượt yêu cầu trước khi chạy

### D-03 · Lab thiết bị phần cứng: khuôn mặt + vân tay (không thẻ)
- **Chốt:** 2026-12-15 · QA (Trang) — duyệt blueprint + trả lời Q7
- **Kết luận:** Đợt test dùng máy điểm danh hỗ trợ **khuôn mặt (face)** và **vân tay**. **Không** có HW thẻ trong lab → case gắn thẻ = `Not test` (không Failed). Số lượng máy vật lý: chưa chốt số cụ thể — case cần 2 máy (đồng bộ) thiếu máy thứ hai → `BLOCKED`.
- **Ảnh hưởng:** UC-05/06/08 trong bộ `SAT_*` · README §7 fixture · cleanup chỉ gỡ bản ghi test trên server, không đụng máy vật lý

### D-04 · Probe M21 — 6 màn mới (đóng Q-probe-01)
- **Chốt:** 2026-12-15 · QA probe live `admin_A` (labels/DOM)
- **Kết luận:** Submenu đã map thêm:
  | Màn | Path |
  |---|---|
  | Năm học, khối, lớp | `/khai-bao/danh-muc` |
  | Thời gian điểm danh | `/thiet-lap/ca` |
  | Lịch học, ngày nghỉ | `/thiet-lap/lich-hoc` |
  | Nhân viên | `/khai-bao/nhan-vien` |
  | Các kết nối | `/ket-noi` |
  | Hướng dẫn sử dụng | `/huong-dan` |
  Nhóm **QUẢN TRỊ** với `admin_A` không thấy leaf path → mở `Q-probe-02`. Artifact: `probe-m21-dom-20261215.json`, `probe-m21-detail-20261215.json`.
- **Ảnh hưởng:** SATUI M22–M27 · blueprint Wave 2 · đóng Q-probe-01

### D-05 · File Xuất Excel phải đủ mọi cột dữ liệu trên danh sách (đóng Q-SA-13)
- **Chốt:** 2026-12-22 · QA (Trang) — duyệt blueprint SATEXP
- **Kết luận:** File xuất của mọi màn có cùng bộ cột dữ liệu với lưới danh sách (trừ cột thao tác), kể cả cột lấy từ thiết bị (PIN trên máy, Họ tên trên máy, Thẻ trên máy, Khuôn mặt, Máy đồng bộ) và cột Cập nhật. Thiếu cột = Failed.
- **Ảnh hưởng:** `blueprint_SATEXP_20261222.md` nhóm W0 · tiền lệ #9321, #9327

### D-06 · Phân loại dòng khi Nhập Excel: Thêm mới / Cập nhật / Không đổi theo mã
- **Chốt:** 2026-12-22 · QA (Trang)
- **Kết luận:** Xác định theo mã (khóa) của dòng. Mã chưa có → Thêm mới. Mã đã có, khác ít nhất 1 cột → Cập nhật (dù khác toàn bộ). Mã đã có, mọi cột giống hệt → Không đổi: không ghi, không phải lỗi/cảnh báo, không chặn nút Nhập. Nhập lại file vừa xuất chưa sửa → toàn bộ Không đổi.
- **Ảnh hưởng:** `blueprint_SATEXP_20261222.md` nhóm W1 (SATEXP_10..18) · bug L-30
