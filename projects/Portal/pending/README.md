# Câu hỏi chưa ai chốt — Portal

Chốt được rồi thì chuyển sang `../decisions.md` và **xoá khỏi đây** (`K-03`).

---

### Q-POR-01 · 46 tenant FAIL `01_login` là lỗi sản phẩm hay lỗi tài khoản test?
- **Phát sinh:** batch MN 2026-08-17 (`results/mn/BATCH-REPORT-20260817-155643.md`)
- **Vấn đề:** chưa ai phân loại. Nếu là tài khoản test sai/hết hạn thì đây là `DATA ISSUE`; nếu
  đăng nhập thật sự hỏng trên 46 tenant thì là lỗi sản phẩm mức cao.
- **Ảnh hưởng:** 46 tenant, và kéo theo mọi step 02→08 của chúng thành `SKIPPED`.
- **Cần:** chạy `analyze-failure` trên batch đó · **Cần ai:** QA + Dev

### Q-POR-02 · 18 tenant FAIL `06_crawl_admin_menu`
- **Phát sinh:** cùng batch trên
- **Vấn đề:** chưa phân loại. Có thể là selector (AUTOMATION ISSUE) hoặc menu thật sự không dựng được.
- **Cần:** `analyze-failure` · **Cần ai:** QA

### Q-POR-03 · Con số 43 tenant lỗi etest đo bằng rule CŨ
- **Phát sinh:** `results/ETEST-FAIL-SUMMARY-20260817.md`
- **Vấn đề:** batch đó chạy khi rule còn so khớp nguyên chuỗi (xem `decisions.md` D-02) — phần
  "Thời khóa biểu" **luôn PASS oan**. Chạy lại bằng rule mới sẽ ra **nhiều lỗi hơn**, không ít đi.
- **Cần:** chạy lại toàn bộ 628 tenant bằng rule hiện hành trước khi báo con số ra ngoài
- **Cần ai:** không cần ai trả lời — cần thời gian máy
