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

### D-09 · SATCK_13 / S05 / SATCK_54 — QA chốt sau khi đo
- **Chốt:** 2026-12-22 · QA (Phuong)
- **Kết luận:**
  1. **SATCK_13:** đứng ở trường Trang, dropdown gán không hiện HS trường khác → đúng expected «UI không cho chọn HS khác trường → Not test».
  2. **S05:** nhân viên phải tách khỏi học sinh. Đo được: lịch sử tab Giáo viên/nhân viên, ca **Hành chính sáng**, tab Học sinh không có hàng NV. Cột Kết quả Dev vẫn trống vì expected spec còn đề xuất.
  3. **SATCK_54:** màn Giám sát sĩ số chỉ check đã vào hay còn vắng. Đi muộn vẫn tính có mặt. Không đòi giờ/nhãn trên màn giám sát. Đo 21/12: lịch sử 13:35 Đúng giờ; Lớp 12D2 có mặt 1/1 → **PASS**.
- **Còn mở lúc D-09:** SATCK_52 — đã chốt ở D-10 (22/12).
- **Ảnh hưởng:** Excel `30 Chấm công` · `Bảng chấm công` · không đóng Q-SA-13.

### D-10 · SATCK_52 / S01 / S03 / S04 / S05 — QA chốt expected sau khi đo
- **Chốt:** 2026-12-22 · QA (Phuong)
- **Kết luận:**
  1. **SATCK_52:** máy trường A không công nhận điểm danh cho HS trường B vì chưa gán. Đo 21/12: HS Trang map trên TB Trang, chấm 09:05 trên TB Trường 1; lịch sử Trang không thêm 09:05; lịch sử Trường 1 không có HS Trang → **PASS**. Giả lập vẫn toast «Đã ghi lượt» vì runner tick «Cho phép PIN không có trên máy»; máy lúc đó `NGƯỜI DÙNG 0`.
  2. **S01:** lượt đầu đã Đúng giờ thì các lượt sau đánh Về sớm cho đến khi về đúng giờ. Đo: 07:00:00 Đúng giờ · 07:00:05 Về sớm → **PASS**.
  3. **S03:** lượt 12:30 không ghi đè giờ ra 11:45. Đo: 07:00 Đúng giờ · 11:45 Đúng giờ · 12:30 Ngoài ca, hàng 11:45 còn → **PASS**.
  4. **S04:** 06:50 Ngoài ca, 07:20 Muộn. Đo khớp → **PASS**.
  5. **S05:** ca học sinh và ca nhân viên khác nhau. Đo: NV 07:20 gắn ca **Hành chính sáng**, tab Học sinh không có hàng NV → **PASS**.
- **Còn mở:** **S02** — QA hỏi vì sao 09:00 là Đúng giờ. Lượt 21/12 ghi 3 hàng Đúng giờ. Chụp lại 22/12 cùng mã: 07:00 Đúng giờ · 09:00 **Muộn** · 11:45 Đúng giờ. R02 cùng ngày chụp lại vẫn 09:00 Về sớm. Hai lần đọc S02 lệch nhau → chưa chấm. Không đóng Q-SA-13.
- **Ảnh hưởng:** Excel `30 Chấm công` · `Bảng chấm công`.
### D-11 · File Xuất Excel phải đủ mọi cột dữ liệu trên danh sách (đóng Q-SA-13)
- **Chốt:** 2026-12-22 · QA (Trang) — duyệt blueprint SATEXP
- **Kết luận:** File xuất của mọi màn có cùng bộ cột dữ liệu với lưới danh sách (trừ cột thao tác), kể cả cột lấy từ thiết bị (PIN trên máy, Họ tên trên máy, Thẻ trên máy, Khuôn mặt, Máy đồng bộ) và cột Cập nhật. Thiếu cột = Failed.
- **Ảnh hưởng:** `blueprint_SATEXP_20261222.md` nhóm W0 · tiền lệ #9321, #9327

### D-12 · Phân loại dòng khi Nhập Excel: Thêm mới / Cập nhật / Không đổi theo mã
- **Chốt:** 2026-12-22 · QA (Trang)
- **Kết luận:** Xác định theo mã (khóa) của dòng. Mã chưa có → Thêm mới. Mã đã có, khác ít nhất 1 cột → Cập nhật (dù khác toàn bộ). Mã đã có, mọi cột giống hệt → Không đổi: không ghi, không phải lỗi/cảnh báo, không chặn nút Nhập. Nhập lại file vừa xuất chưa sửa → toàn bộ Không đổi.
- **Ảnh hưởng:** `blueprint_SATEXP_20261222.md` nhóm W1 (SATEXP_10..18) · bug L-30

### D-13 · Cột Cập nhật không bắt buộc có trong file Xuất Excel Trường học
- **Chốt:** 2026-12-24 · QA (Phuong)
- **Kết luận:** Cột Cập nhật trên danh sách là thời gian cập nhật. File Xuất Excel Trường học không cần cột này. `SATUI_029` không log bug. D-11 vẫn áp cho các cột dữ liệu khác.
- **Ảnh hưởng:** `not-a-bug.md` NAB-SA-07 · #9411 đang ghi Trường học thiếu Cập nhật — QA xem lại phạm vi ticket nếu cần

### D-14 · First-in last-out: lượt ngoài ca không tính lần đầu / lần cuối của ca
- **Chốt:** 2026-12-21 · QA (Phuong) — áp cột mong muốn bảng chấm công; nhắc lại 2026-12-24 khi chấm ma trận hthvietteltest
- **Kết luận:** Ghi nhận first-in last-out. Lần chấm ngoài khoảng ca **không** tính first-in / last-out của ca; lịch sử vẫn ghi hàng Ngoài ca. Lần đầu **trong** khoảng ca là first-in; lần cuối trong khoảng ca là last-out. Máy gửi Ra không đổi rule này: nếu buổi chưa có first-in hợp lệ thì lần đầu trong ca được gắn như lần vào (Đúng giờ / Muộn theo mốc muộn).
- **Ảnh hưởng:** M02, M03, M04, Q07, Q08, Q09 · `results/BANG-CHAM-CONG-2026-12-21.md` · `not-a-bug.md` NAB-SA-08
