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

### D-03 · 46 tenant lỗi đăng nhập và 18 tenant lỗi crawl menu là LỖI SẢN PHẨM
- **Chốt:** 2026-08-19 · QA
- **Bối cảnh:** batch smoke MN 2026-08-17 — 46/224 tenant FAIL `01_login`, 18/224 FAIL
  `06_crawl_admin_menu`. Trước đó chưa phân loại, treo ở `pending/` (Q-POR-01, Q-POR-02).
- **Kết luận:** cả hai là `APPLICATION BUG`, không phải `DATA ISSUE` hay `AUTOMATION ISSUE`.
- **Căn cứ loại trừ:** cùng bộ tài khoản đăng nhập được trên 178 tenant còn lại, cùng selector
  crawl được menu trên 206 tenant còn lại — **trong chính batch đó**. Tài khoản sai hoặc selector
  sai thì hỏng đều, không hỏng chọn lọc.
- **Ảnh hưởng:** `defects/BUG-LIST.md` L-02 và L-03 đã chuyển sang trạng thái sẵn sàng log ADO.
- **Còn treo:** `L-04` (8 tenant lỗi `02_admin_tintuc_create`) **chưa được phân loại** — không nằm
  trong lượt xác nhận này.
