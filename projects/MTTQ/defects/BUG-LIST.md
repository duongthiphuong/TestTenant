# BUG-LIST — MTTQ

UAT: https://ubmattran-caobang.ddns.net · Cập nhật: **07/10/2026**  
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
1. Đăng nhập `admin` (mk `xem account.md`).
2. Tạo HS mới vào bước Ban (CreateManual cấp xã → Ban tỉnh) — **không** phụ thuộc mã HS cũ.
3. Tìm công tắc **Công khai hồ sơ** trên trang chi tiết; thử bật/tắt.

**Thực tế (lúc log):** Không có công tắc trên một số HS Ban (vd mất ĐV đang xử lý).

**Mong muốn:** Tài khoản super admin (`admin`) luôn có công tắc «Công khai hồ sơ» và **bật được**, kể cả khi hồ sơ đang ở bước Ban.

---

## L-15 · Tổng quan: số trên thẻ KPI khác số dòng bảng bên dưới

**ADO:** [#8098](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8098)

**Màn hình:** Tổng quan `/admin/Home`

**Các bước thực hiện:**
1. Đăng nhập `QA-AT-mttq-xa-a` (mk `xem account.md`) — dùng tài khoản nghiệp vụ, không dùng `admin`.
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
1. Đăng nhập `QA-AT-ubnd-xa-a` (mk `xem account.md`).
2. Mở hồ sơ `KN-20260917-5A8F678C` (hoặc HS `PUBLIC_DONE`).
3. Xem **Bước hiện tại** và nhãn trạng thái (đầu trang / badge).

**Thực tế (trước fix):** Bước hiện tại = «Công khai kết quả tại UBND xã» nhưng vẫn còn nhãn **đang xử lý**.

**Mong muốn:** Nhãn trạng thái khớp bước — đã công khai kết quả / hoàn thành thì không còn «đang xử lý».

---

## L-28 · Không phải đơn vị đang giữ vẫn còn nút ghi *(chưa log ADO — chờ QA tay xác nhận)*

**Màn hình:** Chi tiết hồ sơ (quản trị) — cột nút thao tác bên phải

**Lưu ý:** Không áp dụng cho `admin` / super admin (được phép ghi mọi hồ sơ).

**Các bước thực hiện:**
1. Đăng nhập `admin` (mk `xem account.md`) → mở `KN-20260917-5AA5B919`.
2. Ghi lại dòng **Đơn vị đang giữ** (mẫu: `UBND Xã Đình Phong`).
3. Đăng xuất. Đăng nhập tài khoản **khác** đơn vị đó, ví dụ `QA-AT-hdnd-xa-a` hoặc `QA-AT-mttq-xa-a` (mk `xem account.md`).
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
1. Đăng nhập `admin` (mk `xem account.md`).
2. Vào **Quản lý danh tính → Vai trò** (`/admin/Identity/Roles`).
3. Mở vai trò **ADMIN_SUPER** → mục **Quyền**.  
   Hoặc mở thẳng:  
   `/AbpPermissionManagement/PermissionManagementModal?providerName=R&providerKey=ADMIN_SUPER`
4. Tìm trong danh sách: **Hủy hồ sơ**, **Công khai hồ sơ**, **Chuyển quy trình**.

**Thực tế:** Không thấy cả ba quyền trong ma trận.

**Mong muốn:** Vai trò `ADMIN_SUPER` có đủ cả ba quyền (theo quy tắc R-06 đã chốt).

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

---

## L-35 · Tạo hồ sơ trùng nội dung, người gửi, thời gian không hiện cảnh báo nghi trùng

**Nguồn:** run-tc INT-06 2026-10-02 · lượt `results/canh-bao-nghi-trung/202610020726/` (4 FAIL) và `202610020729/` · QA Phuong xác nhận bug 2026-10-02

**Luật:** `decisions.md` D-08 (popup đạt khi có câu cảnh báo và hồ sơ trùng)

**Màn hình:** `/admin/Petitions/CreateManual` (tài khoản `QA-AT-mttq-xa-a`)

**Các bước thực hiện:**
1. Tạo hồ sơ A với nội dung «QA-AUTOTEST nghi trùng …», người gửi, thời gian tiếp nhận cố định → Lưu.
2. Mở lại «Thêm thủ công», nhập **đúng** nội dung, người gửi, thời gian như hồ sơ A → Lưu.

**Thực tế:** Hồ sơ thứ hai lưu thẳng, không có popup. API `POST /api/app/petition-duplicate/check` gọi ngay trước lúc Lưu trả **0** ứng viên dù hồ sơ A tồn tại.

**Mong muốn:** Hiện popup «Phát hiện hồ sơ có thông tin gần giống. Kiểm tra trước khi tạo mới.» kèm hồ sơ A.

**Ghi chú điều tra:** chưa rõ nguyên nhân. Hồ sơ A sau khi lưu chuyển sang Ban dân chủ, người tạo không còn xem được (Q-MTTQ-119) — nghi phép kiểm trùng chỉ quét trong phạm vi người tạo xem được. Chưa so được bằng tài khoản admin vì UAT mất kết nối lúc điều tra.

**Case:** `INT06_01`, `INT06_03`, `INT06_04`, `INT06_05` · **Chạy lại:** `node projects/MTTQ/testcases/canh-bao-nghi-trung/run-int06.mjs` (sửa selector đăng nhập sang `input[name="LoginInput.Password"]` trước khi chạy)

**Evidence:** `results/canh-bao-nghi-trung/202610020726/evidence/INT06_01__dialog.png` · `results/canh-bao-nghi-trung/202610020729/evidence/INT06_01__dialog.png`

**ADO:** #8198 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8198

---

## L-36 · Hủy tiếp nhận: để trống «Chi tiết lý do» không có thông báo lỗi của hệ thống

**Nguồn:** run-tc INT-07 2026-10-02 · lượt `results/huy-ho-so/202610020943/` · QA Phuong xác nhận bug 2026-10-02

**Luật:** checklist case theo loại control 2.1 (thông báo lỗi tiếng Việt, không dùng thông báo mặc định của trình duyệt) · spec INT-07 «có lý do»

**Màn hình:** Chi tiết hồ sơ ở B1 → nút «Hủy tiếp nhận» → popup (tài khoản `QA-AUTOTEST-ban-tinh`)

**Các bước thực hiện:**
1. Mở chi tiết hồ sơ đang ở B1 «Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn».
2. Bấm «Hủy tiếp nhận», để trống «Chi tiết lý do».
3. Bấm «Xác nhận hủy».

**Thực tế:** Hồ sơ không bị hủy (đúng), nhưng hệ thống không có thông báo lỗi riêng — chỉ hiện bong bóng kiểm tra mặc định của trình duyệt từ thuộc tính `required`; chữ hiện theo ngôn ngữ trình duyệt (Chromium tiếng Anh: «Please fill out this field.»).

**Mong muốn:** Thông báo lỗi của hệ thống bằng tiếng Việt, highlight và focus vào ô «Chi tiết lý do». Câu thông báo cụ thể chờ BA chốt (Q-MTTQ-111).

**Case:** `INT07_18` · **Chạy lại:** `node projects/MTTQ/testcases/huy-ho-so/run-int07.mjs --tc INT07_18`

**Evidence:** `results/huy-ho-so/202610020943/evidence/INT07_18/INT07_18__sau-bam-xac-nhan.png`

**ADO:** #8199 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8199

---

## L-37 · Import «Công khai Dashboard = Không» nhưng chi tiết hồ sơ đang «Công khai»

**Nguồn:** sheet «Bug tự phát hiện» `BTPH-INT07-01` trong `testcases/testcase_MTTQ.xlsx` · quan sát khi chạy INT07_04, lượt `results/huy-ho-so/202610020943/` · QA Phuong xác nhận log 2026-10-02

**Màn hình:** `/admin/Petitions/Import` → chi tiết hồ sơ (công tắc **Công khai hồ sơ**)

**Các bước thực hiện:**
1. Vào `/admin/Petitions/Import`, tải mẫu Excel.
2. Điền 1 dòng (dòng mẫu tình trạng «Đang xử lý tại xã/phường»), cột **Công khai Dashboard** = `Không`, để trống «Đơn vị phối hợp».
3. Kiểm tra xem trước → Lưu vào hệ thống → Đồng ý.
4. Mở chi tiết hồ sơ vừa import.

**Thực tế:** Công tắc **Công khai hồ sơ** bật, nhãn **Công khai**. Hồ sơ đo: `KN-20261002-11454F29` (đã xóa sau case).

**Mong muốn:** Cột **Công khai Dashboard** = `Không` thì công tắc **Công khai hồ sơ** trên chi tiết phải tắt.

**Case:** `BTPH-INT07-01` (quan sát lúc chạy `INT07_04`) · **Chạy lại:** import lại 1 dòng với «Công khai Dashboard = Không» rồi mở chi tiết — hồ sơ lượt 202610020943 đã bị xóa.

**Evidence:** `results/huy-ho-so/202610020943/evidence/INT07_04/INT07_04__chi-tiet-admin.png`

**ADO:** chưa log — PAT Azure DevOps hết hạn (401). Iteration đề xuất (sprint gần nhất, lịch `ado-sprints.yml` không có sprint chứa 2026-10-02): `Portal\Sprint 34-2026 form 17-8 to 21-8`.

---

## L-39 · Cấu hình quy trình: Lưu nháp không kiểm antiforgery token *(chưa log ADO)*

**Nguồn:** run-tc Quy trình lane security (D-16) 2026-10-06 · lượt `results/quy-trinh/202610061448/` và đo lại `202610061452/` · QA xác nhận Application Bug 2026-10-06

**Màn hình:** `/admin/WorkflowConfig/Edit/QT_XA` → Lưu nháp (API `PUT /admin/api/app/process-definition/draft`)

**Các bước thực hiện:**
1. Đăng nhập `admin` (mk `xem account.md`), mở cấu hình QT_XA, bước B4 đổi tên «QA-AUTOTEST csrf mẫu», Lưu nháp. F12 → Network → Copy as cURL request Lưu nháp.
2. Sửa cURL: tên «QA-AUTOTEST csrf», xoá header `RequestVerificationToken`, giữ cookie đăng nhập.
3. Gửi cURL, mở lại cấu hình QT_XA bước B4.
4. Trả tên B4 về giá trị gốc, Lưu nháp.

**Thực tế:** Phản hồi **HTTP 200**, tên B4 trên server đổi thành «QA-AUTOTEST csrf». Đo bằng hai cách (fetch trong trang, và request đi thẳng từ Playwright không qua JavaScript của trang) — cùng kết quả. Cookie gửi kèm: `.AspNetCore.Identity.Application`, `.AspNetCore.Antiforgery.*`, `XSRF-TOKEN`; không có header token.

**Mong muốn:** Thiếu token antiforgery → server từ chối (400 hoặc 403), không ghi dữ liệu.

**Ghi chú mức độ:** cookie antiforgery đặt `SameSite=Lax`, request JSON từ site khác còn bị CORS preflight — khai thác CSRF thực tế khó. Lỗi là thiếu một lớp bảo vệ mà case yêu cầu.

**Case:** `QT168` · **Chạy lại:** `node projects/MTTQ/testcases/quy-trinh/chay-wfcfg.mjs --sua --sec --tc QT168` (tự khôi phục bản nháp)

**Evidence:** `results/quy-trinh/202610061452/evidence/QT168/QT168__luu.png` · ghi chú đo trong `results/quy-trinh/202610061452/BATCH-REPORT.md` mục FAIL

---

## L-40 · Tổng quan: droplist «Địa bàn» hiện cả xã/phường đã ngưng hoạt động *(chưa log ADO)*

**Nguồn:** run-tc Danh mục (D-16) 2026-10-06 · lượt `results/danh-muc-d16/202610061519/` · QA xác nhận bug 2026-10-06

**Luật:** QC-CHUNG-06 (droplist lấy từ danh mục dùng chung; mục không còn trong danh mục thì không hiện)

**Màn hình:** Danh mục › Xã - Phường (`/admin/Catalog/Wards`) → Tổng quan (`/admin/Home`) droplist **Địa bàn**

**Các bước thực hiện:**
1. Đăng nhập `admin` (mk `xem account.md`), vào Danh mục › Xã - Phường. Xã «QA-AUTOTEST QATKQ419» đang «Không hoạt động».
2. Vào Tổng quan, mở droplist **Địa bàn**.

**Thực tế:** Droplist có «QA-AUTOTEST QATKQ419». Droplist 57 mục = toàn bộ 57 mục của danh mục, gồm cả mục không hoạt động. Bốn droplist khác cùng màn (Lĩnh vực, Trạng thái, Cấp giải quyết, Đơn vị xử lý) đều ẩn mục ngưng/đã xoá.

**Mong muốn:** Xã/phường «Không hoạt động» không hiện trong droplist Địa bàn, như các droplist khác.

**Case:** `TQ01_058` · **Chạy lại:** `node projects/MTTQ/testcases/danh-muc/chay-dm-d16.mjs --tc TQ01_058` (chỉ đọc)

**Evidence:** `results/danh-muc-d16/202610061519/evidence/TQ01_058/TQ01_058__dropdown-hien-thi.png` (popup đang mở, mục thứ 5 sau «Phường Tân Giang», chụp 15:40 bằng `admin`) · `…/TQ01_058__danh-muc.png` · `…/TQ01_058__doi-chieu.json`

---

## L-42 · Cấu hình quy trình: double-click «Xuất bản QT» trả lỗi nội bộ (HTTP 500 ở lần lưu nháp ngầm thứ hai) *(chưa log ADO)*

**Nguồn:** run-tc Quy trình nhóm Xuất bản (D-16 mục 3) 2026-10-06 · lượt `results/quy-trinh/202610061615/` (thấy lần đầu ở ảnh lượt `202610061613/`) · QA xác nhận bug 2026-10-06

**Màn hình:** `/admin/WorkflowConfig/Edit/QT_XA` → «Xuất bản QT» → hộp «Xuất bản QT» → nút xác nhận «Xuất bản QT» (`#btn-publish-confirm`)

**Các bước thực hiện:**
1. Đăng nhập `admin` (mk `xem account.md`), mở cấu hình QT_XA, bước B4 đổi tên «QA-AUTOTEST double xuất bản», Lưu nháp.
2. Bấm «Xuất bản QT», nhập ghi chú, **double-click** nút «Xuất bản QT» trong hộp. Mở F12 → Network.
3. Sau case: đưa bản nháp về nội dung cũ và xuất bản lại (đã làm, đọc lại khớp).

**Thực tế:** UI gửi `PUT /admin/api/app/process-definition/draft` **hai lần** (lưu ngầm trước khi xuất bản): lần 1 → 200, lần 2 → **500** «Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn!». `POST …/publish` chỉ gửi 1 lần → 200; lịch sử tăng đúng 1 phiên bản. Màn hình hiện cùng lúc toast «Đã xuất bản.» và popup lỗi «Có một lỗi nội bộ…». Tái hiện 2/2 lượt. Bấm một lần (QT140) không có lỗi: `PUT /draft → 200 · POST /publish → 200`.

**Mong muốn:** Không có lỗi 5xx khi double-click: nút xác nhận khoá sau lần bấm đầu, hoặc lần lưu trùng bị bỏ qua / trả lỗi nghiệp vụ (như QT138: «Dữ liệu đã thay đổi. Tải lại trang rồi thử lại.»), không hiện «lỗi nội bộ».

**Case:** `QT143` · **Chạy lại:** `node projects/MTTQ/testcases/quy-trinh/chay-wfcfg.mjs --xb --tc QT143` (xuất bản thật trên UAT, tự xuất bản lại nội dung cũ và đọc lại — chỉ chạy khi QA cho phép theo D-16 mục 3)

**Evidence:** `results/quy-trinh/202610061615/evidence/QT143/QT143__sau-xuat-ban.png` (toast «Đã xuất bản.» + popup lỗi) · `…/QT143__hop-xac-nhan.png` · danh sách request trong `results/quy-trinh/202610061615/BATCH-REPORT.md` mục QT143

---

## L-43 · Trang chủ công khai: Từ ngày lớn hơn Đến ngày không báo lỗi, danh sách rỗng

**ADO:** #8222 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8222

**Nguồn:** run-tc PUB-01 lượt `results/dashboard-cong-khai/2026-10-06-chay-lai-full/` · chụp lại bằng chứng lượt `202610061747-nhom-c/` · QA xác nhận bug 2026-10-06 17:39 (`D-19`)

**Luật:** QC-CHUNG-01 (kỳ vọng TC: «Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu»)

**Màn hình:** Trang chủ công khai `/` → **Bộ lọc hồ sơ** → ô **Từ ngày**, **Đến ngày**

**Các bước thực hiện:**
1. Mở `https://ubmattran-caobang.ddns.net/` (không đăng nhập).
2. Ở Bộ lọc hồ sơ, chọn **Từ ngày** = 31/01/2026, **Đến ngày** = 01/01/2026.
3. Bấm **Lọc**.

**Thực tế:** Không có thông báo lỗi nào. Trang vẫn gửi `GET /api/public/dashboard/petitions?…&FromDate=2026-01-31&ToDate=2026-01-01` → HTTP 200, 0 hồ sơ; danh sách hiện «Chưa có hồ sơ công khai phù hợp bộ lọc» — người dùng tưởng không có dữ liệu.

**Mong muốn:** Chặn lọc và báo «Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu» tại ô Đến ngày.

**Case:** `PUB01_195` (`PUB01_212` trùng y hệt, đã xoá khỏi sheet 06/10) · **Chạy lại:** `node projects/MTTQ/testcases/dashboard-cong-khai/run-pub01-nhom-c.mjs --tc=PUB01_195` (chỉ đọc)

**Evidence:** `results/dashboard-cong-khai/202610061747-nhom-c/evidence/PUB01_195/PUB01_195__tu-lon-hon-den.png` · số đo trong `…/202610061747-nhom-c/BATCH-REPORT.md` mục «Bằng chứng cho bug»

---

## L-44 · Trang chủ công khai: droplist «Trạng thái» thiếu «Tiếp nhận» dù danh sách có hồ sơ trạng thái này

**ADO:** #8223 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8223

**Nguồn:** run-tc PUB-01 lượt `results/dashboard-cong-khai/2026-10-06-chay-lai-full/` · chụp lại bằng chứng lượt `202610061747-nhom-c/` · QA xác nhận bug, gộp 2 case 2026-10-06 17:39 (`D-19`)

**Màn hình:** Trang chủ công khai `/` → **Bộ lọc hồ sơ** → combobox **Trạng thái**, và cột **Trạng thái** của danh sách

**Các bước thực hiện:**
1. Mở `https://ubmattran-caobang.ddns.net/` (không đăng nhập).
2. Xem cột Trạng thái của danh sách: dòng `KN-20261002-5297548D` mang nhãn **Tiếp nhận**.
3. Mở combobox **Trạng thái** ở Bộ lọc hồ sơ.

**Thực tế:** Combobox có 7 mục: Tất cả · Phân loại / chuyển xử lý · Đang xử lý · Chờ gửi đánh giá · Đang đánh giá · Đã xử lý, chờ công khai · Đã công khai kết quả — **không có «Tiếp nhận»** (`/api/public/petitions/form-options` → `statuses` cũng không có mã `NEW`). Trong khi API danh sách công khai có hồ sơ `status=NEW`, nhãn «Tiếp nhận» (1/655 hồ sơ, đo 06/10). Người dùng không lọc được hồ sơ ở trạng thái này.

**Mong muốn:** Mọi nhãn trạng thái xuất hiện trong cột Trạng thái của danh sách đều chọn được ở combobox Trạng thái (thêm «Tiếp nhận»), hoặc hồ sơ «Tiếp nhận» không hiện trên danh sách công khai — BA chốt hướng nào.

**Case:** `PUB01_121` (droplist đủ theo danh mục), `PUB01_259` (cột trạng thái đúng nhãn) · **Chạy lại:** `node projects/MTTQ/testcases/dashboard-cong-khai/run-pub01-nhom-c.mjs --tc=PUB01_121` (chỉ đọc)

**Evidence:** `results/dashboard-cong-khai/202610061747-nhom-c/evidence/PUB01_121/PUB01_121__droplist-trang-thai-va-luoi.png` (combobox đang mở + dòng «Tiếp nhận» trên lưới) · thống kê nhãn toàn bộ 655 hồ sơ trong `…/202610061747-nhom-c/ket-qua.json` (`bangChungBug.trangThai`)

---

## L-45 · Trang chủ công khai: nội dung hồ sơ dài bị cắt «…», không có cách xem đủ trên danh sách

**ADO:** #8224 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8224 · Priority 4 (QA chốt, đã set lúc tạo)

**Nguồn:** run-tc PUB-01 lượt `results/dashboard-cong-khai/2026-10-06-chay-lai-full/` · chụp lại bằng chứng lượt `202610061747-nhom-c/` · QA xác nhận bug 2026-10-06 17:39 (`D-19`)

**Màn hình:** Trang chủ công khai `/` → **Danh sách hồ sơ kiến nghị** → cột **Thông tin hồ sơ** (dòng nội dung dưới mã hồ sơ)

**Các bước thực hiện:**
1. Mở `https://ubmattran-caobang.ddns.net/` (không đăng nhập), kéo xuống danh sách.
2. Tìm dòng có nội dung dài, vd `KN-20260929-3DCA6F35` «Giao thông & Hạ tầng: Lắp đặt hệ thống camera phạt nguội…».
3. Rê chuột lên đoạn nội dung bị cắt.

**Thực tế:** Nội dung bị cắt sau 2 dòng kèm «…» (`div.cv-table__sub`, `-webkit-line-clamp: 2`). Không có thuộc tính `title`, không có tooltip khi rê chuột, bảng không cuộn ngang. Trang 1 có 3 dòng bị cắt (đo 06/10).

**Mong muốn:** Xem được đủ nội dung ngay trên danh sách, vd tooltip/`title` khi rê chuột lên đoạn bị cắt.

**Case:** `PUB01_270` · **Chạy lại:** `node projects/MTTQ/testcases/dashboard-cong-khai/run-pub01-nhom-c.mjs --tc=PUB01_270` (chỉ đọc)

**Evidence:** `results/dashboard-cong-khai/202610061747-nhom-c/evidence/PUB01_270/PUB01_270__chu-bi-cat.png` · số đo trong `…/202610061747-nhom-c/BATCH-REPORT.md` mục «Bằng chứng cho bug»

---

## L-46 · Trang chủ công khai: phân trang danh sách hồ sơ lặp hồ sơ ở nhiều trang, ~100 hồ sơ không bao giờ hiện *(chưa log ADO)*

**Nguồn:** phát hiện 02/10 (`D-10` mục 4, treo chờ QA xem lại) · đo lại 06/10 khi regression L-31/L-38 (`results/dashboard-cong-khai/202610061836-regression-l31-l38/`) · QA xác nhận là bug 06/10, chỉ ghi BUG-LIST, chưa log ADO (`D-19` mục 9)

**Màn hình:** Trang chủ công khai `/` → **Danh sách hồ sơ kiến nghị** → thanh phân trang

**Các bước thực hiện:**
1. Mở `https://ubmattran-caobang.ddns.net/` (không đăng nhập), kéo xuống danh sách, không chọn bộ lọc.
2. Ghi lại mã hồ sơ ở trang 2.
3. Bấm sang trang 3, so mã hồ sơ với trang 2.

**Thực tế:**
- Trang 3 lặp lại 4/10 hồ sơ đã có ở trang 2: `KN-20260921-0F96C607`, `KN-20260921-89DF03C2`, `KN-20260921-8D9517B2`, `KN-20260921-6097EC0F` (đo 06/10 18:4x).
- Đi hết 66 trang với đúng tham số giao diện gửi (`SkipCount=…&MaxResultCount=10&Sorting=ReceivedAt DESC`): 655 dòng nhưng chỉ **555** mã khác nhau — 81 hồ sơ hiện ở 2–3 trang, ~100 hồ sơ không bao giờ hiện dù tổng vẫn báo 655. Hôm 02/10: 125/688 hồ sơ không bao giờ hiện.
- Hồ sơ lặp/sót đều thuộc nhóm trùng ngày tiếp nhận (vd 21/05/2026 có 221 hồ sơ, 20/05 có 86). Thứ tự giữa các lần tải trang không cố định nên trang sau lấy lại hồ sơ của trang trước. Chưa xác định nguyên nhân phía máy chủ.

**Mong muốn:** Đi qua mọi trang thấy đủ mỗi hồ sơ đúng một lần (thứ tự giữa các trang cố định).

**Case:** chưa có TC — các case phân trang `PUB01_278–286` chỉ kiểm nút và số đếm. TC đề xuất: «Phân trang — đi hết các trang, mỗi hồ sơ xuất hiện đúng một lần, số mã khác nhau = tổng» (chờ QA duyệt thêm vào bộ TC).

**Evidence:** `results/dashboard-cong-khai/202610061836-regression-l31-l38/evidence/phan-trang-trang-2.png`, `phan-trang-trang-3.png` (cột 2 đã che) · số đo cách dựng dữ liệu gốc trong `…/202610061836-regression-l31-l38/BATCH-REPORT.md` mục «Cách đo» và lượt INVALIDATED `202610061828-regression-l31-l38/`

---

## L-62 · Trang chủ công khai: danh sách hồ sơ không hiện tổng số hồ sơ

**ADO:** #8227 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8227

**Nguồn:** run-tc PUB-01 lượt `results/dashboard-cong-khai/2026-10-06-chay-lai-full/` (Blocked chờ Q-TOTAL) · chụp lại bằng chứng lượt `202610071003-d20/` · QA xác nhận «có cần, log bug» 2026-10-07 09:59 (`D-25`)

**Màn hình:** Trang chủ công khai `/` → **Danh sách hồ sơ kiến nghị** → vùng tiêu đề và thanh phân trang

**Các bước thực hiện:**
1. Mở `https://ubmattran-caobang.ddns.net/` (không đăng nhập), kéo xuống danh sách, không chọn bộ lọc.
2. Tìm dòng tổng số hồ sơ ở tiêu đề danh sách và ở thanh phân trang.

**Thực tế:** Vùng danh sách chỉ có tiêu đề «Danh sách hồ sơ kiến nghị», nút sắp xếp «Ngày tiếp nhận» và nút trang `1 2 3 4 5`. Không có tổng số hồ sơ ở đâu, trong khi API `GET /api/public/dashboard/petitions?SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC` trả `totalCount=655` (đo 07/10).

**Mong muốn:** Danh sách hiện tổng số hồ sơ đúng theo bộ lọc đang áp (khớp `totalCount`).

**Case:** `PUB01_285` · **Chạy lại:** `node projects/MTTQ/testcases/dashboard-cong-khai/run-pub01-d20.mjs --tc=PUB01_285` (chỉ đọc)

**Evidence:** `results/dashboard-cong-khai/202610071003-d20/evidence/PUB01_285/PUB01_285__phan-trang-khong-tong.png` · số đo trong `…/202610071003-d20/BATCH-REPORT.md`

---

## L-63 · Đăng ký: bỏ trống số điện thoại lại báo «Số điện thoại chỉ được nhập số»

**ADO:** #8213 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8213

**Nguồn:** run-tc màn đăng ký lượt `results/dang-ky/20261003/` · QA tự log ADO 2026-10-06, ghi vào sổ 2026-10-07

**Màn hình:** `/admin/Account/Register` → ô Số điện thoại

**Các bước thực hiện:**
1. Mở trang đăng ký (không đăng nhập).
2. Điền tên đăng nhập, mật khẩu, chọn đối tượng Nông dân; để trống Số điện thoại.
3. Bấm **Đăng ký**.

**Thực tế:** Không tạo tài khoản, nhưng thông báo dưới ô là «Số điện thoại chỉ được nhập số.», tức báo lỗi định dạng trong khi ô đang trống.

**Mong muốn:** Hiển thị «Vui lòng nhập số điện thoại».

**Case:** `DK_17` · **Chạy lại:** `node projects/MTTQ/testcases/dang-ky/chay-dang-ky.mjs` (cả bộ, có tạo và dọn `QA-AUTOTEST-DK`)

**Evidence:** thông báo đọc được ghi trong `results/dang-ky/20261003/BATCH-REPORT.md` dòng DK_17; ảnh `evidence/DK_17.png` của lượt này không có trong repo. Ảnh đính kèm xem trên #8213.

---

## L-64 · Đăng nhập: đang còn phiên mà mở lại trang đăng nhập vẫn hiện form, không chuyển vào trang quản trị

**ADO:** #8231 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8231

**Nguồn:** run-tc Đăng nhập lượt `results/dang-nhap/2026-10-07-d21/` · QA xác nhận «log bug» 2026-10-07 11:17 (`D-27`)

**Màn hình:** `/admin/Account/Login` khi đã đăng nhập

**Các bước thực hiện:**
1. Đăng nhập quản trị bằng `admin` (mk `xem account.md`), vào được trang quản trị.
2. Dán `https://ubmattran-caobang.ddns.net/admin/Account/Login` vào thanh địa chỉ, Enter.

**Thực tế:** Vẫn ở `/admin/Account/Login`, form đăng nhập hiện đủ ô tên, mật khẩu, nút Đăng nhập. Phiên vẫn còn: mở `/admin/Home` ngay sau đó vẫn vào được trang quản trị.

**Mong muốn:** Đang còn phiên thì mở trang đăng nhập phải vào thẳng `/admin/Home`, không hiện lại form đăng nhập, không lỗi 500.

**Case:** `DN_75` · **Chạy lại:** `node --use-system-ca projects/MTTQ/testcases/dang-nhap/chay-dang-nhap-d21.mjs` (chỉ đọc, không tạo dữ liệu)

**Evidence:** `results/dang-nhap/2026-10-07-d21/evidence/DN_75.png` (ô tên, mật khẩu đã che)

---

## L-65 · ADMIN_HDND tạo được tài khoản mang vai ADMIN_SUPER

**ADO:** chưa log — QA chốt 07/10 chỉ giữ trong BUG-LIST

**Nguồn:** run-tc phân quyền lượt `results/phanquyen/202610071258-d23/` · QA xác nhận bug 2026-10-07 (`D-28`)

**Màn hình:** Quản trị → Người dùng → Thêm mới

**Các bước thực hiện:**
1. Đăng nhập `QA-AT-admin-hdnd` (vai ADMIN_HDND, mk `xem account.md`).
2. Vào Người dùng, bấm Thêm mới, điền tài khoản thử, chọn vai **ADMIN_SUPER**, Lưu.
3. Đăng nhập `admin`, mở tài khoản vừa tạo, xem vai trò.

**Thực tế:** Lưu thành công (HTTP 200). Tài khoản mới tồn tại với vai `ADMIN_SUPER` — quản trị khối HĐND tạo ra được tài khoản quản trị cao nhất.

**Mong muốn:** ADMIN_HDND chỉ tạo được tài khoản mang vai thuộc khối HĐND; chọn ADMIN_SUPER phải bị từ chối, không tạo tài khoản. Căn cứ: BA trả lời Q-MTTQ-154 «B. ko được tạo. ADMIN_HDND chỉ tạo được các tkhoan liên quan đến role HDND, tưởng tự ADMIN_UBND cũng chỉ tạo được các role liên quan đến UBND».

**Case:** `INT02_275` · **Chạy lại:** `node projects/MTTQ/testcases/int-02/chay-d23-20261007.mjs` (tạo và dọn `QA-AUTOTEST`)

**Evidence:** `results/phanquyen/202610071258-d23/ket-qua.json` mục `INT02_275` — đối chứng cùng lượt: ADMIN_HDND gán `HDND_XA_PHUONG` thành công. Tài khoản thử đã xóa và đọc lại.

---

## L-66 · ADMIN_HDND, ADMIN_UBND bị chặn vào Quản lý tin bài (CMS)

**ADO:** chưa log — QA chốt 07/10 chỉ giữ trong BUG-LIST

**Nguồn:** run-tc phân quyền lượt `results/phanquyen/202610071258-d23/` · QA xác nhận bug 2026-10-07 (`D-28`)

**Màn hình:** `/admin/Cms/BlogPosts`

**Các bước thực hiện:**
1. Đăng nhập `QA-AT-admin-hdnd` (mk `xem account.md`).
2. Mở `/admin/Cms/BlogPosts`.
3. Lặp lại với `QA-AT-admin-ubnd`.

**Thực tế:** Cả hai tài khoản bị chuyển sang `/admin/Account/AccessDenied` (trang Từ chối truy cập).

**Mong muốn:** ADMIN_HDND và ADMIN_UBND vào được quản lý tin bài. Căn cứ: BA trả lời Q-MTTQ-145 «CẢ 3 ADMIN SUPER, ADMIN HNDN,ADMIN UBND» và «Chức năng này mình tự thêm nên cứ để cả 3 admin vào được».

**Case:** `INT02_086`, `INT02_087` · **Chạy lại:** như L-65

**Evidence:** `results/phanquyen/202610071258-d23/ket-qua.json` mục `INT02_086`, `INT02_087` (URL đích AccessDenied, phiên đúng tài khoản)

---

## L-67 · UBND xã/phường không tự lập được báo cáo

**ADO:** chưa log — QA chốt 07/10 chỉ giữ trong BUG-LIST

**Nguồn:** run-tc phân quyền lượt `results/phanquyen/202610071258-d23/` · QA xác nhận bug 2026-10-07 (`D-28`)

**Màn hình:** Báo cáo → tab «Tự lập» · `/admin/Reports/Create`

**Các bước thực hiện:**
1. Đăng nhập `QA-AT-ubnd-xa-a` (vai UBND_XA_PHUONG, mk `xem account.md`).
2. Vào màn Báo cáo, tìm tab «Tự lập».
3. Mở trực tiếp `/admin/Reports/Create`.

**Thực tế:** Không có tab «Tự lập»; mở URL tạo báo cáo bị chuyển sang trang Từ chối truy cập.

**Mong muốn:** UBND_XA_PHUONG tự lập được báo cáo. Căn cứ: BA trả lời Q-MTTQ-149 — danh sách vai được tự lập báo cáo có `UBND_XA_PHUONG`.

**Case:** `INT02_045` · **Chạy lại:** như L-65

**Evidence:** `results/phanquyen/202610071258-d23/ket-qua.json` mục `INT02_045`

---

## L-68 · ADMIN_HDND, ADMIN_UBND xem được hồ sơ chưa từng qua khối mình

**ADO:** chưa log — QA chốt 07/10 chỉ giữ trong BUG-LIST

**Nguồn:** run-tc phân quyền lượt `results/phanquyen/202610071258-d23/` · QA xác nhận bug 2026-10-07 (`D-28`)

**Màn hình:** Danh sách hồ sơ · chi tiết hồ sơ (quản trị)

**Các bước thực hiện:**
1. Tạo hồ sơ cấp tỉnh bằng `QA-AT-mttq-tinh` (mk `xem account.md`); hồ sơ đang ở Ban dân chủ, chưa chuyển tới HĐND/UBND.
2. Đăng nhập `QA-AT-admin-hdnd`, tìm hồ sơ theo mã ở danh sách và mở chi tiết.
3. Lặp lại với `QA-AT-admin-ubnd`.

**Thực tế:** Cả hai tài khoản tìm thấy hồ sơ trong danh sách và mở được chi tiết (chỉ xem, không có nút thao tác).

**Mong muốn:** Admin khối chỉ thấy hồ sơ liên quan tới khối mình. Căn cứ: BA trả lời Q-MTTQ-147 «ADMIN HDND thì xem và xử lý các hồ sơ liên quan đến các role thuộc khối HĐND, còn admin UBND thì xem và xử lý các hồ sơ liên quan đến các role thuộc khối UBND»; QA chốt «liên quan» = hồ sơ đang ở hoặc đã từng qua khối (`D-28`).

**Case:** `INT02_100`, `INT02_102` · **Chạy lại:** như L-65

**Evidence:** `results/phanquyen/202610071258-d23/ket-qua.json` mục `INT02_100`, `INT02_102` — đối chứng cùng lượt: hồ sơ đã qua khối thì admin khối có nút thao tác
