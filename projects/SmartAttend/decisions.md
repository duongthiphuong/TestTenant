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

### D-05 · Form ca (`/thiet-lap/ca`) — thứ tự giờ + noLate (đóng phần form của Q-SA-11)
- **Chốt:** 2026-12-17 · QA (Phuong)
- **Kết luận:**
  1. Giờ sai thứ tự (Kết thúc &lt; Bắt đầu · muộn &lt; Bắt đầu) → **chặn** (không lưu)
  2. Tick «Không có giờ muộn» → ô muộn **biến mất**
  3. Bỏ tick → ô muộn **bắt buộc** trở lại
- **Ảnh hưởng:** `SATCA_32` / `40` / `41` chấm Pass/Fail (không còn Observation). Phần Q-SA-11 còn lại (phút đi muộn/về sớm ngoài form, điểm danh ngoài khung giờ) vẫn treo ở `pending/`.

### D-06 · Tên buổi trên form ca — max 128 ký tự (một phần Q-SA-07)
- **Chốt:** 2026-12-17 · QA (Phuong) — sửa cùng ngày: ban đầu ghi 255, đối chiếu UI toast «Tên buổi tối đa 128 ký tự» → chốt lại **128**
- **Kết luận:** Độ dài tối đa **Tên buổi** màn Thời gian điểm danh = **128**. Vượt max → chặn hoặc cắt ≤128; lưu nguyên &gt;128 = Fail.
- **Ảnh hưởng:** `SATCA_90` · không áp cho mã HS / username / mật khẩu (Q-SA-07 còn treo các trường đó).

### D-07 · File mẫu Nhập Excel màn ca — tự tải bằng Xuất Excel (một phần Q-UI-02)
- **Chốt:** 2026-12-17 · QA (Phuong)
- **Kết luận:** Trên `/thiet-lap/ca`, lấy mẫu bằng nút **Xuất Excel** rồi **Nhập Excel** lại file vừa tải. Không chờ Dev gửi file ngoài.
- **Ảnh hưởng:** `SATCA_62`. Các màn khác (Trường / Học sinh / …) vẫn theo Q-UI-02.

### D-08 · Chấm công E2E (ca web + giả lập Terminals) — nhãn & fixture
- **Chốt:** 2026-12-18 · QA (Phuong) · blueprint `blueprint_CK_20261218.md`
- **Kết luận:**
  - **Trường:** «Trường học của Trang» · **mã trường = `00000000`** (không phải mã thiết bị). Tạo TB gắn trường này.
  - **Giả lập:** `https://qc-gialap.ddns.net/Terminals` · alias `terminal_sim_A` · ô đặt giờ · vân tay · điểm danh.
  - **Nhãn kết quả web:** đúng giờ · muộn · ngoài ca · về sớm. Verify: `/bao-cao/diem-danh` + `/giam-sat/truc-tiep`.
  - **Seed ca (đổi được):** Bắt đầu 08:00 · Muộn 08:15 · Về sớm tùy set (seed 10:30) · Kết thúc 11:00.
  - **Đi sớm** (`t <` bắt đầu) → expected **ngoài ca** (QA: hiện chưa có nhãn/khái niệm «đi sớm»).
  - **Cho phép nhiều lần chấm** cùng HS trong ngày.
  - **Ca chồng chéo** nằm trong phạm vi bộ `SATCK_*`.
- **Ảnh hưởng:** bộ TC `SATCK_*` · đóng một phần Q-SA-11 (nhãn vào/ra theo ca đã chốt cho E2E này).
