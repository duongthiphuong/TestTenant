# Lỗi còn tồn tại — Portal (ETP Lạng Sơn)

Môi trường: `*.langson.edu.vn` (628 tenant) · Kiểm lần cuối sổ: **2026-12-15** (đóng đợt README) · đồng bộ ADO gốc **2026-11-03** · recheck L-09 **2026-11-27**
Nguồn: batch MN 2026-08-17 · đồng bộ Issue mở ADO project Portal (lọc ETP / Portal GD) · Wave: `automation/WAVES.md`

> File này **chỉ chứa lỗi hiện còn**. Lỗi đã vá → xoá khỏi đây. Đây là **sổ gốc** (`H-04`);
> ADO là nơi dev nhận việc.
>
> **Không đưa vào sổ ETP:** ticket MTTQ / Lắng nghe dân nói / Thôn bản số / Portal Khánh Hòa
> (cùng board ADO `Portal` nhưng ngoài phạm vi kho này).

> ⚠ **Số liệu L-01…L-04 đo bằng rule CŨ.** Rule Step 07 khi đó so khớp nguyên chuỗi
> `"Tạo thời khóa biểu"` nên phần Thời khóa biểu **luôn PASS oan** (xem `../decisions.md` D-02).
> Chạy lại bằng rule hiện hành sẽ ra **nhiều lỗi hơn**, không ít đi. Chưa chạy lại thì chưa được
> đem con số này ra ngoài.

---

## A · Từ batch smoke MN (chưa log ADO)

### L-01 · Theme Mầm non hiển thị menu "Ngân hàng đề thi & câu hỏi" — **chưa đánh mức (QA chỉnh trên ADO)**

**Wave:** W0 · **Luật:** `decisions.md` D-01 — MN không có module etest, đây là mục **cấm**.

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

### L-02 · 46 tenant Mầm non không đăng nhập được — **chưa đánh mức (QA chỉnh trên ADO)**

**Wave:** W0 · **Phân loại:** `APPLICATION BUG` — QA xác nhận 2026-08-19 (`E-05`, `H-02`).

**Tái hiện:** Chạy batch smoke MN, step `01_login`.

**Mong đợi:** Đăng nhập được bằng tài khoản trong bộ test.

**Thực tế:** **46/224 tenant** FAIL `01_login`, kéo theo step 02→08 của chúng thành `SKIPPED`.

> **Đã loại trừ `DATA ISSUE`:** cùng bộ tài khoản đó đăng nhập được trên 178 tenant còn lại của
> chính batch này. Tài khoản sai hoặc hết hạn thì hỏng đều, không hỏng chọn lọc 46/224.

**Case:** `01_login`

**ADO:** _chưa log — sẵn sàng log_

---

### L-03 · 18 tenant không crawl được menu admin — **chưa đánh mức (QA chỉnh trên ADO)**

**Wave:** W0 · **Phân loại:** `APPLICATION BUG` — QA xác nhận 2026-08-19 (`E-05`, `H-02`).

**Thực tế:** **18/224 tenant** FAIL `06_crawl_admin_menu`.

> **Đã loại trừ `AUTOMATION ISSUE`:** cùng selector đó crawl được menu trên 206 tenant còn lại
> trong chính batch này. Selector sai thì sai đều.

**Case:** `06_crawl_admin_menu`

**ADO:** _chưa log — sẵn sàng log_

---

### L-04 · 8 tenant lỗi tạo tin tức admin — **chưa phân loại**

**Wave:** W0 / W1

**Thực tế:** **8/224 tenant** FAIL `02_admin_tintuc_create`.

**Case:** `02_admin_tintuc_create`

**ADO:** _chưa log — đang chờ phân loại_

---

## B · Đồng bộ ADO (ETP / Portal GD) — 2026-11-03

Severity: **chưa đánh mức (QA chỉnh trên ADO)**.  
**TC formal:** `testcase_Portal.xlsx` → sheet `Bug regression` (`PORTAL-BUGREG_01`…`20`) · Wave: `automation/WAVES.md` §W4.

### Ready For Test (ưu tiên recheck)

### L-05 · Tìm tin chữ thường không khớp tiêu đề có chữ hoa — **chưa đánh mức**

**Wave:** W1 · **Case:** `PORTAL-BUGREG_01`

**ADO:** #7566 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2029-2026%20from%2013-7%20to%2017-7?workitem=7566

**Gần TC:** `PORTAL-W1-014` (tìm kiếm tin) — chưa assert case-insensitive.

---

### L-06 · Kéo thả trang — thả tay bị đẩy xuống cuối — **chưa đánh mức**

**Wave:** W3 · **Case:** `PORTAL-BUGREG_02`

**ADO:** #7361 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2029-2026%20from%2013-7%20to%2017-7?workitem=7361

---

### L-07 · CKEditor không chỉnh cấp độ tiêu đề — **chưa đánh mức**

**Wave:** W1 · **Case:** `PORTAL-BUGREG_03`

**ADO:** #7660 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2031-2026%20from%2027-7%20to%2031-7?workitem=7660

---

### L-08 · CKEditor trang tĩnh thiếu tạo bảng — **chưa đánh mức**

**Wave:** W3 · **Case:** `PORTAL-BUGREG_04`

**ADO:** #7661 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2031-2026%20from%2027-7%20to%2031-7?workitem=7661

---

### L-09 · Theme THCS — 9 link 404 ở Chuyên mục — **chưa đánh mức**

**Wave:** W0/W1 · **Case:** `PORTAL-BUGREG_05`

**ADO:** #7655 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2031-2026%20from%2027-7%20to%2031-7?workitem=7655

