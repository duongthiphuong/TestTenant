# Lỗi còn tồn tại — Portal (ETP Lạng Sơn)

Môi trường: `*.langson.edu.vn` (628 tenant) · Kiểm lần cuối: **2026-08-17**
Nguồn: `results/mn/BATCH-REPORT-20260817-155643.md` · `results/ETEST-FAIL-SUMMARY-20260817.md`

> File này **chỉ chứa lỗi hiện còn**. Lỗi đã vá → xoá khỏi đây. Đây là **sổ gốc** (`H-04`);
> ADO là nơi dev nhận việc.

> ⚠ **Số liệu dưới đây đo bằng rule CŨ.** Rule Step 07 khi đó so khớp nguyên chuỗi
> `"Tạo thời khóa biểu"` nên phần Thời khóa biểu **luôn PASS oan** (xem `../decisions.md` D-02).
> Chạy lại bằng rule hiện hành sẽ ra **nhiều lỗi hơn**, không ít đi. Chưa chạy lại thì chưa được
> đem con số này ra ngoài.

---

### L-01 · Theme Mầm non hiển thị menu "Ngân hàng đề thi & câu hỏi" — **chưa đánh mức (QA chỉnh trên ADO)**

**Luật:** `decisions.md` D-01 — MN không có module etest, đây là mục **cấm**.

**Tái hiện:** Đăng nhập admin một tenant MN → mở `/Admin` → đọc `innerText` cả khối `aside`.

**Mong đợi:** Không xuất hiện chuỗi "Ngân hàng đề thi", "Ngân hàng câu hỏi", "Ngân hàng đề thi & câu hỏi".
Link `/Admin/ThirdParty/Launch/ngan-hang-de-thi` và `…/ngan-hang-cau-hoi` cũng phải bị chặn.

**Thực tế:** **43/224 tenant MN** vẫn hiện group này. Ví dụ: `mn1710` · `mn195` · `mn29` · `mn83` ·
`mnbangmac` · `mnbason` · `mnbinhgia` · `mncaolau` · `mnchilangtk` · `mndaidong` · `mndetham` ·
`mndoanket` · `mndongdang` · `mngialoc` · `mnhoabinhcl` · `mnhoacu` · `mnhoahong` … (danh sách đủ ở
`ETEST-FAIL-SUMMARY-20260817.md`)

**Case:** `07_theme_specific_check` · **Chạy lại:** `prompts/etp-mamnon-smoke/`

**ADO:** _chưa log_

---

### L-02 · 46 tenant Mầm non không đăng nhập được — **chưa phân loại**

**Tái hiện:** Chạy batch smoke MN, step `01_login`.

**Mong đợi:** Đăng nhập được bằng tài khoản trong bộ test.

**Thực tế:** **46/224 tenant** FAIL `01_login`, kéo theo step 02→08 của chúng thành `SKIPPED`.

> ⚠ **Chưa qua `analyze-failure`** — chưa phân biệt được `DATA ISSUE` (tài khoản test sai/hết hạn)
> với lỗi sản phẩm thật. Xem `../pending/README.md` Q-POR-01. **Không log ADO khi chưa phân loại**
> (`E-05`, `H-02`).

**Case:** `01_login`

**ADO:** _chưa log — đang chờ phân loại_

---

### L-03 · 18 tenant không crawl được menu admin — **chưa phân loại**

**Thực tế:** **18/224 tenant** FAIL `06_crawl_admin_menu`.

> ⚠ Chưa qua `analyze-failure` — có thể là `AUTOMATION ISSUE` (selector) hoặc menu thật sự không
> dựng được. Xem `../pending/README.md` Q-POR-02.

**Case:** `06_crawl_admin_menu`

**ADO:** _chưa log — đang chờ phân loại_

---

### L-04 · 8 tenant lỗi tạo tin tức admin — **chưa phân loại**

**Thực tế:** **8/224 tenant** FAIL `02_admin_tintuc_create`.

**Case:** `02_admin_tintuc_create`

**ADO:** _chưa log — đang chờ phân loại_

---

## Lỗi eTest theo cấp học (tổng hợp)

| Cấp | Tổng tenant | Lỗi eTest | Tỉ lệ |
|---|---:|---:|---|
| Mầm non | 224 | 43 | 19,2% |
| Tiểu học | 150 | 18 | 12,0% |
| THCS | 122 | 8 | 6,6% |
| THPT & TH+THCS | 110 | 9 | 8,2% |
| Sở / GDTX / DTNT | 22 | 4 | 18,2% |
| **Tổng** | **628** | **82** | **13,1%** |

Chi tiết từng tenant: `ETEST-FAIL-SUMMARY-20260817.md`.
