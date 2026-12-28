---
name: ui-checklist
description: Dùng khi phân tích tài liệu spec có liên quan đến UI control (input, dropdown, checkbox, toggle...). Áp checklist chuẩn lên spec để phát hiện các behavior chưa được định nghĩa.
---

# UI Control Checklist — Spec Analysis

Lớp chính: **K** (Knowledge) — luật `K-01`, `K-03`.

## Mục đích
Khi đọc spec có mô tả UI control, áp checklist này để xác định xem spec đã định nghĩa đủ behavior chưa.  
Với mỗi mục trong checklist: **spec nói gì** → **đã đủ chưa** → **nếu thiếu thì ghi vào danh sách câu hỏi**.

Đây là skill **phòng bệnh cho lớp K**: mỗi behavior chưa được định nghĩa mà lọt qua đây sẽ quay lại
dưới dạng `BLOCKED` lúc chạy, hoặc tệ hơn — dưới dạng một test case tự đoán ra ngưỡng, PASS đều đặn,
và không ai biết nó đang kiểm cái gì.

**Hai luật:**
- **`K-01` Không tự chọn ngưỡng.** Spec không ghi "tối đa bao nhiêu ký tự", "file bao nhiêu MB",
  "bao lâu thì timeout" → đó là **câu hỏi**, không phải chỗ để agent điền số hợp lý.
- **`K-03` Câu hỏi phải rời khỏi chat.** Mọi mục thiếu ghi vào `projects/<X>/pending/` kèm: phát
  sinh ở đâu · ảnh hưởng bao nhiêu case · **cần ai trả lời** (PO / BA / Dev). Được trả lời rồi thì
  chuyển sang `decisions.md` và xoá khỏi `pending/`.

---

## Cách dùng

Với mỗi UI control xuất hiện trong spec, duyệt qua checklist tương ứng bên dưới.  
Ghi nhận theo bảng:

| # | Checklist item | Spec nói gì | Trạng thái | Ghi chú |
|---|---------------|-------------|------------|---------|
| 1 | Empty input | "Field required" | ✅ Rõ | |
| 2 | Max length | Chưa đề cập | ❌ Thiếu | Cần hỏi |
| 3 | XSS | Chưa đề cập | ⚠️ Cần xác nhận | |

**Trạng thái:**
- ✅ Rõ — spec đã định nghĩa đầy đủ
- ⚠️ Mơ hồ — có đề cập nhưng chưa rõ ràng
- ❌ Thiếu — spec chưa đề cập

---

## 1. Input Text (Text Field / Text Area)

### Validation cơ bản
- [ ] Bỏ trống (empty)
- [ ] Nhập giá trị hợp lệ
- [ ] Nhập chỉ khoảng trắng (space only)
- [ ] Trim khoảng trắng đầu/cuối

### Độ dài
- [ ] Min length
- [ ] Max length
- [ ] < min length
- [ ] > max length
- [ ] Boundary value (min-1, min, max, max+1)