> Recheck 2026-11-27: **VERIFIED** case gốc PASS 3/3 + chứng nhân PASS trên `ththcsquocvietph2` (href không còn lặp path; 9/9 HTTP 200). Chưa xoá mục — chờ QA duyệt / chạy regression. Bằng chứng: `reports/verify-7655/VERIFY-7655-2026-11-27T08-10-08-346Z.md`.

---

### L-10 · Theme THCS — lượt xem / tin nổi bật không chính xác — **chưa đánh mức**

**Wave:** W1 · **Case:** `PORTAL-BUGREG_06`

**ADO:** #7576 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2029-2026%20from%2013-7%20to%2017-7?workitem=7576

---

### L-11 · Admin Người dùng — báo lỗi không rõ ràng — **chưa đánh mức**

**Wave:** W3 · **Case:** `PORTAL-BUGREG_07`

**ADO:** #7429 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2029-2026%20from%2013-7%20to%2017-7?workitem=7429

---

### L-12 · Tạo nhân sự — click liên tục sinh bản ghi trùng — **chưa đánh mức**

**Wave:** W3 · **Case:** `PORTAL-BUGREG_08`

**ADO:** #7612 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2029-2026%20from%2013-7%20to%2017-7?workitem=7612

> Nếu #7612 không còn trong kết quả WIQL mở, xác nhận lại state trên ADO trước khi recheck.

---

### L-13 · Portal Sở GD&ĐT Lạng Sơn — responsive / bảng / menu admin — **chưa đánh mức**

**Wave:** W0 · **Case:** `PORTAL-BUGREG_09`…`11` (#8370, #8372, #8374)

**ADO:**
- #8370 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8370
- #8372 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8372
- #8374 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8374

---

### L-14 · Nhuận bút không tự động điền thông tin — **chưa đánh mức**

**Wave:** W1 · **Case:** `PORTAL-BUGREG_12` · **Chỉ UAT** — không chạy trên prod live.

**ADO:** #7432 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2029-2026%20from%2013-7%20to%2017-7?workitem=7432

---

### To Do (đã có trên ADO, thiếu TC formal)

### L-15 · Tin ghim trang chủ sai (theo cập nhật cuối) — **chưa đánh mức**

**Wave:** W1 · **Case:** `PORTAL-BUGREG_13`

**ADO:** #7335 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2029-2026%20from%2013-7%20to%2017-7?workitem=7335

---

### L-16 · Văn bản ghim trang chủ sai — **chưa đánh mức**

**Wave:** W1 · **Case:** `PORTAL-BUGREG_14`

**ADO:** #7359 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2029-2026%20from%2013-7%20to%2017-7?workitem=7359

---

### L-17 · Thăm dò hiện trước ngày xuất bản — **chưa đánh mức**

**Wave:** W3 · **Case:** `PORTAL-BUGREG_15`

**ADO:** #7401 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2029-2026%20from%2013-7%20to%2017-7?workitem=7401

---

### L-18 · Portal GD — lỗi 500 Thăm dò ý kiến — **chưa đánh mức**

**Wave:** W3 · **Case:** `PORTAL-BUGREG_16`

**ADO:** #7865 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2033-2026%20form%2010-8%20to%2014-8?workitem=7865

---

### L-19 · Tạo mẫu lớp THCS rồi THPT → 500 — **chưa đánh mức**

**Wave:** W2 · **Case:** `PORTAL-BUGREG_17` · Cleanup mẫu QA-AUTOTEST bắt buộc.

**ADO:** #8408 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8408

---

### L-20 · MN Bắc La — tìm kiếm ngày trong ô từ khóa — **chưa đánh mức**

**Wave:** W0/W1 · **Case:** `PORTAL-BUGREG_18`

**ADO:** #7866 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2033-2026%20form%2010-8%20to%2014-8?workitem=7866

---

### L-21 · THCS trang chủ — không hiển thị lượt truy cập — **chưa đánh mức**

**Wave:** W0 · **Case:** `PORTAL-BUGREG_19`

**ADO:** #7543 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2029-2026%20from%2013-7%20to%2017-7?workitem=7543

---

### L-22 · Quy trình biên tập — danh sách trạng thái hành động chưa hợp lý — **chưa đánh mức**

**Wave:** W3 · **Case:** `PORTAL-BUGREG_20` · Expected bám mô tả ADO; chỗ mơ hồ → Blocked + pending.

**ADO:** #7309 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2029-2026%20from%2013-7%20to%2017-7?workitem=7309

---

## C · Cố ý chưa đưa vào wave chạy mặc định

| ADO | Lý do |
|---|---|
| #7664 | Hai job TKB `processing` — cần đồng ý rõ trước khi tạo tải trên hệ dùng chung |
| #7434 | Gửi email — phụ thuộc SMTP/hạ tầng |
| #7393 | UI biểu đồ thăm dò — cần mockup/chốt thiết kế |
| #7867 | Highlight slide cosmetic |

---

## Lỗi eTest theo cấp học (tổng hợp — batch 2026-08-17)

| Cấp | Tổng tenant | Lỗi eTest | Tỉ lệ |
|---|---:|---:|---|
| Mầm non | 224 | 43 | 19,2% |
| Tiểu học | 150 | 18 | 12,0% |
| THCS | 122 | 8 | 6,6% |
| THPT & TH+THCS | 110 | 9 | 8,2% |
| Sở / GDTX / DTNT | 22 | 4 | 18,2% |
| **Tổng** | **628** | **82** | **13,1%** |

Chi tiết từng tenant: `ETEST-FAIL-SUMMARY-20260817.md`.
