# BUG-LIST — MTTQ

UAT: https://ubmattran-caobang.ddns.net · Cập nhật: **28/09/2026**  
File chỉ chứa lỗi còn mở. Đã hết / không phải bug → xem `not-a-bug.md`.  
ADO: project **Portal** · Iteration **Sprint 34-2026 form 17-8 to 21-8**

---

## L-13 · Super admin thiếu «Công khai hồ sơ» khi hồ sơ đang ở Ban

**ADO:** [#8097](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8097)

**Recheck 2026-09-24 (seed mới):** **VERIFIED** — HS gốc `C92DEF9B` không tìm/không dùng được → mỗi lần verify **CreateManual** HS mới vào Ban (`QA-AUTOTEST-L13-*`).  
HS đo: `KN-20260924-210CED81` (Ban DC MTTQ tỉnh · OU Ban tỉnh) — `admin` + `QA-AT-admin-super` có toggle + bật/tắt PASS **3/3**. Cleanup DELETE 204 · stillOpen=0.  
Script: `testcases/_verify-L13-seed-ban.mjs` · báo cáo: `results/recheck-buglist/2026-09-24-verify-L13/LATEST-SEEDED.md`.  
**Chưa xoá mục** — chờ QA xác nhận đóng #8097 / regression còn lại (PQ-06.10 fixture cũ · L-30 tách riêng).

**Màn hình:** Chi tiết hồ sơ (quản trị) → công tắc **Công khai hồ sơ**

**Các bước thực hiện:**
1. Đăng nhập `admin` (mk `1q2w3E*`).
2. Tạo HS mới vào bước Ban (CreateManual cấp xã → Ban tỉnh) — **không** phụ thuộc mã HS cũ.
3. Tìm công tắc **Công khai hồ sơ** trên trang chi tiết; thử bật/tắt.

**Thực tế (lúc log):** Không có công tắc trên một số HS Ban (vd mất ĐV đang xử lý).

**Mong muốn:** Tài khoản super admin (`admin`) luôn có công tắc «Công khai hồ sơ» và **bật được**, kể cả khi hồ sơ đang ở bước Ban.

---

## L-15 · Tổng quan: số trên thẻ KPI khác số dòng bảng bên dưới

**ADO:** [#8098](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8098)

**Màn hình:** Tổng quan `/admin/Home`

**Các bước thực hiện:**
1. Đăng nhập `QA-AT-mttq-xa-a` (mk `QaAtTest@2026`) — dùng tài khoản nghiệp vụ, không dùng `admin`.
2. Vào **Tổng quan**.
3. Đọc số trên thẻ **Quá hạn**.
4. Đếm số dòng hồ sơ trên bảng ngay bên dưới (cùng màn, không đổi bộ lọc).

**Thực tế:** Thẻ Quá hạn hiện **30**, bảng bên dưới chỉ khoảng **1** dòng — hai chỗ không khớp.

**Mong muốn:** Cùng một cách đếm: số trên thẻ / biểu đồ phải khớp số dòng (hoặc tổng) trên bảng bên dưới.

---

## L-18 · Hồ sơ đã «Công khai kết quả» vẫn hiện nhãn «đang xử lý»

**ADO:** [#8046](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8046) *(Ready For Test → recheck 21/09)* · liên quan [#8099](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8099)

**Recheck 2026-09-21:** **VERIFIED** triệu chứng chính — HS `PUBLIC_DONE` / `daxong` hiện **«Đã xử lý, chờ công khai»**, không còn badge «Đang xử lý» (PASS 3/3 + regression V1). HS gốc `KN-20260915-BB38EFA5` đã mất trên UAT.  
Regression «tất cả»: V1 PASS · V3 Ban→MTTQ PASS · V2 tra cứu / L-19 **BLOCKED/FAIL dụng cụ** (không đủ để reopen #8046). Chi tiết: `results/recheck-buglist/2026-09-21-verify-8046/` · `…/2026-09-21-reg-8046/`.  
**Chưa xoá mục** — chờ QA đóng #8046 trên ADO sau khi xác nhận.

**Màn hình:** Chi tiết hồ sơ (quản trị)

**Các bước thực hiện:**
1. Đăng nhập `QA-AT-ubnd-xa-a` (mk `QaAtTest@2026`).
2. Mở hồ sơ `KN-20260917-5A8F678C` (hoặc HS `PUBLIC_DONE`).
3. Xem **Bước hiện tại** và nhãn trạng thái (đầu trang / badge).

**Thực tế (trước fix):** Bước hiện tại = «Công khai kết quả tại UBND xã» nhưng vẫn còn nhãn **đang xử lý**.

**Mong muốn:** Nhãn trạng thái khớp bước — đã công khai kết quả / hoàn thành thì không còn «đang xử lý».

---

## L-28 · Không phải đơn vị đang giữ vẫn còn nút ghi *(chưa log ADO — chờ QA tay xác nhận)*

**Màn hình:** Chi tiết hồ sơ (quản trị) — cột nút thao tác bên phải

**Lưu ý:** Không áp dụng cho `admin` / super admin (được phép ghi mọi hồ sơ).

**Các bước thực hiện:**
1. Đăng nhập `admin` (mk `1q2w3E*`) → mở `KN-20260917-5AA5B919`.
2. Ghi lại dòng **Đơn vị đang giữ** (mẫu: `UBND Xã Đình Phong`).
3. Đăng xuất. Đăng nhập tài khoản **khác** đơn vị đó, ví dụ `QA-AT-hdnd-xa-a` hoặc `QA-AT-mttq-xa-a` (mk `QaAtTest@2026`).
4. Mở lại đúng `KN-20260917-5AA5B919`.
5. Chỉ xem nút hành động thật: **Tiếp nhận**, **Chuyển xử lý chính**, **Giao phối hợp**, **Hủy tiếp nhận**, ô **Tiến độ**…  
   Bỏ qua chữ trong khối **lịch sử chuyển hồ sơ** (dòng thời gian cũng có chữ «Hủy» / «chuyển»).

**Thực tế (cần xác nhận tay):** Automation trước báo còn chức năng ghi; đo UI gần nhất thấy người không giữ **không** còn «Chuyển xử lý chính / Tiếp nhận / Giao phối hợp» — có thể lẫn chữ lịch sử. QA làm đúng bước 5 rồi chốt còn/hết.

**Mong muốn:** Tài khoản không phải đơn vị đang giữ → chỉ xem, không còn nút ghi nghiệp vụ.

---

## L-30 · Vai trò ADMIN_SUPER thiếu quyền Hủy / Công khai / Chuyển quy trình

**ADO:** [#8101](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8101)

**Màn hình:** Quản lý danh tính → Vai trò → quyền của `ADMIN_SUPER`  
(không cần mở hồ sơ cụ thể)

**Các bước thực hiện:**
1. Đăng nhập `admin` (mk `1q2w3E*`).
2. Vào **Quản lý danh tính → Vai trò** (`/admin/Identity/Roles`).
3. Mở vai trò **ADMIN_SUPER** → mục **Quyền**.  
   Hoặc mở thẳng:  
   `/AbpPermissionManagement/PermissionManagementModal?providerName=R&providerKey=ADMIN_SUPER`
4. Tìm trong danh sách: **Hủy hồ sơ**, **Công khai hồ sơ**, **Chuyển quy trình**.

**Thực tế:** Không thấy cả ba quyền trong ma trận.

**Mong muốn:** Vai trò `ADMIN_SUPER` có đủ cả ba quyền (theo quy tắc R-06 đã chốt).

---

## L-31 · Trang chủ công khai: filter Trạng thái lặp giá trị *(chưa log ADO)*

**Nguồn:** UI sweep 2026-09-21 · `results/ui-sweep/2026-09-21-bugs/`

**Màn hình:** Trang chủ công khai `/` → bộ lọc hồ sơ → dropdown **Trạng thái**

**Các bước thực hiện:**
1. Mở `https://ubmattran-caobang.ddns.net/` (có thể đã đăng nhập hoặc chưa).
2. Kéo xuống bộ lọc hồ sơ → mở dropdown **Trạng thái**.
3. Đọc danh sách option.

**Thực tế:** Cùng một nhãn xuất hiện nhiều lần — «Phân loại / chuyển xử lý» ×2 · «Đang xử lý» ×3.

**Mong muốn:** Mỗi trạng thái chỉ xuất hiện **một lần** trong filter (không trùng option).

**Evidence:** `results/ui-sweep/2026-09-21-bugs/evidence/L31-trang-chu-filter-trang-thai.png`

---

## L-33 · Cập nhật APK: filter Phiên bản lặp «1.0.2 (build 1)» *(chưa log ADO)*

**Nguồn:** UI sweep 2026-09-21 · `results/ui-sweep/2026-09-21-bugs/`

**Màn hình:** Quản trị → **Cập nhật APK** (`/admin/download-app/publish`)

**Các bước thực hiện:**
1. Đăng nhập `admin`.
2. Mở **Cập nhật APK**.
3. Mở dropdown **Phiên bản**.

**Thực tế:** Option «1.0.2 (build 1)» xuất hiện **hai lần** (ngoài bản «Đang active»).

**Mong muốn:** Mỗi phiên bản/build chỉ một dòng trong danh sách chọn.

**Evidence:** `results/ui-sweep/2026-09-21-bugs/evidence/L33-cap-nhat-apk-alt.png` · `L33-cap-nhat-apk-full.png`

---

## L-34 · Form gửi kiến nghị không ghi sẵn giới hạn 200MB

**ADO:** [#8153](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8153) · Priority 4 · Issue

**Nguồn:** HD_07 / APP_05 · UAT 28/09/2026

**Thực tế:** Web chọn PDF 201MB thì báo «vượt quá 200 MB», nhưng form không ghi giới hạn trước đó. App chỉ thấy «Chọn tệp minh chứng (0/5)», không thấy chữ 200MB. Chưa chọn được file 201MB trên app.

**Mong muốn:** Form ghi sẵn tối đa 5 tệp, mỗi tệp không quá 200MB, như trang Hướng dẫn sử dụng.

**Evidence:** `results/huong-dan-su-dung/2026-09-28-file200-1790568539302/web-after-201mb.png` · `results/huong-dan-su-dung/2026-09-28-file200-mumu/11-step2.png`
