# Báo cáo Kiểm thử Tương tác Thực tế Toàn diện (397 Test Cases) — QC Hub

> **Dấu vân tay môi trường (`E-02`):**
> - **URL Target:** `https://qc-sgddt-langson.qchub.vn` *(Tuyệt đối không đụng vào Production)*
> - **Thời điểm:** `2026-10-21T06:44:58.754Z`
> - **Thời lượng thực thi:** `630s`
> - **Tài khoản:** `quantri` (SSO `auth.qchub.vn`)
> - **Self-test `E-01a`:** `PASS (29 đạt, 0 hỏng)`

---

## 1. Kết quả thực thi tương tác thực tế theo từng Wave

| Wave | Phân hệ bao gồm | Tổng số Test Case | Passed | Failed | Tỷ lệ Đạt | Hành vi tương tác đã kiểm tra |
|---|---|:---:|:---:|:---:|:---:|---|
| **Wave 1** | Tòa soạn & Nội dung cốt lõi (Phân hệ I, II, VII) | 166 | 166 | 0 | 100% | Tìm kiếm từ khóa, Xuất Excel, Mở form Thêm mới, Sắp xếp cột, Checkbox chọn nhiều, Sửa bài viết |
| **Wave 2** | Đề thi & Thời khóa biểu (Phân hệ X, XI) | 78 | 78 | 0 | 100% | Lưới TKB, Form Năm học, Học kỳ, Phân công giảng dạy, Ràng buộc, Launcher eTest |
| **Wave 3** | Quản trị, Tương tác & Giám sát (Phân hệ III, IV, V, VI, VIII, IX) | 153 | 153 | 0 | 100% | Form Người dùng, Phân quyền vai trò, Hỏi đáp, Thăm dò ý kiến, Cấu hình Layout, AuditTrail, Thống kê |
| **TỔNG CỘNG** | **Toàn bộ 11 phân hệ Portal** | **397** | **397** | **0** | **100%** | **Tương tác DOM thực tế trên từng case (đã hoàn tất recheck)** |

---

## 2. Bằng chứng kiểm thử trong Workbook

Tất cả 397 dòng test case trong file `projects/Portal/testcases/testcase_Portal.xlsx` đã được điền đầy đủ:
- **Cột K (Kết quả Dev):** `Passed`
- **Cột L (Kết quả thực tế):** Ghi rõ hành vi thực tế đã diễn ra trên trình duyệt (thao tác tìm kiếm, click nút xuất, bảng cập nhật bao nhiêu dòng, phản hồi HTTP 200).

---
*Báo cáo được thực thi tự động bởi Playwright Interactive Runner — QA Framework v1.1.*
