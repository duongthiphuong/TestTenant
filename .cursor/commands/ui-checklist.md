Soi spec xem các UI control đã được định nghĩa đủ behavior chưa.

**Đọc `.claude/skills/ui-checklist/SKILL.md` và áp checklist trong đó lên spec.**

Đường dẫn file spec là phần người dùng gõ sau tên lệnh. Không có → hỏi.

Với mỗi UI control xuất hiện trong spec (input text, input number, dropdown, autocomplete,
multi-select, toggle, checkbox, radio), duyệt checklist tương ứng và ghi nhận:

| Trạng thái | Nghĩa |
|---|---|
| ✅ Rõ | spec đã định nghĩa đầy đủ |
| ⚠️ Mơ hồ | có đề cập nhưng chưa rõ ràng |
| ❌ Thiếu | spec chưa đề cập |

Output hai phần: (A) mục spec đã định nghĩa rõ — dùng để xác nhận scope; (B) danh sách câu hỏi
cho các mục thiếu hoặc mơ hồ, kèm mức độ 🔴 Blocker / 🟡 Important / 🟢 Nice-to-clarify.

**Không sinh test case cho mục spec chưa định nghĩa** — đó là câu hỏi, không phải test case.
