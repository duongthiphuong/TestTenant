# Không phải bug — SmartAttend

FAIL đã phân loại **không phải lỗi sản phẩm**, kèm lý do (`K-03`).

---

### NAB-01 · File mẫu Import Học sinh / Nhân viên không có cột Trạng thái
- **Chốt:** 2026-12-22 · QA (Trang)
- **Triệu chứng:** Form Thêm Học sinh / Giáo viên, nhân viên có trường Trạng thái, file mẫu Import không có cột này.
- **Nhãn:** Testcase Issue
- **Lý do:** Bản ghi tạo qua import luôn mặc định Hoạt động, không cần cột Trạng thái. Không bắt bug.
- **Case:** `SATIMP_03` (chuyển Passed), `SATIMP_09` (vẫn Failed vì lỗi khác — #9406)
