# Bộ Test Case: Quản lý người dùng — Phân quyền tạo tài khoản theo RULE-USER-001

- **Dự án:** MTTQ Cao Bằng
- **Mã quy tắc nghiệp vụ:** `RULE-USER-001` (Quyết định `D-31`, ngày 2026-10-26)
- **Căn cứ:** Dev Lead anh Hoàng xác nhận giữ nguyên phương án kỹ thuật cho phép `ADMIN_SUPER`, `ADMIN_HDND`, `ADMIN_UBND` tạo người dùng với toàn bộ vai trò, không phân theo khối.
- **Tiêu chuẩn thiết kế:** ISTQB Blackbox, Phân vùng tương đương, Bảng quyết định, Boundary / Role Matrix.
- **Tài khoản kiểm thử:**
  - `QA-AT-admin-super` (vai `ADMIN_SUPER`)
  - `QA-AT-admin-hdnd` (vai `ADMIN_HDND`)
  - `QA-AT-admin-ubnd` (vai `ADMIN_UBND`)
  - Dữ liệu tạo mẫu: `QA-AUTOTEST-USER-*` (Bắt buộc dọn sạch sau từng case theo `D-01`).

---

## 1. Ma trận vai trò kiểm tra (16 vai trò Identity)

1. `ADMIN_SUPER` (Quản trị hệ thống)
2. `ADMIN_HDND` (Quản trị khối HĐND)
3. `ADMIN_UBND` (Quản trị khối UBND)
4. `HDND_TINH` (HĐND cấp tỉnh)
5. `HDND_XA_PHUONG` (HĐND cấp xã)
6. `UBND_TINH` (UBND cấp tỉnh)
7. `UBND_XA_PHUONG` (UBND cấp xã)
8. `SO_NGANH_UBND_TINH` (Sở/ngành trực thuộc UBND tỉnh)
9. `MTTQ_TINH` (Ủy ban MTTQ tỉnh)
10. `MTTQ_XA_PHUONG` (Ủy ban MTTQ xã)
11. `BAN_DAN_CHU_TINH` (Ban dân chủ MTTQ tỉnh)
12. `BAN_DAN_CHU_XA_PHUONG` (Ban dân chủ MTTQ xã)
13. `VIEWER_TINH` (Tra cứu/Giám sát cấp tỉnh)
14. `VIEWER_DON_VI` (Tra cứu/Giám sát cấp đơn vị)
15. `admin` (Vai static hệ thống)
16. `QA` (Vai kỹ thuật/kiểm thử)

---

## 2. Danh sách Test Case chi tiết

### USER_RULE001_01 [P0 · Positive · UI] Danh sách vai trò có thể lựa chọn trên UI của ADMIN_HDND
- **Mô tả:** Kiểm tra `ADMIN_HDND` khi mở form Tạo người dùng trên giao diện thấy đầy đủ mọi vai trò, không bị lọc theo khối HĐND.
- **Tiền điều kiện:** Đăng nhập tài khoản `QA-AT-admin-hdnd`.
- **Các bước thực hiện:**
  1. Mở menu Quản lý danh tính → Người dùng (`/admin/Identity/Users`).
  2. Bấm nút «Thêm mới» (`#create-user-btn`).
  3. Mở tab/khối «Vai trò» trong modal tạo người dùng.
  4. Đọc toàn bộ danh sách các vai trò hiển thị.
- **Kỳ vọng:**
  - Hiển thị đầy đủ toàn bộ 16 vai trò của hệ thống (kể cả vai thuộc UBND, MTTQ, Ban dân chủ, Viewer và `ADMIN_SUPER`).
  - Danh sách vai trò không bị ẩn hay vô hiệu hóa bất kỳ vai trò nào.
- **Dọn dẹp:** Không (chỉ xem form).

---

### USER_RULE001_02 [P0 · Positive · UI] Danh sách vai trò có thể lựa chọn trên UI của ADMIN_UBND
- **Mô tả:** Kiểm tra `ADMIN_UBND` khi mở form Tạo người dùng trên giao diện thấy đầy đủ mọi vai trò, không bị lọc theo khối UBND.
- **Tiền điều kiện:** Đăng nhập tài khoản `QA-AT-admin-ubnd`.
- **Các bước thực hiện:**
  1. Mở `/admin/Identity/Users` → bấm «Thêm mới».
  2. Kiểm tra danh sách vai trò tại tab «Vai trò».
  3. Đối chiếu trực quan với danh sách của `ADMIN_HDND`.
