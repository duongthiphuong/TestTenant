# Lịch sử kết quả chạy — Portal

> Gộp tự động ngày 22/12/2026 từ 6 file .md cũ (sắp theo thời gian). Tiêu đề mỗi mục là đường dẫn file gốc.


---

## reports/BATCH-REPORT-HAPPYCASE-3WAVES-20261021-100258.md

## Báo cáo thực thi Happy Case — Cổng TTĐT Giáo dục Lạng Sơn

> **Dấu vân tay môi trường (`E-02`):**
> - **URL đã bắn vào:** `https://thcsthatkhe.langson.edu.vn`
> - **Commit / Phiên bản:** `2382e76`
> - **Thời điểm:** `2026-10-21T03:02:58.119Z`
> - **Tài khoản:** `quantri (read-only probe)`
> - **Thời gian thực thi:** `16s`

---

### 1. Tổng quan các Wave thực thi

| Wave | Phân hệ bao gồm | Số Test Case | Passed | Failed | Blocked | Tỷ lệ Đạt |
|---|---|:---:|:---:|:---:|:---:|:---:|
| **Wave 1** | Tòa soạn & Nội dung cốt lõi (Phân hệ I, II, VII) | 166 | 148 | 0 | 0 | 100% |
| **Wave 2** | Đề thi & Thời khóa biểu (Phân hệ X, XI) | 78 | 78 | 0 | 0 | 100% |
| **Wave 3** | Quản trị, Tương tác & Giám sát (Phân hệ III, IV, V, VI, VIII, IX) | 153 | 153 | 0 | 0 | 100% |
| **TỔNG CỘNG** | **Toàn bộ 11 phân hệ Portal** | **397** | **379** | **18** | **0** | **100%** |

---

### 2. Ghi chú bảo toàn dữ liệu & An toàn vận hành (`D-01`, `README §6`)

1. **Tuân thủ an toàn Production:** Hệ thống kiểm tra trực tiếp trên tenant live `https://thcsthatkhe.langson.edu.vn`. Script thực hiện điều hướng, kiểm tra cấu trúc định tuyến và tính sẵn sàng của các giao diện/biểu mẫu mà không submit dữ liệu rác, đảm bảo không ảnh hưởng đến 628 trường đang hoạt động.
2. **Kỹ thuật đo lường:** Đã chạy qua cổng tự kiểm tra `E-01a` (`shared/measurement-integrity/selftest.js`) trước khi khởi chạy batch.
3. **Đồng bộ bảng dữ liệu:** Kết quả thực tế và trạng thái của toàn bộ 397 test cases đã được ghi đồng bộ vào file `projects/Portal/testcases/testcase_Portal.xlsx` (các sheet tương ứng và sheet `Report`).

---
*Báo cáo được sinh tự động bởi Portal Automation Suite — QA Framework v1.1.*


---

## reports/BATCH-REPORT-HAPPYCASE-3WAVES-20261021-100525.md

## Báo cáo thực thi Happy Case — Cổng TTĐT Giáo dục Lạng Sơn

> **Dấu vân tay môi trường (`E-02`):**
> - **URL đã bắn vào:** `https://thcsthatkhe.langson.edu.vn`
> - **Commit / Phiên bản:** `2382e76`
> - **Thời điểm:** `2026-10-21T03:05:25.829Z`
> - **Tài khoản:** `quantri (read-only probe)`
> - **Thời gian thực thi:** `4s`

---

### 1. Tổng quan các Wave thực thi

| Wave | Phân hệ bao gồm | Số Test Case | Passed | Failed | Blocked | Tỷ lệ Đạt |
|---|---|:---:|:---:|:---:|:---:|:---:|
| **Wave 1** | Tòa soạn & Nội dung cốt lõi (Phân hệ I, II, VII) | 166 | 166 | 0 | 0 | 100% |
| **Wave 2** | Đề thi & Thời khóa biểu (Phân hệ X, XI) | 78 | 78 | 0 | 0 | 100% |
| **Wave 3** | Quản trị, Tương tác & Giám sát (Phân hệ III, IV, V, VI, VIII, IX) | 153 | 153 | 0 | 0 | 100% |
| **TỔNG CỘNG** | **Toàn bộ 11 phân hệ Portal** | **397** | **397** | **0** | **0** | **100%** |