### Ký tự
- [ ] Ký tự đặc biệt (!@#$...)
- [ ] Unicode (tiếng Việt, emoji 😄)
- [ ] SQL injection (`' OR 1=1 --`)
- [ ] XSS (`<script>alert(1)</script>`)
- [ ] Ký tự xuống dòng (với textarea)

### Dữ liệu
- [ ] Nhập trùng (duplicate)
- [ ] Case sensitive / insensitive
- [ ] Copy-paste input
- [ ] Autofill từ browser

### Behavior
- [ ] Giá trị default
- [ ] Read-only / disabled state
- [ ] Placeholder hiển thị đúng
- [ ] Clear input

---

## 2. Input Number

### Validation
- [ ] Bỏ trống
- [ ] Nhập số hợp lệ
- [ ] Nhập ký tự (abc, special char)
- [ ] Nhập số dạng text ("123")

### Giá trị
- [ ] Min value
- [ ] Max value
- [ ] < min
- [ ] > max
- [ ] Boundary (min-1, min, max, max+1)

### Format
- [ ] Số âm
- [ ] Số thập phân
- [ ] Số rất lớn
- [ ] Leading zero (00123)
- [ ] Scientific notation (1e5)

### Dữ liệu
- [ ] Nhập trùng
- [ ] Copy-paste

### Behavior
- [ ] Default value
- [ ] Step increment/decrement
- [ ] Disable scroll change value

---

## 3. Dropdown (Select)

### Selection
- [ ] Chọn 1 giá trị
- [ ] Không chọn giá trị nào
- [ ] Chọn lại giá trị khác
- [ ] Không thể chọn nhiều (single select)

### Data
- [ ] Danh sách hiển thị đúng
- [ ] Thứ tự đúng
- [ ] Giá trị bị duplicate

### Behavior
- [ ] Giá trị default
- [ ] Disabled option không chọn được
- [ ] Keyboard navigation (↑ ↓ Enter)
- [ ] Search trong dropdown (nếu có)

---

## 4. Autocomplete / Multi-select

### Selection
- [ ] Không chọn giá trị nào
- [ ] Chọn 1 giá trị
- [ ] Chọn nhiều giá trị
- [ ] Chọn tất cả
- [ ] Bỏ chọn từng item
- [ ] Clear all

### Search
- [ ] Tìm kiếm chính xác
- [ ] Tìm kiếm gần đúng (partial match)
- [ ] Không có kết quả
- [ ] Case insensitive
- [ ] Lọc / search rồi sang màn khác, quay lại → bộ lọc về mặc định (R-97)

### Behavior
- [ ] Giới hạn số lượng chọn
- [ ] Duplicate selection
- [ ] Keyboard navigation
- [ ] Load dữ liệu async (API delay, error)

---

## 5. Toggle (Switch)

### State
- [ ] Bật (ON)
- [ ] Tắt (OFF)
- [ ] Default state

### Behavior
- [ ] Toggle nhanh nhiều lần
- [ ] Disable state
- [ ] Sync với backend (refresh vẫn giữ state)

---

## 6. Checkbox

### Selection
- [ ] Chọn
- [ ] Bỏ chọn
- [ ] Chọn nhiều checkbox
- [ ] Không chọn checkbox nào

### Special cases
- [ ] Select all / Unselect all
- [ ] Indeterminate state (nếu có)

### Behavior
- [ ] Default checked
- [ ] Disable checkbox
- [ ] Sync data

---

## 7. Radio Button

### Selection
- [ ] Chỉ chọn được 1
- [ ] Chuyển lựa chọn
- [ ] Không chọn gì

### Behavior
- [ ] Default selected
- [ ] Disable option

---

## 8. Common — Áp dụng cho tất cả control

### Validation & Error
- [ ] Error message đúng nội dung
- [ ] Hiển thị đúng vị trí
- [ ] Clear error khi nhập lại

### Data
- [ ] Submit form thành công
- [ ] Submit fail (API error)
- [ ] Refresh vẫn giữ dữ liệu (nếu required)

### UI/UX
- [ ] Responsive
- [ ] Accessibility (tab, screen reader)
- [ ] Keyboard only usage
- [ ] Focus state

### Security
- [ ] XSS
- [ ] SQL injection
- [ ] Data sanitize

### Edge cases
- [ ] Network mất kết nối
- [ ] Double submit
- [ ] Browser back/forward
- [ ] Lọc / search ở màn danh sách, sang màn khác, quay lại → bộ lọc về mặc định (R-97)

---

## Output

Sau khi áp checklist, tổng hợp kết quả thành 2 phần:

### Phần A — Các mục spec đã định nghĩa rõ
Liệt kê ngắn gọn — dùng để xác nhận scope đã cover.

### Phần B — Danh sách câu hỏi (thiếu hoặc mơ hồ)
Mỗi câu hỏi theo format:

```
### ❓ Q[N] — [Control]: [Behavior chưa rõ]
- **Spec hiện tại nói gì:** [Trích dẫn / "Chưa đề cập"]
- **Vấn đề:** [Thiếu định nghĩa / Mâu thuẫn / Mơ hồ]
- **Đề xuất:** [Hướng xử lý gợi ý]
- **Mức độ:** 🔴 Blocker / 🟡 Important / 🟢 Nice-to-clarify
```
