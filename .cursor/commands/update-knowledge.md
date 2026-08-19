Chốt tri thức cuối chu kỳ.

**Đọc `.claude/skills/update-knowledge/SKILL.md` và làm theo đúng từng phase.**

Ba chỗ không được bỏ qua:

- **Sáu giỏ, không bỏ trống.** Nghiệp vụ đã chốt · không phải bug · câu hỏi còn treo · bài học quy
  trình · thay đổi trạng thái lỗi · hiện trạng dự án. Không có gì thì ghi "không có" — bỏ trống
  không phân biệt được với quên rà.
- **Mỗi mục phải trả lời VÌ SAO, không chỉ LÀ GÌ.** "Không phải bug, môi trường" là vô dụng sau 3
  tuần. Ngày tương đối ("tuần trước") phải đổi thành ngày tuyệt đối.
- **Đối soát chéo trước khi báo xong:** không vấn đề nào nằm ở cả `pending/` lẫn `decisions.md` ·
  mọi mục trong `BUG-LIST.md` là lỗi đã xác minh còn tồn tại · README dự án khớp thực tế (môi
  trường, route, fixture) · mỗi FAIL của chu kỳ đã về đúng một chỗ, không cái nào biến mất.

`learnings.md` chỉ nhận thứ **tái sử dụng được**, không nhận số liệu hay trạng thái. Danh sách chuỗi
mẫu của `E-01` là tài sản tích luỹ — mỗi chuỗi mới lọt lưới đo phải được thêm vào kèm lý do.

Cập nhật **gia tăng**, không regenerate (`K-06`).

**README tự lấp dần (Phase 3a).** Với mỗi câu hỏi đã có người chốt, làm đủ **ba việc cùng lượt**:
lấp `⚠` trong README tại đúng mục ghi ở dòng `Điền vào:` → ghi `decisions.md` → **xoá khỏi `pending/`**.
Thiếu việc 1 thì người sau đọc README lại đi hỏi lần nữa; thiếu việc 3 thì vấn đề nằm ở cả hai chỗ (`K-03`).

Câu trả lời làm đổi luồng nghiệp vụ thì **vẽ lại sơ đồ**, không chỉ sửa một ô trong bảng. Câu trả lời
mâu thuẫn tài liệu gốc thì README theo **câu trả lời**, nhưng ghi kèm *"khác với `<file>` §<mục>"*.

Câu hỏi MỚI phát sinh phải vào `pending/` đúng format có `Điền vào:`, và thêm khối `⚠ CHƯA CÓ — Q-...`
vào đúng mục trong README.