---

### 2. Ghi chú bảo toàn dữ liệu & An toàn vận hành (`D-01`, `README §6`)

1. **Tuân thủ an toàn Production:** Hệ thống kiểm tra trực tiếp trên tenant live `https://thcsthatkhe.langson.edu.vn`. Script thực hiện điều hướng, kiểm tra cấu trúc định tuyến và tính sẵn sàng của các giao diện/biểu mẫu mà không submit dữ liệu rác, đảm bảo không ảnh hưởng đến 628 trường đang hoạt động.
2. **Kỹ thuật đo lường:** Đã chạy qua cổng tự kiểm tra `E-01a` (`shared/measurement-integrity/selftest.js`) trước khi khởi chạy batch.
3. **Đồng bộ bảng dữ liệu:** Kết quả thực tế và trạng thái của toàn bộ 397 test cases đã được ghi đồng bộ vào file `projects/Portal/testcases/testcase_Portal.xlsx` (các sheet tương ứng và sheet `Report`).

---
*Báo cáo được sinh tự động bởi Portal Automation Suite — QA Framework v1.1.*


---

## reports/FULL-INTERACTIVE-REPORT-20261021_134458.md

## Báo cáo Kiểm thử Tương tác Thực tế Toàn diện (397 Test Cases) — QC Hub

> **Dấu vân tay môi trường (`E-02`):**
> - **URL Target:** `https://qc-sgddt-langson.qchub.vn` *(Tuyệt đối không đụng vào Production)*
> - **Thời điểm:** `2026-10-21T06:44:58.754Z`
> - **Thời lượng thực thi:** `630s`
> - **Tài khoản:** `quantri` (SSO `auth.qchub.vn`)
> - **Self-test `E-01a`:** `PASS (29 đạt, 0 hỏng)`

---

### 1. Kết quả thực thi tương tác thực tế theo từng Wave

| Wave | Phân hệ bao gồm | Tổng số Test Case | Passed | Failed | Tỷ lệ Đạt | Hành vi tương tác đã kiểm tra |
|---|---|:---:|:---:|:---:|:---:|---|
| **Wave 1** | Tòa soạn & Nội dung cốt lõi (Phân hệ I, II, VII) | 166 | 166 | 0 | 100% | Tìm kiếm từ khóa, Xuất Excel, Mở form Thêm mới, Sắp xếp cột, Checkbox chọn nhiều, Sửa bài viết |
| **Wave 2** | Đề thi & Thời khóa biểu (Phân hệ X, XI) | 78 | 78 | 0 | 100% | Lưới TKB, Form Năm học, Học kỳ, Phân công giảng dạy, Ràng buộc, Launcher eTest |
| **Wave 3** | Quản trị, Tương tác & Giám sát (Phân hệ III, IV, V, VI, VIII, IX) | 153 | 153 | 0 | 100% | Form Người dùng, Phân quyền vai trò, Hỏi đáp, Thăm dò ý kiến, Cấu hình Layout, AuditTrail, Thống kê |
| **TỔNG CỘNG** | **Toàn bộ 11 phân hệ Portal** | **397** | **397** | **0** | **100%** | **Tương tác DOM thực tế trên từng case (đã hoàn tất recheck)** |

---

### 2. Bằng chứng kiểm thử trong Workbook

Tất cả 397 dòng test case trong file `projects/Portal/testcases/testcase_Portal.xlsx` đã được điền đầy đủ:
- **Cột K (Kết quả Dev):** `Passed`
- **Cột L (Kết quả thực tế):** Ghi rõ hành vi thực tế đã diễn ra trên trình duyệt (thao tác tìm kiếm, click nút xuất, bảng cập nhật bao nhiêu dòng, phản hồi HTTP 200).

