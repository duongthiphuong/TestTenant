# BUG-LIST — MTTQ

UAT: `https://ubmattran-caobang.ddns.net` · Cập nhật: **18/09/2026**  
**Một file duy nhất** — lỗi còn mở. Đã vá thì xoá khỏi đây.

---

## L-27 · Tài khoản không vai trò vẫn vào được Tổng quan

**Lỗi ở đâu:** Tổng quan `/admin/Home`

**Các bước thực hiện:**
1. Đăng nhập tài khoản không gắn vai trò (`QA-AT-norole`)
2. Mở Tổng quan
3. Thử mở Hồ sơ kiến nghị, Báo cáo để đối chứng

**Thực tế:** Vào được Tổng quan; Hồ sơ / Báo cáo bị chặn.

**Mong muốn:** Không có vai trò thì không vào được màn nghiệp vụ nào.

---

## L-28 · Không phải đơn vị đang xử lý vẫn còn nút ghi

**Lỗi ở đâu:** Chi tiết hồ sơ

**Các bước thực hiện:**
1. Chọn hồ sơ đang do đơn vị A xử lý
2. Đăng nhập tài khoản đơn vị khác (không phải đơn vị đang giữ)
3. Mở chi tiết hồ sơ
4. Xem còn nút ghi không

**Thực tế:** Vẫn có nút ghi (chuyển bước, tiến độ, công khai, hủy, chuyển quy trình…).

**Mong muốn:** Chỉ được xem; không còn nút ghi.

**Case:** `PQ-06.7` · Bằng chứng: `reports/phanquyen/RESULT.md` (18/09)

---

## L-29 · Cổng quản trị còn form đăng ký tự phục vụ

**Lỗi ở đâu:** `/admin/Account/Register`

**Các bước thực hiện:**
1. Mở URL `/admin/Account/Register` (chưa đăng nhập hoặc trình duyệt sạch)
2. Xem form đăng ký có mở được không
3. Kiểm tra các trường nhập và CAPTCHA (nếu có)

**Thực tế:** Form mở được (HTTP 200), đủ trường (gồm `Input.UserName`), không CAPTCHA.

**Mong muốn:** Cổng quản trị (chứa dữ liệu công dân) không cho tự đăng ký — trang bị chặn hoặc không tồn tại.

**Case:** `PQ-05.6` · Bằng chứng: `GET /admin/Account/Register → 200` · `reports/phanquyen/RESULT.md` (18/09)

---

## L-30 · ADMIN_SUPER thiếu quyền Hủy / Công khai / Chuyển quy trình trong ma trận

**Lỗi ở đâu:** Quản lý quyền → ma trận `ADMIN_SUPER` (PermissionManagementModal)

**Các bước thực hiện:**
1. Đăng nhập `admin` (`ADMIN_SUPER`)
2. Mở ma trận quyền của vai trò `ADMIN_SUPER`
3. Tìm các quyền: Hủy hồ sơ · Công khai hồ sơ · Chuyển quy trình

**Thực tế:** Thiếu cả 3 quyền trong ma trận (không tìm thấy).

**Mong muốn:** Theo R-06 (chốt 2026-08-11), `ADMIN_SUPER` phải có đủ cả 3 quyền này.

**Case:** `PQ-01.2` · Bằng chứng: đọc PermissionManagementModal · `reports/phanquyen/RESULT.md` (18/09)

---

## L-31 · ADMIN_HDND / ADMIN_UBND vẫn vào được màn Người dùng

**Lỗi ở đâu:** `/admin/Identity/Users` (và Vai trò)

**Các bước thực hiện:**
1. Đăng nhập `QA-AT-admin-hdnd` → mở `/admin/Identity/Users`
2. Đăng nhập `QA-AT-admin-ubnd` → mở `/admin/Identity/Users`
3. Đối chứng với tài khoản nghiệp vụ khác (phải bị chặn)

**Thực tế:** 2/20 tài khoản ngoài `ADMIN_SUPER` vẫn vào được: `QA-AT-admin-hdnd`, `QA-AT-admin-ubnd`.

**Mong muốn:** Theo R-07 — chỉ `ADMIN_SUPER` quản lý được Người dùng / Vai trò; mọi tài khoản khác bị chặn.

**Case:** `PQ-05.9` · Bằng chứng: `reports/phanquyen/RESULT.md` (18/09)

---

## L-13 · Nút Công khai hồ sơ hiện / ẩn sai

**Lỗi ở đâu:** Chi tiết hồ sơ → «Công khai»

**Các bước thực hiện:**
1. Mở hồ sơ bằng tài khoản không phải đơn vị đang giữ → xem nút Công khai
2. Mở cùng hồ sơ bằng đơn vị đang giữ → đối chứng
3. Đăng nhập admin, mở hồ sơ đang bước Ban → xem nút Công khai

**Thực tế:** Không giữ vẫn thấy nút; admin đôi khi không thấy nút khi hồ sơ đang Ban.

**Mong muốn:** Không giữ → không nút; đang giữ → có nút; admin luôn có nút.

---

## L-03 · Hai vai trò «chỉ xem» thấy số hồ sơ khác nhau

**Lỗi ở đâu:** Danh sách hồ sơ kiến nghị

