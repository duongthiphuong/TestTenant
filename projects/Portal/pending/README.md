# Câu hỏi chưa ai chốt — Portal

Chốt được rồi thì chuyển sang `../decisions.md` và **xoá khỏi đây** (`K-03`).

---

### Q-POR-03 · Con số 43 tenant lỗi etest đo bằng rule CŨ
- **Điền vào:** `defects/BUG-LIST.md` — khối cảnh báo đầu file ("số liệu đo bằng rule CŨ") và bảng "Lỗi eTest theo cấp học"
- **Phát sinh:** `results/ETEST-FAIL-SUMMARY-20260817.md`
- **Vấn đề:** batch đó chạy khi rule còn so khớp nguyên chuỗi (xem `decisions.md` D-02) — phần
  "Thời khóa biểu" **luôn PASS oan**. Chạy lại bằng rule mới sẽ ra **nhiều lỗi hơn**, không ít đi.
- **Cần:** chạy lại toàn bộ 628 tenant bằng rule hiện hành trước khi báo con số ra ngoài
- **Cần ai:** không cần ai trả lời — cần thời gian máy

---

### Q-POR-04 · Danh sách vai trò và ma trận quyền
- **Điền vào:** `README.md` §2 — thay bảng hiện tại bằng bảng vai trò đầy đủ
- **Phát sinh:** rà README theo mẫu chuẩn 2026-08-19
- **Vấn đề:** chỉ biết một vai trò `quantri` vì đó là vai trò đang test. Có admin Sở không? Admin
  toàn hệ thống? Giáo viên? Mỗi vai trò thấy menu gì?
- **Cách đo hiện tại là gián tiếp:** đối chiếu menu admin với baseline cố định của `quantri`. Cách
  này **không** phát hiện được quyền ở tầng API — một tài khoản bị ẩn menu vẫn có thể gọi được endpoint.
- **Ảnh hưởng:** toàn bộ mảng phân quyền chưa có case nào
- **Cần ai trả lời:** Dev / PO

---

### Q-POR-05 · Xin lại file checklist gốc
- **Điền vào:** `docs/` — thêm file; và `README.md` §3 bỏ khối `⚠`
- **Phát sinh:** `PROMPT-etp-mamnon-smoke.md` §Đối chiếu checklist tham chiếu
  `Smoke_Test_Checklist_SGDDT_LangSon.xlsx`
- **Vấn đề:** file này là **nguồn gốc của toàn bộ phạm vi test**, nhưng **không có trong `docs/`**.
  Hiện chỉ còn bản đối chiếu trong prompt — nếu prompt sai sót chỗ nào thì không có gì để đối chiếu lại.
- **Ảnh hưởng:** không chặn hiện tại, nhưng mất khả năng truy vết phạm vi về nguồn (`X-01`)
- **Cần ai trả lời:** khách / QA lead

---

### Q-POR-06 · Có môi trường staging/dev không?
- **Điền vào:** `README.md` §6 — dòng "Hệ khác cùng tồn tại"
- **Phát sinh:** rà README theo mẫu chuẩn 2026-08-19
- **Vấn đề:** hiện **mọi lượt test chạy thẳng lên production** của 628 trường thật. Nếu có staging
  thì phần lớn case nên chuyển sang đó, và mở được cả những mảng đang phải bỏ vì rủi ro (tạo tin
  bài thật, cấu hình giao diện, lane `security`, load test).
- **Ảnh hưởng:** lớn — quyết định phạm vi test có mở rộng được hay không
- **Cần ai trả lời:** Dev / PO
