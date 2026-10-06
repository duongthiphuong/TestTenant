# BUG-LIST — MTTQ

UAT: https://ubmattran-caobang.ddns.net · Cập nhật: **06/10/2026**  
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

## L-38 · Trang chủ công khai: lọc Địa bàn «Phường Thục Phán» lẫn hồ sơ không có địa bàn

**ADO:** QA đã log ngày 02/10/2026, **chưa có số work item trong kho — QA bổ sung link** (`/_sprints/taskboard/…?workitem=<id>`).

**Nguồn:** PUB-01 · đo 2026-10-02 · `results/dashboard-cong-khai/2026-10-02-run2-qdqa/` (mục «Bổ sung 17:00» của `BATCH-REPORT.md`, bảng số đo `kiem-tra-bo-loc-ket-hop.json`).

**Màn hình:** Trang chủ công khai `/` → bộ lọc hồ sơ → **Địa bàn**

**Các bước thực hiện:**
1. Mở `https://ubmattran-caobang.ddns.net/` (không cần đăng nhập).
2. Chọn **Địa bàn = Phường Thục Phán**, bấm **Lọc**.
3. Đọc tổng số hồ sơ và cột **Địa bàn** của các dòng.

**Thực tế:** Tổng **67** hồ sơ. Đối chiếu với dữ liệu gốc (688 hồ sơ, ghép từ truy vấn nhỏ không phân trang): chỉ **61** hồ sơ có địa bàn «Phường Thục Phán». **6** hồ sơ còn lại có địa bàn **trống** (cột hiện «—»): `KN-20260923-8F38996A`, `KN-20260922-0ED0B030`, `KN-20260918-2E7DFE9A`, `KN-20260817-46BDD466`, `KN-20261002-9514F4FF`, `KN-20260924-FECB7016`.  
Các tổ hợp có Phường Thục Phán cũng lệch theo 2 trong 6 hồ sơ này (VD Phường Thục Phán + Đang xử lý: 51 so với 49).

**Mong muốn:** Kết quả lọc Địa bàn chỉ gồm hồ sơ có đúng địa bàn đã chọn.

**Chưa rõ:** hồ sơ mang mã địa bàn Thục Phán nhưng tên không hiển thị (dữ liệu), hay bộ lọc cho hồ sơ chưa có địa bàn lọt vào kết quả. Hai khả năng này chưa được tách. 55 địa bàn còn lại khớp dữ liệu gốc.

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
