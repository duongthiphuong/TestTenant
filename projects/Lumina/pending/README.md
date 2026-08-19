# Câu hỏi chưa ai chốt — Lumina

Chốt được rồi thì chuyển sang `../decisions.md` và **xoá khỏi đây** — không để một vấn đề nằm ở cả
hai chỗ (`K-03`).

---

### Q-LUM-11 · Ngưỡng CER / % ký tự đúng cho OCR
- **Điền vào:** `README.md` §Phạm vi test — dòng OCR, cột Trạng thái; và ngưỡng dùng để chấm PASS/FAIL trong báo cáo OCR
- **Phát sinh:** `ING-006` và toàn bộ nhóm chấm CER (IMG/TBL/PRT/BLR/HWR)
- **Vấn đề:** spec chưa chốt ngưỡng chấp nhận được. `README` bộ testdata có thang nội bộ
  (≤1% / ≤5% / ≤15%) nhưng đó là thang của **bộ sinh dữ liệu**, không phải SLA sản phẩm.
- **Ảnh hưởng:** ~25 file chấm CER. Hiện ghi CER/WER làm bằng chứng, **không** chấm PASS/FAIL
  (`K-01` — không tự chọn ngưỡng).
- **Cần ai trả lời:** PO / BA

### Q-LUM-12 · Phạm vi bóc tách biểu đồ
- **Điền vào:** `README.md` §Phạm vi test — thêm dòng "bóc tách biểu đồ" nếu nằm trong phạm vi
- **Phát sinh:** `ING-007` (đã lọc khỏi lượt OCR)
- **Vấn đề:** chỉ bóc caption, hay cả nội dung biểu đồ bằng Vision?
- **Ảnh hưởng:** 1 case
- **Cần ai trả lời:** Dev / PO

### Q-LUM-13 · 8 câu BỎ QUA có phải lỗi hệ thống không
- **Điền vào:** `not-a-bug.md` N-02 — chuyển thành mục lỗi trong `defects/BUG-LIST.md` nếu tái lập được
- **Phát sinh:** run `20260817-193139` — xem `../not-a-bug.md` N-02
- **Vấn đề:** quãng đứng tạm thời hay lỗi tái lập được?
- **Cần:** chạy lại đúng 8 câu đó, không cần hỏi ai — chỉ cần thời gian máy
