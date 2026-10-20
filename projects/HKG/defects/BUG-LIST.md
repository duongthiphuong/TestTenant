> Đối soát hồ sơ D-72 ngày 20/10/2026: liên kết testcase, trạng thái QA và Excel tại [sổ hiện tại](../results/closeout-current-20261020/REPORT.md). Lượt này không tạo ticket, không recheck dev fix và không tự đóng/xóa defect. Các mã REMOTE-7f4849b giữ để phân biệt hồ sơ từ remote.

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

**ADO:** [#8314](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team?workitem=8314) — QA xác nhận log 16/10/2026. Kết quả lịch sử, chưa recheck trong lượt log; thiếu payload API/trace đầy đủ, đã ghi giới hạn trong ticket.

---

### L-05 · Màn hình chờ — Cho phép tick chọn chính người đang ủy quyền — **TRUNG BÌNH**

**Luật:** E-05 Application Bug · H-02 QA xác nhận 2026-10-14

**Tái hiện:**
1. Đăng nhập tài khoản thành viên tham gia phiên (vd: `thanh_vien`).
2. Mở màn hình chờ phiên họp Công bố (`/admin/meetings/scheduler` hoặc trang chủ).
3. Bấm **Ủy quyền thay mặt**.
4. Quan sát danh sách người dùng hiển thị trong bảng «Danh sách cá nhân/đơn vị có thể ủy quyền».

**Mong đợi:** Vẫn hiển thị chính người đang thực hiện ủy quyền trong danh sách, nhưng không cho tick chọn người đó (checkbox disabled hoặc không có checkbox). Không được chọn chính mình làm người nhận ủy quyền.

**Thực tế:** Bảng hiển thị chính người đang ủy quyền (tài khoản `thanh_vien` thấy dòng «QA-AUTOTEST Thành viên») và cho phép tick chọn.

**Case:** `HKG_UQ_06` · **Evidence:** `results/wave3-ALL-BATCH-REPORT.md`, `results/wave3-uq-*/evidence/HKG_UQ_02`

**ADO:** [#8315](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team?workitem=8315) — QA xác nhận log 16/10/2026; expect theo D-46. Chưa recheck trong lượt log.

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

**ADO:** [ADO #8312](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8312) — đã kiểm tra trùng và đính kèm ảnh bằng chứng.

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

**ADO:** [ADO #8313](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8313) — đã kiểm tra trùng và đính kèm ảnh bằng chứng.


### L-08 · [Loại phiên họp] Xóa dòng cuối trang 2 khiến lưới trống dù còn 10 bản ghi

**Luật:** Application Bug · QA xác nhận là bug và yêu cầu log ngày 16/10/2026.

**Tái hiện:**
1. Đăng nhập admin_A, mở Quản lý phiên họp → Loại phiên họp.
2. Tạo 11 loại tổng hợp có cùng tiền tố QA-AUTOTEST, tìm đúng tiền tố, chọn 10 dòng/trang.
3. Sang trang 2, xóa dòng duy nhất → xác nhận Xóa.
4. Quan sát lưới sau thông báo Xóa thành công.

**Mong đợi:** Lưới chuyển về trang 1 và hiển thị 10 dòng còn lại, phân trang 1–10 / 10. Nguồn: testcase_HKG.xlsx, HKG_LPH_16, expected bước 3; QA xác nhận.

**Thực tế:** Đã về trang 1 nhưng lưới hiển thị Trống; phân trang vẫn ghi 1–10 / 10. Ảnh thể hiện toast Xóa thành công.

**Phép đo:** https://hopkhonggiay.ddns.net · stag · commit bddf120 · 2026-10-14T10:31:00.794Z → 2026-10-14T10:47:42.946Z · alias admin_A · RUN_ID 202610141731. Self-test 4/4, vệ sinh SẠCH; cleanup đọc lại còn 0.

**Case:** HKG_LPH_16 · **Nguồn:** results/w1-p3-lph-2026-10-14T10-31-00/RESULT.json · **Ảnh:** results/w1-p3-lph-2026-10-14T10-31-00/evidence/HKG_LPH_16/HKG_LPH_16__ket-qua.png.

**Giới hạn:** Bằng chứng lượt 14/10, chưa chạy lại trên bản hiện tại; không khẳng định còn trống sau refresh. Trace giữ cục bộ, cần kiểm dữ liệu nhạy cảm trước khi gửi.

**ADO:** BLOCKED — kiểm trùng qua MCP và client cục bộ đều trả HTTP 401; ADO báo PAT đã hết hạn. Chưa tạo ticket, chưa có work item ID. Chờ cập nhật AZURE_DEVOPS_PAT cục bộ, không gửi token qua chat. Iteration hiện chưa được QA xác nhận; cấu hình lịch cũ chỉ có sprint tháng 8, cần lấy path hiện hành trước khi tạo.

### L-09 · [Ủy quyền] Nút Từ chối ủy quyền vẫn hiện sau khi đã Đồng ý

**Luật:** E-05 Application Bug · QA xác nhận log 16/10/2026.

**Tái hiện:**
1. Thành viên ủy quyền cho một người nhận hợp lệ.
2. Đăng nhập người nhận, mở màn hình chờ phiên.
3. Bấm Đồng ý ủy quyền.
4. Quan sát trạng thái Tham gia và các nút còn hiển thị.

**Mong đợi:** Sau khi người nhận bấm Đồng ý ủy quyền thành công, phải ẩn nút Từ chối ủy quyền (D-40 N5.1; QA xác nhận lại 16/10/2026).

**Thực tế:** Trước: Đồng ý ủy quyền / Từ chối ủy quyền. Sau: Từ chối ủy quyền / Tham gia phiên họp; trạng thái đã chuyển Tham gia, thành phần ghi nhận 1/4 tham gia.

**Phép đo:** https://hopkhonggiay.ddns.net · 2026-10-12T10:11:33.734Z · alias nguoi_uy_quyen · runId 202610121708 · commit nguồn không ghi; báo cáo tổng ghi c933c09 + thay đổi chưa commit; phiên bản sản phẩm chưa đọc được.

**Case / bằng chứng:** HKG_UQ_30 · projects/HKG/results/wave3-p0-rerun-2026-10-12T10-08-46/RESULT.json · evidence/HKG_UQ_30/HKG_UQ_30__sau-dong-y.png.

**Giới hạn:** Kết quả lịch sử, chưa chạy lại trong lượt log. Chỉ kết luận nút còn hiển thị; không kết luận thao tác từ chối sau đó có hiệu lực. Batch báo cleanup còn 0 phiên.

**ADO:** [#8316](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team?workitem=8316) — đã kiểm tra trùng; dùng iteration mặc định vì sprint cấu hình đã hết hạn.

---

### L-10 · [Thư viện tài liệu] Bấm nút «Tạo» 2 lần nhanh tạo 2 thư mục trùng tên

**Luật:** E-05 Application Bug · QA ghi nhận ngày 19/10/2026

**Tái hiện:**
1. Đăng nhập `admin_A` trên `https://hopkhonggiay.ddns.net/admin/document-library`.
2. Vào «Thư viện cá nhân» ➔ «Tài liệu của tôi».
3. Bấm «Thư mục mới» ➔ nhập tên thư mục.
4. Bấm liên tiếp nhanh 2 lần nút **Tạo** (double click).
5. Quan sát lưới và request mạng gửi đi.

**Mong đợi:** Nút Tạo bị disable ngay sau click đầu tiên; hệ thống chặn click đúp, chỉ tạo 1 thư mục duy nhất.

**Thực tế:** Hệ thống gửi liên tiếp nhiều request POST tạo thư mục, sinh ra **2 thư mục trùng tên** trong cùng một thư mục cha.

**Phép đo:** `https://hopkhonggiay.ddns.net` · commit `cf338ca` · 2026-10-19T06:00:00.995Z · RUN_ID `202610191300`.
**Case:** `HKG_TVT_36` · **Ảnh:** `projects/HKG/results/w6-tvt-p2-2026-10-19T06-00-00/evidence/HKG_TVT_36/HKG_TVT_36__buoc2-sau-dbl-click.png`.

---

### L-11 · [Thư viện tài liệu] Tải tệp lên thư mục cấp 2 bị hiển thị sai ở cả thư mục cha

**Luật:** E-05 Application Bug · QA ghi nhận ngày 19/10/2026

**Tái hiện:**
1. Tạo thư mục cấp 1 (`TM-A`), trong `TM-A` tạo tiếp thư mục cấp 2 (`TM-B`).
2. Mở vào trong `TM-B`, bấm «Tải lên» một tệp PDF.
3. Quay lại thư mục cha `TM-A` kiểm tra.

**Mong đợi:** Tệp PDF chỉ nằm trong thư mục con `TM-B`. Thư mục cha `TM-A` chỉ chứa thư mục `TM-B`, không chứa tệp vừa tải.

**Thực tế:** Tệp PDF xuất hiện ở cả thư mục cấp 2 (`TM-B`) và hiển thị lộn xộn ở cả thư mục cha cấp 1 (`TM-A`).

**Phép đo:** `https://hopkhonggiay.ddns.net` · commit `cf338ca` · 2026-10-19T06:00:00.995Z · RUN_ID `202610191300`.
**Case:** `HKG_TVT_41` · **Ảnh:** `projects/HKG/results/w6-tvt-p2-2026-10-19T06-00-00/evidence/HKG_TVT_41/HKG_TVT_41__buoc4-TM-A.png`.

---

### L-12 · [Thư viện tài liệu] Thao tác «Hủy duyệt» tài liệu trong Thư viện dùng chung không hiển thị đúng trạng thái

**Luật:** E-05 Application Bug · QA ghi nhận ngày 19/10/2026

**Tái hiện:**
1. Chọn một tài liệu đã được duyệt trong «Thư viện dùng chung».
2. Bấm nút **«Hủy duyệt»** trên thanh công cụ.
3. Quan sát thông báo popup và sự thay đổi trạng thái của tệp trên lưới dùng chung.

**Mong đợi:** Có popup/thông báo kết quả hủy duyệt thành công; tệp chuyển trạng thái rõ ràng hoặc được thu hồi về Thư viện cá nhân theo đúng nghiệp vụ.

**Thực tế:** Thao tác Hủy duyệt không có thông báo toast/popup phản hồi rõ ràng; hệ thống xóa mất tệp ở phía hiển thị dùng chung nhưng trạng thái kiểm soát luồng duyệt chưa được cập nhật tường minh.

**Phép đo:** `https://hopkhonggiay.ddns.net` · commit `cf338ca` · 2026-10-19T06:19:37.119Z · RUN_ID `202610191319`.
**Case:** `HKG_TVT_86` · **Ảnh:** `projects/HKG/results/w6-tvt-p2-2026-10-19T06-19-37/evidence/HKG_TVT_86/HKG_TVT_86__buoc3-sau-huy-duyet.png`.

---

### L-13 · [Danh sách phiên họp] Request OData API trả về mã lỗi HTTP 400 khi thao tác lưới

**Luật:** E-05 Application Bug · QA ghi nhận ngày 19/10/2026

**Tái hiện:**
1. Đăng nhập quyền quản trị mở màn hình Danh sách phiên họp `/admin/meetings`.
2. Bấm thao tác chuyển trang / lọc lưới dữ liệu phiên họp.
3. Bắt request mạng gửi về `odata/Meetings`.

**Mong đợi:** API trả về HTTP 200 kèm danh sách dữ liệu phiên họp hợp lệ.

**Thực tế:** Endpoint `odata/Meetings` trả về liên tiếp 5 mã lỗi **HTTP 400 (Bad Request)**, khiến lưới hiển thị 0 dòng.

**Phép đo:** `https://hopkhonggiay.ddns.net/admin/meetings` · commit `cf338ca` · 2026-10-19T06:38:36.920Z.
**Case:** `HKG_DSP_37` · **Bằng chứng:** `projects/HKG/results/w2-dsp-rest-2026-10-19T06-38-36/evidence/HKG_DSP_37/HKG_DSP_37__ket-qua.png`.

---

### L-14 · [Danh sách phiên họp] Checkbox «Chọn tất cả» đếm sai số lượng dòng (11/10 dòng)

**Luật:** E-05 Application Bug · QA ghi nhận ngày 19/10/2026

**Tái hiện:**
1. Mở danh sách phiên họp ở trang có 10 dòng dữ liệu.
2. Tick chọn vào ô checkbox **«Chọn tất cả»** ở đầu bảng.
3. Đếm số dòng được đánh dấu chọn trong DOM.

**Mong đợi:** Chỉ đánh dấu đúng 10 dòng đang hiển thị trên trang hiện tại.

**Thực tế:** Hệ thống tick chọn thành **11 dòng** (bị đếm dư 1 phần tử ẩn hoặc header/ghost row).

**Phép đo:** `https://hopkhonggiay.ddns.net/admin/meetings` · commit `cf338ca` · 2026-10-19T06:38:36.920Z.
**Case:** `HKG_DSP_23` · **Bằng chứng:** `projects/HKG/results/w2-dsp-rest-2026-10-19T06-38-36/evidence/HKG_DSP_23/HKG_DSP_23__ket-qua.png`.

---

### L-15 · [Trang chủ / Quản lý tài khoản] Truy cập trang thông tin tài khoản /Account/Manage trả về lỗi HTTP 500

**Luật:** E-05 Application Bug · QA ghi nhận ngày 19/10/2026

**Tái hiện:**
1. Đăng nhập tài khoản người dùng (vd: `chu_tri`, `admin_A`).
2. Mở đường dẫn trang quản lý thông tin tài khoản: `https://hopkhonggiay.ddns.net/Account/Manage`.
3. Quan sát phản hồi mạng và giao diện hiển thị.

**Mong đợi:** Trang Quản lý tài khoản cá nhân (My profile / My account) hiển thị thông tin hợp lệ, phản hồi HTTP 200 OK.

**Thực tế:** Endpoint `/Account/Manage` trả về mã lỗi **HTTP 500 (Internal Server Error)**, giao diện không tải được thông tin tài khoản.

**Phép đo:** `https://hopkhonggiay.ddns.net/Account/Manage` · commit `5823431` · 2026-10-19T10:53:05.109Z.
**Case:** `HKG_TCH_16` · **Bằng chứng:** `projects/HKG/results/w7-tch-rest-2026-10-19T10-53-05/`.



### L-69 · [Phòng họp] Popup chọn ảnh sơ đồ vẫn hiển thị tệp PDF và DOCX

**Hồ sơ:** QA-D69-20261020-HKG_PH_101 · QA chốt yêu cầu trong hội thoại để log bug ngày 20/10/2026.

**Phân loại:** Application Bug.

**Case:** HKG_PH_101

**Tái hiện:** 1. Đăng nhập admin_A. 2. Chuẩn bị ảnh PNG, PDF và DOCX tổng hợp trong Thư viện cá nhân. 3. Mở Phòng họp → Thêm mới → Chọn từ thư viện tài liệu. 4. Trong popup, mở Thư viện cá nhân → Tài liệu của tôi. 5. Kiểm tra các định dạng hiển thị.

**Mong đợi:** Popup chọn sơ đồ chỉ hiển thị tệp ảnh; không hiển thị PDF/DOCX, theo QA chốt D-69 ngày 20/10/2026.

**Thực tế:** thư viện có ảnh+pdf+docx; popup chọn sơ đồ hiện: ảnh=true pdf=true docx=true (danh sách popup: ["QA-AUTOTEST TVT_31 202610131331 TM-A 13/10/2026 13:33","QA-AUTOTEST TVT_38 202610122141 TM 12/10/2026 21:43","QA-AUTOTEST DBG 202610131320.png 13/10/2026 13:20 500 KB","QA-AUTOTEST PH_101 202610131336 anh.png 13/10/2026 13:37 500 KB","QA-AUTOTEST PH_101 202610131336 tailieu.pdf 13/10/2026 13:37 100 KB","QA-AUTOTEST PH_101 202610131336 vanban.docx 13/10/2026 13:37 50 KB"])

**Dấu vân tay nguồn:** {"url":"https://hopkhonggiay.ddns.net","runId":"202610131336","time":"2026-10-13T06:38:54.009Z","selfTest":"4/4"} · alias admin_A (runner và testcase). Commit nếu có là commit kho test.

**Nguồn / bằng chứng:** results/w1-library-2026-10-13T06-36-33/RESULT.json · C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\results\w1-library-2026-10-13T06-36-33\evidence\HKG_PH_101\HKG_PH_101__ket-qua.png

**Giới hạn:** Review bằng chứng lịch sử 13–14/10, chưa chạy lại trên build hiện tại. Ảnh đối chiếu bằng mắt; không có video/trace đầy đủ. LPH_72 giữ ảnh cục bộ do có thông tin tài khoản ở nền, không upload ảnh đó. Không tạo dữ liệu mới trong lượt review.

**ADO:** [#8419](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8419) · dùng iteration HKG đã được QA xác nhận ngày 20/10/2026.


### L-70 · [Loại phiên họp] Cho lưu tên chứa ký tự Tab thay vì chặn

**Hồ sơ:** QA-D69-20261020-HKG_LPH_72 · QA chốt yêu cầu trong hội thoại để log bug ngày 20/10/2026.

**Phân loại:** Application Bug.

**Case:** HKG_LPH_72

**Tái hiện:** 1. Đăng nhập admin_A, mở Loại phiên họp → Thêm mới. 2. Dán tên tổng hợp có xuống dòng và Tab vào ô Tên. 3. Bấm Lưu. 4. Kiểm tra thông báo và dòng đã tạo. Giới hạn: xuống dòng đã được chuẩn hóa, triệu chứng chứng minh được là Tab vẫn trong chuỗi và bản ghi được tạo.

**Mong đợi:** Chặn ký tự Tab/xuống dòng trong tên loại phiên họp theo QA chốt D-69; không lưu nguyên ký tự điều khiển.

**Thực tế:** ô nhận="QA-AUTOTEST LPH_72 202610141731 dòng2\ttab" · toast="Thêm mới loại phiên họp thành công" · 1 dòng · cao dòng=65px

**Dấu vân tay nguồn:** {"url":"https://hopkhonggiay.ddns.net","hostThucTe":"hopkhonggiay.ddns.net","runId":"202610141731","commit":"bddf120","account":"admin_A","t0":"2026-10-14T10:31:00.794Z","t1":"2026-10-14T10:47:42.946Z","selfTest":"4/4","hygiene":"SẠCH","tier":"T2","lane":"ui"} · alias admin_A (runner và testcase). Commit nếu có là commit kho test.

**Nguồn / bằng chứng:** results/w1-p3-lph-2026-10-14T10-31-00/RESULT.json · C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\results\w1-p3-lph-2026-10-14T10-31-00\evidence\HKG_LPH_72\HKG_LPH_72__ket-qua.png

**Giới hạn:** Review bằng chứng lịch sử 13–14/10, chưa chạy lại trên build hiện tại. Ảnh đối chiếu bằng mắt; không có video/trace đầy đủ. LPH_72 giữ ảnh cục bộ do có thông tin tài khoản ở nền, không upload ảnh đó. Không tạo dữ liệu mới trong lượt review.

**ADO:** [#8420](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8420) · dùng iteration HKG đã được QA xác nhận ngày 20/10/2026.


### L-71 · [Phiên họp] Cho tạo phiên có giờ bắt đầu đã qua trong hôm nay

**Hồ sơ:** QA-D70-20261020-HKG_TSP_70 · QA xác nhận chặn và yêu cầu log ngày 20/10/2026.

**Phân loại:** Application Bug.

**Case:** HKG_TSP_70

**Tái hiện:** Tạo phiên với ngày hôm nay và giờ bắt đầu đã qua (nguồn: 19/10/2026 00:01, lúc thao tác 19:25 UTC+7); điền trường bắt buộc, đặt kết thúc 20/10/2026 11:00; Lưu; đọc lại danh sách.

**Mong đợi:** Chặn Lưu và không tạo phiên khi ngày bắt đầu là hôm nay nhưng giờ bắt đầu đã qua (D-70, QA xác nhận ngày 20/10/2026).

**Thực tế:** Hôm nay bắt đầu 00:01; số phiên đọc lại=1; toast=Thêm mới phiên họp thành công

**Dấu vân tay:** {"url":"https://hopkhonggiay.ddns.net","expectedUrl":"https://hopkhonggiay.ddns.net","started":"2026-10-19T12:25:02.158Z","testCommit":"96341f8","accounts":["admin_A"],"selftest":"✓ measurement-integrity selftest: 29 đạt, 0 hỏng","bundle":"https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js","canary":{"http":200,"status":4},"cleanup":{"steps":["deletes:403","cancel:200","deletes:204"],"left":0},"finished":"2026-10-19T12:27:04.172Z","status":"PASS","runId":"202610191924","retries":0}

**Nguồn / bằng chứng:** results/qa-disposition-50-20261019/SIMPLE-RESULT.json · results\qa-disposition-50-20261019\HKG_TSP_70__ket-qua.png

**Giới hạn:** phân loại lại bằng chứng lịch sử sau QA chốt D-70, không chạy test mới. Ảnh chụp sau Lưu không hiển thị trường thời gian; JSON lưu ngày giờ thực nhập và số bản ghi đọc lại. Không đổi verdict BLOCKED lịch sử. Cleanup case nguồn còn 0; không tạo fixture mới. Commit 96341f8 là kho test, không phải commit sản phẩm.

**Liên quan:** #8337/L-21 chỉ ghi nhánh ngày trước hôm nay; mục này là giờ đã qua trong hôm nay.

**ADO:** [#8421](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8421) · iteration HKG đã được QA xác nhận trong phiên.


### L-72 · [Phiếu lấy ý kiến] Chọn chế độ thời gian làm báo lỗi các trường trống trước khi Lưu/Hoàn thành

**Hồ sơ:** EARLY-VALIDATION-PHIEU-20261020

**Phân loại:** Application Bug. QA báo lỗi, chốt kỳ vọng và yêu cầu log ngày 20/10/2026.

**Tái hiện:** 1. Đăng nhập admin_A. 2. Mở Phiên họp → Thêm mới → tab Phiếu lấy ý kiến → Tạo phiếu mới (đã đo trên form phiên chưa lưu). 3. Không nhập tiêu đề, người điều hành, người biểu quyết và nội dung. 4. Chọn Chọn thời gian biểu quyết. 5. Chuyển sang Chọn thời điểm kết thúc biểu quyết. 6. Quan sát thông báo khi chưa bấm Lưu nháp/Hoàn thành. Nhánh độc lập: Phiếu lấy ý kiến → Thêm mới → thực hiện bước 3–6.

**Mong đợi:** Chỉ hiển thị lỗi thiếu trường khi người dùng thực sự Lưu hoặc Hoàn thành; mở form, đổi radio/checkbox/toggle không kích hoạt lỗi bắt buộc trên các trường chưa nhập.

**Thực tế:** phieu-chon-0: Tiêu đề không được bỏ trống; Thời gian biểu quyết không hợp lệ, vui lòng nhập số từ 1 đến 99999; Người điều hành không được bỏ trống; Người lấy biểu quyết không được bỏ trống; Nội dung biểu quyết không được để trống
phieu-chon-1: Tiêu đề không được bỏ trống; Thời điểm kết thúc biểu quyết không được để trống; Người điều hành không được bỏ trống; Người lấy biểu quyết không được bỏ trống; Nội dung biểu quyết không được để trống
phien-phieu-thoi-gian: Tiêu đề không được bỏ trống; Thời gian biểu quyết không hợp lệ, vui lòng nhập số từ 1 đến 99999; Người điều hành không được bỏ trống; Người lấy biểu quyết không được bỏ trống; Nội dung biểu quyết không được để trống
phien-phieu-ket-thuc: Tiêu đề không được bỏ trống; Thời điểm kết thúc biểu quyết không được để trống; Người điều hành không được bỏ trống; Người lấy biểu quyết không được bỏ trống; Nội dung biểu quyết không được để trống

**Dấu vân tay:** {"url":"https://hopkhonggiay.ddns.net","time":"2026-10-20T09:47:49.526Z","alias":"admin_A","bundle":["https://hopkhonggiay.ddns.net/assets/app-CpUiujqk.js"]}

**Bằng chứng:** results/early-validation-1792489669397/RESULT.json · phien-phieu-thoi-gian.png · phien-phieu-ket-thuc.png · phieu-chon-0.png · phieu-chon-1.png (cùng thư mục).

**Giới hạn:** mới đo trên form phiên chưa lưu và phiếu độc lập; chưa tái hiện trên phiên đã lưu. Không tạo dữ liệu, không có fixture cần dọn. Chưa có video/trace. Không coi đây là cùng nguyên nhân mã nguồn với #8367.

**ADO:** [#8422](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8422) · iteration eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8 · có ảnh bằng chứng.


### L-73 · [Mẫu phiếu] Đổi loại biểu quyết làm báo lỗi các trường trống trước khi Lưu

**Hồ sơ:** EARLY-VALIDATION-MAU-20261020

**Phân loại:** Application Bug · QA yêu cầu log nốt trong hội thoại 20/10/2026.

**Tái hiện:** 1. Đăng nhập admin_A. 2. Vào Mẫu phiếu (/admin/votings) → Thêm mới. 3. Để trống tiêu đề, nội dung và phương án. 4. Ở Loại biểu quyết, chọn Chọn 1 phương án. 5. Quan sát các thông báo khi chưa bấm Lưu.

**Mong đợi:** Chỉ hiển thị lỗi trường bắt buộc còn trống khi người dùng thực sự Lưu/Hoàn thành. Đổi lựa chọn trên form chưa submit không báo lỗi bắt buộc cho các trường chưa nhập.

**Thực tế:** Tiêu đề của mẫu không được để trống; Nội dung biểu quyết không được để trống; Nội dung phương án không được bỏ trống; Nội dung phương án không được bỏ trống

**Dấu vân tay:** {"url":"https://hopkhonggiay.ddns.net","time":"2026-10-20T09:52:28.837Z","alias":"admin_A","bundle":["https://hopkhonggiay.ddns.net/assets/app-CpUiujqk.js"]} · thời điểm case 2026-10-20T09:53:01.838Z

**Bằng chứng:** results/early-validation-1792489948743/RESULT.json (ID mau-doi-lua-chon-1) · mau-doi-lua-chon-1.png cùng thư mục.

**Giới hạn:** Ảnh và DOM cùng ghi nhận lỗi Tiêu đề, Nội dung, Phương án. Lượt đo trước đó đã bấm lựa chọn mặc định Biểu quyết rồi chuyển sang Chọn 1 phương án; không khẳng định mọi radio đều là nguyên nhân độc lập. Không có video/trace; không tạo bản ghi hoặc fixture cần dọn.

**ADO:** [#8423](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8423) · iteration eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8 · đã đính kèm ảnh; giới hạn ảnh ghi trong mô tả.


### L-74 · [Tạo phiên họp - Gửi Email] Báo lỗi Tiêu đề email trống ngay khi bật Gửi Email, trước khi Lưu

**Hồ sơ:** EARLY-VALIDATION-EMAIL-20261020

**Phân loại:** Application Bug · QA yêu cầu log nốt trong hội thoại 20/10/2026.

**Tái hiện:** 1. Đăng nhập admin_A. 2. Vào Phiên họp → Thêm mới. 3. Mở Cấu hình gửi Email. 4. Bật Gửi Email, không nhập tiêu đề email. 5. Quan sát thông báo trước khi bấm Lưu/Gửi Duyệt/Công bố.

**Mong đợi:** Chỉ hiển thị lỗi trường bắt buộc còn trống khi người dùng thực sự Lưu/Hoàn thành. Đổi lựa chọn trên form chưa submit không báo lỗi bắt buộc cho các trường chưa nhập.

**Thực tế:** Tiêu đề email không được để trống xuất hiện sau khi bật Gửi Email, chưa bấm Lưu.

**Dấu vân tay:** {"url":"https://hopkhonggiay.ddns.net","time":"2026-10-20T09:52:28.837Z","alias":"admin_A","bundle":["https://hopkhonggiay.ddns.net/assets/app-CpUiujqk.js"]} · thời điểm case 2026-10-20T09:53:08.783Z

**Bằng chứng:** results/early-validation-1792489948743/RESULT.json (ID phien-doi-lua-chon-1) · phien-doi-lua-chon-1.png cùng thư mục.

**Giới hạn:** DOM ghi nhận Tiêu đề email không được để trống ngay sau bật. Ảnh đính kèm cho thấy Gửi Email đã bật nhưng chưa cuộn tới trường Tiêu đề email; bằng chứng thông báo nằm trong DOM của RESULT.json, không khẳng định ảnh hiển thị thông báo đó. Lượt đo đã đổi Chuẩn bị tài liệu trước thao tác Gửi Email. Lỗi Tiêu đề phiên ngay khi mở là #8367/#8005, khác trường Tiêu đề email, không log lại lỗi cũ. Không có video/trace; không tạo bản ghi hoặc fixture cần dọn.

**ADO:** [#8424](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8424) · iteration eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8 · đã đính kèm ảnh; giới hạn ảnh ghi trong mô tả.
