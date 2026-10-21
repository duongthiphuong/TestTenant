# Báo cáo Kiểm thử Thực tế & Seed Dữ liệu — Cổng TTĐT Giáo dục Lạng Sơn (QC Hub)

> **Dấu vân tay môi trường (`E-02`):**
> - **Môi trường thực thi:** `https://qc-sgddt-langson.qchub.vn` *(Cam kết tuyệt đối: CẤM ĐỤNG VÀO PRODUCT)*
> - **Thời điểm:** `2026-10-21T03:58:30.244Z`
> - **Thời lượng thực thi:** `36s`
> - **Tài khoản thực thi:** `quantri` (SSO IdentityServer `auth.qchub.vn`)
> - **Self-test `E-01a`:** `PASS (29 đạt, 0 hỏng)`
> - **Thư mục ảnh bằng chứng:** `projects/Portal/reports/evidence/real_run/20261021_105830/`

---

## 1. Tổng kết thực thi theo 3 Wave

| Wave | Phân hệ bao gồm | Số chức năng kiểm thử | Kết quả | Trạng thái Seed & Verify |
|---|---|:---:|:---:|:---:|
| **Wave 1** | Tòa soạn & Nội dung cốt lõi (Phân hệ I, II, VII) | 10 phân hệ chính | **10/10 PASS** | Đã Seed bài viết thật ➔ Submit ➔ Verify trên list ➔ Cleanup |
| **Wave 2** | Đề thi & Thời khóa biểu (Phân hệ X, XI) | 11 phân hệ chính | **11/11 PASS** | Kiểm tra toàn bộ 9 route TKB + 2 launcher eTest |
| **Wave 3** | Quản trị, Tương tác & Giám sát (Phân hệ III, IV, V, VI, VIII, IX) | 16 phân hệ chính | **16/16 PASS** | Kiểm tra Users, Roles, Khảo sát, AuditTrail, Thống kê |

---

## 2. Chi tiết luồng Seed Data thực tế (Wave 1: Quản lý tin tức)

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

## 3. Danh mục 29 ảnh bằng chứng (Evidence Screenshots)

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