- **Kỳ vọng:**
  - Hiển thị đầy đủ mọi vai trò trong hệ thống.
  - Danh sách vai trò giống hệt danh sách của `ADMIN_HDND` và `ADMIN_SUPER`.
- **Dọn dẹp:** Không.

---

### USER_RULE001_03 [P0 · Positive · API] Kiểm tra API assignable-roles của 3 Admin
- **Mô tả:** Kiểm tra API `GET /api/identity/users/assignable-roles` trả về danh sách vai trò đầy đủ và đồng nhất giữa `ADMIN_SUPER`, `ADMIN_HDND` và `ADMIN_UBND`.
- **Tiền điều kiện:** Phiên đăng nhập hợp lệ của 3 tài khoản.
- **Các bước thực hiện:**
  1. Gửi request `GET /api/identity/users/assignable-roles` bằng phiên `QA-AT-admin-super`.
  2. Gửi request tương tự bằng phiên `QA-AT-admin-hdnd`.
  3. Gửi request tương tự bằng phiên `QA-AT-admin-ubnd`.
  4. So sánh số lượng và danh sách tên vai trò (`items[].name`) giữa 3 phiên.
- **Kỳ vọng:**
  - Cả 3 request đều trả về HTTP status 200.
  - Danh sách vai trò của `ADMIN_HDND` và `ADMIN_UBND` trùng khớp 100% từng byte với danh sách của `ADMIN_SUPER`.
  - Có đầy đủ vai trò của cả 3 khối: HĐND, UBND, MTTQ.
- **Dọn dẹp:** Không.

---

### USER_RULE001_04 [P0 · Positive · Functional] ADMIN_HDND tạo người dùng thành công với từng vai trò hiện có
- **Mô tả:** `ADMIN_HDND` tạo tài khoản người dùng mới với từng vai trò trong danh sách 16 vai trò.
- **Tiền điều kiện:** Đăng nhập `QA-AT-admin-hdnd`.
- **Các bước thực hiện:**
  1. Với từng vai trò trong danh sách:
     - Điền form tạo người dùng với Username `QA-AUTOTEST-HDND-<role>`, Email hợp lệ, Mật khẩu theo `MTTQ_QA_PASS`.
     - Chọn đúng vai trò đang kiểm tra.
     - Chọn Đơn vị tổ chức phù hợp.
     - Bấm «Lưu» (`POST /api/identity/users`).
  2. Đọc lại thông tin tài khoản bằng phiên `admin` gốc.
  3. Thử đăng nhập bằng tài khoản vừa tạo.
  4. Xóa ngay tài khoản sau khi kiểm tra xong (`DELETE /api/identity/users/{id}`).
- **Kỳ vọng:**
  - Tạo thành công 16/16 tài khoản (HTTP 200/201).
  - Không phân biệt vai trò thuộc HĐND, UBND hay MTTQ: hệ thống đều cho phép lưu.
  - Tài khoản mới tạo đăng nhập thành công.
- **Dọn dẹp:** `CLEANUP-REQUIRED` — xóa toàn bộ tài khoản `QA-AUTOTEST` và xác minh bằng `GET /api/identity/users?Filter=QA-AUTOTEST`.

---

### USER_RULE001_05 [P0 · Positive · Functional] ADMIN_UBND tạo người dùng thành công với từng vai trò hiện có
- **Mô tả:** `ADMIN_UBND` tạo tài khoản người dùng mới với từng vai trò trong danh sách 16 vai trò (đối chứng gương của USER_RULE001_04).
- **Tiền điều kiện:** Đăng nhập `QA-AT-admin-ubnd`.
- **Các bước thực hiện:**
  1. Tạo tài khoản mẫu `QA-AUTOTEST-UBND-<role>` gán lần lượt từng vai trò.
  2. Lưu tài khoản.
  3. Đọc lại bằng phiên `admin` gốc.
  4. Thử đăng nhập bằng tài khoản vừa tạo.
  5. Xóa ngay tài khoản sau kiểm tra.
- **Kỳ vọng:**
  - Tạo thành công với tất cả vai trò, bao gồm cả vai trò khối HĐND (`HDND_TINH`, `HDND_XA_PHUONG`), MTTQ và `ADMIN_SUPER`.
  - Tài khoản mới tạo đăng nhập thành công.
