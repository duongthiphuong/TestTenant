# Quyết định đã chốt — ELearning

Agent bắt buộc đọc trước khi làm (`K-04`). Chưa ai chốt thì thuộc `pending/`.

---

### D-01 · Tên thư mục repo là ELearning
- **Chốt:** 2026-12-15 · QA (Trang) — init dự án
- **Kết luận:** folder = `projects/ELearning/`. Tên sản phẩm: «Trung tâm học tập số» / e-learning.
- **Ảnh hưởng:** `bug-routing.yml`, mã câu hỏi `Q-EL-*`, đường dẫn báo cáo.

### D-05 · Giai đoạn hiện tại = tìm hiểu tài liệu, chưa có hệ để xem
- **Chốt:** 2026-12-15 · QA (Trang)
- **Kết luận:** Dev mới bắt đầu; **chưa có bản dựng / URL**. QA làm task tìm hiểu dự án (đọc doc,
  nắm luồng, gom `pending/`). **Không** gen TC hàng loạt, **không** chạy test, **không** ép cung cấp
  account/BASE_URL cho đến khi có môi trường.
- **Ảnh hưởng:** README §0 · §6 · §10–11; Q-EL-01…03, 07–08 giữ treo nhưng không chặn việc đọc doc.

### D-06 · ADO project / team log bug
- **Chốt:** 2026-12-15 · QA (Trang) — đóng Q-EL-09
- **Kết luận:** `adoProject: E-Learning` · `adoTeam: E-Learning Team` · Iteration path
  `E-Learning\Sprint 1` (từ URL taskboard). Area path: chưa khai (dùng mặc định ADO).
- **Nguồn:** https://dev.azure.com/bpn25106/E-Learning/_sprints/taskboard/E-Learning%20Team/E-Learning/Sprint%201
- **Ảnh hưởng:** `cau-hinh-ado/bug-routing.yml` · `ado-sprints.yml` · README §9

### D-02 · Một học viên có mặt ≥1 buổi trong lớp đủ điều kiện = 1 lượt
- **Chốt:** 2026-12-07 · BA (Ngô Thị Hoài) — MVP Q2 «Điều chỉnh» → rà soát Đồng ý
- **Kết luận:** «Chỉ cần đi học 1 buổi là tính 1 lượt.» Không cần «khóa lớp cho học viên» theo nghĩa cũ của câu hỏi.
- **Nguồn:** `docs/MVP-Phan-tich-nghiep-vu.xlsx` sheet «Câu hỏi về nghiệp vụ» Q2
- **Ảnh hưởng:** expected case điểm danh / sinh lượt; vẫn còn mở: chặn khóa khi còn buổi chưa điểm danh (đề xuất PRD).

### D-03 · Mốc nguồn lượt: ngày kết thúc lớp vs ngày bắt đầu dùng phần mềm
- **Chốt:** 2026-12-07 · BA — MVP Q3 «Xác nhận»
- **Kết luận:** Lấy ngày kết thúc lớp. Kết thúc **trước** ngày bắt đầu dùng hệ thống → nguồn nhập tay. Kết thúc **đúng hoặc sau** ngày bắt đầu dùng hệ thống → nguồn hệ thống (kể cả đã khai giảng sổ giấy). Chặn khoảng nhập tay chồng nguồn.
- **Nguồn:** MVP Q3
- **Ảnh hưởng:** case nhập lượt lịch sử / lớp biên giao.

### D-04 · Stack & tổ chức dữ liệu PA3 (theo tài liệu tổng quan — chưa verify trên hệ)
- **Chốt:** theo tài liệu init 2026-12-15 — chưa phải xác nhận chạy thật
- **Kết luận tài liệu:** AdminCenter React · web Orchard Core · API ABP · PostgreSQL · SSO cán bộ · Flutter sau. PA3: mỗi tỉnh nhiều tenant/vùng theo nhóm nghiệp vụ.
- **Nguồn:** `docs/Tong-quan-ve-he-thong.docx` §4
- **Ảnh hưởng:** giả định kỹ thuật khi viết case; lệch hệ thật → ghi pending, không sửa silent.
