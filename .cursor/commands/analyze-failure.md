Phân loại FAIL sau khi chạy test.

**Đọc `.claude/skills/analyze-failure/SKILL.md` và làm theo đúng từng phase.**

Ba chỗ không được bỏ qua:

- **Phase 0 — cổng phép đo.** Kiểm 5 dấu hiệu lỗi dụng cụ TRƯỚC khi phân loại: hai case liên tiếp
  giống hệt nhau từng byte · kết quả trùng chuỗi mẫu đã biết (lời chào, "Đang tìm kiếm", thông báo
  lỗi, chuỗi rỗng) · kết quả ngắn bất thường · cụm FAIL liên tiếp · lệch mạnh so với lượt trước.
  Có dấu hiệu → `INVALIDATED`, DỪNG, không xuất nhãn nào. Phân loại số liệu rác chỉ ra kết luận rác
  trông có vẻ nghiêm túc.
- **Cây quyết định đi từ trên xuống**, dừng ở nhãn đầu tiên khớp. Thứ tự cố ý loại trừ nguyên nhân
  *về phía mình* trước (môi trường → automation → data → testcase → spec → flaky) rồi mới tới
  `APPLICATION BUG`. `Application Bug` phải trích được spec/quy định, không trích được thì là
  `REQUIREMENT UNCLEAR`. `Flaky` phải chạy lại đúng 3 lần và ghi số lần.
- **KHÔNG tạo bug ticket.** Kể cả nhãn `APPLICATION BUG` với bằng chứng đầy đủ — Cổng 3 (QA xác
  nhận) là cổng cứng, sau đó mới gọi `/log-bug`.

Gộp pattern: nhiều FAIL cùng một nguyên nhân gốc thì gộp một mục, liệt kê case bị ảnh hưởng.