- **Dọn dẹp:** `CLEANUP-REQUIRED`.

---

### USER_RULE001_06 [P1 · Positive · Data Integrity] Kiểm tra dữ liệu vai trò được lưu chính xác sau khi tạo
- **Mô tả:** Đảm bảo hệ thống lưu chính xác thông tin vai trò vào cơ sở dữ liệu khi được tạo bởi admin khối khác.
- **Tiền điều kiện:** Đăng nhập `QA-AT-admin-hdnd`.
- **Các bước thực hiện:**
  1. Tạo tài khoản `QA-AUTOTEST-ROLE-CHECK` gán vai `UBND_TINH`.
  2. Dùng phiên `admin` gốc gọi `GET /api/identity/users/{id}/roles`.
  3. Kiểm tra danh sách vai trò trả về.
- **Kỳ vọng:**
  - API trả về đúng vai trò `UBND_TINH` trong danh sách `items[].name`.
  - Không bị thiếu vai trò hoặc tự động đổi thành vai trò thuộc khối HĐND.
- **Dọn dẹp:** `CLEANUP-REQUIRED`.

---

### USER_RULE001_07 [P1 · Positive · API Security] Kiểm tra quyền tạo người dùng trực tiếp qua API
- **Mô tả:** Gửi payload tạo người dùng trực tiếp qua REST API bằng phiên của `ADMIN_HDND` và `ADMIN_UBND`.
- **Tiền điều kiện:** Token xác thực hợp lệ của `ADMIN_HDND` và `ADMIN_UBND`.
- **Các bước thực hiện:**
  1. Gửi request `POST /api/identity/users` với payload:
     `{ userName: "QA-AUTOTEST-API-01", roleNames: ["MTTQ_XA_PHUONG"], ... }` bằng phiên `ADMIN_HDND`.
  2. Gửi request tương tự với `roleNames: ["HDND_XA_PHUONG"]` bằng phiên `ADMIN_UBND`.
- **Kỳ vọng:**
  - Cả hai request trả về HTTP 200/201.
  - Backend không chặn bằng authorization policy hay attribute lọc khối.
- **Dọn dẹp:** `CLEANUP-REQUIRED`.

---

### USER_RULE001_08 [P1 · Boundary · E2E] Thẩm quyền thực tế của tài khoản do Admin khối khác tạo ra
- **Mô tả:** Tài khoản do admin khối HĐND tạo ra nhưng mang vai MTTQ phải hoạt động đúng thẩm quyền MTTQ, không bị phụ thuộc vào quyền của người tạo.
- **Tiền điều kiện:** `QA-AT-admin-hdnd` đã tạo tài khoản `QA-AUTOTEST-MTTQ` mang vai `MTTQ_XA_PHUONG` tại đơn vị *UB MTTQ Xã Đình Phong*.
- **Các bước thực hiện:**
  1. Đăng nhập bằng `QA-AUTOTEST-MTTQ`.
  2. Mở `/admin/Petitions` (Hồ sơ kiến nghị).
  3. Kiểm tra danh sách hồ sơ xem được.
- **Kỳ vọng:**
  - Mở được danh sách hồ sơ của đơn vị *UB MTTQ Xã Đình Phong*.
  - Thao tác tiếp nhận và chuyển bước đúng theo thẩm quyền của vai trò `MTTQ_XA_PHUONG` (không bị chuyển sang chế độ của HĐND).
- **Dọn dẹp:** `CLEANUP-REQUIRED`.

---

### USER_RULE001_09 [P0 · Negative · Security] ADMIN_HDND và ADMIN_UBND không vào được màn Vai trò
- **Mô tả:** Đảm bảo rule mở quyền tạo người dùng KHÔNG làm lọt quyền vào màn hình cấu hình danh mục vai trò (`/admin/Identity/Roles`).
- **Tiền điều kiện:** Đăng nhập `QA-AT-admin-hdnd` và `QA-AT-admin-ubnd`.
- **Các bước thực hiện:**
  1. Truy cập trực tiếp URL `/admin/Identity/Roles`.
  2. Gửi request `GET /AbpPermissionManagement/PermissionManagementModal?providerName=R&providerKey=ADMIN_SUPER`.
- **Kỳ vọng:**
  - Bị chuyển hướng sang trang Từ chối truy cập (AccessDenied) hoặc HTTP 403.
  - Không mở được modal phân quyền vai trò.
- **Dọn dẹp:** Không.
