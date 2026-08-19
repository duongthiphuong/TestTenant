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