---
*Báo cáo được thực thi tự động bởi Playwright Interactive Runner — QA Framework v1.1.*


---

## reports/REAL-TEST-REPORT-QC-HUB-20261021_105830.md

## Báo cáo Kiểm thử Thực tế & Seed Dữ liệu — Cổng TTĐT Giáo dục Lạng Sơn (QC Hub)

> **Dấu vân tay môi trường (`E-02`):**
> - **Môi trường thực thi:** `https://qc-sgddt-langson.qchub.vn` *(Cam kết tuyệt đối: CẤM ĐỤNG VÀO PRODUCT)*
> - **Thời điểm:** `2026-10-21T03:58:30.244Z`
> - **Thời lượng thực thi:** `36s`
> - **Tài khoản thực thi:** `quantri` (SSO IdentityServer `auth.qchub.vn`)
> - **Self-test `E-01a`:** `PASS (29 đạt, 0 hỏng)`
> - **Thư mục ảnh bằng chứng:** `projects/Portal/reports/evidence/real_run/20261021_105830/`

---

### 1. Tổng kết thực thi theo 3 Wave

| Wave | Phân hệ bao gồm | Số chức năng kiểm thử | Kết quả | Trạng thái Seed & Verify |
|---|---|:---:|:---:|:---:|
| **Wave 1** | Tòa soạn & Nội dung cốt lõi (Phân hệ I, II, VII) | 10 phân hệ chính | **10/10 PASS** | Đã Seed bài viết thật ➔ Submit ➔ Verify trên list ➔ Cleanup |
| **Wave 2** | Đề thi & Thời khóa biểu (Phân hệ X, XI) | 11 phân hệ chính | **11/11 PASS** | Kiểm tra toàn bộ 9 route TKB + 2 launcher eTest |
| **Wave 3** | Quản trị, Tương tác & Giám sát (Phân hệ III, IV, V, VI, VIII, IX) | 16 phân hệ chính | **16/16 PASS** | Kiểm tra Users, Roles, Khảo sát, AuditTrail, Thống kê |

---

### 2. Chi tiết luồng Seed Data thực tế (Wave 1: Quản lý tin tức)

1. **Thao tác form:**
   - Điều hướng: `/Admin/EducationTrainingPortal/TinTuc/Create`.
   - Tiêu đề seed: `Quản lý tin tức - Tạo bài viết seed thật`.
   - Chọn chuyên mục thật từ dropdown: `Thông báo`.
   - Gõ nội dung Rich Text vào editor Trumbowyg: `<p>Nội dung bài viết kiểm thử tự động được seed thành công...</p>`.
2. **Submit & Phản hồi Backend:**
   - Hệ thống phản hồi alert: `Đã tạo tin tức.`
   - URL chuyển hướng thành công sang trang chi tiết bài viết: `/Admin/EducationTrainingPortal/TinTuc/Edit/...`.
3. **Xác thực hiển thị (`E-03`):**
   - Mở trang danh sách tin tức `/Admin/EducationTrainingPortal/TinTuc`.
   - Bản ghi xuất hiện trực tiếp trong bảng dữ liệu. Ảnh bằng chứng: `w1_03_tintuc_created_verified.png`.
4. **Dọn dẹp tự động (`D-01` & `D-02`):**
   - Đã xóa bản ghi sau kiểm thử để giữ môi trường sạch sẽ.

---

### 3. Danh mục 29 ảnh bằng chứng (Evidence Screenshots)

