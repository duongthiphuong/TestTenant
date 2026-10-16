# Lỗi còn tồn tại — HKG (Họp không giấy)

Môi trường: `https://hopkhonggiay.ddns.net` (stag)
Kiểm lần cuối L-06/L-07: **2026-10-16** (không recheck lại L-01–L-05) · ADO: eCabinet (`bpn25106/eCabinet`, team `eCabinet Team`)

> File này **chỉ chứa lỗi hiện còn**. Lỗi đã vá → xoá khỏi đây. Đây là **sổ gốc** (`H-04`);
> ADO là nơi dev nhận việc. Trạng thái hai bên lệch nhau thì file này đúng.
> Mỗi mục kèm link ngược dạng `/_sprints/taskboard/…?workitem=<id>` khi đã gắn Iteration.

---

### L-01 · Quản trị phiên — Duyệt / Từ chối tài liệu không có hiệu lực — **CAO**

**Luật:** E-05 Application Bug · H-02 QA xác nhận 2026-09-03

**Tái hiện:**
1. Đăng nhập `admin_A` trên `https://hopkhonggiay.ddns.net`
2. Mở `/meetings` · tìm phiên `QA_QC2`
3. Bấm nút **Quản trị** (bánh răng) trên dòng phiên
4. Tab **Tài liệu**
5. Tick dòng tiêu đề trên lưới · bấm **Duyệt** — quan sát toast / counters / trạng thái
6. Tick lại · bấm **Từ chối** · nhập lý do · **Xác nhận** — quan sát

**Mong đợi:** Duyệt/Từ chối cập nhật trạng thái tài liệu; có toast; counters Tổng / Chờ duyệt / Đã duyệt / Từ chối khớp số dòng thật.

**Thực tế:**
- Counters **Tổng: 0** nhưng lưới còn dòng ghost tiêu đề `QA_QC2` (cột khác trống)
- **Duyệt** đứng im (không toast, không đổi counters/trạng thái) — probe 2026-09-03
- **Từ chối** (theo QA): nhập lý do → xác nhận chỉ **đóng popup**, không đổi trạng thái tài liệu

**Case:** `HKG-ADMIN-DOC-APPROVE` · **Evidence:** `results/probe-duyet-tuchoi-2026-09-03T04-54-20/` · **Chạy lại:** `node projects/HKG/_probe_duyet_tuchoi.js`

**ADO:** #7981 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet/Features/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=7981

**Recheck 2026-10-06:** `BLOCKED` — hệ đã deploy FE mới (iMeeting, `/auth/login`), phiên `QA_QC2` không còn; chưa kết luận được fix. Evidence: `results/recheck-7981-7982-precheck-2026-10-06T04-55-42/RESULT.md`

---

### L-02 · Chủ trì Bắt đầu phiên họp thất bại — badge vẫn Công bố — **CAO**

**Luật:** E-05 Application Bug · H-02 QA yêu cầu chạy lại sau cấp quyền 2026-09-03

**Tái hiện:** 1) Login chu_tri · 2) Trang chủ mở QA_QC2 · 3) Tham gia phiên họp · 4) Bấm Bắt đầu phiên họp

**Mong đợi:** Đang diễn ra (D-08)

**Thực tế:** Toast «Bắt đầu phiên họp thất bại»; vẫn Công bố

**Case:** `HKG_SM_08` · **Chạy lại:** `node projects/HKG/run-sm08-join.js`

**ADO:** #7982 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet/Features/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=7982

**Recheck 2026-10-06:** `BLOCKED` — `chu_tri` báo sai mật khẩu trên hệ mới, `QA_QC2` không còn; chưa kết luận được fix. Lượt «PASS» 2026-09-17 không hợp lệ (đọc nhầm badge có sẵn). Evidence: `results/recheck-7981-7982-precheck-2026-10-06T04-55-42/RESULT.md`

