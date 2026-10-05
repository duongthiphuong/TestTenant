# Fixture — dựng trước khi chạy suite

> Tách từ `MTTQ/testcase/CASE-LIST-pub-int-rpt.md` ngày 2026-08-17 (mục §0.3 và §0.6) để gom theo phân hệ, đúng khuôn
> `tongquan/` và `phanquyen/`. File gốc nay chỉ còn bản đồ con trỏ.

> `FIX-11`/`FIX-12` của §0.3 **đã chết** — thay bằng `FIX-13`…`FIX-19` ở phần §0.6 bên dưới.
> Giữ lại §0.3 để tra dấu vết, không phải để dùng.

---

## 0.3 FIXTURE — dựng trước khi chạy suite (bắt buộc)

Mục tiêu: cắt dây chuyền phụ thuộc của v1 (toàn bộ WF dùng chung 1 hồ sơ). Mỗi hồ sơ fixture độc lập,
tiền tố `QA-AUTOTEST`, tạo qua `/admin/Petitions/CreateManual` rồi đẩy tới bước tương ứng.

| Fixture | Trạng thái cần đạt | Phục vụ |
|---|---|---|
| `FIX-01` | B1 Tiếp nhận (chưa bấm gì) | PUB-01.1 · ~~INT-07.1, INT-07.4~~ (thay bằng `INT07_xx`, tự dựng hồ sơ) |
| `FIX-02` | B2 Phân loại (đã "Vào hàng xử lý") | WF-01.2/1.3/1.4 · ~~INT-07.2~~ (thay bằng `INT07_34`, tự dựng hồ sơ) |
| `FIX-03` | B3 Phân loại/chuyển UBND | WF-02.x, WF-07.1, WF-08.2 |
| `FIX-04` | B4 Tiếp nhận theo thẩm quyền | WF-03.x, WF-07.2 |
| `FIX-05` | B5 Đang xử lý, **chưa** bấm "Bắt đầu" | WF-05.6, WF-04.1 |
| `FIX-06` | B5 Đang xử lý, **đã** "Bắt đầu" | WF-04.2…4.8, TA-01.x |
| `FIX-07` | B6/B7 chờ duyệt, đã nộp KQ | PUB-06.4, WF-06.x, WF-07.3 |
| `FIX-08` | B8 đã công khai kết quả | PUB-06.5, WF-09.x, SYS-03.1 |
| `FIX-09` | Hồ sơ ẩn danh, đã qua B1 — ⚠ **mất nguồn tạo** (xem ghi chú dưới bảng) | PUB-06.3, SEC-03, SEC-04 |
| `FIX-10` | Hồ sơ đã Hủy tiếp nhận | PUB-01.3 · ~~INT-07.5~~ (bộ `INT07_xx` tự hủy hồ sơ của mình) |
| `FIX-11` | 3 tài khoản: `QA-AT-mttq-xa`, `QA-AT-hdnd-xa`, `QA-AT-ubnd-xa` | toàn bộ case phân quyền |
| `FIX-12` | 2 tài khoản khác đơn vị cùng cấp + 1 VIEWER | INT-02.x, SEC-05 |

**Thứ tự chạy bắt buộc:** `SYS-01.1` (tạo tài khoản) → `FIX-11/12` → phần còn lại → `CLN-01/02`.

> ⚠ **`FIX-09` mất nguồn tạo — 2026-08-26.** Hồ sơ ẩn danh trước đây sinh ra ở `PUB-02.6`; case đó
> đã bị xoá vì luồng «Lắng nghe dân nói» bỏ hẳn tuỳ chọn ẩn danh (`decisions.md` D-06 · C-03).
> `PUB-06.3`, `SEC-03`, `SEC-04` vẫn khai dùng `FIX-09` → **chạy sẽ `BLOCKED`**, không được ghi
> Passed bằng cách tự dựng hồ sơ ẩn danh qua đường nội bộ. Chờ **Q-MTTQ-77** (form công khai cũ
> `/gui-phan-anh` còn sống hay không) rồi mới quyết định giữ hay xoá tiếp ba case đó.

---

## 0.6 FIXTURE BỔ SUNG — thay thế FIX-11/FIX-12 của PART 1

`FIX-11`/`FIX-12` của PART 1 giả định phải tự tạo tài khoản từ số không. Không còn đúng: `/admin/Identity/Roles`
cho thấy tài khoản theo vai trò **đã tồn tại** (`MTTQ_XA_PHUONG` 56 · `HDND_XA_PHUONG` 56 ·
`UBND_XA_PHUONG` 56 · `SO_NGANH_UBND_TINH` 15 · `MTTQ_TINH`/`HDND_TINH`/`UBND_TINH`/`ADMIN_HDND`/`ADMIN_UBND`
mỗi vai trò 1 · `ADMIN_SUPER` 2 · `VIEWER_TINH`/`VIEWER_DON_VI` **0**).

| Fixture | Nội dung | Cách dựng |
|---|---|---|
| `FIX-13` | 1 tài khoản mỗi vai trò trong 10 vai trò nghiệp vụ, đặt tên `QA-AT-<role>` | `/admin/Identity/Users` → Tạo → tab **Roles** (13 checkbox) + tab **Đơn vị** (186 đơn vị) |
| `FIX-14` | 2 tài khoản **cùng vai trò, khác đơn vị** (vd `QA-AT-mttq-xa-A` ở Xã A, `QA-AT-mttq-xa-B` ở Xã B) | dùng cho `PQ-03` (phạm vi dữ liệu) và IDOR |
| `FIX-15` | 1 tài khoản **2 vai trò** (`MTTQ_XA_PHUONG` + `HDND_XA_PHUONG`) | dùng cho `PQ-04.1` (hợp quyền) |
| `FIX-16` | 1 tài khoản **2 đơn vị** khác cấp (1 xã + 1 sở) | dùng cho `PQ-04.2` (hợp phạm vi) |
| `FIX-17` | 1 tài khoản vai trò `VIEWER_TINH` và 1 `VIEWER_DON_VI` (hiện **0 user**, chưa ai từng dùng) | dùng cho `PQ-03.4` |
| `FIX-18` | 1 hồ sơ `QT_XA` ở mỗi bước B1…B4 | 4 hồ sơ, tiền tố `QA-AUTOTEST` |
| `FIX-19` | 1 hồ sơ `QT_TINH` ở mỗi bước B1…B6 | 6 hồ sơ, tiền tố `QA-AUTOTEST` |

**Quy ước bắt buộc:** mật khẩu tài khoản fixture ghi trong `account.md` (đã `.gitignore`), **không**
ghi vào file này. Tài khoản fixture đặt `ShouldChangePasswordOnNextLogin = false` để script đăng nhập
được; ghi lại điều này trong báo cáo vì nó **khác** cấu hình tài khoản thật.

> **Vẫn cần hỏi khách:** mật khẩu của các tài khoản vai trò **có sẵn** (56 tài khoản `MTTQ_XA_PHUONG`…).
> Không có thì `PQ-02`/`PQ-03` phải chạy bằng tài khoản `QA-AT-*` tự tạo — kiểm được cơ chế, nhưng
> **không** kiểm được cấu hình thật của tài khoản đang vận hành. Ghi rõ giới hạn này khi báo cáo. → `Q-MTTQ-33`