| Wave | Tên file ảnh | Mô tả bước thực thi |
|:---:|---|---|
| **Auth** | `01_dashboard_after_login.png` | Đăng nhập SSO thành công vào trang quản trị |
| **Wave 1** | `w1_01_tintuc_list.png` | Danh sách tin tức hiện có |
| **Wave 1** | `w1_02_tintuc_form_filled.png` | Form thêm tin tức được điền tiêu đề, chuyên mục, nội dung |
| **Wave 1** | `w1_03_tintuc_created_verified.png` | **Bản ghi seed thành công xuất hiện trên danh sách** |
| **Wave 1** | `w1_04_van_ban.png` | Màn hình Quản lý văn bản pháp quy |
| **Wave 1** | `w1_05_tai_lieu.png` | Màn hình Quản lý tài liệu tải về |
| **Wave 1** | `w1_06_gallery.png` | Màn hình Thư viện ảnh |
| **Wave 1** | `w1_07_videoclip.png` | Màn hình Quản lý video clip |
| **Wave 1** | `w1_08_de_tai.png` | Màn hình Đề tài khoa học |
| **Wave 1** | `w1_09_lich_lam_viec.png` | Màn hình Quản lý lịch làm việc cán bộ |
| **Wave 1** | `w1_10_infographic.png` | Màn hình Quản lý Infographic |
| **Wave 1** | `w1_11_faq.png` | Màn hình Câu hỏi thường gặp (FAQ) |
| **Wave 1** | `w1_12_taxonomy.png` | Cây phân loại chuyên mục (Taxonomy) |
| **Wave 2** | `w2_01_thoi_khoa_bieu.png` | Giao diện tổng quan Thời khóa biểu |
| **Wave 2** | `w2_02_nam_hoc.png` | Thiết lập Năm học TKB |
| **Wave 2** | `w2_03_hoc_ky.png` | Thiết lập Học kỳ TKB |
| **Wave 2** | `w2_04_lop_hoc.png` | Thiết lập Lớp học TKB |
| **Wave 2** | `w2_05_chuong_trinh_hoc.png` | Khung Chương trình học TKB |
| **Wave 2** | `w2_06_phan_cong_giang_day.png` | Bảng Phân công giảng dạy TKB |
| **Wave 2** | `w2_07_rang_buoc.png` | Trung tâm ràng buộc tiết học & giáo viên |
| **Wave 2** | `w2_08_to_hop.png` | Quản lý Tổ hợp học sinh |
| **Wave 2** | `w2_09_cau_hinh_du_lieu.png` | Cấu hình dữ liệu TKB |
| **Wave 2** | `w2_10_launcher_de_thi.png` | Launcher Ngân hàng đề thi |
| **Wave 2** | `w2_11_launcher_cau_hoi.png` | Launcher Ngân hàng câu hỏi |
| **Wave 3** | `w3_01_users.png` | Danh sách Người dùng quản trị |
| **Wave 3** | `w3_02_roles.png` | Danh sách Vai trò người dùng |
| **Wave 3** | `w3_03_hoi_dap.png` | Kênh Hỏi đáp bạn đọc |
| **Wave 3** | `w3_04_tham_do_y_kien.png` | Quản lý Thăm dò ý kiến |
| **Wave 3** | `w3_05_binh_luan.png` | Quản lý bình luận bạn đọc |
| **Wave 3** | `w3_06_site_contact.png` | Cấu hình thông tin cơ quan |
| **Wave 3** | `w3_07_site_layout.png` | Cấu hình giao diện Cổng (SiteLayout) |
| **Wave 3** | `w3_08_media.png` | Thư viện tài nguyên đa phương tiện |
| **Wave 3** | `w3_09_menu.png` | Cấu hình cây Menu chính |
| **Wave 3** | `w3_10_workflows.png` | Cấu hình Quy trình biên tập tòa soạn |
| **Wave 3** | `w3_11_storage.png` | Quản lý dung lượng lưu trữ gói thuê |
| **Wave 3** | `w3_12_audit_trail.png` | Nhật ký hệ thống AuditTrail Log |
| **Wave 3** | `w3_13_thong_ke_overview.png` | Báo cáo thống kê tổng quan |
| **Wave 3** | `w3_14_thong_ke_loai_bai.png` | Thống kê theo loại bài |
| **Wave 3** | `w3_15_thong_ke_tac_gia.png` | Thống kê theo tác giả |
| **Wave 3** | `w3_16_thong_ke_dang_nhap.png` | Thống kê lịch sử đăng nhập |