**Quan sát 2026-10-06 (khảo sát UI, KHÔNG phải recheck):** trên `QA-AUTOTEST-FIX-QC2` (Công bố), `chu_tri` Xác nhận tham gia → Tham gia phiên họp → Bắt đầu phiên họp → badge **Đang diễn ra** — 1 lượt, chưa có chứng nhân / lặp 3 lần (`verify-bug`) → **chưa** đổi trạng thái mục này. Evidence: `results/survey-participant-2026-10-06T07-53-59/shots/B-chu_tri-3-start.png`

---

### L-03 · Sơ đồ chỗ ngồi — Chọn sơ đồ + Xác nhận không áp dụng — **CAO**

**Luật:** E-05 Application Bug · H-02 QA xác nhận 2026-09-03

**Tái hiện:**
1. Đăng nhập `admin_A` · mở phiên (vd `QA-AUTOTEST-REG-F01-life-20260828`) → **Chỉnh sửa**
2. Mở **Sắp xếp chỗ ngồi** / **Chọn sơ đồ phòng họp**
3. Trong popup: tick sơ đồ (đã upload/gắn phòng) → **Xác nhận**
4. Quan sát vùng sắp xếp chỗ ngồi và nút **Chọn tất cả**

**Mong đợi:** Sơ đồ đã chọn hiển thị trên vùng sắp xếp; **Chọn tất cả** enable để xếp chỗ.

**Thực tế:** Sau Xác nhận vẫn «**Chưa có sơ đồ nào được chọn**»; **Chọn tất cả** vẫn disabled.

**Case:** `HKG_REG_220` (+ nhóm seating) · **Evidence:** `results/probe-sodo-confirm-2026-09-03T10-06-09/` · **Chạy lại:** `node projects/HKG/probe-sodo-confirm.js`

**ADO:** #7985 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet/Features/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=7985

---

### L-04 · API meeting-config trả toàn bộ dữ liệu phiên cho người không được mời (IDOR) — **NGHIÊM TRỌNG**

**Luật:** E-05 Application Bug · H-02 QA xác nhận 2026-10-14

**Tái hiện:**
1. Đăng nhập tài khoản không có tên trong phiên họp (vd: `nguoi_uy_quyen`, `nguoi_duyet_tl` chưa được mời).
2. Gửi request `GET /api/meeting-config/{id}` với `id` của phiên họp đang Công bố hoặc Đang diễn ra.
3. Quan sát mã phản hồi HTTP và dữ liệu trả về.

**Mong đợi:** HTTP 403 Forbidden hoặc 404 Not Found (chặn người ngoài xem dữ liệu phiên).

**Thực tế:** Endpoint trả về **HTTP 200 OK** kèm đầy đủ: tiêu đề phiên, thời gian, danh sách thành viên tham gia, danh mục tài liệu và nội dung phiên họp (trong khi giao diện UI chặn đúng).

**Case:** `HKG_MC_14`, `HKG_DHP_08` · **Evidence:** `results/wave3-ALL-BATCH-REPORT.md`, `projects/HKG/probe-w3-idor.js`

**ADO:** Chờ QA log ADO

---

### L-05 · Màn hình chờ — Danh sách «Cá nhân có thể ủy quyền» chứa chính người đang ủy quyền — **TRUNG BÌNH**

**Luật:** E-05 Application Bug · H-02 QA xác nhận 2026-10-14

**Tái hiện:**
1. Đăng nhập tài khoản thành viên tham gia phiên (vd: `thanh_vien`).
2. Mở màn hình chờ phiên họp Công bố (`/admin/meetings/scheduler` hoặc trang chủ).
3. Bấm **Ủy quyền thay mặt**.
4. Quan sát danh sách người dùng hiển thị trong bảng «Danh sách cá nhân/đơn vị có thể ủy quyền».

**Mong đợi:** Danh sách chỉ hiển thị các cá nhân/đơn vị hợp lệ khác trong đơn vị; không hiển thị chính người đang thực hiện ủy quyền.

**Thực tế:** Bảng hiển thị chính người đang ủy quyền (tài khoản `thanh_vien` thấy dòng «QA-AUTOTEST Thành viên») và cho phép tick chọn.

**Case:** `HKG_UQ_06` · **Evidence:** `results/wave3-ALL-BATCH-REPORT.md`, `results/wave3-uq-*/evidence/HKG_UQ_02`

