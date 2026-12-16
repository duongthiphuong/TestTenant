# BUG-LIST — MTTQ

UAT: https://ubmattran-caobang.ddns.net · Cập nhật: **16/12/2026**  
File chỉ chứa lỗi còn mở. Đã hết / không phải bug → xem `not-a-bug.md`.  
ADO: project **Portal** · Iteration **Sprint 34-2026 form 17-8 to 21-8**

> **Recheck + regression phân quyền 02/11/2026:** L-66 · L-67 · L-68 · L-28 → **VERIFIED** + regression sạch (`results/phanquyen/202611021130-regression-pq-verified/` · Passed 28 · Blocked 1 fixture L-13) → **đã gỡ khỏi sổ**. L-13 giữ (ADO #8097, seed Ban PASS; REG_L13 Blocked vì OU Ban). L-30 **REOPEN**.

> **Đổi mã 08/10:** `L-62…L-68` trước đây là `L-47…L-53` (ghi song song ở máy khác, trùng số với `L-47…L-53` đã đẩy lên origin).
> Nội dung ADO gửi trước 08/10 của 7 bug này (#8227, #8231, …) còn ghi số cũ — đối chiếu theo số ADO, xem `decisions.md` đầu file.

---

## L-13 · Super admin thiếu «Công khai hồ sơ» khi hồ sơ đang ở Ban

**ADO:** [#8097](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8097)

**Recheck 2026-09-24 (seed mới):** **VERIFIED** — HS gốc `C92DEF9B` không tìm/không dùng được → mỗi lần verify **CreateManual** HS mới vào Ban (`QA-AUTOTEST-L13-*`).  
HS đo: `KN-20260924-210CED81` (Ban DC MTTQ tỉnh · OU Ban tỉnh) — `admin` + `QA-AT-admin-super` có toggle + bật/tắt PASS **3/3**. Cleanup DELETE 204 · stillOpen=0.  
Script: `testcases/_verify-L13-seed-ban.mjs` · báo cáo: `results/recheck-buglist/2026-09-24-verify-L13/LATEST-SEEDED.md`.  

**Recheck 2026-11-02:** `admin` trên HS Ban mới `KN-20261102-332F597A` (OU Ban dân chủ MTTQ tỉnh) — có toggle + bật/tắt PASS **3/3**. `QA-AT-admin-super` login Playwright FAIL (mk `account.md` lệch `.env` — không đủ để reopen). Cleanup: DELETE API 404 → soft-delete 204, `isDeleted=true`.  
**Chưa xoá mục** — chờ QA xác nhận đóng #8097 / duyệt regression.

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

**Recheck 2026-11-02:** **REOPEN — triệu chứng đổi.** Chứng nhân `TQ-01.4` Passed 5/5. Case gốc:
- `TQ-01.1` (thẻ Chờ/Đang ↔ bảng): **Passed 3/3**
- `TQ-01.5` (biểu đồ lĩnh vực): Passed khi có dữ liệu; Blocked khi không có cột
- `TQ-01.6` (biểu đồ tháng ↔ tổng bảng): **Failed 3/3** trên `hdnd-tinh` / `ubnd-tinh` — SUM tháng = **0** trong khi bảng còn 9 / 7 dòng (HTML `cv-ah-bar__value` đúng là 0, không phải lỗi đọc)
- Triệu chứng BUG-LIST «Quá hạn 30 vs bảng ~1» **không còn**: `mttq-xa-a` Quá hạn=0 bảng=0; các vai khác Quá hạn=0
- Nguyên nhân gốc cũ (KPI/tháng = P∪F, bảng = P): **không còn** — SUM tháng không còn bằng P+F

Khác lượt 13/08: trước thẻ/biểu đồ **đếm thừa** so với bảng; nay thẻ Chờ/Đang khớp, nhưng biểu đồ tháng **đếm thiếu** (0). Bằng chứng: `results/tongquan/202611021528-recheck-l15/`.

**Seed data mới 2026-11-02** (`results/tongquan/202611021610-seed-l15/`): tạo 3 HS `QA-AUTOTEST` cấp tỉnh, chuyển 2 sang HĐND, đo rồi soft-delete 3/3.
- Sau tạo (MTTQ đang giữ 3): bảng=3 · SUM tháng=3 · T11=3 → **TQ-01.6 Passed** trên data mới thuần.
- Sau chuyển 2 → HĐND: MTTQ bảng=1 SUM=1 · **không** còn pattern L-15 cũ (F=22 nhưng SUM≠P+F). HĐND Δ bảng=+2, T11=2 đúng số seed; SUM=2 ≠ bảng=11 vì còn 9 HS cũ không vào cột tháng.
- Quá hạn không vượt bảng. **Kết luận trên data mới: lỗi kiểu cũ (đếm thừa / Quá hạn >> bảng) đã hết; lệch TQ-01.6 còn lại là biểu đồ tháng không phủ hết HS đang ở bảng (HS cũ).**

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

**Recheck 2026-11-02:** **REOPEN** — vẫn thiếu đúng 3 nhãn. Ma trận ADMIN_SUPER còn ~167 ô; nhóm hồ sơ đã đổi sang «Xem/Xử lý hồ sơ theo đơn vị|khối|mọi hồ sơ» (các mục «Xem mọi hồ sơ» / «Xử lý mọi hồ sơ» đang checked). Không còn nhãn R-06 cũ. PASS 0/3 theo case gốc. Bằng chứng: `results/phanquyen/202611021117-recheck-pq-bugs/` · HTML tạm `_tmp-admin-super-perms.html`.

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

**ADO:** [#8198](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8198) · Ready For Test · assign Phuong

**Recheck 2026-10-30:** **VERIFIED** case gốc `INT06_01` — PASS **3/3** trên UAT sạch (dọn bằng `POST …/soft-delete`; `DELETE /api/app/petition/{id}` hiện 404).  
Chứng nhân môi trường: cổng login + canary CreateManual ĐẠT mỗi lượt; trước đó `INT07_01` PASS trên cùng UAT.  
Bổ sung cùng bug: `INT06_03` PASS · `INT06_04` PASS · `INT06_05` BLOCKED·ENV (`net::ERR_ABORTED` mở CreateManual phiên 2) — không hủy VERIFIED của `INT06_01`.  
Lượt: `results/canh-bao-nghi-trung/20261030034252/` · `…/20261030034312/` · `…/20261030034333/` · `…/20261030034408/`.  
**Chưa xoá mục** — chờ QA duyệt scope regression rồi chạy sạch (`H-03` · `H-04`).

**Nguồn:** run-tc INT-06 2026-10-02 · lượt `results/canh-bao-nghi-trung/202610020726/` (4 FAIL) và `202610020729/` · QA Phuong xác nhận bug 2026-10-02

**Luật:** `decisions.md` D-08 (popup đạt khi có câu cảnh báo và hồ sơ trùng)

**Màn hình:** `/admin/Petitions/CreateManual` (tài khoản `QA-AT-mttq-xa-a`)

**Các bước thực hiện:**
1. Tạo hồ sơ A với nội dung «QA-AUTOTEST nghi trùng …», người gửi, thời gian tiếp nhận cố định → Lưu.
2. Mở lại «Thêm thủ công», nhập **đúng** nội dung, người gửi, thời gian như hồ sơ A → Lưu.

**Thực tế (lúc log):** Hồ sơ thứ hai lưu thẳng, không có popup. API check trả **0** ứng viên dù hồ sơ A tồn tại.

**Mong muốn:** Hiện popup «Phát hiện hồ sơ có thông tin gần giống. Kiểm tra trước khi tạo mới.» kèm hồ sơ A.

**Case:** `INT06_01`, `INT06_03`, `INT06_04`, `INT06_05` · **Chạy lại:** `$env:MTTQ_ONLY='INT06_01'; node projects/MTTQ/testcases/canh-bao-nghi-trung/run-int06.mjs`

**Evidence gốc:** `results/canh-bao-nghi-trung/202610020726/evidence/INT06_01__dialog.png`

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

## L-39 · Cấu hình quy trình: Lưu nháp không kiểm antiforgery token

**ADO:** #8239 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8239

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

## L-40 · Tổng quan: droplist «Địa bàn» hiện cả xã/phường đã ngưng hoạt động

**ADO:** #8219 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8219

**Nguồn:** run-tc Danh mục (D-16) 2026-10-06 · lượt `results/danh-muc-d16/202610061519/` · QA xác nhận bug 2026-10-06 · bug ADO #8219 (log tay, QA xác nhận đúng bug này 07/10 ~15:00)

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

## L-42 · Cấu hình quy trình: double-click «Xuất bản QT» trả lỗi nội bộ (HTTP 500 ở lần lưu nháp ngầm thứ hai)

**ADO:** #8240 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8240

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

## L-47 · Đăng nhập: số điện thoại sai định dạng vẫn đăng nhập được

**ADO:** #8233 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8233

**Nguồn:** lượt `results/dang-nhap/2026-10-04/` · QA xác nhận là bug 07/10 ~13:50 (`D-20`), log ADO 07/10 ~14:12 (`testcases/dang-nhap/log-bug-l47.mjs`)

**Màn hình:** Quản trị `/admin/Account/Login` → ô «Tên đăng nhập, email hoặc số điện thoại»

**Các bước thực hiện:**
1. Mở `https://ubmattran-caobang.ddns.net/admin/Account/Login`, chưa đăng nhập.
2. Ở ô tên đăng nhập, nhập SĐT của một tài khoản nhưng thêm ký tự thừa hoặc viết dạng +84 (ví dụ thêm dấu `-` ở đầu, chèn dấu cách hoặc `#` ở giữa, thêm `++84` ở đầu).
3. Nhập đúng mật khẩu của tài khoản đó, bấm Đăng nhập.

**Thực tế:** Đăng nhập thành công vào tài khoản có SĐT tương ứng, không thông báo gì. Hệ thống có vẻ bỏ ký tự không phải số rồi so khớp.
- `DN_56` dấu `-` ở đầu · `DN_59` dấu cách ở giữa · `DN_62` `++84` ở đầu · `DN_63` dấu `#` ở giữa → vào `/admin/Home` (tài khoản alias `admin`)
- `DN_54` dạng `+84…` → vào được (tài khoản alias `trang`)

**Mong muốn:** Định danh không khớp đúng SĐT đã lưu thì không đăng nhập được, báo «Tên đăng nhập hoặc mật khẩu không đúng!» (`D-20`: màn đăng nhập không cần câu báo riêng «sai định dạng»).

**Case:** `DN_54, 56, 59, 62, 63` (Failed)

**Evidence:** cột Kết quả thực tế của 5 case trên tab «Đăng nhập» · ảnh `evidence/DN_54.png`, `DN_56.png`, `DN_59.png`, `DN_62.png`, `DN_63.png` của lượt `results/dang-nhap/2026-10-04/` (ảnh không có trong repo, bug ADO chưa đính kèm ảnh)

---

## L-48 · Tổng quan: Từ ngày lớn hơn Đến ngày không báo lỗi, danh sách rỗng

**ADO:** #8236 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8236

**Nguồn:** lượt `results/tongquan/202610071455-d21/` · QA xác nhận là bug 07/10 ~14:48 (`D-21`), log ADO 07/10 ~14:58 (`testcases/tongquan/log-bug-l48.mjs`). Cùng dạng L-43 (#8222) nhưng ở màn Tổng quan quản trị

**Màn hình:** Quản trị › Tổng quan `/admin/Home` → ô **Khoảng thời gian**

**Các bước thực hiện:**
1. Đăng nhập quản trị, mở `https://ubmattran-caobang.ddns.net/admin/Home`.
2. Ở ô Khoảng thời gian, chọn ngày bắt đầu 05/10/2026 và ngày kết thúc 01/10/2026 (tương đương mở `/admin/Home?FromDate=2026-10-05&ToDate=2026-10-01`), bấm Lọc.

**Thực tế:** Không có thông báo lỗi. Danh sách hồ sơ rỗng (0 dòng), người dùng không biết vì sao.

**Mong muốn:** Chặn lọc và báo «Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu» (QC-CHUNG-01), không tải danh sách sai.

**Case:** `TQ01_120` (P0, Failed)

**Evidence:** `results/tongquan/202610071455-d21/evidence/TQ01_120_tu-lon-hon-den.png` · `…/BATCH-REPORT.md`

---

## L-49 · Tổng quan: ô tìm gõ không dấu không ra hồ sơ có nội dung có dấu

**ADO:** #8237 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8237

**Nguồn:** lượt `results/tongquan/202610071455-d21/` · QA xác nhận là bug 07/10 ~15:00 (`D-21`), log ADO 07/10 ~15:05 (`testcases/tongquan/log-bug-l49.mjs`)

**Luật:** QC-CHUNG-13 — gõ không dấu tìm gần đúng ra mục có dấu (`D-17` mục 6)

**Màn hình:** Quản trị › Tổng quan `/admin/Home` → ô tìm «Tìm theo mã hồ sơ, nội dung...»

**Các bước thực hiện:**
1. Đăng nhập quản trị, mở `https://ubmattran-caobang.ddns.net/admin/Home`.
2. Gõ `kiến nghị` (lấy từ cột «Nội dung kiến nghị» của dòng đầu), bấm Lọc → 10 dòng.
3. Xóa, gõ `kien nghi`, bấm Lọc.

**Thực tế:** 0 dòng. Gõ không dấu không ra hồ sơ nào dù nội dung có «kiến nghị».

**Mong muốn:** Gõ không dấu vẫn ra các hồ sơ có nội dung tương ứng có dấu.

**Case:** `TQ01_020` (P0, Failed)

**Evidence:** `results/tongquan/202610071455-d21/evidence/TQ01_020_co-dau.png`, `TQ01_020_khong-dau.png` · `…/BATCH-REPORT.md`

---

## L-50 · Hồ sơ kiến nghị: tên dài trong ô lọc Lĩnh vực, Đơn vị xử lý bị cắt «…», không có tooltip

**ADO:** #8238 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8238

**Nguồn:** lượt `results/hoso/202610071544-d23/` · QA xác nhận là bug 07/10 (`D-23`), log ADO 07/10 (`testcases/hoso/log-bug-d23.mjs L-50`)

**Màn hình:** Quản trị › Hồ sơ kiến nghị `/admin/Petitions` → Bộ lọc hồ sơ → ô **Lĩnh vực**, ô **Đơn vị xử lý**

**Các bước thực hiện:**
1. Đăng nhập quản trị, mở `https://ubmattran-caobang.ddns.net/admin/Petitions`.
2. Mở ô Lĩnh vực, rê chuột lên mục «Cải cách hành chính; cải thiện, nâng cao năng lực cạnh tranh và khuyến khích phát triển kinh tế tư nhân, kinh tế tập thể».
3. Mở ô Đơn vị xử lý, rê chuột lên mục «Ủy ban MTTQ Việt Nam Phường Nùng Trí Cao».

**Thực tế:** Tên bị cắt bằng dấu ba chấm (Lĩnh vực: 8/18 mục bị cắt; Đơn vị xử lý: 55/188 mục bị cắt). Mục không có thuộc tính title, rê chuột 1,5 giây không hiện tooltip. Người dùng không đọc được tên đầy đủ, khó phân biệt các đơn vị cùng tiền tố «Ủy ban MTTQ Việt Nam Phường…».

**Mong muốn:** Tên dài bị cắt thì rê chuột hiện tooltip đủ tên.

**Case:** `INT03_077`, `INT03_111` (Failed)

**Evidence:** `results/hoso/202610071544-d23/evidence/INT03_077_ten-dai.png`, `INT03_111_ten-dai.png` · `…/BATCH-REPORT.md`

---

## L-51 · Chi tiết hồ sơ: nút «Hủy tiếp nhận» hiện ở bước Phân loại tỉnh dù cấu hình tắt cờ hủy

**ADO:** #8196 (có sẵn, To Do) — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8196 · «Sửa btn Hủy tiếp nhận, Xóa hồ sơ chỉ hiển thị khi hồ sơ đang ở Bước 2». QA chốt 07/10 là trùng, không log bug mới (`D-23`)

**Nguồn:** lượt `results/hoso/202610071544-d23/` (đo lại chỉ đọc, hồ sơ có sẵn) · lượt đầu 03/10 trên hồ sơ QA-AUTOTEST (`KN-20261003-FE6F0F6F`, `KN-20261003-AC96A1C4`, đã dọn) · QA xác nhận là bug 07/10 (`D-23`)

**Màn hình:** Quản trị › Hồ sơ kiến nghị › Chi tiết hồ sơ `/admin/Petitions/Detail/{id}` → thanh nút cuối trang

**Cấu hình:** Cấu hình quy trình `QT_TINH` → «Hành động đặc biệt» → **Hủy tiếp nhận — Cho phép hủy hồ sơ tại bước này**: chỉ bước B1 «Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn» bật. B2 «Phân loại tại MTTQ tỉnh», B3 «Phân loại tại HĐND tỉnh» tắt. Bản nháp v1.1 so với bản đã xuất bản v1: 0 khác biệt.

**Các bước thực hiện:**
1. Đăng nhập quản trị.
2. Mở hồ sơ đang ở bước Phân loại tại MTTQ tỉnh, ví dụ `KN-20260924-133C208E`.
3. Mở hồ sơ đang ở bước Phân loại tại HĐND tỉnh, ví dụ `KN-20260921-962F0BA8`.

**Thực tế:** Cả hai hồ sơ đều có nút «Hủy tiếp nhận» ở thanh nút cuối trang.

**Mong muốn:** Nút «Hủy tiếp nhận» chỉ hiện ở bước bật cờ «Cho phép hủy hồ sơ tại bước này». Bước tắt cờ không có nút và không hủy được.

**Case:** `INT04_016` (Failed)

**Evidence:** `results/hoso/202610071544-d23/evidence/INT04_016_B2.png`, `INT04_016_B3.png` · `…/BATCH-REPORT.md`

**Recheck 2026-11-25 (Ready For Test):** **VERIFIED** (sau khi loại false positive: modal `handler=Cancel` luôn có trong HTML dù nút ẩn). Chứng nhân còn nút hủy PASS; case gốc ×3 tại HĐND tỉnh + Sở NN **không còn** nút «Hủy tiếp nhận» (PASS 3/3). Lượt đo sai trước đó (`…T04-09-32`) **INVALIDATED** cho kết luận REOPEN. Bằng chứng đúng: `results/recheck-buglist/2026-11-25-verify-rft-listbug-2026-11-25T04-12-37/`. **Chưa xoá mục** — chờ QA duyệt scope regression (`H-03`/`H-04`).

---

## L-52 · Cấu hình quy trình: Lưu nháp khi Tên bước trống / toàn khoảng trắng trả HTTP 500

**ADO:** #8241 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8241

**Nguồn:** lượt `results/quy-trinh/202610071616/` (đo lại, lần đầu `202610051757/`) · QA xác nhận bug 07/10 (`D-24`)

**Màn hình:** `/admin/WorkflowConfig/Edit/QT_TINH` → bước B1 → ô Tên bước → Lưu nháp

**Các bước thực hiện:**
1. Đăng nhập quản trị, mở cấu hình QT_TINH, chọn bước B1.
2. Xoá hết Tên bước (QT16) hoặc nhập 5 khoảng trắng (QT17), bấm Lưu nháp.
3. Sau case: runner khôi phục bản nháp (`D-11`).

**Thực tế:** HTTP 500, popup «Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn!». Ô Tên không viền lỗi, không focus. Server giữ tên cũ.

**Mong muốn:** Không lỗi 5xx; không lưu và báo lỗi nghiệp vụ tiếng Việt ở ô Tên bước (hoặc giữ tên cũ).

**Case:** `QT16`, `QT17` (Failed)

**Evidence:** `results/quy-trinh/202610071616/evidence/QT16/QT16__luu.png`, `QT17/QT17__luu.png`

---

## L-53 · Cấu hình quy trình: Tên bước 10.000 ký tự trả HTTP 500, ô không giới hạn độ dài

**ADO:** #8242 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8242

**Nguồn:** lượt `results/quy-trinh/202610071616/` · QA xác nhận bug 07/10 (`D-24`)

**Các bước thực hiện:** QT_TINH bước B4 → dán 10.000 ký tự vào Tên bước → Lưu nháp.

**Thực tế:** Ô nhận đủ 10.000 ký tự (không có maxlength). HTTP 500 «Có một lỗi nội bộ…». Server giữ tên cũ (37 ký tự).

**Mong muốn:** Không lỗi 5xx; ô giới hạn độ dài hoặc báo vượt độ dài bằng tiếng Việt. Độ dài tối đa vẫn chờ `Q-MTTQ-126`.

**Case:** `QT27` (Failed)

**Evidence:** `results/quy-trinh/202610071616/evidence/QT27/QT27__luu.png`, `QT27__mo-lai.png`

---

## L-54 · Cấu hình quy trình: double-click «Lưu nháp» — request thứ hai trả HTTP 500

**ADO:** #8243 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8243

**Nguồn:** lượt `results/quy-trinh/202610071616/` · QA xác nhận bug 07/10 (`D-24`). Cùng gốc với L-42 (lưu nháp trùng trả 500) nhưng ở nút Lưu nháp

**Các bước thực hiện:** QT_XA, đổi một giá trị → double-click «Lưu nháp».

**Thực tế:** 2 request `PUT /draft`: 200 rồi 500. Màn hiện cùng lúc «Đã lưu bản nháp…» và «Có một lỗi nội bộ…».

**Mong muốn:** Chỉ lưu một lần, không lỗi 5xx.

**Case:** `QT134` (Failed)

**Evidence:** `results/quy-trinh/202610071616/evidence/QT134/QT134__double.png`

---

## L-55 · Cấu hình quy trình: ô Số ngày SLA / Cảnh báo trước tự sửa giá trị sai rồi lưu, không báo

**ADO:** #8244 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8244

**Nguồn:** chấm theo `D-12` (06/10), đo lại `results/quy-trinh/202610071623/` (runner còn ghi Blocked theo logic cũ, lượt này không đẩy sheet) · QA xác nhận bug 07/10 (`D-24`)

**Màn hình:** `/admin/WorkflowConfig/Edit/QT_XA` → bước B2 → tab SLA

**Thực tế (đều HTTP 200 «Đã lưu bản nháp…», không báo, không viền đỏ):**
- Số ngày «2.5» → lưu 2 (`QT114`) · Cảnh báo trước «1.5» → lưu 1 (`QT126`)
- «1e5» → lưu 1 (`QT117`)
- Đang tích Áp dụng SLA, để trống → lưu 1 (`QT116`) · toàn khoảng trắng → lưu 1 (`QT115`)
- Dữ liệu SLA sai kèm thay đổi khác: form vẫn lưu, ô SLA không thông báo (`QT139`)

**Mong muốn:** Giá trị không hợp lệ bị chặn hoặc báo tại ô, không lặng lẽ sửa rồi lưu; để trống khi đang tích SLA phải báo bắt buộc.

**Case:** `QT114`, `QT126`, `QT117`, `QT116`, `QT115`, `QT139` (Failed)

**Evidence:** `results/quy-trinh/202610071623/evidence/QT114/`, `QT126/`, `QT117/`, `QT116/`, `QT115/`, `QT139/`

---

## L-56 · Cấu hình quy trình: Lưu nháp không kiểm ràng buộc cấu hình

**ADO:** #8245 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8245

**Nguồn:** chấm theo `D-12` (06/10), đo lại `results/quy-trinh/202610071623/` · QA xác nhận bug 07/10 (`D-24`)

**Thực tế (đều HTTP 200 «Đã lưu bản nháp…»):**
1. B1 (bước đầu) chọn «Xử lý chính của bước trước» → server lưu `PREVIOUS_PRIMARY` (`QT43`)
2. B1 thêm hai nút «QA-AUTOTEST trùng» cùng đích B2 → server có 2 nút `B1_B2_2`, `B1_B2_3` (`QT71`)
3. B2P bật «Cho phép chuyển quy trình», không thêm đích → `allowsCrossHandoff=true`, 0 đích (`QT101`)
4. QT_TINH B4 tên chỉ gồm ký tự zero-width → lưu tên vô hình (`QT25`)

**Mong muốn:** Chặn lưu và báo rõ từng ràng buộc trên.

**Case:** `QT43`, `QT71`, `QT101`, `QT25` (Failed)

**Evidence:** `results/quy-trinh/202610071623/evidence/QT43/`, `QT71/`, `QT101/`, `QT25/`

---

## L-57 · Cấu hình quy trình: rời màn khi chưa Lưu nháp không cảnh báo, mất thay đổi

**ADO:** #8246 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8246

**Nguồn:** chấm theo `D-12`, đo lại `results/quy-trinh/202610071623/` · QA xác nhận bug 07/10 (`D-24`)

**Thực tế:** QT_XA đổi tên B4 «HĐND xã phân loại» → «QA-AUTOTEST chưa lưu», bấm menu «Hồ sơ kiến nghị»: rời màn ngay, không hộp thoại. Quay lại: tên cũ, thay đổi mất.

**Mong muốn:** Cảnh báo, cho chọn ở lại hoặc bỏ thay đổi.

**Case:** `QT137` (Failed)

**Evidence:** `results/quy-trinh/202610071623/evidence/QT137/QT137__roi-man.png`, `QT137__quay-lai.png`

---

## L-58 · Cấu hình quy trình: đổi Số ngày SLA không có nhật ký thay đổi

**ADO:** #8247 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8247

**Nguồn:** chấm theo `D-12` (khách trả lời STT 2), đo lại `results/quy-trinh/202610071623/` · QA xác nhận bug 07/10 (`D-24`)

**Thực tế:** QT_XA B2 đổi Số ngày SLA 5 → 6, Lưu nháp. Màn không có ô lý do; popup «Lịch sử thay đổi» chỉ liệt kê phiên bản xuất bản; `/admin/AuditLogs` bị chặn với admin. Không có dòng nào ghi lần đổi SLA.

**Mong muốn:** Nhật ký có người sửa, trước/sau, thời gian, lý do.

**Case:** `QT131` (Failed)

**Evidence:** `results/quy-trinh/202610071623/evidence/QT131/QT131__lich-su.png`, `QT131__audit-logs.png`

> Recheck 2026-12-01: **VERIFIED** case gốc PASS 3/3 + chứng nhân PASS trên `QT_QAAT` (Lưu nháp bắt `changeReason`; «Lịch sử thay đổi» hiện `Số ngày SLA: 5 → 6`, người, thời gian, lý do). Chưa xoá mục — chờ QA duyệt / chạy regression. Bằng chứng: `results/recheck-buglist/2026-12-01-verify-8247-2026-12-01T11-30-42/`.

---

## L-59 · Cấu hình quy trình: mã quy trình không tồn tại tự về danh sách, không báo

**ADO:** #8249 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8249

**Nguồn:** lượt `results/quy-trinh/202610071616/` · QA xác nhận bug 07/10 (`D-24`)

**Các bước thực hiện:** Đăng nhập quản trị → mở thẳng `/admin/WorkflowConfig/Edit/KHONG_TON_TAI`.

**Thực tế:** Tự chuyển về danh sách `/admin/WorkflowConfig`, không có thông báo nào. Không lộ stack trace.

**Mong muốn:** Báo rõ bằng tiếng Việt quy trình không tồn tại / không tìm thấy.

**Case:** `QT05` (Failed)

**Evidence:** `results/quy-trinh/202610071616/evidence/QT05/QT05__khong-ton-tai.png`

## L-60 · Cấu hình quy trình: xuất bản xong tự sinh bản nháp mới vX.1

**ADO:** #8250 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8250

**Nguồn:** lượt `results/quy-trinh/202610071725-qtqa/` (quy trình QA tự tạo QT_QAAT) · QA xác nhận bug 07/10 (`D-24`, Q-MTTQ-123)

**Các bước thực hiện:** Tạo quy trình QT_QAAT, xuất bản lần đầu → Sửa, đổi tên bước 4, Lưu nháp → «Xuất bản QT», ghi chú, xác nhận.

**Thực tế:** POST publish 200. Danh sách và màn sửa ngay sau đó hiện «Đã xuất bản v2 · Bản nháp v2.1», nội dung trùng bản vừa xuất bản; API draftStatus=DRAFT. QT_XA hệ thống cũng đang nháp 6.1 / XB 6.0.

**Mong muốn:** Xuất bản xong không còn bản nháp riêng.

**Case:** `QT144` (Failed)

**Evidence:** `results/quy-trinh/202610071725-qtqa/evidence/QT144/QT144__man-sua-sau-xuat-ban.png` · `…/QT144__danh-sach.png`

## L-61 · Cấu hình quy trình: trạng thái «Ngưng dùng» đang gán cho bước hiện «— Không gán —»

**ADO:** #8251 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8251

**Nguồn:** lượt `results/quy-trinh/202610071724-qtqa/` (quy trình QA tự tạo QT_QAAT) · QA xác nhận bug 07/10 (`D-24`, Q-MTTQ-129)

**Các bước thực hiện:** QT_QAAT bước 3 chọn QA_AUTOTEST_TT, Lưu nháp → Danh mục › Trạng thái «Xóa» QA_AUTOTEST_TT (thành Ngưng dùng) → mở lại cấu hình bước 3.

**Thực tế:** Ô Trạng thái hồ sơ hiện «— Không gán —»; API bản nháp vẫn trả bước 3 statusCode=QA_AUTOTEST_TT. Lưu nháp lúc này có thể làm mất trạng thái của bước.

**Mong muốn:** Ô vẫn hiện trạng thái đã gán (có thể kèm nhãn ngưng dùng), không đổi dữ liệu ngầm.

**Case:** `QT49` (Failed)

**Evidence:** `results/quy-trinh/202610071724-qtqa/evidence/QT49/QT49__gan-b3.png` · `…/QT49__danh-muc-sau-xoa.png` · `…/QT49__mo-lai-b3.png`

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

**Recheck 2026-10-22:** vẫn còn, cùng triệu chứng. `INT02_100` và `INT02_102` Failed 3/3. Hồ sơ `KN-20261022-5BCDDE23` đang ở Ủy ban MTTQ tỉnh / B1, chưa qua HĐND và UBND: cả `QA-AT-admin-hdnd` và `QA-AT-admin-ubnd` gọi `GET /api/app/petition/{id}` đều HTTP 200, thân có đúng mã hồ sơ; danh sách lọc theo mã có hồ sơ; trang chi tiết mở được, không có nút thao tác. Đối chứng cùng lượt: hồ sơ đã tới HĐND tỉnh thì admin HĐND xem được và có nút B3; hồ sơ đã tới UBND tỉnh thì admin UBND xem được và có nút B4. Chứng nhân `INT02_118` (Viewer tỉnh xem hồ sơ đang ở MTTQ) vẫn Passed. Bằng chứng: `results/phanquyen/202610221822-recheck-l68/`. ADO vẫn chưa có work item để comment.

---

## L-69 · Ô Từ khóa/Filter phân biệt hoa/thường trên nhiều màn — chữ thường không ra kết quả

**ADO:** [#8583](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8583)

**Nguồn:** probe Provinces 2026-11-02 · QA log #8583 · **mở rộng scope** sau sweep `results/search-filter-sweep/20261102/` (QA 2026-11-02)

**Màn hình (FAIL — cùng gốc):**
- Danh mục: Tỉnh/TP, Xã/Phường, Lĩnh vực, Nhóm lĩnh vực, Đối tượng, Trạng thái, Cấp đơn vị
- Hồ sơ kiến nghị (`/admin/Petitions`)
- Tổng quan (`/admin/Home`)
- Quản lý thông báo (`/admin/NotificationManagement`)

**Ngoại lệ PASS (đã không phân biệt hoa thường):** Báo cáo · Cấu hình quy trình

**Các bước thực hiện (mẫu — Tỉnh/TP; các màn khác tương tự ô Từ khóa):**
1. Đăng nhập `admin_A` (mk `xem account.md`).
2. Mở từng màn FAIL ở trên.
3. Gõ token chữ thường lấy từ dữ liệu đang hiện (vd `qa`, `kn-202…`, `ubnd`, `hđnd`) → Lọc/Enter.
4. Gõ cùng token chữ hoa → Lọc/Enter.

**Thực tế:** Chữ thường → **0 kết quả**; chữ hoa → có dòng khớp. Ví dụ:
- Tỉnh/TP `IsActive=false`: `qa` → 0; `QA` → 2 (`QA-AUTOTEST…`)
- Hồ sơ: `KN-20261102-606938D3` → 1 HS; `kn-20261102-606938d3` → rỗng; `KN-202` có / `kn-202` rỗng
- Tổng quan: `UBND` có · `ubnd` → 0
- Quản lý thông báo: `HĐND` có · `hđnd` → 0

**Mong muốn:** Mọi ô Từ khóa/Filter không phân biệt hoa/thường. Fix xong regression đủ danh sách màn FAIL.

**Ghi chú lọc trạng thái (không phải bug hoa/thường):** địa bàn dùng `IsActive`; lĩnh vực/đối tượng/… dùng `Status=Active|Inactive` — AND với Từ khóa đúng khi đúng param (xem `BATCH-REPORT.md`).

**Case:** `L-69` · **Chạy lại:** sweep `results/search-filter-sweep/20261102/` hoặc từng URL so Filter chữ thường vs hoa

**Evidence:** `results/provinces-filter-case/20261102/` · `results/search-filter-sweep/20261102/BATCH-REPORT.md` + `shots/`

**Recheck 2026-11-23 (Ready For Test · commit 5aba797):** **VERIFIED** case gốc Provinces — `Filter=qa` và `QA` đều **2/2 mục**; `k`/`K` đều **1/1 mục** (PASS **3/3**). Pattern bug cũ (chữ thường → 0) **không còn**. Sweep: Provinces · Wards · PetitionCategories · NotificationManagement PASS; Petitions/Home chưa đọc được count UI (BLOCKED đo). Chứng nhân Reports BLOCKED (URL Filter không áp). Bằng chứng: `results/recheck-buglist/2026-11-23-verify-L69-8583-2026-11-23T03-09-02/`. **Chưa xoá mục** — chờ QA duyệt scope regression rồi chạy sạch.

---

## L-70 · OTP: nút «Gửi lại mã» chờ ~5 phút trong khi Cài đặt ghi 30 giây

**ADO:** [#8898](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8898)

**Nguồn:** run-tc Đăng ký OTP 2026-12-02 · QA xác nhận log · case `DK-DT-03` / quan sát `VerifyActionOtp`  
**Phân loại:** Application Bug

**Màn hình:**
- Cấu hình: `/admin/SettingManagement` → tab **OTP** → «Thời gian chờ gửi lại (giây)»
- Người dùng: `/admin/Account/VerifyActionOtp` (sau Đăng ký) · nút `#cvOtpResendBtn`

**Các bước thực hiện:**
1. Đăng nhập `admin` → Cài đặt → tab OTP → xác nhận «Thời gian chờ gửi lại» = **30** giây (không đổi nếu đang 30).
2. Đăng xuất / ẩn danh → Đăng ký tài khoản dân với SĐT hợp lệ → vào màn **Xác nhận OTP**.
3. Đọc nhãn nút **«Gửi lại mã OTP (…)»** ngay sau khi vừa gửi (không chờ hết phiên).

**Thực tế:** Nút bị `disabled`, nhãn dạng **«Gửi lại mã OTP (04:57)»** / `(04:46)`; HTML có `data-cooldown="297"` (~**5 phút**). Không khớp 30 giây trên Cài đặt.

**Mong muốn:** Khoảng cách gửi lại trên UI **bằng** giá trị Cài đặt OTP (30 giây), hoặc Cài đặt phải hiện đúng thời gian hệ thống đang áp dụng.

**Case:** `DK-DT-03` · **Chạy lại:** Đăng ký → VerifyActionOtp · đối chiếu tab OTP

**Evidence:** `results/doi-sdt-dk-otp/2026-12-02-TONG-HOP-4KT.md` · `results/doi-sdt-dk-otp/2026-12-02-4kt-1796197215683/evidence/DK-BVA-02.png` · `…/DK-DT-01.png` · ảnh tab OTP `probe-ui-*/03-otp-tab.png` · **đã đính #8898:** `03-otp-tab.png` (Cài đặt = 30s) + `DK-BVA-02.png` (Gửi lại 04:57)

**Ghi chú trùng ADO:** #8103 (max 5 OTP/ngày), #8155 (countdown không realtime sau rời màn), #8104 (bổ sung nút Gửi lại) — **khác** triệu chứng «Cài đặt 30s vs chờ ~5 phút».

---

## L-72 · Danh mục: droplist thừa giá trị rỗng (CreateManual / Nhóm lĩnh vực)

**ADO:** [#9074](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9074)  
**Priority:** 3 (UI)

**Nguồn:** Telegram nhóm lắng nghe · file `Document1.docx` (07/12/2026)  
**Phân loại:** Application Bug (UI)

**Màn hình:**
- `/admin/Petitions/CreateManual` · droplist «Đơn vị xử lý chính»
- Modal «Thêm lĩnh vực» · droplist «Nhóm lĩnh vực»

**Các bước thực hiện:**
1. Mở CreateManual, mở droplist «Đơn vị xử lý chính».
2. Mở «Thêm lĩnh vực», mở droplist «Nhóm lĩnh vực».

**Thực tế:** Option đầu tiên là **giá trị rỗng**.

**Mong muốn:** Không hiển thị option rỗng trong droplist.

**Evidence:** _(đã gỡ ảnh Document1.docx khỏi ADO #9074)_

---

## L-73 · Danh mục: trường bắt buộc thiếu dấu * và thông báo không khớp nhãn

**ADO:** [#9075](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9075)  
**Priority:** 3 (UI)

**Nguồn:** Telegram nhóm lắng nghe · file `Document1.docx` (07/12/2026)  
**Phân loại:** Application Bug (UI/Validation)

**Màn hình:**
- Modal Thêm nhóm lĩnh vực, Thêm lĩnh vực, Thêm đối tượng, Thêm tỉnh/TP, Thêm cấp trường, Thêm trạng thái
- `admin/Identity/OrganizationUnits` · (theo URL bạn gửi) cũng thiếu dấu `*` trên các trường bắt buộc

**Các bước thực hiện:**
1. Mở các modal thêm mới nêu trên.
2. Để trống các trường bắt buộc rồi bấm Lưu.
3. (Bổ sung) Mở `/admin/Identity/OrganizationUnits` và quan sát nhãn trường bắt buộc (thiếu `*`).

**Thực tế:**
- Nhiều nhãn bắt buộc **không có dấu `*`**.
- `/admin/Identity/OrganizationUnits`: «Mã đơn vị», «Tên hiển thị» báo bắt buộc sau Lưu nhưng nhãn **không có `*`** (Khối/Cấp có `*`).
- Modal Thêm đối tượng báo lỗi «Trường Code/Name là bắt buộc» (tiếng Anh), không khớp nhãn tiếng Việt.

**Mong muốn:**
- Mọi trường bắt buộc hiển thị `*` ngay trên nhãn.
- Thông báo lỗi bắt buộc dùng tiếng Việt và khớp nhãn trường trên form.

**Evidence:** `defects/evidence/L-72-ui-bat-buoc/ou-form.png`, `ou-save-empty.png` (probe 07/12; đã gỡ ảnh Document1.docx khỏi ADO #9075)

---

## L-74 · Danh mục: lưu lĩnh vực trùng báo «lỗi nội bộ» thay vì báo trùng

**ADO:** [#9076](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9076)  
**Priority:** 2 (tính năng)

**Nguồn:** Telegram nhóm lắng nghe · file `Document1.docx` (07/12/2026)  
**Phân loại:** Application Bug (Validation/Message)

**Màn hình:** Modal «Thêm lĩnh vực»

**Các bước thực hiện:**
1. Nhập mã/tên lĩnh vực đã tồn tại.
2. Bấm Lưu.

**Thực tế:** Popup «Có một lỗi nội bộ xảy ra…».

**Mong muốn:** Thông báo nghiệp vụ rõ ràng là trùng mã/tên lĩnh vực.

**Evidence:** _(đã gỡ ảnh Document1.docx khỏi ADO #9076)_

---

## L-75 · Hồ sơ đã xóa: nút «← Danh sách» không quay lại đúng danh sách đã xóa

**ADO:** [#9077](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9077)  
**Priority:** 2 (tính năng)

**Nguồn:** Telegram nhóm lắng nghe · file `Document1.docx` (07/12/2026)  
**Phân loại:** Application Bug (Navigation)

**Màn hình:** Danh sách hồ sơ đã xóa → Chi tiết hồ sơ đã xóa

**Các bước thực hiện:**
1. Vào danh sách hồ sơ đã xóa.
2. Mở 1 hồ sơ đã xóa.
3. Bấm «← Danh sách».

**Thực tế:** Điều hướng về danh sách thường/đã dùng trước đó, không giữ context danh sách đã xóa.

**Mong muốn:** Quay lại đúng danh sách đã xóa với filter/context trước đó.

**Evidence:** _(đã gỡ ảnh Document1.docx khỏi ADO #9077)_

---

## L-76 · CreateManual: rời form khi đã nhập dữ liệu không có popup confirm

**ADO:** [#9078](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9078)  
**Priority:** 3 (UX)

**Nguồn:** Telegram nhóm lắng nghe · file `Document1.docx` (07/12/2026)  
**Phân loại:** Application Bug (UX)

**Màn hình:** `/admin/Petitions/CreateManual`

**Các bước thực hiện:**
1. Vào CreateManual, nhập một vài trường.
2. Bấm back về danh sách.

**Thực tế:** Không có popup confirm mất dữ liệu.

**Mong muốn:** Khi form bẩn phải có popup xác nhận trước khi rời trang.

**Evidence:** ADO #9078 còn `back.mp4` (tự quay); đã gỡ ảnh Document1.docx

---

## L-77 · UI không nhất quán: nút thừa/trùng (date picker, PDF viewer, bộ lọc Người dùng)

**ADO:** [#9079](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9079)  
**Priority:** 3 (UI)

**Nguồn:** Telegram nhóm lắng nghe · file `Document1.docx` (07/12/2026)  
**Phân loại:** Application Bug (UI/UX)

**Màn hình:**
- Popup «Giao đơn vị phối hợp» (date picker)
- Xem PDF trong báo cáo
- Người dùng `/admin/Identity/Users` (bộ lọc)

**Các bước thực hiện:**
1. Mở date picker hạn phối hợp, click chọn ngày.
2. Mở màn preview PDF báo cáo.
3. Mở bộ lọc Người dùng.

**Thực tế:**
- Chọn ngày xong lịch tự đóng nhưng vẫn có nút «Áp dụng» (thừa).
- Màn PDF hiển thị đồng thời 3 điểm «Tải xuống».
- Bộ lọc Người dùng thiếu nút xóa/reset bộ lọc.

**Mong muốn:**
- Date picker bỏ/ẩn nút «Áp dụng» nếu click ngày đã chốt.
- Chỉ giữ 1 điểm tải xuống rõ ràng trên màn preview PDF.
- Có nút xóa/reset bộ lọc ở màn Người dùng.

**Evidence:** _(đã gỡ ảnh Document1.docx khỏi ADO #9079)_

---

## L-78 · CMS Đăng bài: chuỗi rỗng hiển thị tiếng Anh «No matching records found»

**ADO:** [#9080](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9080)  
**Priority:** 3 (UI)

**Nguồn:** Telegram nhóm lắng nghe · file `Document1.docx` (07/12/2026)  
**Phân loại:** Application Bug (Localization/UI)

**Màn hình:** `Đăng bài` (lọc «Đang chờ xem xét»)

**Các bước thực hiện:**
1. Vào màn Đăng bài.
2. Chọn filter không có dữ liệu.

**Thực tế:** Bảng hiển thị «No matching records found».

**Mong muốn:** Hiển thị tiếng Việt thống nhất (vd: «Không tìm thấy bản ghi phù hợp»).

**Evidence:** _(đã gỡ ảnh Document1.docx khỏi ADO #9080)_

---

## L-79 · Báo cáo / Tự lập báo cáo: «Xóa bộ lọc» chỉ xóa tiêu đề, không reset droplist + khoảng thời gian

**ADO:** [#9081](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9081)  
**AreaPath:** `Portal\CitizenVoice`  
**Priority:** 2 (tính năng)

**Nguồn:** Probe `/admin/Reports` 07/12/2026 (`evidence/L-79-reports-clear-filter-tabs/20261207081734`)  
**Phân loại:** Application Bug

**Màn hình:** `Báo cáo` → tab `Tự lập báo cáo` → `Sinh từ hệ thống`

**Các bước thực hiện:**
1. Đăng nhập quản trị → menu Báo cáo → tab «Tự lập báo cáo» → «Sinh từ hệ thống».
2. Điền Tiêu đề; chọn Đơn vị báo cáo, Mẫu báo cáo, Khoảng thời gian, Cấp xử lý, Lĩnh vực.
3. Bấm «Xóa bộ lọc».

**Thực tế:** Tiêu đề về trống; droplist (Đơn vị báo cáo, Mẫu báo cáo, Cấp xử lý, Lĩnh vực) và Khoảng thời gian vẫn giữ giá trị đã chọn.

**Mong muốn:** «Xóa bộ lọc» reset toàn bộ bộ lọc — tiêu đề trống và mọi droplist/khoảng thời gian về mặc định (Tất cả / trống).

**Ghi chú đo:** 3 tab danh sách («Báo cáo đến», «Báo cáo đi», «Tra cứu báo cáo») — từ khóa + droplist reset OK. Chỉ tab «Tự lập báo cáo» FAIL.

**Evidence:**
- `defects/evidence/L-79-reports-clear-filter-tabs/20261207081734/shots/02-Tự lập báo cáo-filled.png`
- `defects/evidence/L-79-reports-clear-filter-tabs/20261207081734/shots/02-Tự lập báo cáo-after.png`
- `defects/evidence/L-79-reports-clear-filter-tabs/20261207081734/report.json`

---

## L-80 · Import Excel: file vượt mốc 200 MB hiện trang 400 chung

**Nguồn:** QA yêu cầu log bug ngày 11/12/2026 · case `TC_IMP_094` · lượt `results/import-excel/20261211-W2-lan2/`  
**Mức độ:** QA chưa chọn  
**Môi trường:** https://ubmattran-caobang.ddns.net · tài khoản `admin`

**Màn hình:** `/admin/Petitions/Import`

**Các bước thực hiện:**
1. Đăng nhập tài khoản `admin`.
2. Mở màn Import từ Excel.
3. Chọn file `TC_IMP_094.xlsx`, dung lượng đo được 209715201 byte, lớn hơn 1 byte so với mốc 200 × 1024 × 1024.
4. Bấm kiểm tra xem trước.

**Thực tế:** Hệ thống chuyển sang trang lỗi «400» với câu «Không thể hoàn tất yêu cầu lúc này.» Không tạo hồ sơ.

**Mong muốn:** Khi từ chối file quá dung lượng, thông báo phải rõ lý do file vượt giới hạn. Không đưa người dùng sang trang lỗi 400 chung.

**Case:** `TC_IMP_094` · **Chạy lại:** import lại file lớn hơn 1 byte so với mốc 200 MB theo MiB trên `/admin/Petitions/Import`.

**Evidence:** `results/import-excel/20261211-W2-lan2/TC_IMP_094-xem-truoc.png`

**Recheck 2026-12-14:** **VERIFIED** case gốc `TC_IMP_094` — PASS **3/3**. File đo lại 209715201 byte. Không còn trang 400. Popup «File Excel vượt quá dung lượng cho phép (tối đa 200 MB)», ở lại `/admin/Petitions/Import`. Chứng nhân `TC_IMP_027` vẫn lưu được 1 hồ sơ rồi đã dọn. Báo cáo: `results/import-excel/20261214-recheck-L80/RECHECK.md`. **Chưa xoá mục** — chờ QA xác nhận đóng #9199 / duyệt regression.

**ADO:** [#9199](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9199)  
**AreaPath:** `Portal\CitizenVoice`

---

## L-82 · Import Excel: đơn vị xã Nguyên Bình hiện hộp thoại lỗi chung

**Nguồn:** QA yêu cầu log bug ngày 11/12/2026 · case `TC_IMP_557` · lượt `results/import-excel/20261211-W6/`  
**Mức độ:** QA chưa chọn  
**Môi trường:** https://ubmattran-caobang.ddns.net · tài khoản `admin`

**Màn hình:** `/admin/Petitions/Import`

**Các bước thực hiện:**
1. Đăng nhập tài khoản `admin`.
2. Mở màn Import từ Excel.
3. Chọn file một dòng, tình trạng «Đã giao sở/ngành», đơn vị xử lý chính «Ủy ban MTTQ Việt Nam Xã Nguyên Bình».
4. Bấm kiểm tra xem trước.

**Thực tế:** Hiện hộp thoại «Một lỗi đã xảy ra» và «Chi tiết lỗi không được gửi bởi máy chủ». Không tạo hồ sơ.

**Mong muốn:** Nếu đơn vị không được nhận, hệ thống báo lý do cụ thể bằng tiếng Việt. Không hiện hộp thoại lỗi chung không có chi tiết.

**Case:** `TC_IMP_557`

**Evidence:** `results/import-excel/20261211-W6/TC_IMP_557-xem-truoc.png`

**ADO:** [#9201](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9201)  
**AreaPath:** `Portal\CitizenVoice`

---

## L-83 · Import Excel: file bị từ chối hiện thông báo tiếng Anh

**Nguồn:** QA yêu cầu log bug ngày 11/12/2026 · case `TC_IMP_090` · lượt `results/import-excel/20261211-W2-lan2/`  
**Mức độ:** QA chưa chọn  
**Môi trường:** https://ubmattran-caobang.ddns.net · tài khoản `admin`

**Màn hình:** `/admin/Petitions/Import`

**Các bước thực hiện:**
1. Đăng nhập tài khoản `admin`.
2. Mở màn Import từ Excel.
3. Chọn file bị hệ thống từ chối, ví dụ file khoảng 1 MB.
4. Bấm kiểm tra xem trước.

**Thực tế:** Hiện thông báo tiếng Anh «File contains corrupted data.» Không tạo hồ sơ.

**Mong muốn:** Thông báo từ chối file phải bằng tiếng Việt.

**Case:** `TC_IMP_090`, cùng câu này ở `TC_IMP_018`, `TC_IMP_020`, `TC_IMP_021`, `TC_IMP_091`, `TC_IMP_092`, `TC_IMP_093`, `TC_IMP_095`, `TC_IMP_096`, `TC_IMP_097`, `TC_IMP_690`.

**Evidence:** `results/import-excel/20261211-W2-lan2/TC_IMP_090-xem-truoc.png`

**ADO:** [#9202](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9202)  
**AreaPath:** `Portal\CitizenVoice`

---

## L-84 · Hoàn thành phối hợp mức 25% bị lỗi 409, thẻ không chuyển sang Hoàn thành

**Nguồn:** QA yêu cầu log bug ngày 11/12/2026 · case `INT04_0000035` · lượt `results/hoso/202612111201-hoan-thanh-phoi-hop/`  
**Mức độ:** QA chưa chọn  
**Môi trường:** https://ubmattran-caobang.ddns.net · tài khoản đơn vị Ban dân chủ MTTQ tỉnh Cao Bằng

**Màn hình:** Chi tiết hồ sơ → cập nhật tiến độ phối hợp

**Các bước thực hiện:**
1. Đăng nhập tài khoản đơn vị phối hợp Ban dân chủ MTTQ tỉnh Cao Bằng.
2. Mở hồ sơ đang được giao phối hợp.
3. Chọn mức 25%, nhập kết quả, bấm Hoàn thành rồi Đồng ý.

**Thực tế:** Máy chủ trả HTTP 409. Trang hiện «Không thực hiện được thao tác. Vui lòng thử lại.» và «409 Không thể hoàn tất yêu cầu lúc này.» Thẻ không chuyển sang Hoàn thành. Hồ sơ đo `KN-20261211-46156620` đã được dọn sau case.

**Mong muốn:** Sau khi chọn mức 25% và xác nhận Hoàn thành, thẻ phối hợp hiện Hoàn thành và lưu tiến độ 25%.

**Case:** `INT04_0000035:Ban dân chủ MTTQ tỉnh Cao Bằng:25`

**Evidence:** `results/hoso/202612111201-hoan-thanh-phoi-hop/results.jsonl` và ảnh danh sách sau case.

**ADO:** [#9203](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9203)  
**AreaPath:** `Portal\CitizenVoice`

---

## L-85 · Import Excel: file 1000 dòng hợp lệ không lưu được

**Nguồn:** QA yêu cầu log bug ngày 11/12/2026 · case `TC_IMP_794` · lượt `results/import-excel/20261211-W1-794c/`  
**Mức độ:** QA chưa chọn  
**Môi trường:** https://ubmattran-caobang.ddns.net · tài khoản `admin`

**Màn hình:** `/admin/Petitions/Import`

**Các bước thực hiện:**
1. Đăng nhập tài khoản `admin`.
2. Mở màn Import từ Excel.
3. Chọn file `HoSo_Import_1000rows.xlsx`.
4. Bấm kiểm tra xem trước, rồi Lưu vào hệ thống và Đồng ý.

**Thực tế:** Xem trước báo «Tổng 1000 dòng — hợp lệ 1000 — lỗi 0». Sau khi lưu, màn hình hiện thông báo tiếng Anh: «The database operation was expected to affect 1 row(s), but actually affected 0 row(s); data may have been modified or deleted since entities were loaded.» Không tạo hồ sơ nào.

**Mong muốn:** File 1000 dòng hợp lệ lưu được và tạo đủ hồ sơ từ các dòng hợp lệ. Theo case, đề xuất là tạo đủ 1000 hồ sơ nếu không vượt giới hạn khác.

**Case:** `TC_IMP_794`

**Evidence:** `results/import-excel/20261211-W1-794c/TC_IMP_794-luu.png`

**ADO:** [#9204](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9204)  
**AreaPath:** `Portal\CitizenVoice`

---

## L-86 · Import Excel: mẫu UAT còn lĩnh vực «a - a» và «aaa - aaa»

**Nguồn:** QA yêu cầu log bug ngày 11/12/2026 · case `TC_IMP_004` · lượt `results/import-excel/20261211-W0/`  
**Mức độ:** QA chưa chọn  
**Môi trường:** https://ubmattran-caobang.ddns.net · tài khoản `admin`

**Màn hình:** `/admin/Petitions/Import`

**Các bước thực hiện:**
1. Đăng nhập tài khoản `admin`.
2. Mở màn Import từ Excel.
3. Tải mẫu Excel.
4. Đọc danh mục lĩnh vực trên sheet `DanhMuc`.

**Thực tế:** Mẫu tải từ UAT có lĩnh vực «a - a» và «aaa - aaa», cùng các lĩnh vực từ «LV00 - Chưa phân loại» đến «LV16 - Khác».

**Mong muốn:** Mẫu phát hành không được chứa lĩnh vực «a - a». Hai giá trị «a - a» và «aaa - aaa» trên UAT cần được dọn trước khi phát hành.

**Cập nhật 15/12/2026:** Đo lại `TC_IMP_676` — sheet DanhMuc trên mẫu tải **không còn** «a - a» / «aaa - aaa» (PASS mẫu). QA: hai giá trị vẫn còn trong danh sách lĩnh vực đang hoạt động — xóa khỏi danh mục là được. L-86 giữ đến khi danh mục được dọn.

**Case:** `TC_IMP_004`

**Evidence:** `results/import-excel/20261211-W0/mau-tai-w0.xlsx` · mẫu sạch 15/12: `results/import-excel/20261215-mot-dong-con-lai/mau-tai-676.xlsx`

**ADO:** [#9205](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9205)  
**AreaPath:** `Portal\CitizenVoice`

---

## L-87 · Import Excel: đơn vị «Sở Tài chính Cao Bằng» bị từ chối

**Nguồn:** QA yêu cầu log bug ngày 11/12/2026 · case `TC_IMP_677` · lượt `results/import-excel/20261211-W6/`  
**Mức độ:** QA chưa chọn  
**Môi trường:** https://ubmattran-caobang.ddns.net · tài khoản `admin`

**Màn hình:** `/admin/Petitions/Import`

**Các bước thực hiện:**
1. Đăng nhập tài khoản `admin`.
2. Mở màn Import từ Excel.
3. Chọn file một dòng, tình trạng «Đã giao sở/ngành», đơn vị xử lý chính «Sở Tài chính Cao Bằng».
4. Bấm kiểm tra xem trước.

**Thực tế:** Xem trước báo «Tổng 1 dòng — hợp lệ 0 — lỗi 1». Dòng bị từ chối với thông báo «Không tìm thấy đơn vị xử lý chính» và «Thiếu đơn vị xử lý chính». Không tạo hồ sơ.

**Mong muốn:** QA yêu cầu ghi nhận việc từ chối tên «Sở Tài chính Cao Bằng». Thông báo cần nêu đúng tên đơn vị không khớp danh mục.

**Case:** `TC_IMP_677`

**Evidence:** `results/import-excel/20261211-W6/TC_IMP_677-xem-truoc.png`

**ADO:** [#9206](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9206)  
**AreaPath:** `Portal\CitizenVoice`

---

## L-89 · Chi tiết hồ sơ: chuyển xử lý chính hồ sơ đã bị xóa ở phiên khác báo không tìm thấy thực thể Petition theo id

**Nguồn:** QA yêu cầu log bug ngày 11/12/2026 · quan sát thủ công trên popup «Chuyển xử lý chính»  
**Mức độ:** QA chưa chọn  
**Phân loại:** Application Bug (thông báo / hồ sơ đã xóa)  
**Môi trường:** https://ubmattran-caobang.ddns.net

**Màn hình:** Chi tiết hồ sơ → popup «Chuyển xử lý chính»

**Các bước thực hiện:**
1. Đăng nhập tài khoản có quyền xử lý hồ sơ.
2. Mở Chi tiết một hồ sơ đang hiện nút «Chuyển xử lý chính». Ghi lại mã hồ sơ.
3. Giữ nguyên màn Chi tiết hồ sơ này ở phiên hoặc tab thứ nhất.
4. Ở phiên hoặc màn hình khác, xóa cùng hồ sơ đó. Xác nhận hồ sơ đã bị xóa thành công.
5. Quay lại phiên thứ nhất, trên popup «Chuyển xử lý chính» thực hiện chuyển xử lý chính.
6. Đọc thông báo hiện ra sau khi xác nhận chuyển.

**Thực tế:** Khi xác nhận chuyển xử lý chính trên hồ sơ đã bị xóa ở phiên hoặc màn hình khác, popup báo không tìm thấy thực thể Petition theo id (GUID). Hệ thống không báo «Hồ sơ đã bị xóa» và không chặn thao tác bằng thông báo nghiệp vụ tương ứng.

**Mong muốn:** Hệ thống không thực hiện chuyển xử lý chính trên hồ sơ đã bị xóa. Hệ thống chặn thao tác và báo rõ bằng ngôn ngữ nghiệp vụ, ví dụ «Hồ sơ đã bị xóa». Thông báo không lộ tên thực thể Petition hay GUID của hồ sơ.

**Evidence:** Quan sát QA ngày 11/12/2026. Chưa có ảnh popup, mã hồ sơ và GUID cụ thể trong lần ghi này.

**ADO:** [#9208](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9208)  
**AreaPath:** `Portal\CitizenVoice`

---

## L-90 · Import Excel: file 999 dòng hợp lệ không lưu được

**Nguồn:** QA yêu cầu log bug ngày 11/12/2026 · case `TC_IMP_793` · lượt `results/import-excel/20261211-W10/`  
**Mức độ:** QA chưa chọn  
**Môi trường:** https://ubmattran-caobang.ddns.net · tài khoản `admin`

**Màn hình:** `/admin/Petitions/Import`

**Các bước thực hiện:**
1. Đăng nhập tài khoản `admin`.
2. Mở màn Import từ Excel.
3. Chọn file `HoSo_Import_999rows.xlsx`.
4. Bấm kiểm tra xem trước, rồi Lưu vào hệ thống và Đồng ý.

**Thực tế:** Xem trước báo «Tổng 999 dòng — hợp lệ 999 — lỗi 0». Sau khi lưu, màn hình hiện thông báo tiếng Anh: «The database operation was expected to affect 1 row(s), but actually affected 0 row(s); data may have been modified or deleted since entities were loaded.» Không tạo hồ sơ nào.

**Mong muốn:** File 999 dòng hợp lệ lưu được và tạo hồ sơ từ các dòng hợp lệ. Thông báo lỗi, nếu có, phải bằng tiếng Việt.

**Case:** `TC_IMP_793`

**Evidence:** `results/import-excel/20261211-W10/TC_IMP_793-luu.png`

**ADO:** [#9210](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9210)  
**AreaPath:** `Portal\CitizenVoice`

---

## L-91 · Import Excel: mã NEW ở cột tình trạng được nhận rồi lưu lỗi tiếng Anh

**Nguồn:** QA yêu cầu log bug ngày 11/12/2026 · case `TC_IMP_669` · lượt `results/import-excel/20261211-W6/`  
**Mức độ:** QA chưa chọn  
**Môi trường:** https://ubmattran-caobang.ddns.net · tài khoản `admin`

**Màn hình:** `/admin/Petitions/Import`

**Các bước thực hiện:**
1. Đăng nhập tài khoản `admin`.
2. Mở màn Import từ Excel.
3. Chọn file một dòng, cột «Tình trạng import» ghi mã `NEW`. Các cột khác giống dòng hợp lệ «Mới tiếp nhận».
4. Bấm kiểm tra xem trước, rồi Lưu vào hệ thống và Đồng ý.

**Thực tế:** Xem trước báo «Tổng 1 dòng — hợp lệ 1 — lỗi 0». Sau khi lưu, màn hình hiện thông báo tiếng Anh: «The database operation was expected to affect 1 row(s), but actually affected 0 row(s); data may have been modified or deleted since entities were loaded.» Không tạo hồ sơ.

**Mong muốn:** Nếu mã `NEW` không phải tình trạng hợp lệ, dòng phải bị từ chối ở bước xem trước bằng thông báo tiếng Việt. Nếu mã được nhận, lưu phải tạo được hồ sơ hoặc báo lỗi tiếng Việt. Không hiện thông báo kỹ thuật tiếng Anh.

**Case:** `TC_IMP_669`

**Evidence:** `results/import-excel/20261211-W6/TC_IMP_669-luu.png`

**ADO:** [#9212](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9212)  
**AreaPath:** `Portal\CitizenVoice`

---

## L-92 · Import Excel: file 10000 dòng bị từ chối vì vượt quá số dòng cho phép

**Nguồn:** QA yêu cầu log bug ngày 11/12/2026 nếu không trùng bug đã log · case `TC_IMP_799` · lượt `results/import-excel/20261211-check-lai-dot-4/`  
**Mức độ:** QA chưa chọn  
**Môi trường:** https://ubmattran-caobang.ddns.net · tài khoản `admin`

**Màn hình:** `/admin/Petitions/Import`

**Các bước thực hiện:**
1. Đăng nhập tài khoản `admin`.
2. Mở màn Import từ Excel.
3. Chọn file `TC_IMP_799.xlsx` gồm 10000 dòng hợp lệ.
4. Bấm kiểm tra xem trước.

**Thực tế:** Hệ thống từ chối file và hiện «Vượt quá số dòng cho phép.» Không tạo hồ sơ. Lượt chạy trước dùng nhầm file 1000 dòng, hiện thông báo tiếng Anh về xung đột dữ liệu; hiện tượng đó trùng L-85.

**Mong muốn:** QA chốt giới hạn là 1000 dòng. Khi file vượt giới hạn, thông báo phải bằng tiếng Việt.

**Case:** `TC_IMP_799`

**Evidence:** `results/import-excel/20261211-check-lai-dot-4/TC_IMP_799-xem-truoc.png`

**ADO:** [#9213](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9213)  
**AreaPath:** `Portal\CitizenVoice`

---

## L-93 · Import Excel: ngày nộp kết quả sớm hơn ngày tiếp nhận vẫn được lưu

**Nguồn:** QA yêu cầu log bug ngày 11/12/2026 · case `TC_IMP_345` · lượt `results/import-excel/20261211-345-co-don-vi/`  
**Mức độ:** QA chưa chọn  
**Môi trường:** https://ubmattran-caobang.ddns.net · tài khoản `admin`

**Màn hình:** `/admin/Petitions/Import`

**Các bước thực hiện:**
1. Đăng nhập tài khoản `admin`.
2. Mở màn Import từ Excel.
3. Chọn file một dòng, tình trạng «Đã giải quyết tại xã/phường», ngày tiếp nhận 2026-05-10, ngày nộp kết quả 2026-04-10, đơn vị xử lý chính «Ủy ban MTTQ Việt Nam Phường Thục Phán».
4. Bấm kiểm tra xem trước, rồi Lưu vào hệ thống và Đồng ý.

**Thực tế:** Xem trước báo «Tổng 1 dòng — hợp lệ 1 — lỗi 0». Hệ thống lưu 1 hồ sơ `KN-20261211-137D83C8`. Ngày tiếp nhận lưu 2026-05-10, ngày nộp kết quả lưu 2026-04-10. Không có thông báo từ chối vì ngày nộp kết quả sớm hơn ngày tiếp nhận. Hồ sơ đã được dọn sau case.

**Mong muốn:** Theo đề xuất câu 9 của case, dòng bị từ chối vì ngày nộp kết quả nhỏ hơn ngày tiếp nhận. Không tạo hồ sơ với ngày nộp kết quả sớm hơn ngày tiếp nhận.

**Case:** `TC_IMP_345`

**Evidence:** `results/import-excel/20261211-345-co-don-vi/TC_IMP_345-xem-truoc.png` · `results/import-excel/20261211-345-co-don-vi/TC_IMP_345-luu.png`

**ADO:** [#9215](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9215)  
**AreaPath:** `Portal\CitizenVoice`

---

## L-95 · Import Excel: ngày nộp kết quả ở tương lai vẫn được lưu

**Nguồn:** QA xác nhận bug ngày 15/12/2026 · case `TC_IMP_348` · lượt `results/import-excel/20261215-mot-dong-con-lai/`  
**Mức độ:** QA chưa chọn  
**Môi trường:** https://ubmattran-caobang.ddns.net · tài khoản `admin`

**Màn hình:** `/admin/Petitions/Import`

**Các bước thực hiện:**
1. Đăng nhập tài khoản `admin`.
2. Mở màn Import từ Excel.
3. Chọn file một dòng, tình trạng «Đã giải quyết tại xã/phường», ngày tiếp nhận 2026-04-10, ngày nộp kết quả 2026-12-31, đơn vị xử lý chính «Ủy ban MTTQ Việt Nam Phường Thục Phán».
4. Bấm kiểm tra xem trước, rồi Lưu vào hệ thống và Đồng ý.

**Thực tế:** Xem trước báo «Tổng 1 dòng — hợp lệ 1 — lỗi 0». Hệ thống lưu 1 hồ sơ `KN-20261215-8339208B`. Ngày tiếp nhận lưu 2026-04-10, ngày nộp kết quả 2026-12-31 (sau ngày chạy test 15/12/2026). Không có thông báo từ chối vì ngày nộp kết quả ở tương lai. Hồ sơ đã được dọn sau case (remain=0).

**Mong muốn:** Dòng bị từ chối khi ngày nộp kết quả lớn hơn ngày hiện tại (hoặc lớn hơn ngày tiếp nhận theo quy tắc nghiệp vụ đã chốt). Không tạo hồ sơ với ngày nộp kết quả ở tương lai.

**Case:** `TC_IMP_348`

**Evidence:** `results/import-excel/20261215-mot-dong-con-lai/TC_IMP_348-xem-truoc.png` · `results/import-excel/20261215-mot-dong-con-lai/TC_IMP_348-luu.png`

**ADO:** [#9258](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9258)  
**AreaPath:** `Portal\CitizenVoice`

**Liên quan:** CreateManual cùng ngày — form không có ô «Ngày nộp kết quả»; ngày kết quả API = Ngày tiếp nhận. Đo CreateManual chấp nhận ngày tiếp nhận tương lai trên hồ sơ đã giải quyết → **L-96**.

---

## L-96 · CreateManual: hồ sơ đã giải quyết chấp nhận ngày tiếp nhận ở tương lai

**Nguồn:** QA yêu cầu đo và log trước đóng dự án 15/12/2026 · lượt `results/import-excel/20261215-createmanual-ngay-nop-tuong-lai/`  
**Mức độ:** QA chưa chọn  
**Môi trường:** https://ubmattran-caobang.ddns.net · tài khoản `admin`

**Màn hình:** `/admin/Petitions/CreateManual`

**Các bước thực hiện:**
1. Đăng nhập tài khoản `admin`.
2. Mở CreateManual, chọn cấp xã/phường, địa bàn Phường Thục Phán.
3. Chọn tình trạng «Đã giải quyết tại xã/phường», đơn vị xử lý chính «Ủy ban MTTQ Việt Nam Phường Thục Phán».
4. Đặt Ngày tiếp nhận = 31/12/2026, nhập nội dung kết quả, bấm Lưu.

**Thực tế:** Lưu thành công `KN-20261215-D933CF5C`. Trạng thái «Đã xử lý, chờ công khai» (`PUBLIC_DONE`), bước B5M. API `receivedAt=2026-12-31T00:00:00Z`, `processingResults[0].submittedAt=2026-12-31T00:00:00Z`. Form CreateManual không có ô «Ngày nộp kết quả» riêng. Không có thông báo từ chối ngày tương lai. Đã soft-delete, remain marker = 0.

**Mong muốn:** Không cho tạo hồ sơ đã giải quyết / đã xử lý với ngày tiếp nhận (và ngày kết quả gắn theo) ở tương lai. Báo lỗi rõ trên form.

**Case:** CreateManual đối chứng L-95 / TC_IMP_348

**Evidence:** `results/import-excel/20261215-createmanual-ngay-nop-tuong-lai/07-chi-tiet-future-http.png` · `petition-api-future-http.json` · `REPORT-FUTURE-HTTP.md`

**ADO:** [#9259](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9259)  
**AreaPath:** `Portal\CitizenVoice`

---

## L-97 · CreateManual: cấp Tỉnh — droplist «Đơn vị xử lý chính» thiếu đơn vị

**Nguồn:** QA (Phuong) 2026-12-16 · ảnh `defects/evidence-L97-createmanual-don-vi-xu-ly-chinh-20261216.png` (Downloads `Screenshot 2026-12-16 112640.png`) · ghi chú chat «thiếu đơn vị»  
**Mức độ:** QA chưa chọn  
**Môi trường:** https://ubmattran-caobang.ddns.net · CreateManual

**Màn hình:** `/admin/Petitions/CreateManual`

**Các bước thực hiện:**
1. Đăng nhập tài khoản có quyền CreateManual.
2. Mở **Thêm hồ sơ thủ công**.
3. Chọn **Cấp xử lý** = **Tỉnh**.
4. Mở droplist **Đơn vị xử lý chính** (ô có tìm «Tìm…»).

**Thực tế:** Droplist mở nhưng **thiếu đơn vị** cần chọn khi cấp Tỉnh. Trên ảnh đo, danh sách đang hiện chủ yếu các **Ủy ban MTTQ Việt Nam** cấp xã/phường (vd Phường Thục Phán, Phường Sông Hiến, …) — không đủ tập đơn vị cấp tỉnh (Ban dân chủ / MTTQ tỉnh / HĐND / UBND / sở-ban-ngành tùy cấu hình).

**Mong muốn:** Khi **Cấp xử lý = Tỉnh**, droplist «Đơn vị xử lý chính» liệt kê đủ đơn vị hợp lệ theo cấp tỉnh (lọc đúng cấp), không thiếu đơn vị nghiệp vụ cần chọn.

**Evidence:** `defects/evidence-L97-createmanual-don-vi-xu-ly-chinh-20261216.png`

**ADO:** [#9280](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9280)  
**AreaPath:** `Portal\CitizenVoice`  
**Ghi chú trùng gần:** #9270 là droplist **Đơn vị phối hợp** (khác ô) — giữ bug mới cho **Đơn vị xử lý chính** cấp Tỉnh.

---

## L-98 · Cấp tỉnh: cổng tiếp nhận đầu vẫn Ban dân chủ — phải MTTQ xã trước

**Nguồn:** QA (Phuong) 2026-12-16 · D-39 · tái hiện CreateManual cấp Tỉnh · `results/luong-moi/20261216-tai-hien-q188/` · `20261216-buoc-tiep-nhan/`  
**Mức độ:** QA chưa chọn  
**Môi trường:** https://ubmattran-caobang.ddns.net

**Màn hình / luồng:** CreateManual cấp Tỉnh · QT_TINH

**Các bước thực hiện:**
1. Đăng nhập tài khoản có CreateManual.
2. Tạo hồ sơ thủ công, chọn **Cấp xử lý = Tỉnh**.
3. Để trống «Đơn vị xử lý chính».
4. Lưu và xem đơn vị đang giữ + bước hiện tại.

**Thực tế:** Hồ sơ vào **Ban dân chủ MTTQ tỉnh Cao Bằng**, bước **B1**. Cấu hình QT_TINH draft vẫn Ban đầu → MTTQ tỉnh.

**Mong muốn:** Theo luồng mới (D-39): cấp tỉnh **xuống MTTQ xã trước**, rồi Ban dân chủ → HĐND → UBND → sở.

**Evidence:** `results/luong-moi/20261216-tai-hien-q188/` · `results/luong-moi/20261216-buoc-tiep-nhan/` · `testcases/luong-moi/discover-qt-20261216.json`

**ADO:** [#9285](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9285) · assign **Huy Hoàng Phạm**  
**AreaPath:** `Portal\CitizenVoice`  
**Liên quan:** Q-MTTQ-188 · khác L-97 (droplist đơn vị xử lý chính).

---