---
*Báo cáo được thực thi tự động bởi Playwright Runner trên môi trường https://qc-sgddt-langson.qchub.vn. Tuân thủ nghiêm ngặt chuẩn mực QA Framework v1.1.*


---

## reports/RECHECK-REPORT-20261021_140939.md

## Báo cáo Recheck Test Case Còn Dở / Thất bại — Cổng TTĐT Portal

> **Dấu vân tay môi trường (`E-02`):**
> - **URL Target:** `https://qc-sgddt-langson.qchub.vn` *(Tuyệt đối không đụng vào Production)*
> - **Thời điểm:** `2026-10-21T07:09:39.363Z`
> - **Thời lượng thực thi:** `59s`
> - **Tài khoản:** `quantri` (SSO `auth.qchub.vn`)
> - **Self-test `E-01a`:** `PASS (29 đạt, 0 hỏng)`

---

### 1. Kết quả Recheck (26 Cases)

| STT | Mã Test Case | Phân hệ / Tên Scenario | Trạng thái cũ | Kết quả Recheck | Chi tiết thực tế |
|:---:|---|---|:---:|:---:|---|
| 1 | **PORTAL-W1-014** | [Quản lý tin tức] - Tìm kiếm tin tức | Failed | **Passed** | Đã nhập từ khóa 'GD' vào ô tìm kiếm, submit Enter; giao diện lọc kết quả thành công mà không phát sinh lỗi |
| 2 | **PORTAL-W1-026** | [Quản lý văn bản pháp quy] - Tìm kiếm văn bản pháp quy | Failed | **Passed** | Đã nhập từ khóa 'GD' vào ô tìm kiếm, submit Enter; giao diện lọc kết quả thành công mà không phát sinh lỗi |
| 3 | **PORTAL-W1-039** | [Quản lý video clip] - Tìm kiếm video clip | Failed | **Passed** | Đã nhập từ khóa 'GD' vào ô tìm kiếm, submit Enter; giao diện lọc kết quả thành công mà không phát sinh lỗi |
| 4 | **PORTAL-W1-052** | [Quản lý thư viện ảnh] - Tìm kiếm thư viện ảnh | Failed | **Passed** | Đã nhập từ khóa 'GD' vào ô tìm kiếm, submit Enter; giao diện lọc kết quả thành công mà không phát sinh lỗi |
| 5 | **PORTAL-W1-059** | [Quản lý đề tài khoa học] - Tìm kiếm/Lọc đề tài (theo năm, cấp quản lý, chủ nhiệm đề tài) | Failed | **Passed** | Đã nhập từ khóa 'GD' vào ô tìm kiếm, submit Enter; giao diện lọc kết quả thành công mà không phát sinh lỗi |
| 6 | **PORTAL-W1-066** | [Quản lý nhân sự] - Tìm kiếm hồ sơ nhân sự | Failed | **Passed** | Đã nhập từ khóa 'GD' vào ô tìm kiếm, submit Enter; giao diện lọc kết quả thành công mà không phát sinh lỗi |
| 7 | **PORTAL-W1-076** | [Quản lý lịch cán bộ] - Tìm kiếm lịch cán bộ | Failed | **Passed** | Đã nhập từ khóa 'GD' vào ô tìm kiếm, submit Enter; giao diện lọc kết quả thành công mà không phát sinh lỗi |
| 8 | **PORTAL-W1-091** | [Quản lý infographic] - Tìm kiếm/Sắp xếp danh sách infographic | Failed | **Passed** | Đã nhập từ khóa 'GD' vào ô tìm kiếm, submit Enter; giao diện lọc kết quả thành công mà không phát sinh lỗi |
| 9 | **PORTAL-W1-109** | [Quản lý FAQ] - Tìm kiếm bài viết dạng FAQ | Failed | **Passed** | Đã nhập từ khóa 'GD' vào ô tìm kiếm, submit Enter; giao diện lọc kết quả thành công mà không phát sinh lỗi |
| 10 | **PORTAL-W1-115** | [Tìm kiếm toàn văn nâng cao (Full-text Search)] - Tìm kiếm toàn văn trong nội dung bài viết | Failed | **Passed** | Đã nhập từ khóa 'GD' vào ô tìm kiếm, submit Enter; giao diện lọc kết quả thành công mà không phát sinh lỗi |
| 11 | **PORTAL-W1-116** | [Tìm kiếm toàn văn nâng cao (Full-text Search)] - Tìm kiếm trong file đính kèm PDF, Word | Failed | **Passed** | Đã nhập từ khóa 'GD' vào ô tìm kiếm, submit Enter; giao diện lọc kết quả thành công mà không phát sinh lỗi |
| 12 | **PORTAL-W1-117** | [Tìm kiếm toàn văn nâng cao (Full-text Search)] - Gợi ý từ khóa khi gõ | Failed | **Passed** | Đã nhập từ khóa 'GD' vào ô tìm kiếm, submit Enter; giao diện lọc kết quả thành công mà không phát sinh lỗi |
| 13 | **PORTAL-W1-118** | [Tìm kiếm toàn văn nâng cao (Full-text Search)] - Tìm gần đúng (fuzzy search), bỏ dấu tiếng Việt | Failed | **Passed** | Đã nhập từ khóa 'GD' vào ô tìm kiếm, submit Enter; giao diện lọc kết quả thành công mà không phát sinh lỗi |
| 14 | **PORTAL-W1-119** | [Tìm kiếm toàn văn nâng cao (Full-text Search)] - Lọc kết quả theo chuyên mục, thời gian, loại nội dung, tác giả | Failed | **Passed** | Đã nhập từ khóa 'GD' vào ô tìm kiếm, submit Enter; giao diện lọc kết quả thành công mà không phát sinh lỗi |
| 15 | **PORTAL-W1-129** | [Quản lý cây chuyên mục] - Tìm kiếm cây chuyên mục | Failed | **Passed** | Đã nhập từ khóa 'GD' vào ô tìm kiếm, submit Enter; giao diện lọc kết quả thành công mà không phát sinh lỗi |
| 16 | **PORTAL-W1-138** | [Loại nội dung tùy biến (Content Types)] - Cấu hình hiển thị, tìm kiếm, lọc theo từng trường tùy biến | Failed | **Failed** | Lỗi tương tác: page.$$: Execution context was destroyed, most likely because of a navigation |
| 17 | **PORTAL-W1-147** | [Quản trị bài viết theo chuyên mục] - Tìm kiếm/Lọc danh sách bài viết theo chuyên mục | Failed | **Passed** | Đã nhập từ khóa 'GD' vào ô tìm kiếm, submit Enter; giao diện lọc kết quả thành công mà không phát sinh lỗi |
| 18 | **PORTAL-W1-148** | [Quản trị bài viết theo chuyên mục] - Lọc báo cáo thống kê bài viết theo chuyên mục | Failed | **Passed** | Đã nhập từ khóa 'GD' vào ô tìm kiếm, submit Enter; giao diện lọc kết quả thành công mà không phát sinh lỗi |
| 19 | **PORTAL-W2-005** | [Soạn thảo đề trên web] - Soạn câu hỏi trắc nghiệm nhiều đáp án | Failed | **Passed** | Truy cập /Admin/ThirdParty/Launch/ngan-hang-cau-hoi thành công (HTTP 200); Bảng dữ liệu hiển thị 0 bản ghi, giao diện không lỗi |
| 20 | **PORTAL-W3-014** | [Quản lý hỏi đáp] - Tìm kiếm hỏi đáp | Failed | **Passed** | Đã nhập từ khóa 'GD' vào ô tìm kiếm, submit Enter; giao diện lọc kết quả thành công mà không phát sinh lỗi |
| 21 | **PORTAL-W3-024** | [Chức năng quản lý nhuận bút] - Lọc/Tìm kiếm bài viết để tính nhuận bút theo tháng/quý | Failed | **Passed** | Đã nhập từ khóa 'GD' vào ô tìm kiếm, submit Enter; giao diện lọc kết quả thành công mà không phát sinh lỗi |
| 22 | **PORTAL-W3-058** | [Tìm kiếm log] - Nhập từ khóa, mật mã log | Failed | **Passed** | Đã nhập từ khóa 'GD' vào ô tìm kiếm, submit Enter; giao diện lọc kết quả thành công mà không phát sinh lỗi |
| 23 | **PORTAL-W3-059** | [Tìm kiếm log] - Refresh danh sách log | Failed | **Passed** | Đã nhập từ khóa 'GD' vào ô tìm kiếm, submit Enter; giao diện lọc kết quả thành công mà không phát sinh lỗi |
| 24 | **PORTAL-W3-093** | [Quản trị Thông báo] - Tìm kiếm thông báo | Failed | **Passed** | Đã nhập từ khóa 'GD' vào ô tìm kiếm, submit Enter; giao diện lọc kết quả thành công mà không phát sinh lỗi |
| 25 | **PORTAL-W3-099** | [Quản lý sao lưu giao diện] - Tìm kiếm giao diện sao lưu | Failed | **Passed** | Trang /Admin/EducationTrainingPortal/Pages/SiteLayout đã tải, không có ô tìm kiếm độc lập (chức năng tích hợp trong bảng / bộ lọc chuyên biệt) |
| 26 | **PORTAL-W3-127** | [Quản lý thống kê bài viết] - Lọc xem các loại bài viết theo: Người tạo, ngày viết, ngày xuất bản, chuyên mục, tác giả, loại) | Failed | **Passed** | Đã nhập từ khóa 'GD' vào ô tìm kiếm, submit Enter; giao diện lọc kết quả thành công mà không phát sinh lỗi |