**Các bước thực hiện:**
1. Đăng nhập `QA-AT-viewer-tinh` → Hồ sơ (Đang xử lý) → ghi số hồ sơ
2. Đăng nhập `QA-AT-viewer-dv` → làm tương tự
3. So hai số

**Thực tế:** Khoảng 718 so với khoảng 12.

**Mong muốn:** Hai vai trò chỉ xem thấy cùng phạm vi (hoặc BA chỉnh lại quy tắc).

---

## L-04 · Bộ lọc «Đơn vị xử lý» liệt kê quá nhiều đơn vị

**Lỗi ở đâu:** Hồ sơ kiến nghị → Bộ lọc → «Đơn vị xử lý»

**Các bước thực hiện:**
1. Đăng nhập MTTQ xã
2. Vào Hồ sơ kiến nghị
3. Mở bộ lọc → mở dropdown «Đơn vị xử lý»
4. Đếm số đơn vị

**Thực tế:** Khoảng 243 đơn vị.

**Mong muốn:** Chỉ hiện đơn vị trong phạm vi của tài khoản.

---

## L-15 · Thẻ KPI / biểu đồ Tổng quan lệch với bảng bên dưới

**Lỗi ở đâu:** Tổng quan `/admin/Home` — thẻ KPI + biểu đồ so với bảng hồ sơ

**Các bước thực hiện:**
1. Đăng nhập tài khoản nghiệp vụ (không dùng admin — admin dễ coinc trùng số)
2. Mở Tổng quan
3. So số trên thẻ / biểu đồ với số dòng bảng ngay dưới

**Thực tế:** Thẻ/biểu đồ đếm rộng hơn bảng (ví dụ thẻ Quá hạn = 35 trong khi bảng rỗng).

**Mong muốn:** Cùng một phạm vi đếm trên cả thẻ, biểu đồ và bảng (chờ BA chốt phạm vi đúng).

---

## L-16 · Thẻ «Hoàn thành tháng này» luôn bằng 0

**Lỗi ở đâu:** Tổng quan → thẻ «Hoàn thành tháng này»

**Các bước thực hiện:**
1. Đăng nhập tài khoản có hồ sơ đã xử lý xong trong tháng
2. Mở Tổng quan
3. Đọc thẻ «Hoàn thành tháng này»

**Thực tế:** Thẻ luôn = 0 dù đã có hồ sơ hoàn thành trong tháng.

**Mong muốn:** Đếm đúng số hồ sơ hoàn thành trong tháng.

---

## L-17 · Bộ lọc Trạng thái đầy mục rác

**Lỗi ở đâu:** Tổng quan / Hồ sơ kiến nghị → bộ lọc «Trạng thái» (và danh mục StatusConfigs)

**Các bước thực hiện:**
1. Mở Tổng quan hoặc Hồ sơ kiến nghị
2. Mở dropdown «Trạng thái»
3. Đếm / đọc các option

**Thực tế:** Hàng trăm option, nhiều mục rác (chuỗi quét), nhãn kiểu `1`.

**Mong muốn:** Chỉ các trạng thái nghiệp vụ thật (~8).

---

## L-25 · Báo cáo tự lập: trong hạn vẫn ghi «đạt tiến độ»

**Lỗi ở đâu:** Báo cáo → Tự lập báo cáo → Xem phụ lục chi tiết → cột Trạng thái xử lý

**Các bước thực hiện:**
1. Báo cáo → Tự lập báo cáo → Sinh từ hệ thống
2. Chọn mẫu Tổng hợp → tạo dự thảo
3. Xem phụ lục chi tiết → cột Trạng thái xử lý với hồ sơ còn hạn chưa xong

**Thực tế:** Còn hạn vẫn hiện «Chưa hoàn thành, đạt tiến độ».

**Mong muốn:** Còn hạn → chỉ «Chưa hoàn thành»; quá hạn → «Chưa hoàn thành, Chậm tiến độ».

---

## L-18 · Hoàn thành rồi vẫn nhãn «đang xử lý»

**Lỗi ở đâu:** Chi tiết hồ sơ — sau Trả kết quả / Hoàn thành

**Các bước thực hiện:**
1. Mở hồ sơ, thực hiện trả kết quả / hoàn thành
2. Xem nhãn trạng thái / giai đoạn trên chi tiết

**Thực tế:** Vẫn hiện «đang xử lý».

**Mong muốn:** Nhãn đúng trạng thái đã hoàn thành.

---

## L-19 · Chuyển đơn vị xong mất Hạn xử lý

**Lỗi ở đâu:** Chi tiết hồ sơ → ô Hạn xử lý (sau khi chuyển đơn vị)

**Các bước thực hiện:**
1. Chuyển hồ sơ sang đơn vị khác (vd MTTQ → HĐND)
2. Xem trường Hạn xử lý

**Thực tế:** Hạn = trống / «—».

**Mong muốn:** Vẫn có hạn xử lý hợp lệ sau khi chuyển.

---

## L-21 · Đổi đối tượng trên profile không lên form gửi

**Lỗi ở đâu:** Profile người dân → form gửi kiến nghị (ô Đối tượng)

**Các bước thực hiện:**
1. Đổi đối tượng trên profile
2. Mở form gửi kiến nghị
3. Xem ô Đối tượng có autofill không

**Thực tế:** Form gửi vẫn trống.

**Mong muốn:** Autofill theo đối tượng đã chọn trên profile.
