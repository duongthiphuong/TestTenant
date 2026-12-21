# Quyết định đã chốt — ELearning

Agent bắt buộc đọc trước khi làm (`K-04`). Chưa ai chốt thì thuộc `pending/`.

---

### D-01 · Tên thư mục repo là ELearning
- **Chốt:** 2026-12-15 · QA (Trang) — init dự án
- **Kết luận:** folder = `projects/ELearning/`. Tên sản phẩm: «Trung tâm học tập số» / e-learning.
- **Ảnh hưởng:** `bug-routing.yml`, mã câu hỏi `Q-EL-*`, đường dẫn báo cáo.

### D-05 · Giai đoạn hiện tại = tìm hiểu tài liệu (+ URL UAT từ 2026-12-18, + TK Sở 2026-12-21)
- **Chốt:** 2026-12-15 · QA (Trang) — **bổ sung 2026-12-18** sau D-07 — **bổ sung 2026-12-21** sau D-08
- **Kết luận ban đầu:** Dev mới bắt đầu; chưa có bản dựng / URL → chỉ đọc doc, gom `pending/`.
- **Cập nhật 2026-12-18:** Đã có bảng URL UAT thí điểm Lạng Sơn (`D-07` / Q-EL-02 đóng).
- **Cập nhật 2026-12-21:** User cấp host DDNS + 1 TK Sở (alias `so_admin_A`). Đã login, chưa vào được
  chức năng vì chưa phân công (Q-EL-15). **Không** gen TC hàng loạt, **không** chạy batch đến khi
  TK làm việc được + QA duyệt phạm vi.
- **Ảnh hưởng:** README §0 · §6 · §10–11; Q-EL-01 (còn vai trò khác), 03 (AdminCenter), 07–08, 15–16 còn treo.

### D-08 · Host DDNS Sở đã vào ngày 2026-12-21 (quan sát, chưa thay D-07)
- **Chốt:** 2026-12-21 · user cấp URL + TK; QA probe login (chưa phải chốt PO về host chuẩn)
- **Kết luận quan sát:** Web `https://elearning-so-gddt.ddns.net/` · cổng `/gioi-thieu` · `/admin` ·
  `/organization` · auth `authserver-qctech.ddns.net` (tenant `elearningcenter_langson`) · API
  `elearning-server.ddns.net` (tenant `langson_so_gddt`). Alias `so_admin_A` login được.
- **Không thay D-07:** bảng `*.langson.edu.vn` vẫn giữ đến khi Q-EL-16 được trả lời.
- **Ảnh hưởng:** README §6.2 · fingerprint báo cáo phải ghi host thật đã bắn (`E-02`).

### D-07 · URL UAT thí điểm Lạng Sơn (đóng Q-EL-02)
- **Chốt:** 2026-12-18 · nguồn ảnh bảng UAT (user cung cấp)
- **Kết luận:** Pattern `{đơn-vị}.langson.edu.vn` + path theo vai trò:
  - Cán bộ (Sở / UBND xã / thôn / Trung tâm): `…/can-bo`
  - Người dân (công khai): gốc tenant Trung tâm (không path)
  - Học viên: `…/nguoi-dan`
- **Bảng minh họa trên ảnh:** `sogddt` · `xa-a` · `thon-b` · `tt-x` (ba tên sau là minh họa, chưa
  phải mã tenant thật).
- **File ảnh:** `docs/uat-langson-urls-2026-12-18.jpg`
- **Ảnh hưởng:** README §6; fingerprint báo cáo (`E-02`) phải ghi đủ host + path; Q-EL-02 đóng.
  Chưa thay Q-EL-01 (account) / Q-EL-07–08 (mutate, PII).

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