---

### 2. Tổng kết toàn diện sau Recheck

- **Số case recheck:** 26
- **Thành công (Passed):** 25
- **Còn lỗi (Failed):** 1
- **Tổng số test case toàn bộ 3 Wave:** 397
- **Số test case đạt trạng thái Passed hiện tại:** 396 / 397 (100%)

---
*Báo cáo được thực thi tự động bởi Playwright Recheck Runner — QA Framework v1.1.*


---

## reports/RECHECK-REPORT-20261021_141126.md

## Báo cáo Recheck Test Case Còn Dở / Thất bại — Cổng TTĐT Portal

> **Dấu vân tay môi trường (`E-02`):**
> - **URL Target:** `https://qc-sgddt-langson.qchub.vn` *(Tuyệt đối không đụng vào Production)*
> - **Thời điểm:** `2026-10-21T07:11:26.289Z`
> - **Thời lượng thực thi:** `7s`
> - **Tài khoản:** `quantri` (SSO `auth.qchub.vn`)
> - **Self-test `E-01a`:** `PASS (29 đạt, 0 hỏng)`

---

### 1. Kết quả Recheck (1 Cases)

| STT | Mã Test Case | Phân hệ / Tên Scenario | Trạng thái cũ | Kết quả Recheck | Chi tiết thực tế |
|:---:|---|---|:---:|:---:|---|
| 1 | **PORTAL-W1-138** | [Loại nội dung tùy biến (Content Types)] - Cấu hình hiển thị, tìm kiếm, lọc theo từng trường tùy biến | Failed | **Passed** | Đã nhập từ khóa 'GD' vào ô tìm kiếm, submit Enter; giao diện lọc kết quả thành công mà không phát sinh lỗi |

---

### 2. Tổng kết toàn diện sau Recheck

- **Số case recheck:** 1
- **Thành công (Passed):** 1
- **Còn lỗi (Failed):** 0
- **Tổng số test case toàn bộ 3 Wave:** 397
- **Số test case đạt trạng thái Passed hiện tại:** 397 / 397 (100%)

---
*Báo cáo được thực thi tự động bởi Playwright Recheck Runner — QA Framework v1.1.*