**ADO:** Chờ QA log ADO

---

### L-06 · [Quản trị phiên] Lý do từ chối tài liệu không cắt khoảng trắng đầu/cuối

**Luật:** E-05 Application Bug · QA cho phép log nếu còn FAIL ngày 16/10/2026.

**Tái hiện:**
1. Đăng nhập admin_A, dựng phiên Công bố có tài liệu Chờ duyệt (fixture QA-AUTOTEST, dọn sau case).
2. Đăng nhập chu_tri, mở Quản trị phiên → Tài liệu, chọn tài liệu → Từ chối.
3. Nhập 2 dấu cách + lý do QA có dấu + 2 dấu cách, bấm Từ chối.
4. Đọc trạng thái và lý do trong phản hồi API; đối chiếu chuỗi đã trim.

**Mong đợi:** Cắt khoảng trắng đầu/cuối lý do trước khi lưu; nội dung lưu bằng chuỗi đã trim. Nguồn: Test report Quản trị phiên họp.xlsx, sheet Tài liệu, dòng 106 (QTPH R106).

**Thực tế:** Sau Từ chối, tài liệu chuyển Bị từ chối; API đọc lại lý do "  QA-AUTOTEST QTP_51 202610161453 thiếu chữ ký  ", vẫn còn hai dấu cách mỗi đầu.

**Phép đo:** https://hopkhonggiay.ddns.net · c60b21a · 2026-10-16T07:53:16.309Z · alias chu_tri.

**Case / kiểm tra:** HKG_QTP_51 · **Bằng chứng:** results/w4-qtp-a-2026-10-16T07-53-16/BATCH-REPORT.md.

**Giới hạn:** Vế lưu lý do tái hiện; chưa khẳng định vế hiển thị lý do ở mọi vai. Bằng chứng hiện có ảnh và giá trị API; chưa có video/Playwright trace.

**ADO:** BLOCKED — PAT hết hạn, HTTP 401; chưa kiểm tra trùng, chưa tạo work item. Chờ cập nhật credential cục bộ; không có ID/link ADO để điền.

### L-07 · [QL lịch đơn vị] Lấy danh sách người quản lý có thể thêm trả HTTP 500

**Luật:** E-05 Application Bug · QA cho phép log nếu còn FAIL ngày 16/10/2026.

**Tái hiện:**
1. Đăng nhập admin_A → QL lịch đơn vị (/admin/organization-unit-calendar-managers).
2. Chọn đơn vị Phòng Công nghệ thông tin → Thêm người quản lý.
3. Quan sát request GET /api/identity/organization-units/calendarManagers/availableUsers với id đơn vị hợp lệ, filter rỗng, maxResultCount=1000.
4. Nhập từ khóa QA-AUTOTEST trong popup Chọn người quản lý lịch rồi Enter; quan sát HTTP 500. Không bấm Đồng ý, không thay đổi danh sách quản lý.

**Mong đợi:** Mở Thêm người quản lý cho đơn vị hợp lệ: danh sách ứng viên tải thành công, không có HTTP 500.

**Thực tế:** API đơn vị và danh sách quản lý đối chứng HTTP 200; request lấy ứng viên từ popup thật trả 500, 500, 500, 500. Lỗi phản hồi: Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn!

**Phép đo:** https://hopkhonggiay.ddns.net · c60b21a · 2026-10-16T07:58:41.682Z · alias admin_A.

**Case / kiểm tra:** HKG_N6 · **Bằng chứng:** results/recheck-n6-2026-10-16T07-58-41/BATCH-REPORT.md.

**Giới hạn:** Kiểm lỗi lấy ứng viên, không phải thực thi toàn bộ LH_64 thêm quản lý. 4 response 500 là request phát từ UI trong một lượt, không phải 4 lần retry testcase.

**ADO:** BLOCKED — PAT hết hạn, HTTP 401; chưa kiểm tra trùng, chưa tạo work item. Chờ cập nhật credential cục bộ; không có ID/link ADO để điền.
