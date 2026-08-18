# Quyết định đã chốt — Portal

Agent bắt buộc đọc trước khi làm (`K-04`). Chưa ai chốt thì thuộc `pending/`.

---

### D-01 · Theme Mầm non: "Ngân hàng đề thi & câu hỏi" là mục CẤM
- **Chốt:** 2026-08-18 · QA
- **Kết luận:** không phải "module tuỳ chọn tuỳ site bật hay không". Trên tenant MN, xuất hiện
  group này trên menu admin **là BUG**. Link etest cũng phải bị chặn, không chỉ vắng trên menu.
- **Ngược lại:** TH / THCS / THPT **VẪN PHẢI CÓ** — dùng `prompts/etp-smoke/`, ở đó nó nằm trong
  baseline bắt buộc.
- **Ảnh hưởng:** Step 07 và 08 của `prompts/etp-mamnon-smoke/`.

### D-02 · Theme Mầm non: "Thời khóa biểu" là mục CẤM
- **Chốt:** 2026-08-17 · QA
- **Kết luận:** không có trên menu **và** link `/Admin/EducationTrainingPortal/Schedule` phải bị chặn.
- **Cách so khớp:** so **CHỨA** chuỗi "Thời khóa biểu" trên `innerText` của cả khối `aside`.
  **Không** dùng `aside a[href]` — nhóm cha có thể không phải thẻ `<a>`, dùng selector anchor sẽ bỏ sót.
- **Vì sao đổi:** rule cũ so khớp nguyên chuỗi `"Tạo thời khóa biểu"` — menu thật là nhóm cha
  "Thời khóa biểu" + 9 mục con, không có mục nào tên đó → **luôn PASS oan**.
