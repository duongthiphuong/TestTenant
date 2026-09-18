# LESSONS — RFT 2026-09-15

- Form `/gui-phan-anh` **đã có** cảnh báo 5 ý + field «Bạn thuộc đối tượng» — nhưng vẫn còn **ẩn danh** + **CAPTCHA** (ngược D-06 / Excel #4). Đề xuất TC/probe riêng hoặc nối Q-MTTQ-77.
- Menu sidebar **có «Danh mục»** nhưng `/admin/Categories` → 404. Cần dò route thật (đừng chỉ BLOCKED URL cũ).
- Module **Báo cáo** admin: tab **Báo cáo đến/đi** ≠ STT 10. STT 10 = **Tự lập báo cáo** → «Tạo dự thảo từ dữ liệu hồ sơ» → preview/phụ lục có nhãn «Hoàn thành / Chưa hoàn thành / đạt tiến độ / chậm tiến độ». Lượt đầu FAIL vì mở nhầm tab.
- List nội bộ **có** cột/nhãn đối tượng; Home admin không. Dashboard dân chưa đo (thiếu `dan_A`).
- `DELETE /api/app/petition/{id}` trả 204 — dùng được để dọn.
- Runner media: cấm match `/<img/` toàn page — chỉ vùng «File đính kèm».
