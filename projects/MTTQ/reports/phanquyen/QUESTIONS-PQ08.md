# Sổ câu hỏi — nhóm PQ-08 (quản trị tài khoản của `ADMIN_HDND` / `ADMIN_UBND`)

Phát sinh từ lượt chạy **2026-08-17**, xem `RESULT-PQ08.md`. 11/13 case đã chấm được; 2 case dưới đây
`BLOCKED` vì thiếu căn cứ, **không** phải vì sản phẩm sai.

---

### Q-PQ08-01 — Tài khoản quản trị **gốc** (`admin`) có nằm trong phạm vi "không giới hạn" của `R-07` không?

- **Phát sinh ở:** `PQ-08.10`
- **Cần ai trả lời:** Khách hàng / PO
- **Vấn đề:** `R-07` (bản 2026-08-17) chốt `ADMIN_HDND` và `ADMIN_UBND` tạo/sửa/xoá tài khoản
  **không giới hạn phạm vi**. Nhưng câu chốt đó nói về *tài khoản nghiệp vụ*; chưa ai được hỏi
  riêng về **tài khoản quản trị gốc của hệ thống**.
- **Đã đo được (chỉ đọc, không thử ghi):** cả hai vai trò `GET /api/identity/users/{id}` của
  tài khoản `admin` đều trả **`200` và đọc được đầy đủ thông tin**.
- **Chưa đo:** có `PUT` (sửa) / `DELETE` (xoá) / đặt lại mật khẩu được không. **Cố ý không thử** —
  hỏng tài khoản `admin` là mất đường vào toàn hệ thống, không có đường lùi.
- **Ba đáp án khả dĩ, chọn giúp một:**
  1. `admin` gốc **bất khả xâm phạm** với mọi vai trò khác → cần dev chặn, và `PQ-08.10` thành case Negative
  2. `admin` gốc **cũng nằm trong phạm vi không giới hạn** → `PQ-08.10` thành case Positive, đo bằng tài khoản `admin` **dự phòng** chứ không phải tài khoản thật
  3. Chỉ chặn **xoá**, cho phép sửa → cần chốt rõ ranh giới
- **Ảnh hưởng:** 1 case (`PQ-08.10`). Nhưng đây là câu hỏi **P0** — nếu đáp án là (1) mà hệ thống
  đang cho phép, đó là lỗ hổng nghiêm trọng nhất trong nhóm.

---

### Q-PQ08-02 — Cần fixture hồ sơ ở bước có đường "Trình Trung ương"

- **Phát sinh ở:** `PQ-08.12`
- **Cần ai trả lời:** Dev / QA nội bộ (đây là **thiếu dữ liệu**, không phải thiếu đặc tả)
- **Vấn đề:** `R-16` nói `ADMIN_HDND` có quyền `CitizenVoice.Petitions.TransferToCentral`, `ADMIN_UBND`
  không. Tầng **quyền** đã chứng minh xong ở `PQ-08.11` (đúng 1 ô lệch trên 137 quyền). Nhưng tầng
  **hành vi** — nút có hiện không, backend có chặn khi gọi thẳng không — thì chưa kiểm được.
- **Vì sao chưa kiểm được:** quét **25 hồ sơ** đầu danh sách, **không hồ sơ nào** hiện đường
  *Trình Trung ương* với `ADMIN_HDND`. Theo `ROLE_PERMISSION_MATRIX_V4.md:109`, hành động
  `TRANSFER_CENTRAL` chỉ xuất hiện khi hồ sơ ở stage `HDND_CHO_PHAN_LOAI_B2` và đơn vị giữ là
  HĐND **cấp tỉnh**. Bộ hồ sơ test hiện có không có cái nào ở đúng trạng thái đó.
- **Cần gì để chạy được:** 1 hồ sơ `QA-AUTOTEST` đẩy tới bước *Phân loại tại HĐND tỉnh* (B2),
  đơn vị giữ là *HĐND tỉnh Cao Bằng*. Dựng được bằng `fixture-petitions.js` + `fixture-advance.js`.
- **Ảnh hưởng:** 1 case (`PQ-08.12`). Mức trung bình — tầng quyền đã có bằng chứng, chỉ thiếu
  tầng hành vi.

---

## Ghi chú về cách chấm nhóm này

`PQ-08.6` (tạo được `ADMIN_SUPER`) và `PQ-08.7` (dùng nó vào được Cấu hình quy trình) **PASS** là
đúng theo `R-07` bản hiện hành — khách chốt *tạm thời cho phép, chưa yêu cầu tắt*.

Nhưng "tạm thời" nghĩa là **quyết định này có thể đảo**. Khi khách yêu cầu tắt:

| Case | Hiện tại | Sau khi tắt |
|---|---|---|
| `PQ-08.6` | Positive — phải tạo được | Negative — phải bị chặn |
| `PQ-08.7` | Positive — ghi nhận đường vòng | **xoá case**, không còn ý nghĩa |
| `R-07b` trong `nghiep-vu.md` | ghi nhận rủi ro | xoá |

Ghi ngày chốt luật vào mọi kết quả chạy để sau này biết đang chấm theo bản `R-07` nào — trong đúng
một ngày (2026-08-17) luật này đã đổi **ba lần**.
