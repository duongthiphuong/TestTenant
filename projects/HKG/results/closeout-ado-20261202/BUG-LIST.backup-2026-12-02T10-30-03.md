> Đối soát hồ sơ D-72 ngày 20/10/2026: liên kết testcase, trạng thái QA và Excel tại [sổ hiện tại](../results/closeout-current-20261020/REPORT.md). Lượt này không tạo ticket, không recheck dev fix và không tự đóng/xóa defect. Các mã REMOTE-7f4849b giữ để phân biệt hồ sơ từ remote.

# Lỗi còn tồn tại — HKG (Họp không giấy)

Môi trường: `https://hopkhonggiay.ddns.net` (stag)
Kiểm lần cuối: **2026-12-02** (đối soát ADO→BUG-LIST: thêm L-161…L-182 từ ticket đã log còn mở) · ADO: eCabinet (`bpn25106/eCabinet`, team `eCabinet Team`)

> File này **chỉ chứa lỗi hiện còn**. Lỗi đã vá → xoá khỏi đây. Đây là **sổ gốc** (`H-04`);
> ADO là nơi dev nhận việc. Trạng thái hai bên lệch nhau thì file này đúng.
> Mỗi mục kèm link ngược dạng `/_sprints/taskboard/…?workitem=<id>` khi đã gắn Iteration.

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

### L-02b · Không bắt đầu phiên dù đã trong khoảng thời gian cấu hình — **CAO**

**Luật:** E-05 Application Bug · H-02 (ticket khách / Ready For Test) · D-08 vòng đời phiên

**Tái hiện (ADO):** Tạo phiên Công bố có khung giờ bao phủ thời điểm hiện tại (vd From đã qua, To còn tương lai) → `chu_tri` Tham gia → Bắt đầu phiên họp.

**Mong đợi:** Bắt đầu được → badge **Đang diễn ra**; không báo ngoài khung / thất bại.

**Thực tế (lịch sử ticket):** Hệ báo lỗi, không tổ chức ngay được.

**Case / script:** `HKG_RFT_8216` · `node --use-system-ca projects/HKG/_recheck-8216.cjs`

**ADO:** [#8216](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team?workitem=8216)

**Recheck 26/11/2026 (verify-bug):** hệ `imeeting.ddns.net`. Chứng nhân (From=now+2′) PASS status 4→2. Case gốc (From=now−60′, To=+180′) ×3 **PASS** — status 4→2, có «Đang diễn ra», không toast ngoài khung/thất bại. Evidence: `results/recheck-8216-2026-11-26T06-21-13`. **VERIFIED** — chờ QA duyệt regression; chưa xoá mục / đóng ADO.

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

**Recheck 2026-10-30:** `PASS` 3/3 — sau tick sơ đồ + Xác nhận: hết «Chưa có sơ đồ nào được chọn»; «Chọn tất cả» enable. Seed phòng `createRoom` wave 6. Evidence: `results/verify-rft/20261030-phuong-rft/7985-2026-10-30T08-09-17/`, `…08-11-14/`. **VERIFIED** — chưa đóng ADO / chưa xoá mục (chờ regression H-03).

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

**ADO:** [ADO #8317](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8317) — ticket gốc theo xác nhận QA; #8318 đã bị QA xóa vì trùng.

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

**Bổ sung 23/10/2026:** QA xác nhận lại: sau khi Đồng ý ủy quyền mà vẫn còn nút «Từ chối ủy quyền» thì là bug. HKG_UQ_43 quan sát cùng triệu chứng (sau Đồng ý còn «Từ chối ủy quyền» / «Tham gia phiên họp»). Dùng ticket hiện có, không tạo ticket mới. Nguồn: results/wave3-uq-2026-10-12T11-30-28/RESULT.json · evidence/HKG_UQ_43/HKG_UQ_43__sau.png.

**Bổ sung 27/10/2026:** QA chốt HKG_UQ_44. Sau Đồng ý và đã Tham gia vẫn còn «Từ chối ủy quyền» và «Tham gia phiên họp». Kỳ vọng không còn cả hai. Đã ghi chú trên #8316.

**Bổ sung 28/10/2026 (D-101):** QA chốt «Đồng ý rồi thì không từ chối». HKG_UQ_43 đổi từ ghi nhận → chấm FAIL khi còn nút / từ chối được sau Đồng ý. Cùng L-09/#8316, không tạo ticket mới.

**Giới hạn:** Kết quả lịch sử; UQ_43 đã đo còn nút và từ chối được. Batch báo cleanup còn 0 phiên.

**Recheck 25/11/2026 (verify-bug):** hệ `imeeting.ddns.net`. Chứng nhân `HKG_UQ_01` PASS. Case gốc `HKG_UQ_43` ×3: sau Đồng ý **không còn** «Từ chối ủy quyền» (còn «Tham gia phiên họp») — khớp tiêu đề #8316. Evidence: `results/wave3-uq-rerun-2026-11-25T04-35-43` · `…T04-45-39` · `…T05-06-17`. **VERIFIED** triệu chứng Từ chối; **chưa** xoá mục / đóng ADO — chờ QA duyệt scope regression (`results/verify-rft-20261125/PROGRESS.md`).

**ADO:** [#8316](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team?workitem=8316) — đã kiểm tra trùng; dùng iteration mặc định vì sprint cấu hình đã hết hạn.


### L-10 · [Ủy quyền] Từ chối ủy quyền nhưng trạng thái người tham dự vẫn Chưa phản hồi

**Luật:** E-05 Application Bug · QA xác nhận kỳ vọng ngày 16/10/2026.

**Tái hiện:**
1. Người tham dự ủy quyền cho người nhận.
2. Người nhận mở màn hình chờ phiên và chọn Từ chối ủy quyền.
3. Nhập lý do, bấm Gửi.
4. Quan sát trạng thái người tham dự, thông tin người thay mặt và lịch người nhận.

**Mong đợi:** Sau khi từ chối, trạng thái người tham dự chuyển thành **Vắng mặt**.

**Thực tế:** Trạng thái vẫn **Chưa phản hồi**; tên người được ủy quyền và lý do từ chối vẫn hiển thị; sự kiện đã mất khỏi lịch người nhận. Kết quả cũ ghi chuỗi lý do có thẻ HTML được hiển thị dạng text; không kết luận đó là lỗi riêng.

**Phép đo:** https://hopkhonggiay.ddns.net · 2026-10-12T11:39:16.617Z · alias người nhận nguoi_uy_quyen · runId 202610121830 · phiên bản/commit sản phẩm không được ghi trong fingerprint.

**Case / bằng chứng:** HKG_UQ_32 · projects/HKG/results/wave3-uq-2026-10-12T11-30-28/RESULT.json · ảnh results/wave3-uq-2026-10-12T11-30-28/evidence/HKG_UQ_32/HKG_UQ_32__sau-tu-choi.png.

**Giới hạn:** Kết quả lịch sử ngày 12/10, chưa chạy lại trong lượt log. Báo cáo batch wave 3 ghi cleanup cuối còn 0 fixture.

**ADO:** [#8319](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team?workitem=8319) — không thấy ticket trùng; đã đính kèm ảnh bằng chứng.


### L-11 · [Diễn biến] Danh sách đăng ký phát biểu lặp hai dòng cho một đăng ký

**Luật:** E-05 Application Bug · QA xác nhận lỗi ngày 16/10/2026.

**Tái hiện:**
1. Người tham dự gửi một đăng ký phát biểu trong phiên đang diễn ra.
2. Chủ trì mở Danh sách đăng ký phát biểu và duyệt đúng đăng ký đó.
3. Quan sát danh sách sau duyệt.

**Mong đợi:** Một đăng ký phát biểu chỉ hiển thị một dòng trong danh sách.

**Thực tế:** Báo cáo tổng wave 3 ghi nhận danh sách đăng ký hiển thị hai dòng giống hệt cho một đăng ký sau khi duyệt.

**Phép đo:** https://hopkhonggiay.ddns.net · 2026-10-12T09:44:14.479Z–09:53:06.261Z · runId 202610121644 · alias admin_A/chu_tri/thanh_vien/ho_tro · commit sản phẩm không đọc được.

**Case / nguồn:** HKG_DBP_53 · results/wave3-ALL-BATCH-REPORT.md · run nguồn results/wave3-p0-rerun-2026-10-12T09-44-14/RESULT.json.

**Giới hạn bằng chứng:** Báo cáo batch ghi nhận trùng dòng, nhưng ảnh còn lưu không chụp danh sách sau duyệt và RESULT.json không lưu số dòng; ảnh phòng họp chỉ ghi một mục Bắt đầu phát biểu. Chưa chạy lại. Cần đối chiếu trực tiếp danh sách sau duyệt khi sửa.

**ADO:** [#8320](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team?workitem=8320) — không thấy ticket trùng; QA xác nhận log. Chưa có ảnh trực tiếp chứng minh số dòng; đã ghi giới hạn trong ticket.

**Recheck 2026-10-30:** `PASS` 3/3 (regrade ảnh). UI đưa đăng ký lên feed **Diễn biến** (không còn panel «Danh sách đăng ký phát biểu»). Trước Duyệt = 1 dòng «Đăng ký phát biểu»; sau = 1 dòng «Bắt đầu phát biểu» — không lặp. Evidence: `results/verify-rft/20261030-phuong-rft/8320-2026-10-30T07-52-55/`. **VERIFIED** — chờ regression.

### L-12 · [Màn chờ] Sau logout ở tab khác, thao tác không chuyển về đăng nhập

**Luật:** E-05 Application Bug · QA xác nhận là bug và yêu cầu log ngày 16/10/2026; kỳ vọng theo D-40 N8.

**Tái hiện:**
1. Mở phiên Công bố trong hai tab bằng cùng tài khoản thu_ky.
2. Ở tab B, bấm Đăng xuất.
3. Quay tab A, bấm Xác nhận tham gia.
4. Quan sát URL và trạng thái tham dự.

**Mong đợi:** Tab A bị chuyển về /auth/login kèm thông báo hết phiên; thao tác không được tiếp tục.

**Thực tế:** Sau thao tác, tab A vẫn ở /admin/meetings/scheduler?meetingId=…; trạng thái tham dự vẫn Chưa phản hồi (0).

**Phép đo:** https://hopkhonggiay.ddns.net · 2026-10-12T14:40:35.980Z · runId 202610122123 · alias thu_ky · phiên bản/commit sản phẩm không ghi trong fingerprint.

**Case / bằng chứng:** HKG_MC_94 · projects/HKG/results/wave3-mc-low-2026-10-12T14-23-53/RESULT.json · ảnh results/wave3-mc-low-2026-10-12T14-23-53/evidence/HKG_MC_94/HKG_MC_94__sau.png.

**Giới hạn:** Runner không lưu kết quả click/response của nút Đăng xuất ở tab B; không có HTTP/network trace. QA xác nhận log. Không suy ra token cũ còn dùng được. Chưa chạy lại.

**ADO:** [#8321](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team?workitem=8321) — không thấy ticket trùng; đã đính kèm ảnh. Giới hạn bằng chứng logout được ghi trong ticket.

### L-13 · [Điều hành phiên] Popup lọc nội dung thiếu mục Chọn tất cả

**Luật:** E-05 Application Bug · QA xác nhận yêu cầu có «Chọn tất cả» ngày 16/10/2026.

**Tái hiện:**
1. Mở phiên đang diễn ra và panel Thành phần tham dự.
2. Bấm «Lọc danh sách» để mở popup Nội dung.
3. Quan sát lựa chọn trong popup.

**Mong đợi:** Popup có mục «Chọn tất cả» cùng danh sách nội dung.

**Thực tế:** Popup chỉ liệt kê phiên và từng nội dung ND1/ND2; không có mục «Chọn tất cả».

**Phép đo:** https://hopkhonggiay.ddns.net · 2026-10-12T15:30:08.549Z–15:40:29.878Z · runId 202610122230 · phiên bản/commit sản phẩm không ghi trong fingerprint.

**Case / bằng chứng:** HKG_DHP_74 · results/wave3-dh-team-rerun-2026-10-12T15-30-08/RESULT.json · ảnh evidence/HKG_DHP_74/HKG_DHP_74__popup-loc.png.

**Giới hạn:** Kết quả lịch sử ngày 12/10, chưa chạy lại. Ảnh trực tiếp xác nhận popup không có «Chọn tất cả»; giao diện hiện là checkbox từng mục cùng Đóng/Áp dụng.

**ADO:** [#8322](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team?workitem=8322) — không thấy ticket trùng; đã đính kèm ảnh popup.

### L-14 · [Điều hành phiên] Báo vắng trong phòng không yêu cầu lý do

**Luật:** E-05 Application Bug · QA xác nhận log ngày 16/10/2026.

**Tái hiện:**
1. Mở phiên đang diễn ra và chọn báo vắng trong phòng.
2. Lần lượt gửi với lý do để trống và lý do chỉ có khoảng trắng.
3. Quan sát thông báo và trạng thái lưu.

**Mong đợi:** Không chấp nhận lý do để trống hoặc chỉ có khoảng trắng; hiển thị thông báo bắt buộc nhập lý do và không lưu thay đổi. Nội dung chính xác của thông báo không nằm trong kết luận QA lần này; áp dụng R-1 của D-31: ghi nhận chữ quan sát được. Lượt đo này không có thông báo.

**Thực tế:** Không có thông báo bắt buộc (chuỗi thông báo rỗng); thao tác không lưu dữ liệu.

**Phép đo:** https://hopkhonggiay.ddns.net · 2026-10-12T15:30:08.549Z–15:40:29.878Z · runId 202610122230 · phiên bản/commit sản phẩm không ghi trong fingerprint.

**Case / bằng chứng:** HKG_DHP_54 và HKG_DHP_55 · results/wave3-dh-team-rerun-2026-10-12T15-30-08/RESULT.json · ảnh evidence/HKG_DHP_54/HKG_DHP_54__trong.png và evidence/HKG_DHP_55/HKG_DHP_55__khoang-trang.png. Cả hai case đều ghi nhận không có thông báo và không lưu.

**Cleanup:** Đã xác minh sạch: fixture còn lại 0, sweep cuối 0.

**Giới hạn:** Kết quả lịch sử ngày 12/10, chưa chạy lại. QA chốt hành vi bắt buộc có thông báo; không chốt nguyên văn, nên không suy diễn câu chữ. R-1 của D-31 quy định ghi nhận chữ quan sát được. QA xác nhận gộp HKG_DHP_55 vào cùng bug ngày 16/10/2026.

**ADO:** [#8323](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8323) — không thấy ticket trùng; trạng thái To Do; đã đính kèm ảnh của cả HKG_DHP_54 và HKG_DHP_55. Iteration hiện là `eCabinet` (mặc định); chưa gán sprint cụ thể.






### L-15 ? [Lo?i phi?n h?p] B?m ??p L?u t?o hai b?n ghi

**Ph?n lo?i:** Application Bug ? QA x?c nh?n v? y?u c?u log 19/10/2026.

**T?i hi?n:** M? Lo?i phi?n h?p ? Th?m m?i ? nh?p t?n t?ng h?p ch?a c? ? b?m ??p L?u ? t?m ??ng t?n.

**Mong ??i:** Ch? t?o m?t b?n ghi cho thao t?c b?m ??p L?u.

**Th?c t?:** double-click Lưu → 2 dòng · toast="Thêm mới loại phiên họp thành công" · thông báo=["Thêm mới loại phiên họp thành công","Thêm mới loại phiên họp thành công"]

**Ph?p ?o:** https://hopkhonggiay.ddns.net ? stag ? 2026-10-12T11:32:44.973Z ? alias admin_A ? runId 202610121831 ? self-test 4/4 ? commit/phi?n b?n s?n ph?m kh?ng ghi trong ngu?n.

**Case / b?ng ch?ng:** HKG_LPH_116 ? projects/HKG/results/w1-p1-lph-2026-10-12T11-31-42/RESULT.json ? projects\HKG\results\w1-p1-lph-2026-10-12T11-31-42\evidence\HKG_LPH_116\HKG_LPH_116__ket-qua.png

**Gi?i h?n:** B?ng ch?ng l?ch s? 12/10/2026, ch?a recheck tr?n b?n hi?n t?i. Fingerprint ngu?n kh?ng ghi commit/phi?n b?n s?n ph?m. Kh?ng ??nh k?m ?nh g?c v? ch?a th?ng tin t?i kho?n ho?c d? li?u n?n; ?nh gi? c?c b?. KM_124: ?nh ch? ch?p danh s?ch Lo?i phi?n; k?t lu?n x?a kh?ch d?a RESULT.json v? script ??i chi?u.

**ADO:** Bản nháp trùng mục sạch L-15 bên dưới. Ticket đã có [#8331](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8331) · Priority 4 từ 23/10/2026. Không tạo ticket mới.

### L-16 ? [Kh?ch m?i] B?m ??p L?u t?o hai b?n ghi

**Ph?n lo?i:** Application Bug ? QA x?c nh?n v? y?u c?u log 19/10/2026.

**T?i hi?n:** M? Kh?ch m?i ? Th?m m?i ? nh?p h? t?n t?ng h?p ? b?m ??p L?u ? t?m ??ng t?n.

**Mong ??i:** Ch? t?o m?t kh?ch m?i cho thao t?c b?m ??p L?u.

**Th?c t?:** double-click Lưu → 2 dòng · toast="Thêm mới khách mời thành công"

**Ph?p ?o:** https://hopkhonggiay.ddns.net ? stag ? 2026-10-12T12:35:03.044Z ? alias admin_A ? runId 202610121931 ? self-test 4/4 ? commit/phi?n b?n s?n ph?m kh?ng ghi trong ngu?n.

**Case / b?ng ch?ng:** HKG_KM_121 ? projects/HKG/results/w1-p1-km-2026-10-12T12-31-45/RESULT.json ? projects\HKG\results\w1-p1-km-2026-10-12T12-31-45\evidence\HKG_KM_121\HKG_KM_121__ket-qua.png

**Gi?i h?n:** B?ng ch?ng l?ch s? 12/10/2026, ch?a recheck tr?n b?n hi?n t?i. Fingerprint ngu?n kh?ng ghi commit/phi?n b?n s?n ph?m. Kh?ng ??nh k?m ?nh g?c v? ch?a th?ng tin t?i kho?n ho?c d? li?u n?n; ?nh gi? c?c b?. KM_124: ?nh ch? ch?p danh s?ch Lo?i phi?n; k?t lu?n x?a kh?ch d?a RESULT.json v? script ??i chi?u.

**ADO:** Bản nháp trùng mục sạch L-16 bên dưới. Ticket đã có [#8332](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8332) · Priority 4 từ 23/10/2026. Không tạo ticket mới.

### L-17 ? [Ph?ng h?p] API ch?p nh?n m? ph?ng do client t? ??t

**Ph?n lo?i:** Application Bug ? QA x?c nh?n v? y?u c?u log 19/10/2026.

**T?i hi?n:** ??ng nh?p admin_A ? l?y request t?o ph?ng th?t t? UI ? ph?t l?i POST /api/meeting-room v?i meetingRoomCode=PH-QA-AUTOTEST-51 v? t?n t?ng h?p ? t?m v? m? l?i ph?ng.

**Mong ??i:** M? ph?ng do h? th?ng sinh; kh?ng l?u m? do client t? ??t. QA x?c nh?n y?u c?u ng?y 19/10/2026.

**Th?c t?:** POST /api/meeting-room với meetingRoomCode="PH-QA-AUTOTEST-51" → HTTP 200 · phòng mã tự đặt tồn tại=1 · phòng SUA: " PH-QA-AUTOTEST-51 QA-AUTOTEST PH_51 202610121904 SUA Hoạt động "

**Ph?p ?o:** https://hopkhonggiay.ddns.net ? stag ? 2026-10-12T12:05:15.829Z ? alias admin_A ? runId 202610121904 ? self-test 4/4 ? commit/phi?n b?n s?n ph?m kh?ng ghi trong ngu?n.

**Case / b?ng ch?ng:** HKG_PH_51 ? projects/HKG/results/w1-p1-ph-2026-10-12T12-04-22/RESULT.json ? projects\HKG\results\w1-p1-ph-2026-10-12T12-04-22\evidence\HKG_PH_51\HKG_PH_51__ket-qua.png

**Gi?i h?n:** B?ng ch?ng l?ch s? 12/10/2026, ch?a recheck tr?n b?n hi?n t?i. Fingerprint ngu?n kh?ng ghi commit/phi?n b?n s?n ph?m. Kh?ng ??nh k?m ?nh g?c v? ch?a th?ng tin t?i kho?n ho?c d? li?u n?n; ?nh gi? c?c b?. KM_124: ?nh ch? ch?p danh s?ch Lo?i phi?n; k?t lu?n x?a kh?ch d?a RESULT.json v? script ??i chi?u.

**ADO:** Bản nháp trùng mục sạch L-17 bên dưới. Ticket đã có [#8333](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8333) · Priority 4 từ 23/10/2026. Không tạo ticket mới.

### L-18 ? [Ph?ng h?p] Thay s? ?? JPG b?ng PNG v?n gi? hai ?nh

**Ph?n lo?i:** Application Bug ? QA x?c nh?n v? y?u c?u log 19/10/2026.

**T?i hi?n:** T?o ph?ng t?ng h?p v?i s? ?? JPG ? L?u ? S?a ? ch?n PNG thay s? ?? ? L?u ? m? S?a v? quan s?t ?nh.

**Mong ??i:** Ch? gi? m?t ?nh s? ??; ?nh m?i thay ?nh c? (D-33 R-17).

**Th?c t?:** toast="Cập nhật phòng họp thành công" · số ảnh sau thay=2 · đường dẫn ảnh đổi=false

**Ph?p ?o:** https://hopkhonggiay.ddns.net ? stag ? 2026-10-12T12:03:23.534Z ? alias admin_A ? runId 202610121902 ? self-test 4/4 ? commit/phi?n b?n s?n ph?m kh?ng ghi trong ngu?n.

**Case / b?ng ch?ng:** HKG_PH_109 ? projects/HKG/results/w1-p1-ph-2026-10-12T12-02-39/RESULT.json ? projects\HKG\results\w1-p1-ph-2026-10-12T12-02-39\evidence\HKG_PH_109\HKG_PH_109__ket-qua.png

**Gi?i h?n:** B?ng ch?ng l?ch s? 12/10/2026, ch?a recheck tr?n b?n hi?n t?i. Fingerprint ngu?n kh?ng ghi commit/phi?n b?n s?n ph?m. Kh?ng ??nh k?m ?nh g?c v? ch?a th?ng tin t?i kho?n ho?c d? li?u n?n; ?nh gi? c?c b?. KM_124: ?nh ch? ch?p danh s?ch Lo?i phi?n; k?t lu?n x?a kh?ch d?a RESULT.json v? script ??i chi?u.

**ADO:** Bản nháp trùng mục sạch L-18 bên dưới. Ticket đã có [#8334](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8334) · Priority 4 từ 23/10/2026. Không tạo ticket mới.

### L-19 ? [Kh?ch m?i] H? t?n to?n kho?ng tr?ng kh?ng b?o l?i t?i tr??ng

**Ph?n lo?i:** Application Bug ? QA x?c nh?n v? y?u c?u log 19/10/2026.

**T?i hi?n:** M? Kh?ch m?i ? Th?m m?i ? nh?p 5 d?u c?ch v?o H? t?n ? L?u ? quan s?t l?i d??i ? v? toast.

**Mong ??i:** B?o l?i b?t bu?c t?i tr??ng H? t?n khi gi? tr? ch? c? kho?ng tr?ng; QA x?c nh?n ng?y 19/10/2026. Kh?ng y?u c?u nguy?n v?n th?ng b?o.

**Th?c t?:** Họ tên 5 khoảng trắng: lỗi=[] · toast="Yêu cầu của bạn không hợp lệ!" · modal mở=1 · tổng "1-6 / 6 1 10 / trang"/"1-6 / 6 1 10 / trang"

**Ph?p ?o:** https://hopkhonggiay.ddns.net ? stag ? 2026-10-12T12:35:03.044Z ? alias admin_A ? runId 202610121931 ? self-test 4/4 ? commit/phi?n b?n s?n ph?m kh?ng ghi trong ngu?n.

**Case / b?ng ch?ng:** HKG_KM_50 ? projects/HKG/results/w1-p1-km-2026-10-12T12-31-45/RESULT.json ? projects\HKG\results\w1-p1-km-2026-10-12T12-31-45\evidence\HKG_KM_50\HKG_KM_50__ket-qua.png

**Gi?i h?n:** B?ng ch?ng l?ch s? 12/10/2026, ch?a recheck tr?n b?n hi?n t?i. Fingerprint ngu?n kh?ng ghi commit/phi?n b?n s?n ph?m. Kh?ng ??nh k?m ?nh g?c v? ch?a th?ng tin t?i kho?n ho?c d? li?u n?n; ?nh gi? c?c b?. KM_124: ?nh ch? ch?p danh s?ch Lo?i phi?n; k?t lu?n x?a kh?ch d?a RESULT.json v? script ??i chi?u.

**ADO:** Bản nháp trùng mục sạch L-19 bên dưới. Ticket đã có [#8335](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8335) · Priority 4 từ 23/10/2026. Không tạo ticket mới.

### L-20 ? [Kh?ch m?i] X?a ???c kh?ch ?ang ???c tham chi?u trong Lo?i phi?n h?p

**Ph?n lo?i:** Application Bug ? QA x?c nh?n v? y?u c?u log 19/10/2026.

**T?i hi?n:** T?o kh?ch m?i t?ng h?p ? t?o Lo?i phi?n h?p v? g?n kh?ch ?? ? quay l?i Kh?ch m?i ? X?a ? ??ng ? ? t?m l?i kh?ch v? m? Lo?i phi?n.

**Mong ??i:** Ch?n x?a kh?ch ?ang ???c tham chi?u, k?m th?ng b?o r? (D-31 R-7).

**Th?c t?:** D-31 R-7 (chặn kèm thông báo rõ): popup="Xóa khách mời: QA-AUTOTEST KM_124 202610121931? Hủy Đồng ý" · thông báo="Xóa thành công!" · khách còn=0 · lộ lỗi hệ thống=false · Loại phiên vẫn hiện khách đó sau khi xóa=false

**Ph?p ?o:** https://hopkhonggiay.ddns.net ? stag ? 2026-10-12T12:35:03.044Z ? alias admin_A ? runId 202610121931 ? self-test 4/4 ? commit/phi?n b?n s?n ph?m kh?ng ghi trong ngu?n.

**Case / b?ng ch?ng:** HKG_KM_124 ? projects/HKG/results/w1-p1-km-2026-10-12T12-31-45/RESULT.json ? projects\HKG\results\w1-p1-km-2026-10-12T12-31-45\evidence\HKG_KM_124\HKG_KM_124__ket-qua.png

**Gi?i h?n:** B?ng ch?ng l?ch s? 12/10/2026, ch?a recheck tr?n b?n hi?n t?i. Fingerprint ngu?n kh?ng ghi commit/phi?n b?n s?n ph?m. Kh?ng ??nh k?m ?nh g?c v? ch?a th?ng tin t?i kho?n ho?c d? li?u n?n; ?nh gi? c?c b?. KM_124: ?nh ch? ch?p danh s?ch Lo?i phi?n; k?t lu?n x?a kh?ch d?a RESULT.json v? script ??i chi?u.

**ADO:** Bản nháp trùng mục sạch L-20 bên dưới. Ticket đã có [#8336](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8336) · Priority 4 từ 23/10/2026. Không tạo ticket mới.

### L-15 · [Loại phiên họp] Bấm đúp Lưu tạo hai bản ghi

**Phân loại:** Application Bug · QA xác nhận và yêu cầu log 19/10/2026.

**Tái hiện:** Mở Loại phiên họp → Thêm mới → nhập tên tổng hợp chưa có → bấm đúp Lưu → tìm đúng tên.

**Mong đợi:** Chỉ tạo một bản ghi cho thao tác bấm đúp Lưu.

**Thực tế:** double-click Lưu → 2 dòng · toast="Thêm mới loại phiên họp thành công" · thông báo=["Thêm mới loại phiên họp thành công","Thêm mới loại phiên họp thành công"]

**Phép đo:** https://hopkhonggiay.ddns.net · stag · 2026-10-12T11:32:44.973Z · alias admin_A · runId 202610121831 · self-test 4/4 · commit/phiên bản sản phẩm không ghi trong nguồn.

**Case / bằng chứng:** HKG_LPH_116 · projects/HKG/results/w1-p1-lph-2026-10-12T11-31-42/RESULT.json · projects\HKG\results\w1-p1-lph-2026-10-12T11-31-42\evidence\HKG_LPH_116\HKG_LPH_116__ket-qua.png

**Giới hạn:** Bằng chứng lịch sử 12/10/2026, chưa recheck trên bản hiện tại. Fingerprint nguồn không ghi commit/phiên bản sản phẩm. Không đính kèm ảnh gốc vì chứa thông tin tài khoản hoặc dữ liệu nền; ảnh giữ cục bộ.

**ADO:** [#8331](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8331) · Iteration: eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8 · QA đã xác nhận. · Priority 4, QA đặt 23/10/2026.

### L-16 · [Khách mời] Bấm đúp Lưu tạo hai bản ghi

**Phân loại:** Application Bug · QA xác nhận và yêu cầu log 19/10/2026.

**Tái hiện:** Mở Khách mời → Thêm mới → nhập họ tên tổng hợp → bấm đúp Lưu → tìm đúng tên.

**Mong đợi:** Chỉ tạo một khách mời cho thao tác bấm đúp Lưu.

**Thực tế:** double-click Lưu → 2 dòng · toast="Thêm mới khách mời thành công"

**Phép đo:** https://hopkhonggiay.ddns.net · stag · 2026-10-12T12:35:03.044Z · alias admin_A · runId 202610121931 · self-test 4/4 · commit/phiên bản sản phẩm không ghi trong nguồn.

**Case / bằng chứng:** HKG_KM_121 · projects/HKG/results/w1-p1-km-2026-10-12T12-31-45/RESULT.json · projects\HKG\results\w1-p1-km-2026-10-12T12-31-45\evidence\HKG_KM_121\HKG_KM_121__ket-qua.png

**Giới hạn:** Bằng chứng lịch sử 12/10/2026, chưa recheck trên bản hiện tại. Fingerprint nguồn không ghi commit/phiên bản sản phẩm. Không đính kèm ảnh gốc vì chứa thông tin tài khoản hoặc dữ liệu nền; ảnh giữ cục bộ.

**ADO:** [#8332](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8332) · Iteration: eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8 · QA đã xác nhận. · Priority 4, QA đặt 23/10/2026.

### L-17 · [Phòng họp] API chấp nhận mã phòng do client tự đặt

**Phân loại:** Application Bug · QA xác nhận và yêu cầu log 19/10/2026.

**Tái hiện:** Đăng nhập admin_A → lấy request tạo phòng thật từ UI → phát lại POST /api/meeting-room với meetingRoomCode=PH-QA-AUTOTEST-51 và tên tổng hợp → tìm và mở lại phòng.

**Mong đợi:** Mã phòng do hệ thống sinh; không lưu mã do client tự đặt. QA xác nhận yêu cầu ngày 19/10/2026.

**Thực tế:** POST /api/meeting-room với meetingRoomCode="PH-QA-AUTOTEST-51" → HTTP 200 · phòng mã tự đặt tồn tại=1 · phòng SUA: " PH-QA-AUTOTEST-51 QA-AUTOTEST PH_51 202610121904 SUA Hoạt động "

**Phép đo:** https://hopkhonggiay.ddns.net · stag · 2026-10-12T12:05:15.829Z · alias admin_A · runId 202610121904 · self-test 4/4 · commit/phiên bản sản phẩm không ghi trong nguồn.

**Case / bằng chứng:** HKG_PH_51 · projects/HKG/results/w1-p1-ph-2026-10-12T12-04-22/RESULT.json · projects\HKG\results\w1-p1-ph-2026-10-12T12-04-22\evidence\HKG_PH_51\HKG_PH_51__ket-qua.png

**Giới hạn:** Bằng chứng lịch sử 12/10/2026, chưa recheck trên bản hiện tại. Fingerprint nguồn không ghi commit/phiên bản sản phẩm. Không đính kèm ảnh gốc vì chứa thông tin tài khoản hoặc dữ liệu nền; ảnh giữ cục bộ.

**ADO:** [#8333](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8333) · Iteration: eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8 · QA đã xác nhận. · Priority 4, QA đặt 23/10/2026.

### L-18 · [Phòng họp] Thay sơ đồ JPG bằng PNG vẫn giữ hai ảnh

**Phân loại:** Application Bug · QA xác nhận và yêu cầu log 19/10/2026.

**Tái hiện:** Tạo phòng tổng hợp với sơ đồ JPG → Lưu → Sửa → chọn PNG thay sơ đồ → Lưu → mở Sửa và quan sát ảnh.

**Mong đợi:** Chỉ giữ một ảnh sơ đồ; ảnh mới thay ảnh cũ (D-33 R-17).

**Thực tế:** toast="Cập nhật phòng họp thành công" · số ảnh sau thay=2 · đường dẫn ảnh đổi=false

**Phép đo:** https://hopkhonggiay.ddns.net · stag · 2026-10-12T12:03:23.534Z · alias admin_A · runId 202610121902 · self-test 4/4 · commit/phiên bản sản phẩm không ghi trong nguồn.

**Case / bằng chứng:** HKG_PH_109 · projects/HKG/results/w1-p1-ph-2026-10-12T12-02-39/RESULT.json · projects\HKG\results\w1-p1-ph-2026-10-12T12-02-39\evidence\HKG_PH_109\HKG_PH_109__ket-qua.png

**Giới hạn:** Bằng chứng lịch sử 12/10/2026, chưa recheck trên bản hiện tại. Fingerprint nguồn không ghi commit/phiên bản sản phẩm. Không đính kèm ảnh gốc vì chứa thông tin tài khoản hoặc dữ liệu nền; ảnh giữ cục bộ.

**ADO:** [#8334](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8334) · Iteration: eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8 · QA đã xác nhận. · Priority 4, QA đặt 23/10/2026.

### L-19 · [Khách mời] Họ tên toàn khoảng trắng không báo lỗi tại trường

**Phân loại:** Application Bug · QA xác nhận và yêu cầu log 19/10/2026.

**Tái hiện:** Mở Khách mời → Thêm mới → nhập 5 dấu cách vào Họ tên → Lưu → quan sát lỗi dưới ô và toast.

**Mong đợi:** Báo lỗi bắt buộc tại trường Họ tên khi giá trị chỉ có khoảng trắng; QA xác nhận ngày 19/10/2026. Không yêu cầu nguyên văn thông báo.

**Thực tế:** Họ tên 5 khoảng trắng: lỗi=[] · toast="Yêu cầu của bạn không hợp lệ!" · modal mở=1 · tổng "1-6 / 6 1 10 / trang"/"1-6 / 6 1 10 / trang"

**Phép đo:** https://hopkhonggiay.ddns.net · stag · 2026-10-12T12:35:03.044Z · alias admin_A · runId 202610121931 · self-test 4/4 · commit/phiên bản sản phẩm không ghi trong nguồn.

**Case / bằng chứng:** HKG_KM_50 · projects/HKG/results/w1-p1-km-2026-10-12T12-31-45/RESULT.json · projects\HKG\results\w1-p1-km-2026-10-12T12-31-45\evidence\HKG_KM_50\HKG_KM_50__ket-qua.png

**Giới hạn:** Bằng chứng lịch sử 12/10/2026, chưa recheck trên bản hiện tại. Fingerprint nguồn không ghi commit/phiên bản sản phẩm. Không đính kèm ảnh gốc vì chứa thông tin tài khoản hoặc dữ liệu nền; ảnh giữ cục bộ.

**ADO:** [#8335](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8335) · Iteration: eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8 · QA đã xác nhận. · Priority 4, QA đặt 23/10/2026.

### L-20 · [Khách mời] Xóa được khách đang được tham chiếu trong Loại phiên họp

**Phân loại:** Application Bug · QA xác nhận và yêu cầu log 19/10/2026.

**Tái hiện:** Tạo khách mời tổng hợp → tạo Loại phiên họp và gán khách đó → quay lại Khách mời → Xóa → Đồng ý → tìm lại khách và mở Loại phiên.

**Mong đợi:** Chặn xóa khách đang được tham chiếu, kèm thông báo rõ (D-31 R-7).

**Thực tế:** D-31 R-7 (chặn kèm thông báo rõ): popup="Xóa khách mời: QA-AUTOTEST KM_124 202610121931? Hủy Đồng ý" · thông báo="Xóa thành công!" · khách còn=0 · lộ lỗi hệ thống=false · Loại phiên vẫn hiện khách đó sau khi xóa=false

**Phép đo:** https://hopkhonggiay.ddns.net · stag · 2026-10-12T12:35:03.044Z · alias admin_A · runId 202610121931 · self-test 4/4 · commit/phiên bản sản phẩm không ghi trong nguồn.

**Case / bằng chứng:** HKG_KM_124 · projects/HKG/results/w1-p1-km-2026-10-12T12-31-45/RESULT.json · projects\HKG\results\w1-p1-km-2026-10-12T12-31-45\evidence\HKG_KM_124\HKG_KM_124__ket-qua.png

**Giới hạn:** Bằng chứng lịch sử 12/10/2026, chưa recheck trên bản hiện tại. Fingerprint nguồn không ghi commit/phiên bản sản phẩm. Không đính kèm ảnh gốc vì chứa thông tin tài khoản hoặc dữ liệu nền; ảnh giữ cục bộ. KM_124: ảnh chỉ chụp danh sách Loại phiên; kết luận xóa khách dựa RESULT.json và script đối chiếu.

**ADO:** [#8336](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8336) · Iteration: eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8 · QA đã xác nhận. · Priority 4, QA đặt 23/10/2026.

### L-21 · [Phiên họp] Tạo được phiên có ngày bắt đầu trong quá khứ

**Phân loại:** Application Bug · QA xác nhận và yêu cầu log 19/10/2026.

**Tái hiện:** Mở Thêm mới phiên họp, nhập dữ liệu hợp lệ; chọn ngày bắt đầu 11/10/2026 trong lượt chạy ngày 12/10/2026, giờ 09:00; giữ kết thúc 13/10/2026 11:00; Lưu; tìm và mở lại phiên.

**Mong đợi:** Chặn tạo phiên có ngày bắt đầu trong quá khứ (D-33 R-22; QA xác nhận mục #9 ngày 19/10/2026).

**Thực tế:** toast="Thêm mới phiên họp thành công" · inline="" · phiên được tạo=1 (spec: không cho chọn quá khứ; khảo sát 2026-10-06: lịch không chặn ngày quá khứ)

**Phép đo:** https://hopkhonggiay.ddns.net · stag · 2026-10-12T11:32:02.920Z · alias admin_A · RUN_ID 202610121832.

**Bằng chứng:** projects/HKG/results/w2-p1-2026-10-12T11-32-02/RESULT.json · projects\HKG\results\w2-p1-2026-10-12T11-32-02\evidence\HKG_TSP_69\HKG_TSP_69__ket-qua.png

**Giới hạn:** Kết quả lịch sử 12/10/2026, chưa chạy lại hôm nay; commit c933c09 của kho test theo báo cáo tổng, không phải phiên bản sản phẩm.  Chưa có video/network trace; ảnh gốc giữ cục bộ.

**ADO:** [#8337](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8337) · Iteration eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8.

### L-22 · [Phiên họp] Sao chép vẫn điền sẵn tiêu đề phiên nguồn

**Phân loại:** Application Bug · QA xác nhận và yêu cầu log 19/10/2026.

**Tái hiện:** Tạo phiên nháp tổng hợp; trên dòng phiên chọn Sao chép; quan sát form Tạo mới phiên họp và giá trị Tiêu đề.

**Mong đợi:** Tiêu đề trên form Sao chép phải trống để nhập mới; các dữ liệu Loại phiên và Địa điểm được giữ (HKG_TSP_144; QA xác nhận mục #10 ngày 19/10/2026).

**Thực tế:** form «Tạo mới phiên họp»=true · Tiêu đề="QA-AUTOTEST TSP_144 202610121832" · Loại/Địa điểm giữ=true/true

**Phép đo:** https://hopkhonggiay.ddns.net · stag · 2026-10-12T11:32:02.920Z · alias admin_A · RUN_ID 202610121832.

**Bằng chứng:** projects/HKG/results/w2-p1-2026-10-12T11-32-02/RESULT.json · projects\HKG\results\w2-p1-2026-10-12T11-32-02\evidence\HKG_TSP_144\HKG_TSP_144__ket-qua.png

**Giới hạn:** Kết quả lịch sử 12/10/2026, chưa chạy lại hôm nay; commit c933c09 của kho test theo báo cáo tổng, không phải phiên bản sản phẩm.  Chưa có video/network trace; ảnh gốc giữ cục bộ.

**ADO:** [#8338](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8338) · Iteration eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8.

### L-23 · [Trong phiên] Giờ bắt đầu hiển thị sai và đồng hồ chạy từ khoảng 7 giờ

**Phân loại:** Application Bug · QA xác nhận và yêu cầu log 19/10/2026.

**Tái hiện:** Dựng phiên có thời gian địa phương 16:48–18:48 ngày 12/10/2026; chủ trì bắt đầu; thanh_vien tham gia; quan sát giờ trên header, diễn biến Bắt đầu phiên họp và đồng hồ; chờ 10 giây để đối chiếu.

**Mong đợi:** Giờ trên header phải nhất quán với thời gian phiên; đồng hồ tính đúng thời gian đã diễn ra, không khởi đầu khoảng 07:00:00. QA xác nhận mục #11 ngày 19/10/2026.

**Thực tế:** url có join=1=true | header thanh_vien: QA-AUTOTEST DHP_R 202610121644 12/10/2026 09:51 - 18:48 | giờ phiên dự kiến (VN)=16:48 - 18:48 | đồng hồ 07:00:25 → 07:00:35 (Δ=10s) | badge Đang diễn ra

**Phép đo:** https://hopkhonggiay.ddns.net · stag · 2026-10-12T09:51:44.269Z · alias thanh_vien / chu_tri · RUN_ID 202610121644.

**Bằng chứng:** projects/HKG/results/wave3-p0-rerun-2026-10-12T09-44-14/RESULT.json · projects\HKG\results\wave3-p0-rerun-2026-10-12T09-44-14\evidence\HKG_DHP_01\HKG_DHP_01__phong-lan-1.png · projects\HKG\results\wave3-p0-rerun-2026-10-12T09-44-14\evidence\HKG_DHP_01\HKG_DHP_01__phong-lan-2.png

**Giới hạn:** Kết quả lịch sử 12/10/2026, chưa chạy lại hôm nay; commit c933c09 của kho test theo báo cáo tổng, không phải phiên bản sản phẩm. Header ghi 09:51–18:48 trong khi giờ cấu hình 16:48–18:48 và diễn biến bắt đầu 16:51; lệch xấp xỉ 7 giờ, chưa kết luận chính xác nguyên nhân timezone. TSP_77 chỉ PASS phần form/lưới, chưa kiểm trong phòng; gộp cùng hiện tượng, không log thêm TSP_77. Chưa có video/network trace; ảnh gốc giữ cục bộ.

**ADO:** [#8339](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8339) · Iteration eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8.

### L-24 · [Tài liệu phiên] Lưu được chủ đề có tên toàn khoảng trắng

**Phân loại:** Application Bug · QA xác nhận log 19/10/2026.

**Tái hiện:** admin_A → dựng phiên Công bố → Chỉnh sửa → Tài liệu → Thêm chủ đề → Nhập 5 dấu cách vào Tên chủ đề. → Lưu → đọc lại API.

**Mong đợi:** Chặn lưu tên chủ đề chỉ có khoảng trắng, báo lỗi bắt buộc. Nguồn: D-52, blueprint wave 4 dòng 121–123.

**Thực tế:** ✗ Không có toast thành công (Cập nhật phiên họp thành công) · ✗ Không lưu chủ đề tên khoảng trắng (API 1)

**Phép đo:** stag · https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js · alias admin_A · 2026-10-19T04:51:23.777Z · commit kho test 96341f8 · https://hopkhonggiay.ddns.net · runId 202610191150.

**Case / bằng chứng:** HKG_TLC_21 · projects\HKG\results\w4-s1-2026-10-19T04-50-43\RESULT.json · results\w4-s1-2026-10-19T04-50-43\evidence\HKG_TLC_21\HKG_TLC_21__bo-sung-bang-chung.png.

**Kiểm chứng:** self-test 29/29, retries=0; cleanup mỗi case và quét runId còn 0. Không có video/network trace; ảnh TLC_23 sau toast tắt, lỗi lưu trong RESULT.json.

**ADO:** [#8343](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team?workitem=8343) · đã đính kèm ảnh; dùng iteration mặc định ADO vì lịch sprint cấu hình hết hạn. QA chọn sprint/assign/Severity/Priority trên app.

### L-25 · [Tài liệu phiên] Tên chủ đề không cắt khoảng trắng đầu/cuối

**Phân loại:** Application Bug · QA xác nhận log 19/10/2026.

**Tái hiện:** admin_A → dựng phiên Công bố → Chỉnh sửa → Tài liệu → Thêm chủ đề → Nhập 2 dấu cách + tên QA-AUTOTEST có dấu + 2 dấu cách vào Tên chủ đề. → Lưu → đọc lại API.

**Mong đợi:** Cắt khoảng trắng đầu/cuối tên chủ đề trước khi lưu. Nguồn: D-52, blueprint wave 4 dòng 121–123.

**Thực tế:** ✓ Toast thành công (Cập nhật phiên họp thành công) · ✗ Đã cắt khoảng trắng đầu/cuối (API: «  QA-AUTOTEST TLC_22 202610191150 CĐ1  »)

**Phép đo:** stag · https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js · alias admin_A · 2026-10-19T04:51:42.714Z · commit kho test 96341f8 · https://hopkhonggiay.ddns.net · runId 202610191150.

**Case / bằng chứng:** HKG_TLC_22 · projects\HKG\results\w4-s1-2026-10-19T04-50-43\RESULT.json · results\w4-s1-2026-10-19T04-50-43\evidence\HKG_TLC_22\HKG_TLC_22__bo-sung-bang-chung.png.

**Kiểm chứng:** self-test 29/29, retries=0; cleanup mỗi case và quét runId còn 0. Không có video/network trace; ảnh TLC_23 sau toast tắt, lỗi lưu trong RESULT.json.

**ADO:** [#8344](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team?workitem=8344) · đã đính kèm ảnh; dùng iteration mặc định ADO vì lịch sprint cấu hình hết hạn. QA chọn sprint/assign/Severity/Priority trên app.

### L-26 · [Tài liệu phiên] Tên chủ đề đúng 256 ký tự lưu báo lỗi nội bộ

**Phân loại:** Application Bug · QA xác nhận log 19/10/2026.

**Tái hiện:** admin_A → dựng phiên Công bố → Chỉnh sửa → Tài liệu → Thêm chủ đề → Nhập tên chủ đề tổng hợp đúng 256 ký tự. → Lưu → đọc lại API.

**Mong đợi:** Lưu thành công tên chủ đề đúng 256 ký tự, dữ liệu đọc lại khớp chuỗi nhập. Nguồn: D-52, blueprint wave 4 dòng 121–123.

**Thực tế:** ✓ Ô nhận đủ 256 (độ dài 256) · ✗ Toast thành công (Cập nhật phiên họp thất bại: Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn!) · ✗ Lưu đủ 256, khớp từng ký tự (không có)

**Phép đo:** stag · https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js · alias admin_A · 2026-10-19T04:52:00.951Z · commit kho test 96341f8 · https://hopkhonggiay.ddns.net · runId 202610191150.

**Case / bằng chứng:** HKG_TLC_23 · projects\HKG\results\w4-s1-2026-10-19T04-50-43\RESULT.json · results\w4-s1-2026-10-19T04-50-43\evidence\HKG_TLC_23\HKG_TLC_23__bo-sung-bang-chung.png.

**Kiểm chứng:** self-test 29/29, retries=0; cleanup mỗi case và quét runId còn 0. Không có video/network trace; ảnh TLC_23 sau toast tắt, lỗi lưu trong RESULT.json.

**ADO:** [#8345](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team?workitem=8345) · đã đính kèm ảnh; dùng iteration mặc định ADO vì lịch sprint cấu hình hết hạn. QA chọn sprint/assign/Severity/Priority trên app.

### L-27 · [Phiếu lấy ý kiến] Thiếu nút Xóa trên thanh công cụ danh sách

**Phân loại:** Application Bug · QA duyệt #13 ngày 19/10/2026.

**Tái hiện:** Mở danh sách bằng admin_A; quan sát thanh công cụ mặc định và nút từng dòng.

**Mong đợi:** Có nút Xóa trên thanh công cụ ngoài Xóa từng dòng; QA xác nhận #13.

**Thực tế:** Ghi nhận: Tiêu đề trang «Danh sách phiếu lấy ý kiến» · admin | [email] | Danh sách phiếu lấy ý kiến; Ghi nhận: Cột Tiêu đề · Người tạo · Thời gian tạo · Nơi sử dụng · Trạng thái · Hành động · ["Tiêu đề","Người tạo","Thời gian tạo","Nơi sử dụng","Trạng thái","Hành động"]; Ghi nhận: Nút «Làm mới», «Thêm mới», «Tìm kiếm nâng cao» · Đăng xuất · Đóng menu · Thông báo · Làm mới · Thêm mới · Tìm kiếm nâng cao; Lệch: Nút «Xóa» trên thanh (ngoài nút từng dòng) · Đăng xuất · Đóng menu · Thông báo · Làm mới · Thêm mới · Tìm kiếm nâng cao; Ghi nhận: Ô «Tìm theo tiêu đề phiếu» và ô lọc «Trạng thái» · ; Ghi nhận: Lọc trạng thái chọn nhiều giá trị (chưa chấm — chưa có trong khảo sát) · ô #statuses là select thường, chưa thấy chọn nhiều ở bước này

**Phép đo:** https://hopkhonggiay.ddns.net · stag · 2026-10-14T08:20:57.832Z · alias admin_A · commit kho test bddf120 · bundle app-DGInWKRp.js; không đọc phiên bản backend.

**Case / bằng chứng:** HKG_PLQ_08 · projects/HKG/results/w5-plq-a-2026-10-14T08-20-57/results.json · projects/HKG/results/w5-plq-a-2026-10-14T08-20-57/evidence/PLQ_08/PLQ_08__luoi.png

**Giới hạn:** Chưa kiểm nhánh nút xuất hiện sau khi tick dòng. Kết quả lịch sử 14–15/10/2026, chưa tái hiện FAIL trên bản hiện tại; chưa có video/trace.

**ADO:** [#8346](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8346) · Iteration eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8.

**Recheck 25/11/2026:** `HKG_PLQ_08` ×3 **PASS** — thanh có «Xóa». Hệ `imeeting.ddns.net`. **VERIFIED**; chờ QA duyệt regression trước khi xoá mục / đóng ADO. Evidence: `results/w5-plq-a-2026-11-25T05-14-18` · `…T05-21-08` · `…T05-24-34`.

### L-28 · [Phiếu lấy ý kiến] Xóa bộ lọc vẫn giữ tiêu đề và trạng thái

**Phân loại:** Application Bug · QA duyệt #18 ngày 19/10/2026.

**Tái hiện:** Nhập tiêu đề, chọn trạng thái, mở lọc nâng cao, bấm Xóa bộ lọc, quan sát.

**Mong đợi:** Xóa cả tiêu đề và trạng thái đã chọn; QA xác nhận #18.

**Thực tế:** Lệch: Xóa bộ lọc: ô tìm trống, trạng thái không còn giá trị đã chọn · ô «QA-AUTOTEST PLQ_32 202610151909» · trạng thái «Bản Nháp + 0 ...»; Lệch: Tổng phân trang về như trước khi lọc · trước «» · sau «»

**Phép đo:** https://hopkhonggiay.ddns.net · stag · 2026-10-15T12:09:47.731Z · alias admin_A · commit kho test f3dd38e · bundle app-DGInWKRp.js; không đọc phiên bản backend.

**Case / bằng chứng:** HKG_PLQ_32 · projects/HKG/results/ready-wave5-2026-10-15T12-09-46/results.json · projects/HKG/results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_32/PLQ_32__dang-loc.png · projects/HKG/results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_32/PLQ_32__da-xoa.png

**Giới hạn:** Lượt 19/10 BLOCKED TOOL ở locator nút lọc; dùng bằng chứng lịch sử 15/10, không kết luận tổng phân trang. Kết quả lịch sử 14–15/10/2026, chưa tái hiện FAIL trên bản hiện tại; chưa có video/trace.

**ADO:** [#8347](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8347) · Iteration eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8.

**Recheck 25/11/2026:** `HKG_PLQ_32` ×3 **PASS** — Xóa bộ lọc sạch. **VERIFIED**; chờ regression. Evidence: cùng lượt w5-plq-a với #8346.

### L-29 · [Phiếu lấy ý kiến] Mở Sửa không khôi phục đủ loại biểu quyết

**Phân loại:** Application Bug · QA duyệt #19 ngày 19/10/2026.

**Tái hiện:** Tạo phiếu ba vấn đề thuộc Biểu quyết, Chọn một, Chọn nhiều; Hoàn thành; mở Sửa.

**Mong đợi:** Giữ đúng ba loại và phương án của từng vấn đề; QA xác nhận #19.

**Thực tế:** Ghi nhận: Hoàn thành được · Tạo phiếu biểu quyết thành công; Ghi nhận: Đủ 3 nội dung · ["QA vấn đề 1 PLQ_86","QA vấn đề 2 PLQ_86","QA vấn đề 3 PLQ_86"]; Lệch: Đủ 3 loại · ; Ghi nhận: Còn phương án đã nhập · ["Đồng ý","Không đồng ý","QA phương án 1","QA phương án 2","QA phương án 1","QA phương án 2"]

**Phép đo:** https://hopkhonggiay.ddns.net · stag · 2026-10-15T12:09:47.731Z · alias admin_A · commit kho test f3dd38e · bundle app-DGInWKRp.js; không đọc phiên bản backend.

**Case / bằng chứng:** HKG_PLQ_86 · projects/HKG/results/ready-wave5-2026-10-15T12-09-46/results.json · projects/HKG/results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_86/PLQ_86__truoc-luu.png · projects/HKG/results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_86/PLQ_86__sua.png

**Giới hạn:** Ảnh cho thấy radio vấn đề đầu chưa được chọn; chưa phân biệt mất dữ liệu lưu hay lỗi hiển thị, không khẳng định nguyên nhân. Kết quả lịch sử 14–15/10/2026, chưa tái hiện FAIL trên bản hiện tại; chưa có video/trace.

**ADO:** [#8348](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8348) · Iteration eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8.

**Recheck 25/11/2026 (verify-bug):** hệ `imeeting.ddns.net`. `HKG_PLQ_86` ×3 **PASS** — mở Sửa đủ 3 loại (Biểu quyết · Chọn 1 · Chọn nhiều) + phương án. Evidence: `results/w5-ids-2026-11-25T11-37-07` · `…T11-41-32` · `…T11-42-53`. **VERIFIED** — chờ regression.

**Recheck 26/11/2026 (verify-bug):** chứng nhân `HKG_PH_92` PASS (cùng phiên). `HKG_PLQ_86` ×3 **PASS** — đủ 3 loại + phương án. Evidence: `results/w5-ids-2026-11-26T04-05-26` · `…T04-06-45` · `…T04-08-07`. **VERIFIED** — chờ QA duyệt regression (`H-03`); chưa xoá mục / đóng ADO.

### L-30 · [Phiếu lấy ý kiến] Bấm đúp Hoàn thành gây HTTP 500

**Phân loại:** Application Bug · QA duyệt #20 ngày 19/10/2026.

**Tái hiện:** Nhập phiếu hợp lệ, bấm đúp Hoàn thành, quan sát toast và request POST /api/survey; kiểm số phiếu.

**Mong đợi:** Chỉ tạo một phiếu, không HTTP 500 hay thông báo lỗi nội bộ; QA xác nhận #20.

**Thực tế:** Ghi nhận: Chỉ 1 phiếu sau double-click · lưới 1 · API 1 · POST 2 · Tạo phiếu biểu quyết thành công | Tạo phiếu biểu quyết thất bại. Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn!; Lệch: Không 5xx · 500 /api/survey

**Phép đo:** https://hopkhonggiay.ddns.net · stag · 2026-10-15T12:09:47.731Z · alias admin_A · commit kho test f3dd38e · bundle app-DGInWKRp.js; không đọc phiên bản backend.

**Case / bằng chứng:** HKG_PLQ_94 · projects/HKG/results/ready-wave5-2026-10-15T12-09-46/results.json · projects/HKG/results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_94/PLQ_94__double.png · projects/HKG/results/ready-wave5-2026-10-15T12-09-46/evidence/PLQ_94/PLQ_94__luoi.png

**Giới hạn:** Chỉ tạo một phiếu; lỗi ở request thứ hai, không phải tạo trùng. Kết quả lịch sử 14–15/10/2026, chưa tái hiện FAIL trên bản hiện tại; chưa có video/trace.

**ADO:** [#8349](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8349) · Iteration eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8.

### L-31 · [Giấy mời] Tải xuống từ xem trước DOCX không nhận được tệp

**Phân loại:** Application Bug · QA duyệt #21 ngày 19/10/2026.

**Tái hiện:** Phiên Công bố có giấy mời DOCX; Lưu; mở Xem; bấm tải xuống; kiểm file.

**Mong đợi:** Tải đúng DOCX, tên và nội dung; QA xác nhận #21.

**Thực tế:** Tải từ xem trước: «không tải được» (kỳ vọng «QA-AUTOTEST GME_77 202610141503 GM.docx»); document.xml chứa nội dung = false.

**Phép đo:** https://hopkhonggiay.ddns.net · stag · 2026-10-14T08:03:51.060Z · alias admin_A · commit kho test bddf120 · bundle app-DGInWKRp.js; không đọc phiên bản backend.

**Case / bằng chứng:** HKG_GME_77 · projects/HKG/results/w6-gme-p2-2026-10-14T08-03-51/results.json · projects\HKG\results\w6-gme-p2-2026-10-14T08-03-51\evidence\HKG_GME_77\HKG_GME_77__buoc3-xem-truoc.png · projects\HKG\results\w6-gme-p2-2026-10-14T08-03-51\evidence\HKG_GME_77\HKG_GME_77__buoc5-sau-tai.png

**Giới hạn:** Runner chờ download 20 giây không nhận tệp. Chưa có network/video/trace để loại trừ cơ chế tải khác; ghi rõ giới hạn, chưa chạy lại. Kết quả lịch sử 14–15/10/2026, chưa tái hiện FAIL trên bản hiện tại; chưa có video/trace.

**ADO:** [#8350](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8350) · Iteration eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8.

**Bổ sung QA50-30-GME64:** HKG_GME_64 cùng triệu chứng không nhận tệp ở bước file chờ; đã bổ sung phạm vi và giới hạn vào #8350, GET xác minh. Chưa kết luận cùng nguyên nhân.

**Recheck 25/11/2026 (verify-bug):** hệ `imeeting.ddns.net`. Case `HKG_GME_77` **BLOCKED** — form Cập nhật phiên không còn nút «Tải lên giấy mời» (tabs mới). Không đo được đường tải từ xem trước DOCX. Evidence: `results/w6-gme-p2-2026-11-25T09-04-58`.

**Recheck 26/11/2026 (verify-bug):** UI «Thêm giấy mời» / kéo thả trong collapse «Giấy mời và thông báo». `HKG_GME_77` ×3 **PASS** — upload DOCX → Xem (đúng dòng, không tab Xem trước) → tải về đúng tên + `document.xml` có nội dung. Evidence: `results/recheck-gme77-2026-11-26T02-5*`. **VERIFIED*** — chờ QA duyệt regression (`H-03`); chưa xoá mục / đóng ADO.

### L-27 · [Loại phiên họp] Không tự focus ô Tên khi mở form thêm mới (HKG_LPH_51)

**Phân loại:** Application Bug · QA xác nhận log mục #1 ngày 19/10/2026.

**Tái hiện:** Đăng nhập admin_A → Quản lý phiên họp → Loại phiên họp. → Bấm Thêm mới. → Không bấm ô nhập, gõ abc; quan sát ô Tên.

**Mong đợi:** Tự focus ô Tên loại phiên họp khi mở form Thêm mới, để người dùng gõ ngay. Nguồn: D-53; testcase_HKG.xlsx HKG_LPH_51.

**Thực tế:** gõ abc không bấm chuột → ô Tên=""

**Phép đo:** https://hopkhonggiay.ddns.net · stag · commit kho test bddf120; phiên bản sản phẩm không ghi · 2026-10-14T10:31:00.794Z · alias admin_A · runId 202610141731.

**Bằng chứng:** results\w1-p3-lph-2026-10-14T10-31-00\RESULT.json · results\w1-p3-lph-2026-10-14T10-31-00\evidence\HKG_LPH_51\HKG_LPH_51__ket-qua.png.

**Dọn dữ liệu:** Báo cáo nguồn ghi quét runId 202610141731 còn 0.

**Giới hạn:** Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Ảnh cho thấy focus ở nút đóng và ô tên trống; chuỗi phím abc nằm trong script/RESULT, không có video. Ảnh gốc chứa email ở thanh bên nên giữ cục bộ.

**ADO:** [#8351](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8351) — đã tạo, đối chiếu hồ sơ qa-log-next10-20261019.

### L-28 · [Loại phiên họp] Nhấn Enter trong ô Tên không lưu dữ liệu hợp lệ (HKG_LPH_54)

**Phân loại:** Application Bug · QA xác nhận log mục #2 ngày 19/10/2026.

**Tái hiện:** Đăng nhập admin_A → Loại phiên họp → Thêm mới. → Nhập tên tổng hợp QA-AUTOTEST hợp lệ, giữ trạng thái Hoạt động. → Đặt con trỏ tại Tên và nhấn Enter; quan sát form/thông báo; tìm tên vừa nhập trong danh sách.

**Mong đợi:** Nhấn Enter trong ô Tên khi dữ liệu hợp lệ phải thực hiện Lưu. Nguồn: D-53; testcase_HKG.xlsx HKG_LPH_54.

**Thực tế:** Enter trong ô Tên → bản ghi=0 · modal còn=1 · thông báo=""

**Phép đo:** https://hopkhonggiay.ddns.net · stag · commit kho test bddf120; phiên bản sản phẩm không ghi · 2026-10-14T10:31:00.794Z · alias admin_A · runId 202610141731.

**Bằng chứng:** results\w1-p3-lph-2026-10-14T10-31-00\RESULT.json · results\w1-p3-lph-2026-10-14T10-31-00\evidence\HKG_LPH_54\HKG_LPH_54__ket-qua.png.

**Dọn dữ liệu:** Báo cáo nguồn ghi quét runId 202610141731 còn 0.

**Giới hạn:** Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Ảnh chụp danh sách sau khi runner chủ động đóng modal để tìm lại; không dùng ảnh này để chứng minh modal còn mở. Trạng thái modal=1 trước đóng và bản ghi=0 ghi trong RESULT/script. Ảnh có email nên giữ cục bộ.

**ADO:** [#8352](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8352) — đã tạo, đối chiếu hồ sơ qa-log-next10-20261019.

### L-29 · [Tài liệu phiên] Đóng form mất thay đổi chủ đề mà không xác nhận (HKG_TLC_18)

**Phân loại:** Application Bug · QA xác nhận log mục #3 ngày 19/10/2026.

**Tái hiện:** Đăng nhập admin_A, mở Chỉnh sửa một phiên Công bố tổng hợp. → Tab Tài liệu → Thêm chủ đề → nhập tên tổng hợp, chưa bấm Lưu. → Bấm Đóng và quan sát hộp xác nhận; mở lại để đối chiếu chủ đề chưa được lưu.

**Mong đợi:** Đóng form khi có chủ đề thay đổi chưa lưu phải hỏi xác nhận bỏ thay đổi. Nguồn: D-53; testcase_HKG.xlsx HKG_TLC_18.

**Thực tế:** ✗ Đóng khi có thay đổi → hộp hỏi hủy thay đổi (Observed) · ✓ Mở lại không có chủ đề · ✓ Thêm chủ đề rồi F5 → không có chủ đề · Trình duyệt có hỏi «rời trang?» khi F5 — không có hộp thoại native bắt được trong headless (Q-HKG-92, D-31 R-2).

**Phép đo:** https://hopkhonggiay.ddns.net · stag · https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js · 2026-10-12T13:50:49.089Z · alias admin_A · runId 202610122045.

**Bằng chứng:** results\w4-s1-2026-10-12T13-45-42\RESULT.json · results\w4-s1-2026-10-12T13-45-42\evidence\HKG_TLC_18\HKG_TLC_18__hop-hoi.png.

**Dọn dữ liệu:** Nguồn ghi cleanup dữ liệu phiên và đọc lại còn 0.

**Giới hạn:** Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Ảnh chụp sau Đóng, không có video quá trình hoặc trace. Chỉ log thao tác Đóng; không log riêng F5. Ảnh có dữ liệu nền nên giữ cục bộ.

**ADO:** [#8353](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8353) — đã tạo, đối chiếu hồ sơ qa-log-next10-20261019.

**Recheck 25/11/2026 (verify-bug):** UI nhóm (D-78): nút «+» thêm nhóm → Đóng → hộp «Bỏ thay đổi chưa lưu?» → Xác nhận → mở lại không còn nhóm mới. `HKG_TLC_18` ×2 **PASS**. Evidence: `results/recheck-tlc18-*`. **VERIFIED*** (cần thêm 1 lượt khi site ổn) — chờ regression.

**Recheck 26/11/2026 (verify-bug):** `HKG_TLC_18` ×3 **PASS** — Đóng → hộp «Bỏ thay đổi chưa lưu?» → mở lại không còn nhóm. Evidence: `results/recheck-tlc18-2026-11-26T04-0*`. **VERIFIED** — chờ QA duyệt regression; chưa xoá mục / đóng ADO.

### L-30 · [Điều hành phiên] Giờ kết thúc 10:60 tự đổi thành 11:00 và được lưu (HKG_DHP_38)

**Phân loại:** Application Bug · QA xác nhận log mục #4 ngày 19/10/2026.

**Tái hiện:** Chủ trì mở phiên đang diễn ra được dựng cho case. → Mở Chỉnh sửa thời gian, giữ ngày kết thúc, gõ 10:60 tại Giờ kết thúc, chuyển focus. → Bấm Lưu thời gian; quan sát thông báo và đọc lại giờ kết thúc qua API meeting-config.

**Mong đợi:** Giờ kết thúc 10:60 phải báo phút không hợp lệ và không được tự đổi thành 11:00 rồi lưu. Nguồn: D-53; testcase_HKG.xlsx HKG_DHP_38.

**Thực tế:** Giờ kết thúc ĐÃ bị đổi dù giá trị không hợp lệ · giá trị nhập: ngày=(giữ) giờ=10:60 | lỗi trước Lưu: «» | Lưu: đã bấm, thông báo «Phiên họp QA-AUTOTEST DH_T2 202610131333: Thời gian kết thúc mới là 11:00 13/10/2026» | giờ kết thúc server ĐỔI → 11:00

**Phép đo:** https://hopkhonggiay.ddns.net · stag · commit/bundle sản phẩm không ghi trong nguồn · 2026-10-13T06:38:27.886Z · alias chu_tri · runId 202610131333.

**Bằng chứng:** results\wave3-dh-time-2026-10-13T06-33-44\RESULT.json · results\wave3-dh-time-2026-10-13T06-33-44\evidence\HKG_DHP_38\HKG_DHP_38__sau-luu.png.

**Dọn dữ liệu:** Nguồn ghi cleanup dữ liệu phiên và đọc lại còn 0.

**Giới hạn:** Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Chưa chạy lại hiện tại. Fingerprint nguồn không ghi commit/bundle sản phẩm; alias chu_tri đối chiếu runner. Ảnh chứng minh toast giờ mới 11:00, chuỗi nhập 10:60 và kết quả API nằm trong RESULT/script. Sau lưu, phiên đã kết thúc nên các case sau BLOCKED, không dùng chúng làm bằng chứng cho case này.

**ADO:** [#8354](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8354) — đã tạo, đối chiếu hồ sơ qa-log-next10-20261019.

### L-31 · [Trang chủ] Bấm logo không quay về Trang chủ (HKG_TCH_35)

**Phân loại:** Application Bug · QA xác nhận log mục #6 ngày 19/10/2026.

**Tái hiện:** Đăng nhập chu_tri. → Mở /admin/meetings. → Bấm logo/tên iMeeting ở góc trái; quan sát URL và màn đích.

**Mong đợi:** Bấm logo/tên hệ thống phải đưa về Trang chủ /admin. Nguồn: D-53; testcase_HKG.xlsx HKG_TCH_35.

**Thực tế:** từ /admin/meetings bấm logo/tên hệ thống → /admin/meetings

**Phép đo:** https://hopkhonggiay.ddns.net · stag · commit kho test bddf120; phiên bản sản phẩm không ghi · 2026-10-14T11:35:04.896Z · alias chu_tri · runId 202610141827.

**Bằng chứng:** results\w7-tch-rest-2026-10-14T11-27-37\RESULT.json · results\w7-tch-rest-2026-10-14T11-27-37\evidence\HKG_TCH_35\HKG_TCH_35__sau-bam-logo.png.

**Dọn dữ liệu:** Fingerprint nguồn cleanupLeft=0; case điều hướng không tạo dữ liệu.

**Giới hạn:** Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Không có network/video chứng minh riêng click thành công; runner đã gọi click rồi quan sát URL và ảnh sau thao tác. Ảnh gốc có email ở thanh bên nên giữ cục bộ.

**ADO:** [#8355](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8355) — đã tạo, đối chiếu hồ sơ qa-log-next10-20261019.

### L-32 · [Lịch họp cá nhân] Cùng một phiên hiển thị hai sự kiện khi người dùng có hai vai trò (HKG_LH_12)

**Phân loại:** Application Bug · QA xác nhận log mục #7 ngày 19/10/2026.

**Tái hiện:** admin_A dựng phiên tổng hợp qua API, gán chu_tri ở cả vai Chủ trì và Người tham gia. → Công bố phiên. → Đăng nhập chu_tri, mở Lịch họp cá nhân; đối chiếu số sự kiện mang cùng tiêu đề phiên.

**Mong đợi:** Một người có hai vai trò trong cùng phiên chỉ thấy một sự kiện của phiên đó trên lịch. Nguồn: D-53; testcase_HKG.xlsx HKG_LH_12.

**Thực tế:** API cho tạo phiên với chu_tri ở cả vai Chủ trì và Người tham gia; số sự kiện trên lịch chu_tri = 2 (kỳ vọng 1)

**Phép đo:** https://hopkhonggiay.ddns.net · stag · commit/bundle sản phẩm không ghi trong nguồn · 2026-10-14T08:09:55.806Z · alias chu_tri · runId 202610141504.

**Bằng chứng:** results\w7-lh2-2026-10-14T08-04-14\RESULT.json · results\w7-lh2-2026-10-14T08-04-14\evidence\HKG_LH_12\HKG_LH_12__lich-chu-tri.png.

**Dọn dữ liệu:** Nguồn ghi cleanup dữ liệu phiên và đọc lại còn 0.

**Giới hạn:** Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Tiền đề hai vai trò dựng qua API, chưa kiểm khả năng chọn cùng người ở hai vai trò qua form. Ảnh lịch không đọc trọn tiêu đề hai sự kiện; số đếm 2 theo bộ lọc tiêu đề trong runner. Fingerprint nguồn không ghi commit/bundle sản phẩm.

**ADO:** [#8356](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8356) · iteration mặc định ADO; QA chọn sprint, assign, Severity/Priority trên app. Đã đính kèm ảnh đã kiểm tra.

### L-33 · [Phiếu lấy ý kiến] Bấm Hoàn thành hai lần nhanh gây lỗi nội bộ HTTP 500 (HKG_PLQ_94)

**Phân loại:** Application Bug · QA xác nhận log mục #8 ngày 19/10/2026.

**Tái hiện:** Đăng nhập admin_A → Phiếu lấy ý kiến → Thêm mới. → Điền đủ tiêu đề, người điều hành, người biểu quyết và nội dung hợp lệ. → Bấm đúp nhanh Hoàn thành; quan sát toast, POST /api/survey và số phiếu trên lưới/API.

**Mong đợi:** Bấm Hoàn thành hai lần nhanh chỉ tạo một phiếu và không gây lỗi nội bộ/HTTP 500. Nguồn: D-53; testcase_HKG.xlsx HKG_PLQ_94.

**Thực tế:** Chỉ 1 phiếu sau double-click: lưới 1 · API 1 · POST 2 · Tạo phiếu biểu quyết thành công | Tạo phiếu biểu quyết thất bại. Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn! · Không 5xx: 500 /api/survey

**Phép đo:** https://hopkhonggiay.ddns.net · stag · https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js · 2026-10-15T12:09:47.731Z · alias admin_A · runId xem nguồn.

**Bằng chứng:** results\ready-wave5-2026-10-15T12-09-46\results.json · results\ready-wave5-2026-10-15T12-09-46\evidence\PLQ_94\PLQ_94__double.png · results\ready-wave5-2026-10-15T12-09-46\evidence\PLQ_94\PLQ_94__luoi.png.

**Dọn dữ liệu:** phiếu/mẫu xóa 1, còn 0; phiên dọn 0, còn 0

**Giới hạn:** Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Chỉ có một phiếu được tạo; lỗi là phản hồi HTTP 500 của request thứ hai. Ảnh chụp khi toast đã tắt; HTTP và toast được ghi trong parts của results.json. Chưa có video/network trace đầy đủ.

**ADO:** [#8357](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8357) · iteration mặc định ADO; QA chọn sprint, assign, Severity/Priority trên app. Đã đính kèm ảnh đã kiểm tra.

### L-34 · [Phòng họp] Không tự focus ô Tên khi mở Thêm phòng họp (HKG_PH_43)

**Phân loại:** Application Bug · QA xác nhận log mục #1 ngày 19/10/2026.

**Tái hiện:** admin_A → Phòng họp → Thêm mới. → Không click ô nhập, gõ abc. → Quan sát ô Tên phòng họp và phần tử đang focus.

**Mong đợi:** Tự focus ô Tên phòng họp khi mở form thêm mới. Nguồn: D-55; testcase_HKG.xlsx HKG_PH_43.

**Thực tế:** gõ ngay «abc» → ô Tên="" · các ô=["PH1791965724387","","","","",""]

**Phép đo:** https://hopkhonggiay.ddns.net · stag · 2026-10-14T08:32:55.123Z · alias admin_A · runId 202610141513 · commit kho test bddf120; commit/bundle sản phẩm không ghi.

**Bằng chứng:** results\w1-p3-ph-2026-10-14T08-13-21\RESULT.json · results\w1-p3-ph-2026-10-14T08-13-21\evidence\HKG_PH_43\HKG_PH_43__ket-qua.png.

**Giới hạn:** Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Cùng họ triệu chứng với #8351 ở Loại phiên họp, nhưng đây là màn Phòng họp; chưa chứng minh cùng nguyên nhân mã nguồn. Không tạo lại ticket #8351. Không có video/network trace đầy đủ; ảnh gốc giữ cục bộ do có thể chứa email hoặc dữ liệu nền.

**Dọn:** Xem cleanup/báo cáo nguồn; lượt log không tạo hay sửa dữ liệu hệ thống.

**ADO:** [#8358](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8358) · iteration mặc định ADO; QA chọn sprint, assign, Severity/Priority trên app. Ảnh gốc giữ cục bộ; giới hạn bằng chứng đã ghi trong ticket.

### L-35 · [Khách mời] Không tự focus ô Họ và tên khi mở Thêm khách mời (HKG_KM_44)

**Phân loại:** Application Bug · QA xác nhận log mục #2 ngày 19/10/2026.

**Tái hiện:** admin_A → Khách mời → Thêm mới. → Không click ô nhập, gõ abc. → Quan sát ô Họ và tên.

**Mong đợi:** Tự focus ô Họ và tên khi mở form thêm khách mời. Nguồn: D-55; testcase_HKG.xlsx HKG_KM_44.

**Thực tế:** gõ ngay sau khi mở form → Họ và tên=""

**Phép đo:** https://hopkhonggiay.ddns.net · stag · 2026-10-14T10:13:57.979Z · alias admin_A · runId 202610141705 · commit kho test nguồn không ghi; commit/bundle sản phẩm không ghi.

**Bằng chứng:** results\w1-p3-km-2026-10-14T10-05-27\RESULT.json · results\w1-p3-km-2026-10-14T10-05-27\evidence\HKG_KM_44\HKG_KM_44__ket-qua.png.

**Giới hạn:** Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Cùng họ triệu chứng với #8351 ở Loại phiên họp, nhưng đây là màn Khách mời; chưa chứng minh cùng nguyên nhân mã nguồn. Không có video/network trace đầy đủ; ảnh gốc giữ cục bộ do có thể chứa email hoặc dữ liệu nền.

**Dọn:** Nguồn cleanupLeft rỗng (helper dọn case và tìm lại không còn dòng).

**ADO:** [#8359](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8359) · iteration mặc định ADO; QA chọn sprint, assign, Severity/Priority trên app. Ảnh gốc giữ cục bộ; giới hạn bằng chứng đã ghi trong ticket.

### L-36 · [Loại phiên họp] Xóa bộ lọc vẫn giữ từ khóa tìm kiếm (HKG_LPH_48)

**Phân loại:** Application Bug · QA xác nhận log mục #3 ngày 19/10/2026.

**Tái hiện:** admin_A → Loại phiên họp; tìm QA-AUTOTEST và chọn một trạng thái. → Bấm Xóa bộ lọc. → Đọc lại giá trị ô tìm, trạng thái và danh sách.

**Mong đợi:** Xóa bộ lọc phải xóa cả từ khóa và trạng thái, đưa danh sách về phạm vi mặc định. Nguồn: D-55; testcase_HKG.xlsx HKG_LPH_48.

**Thực tế:** sau Xóa bộ lọc: từ khóa="QA-AUTOTEST" · trạng thái="Trạng thái" · tổng trước="1-10 / 19 1 2 10 / trang ĐếnTrang" sau="1-10 / 10 1 10 / trang"

**Phép đo:** https://hopkhonggiay.ddns.net · stag · 2026-10-12T13:57:36.579Z · alias admin_A · runId 202610122056 · commit kho test nguồn không ghi; commit/bundle sản phẩm không ghi.

**Bằng chứng:** results\w1-p2-lph-a-2026-10-12T13-56-54\RESULT.json · results\w1-p2-lph-a-2026-10-12T13-56-54\evidence\HKG_LPH_48\HKG_LPH_48__ket-qua.png.

**Giới hạn:** Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Không suy từ tổng danh sách vì môi trường có thể có lượt test khác; căn cứ chính là từ khóa vẫn còn sau Xóa bộ lọc. Không có video/network trace đầy đủ; ảnh gốc giữ cục bộ do có thể chứa email hoặc dữ liệu nền.

**Dọn:** Nguồn cleanupLeft rỗng (helper dọn case và tìm lại không còn dòng).

**ADO:** [#8360](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8360) · iteration mặc định ADO; QA chọn sprint, assign, Severity/Priority trên app. Ảnh gốc giữ cục bộ; giới hạn bằng chứng đã ghi trong ticket.

### L-37 · [Khách mời] Email có khoảng trắng đầu/cuối bị chặn thay vì trim (HKG_KM_78)

**Phân loại:** Application Bug · QA xác nhận log mục #4 ngày 19/10/2026.

**Tái hiện:** admin_A → Khách mời → Thêm mới. → Nhập tên tổng hợp và email hợp lệ miền example.com có hai dấu cách đầu/cuối. → Bấm Lưu, quan sát lỗi tại ô và số bản ghi được tạo.

**Mong đợi:** Email hợp lệ có khoảng trắng đầu/cuối phải được trim trước khi kiểm tra và lưu. Nguồn: D-55; testcase_HKG.xlsx HKG_KM_78.

**Thực tế:** Email có khoảng trắng hai đầu → KHÔNG lưu: lỗi=["Email không hợp lệ"] · toast="" · bản ghi=0 (EXP: trim rồi lưu)

**Phép đo:** https://hopkhonggiay.ddns.net · stag · 2026-10-12T15:49:34.670Z · alias admin_A · runId 202610122248 · commit kho test nguồn không ghi; commit/bundle sản phẩm không ghi.

**Bằng chứng:** results\w1-p2-km-2026-10-12T15-48-21\RESULT.json · results\w1-p2-km-2026-10-12T15-48-21\evidence\HKG_KM_78\HKG_KM_78__ket-qua.png.

**Giới hạn:** Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Ảnh và thông báo validation chứng minh bị chặn; chưa đo việc trim phía API nếu gửi payload trực tiếp. Không có video/network trace đầy đủ; ảnh gốc giữ cục bộ do có thể chứa email hoặc dữ liệu nền.

**Dọn:** Nguồn cleanupLeft rỗng (helper dọn case và tìm lại không còn dòng).

**ADO:** [#8361](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8361) · iteration mặc định ADO; QA chọn sprint, assign, Severity/Priority trên app. Ảnh gốc giữ cục bộ; giới hạn bằng chứng đã ghi trong ticket.

### L-38 · [Phòng họp] Chọn ảnh sơ đồ 0 byte không có thông báo lỗi (HKG_PH_95)

**Phân loại:** Application Bug · QA xác nhận log mục #6 ngày 19/10/2026.

**Tái hiện:** admin_A → Phòng họp → Thêm mới. → Tại sơ đồ phòng họp chọn shared/upload-fixtures/data/empty/empty_png_0B.png. → Quan sát preview và thông báo lỗi.

**Mong đợi:** Tệp ảnh sơ đồ 0 byte phải bị từ chối kèm thông báo rõ; không yêu cầu nguyên văn. Nguồn: D-55; testcase_HKG.xlsx HKG_PH_95.

**Thực tế:** ảnh 0 byte (EXP: báo «<Tên> không hợp lệ! Không thể tải lên»): xem trước=0 · thông báo=[]

**Phép đo:** https://hopkhonggiay.ddns.net · stag · 2026-10-12T14:55:41.271Z · alias admin_A · runId 202610122155 · commit kho test nguồn không ghi; commit/bundle sản phẩm không ghi.

**Bằng chứng:** results\w1-p2-ph-2026-10-12T14-55-13\RESULT.json · results\w1-p2-ph-2026-10-12T14-55-13\evidence\HKG_PH_95\HKG_PH_95__ket-qua.png.

**Giới hạn:** Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Chỉ log thiếu phản hồi khi từ chối tệp 0 byte; không log vì không có preview, không khẳng định server đã lưu tệp. Không có video/network trace đầy đủ; ảnh gốc giữ cục bộ do có thể chứa email hoặc dữ liệu nền.

**Dọn:** Nguồn cleanupLeft rỗng (helper dọn case và tìm lại không còn dòng).

**ADO:** [#8362](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8362) · iteration mặc định ADO; QA chọn sprint, assign, Severity/Priority trên app. Ảnh gốc giữ cục bộ; giới hạn bằng chứng đã ghi trong ticket.

**Recheck 25/11/2026 (verify-bug):** hệ `imeeting.ddns.net`. Case gốc `HKG_PH_95` **FAIL** — giống lần trước: ảnh 0 byte không thông báo (`xem trước=0 · thông báo=[]`). Evidence: `results/w1-p2-ph-2026-11-25T09-23-33`. **REOPEN** — fix chưa ăn / chưa đổi triệu chứng.

**Recheck 26/11/2026 (verify-bug):** chứng nhân `HKG_PH_92` **PASS**. Case gốc `HKG_PH_95` **FAIL** — **giống** lần 25/11: `xem trước=0 · thông báo=[]`. Evidence: `results/w1-p2-ph-2026-11-26T04-00-25`. **REOPEN** — chuyển ADO về To Do + comment.

### L-40 · [Phiên họp] F5 vẫn giữ từ khóa thay vì đưa bộ lọc về mặc định (HKG_DSP_52)

**Phân loại:** Application Bug · QA xác nhận log mục #8 ngày 19/10/2026.

**Tái hiện:** admin_A → Danh sách phiên họp. → Tìm một tiêu đề QA-AUTOTEST có một kết quả, sau đó nhấn F5. → Đọc lại từ khóa và danh sách sau khi tải lại trang.

**Mong đợi:** F5 ở Danh sách phiên họp đưa bộ lọc về mặc định, mất từ khóa theo D-31 R-3; QA xác nhận lại 19/10/2026. Nguồn: D-55; testcase_HKG.xlsx HKG_DSP_52.

**Thực tế:** sau F5 từ khóa="QA-AUTOTEST 202610151913-P16492 DSP_45" · N=1 (R-3: F5 về mặc định, mất từ khóa)

**Phép đo:** https://hopkhonggiay.ddns.net · stag · 2026-10-15T12:13:07.575Z · alias admin_A · runId 202610151913 · commit kho test f3dd38e; commit/bundle sản phẩm không ghi.

**Bằng chứng:** results\ready-dsp-ui-2026-10-15T12-13-07\RESULT.json · results\ready-dsp-ui-2026-10-15T12-13-07\evidence\HKG_DSP_52\HKG_DSP_52__ket-qua.png.

**Giới hạn:** Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Yêu cầu reset từ khóa theo QA xác nhận lượt này; ticket lịch sử về giữ màn hình sau F5 ở chức năng khác không đồng nghĩa trùng case này. Không có video/network trace đầy đủ; ảnh gốc giữ cục bộ do có thể chứa email hoặc dữ liệu nền.

**Dọn:** Nguồn ghi sotSauDon=0.

**ADO:** [#8364](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8364) · iteration mặc định ADO; QA chọn sprint, assign, Severity/Priority trên app. Ảnh gốc giữ cục bộ; giới hạn bằng chứng đã ghi trong ticket.

### L-41 · [Phiên họp] Từ chối được phiên với lý do toàn khoảng trắng (HKG_VDP_16)

**Phân loại:** Application Bug · QA xác nhận log mục #9 ngày 19/10/2026.

**Tái hiện:** admin_A dựng phiên tổng hợp và Gửi duyệt; người có quyền Duyệt mở phiên Chờ duyệt. → Chọn Từ chối; nhập lý do chỉ có khoảng trắng. → Xác nhận và đọc lại trạng thái phiên.

**Mong đợi:** Lý do từ chối toàn khoảng trắng phải bị chặn như để trống; phiên vẫn Chờ duyệt. Nguồn: D-55; testcase_HKG.xlsx HKG_VDP_16.

**Thực tế:** lý do toàn khoảng trắng → toast="Từ chối phiên họp thành công" · trạng thái=" Nhân dân (Phòng 202) Từ chối " (kỳ vọng như để trống: lỗi, vẫn Chờ duyệt)

**Phép đo:** https://hopkhonggiay.ddns.net · stag · 2026-10-13T06:29:49.625Z · alias quan_ly · runId 202610131329 · commit kho test c933c09; commit/bundle sản phẩm không ghi.

**Bằng chứng:** results\w2-p2b-2026-10-13T06-29-49\RESULT.json · results\w2-p2b-2026-10-13T06-29-49\evidence\HKG_P2_B2\HKG_P2_B2__vdp16.png.

**Giới hạn:** Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Không khẳng định toàn bộ luồng từ chối có lỗi; chỉ nhánh lý do toàn khoảng trắng. Không có video/network trace đầy đủ; ảnh gốc giữ cục bộ do có thể chứa email hoặc dữ liệu nền.

**Dọn:** Nguồn ghi sotSauDon=0.

**ADO:** [#8365](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8365) · iteration mặc định ADO; QA chọn sprint, assign, Severity/Priority trên app. Ảnh gốc giữ cục bộ; giới hạn bằng chứng đã ghi trong ticket.

### L-42 · [Phiên họp] Ngày không tồn tại tự trở về ngày cũ mà không báo lỗi (HKG_TSP_60)

**Phân loại:** Application Bug · QA xác nhận log mục #10 ngày 19/10/2026.

**Tái hiện:** admin_A → Thêm mới phiên họp. → Ở ngày bắt đầu đang có giá trị, nhập 31-04-2027 rồi chuyển focus. → Quan sát giá trị ô, lỗi dưới trường và toast.

**Mong đợi:** Nhập ngày không tồn tại 31-04-2027 phải báo lỗi ngày không hợp lệ; không âm thầm khôi phục ngày cũ. Nguồn: D-55; testcase_HKG.xlsx HKG_TSP_60.

**Thực tế:** gõ «31-04-2027» → ô="13-10-2026" · inline="" · toast="" (kỳ vọng báo lỗi)

**Phép đo:** https://hopkhonggiay.ddns.net · stag · 2026-10-12T15:16:37.558Z · alias admin_A · runId 202610122216 · commit kho test c933c09; commit/bundle sản phẩm không ghi.

**Bằng chứng:** results\w2-p2-2026-10-12T15-16-37\RESULT.json · results\w2-p2-2026-10-12T15-16-37\evidence\HKG_P2_A3\HKG_P2_A3__60.png.

**Giới hạn:** Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Không kết luận server lưu ngày sai; quan sát là giá trị về ngày cũ mà không có thông báo. Không có video/network trace đầy đủ; ảnh gốc giữ cục bộ do có thể chứa email hoặc dữ liệu nền.

**Dọn:** Nguồn ghi sotSauDon=0.

**ADO:** [#8366](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8366) · iteration mặc định ADO; QA chọn sprint, assign, Severity/Priority trên app. Ảnh gốc giữ cục bộ; giới hạn bằng chứng đã ghi trong ticket.

### L-43 · [Phiên họp - Tạo mới] Hiện lỗi Tiêu đề không được để trống ngay khi mở form

**Catalog 23/10/2026:** HKG_TSP_164 (ID cũ HKG_TSP_EARLY_TITLE). Ánh xạ: results/catalog-disposition-20261023/ID-MAPPING.json; không có lượt recheck mới.

**Phân loại:** Application Bug · QA xác nhận log toàn bộ ba phát hiện ngày 19/10/2026.

**Tái hiện:** Đăng nhập admin_A → Phiên họp → Thêm mới → không nhập và không bấm Lưu → quan sát dưới ô Tiêu đề.

**Mong đợi:** Vừa mở Thêm mới, chưa nhập/chưa Lưu thì không hiển thị lỗi bắt buộc Tiêu đề.

**Thực tế:** Tiêu đề rỗng; ngay khi mở form đã hiện Tiêu đề không được để trống.

**Phép đo:** https://hopkhonggiay.ddns.net · stag · 2026-10-19T05:43:16.849Z · alias admin_A · commit kho test 96341f8 · bundle app-DGInWKRp.js; phiên bản backend không đọc được.

**Truy vết:** NEW_TITLE_EARLY_VALIDATION · HKG_TSP_01, HKG_TSP_10 · projects/HKG/results/check-new-meeting-title-1792388596849/RESULT.json · projects/HKG/results/check-new-meeting-title-1792388596849/tao-moi-vua-mo.png

**Giới hạn:** Không suy ra thời điểm validation sau blur/Lưu hoặc trường khác; lỗi chỉ là hiển thị sớm khi vừa mở. Chưa có video/Playwright trace; dùng ảnh, DOM và HTTP phù hợp. Dữ liệu test đã xóa và đọc lại 0.

**ADO:** [#8367](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8367) · Iteration eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8 · đã đính kèm ảnh. · Ticket gốc QA Phuong [#8005](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8005) (cùng triệu chứng; đồng bộ sổ 29/10/2026, không tạo mục L mới).

### L-44 · [Phiên họp - Tìm kiếm nâng cao] Cả 7 bộ lọc trạng thái trả HTTP 400 và lưới trống

**Catalog 23/10/2026:** HKG_DSP_58, HKG_DSP_60 (gộp ID phát sinh HKG_DSP_ADV_STATUS). Ánh xạ: results/catalog-disposition-20261023/ID-MAPPING.json; không có lượt recheck mới.

**Phân loại:** Application Bug · QA xác nhận log toàn bộ ba phát hiện ngày 19/10/2026.

**Tái hiện:** Dựng phiên QA-AUTOTEST Công bố và Đã hủy, đọc lại API xác nhận ANNOUNCED/CANCELLED → mở danh sách → tìm tiền tố đối chứng → Tìm kiếm nâng cao → chọn từng trạng thái, bỏ lựa chọn cũ trước mỗi lượt → đối chiếu lưới và response OData.

**Mong đợi:** Chọn trạng thái phải tải thành công và trả đúng các phiên thuộc trạng thái đó.

**Thực tế:** UI tạo OData status eq 0..6, HTTP 400 vì so sánh enum với Edm.Int32. Hai phiên đối chứng ANNOUNCED/CANCELLED tồn tại nhưng UI trống.

**Phép đo:** https://hopkhonggiay.ddns.net · stag · 2026-10-19T05:32:49.557Z · alias admin_A · commit kho test 96341f8 · bundle app-DGInWKRp.js; phiên bản backend không đọc được.

**Truy vết:** MEETING_ADV_STATUS_ENUM · HKG_DSP_58, HKG_DSP_60 · projects/HKG/results/check-meeting-adv-1792387969556/RESULT.json · projects/HKG/results/check-meeting-adv-1792387969556/ADV_STATUS_6.png

**Giới hạn:** HTTP 400 được đo ở cả bảy lựa chọn; chỉ có fixture dương Công bố/Đã hủy. Không kết luận dữ liệu dương Đang diễn ra/Hoàn thành. Tất cả gộp một nguyên nhân query kiểu dữ liệu. Chưa có video/Playwright trace; dùng ảnh, DOM và HTTP phù hợp. Dữ liệu test đã xóa và đọc lại 0.

**ADO:** [#8368](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8368) · Iteration eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8 · đã đính kèm ảnh và bằng chứng HTTP.

**Recheck 01/12/2026 (verify-bug):** hệ `imeeting.ddns.net`. Chứng nhân PASS (7 nhãn Trạng thái). Case gốc ×3 **PASS**: cả 7 lọc → HTTP **200** (hết 400); nhãn Hoàn thành = «Đã diễn ra»; fixture Công bố hiện đúng. Evidence: `results/probe-8368-adv-status-2026-12-01T10-09-26` · `…T10-10-15` · `…T10-11-05`. **VERIFIED** — chưa xoá mục / đóng ADO (chờ QA duyệt regression).

### L-45 · [Phiên họp - Tìm kiếm nâng cao] Xóa bộ lọc vẫn giữ từ khóa tiêu đề

**Catalog 23/10/2026:** HKG_DSP_70 (gộp ID phát sinh HKG_DSP_ADV_CLEAR). Ánh xạ: results/catalog-disposition-20261023/ID-MAPPING.json; không có lượt recheck mới.

**Phân loại:** Application Bug · QA xác nhận log toàn bộ ba phát hiện ngày 19/10/2026.

**Tái hiện:** Đăng nhập admin_A → Phiên họp → tìm bằng tiêu đề QA-AUTOTEST → mở Tìm kiếm nâng cao, chọn Trạng thái → bấm Xóa bộ lọc → đối chiếu ô từ khóa và năm control nâng cao.

**Mong đợi:** Xóa bộ lọc xóa cả từ khóa và năm ô nâng cao theo TC.

**Thực tế:** Năm ô nâng cao đã xóa, từ khóa vẫn giữ nguyên.

**Phép đo:** https://hopkhonggiay.ddns.net · stag · 2026-10-19T05:32:49.557Z · alias admin_A · commit kho test 96341f8 · bundle app-DGInWKRp.js; phiên bản backend không đọc được.

**Truy vết:** MEETING_ADV_CLEAR_KEYWORD · HKG_DSP_70 · projects/HKG/results/check-meeting-adv-1792387969556/RESULT.json · projects/HKG/results/check-meeting-adv-1792387969556/ADV_CLEAR_ALL.png

**Giới hạn:** Năm ô nâng cao đã trống; không ghi sai thành giữ toàn bộ control. Khác module Loại phiên họp #8360 và Phiếu lấy ý kiến #8347. Chưa có video/Playwright trace; dùng ảnh, DOM và HTTP phù hợp. Dữ liệu test đã xóa và đọc lại 0.

**ADO:** [#8369](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8369) · Iteration eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8 · đã đính kèm ảnh.

### L-46 · [Phiếu biểu quyết] Thiếu nút «Xem chi tiết» trong modal kết quả (HKG_PLB_39, HKG_PLB_42, HKG_PLB_43, HKG_PLB_46, HKG_PLB_48, HKG_PLB_77)

**Phân loại:** Application Bug · QA đã xác nhận log 19/10/2026; recheck ngày 19/10/2026 tái hiện trên build hiện tại.

**Tái hiện:** Tạo phiếu QA-AUTOTEST → mở modal Kết quả ở trạng thái Đang biểu quyết (HKG_PLB_39/46/48), Kết thúc (HKG_PLB_42) hoặc Đã công bố (HKG_PLB_43) → quan sát nút «Xem chi tiết». PLB_48 tiếp tục thao tác xem một người đã gửi, nhưng bị chặn vì không có nút mở chi tiết. PLB_77 cũng không thể mở danh sách hai người để tìm kiếm; ảnh cho thấy vẫn ở modal kết quả.

**Mong đợi:** Modal kết quả có nút «Xem chi tiết» theo testcase/blueprint. Trạng thái Đang biểu quyết có «Kết thúc»; Kết thúc có «Công bố»; Đã công bố chỉ có «Xem chi tiết» và «Đóng».

**Thực tế:** Recheck tách từng case trên build app-DGInWKRp.js: Đang biểu quyết và Đã công bố đều thiếu «Xem chi tiết»; PLB_46 không mở được modal chi tiết; PLB_48 không mở được chi tiết một người. Các nút còn lại đúng theo trạng thái. Cùng triệu chứng, gộp một ticket.

**Phép đo ban đầu:** https://hopkhonggiay.ddns.net · stag · 2026-10-15T11:27:55Z · alias admin_A · RUN_ID 202610151827 · commit kho test f3dd38e · bundle app-DGInWKRp.js.

**Recheck:** https://hopkhonggiay.ddns.net · stag · 2026-10-19T07:43Z–08:02Z · alias admin_A · commit kho test 96341f8 · bundle app-DGInWKRp.js · các lượt PLB_43, PLB_46, PLB_48, PLB_77 chạy riêng, self-test 29/29, môi trường đạt, mỗi lượt cleanup 0.

**Truy vết:** HKG_PLB_39, 42, 43, 46, 48, 77 · batch ban đầu `results/ready-wave5-2026-10-15T11-27-53/` · recheck `results/w5-plb-2026-10-19T07-43-18/`, `07-46-23/`, `07-47-45/`, `08-00-32/` · xác nhận lại PLB_77 trong batch hợp lệ projects/HKG/results/w5-plb-2026-10-19T08-46-12/ · yêu cầu trong `testcases/imeeting/blueprint_wave5_Phieu_20261008.md`.

**Giới hạn:** Không kết luận nguyên nhân mã nguồn. Lượt chạy gộp ngày 19/10 bị INVALIDATED do mẫu đầu ra ngắn bất thường; không dùng verdict lượt đó. Các recheck tách riêng nêu trên đều vệ sinh SẠCH.

**ADO:** [#8373](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8373) · Iteration eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8 · cập nhật cùng ticket, đính kèm bằng chứng mới PLB_43, PLB_46, PLB_48 và PLB_77.

**Recheck 25/11/2026 (verify-bug):** hệ `imeeting.ddns.net`. Chứng nhân `HKG_PLB_42` PASS. Case gốc `HKG_PLB_39` ×3 PASS — modal kết quả có «Xem chi tiết». Evidence: `results/w5-plb-2026-11-25T09-23-53` · `…T09-39-10` · `…T09-40-20`. **VERIFIED** — chưa xoá mục / đóng ADO (chờ regression H-03).

### L-47 · [Thư viện tài liệu] Bấm Tạo hai lần tạo hai thư mục cùng tên (HKG_TVT_36)

**Phân loại:** Application Bug · QA xác nhận log ngày 19/10/2026.

**Tái hiện:** Mở Thư viện văn bản → Tài liệu của tôi → Thư mục mới → nhập tên duy nhất QA-AUTOTEST → bấm Tạo hai lần thật nhanh → làm mới danh sách.

**Mong đợi:** Chỉ tạo một thư mục và một thao tác tạo.

**Thực tế:** Xuất hiện hai thư mục cùng tên; ghi nhận 5 request POST thành công.

**Phép đo:** https://hopkhonggiay.ddns.net · stag · 2026-10-19 · alias admin_A · runId 202610191333 · commit kho test 96341f8 · bundle app-DGInWKRp.js.

**Truy vết:** HKG_TVT_36 · results/ready-tvt-functional-2026-10-19T06-33-52/BATCH-REPORT.md · evidence/HKG_TVT_36/HKG_TVT_36__buoc2-sau-dbl-click.png.

**Giới hạn:** Chứng minh thao tác nhanh hai lần tạo hai thư mục; chưa kết luận cơ chế debounce/idempotency cụ thể. Cleanup đã xóa và đọc lại còn 0 mục QA-AUTOTEST.

**ADO:** [#8375](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8375) · iteration mặc định ADO; QA chọn sprint, assign, Severity/Priority trên app.

**Recheck 25/11/2026:** `HKG_TVT_36` ×3 **PASS** — double-click Tạo → còn 1 thư mục. **VERIFIED**; chờ regression. Evidence: `results/w6-tvt-p2-2026-11-25T05-19-48` · `…T05-28-33` · `…T05-29-02`.

### L-48 · [Điều hành phiên] Gia hạn trùng giờ không hiện cảnh báo xung đột (HKG_DHP_32)

**Phân loại:** Application Bug · QA xác nhận log ngày 19/10/2026.

**Tái hiện:** Tạo hai phiên QA trong cùng phòng; đặt giờ bắt đầu phiên B đúng thời điểm kết thúc ban đầu của phiên A. Khi phiên A đang diễn ra, gia hạn giờ kết thúc thêm 30 phút để chồng lên phiên B.

**Mong đợi:** Hệ thống cảnh báo lịch bị trùng trước khi chấp nhận gia hạn.

**Thực tế:** Không hiện cảnh báo; giá trị kết thúc đổi từ 16:07 thành 16:37 và màn hình có trạng thái chờ duyệt.

**Phép đo:** https://hopkhonggiay.ddns.net · stag · 2026-10-19T07:04:22Z · runId 202610191404 · alias dùng trong runner: tài khoản QA.

**Truy vết:** HKG_DHP_32 · results/wave3-dh-time-rerun-2026-10-19T07-04-22/RESULT.json · evidence/HKG_DHP_32/HKG_DHP_32__trung-phien.png.

**Giới hạn:** Xác nhận thiếu cảnh báo xung đột; chưa đo nơi/người nhận yêu cầu duyệt. Hai phiên kiểm thử đã hủy/xóa và đọc lại còn 0.

**ADO:** [#8376](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8376) · iteration mặc định ADO; QA chọn sprint, assign, Severity/Priority trên app.

### L-49 · [Phiên họp] Gửi duyệt bản sao làm đổi trạng thái phiên nguồn (HKG_TSP_148)

**Phân loại:** Application Bug · QA xác nhận log ngày 19/10/2026.

**Tái hiện:** Tạo phiên nguồn ở trạng thái Bản nháp → sao chép phiên → sửa bản sao → Gửi duyệt bản sao → kiểm tra trạng thái cả hai phiên.

**Mong đợi:** Bản sao chuyển sang Chờ duyệt; phiên nguồn vẫn ở trạng thái Bản nháp.

**Thực tế:** Bản sao ở WAITING_APPROVAL, đồng thời phiên nguồn đổi sang WAITING.

**Phép đo:** https://hopkhonggiay.ddns.net · stag · 2026-10-19T07:28:47Z · runId 202610191428 · alias admin_A · commit kho test 96341f8 · bundle app-DGInWKRp.js.

**Truy vết:** HKG_TSP_148 · results/ready-tsp-refined-2026-10-19T07-28-47/RESULT.json · evidence/HKG_TSP_148/HKG_TSP_148__ket-qua.png.

**Giới hạn:** Log chẩn đoán xác nhận phiên nguồn là Bản nháp trước thao tác; kết quả chỉ kết luận trạng thái nguồn bị đổi khi gửi duyệt bản sao. Cleanup đọc lại còn 0.

**Recheck 2026-10-26:** FAIL, cùng triệu chứng. Nguồn `QA-AUTOTEST TSP_148 202610261559` API `WAITING`, bản sao `… COPY` API `WAITING_APPROVAL`. Toast «Gửi duyệt phiên họp thành công». Lưới lại ghi nguồn «Bản nháp» và bản sao «Chờ duyệt». Dọn đọc lại còn 0. Evidence: `results/recheck-8377-2026-10-26T08-59-17/RESULT.json`.

**ADO:** [#8377](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8377) · 26/10/2026 chuyển từ Ready For Test về **To Do**. Đã comment lý do: recheck HKG_TSP_148 vẫn FAIL, nguồn API `WAITING`, bản sao `WAITING_APPROVAL`.

### L-50 · [Phiếu trong phiên] Đã biểu quyết 1/2 nhưng cả ba phương án đều 0/2, nội dung câu trả lời không khớp phiếu

**Phân loại:** Application Bug · QA báo lỗi và yêu cầu log 19/10/2026.

**Tái hiện:** 1. Đăng nhập admin_A. 2. Mở URL phiên họp được QA chỉ định. 3. Chọn Phiếu lấy ý kiến → phiếu tiêu đề 1 → Xem kết quả. 4. So sánh Đã biểu quyết và các phương án; đọc SurveyResponse và voting của đúng surveyId. Dữ liệu gốc đã có một người gửi, không bỏ phiếu lại hoặc sửa dữ liệu gốc.

**Mong đợi:** Theo QA xác nhận ngày 19/10/2026: phiếu có hai người, ba phương án; câu trả lời đã gửi phải được ghi nhận vào phương án tương ứng. Nội dung khi biểu quyết và nội dung kết quả phải nhất quán.

**Thực tế:** Trên đúng phiếu gốc: Đã biểu quyết 1/2 (50%), nhưng a/b/c đều 0/2 (0%). SurveyResponse có một bản ghi với answerId abe0998d-f653-4241-8c30-614c2f225437. ID này không thuộc ba phương án hiện tại, mà khớp phương án «Đồng ý» của mẫu choosenVotingId. Chưa chứng minh được bước nào gây lệch, không khẳng định nguyên nhân mã nguồn.

**Dấu vân tay:** https://hopkhonggiay.ddns.net/admin/meetings/scheduler?meetingId=8365243a-7771-d2a7-58b6-02c5a961154f&join=1 · stag · 2026-10-19T09:19:47.503Z · alias admin_A · kho test 96341f8 · https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js

**Truy vết:** HKG-REPRO-VOTE-20261019-02 · liên quan HKG_PLB_45 (chưa chạy đủ case) · results/repro-voting-20261019/RESULT.json · ảnh ket-qua-phieu-goc.png.

**Giới hạn:** Chỉ xác minh dữ liệu gốc đã tồn tại; chưa tái hiện mới luồng gửi phiếu. Không có video/trace. Đã đối chiếu các ứng viên ADO, không thấy bug cùng triệu chứng; #8373 là thiếu nút Xem chi tiết, khác phạm vi.

**Dọn dẹp:** Phiếu gốc chỉ đọc. Phiếu/phiên QA tạm đã xóa, đọc lại còn 0; final sweeper không còn dữ liệu tiền tố của lượt này.

**ADO:** [#8378](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8378) · iteration mặc định eCabinet. Liên quan HKG_PLB_45; chưa chạy đủ case. QA chỉnh sprint, assign, Severity/Priority trên app.

### L-51 · [Ủy quyền] Lưu ủy quyền cá nhân trả HTTP 500, chặn kiểm tra HKG_UQ_41

**Catalog 23/10/2026:** HKG_UQ_87 (ID cũ HKG_UQ_41_DELEGATE_HTTP500; HKG_UQ_41 vẫn là case nghiệp vụ riêng). Ánh xạ: results/catalog-disposition-20261023/ID-MAPPING.json; không có lượt recheck mới.

**QA:** Yêu cầu log nếu chưa có ticket, Priority 1 ngày 19/10/2026.

**Phép đo:** https://hopkhonggiay.ddns.net · stag · 2026-10-19T04:52:44.322Z · alias thanh_vien · kho test 96341f8 · https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js.

**Tái hiện:** admin_A tạo và công bố phiên có thanh_vien; thanh_vien mở màn chờ → Ủy quyền thay mặt → chọn nguoi_uy_quyen → Lưu.

**Mong đợi:** Lưu ủy quyền từ UI không trả HTTP 500; hợp lệ thì lưu thành công, không hợp lệ phải báo lỗi nghiệp vụ. Nguồn: README §4.3; run-tc Phase 5.5 API: không 5xx.

**Thực tế:** Trong hai nhánh tiền đề A ủy quyền B, UI chọn được B, bấm Lưu → POST /api/meeting/{id}/delegate trả HTTP 500; toast Lưu thông tin ủy quyền thất bại; đọc lại không có người thay mặt. HKG_UQ_41 chưa tới bước cảnh báo bận nên vẫn BLOCKED.

**Bằng chứng:** projects/HKG/results/wave3-uq41-d40-2026-10-19T04-52-44/RECHECK.json và ảnh A-uy-quyen-B-sau-luu.png. Cleanup nguồn đọc lại 0.

**Giới hạn:** Chưa loại trừ fixture dựng API; không khẳng định lỗi cảnh báo bận. Thiếu video/trace. Kết quả lịch sử cùng ngày.

**ADO:** [#8384](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8384) · Priority = 1, đã PATCH và GET đọc lại xác minh theo yêu cầu QA. Đã tra trùng, đính kèm ảnh qua MCP.

### L-52 · [Phòng họp] Xóa bộ lọc vẫn giữ từ khóa tìm kiếm

**Hồ sơ:** QA50-1 · QA xác nhận log mục #1 ngày 19/10/2026.

**Case:** HKG_PH_41

**Tái hiện:** Mở Phòng họp; nhập từ khóa, chọn trạng thái; bấm Xóa bộ lọc; kiểm tra ô từ khóa và danh sách.

**Mong đợi:** Xóa bộ lọc phải xóa từ khóa và trạng thái, trả danh sách về phạm vi mặc định.

**Thực tế:** HKG_PH_41: sau Xóa bộ lọc: từ khóa="QA-AUTOTEST" · trạng thái="Trạng thái" · tổng trước=9 sau=1

**Dấu vân tay:** https://hopkhonggiay.ddns.net · stag · HKG_PH_41: {}

**Bằng chứng:** Workbook cột K/L · 

**Giới hạn:** Bằng chứng lịch sử 12–15/10/2026; chưa chạy lại trên bản hiện tại. Chưa có video/trace đầy đủ. Giữ ảnh gốc cục bộ, không upload tự động vì có thể có dữ liệu nền. Commit trong nguồn là commit kho test, không tự coi là phiên bản sản phẩm. 

**ADO:** [#8387](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8387) · đã GET đọc lại; iteration eCabinet, QA chỉnh sprint/assign/mức độ trên app.

### L-53 · [Khách mời] Xóa bộ lọc vẫn giữ từ khóa tìm kiếm

**Hồ sơ:** QA50-2 · QA xác nhận log mục #2 ngày 19/10/2026.

**Case:** HKG_KM_41

**Tái hiện:** Mở Khách mời; nhập từ khóa và bộ lọc nâng cao; bấm Xóa bộ lọc; kiểm tra ô tìm kiếm.

**Mong đợi:** Xóa bộ lọc phải xóa từ khóa và các bộ lọc nâng cao.

**Thực tế:** HKG_KM_41: sau Xóa bộ lọc: từ khóa="QA-AUTOTEST" · đơn vị="" · trạng thái="Trạng thái" · tổng trước=5 sau=null

**Dấu vân tay:** https://hopkhonggiay.ddns.net · stag · HKG_KM_41: {}

**Bằng chứng:** Workbook cột K/L · 

**Giới hạn:** Bằng chứng lịch sử 12–15/10/2026; chưa chạy lại trên bản hiện tại. Chưa có video/trace đầy đủ. Giữ ảnh gốc cục bộ, không upload tự động vì có thể có dữ liệu nền. Commit trong nguồn là commit kho test, không tự coi là phiên bản sản phẩm. 

**ADO:** [#8388](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8388) · đã GET đọc lại; iteration eCabinet, QA chỉnh sprint/assign/mức độ trên app.

### L-54 · [Khách mời] Tìm không dấu không ra họ tên có dấu

**Hồ sơ:** QA50-3 · QA xác nhận log mục #3 ngày 19/10/2026.

**Case:** HKG_KM_24

**Tái hiện:** Tạo khách tổng hợp có họ tên tiếng Việt có dấu; tìm cùng tên không dấu; kiểm tra kết quả; dọn khách sau case.

**Mong đợi:** Tìm kiếm không phân biệt dấu tiếng Việt theo D-41.

**Thực tế:** HKG_KM_24: tìm không dấu → 0

**Bổ sung 26/10/2026 (D-79):** cùng quy tắc tìm không dấu phải ra bản ghi có dấu. HKG_LPH_96, ô Địa điểm mặc định của Loại phiên họp: `phong hop` → 0 phòng, `PHÒNG HỌP` → 4 phòng. Ảnh `results/w1-p3-lph-2026-10-14T10-31-00/evidence/HKG_LPH_96/HKG_LPH_96__ket-qua.png`. Không tạo ticket mới.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · stag · HKG_KM_24: {}

**Bằng chứng:** Workbook cột K/L · 

**Giới hạn:** Bằng chứng lịch sử 12–15/10/2026; chưa chạy lại trên bản hiện tại. Chưa có video/trace đầy đủ. Giữ ảnh gốc cục bộ, không upload tự động vì có thể có dữ liệu nền. Commit trong nguồn là commit kho test, không tự coi là phiên bản sản phẩm. 

**ADO:** [#8389](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8389) · Priority 3 · đã đọc lại 26/10/2026, state To Do.

### L-57 · [Điều hành phiên] Thêm thành phần thành công nhưng danh sách và bộ đếm không cập nhật

**Hồ sơ:** QA50-23 · QA xác nhận log mục #23 ngày 19/10/2026.

**Case:** HKG_DHP_79, HKG_DHP_87, HKG_DHP_93

**Tái hiện:** Chủ trì mở phiên đang diễn ra, panel Thành phần tham dự; thêm một người, nhiều người hoặc thêm lại người vừa xóa theo từng case; Lưu; kiểm danh sách, bộ đếm và lịch.

**Mong đợi:** Thêm hoặc thêm lại thành phần hợp lệ phải cập nhật danh sách, tổng thành phần và trạng thái chưa điểm danh tương ứng.

**Thực tế:** HKG_DHP_79: toast «Trong thời gian điểm danh
Kết thúc điểm danh | Thêm thành phần tham dự thành công» | Tổng 5 → 5 | hàng:  | lịch người mới: true
HKG_DHP_87: toast «Trong thời gian điểm danh
Kết thúc điểm danh | Thêm thành phần tham dự thành công» | Tổng 5 → 5
HKG_DHP_93: toast «Trong thời gian điểm danh
Kết thúc điểm danh | Thêm thành phần tham dự thành công» | hàng:  | lịch: true

**Dấu vân tay:** https://hopkhonggiay.ddns.net · stag · HKG_DHP_79: {"url":"https://hopkhonggiay.ddns.net","runId":"202610122229","started":"2026-10-12T15:29:26.727Z","finished":"2026-10-12T15:51:32.894Z"}
HKG_DHP_87: {"url":"https://hopkhonggiay.ddns.net","runId":"202610122229","started":"2026-10-12T15:29:26.727Z","finished":"2026-10-12T15:51:32.894Z"}
HKG_DHP_93: {"url":"https://hopkhonggiay.ddns.net","runId":"202610122229","started":"2026-10-12T15:29:26.727Z","finished":"2026-10-12T15:51:32.894Z"}

**Bằng chứng:** results/wave3-dh-team-2026-10-12T15-29-26/RESULT.json; results/wave3-dh-team-2026-10-12T15-29-26/RESULT.json; results/wave3-dh-team-2026-10-12T15-29-26/RESULT.json · results\wave3-dh-team-2026-10-12T15-29-26\evidence\HKG_DHP_79\HKG_DHP_79__sau.png · results\wave3-dh-team-2026-10-12T15-29-26\evidence\HKG_DHP_87\HKG_DHP_87__sau.png · results\wave3-dh-team-2026-10-12T15-29-26\evidence\HKG_DHP_93\HKG_DHP_93__sau.png

**Giới hạn:** Bằng chứng lịch sử 12–15/10/2026; chưa chạy lại trên bản hiện tại. Chưa có video/trace đầy đủ. Giữ ảnh gốc cục bộ, không upload tự động vì có thể có dữ liệu nền. Commit trong nguồn là commit kho test, không tự coi là phiên bản sản phẩm. Chưa có đối chứng API đủ để kết luận nguyên nhân; mô tả triệu chứng danh sách/bộ đếm, không khẳng định mất dữ liệu. 

**Recheck 2026-10-26:** chứng nhân `HKG_DHP_81` PASS (chọn rồi Hủy, Tổng 6 → 6). Đơn vị cấu hình `00003.00001.00003` không còn trên hệ, seed dùng mã `00002`. `HKG_DHP_79` FAIL, triệu chứng đổi: bộ đếm 6 → 7 (lần trước đứng 5 → 5), toast thêm thành công, lịch người mới còn, hàng không có chữ «Chưa điểm danh». `HKG_DHP_87` PASS 1 lần: Tổng 7 → 9. `HKG_DHP_93` FAIL, triệu chứng đổi: không chọn lại được người vừa xóa, không có toast thêm thành công, hàng trống, lịch vẫn còn. Dọn đọc lại 0. Evidence: `results/wave3-dh-team-rerun-2026-10-26T10-44-34/RESULT.json`. Chưa đủ 3 lần cho case đã pass, chưa đóng ADO.

**ADO:** [#8392](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8392) · đã GET đọc lại; iteration eCabinet, QA chỉnh sprint/assign/mức độ trên app.

**Recheck 2026-10-30:** chứng nhân `HKG_DHP_81` PASS; `79` FAIL (thiếu «Chưa điểm danh»); `87` PASS 1 lần; `93` FAIL (không thêm lại sau xóa). Comment REOPEN trên ADO; **chuyển state → To Do** (rev 9). Evidence: `results/wave3-dh-team-rerun-2026-10-30T04-45-53/` · ADO #8392 rev 9 (To Do).

**Recheck 26/11/2026 (verify-bug):** hệ `imeeting.ddns.net`. UI thêm thành phần đổi (nút «+» theo vai trò → drawer checkbox); bộ đếm «Tổng/…» không còn trên panel — chấm theo số card / hàng. Tool: sửa `pickPerson` + null-safe counters trong `run-wave3-dh-team.js`. Chứng nhân `HKG_DHP_81` ×3 **PASS**. Case gốc `HKG_DHP_79` · `87` · `93` ×3 **PASS** (toast thành công · danh sách + lịch cập nhật). Evidence: `results/wave3-dh-team-rerun-2026-11-26T05-13-10` · `…T05-26-28` · `…T05-39-22`. **VERIFIED** — chờ QA duyệt regression; chưa xoá mục / đóng ADO (state vẫn To Do).

### L-58 · [Giấy mời] Khung xem trước DOCX thiếu chức năng toàn màn hình

**Hồ sơ:** QA50-32 · QA xác nhận log mục #32 ngày 19/10/2026.

**Case:** HKG_GME_78

**Tái hiện:** Phiên có giấy mời DOCX; mở Xem trước; tìm và thao tác chức năng toàn màn hình.

**Mong đợi:** Có chức năng toàn màn hình cho xem trước DOCX theo phạm vi QA xác nhận.

**Thực tế:** HKG_GME_78: Xem trước không có icon toàn màn hình (aria-label thấy: home, calendar, appstore, user, clock-circle, team, check-square, folder-open, apartment, form, mobile, Đăng xuất, logout, Đóng menu, menu-fold, Thông báo, bell, Làm mới, reload, Thêm, plus, close-circle, search, Lọc, filter, Quản trị, setting, Sao chép, copy, Sửa, edit, Xóa, delete, left, right, down, Đóng, close, info-circle, unordered-list, folder, inbox, ellipsis, Clear, Tạo mới giấy mời, Tải lên giấy mời, file-add, caret-up, caret-down, Sửa tên giấy mời, Thêm vào thư viện cá nhân, Xem, eye, Tải xuống, download, question-circle, Chuyển sang sửa, 100%).

**Dấu vân tay:** https://hopkhonggiay.ddns.net · stag · HKG_GME_78: {"url":"https://hopkhonggiay.ddns.net","runId":"202610141503","commit":"bddf120","started":"2026-10-14T08:03:51.060Z","accounts":["admin_A","thanh_vien","chu_tri","thu_ky","ho_tro"],"bundle":"app-DGInWKRp.js","selftest":"ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)"}

**Bằng chứng:** results/w6-gme-p2-2026-10-14T08-03-51/results.json · results\w6-gme-p2-2026-10-14T08-03-51\evidence\HKG_GME_78\HKG_GME_78__buoc3-xem-truoc.png

**Giới hạn:** Bằng chứng lịch sử 12–15/10/2026; chưa chạy lại trên bản hiện tại. Chưa có video/trace đầy đủ. Giữ ảnh gốc cục bộ, không upload tự động vì có thể có dữ liệu nền. Commit trong nguồn là commit kho test, không tự coi là phiên bản sản phẩm. 

**ADO:** [#8393](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8393) · đã GET đọc lại; iteration eCabinet, QA chỉnh sprint/assign/mức độ trên app.

### L-59 · [Giấy mời] Người tham gia không thấy giấy mời đã lưu trên màn chờ

**Hồ sơ:** QA50-33 · QA xác nhận log mục #33 ngày 19/10/2026.

**Case:** HKG_GME_90, HKG_GME_93

**Tái hiện:** Admin lưu giấy mời DOCX vào phiên Công bố có thanh_vien; đăng nhập thanh_vien, mở màn chờ; kiểm giấy mời lần đầu, mở lại và F5.

**Mong đợi:** Người tham gia thấy giấy mời đã lưu, xem/tải được và vẫn thấy sau mở lại hoặc F5.

**Thực tế:** HKG_GME_90: Lưu «Cập nhật phiên họp thành công»; mục A = false; mục B = false; số «Xem giấy mời» = 0; «Tải giấy mời» = 0.
HKG_GME_93: Lần 1 có = false; lần 2 (từ Trang chủ) có = false; sau F5 có = false. (KS 08/10 ghi lần 2 rỗng — FAIL tiềm năng.)

**Dấu vân tay:** https://hopkhonggiay.ddns.net · stag · HKG_GME_90: {"url":"https://hopkhonggiay.ddns.net","runId":"202610131456","commit":"c933c09","started":"2026-10-13T07:56:29.089Z","accounts":["admin_A","thanh_vien"],"bundle":"app-DGInWKRp.js","selftest":"ĐẠT — alias, phiên mẫu, nút Sửa, fixture","hygiene":"SẠCH"}
HKG_GME_93: {"url":"https://hopkhonggiay.ddns.net","runId":"202610131456","commit":"c933c09","started":"2026-10-13T07:56:29.089Z","accounts":["admin_A","thanh_vien"],"bundle":"app-DGInWKRp.js","selftest":"ĐẠT — alias, phiên mẫu, nút Sửa, fixture","hygiene":"SẠCH"}

**Bằng chứng:** results/w6-gme-p1-2026-10-13T07-56-29/results.json; results/w6-gme-p1-2026-10-13T07-56-29/results.json · results\w6-gme-p1-2026-10-13T07-56-29\evidence\HKG_GME_90\HKG_GME_90__man-cho.png · results\w6-gme-p1-2026-10-13T07-56-29\evidence\HKG_GME_93\HKG_GME_93__lan-1.png · results\w6-gme-p1-2026-10-13T07-56-29\evidence\HKG_GME_93\HKG_GME_93__lan-2.png

**Giới hạn:** Bằng chứng lịch sử 12–15/10/2026; chưa chạy lại trên bản hiện tại. Chưa có video/trace đầy đủ. Giữ ảnh gốc cục bộ, không upload tự động vì có thể có dữ liệu nền. Commit trong nguồn là commit kho test, không tự coi là phiên bản sản phẩm. 

**ADO:** [#8394](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8394) · đã GET đọc lại; iteration eCabinet, QA chỉnh sprint/assign/mức độ trên app.

### L-60 · [Kết luận] Mở sửa không điền sẵn nội dung kết luận

**Hồ sơ:** QA50-36 · QA xác nhận log mục #36 ngày 19/10/2026.

**Case:** HKG_KL_28

**Tái hiện:** Chủ trì tạo một kết luận; bấm Sửa trên chính dòng đó; kiểm tra nội dung ô sửa trước khi gõ.

**Mong đợi:** Bấm Sửa kết luận phải điền sẵn đúng nội dung cũ để người dùng chỉnh sửa.

**Thực tế:** HKG_KL_28: Ô sửa điền sẵn = «»; request: POST 200; hiện nội dung mới = true; sau F5 còn bản mới = true; còn bản cũ riêng = true.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · stag · HKG_KL_28: {"url":"https://hopkhonggiay.ddns.net","runId":"202610131522","commit":"c933c09","started":"2026-10-13T08:22:21.727Z","accounts":["admin_A","chu_tri","thu_ky","thanh_vien"],"bundle":"app-DGInWKRp.js","selftest":"ĐẠT — 4 alias, phiên mẫu","hygiene":"SẠCH"}

**Bằng chứng:** results/w6-kl-p1-2026-10-13T08-22-21/results.json · results\w6-kl-p1-2026-10-13T08-22-21\evidence\HKG_KL_28\HKG_KL_28__buoc-sua.png · results\w6-kl-p1-2026-10-13T08-22-21\evidence\HKG_KL_28\HKG_KL_28__sau-sua.png

**Giới hạn:** Bằng chứng lịch sử 12–15/10/2026; chưa chạy lại trên bản hiện tại. Chưa có video/trace đầy đủ. Giữ ảnh gốc cục bộ, không upload tự động vì có thể có dữ liệu nền. Commit trong nguồn là commit kho test, không tự coi là phiên bản sản phẩm. Chỉ log ô sửa trống; không kết luận bản ghi bị nhân đôi từ số đếm DOM cũ. 

**ADO:** [#8395](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8395) · đã GET đọc lại; iteration eCabinet, QA chỉnh sprint/assign/mức độ trên app.

### L-61 · [Thư viện tài liệu] Bấm Thư mục mới tại gốc không phản hồi và thiếu thông báo chặn

**Hồ sơ:** QA50-39 · QA xác nhận log mục #39 ngày 19/10/2026.

**Case:** HKG_TVT_23

**Tái hiện:** Đăng nhập admin_A; mở Thư viện tài liệu ở gốc; bấm Thư mục mới; quan sát dialog hoặc thông báo chặn.

**Mong đợi:** Không cho tạo thư mục ở gốc thì phải có thông báo chặn rõ ràng, không để nút không phản hồi.

**Thực tế:** HKG_TVT_23: Dialog mở = false; thông báo = «»; lưới gốc 4→4 dòng; có thư mục case = false.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · stag · HKG_TVT_23: {"url":"https://hopkhonggiay.ddns.net","runId":"202610131616","commit":"c933c09","started":"2026-10-13T09:16:14.403Z","accounts":["admin_A","thanh_vien","chu_tri"],"bundle":"app-DGInWKRp.js","selftest":"ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có","hygiene":"SẠCH"}

**Bằng chứng:** results/w6-tvt-p1-2026-10-13T09-16-14/results.json · results\w6-tvt-p1-2026-10-13T09-16-14\evidence\HKG_TVT_23\HKG_TVT_23__buoc2-thong-bao.png

**Giới hạn:** Bằng chứng lịch sử 12–15/10/2026; chưa chạy lại trên bản hiện tại. Chưa có video/trace đầy đủ. Giữ ảnh gốc cục bộ, không upload tự động vì có thể có dữ liệu nền. Commit trong nguồn là commit kho test, không tự coi là phiên bản sản phẩm. 

**ADO:** [#8396](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8396) · đã GET đọc lại; iteration eCabinet, QA chỉnh sprint/assign/mức độ trên app.

**Recheck 25/11/2026:** `HKG_TVT_23` ×3 **PASS** — gốc bị chặn tạo thư mục + toast đúng. **VERIFIED**; chờ regression. Evidence: `results/w6-tvt-p1-2026-11-25T05-19-31` · `…T05-28-00` · `…T05-28-16`.

### L-62 · [Thư viện tài liệu] Tên thư mục có khoảng trắng đầu cuối bị từ chối thay vì trim

**Hồ sơ:** QA50-41 · QA xác nhận log mục #41 ngày 19/10/2026.

**Case:** HKG_TVT_27

**Tái hiện:** Vào Thư viện cá nhân; Thư mục mới; nhập hai dấu cách + tên QA-AUTOTEST có dấu + hai dấu cách; bấm Tạo; kiểm tra tên đã trim.

**Mong đợi:** Trim khoảng trắng đầu/cuối tên thư mục trước khi kiểm tra và tạo, D-31 R-10; QA xác nhận mục #41.

**Thực tế:** HKG_TVT_27: Tạo tên có 2 dấu cách đầu/cuối: KHÔNG tạo được. Toast «Tên tệp hoặc thư mục " QA-AUTOTEST TVT_27 202610141850 TM " chứa các ký tự không hợp lệ. Vui lòng sử dụng tên khác. Tên tệp hoặc thư mục hợp lệ không được kết thúc bằng dấu chấm hoặc khoảng trắng và không chứa bất kỳ ký tự sau đây: \ /: *? "<> |»; dialog «Thư mục Tên tệp hoặc thư mục " QA-AUTOTEST TVT_27 202610141850 TM " chứa các ký tự không hợp lệ. Vui lòng sử dụng tên khác. Tên tệp hoặc thư mục hợp lệ không được kết thúc bằng dấu chấm hoặc khoảng trắng và không chứa bấ». Không có dòng ở lưới. [PENDING Q-HKG-213 phần cắt khoảng trắng].

**Dấu vân tay:** https://hopkhonggiay.ddns.net · stag · HKG_TVT_27: {"url":"https://hopkhonggiay.ddns.net","runId":"202610141850","commit":"bddf120","started":"2026-10-14T11:50:14.986Z","accounts":["admin_A","chu_tri","thanh_vien"],"bundle":"app-DGInWKRp.js","selftest":"ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có","hygiene":"SẠCH"}

**Bằng chứng:** results/w6-tvt-p2-2026-10-14T11-50-14/results.json · results\w6-tvt-p2-2026-10-14T11-50-14\evidence\HKG_TVT_27\HKG_TVT_27__buoc1-sau-tao.png

**Giới hạn:** Bằng chứng lịch sử 12–15/10/2026; chưa chạy lại trên bản hiện tại. Chưa có video/trace đầy đủ. Giữ ảnh gốc cục bộ, không upload tự động vì có thể có dữ liệu nền. Commit trong nguồn là commit kho test, không tự coi là phiên bản sản phẩm. 

**ADO:** [#8397](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8397) · đã GET đọc lại; iteration eCabinet, QA chỉnh sprint/assign/mức độ trên app.

### L-63 · [Khách mời] Chấp nhận email chứa ký tự bị cấm theo quy tắc QA

**Hồ sơ:** QA50-50 · QA xác nhận log mục #50 ngày 19/10/2026.

**Case:** HKG_KM_82, HKG_KM_87

**Tái hiện:** Thêm khách tổng hợp với các trường bắt buộc hợp lệ; lần lượt nhập email $trang@example.com và trâng@example.com ở hai case độc lập; Lưu; kiểm validation và bản ghi.

**Mong đợi:** Theo QA xác nhận riêng cho HKG ngày 19/10/2026: chặn email có ký tự $ ở phần tên và email có dấu tiếng Việt; báo lỗi và không tạo khách. Đây là quy tắc dự án, không khẳng định chuẩn email chung.

**Thực tế:** HKG_KM_82: Email «$trang@example.com» → lỗi=[] · toast="Thêm mới khách mời thành công" · bản ghi tạo ra=1 · không hiện chữ «Email không hợp lệ» như EXP — ghi nhận thông báo thực tế
HKG_KM_87: Email «trâng@example.com» → lỗi=[] · toast="Thêm mới khách mời thành công" · bản ghi tạo ra=1 · không hiện chữ «Email không hợp lệ» như EXP — ghi nhận thông báo thực tế

**Dấu vân tay:** https://hopkhonggiay.ddns.net · stag · HKG_KM_82: {}
HKG_KM_87: {}

**Bằng chứng:** Workbook cột K/L; Workbook cột K/L · 

**Giới hạn:** Bằng chứng lịch sử 12–15/10/2026; chưa chạy lại trên bản hiện tại. Chưa có video/trace đầy đủ. Giữ ảnh gốc cục bộ, không upload tự động vì có thể có dữ liệu nền. Commit trong nguồn là commit kho test, không tự coi là phiên bản sản phẩm. 

**ADO:** [#8398](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8398) · đã GET đọc lại; iteration eCabinet, QA chỉnh sprint/assign/mức độ trên app.


### L-64 · [Phiên họp] Bị chặn tạo phiên khi để trống giấy mời

**Hồ sơ:** HKG-QA-20261020-01 · QA yêu cầu log ngày 20/10/2026.

**Phân loại:** Application Bug (PRODUCT_BUG); bằng chứng partial, QA xác nhận trực tiếp; chưa chạy lại trong lượt log.

**Tái hiện:** 1. Đăng nhập bằng tài khoản có quyền tạo phiên. 2. Mở Thêm phiên họp, điền đầy đủ các trường bắt buộc hợp lệ. 3. Để trống giấy mời. 4. Bấm Lưu.

**Mong đợi:** Tạo phiên thành công khi không có giấy mời, nếu các trường bắt buộc khác hợp lệ. QA xác nhận giấy mời không bắt buộc ngày 20/10/2026; thay phần giấy mời tại D-36 R-27.

**Thực tế:** QA báo hiện tại để trống giấy mời bị báo lỗi và chặn tạo phiên. Quan sát lịch sử ghi thông báo «Vui lòng thêm giấy mời cho phiên họp»; chưa xác minh nguyên văn trên bản hiện tại.

**Case liên quan:** HKG_TSP_160 (không sửa testcase hoặc verdict lịch sử).

**Dấu vân tay:** https://hopkhonggiay.ddns.net/admin/meetings · QA báo ngày 20/10/2026; phiên bản sản phẩm, giờ quan sát và alias hiện tại chưa được cung cấp. Báo cáo lịch sử 12/10: admin_A và các alias QA; commit c933c09 là commit kho test; bundle không đọc lại.

**Nguồn:** projects/HKG/results/w2-p0-TONG-HOP-20261012/BATCH-REPORT.md; hội thoại QA 20/10/2026.

**Giới hạn:** Chưa có bằng chứng mới từ AI; không upload ảnh gốc có thể chứa dữ liệu cá nhân. Lượt log chỉ đọc hồ sơ, không tạo dữ liệu test.

**ADO:** [#8405](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8405) · iteration eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8 (QA xác nhận 20/10/2026); đã GET đọc lại title và iteration.


### L-66 · [Tài liệu phiên] Người hỗ trợ vẫn thấy tài liệu không công khai ngoài danh sách truy cập

**Hồ sơ:** QA-CONFIRM-20261020-HKG_TLT_42 · QA chọn #3/#4 và yêu cầu log trong hội thoại 20/10/2026.

**Phân loại:** Application Bug.

**Case:** HKG_TLT_42

**Tái hiện:** 1. Tạo phiên có Chủ trì, Thư ký, Thành viên, Hỗ trợ và hai tài liệu TL1/TL2. 2. Sửa TL1: bật Tài liệu không công khai, tắt Đồng bộ từ chủ đề, chỉ chọn Thành viên. 3. Giữ TL2 công khai. 4. Lưu, mở lại xác minh cờ và người được truy cập. 5. Đăng nhập ho_tro, mở màn chờ → Tài liệu phiên họp.

**Mong đợi:** TL1 bật Tài liệu không công khai, tắt Đồng bộ từ chủ đề, chỉ cho Thành viên: Hỗ trợ không thấy TL1; vẫn thấy TL2 công khai.

**Thực tế:** Sau lưu và mở lại: TL1 bật Tài liệu không công khai, tắt Đồng bộ từ chủ đề, chỉ có QA-AUTOTEST Thành viên; TL2 công khai. Thành viên thấy TL1; Hỗ trợ vẫn thấy cả TL1 và TL2. Đã chụp cờ và danh sách dưới cả hai alias, dọn phiên đọc lại 0.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · stag · bundle app-DGInWKRp.js · 20/10/2026 · alias admin_A, thanh_vien, ho_tro. Commit 96341f8 là kho test, không phải commit sản phẩm.

**Nguồn / bằng chứng:** results\w4-corrected-s2-2026-10-20T03-44-49\RESULT.json · results\w4-corrected-s2-2026-10-20T03-44-49\evidence\HKG_TLT_42\HKG_TLT_42__popup-TL1-da-dat-khong-cong-khai.png · results\w4-corrected-s2-2026-10-20T03-44-49\evidence\HKG_TLT_42\HKG_TLT_42__doc-lai-TL1.png · results\w4-corrected-s2-2026-10-20T03-44-49\evidence\HKG_TLT_42\HKG_TLT_42__assert-cuoi.png · results\w4-corrected-s2-2026-10-20T03-44-49\evidence\HKG_TLT_42\HKG_TLT_42__ho_tro-man-cho.png · results\w4-corrected-s2-2026-10-20T03-44-49\evidence\HKG_TLT_42\HKG_TLT_42__thanh_vien-man-cho.png

**Kiểm chứng:** Self-test chung 29/29; cleanup đợt đọc lại còn 0 tại results/qa50-resume-20261020/FINAL-VERIFICATION.json. Không có video/trace đầy đủ; không suy đoán nguyên nhân backend.

**Recheck 2026-10-26:** FAIL, cùng triệu chứng trên UI mới. Nút `…` (nhãn Thêm hành động) → Chỉnh sửa. Bật «Tài liệu không công khai», tắt «Đồng bộ từ chủ đề», truy cập còn QA-AUTOTEST Thành viên. Màn chờ «Tài liệu phiên họp»: thành viên thấy TL1; hỗ trợ vẫn thấy cả TL1 và TL2. API ghi cả hai file `isPublic=false`. Dọn đọc lại 0. Evidence: `results/w4-s2-2026-10-26T11-33-36/RESULT.json` và `evidence/HKG_TLT_42/HKG_TLT_42__ho_tro-man-cho.png`.

**ADO:** [#8409](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8409) · 26/10/2026 chuyển từ Ready For Test về **To Do**. Đã comment lý do recheck.


### L-68 · [Điều hành phiên] Xóa thành viên nhưng người đó vẫn ở phòng sau khi bị xóa khỏi phiên — tái hiện #5502

**Hồ sơ:** HKG-QA-20261020-DHP_89-REPRO-01 · QA yêu cầu log lại ngày 20/10/2026 vì #5502 đã Done nhưng lỗi tái hiện trở lại.

**Phân loại:** Application Bug (tái hiện sau ticket đã Done).

**Case:** HKG_DHP_89

**Tái hiện:** 1. Tạo phiên đang diễn ra với Chủ trì, Thành viên và Hỗ trợ. 2. Thành viên và Hỗ trợ cùng vào phòng. 3. Chủ trì mở quản lý thành phần, chọn Xóa ở dòng Thành viên và xác nhận đúng modal. 4. Đọc lại cấu hình thành phần, lịch cá nhân của Thành viên và trạng thái phòng của cả Thành viên lẫn Hỗ trợ.

**Mong đợi:** Sau khi Chủ trì xác nhận xóa thành viên khỏi phiên đang diễn ra, người đó bị đưa khỏi phòng ngay và không thể tiếp tục truy cập phiên; phiên cũng không còn trên lịch của người đó.

**Thực tế:** Modal xác nhận đúng thành viên; POST /api/meeting-attendees trả HTTP 200; GET lại cấu hình xác nhận thành viên đã bị xóa; lịch trước/sau=true/false. Tuy nhiên tài khoản thanh_vien vẫn ở URL phòng có join=1 và không bị đưa ra; tài khoản ho_tro đối chứng vẫn ở phòng. Bằng chứng ghi checks.biDayKhoiPhong=false.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · stag · bundle app-DGInWKRp.js · 2026-10-20T06:17:04Z · alias admin_A, chu_tri, thanh_vien, ho_tro. Commit 96341f8 là commit kho test, không phải phiên bản sản phẩm.

**Nguồn / bằng chứng:** projects/HKG/results/dhp89-direct-2026-10-20T06-17-04/RESULT.json; ảnh HKG_DHP_89__xac-nhan.png, HKG_DHP_89__thanh-vien-sau-xoa.png, HKG_DHP_89__ho-tro-doi-chung.png. Cleanup đọc lại còn 0.

**Ticket liên quan:** [#5502](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Meeting%20Phase%201?workitem=5502) đã Done; QA xác nhận log ticket mới do lỗi tái hiện lại.

**ADO:** [#8418](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8418) · ticket mới do tái hiện sau khi #5502 đã Done; iteration đã được QA xác nhận cho HKG ngày 20/10/2026.

**Recheck 25/11/2026 (verify-bug):** hệ `imeeting.ddns.net`.
- Lượt sáng: FAIL/`REOPEN` do matcher tên cũ → **chưa Xóa thật** (Automation Issue); lịch còn là hệ quả.
- Lượt `2026-11-25T07-58-16`: Xóa đúng card `.participant-custom-card` → `matKhoiDs=true`, `biDayKhoiPhong=true`, **`matLich=true`** (UI `/admin/meetings/scheduler` · `.e-appointment`, **không phải API**; lịch trước/sau `true/false`). Ảnh `HKG_DHP_89__lich-sau-xoa.png` không còn thẻ DH_T2P. Grade từng FAIL chỉ vì `hopXacNhan` (đọc modal lệch banner) — không phải lỗi sản phẩm.
- **Kết luận sản phẩm:** hết lỗi lịch sau xóa (khớp QA thử tay). **VERIFIED*** — PASS `results/wave3-dh-team-rerun-2026-11-25T08-22-28` (×1; cần ×3 + duyệt regression trước khi xoá mục / đóng ADO).

---

## Bổ sung từ remote 7f4849b — giữ nguyên hồ sơ nguồn

Các mục dưới đây mang mã L-10 đến L-15 trên remote, trùng mã với hồ sơ cục bộ nhưng khác nội dung. Dùng tiền tố REMOTE-7f4849b để phân biệt; chưa kết luận gộp lỗi hay thay đổi xác nhận QA. Nội dung và bằng chứng nguồn được giữ để đối soát.

---

### REMOTE-7f4849b-L-10 · [Thư viện tài liệu] Bấm nút «Tạo» 2 lần nhanh tạo 2 thư mục trùng tên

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

### REMOTE-7f4849b-L-11 · [Thư viện tài liệu] Tải tệp lên thư mục cấp 2 bị hiển thị sai ở cả thư mục cha

**Luật:** E-05 Application Bug · QA ghi nhận ngày 19/10/2026

**Tái hiện:**
1. Tạo thư mục cấp 1 (`TM-A`), trong `TM-A` tạo tiếp thư mục cấp 2 (`TM-B`).
2. Mở vào trong `TM-B`, bấm «Tải lên» một tệp PDF.
3. Quay lại thư mục cha `TM-A` kiểm tra.

**Mong đợi:** Tệp PDF chỉ nằm trong thư mục con `TM-B`. Thư mục cha `TM-A` chỉ chứa thư mục `TM-B`, không chứa tệp vừa tải.

**Thực tế:** Tệp PDF xuất hiện ở cả thư mục cấp 2 (`TM-B`) và hiển thị lộn xộn ở cả thư mục cha cấp 1 (`TM-A`).

**Phép đo:** `https://hopkhonggiay.ddns.net` · commit `cf338ca` · 2026-10-19T06:00:00.995Z · RUN_ID `202610191300`.
**Case:** `HKG_TVT_41` · **Ảnh:** `projects/HKG/results/w6-tvt-p2-2026-10-19T06-00-00/evidence/HKG_TVT_41/HKG_TVT_41__buoc4-TM-A.png`.

**ADO:** [#8458](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8458) · Priority 3 · iteration eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8 · QA yêu cầu log 23/10/2026. Sổ gốc L-80.

---

### REMOTE-7f4849b-L-12 · [Thư viện tài liệu] Thao tác «Hủy duyệt» tài liệu trong Thư viện dùng chung không hiển thị đúng trạng thái

**Luật:** E-05 Application Bug · QA ghi nhận ngày 19/10/2026

**Tái hiện:**
1. Chọn một tài liệu đã được duyệt trong «Thư viện dùng chung».
2. Bấm nút **«Hủy duyệt»** trên thanh công cụ.
3. Quan sát thông báo popup và sự thay đổi trạng thái của tệp trên lưới dùng chung.

**Mong đợi:** Có popup/thông báo kết quả hủy duyệt thành công; tệp chuyển trạng thái rõ ràng hoặc được thu hồi về Thư viện cá nhân theo đúng nghiệp vụ.

**Thực tế:** Thao tác Hủy duyệt không có thông báo toast/popup phản hồi rõ ràng; hệ thống xóa mất tệp ở phía hiển thị dùng chung nhưng trạng thái kiểm soát luồng duyệt chưa được cập nhật tường minh.

**Phép đo:** `https://hopkhonggiay.ddns.net` · commit `cf338ca` · 2026-10-19T06:19:37.119Z · RUN_ID `202610191319`.
**Case:** `HKG_TVT_86` · **Ảnh:** `projects/HKG/results/w6-tvt-p2-2026-10-19T06-19-37/evidence/HKG_TVT_86/HKG_TVT_86__buoc3-sau-huy-duyet.png`.

**ADO:** [#8459](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8459) · Priority 3 · iteration eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8 · QA yêu cầu log 23/10/2026. Sổ gốc L-81.

---

### REMOTE-7f4849b-L-13 · [Danh sách phiên họp] Request OData API trả về mã lỗi HTTP 400 khi thao tác lưới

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

### REMOTE-7f4849b-L-14 · [Danh sách phiên họp] Checkbox «Chọn tất cả» đếm sai số lượng dòng (11/10 dòng)

**Luật:** E-05 Application Bug · QA ghi nhận ngày 19/10/2026

**Tái hiện:**
1. Mở danh sách phiên họp ở trang có 10 dòng dữ liệu.
2. Tick chọn vào ô checkbox **«Chọn tất cả»** ở đầu bảng.
3. Đếm số dòng được đánh dấu chọn trong DOM.

**Mong đợi:** Chọn tất cả phải chọn toàn bộ bản ghi của bộ lọc trên mọi trang, không chỉ trang đang mở. QA chốt 23/10/2026, cùng D-41 / Q-HKG-75.

**Thực tế:** Hệ thống tick chọn thành **11 dòng** (bị đếm dư 1 phần tử ẩn hoặc header/ghost row).

**Phép đo:** `https://hopkhonggiay.ddns.net/admin/meetings` · commit `cf338ca` · 2026-10-19T06:38:36.920Z.
**Case:** `HKG_DSP_23` · **Bằng chứng:** `projects/HKG/results/w2-dsp-rest-2026-10-19T06-38-36/evidence/HKG_DSP_23/HKG_DSP_23__ket-qua.png`.

**ADO:** [#8460](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8460) · Priority 3 · iteration eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8 · QA yêu cầu log 23/10/2026. Sổ gốc L-82. Kỳ vọng đã sửa theo QA: chọn full mọi trang.

---

### REMOTE-7f4849b-L-15 · [Trang chủ / Quản lý tài khoản] Truy cập trang thông tin tài khoản /Account/Manage trả về lỗi HTTP 500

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

**Mong đợi:** Chỉ hiển thị lỗi trường bắt buộc còn trống khi người dùng thực sự Lưu/Hoàn thành. Đổi lựa chọn trên form chưa submit không báo lỗi bắt buộc cho các trường chưa nhập. Mở form cũng không được hiện lỗi bắt buộc trước khi Lưu.

**Thực tế:** Tiêu đề của mẫu không được để trống; Nội dung biểu quyết không được để trống; Nội dung phương án không được bỏ trống; Nội dung phương án không được bỏ trống

**Bổ sung QA 28/10/2026:** Chỉ mở «Tạo mới mẫu phiếu biểu quyết» (chưa click/Lưu) đã hiện «Nội dung biểu quyết không được để trống»; chọn loại Chọn 1 / Chọn nhiều vẫn hiện «Nội dung phương án không được bỏ trống» khi chưa Lưu. Case: HKG_MP_18, HKG_MP_32. Đã comment trên #8423, không tạo ticket mới.

**Dấu vân tay:** {"url":"https://hopkhonggiay.ddns.net","time":"2026-10-20T09:52:28.837Z","alias":"admin_A","bundle":["https://hopkhonggiay.ddns.net/assets/app-CpUiujqk.js"]} · thời điểm case 2026-10-20T09:53:01.838Z

**Bằng chứng:** results/early-validation-1792489948743/RESULT.json (ID mau-doi-lua-chon-1) · mau-doi-lua-chon-1.png cùng thư mục.

**Giới hạn:** Ảnh và DOM cùng ghi nhận lỗi Tiêu đề, Nội dung, Phương án. Lượt đo trước đó đã bấm lựa chọn mặc định Biểu quyết rồi chuyển sang Chọn 1 phương án; không khẳng định mọi radio đều là nguyên nhân độc lập. Không có video/trace; không tạo bản ghi hoặc fixture cần dọn. Nhánh «mở form» ngày 28/10 là quan sát manual QA, chưa có ảnh/JSON mới trong repo.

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

**Recheck 25/11/2026 (verify-bug):** Email nằm trong collapse «Cấu hình nâng cao › Giấy mời và thông báo». Bật «Gửi Email thông báo» trước Lưu → **không** báo «Tiêu đề email…» sớm. `HKG_EARLY_8424` ×3 **PASS**. Evidence: `results/probe-8424-email-2026-11-25T11-25-20` · `…T11-39-07` · `…T11-46-00`. **VERIFIED** — chờ regression.

**Recheck 26/11/2026 (verify-bug):** `HKG_EARLY_8424` ×3 **PASS** — bật Gửi Email, không báo tiêu đề sớm. Evidence: `results/probe-8424-email-2026-11-26T04-01-04` · `…T04-01-21` · `…T04-01-37`. **VERIFIED** — chờ QA duyệt regression; chưa xoá mục / đóng ADO.

### L-75 · [Thư viện tài liệu] Lưới chỉ hiển thị một phần dòng và dữ liệu tràn khỏi khung

**Case:** HKG_TVT_20 · **Phân loại:** Application Bug · QA đã cho phép log các lỗi còn lại sau đối chiếu actual/expected ngày 21/10/2026.

**Mong đợi:** Theo HKG_TVT_20: thanh công cụ, cây và lưới không vỡ/chồng chữ khi zoom 80%/200%; cho phép menu … hoặc cuộn. Dữ liệu phải hiển thị trong khung lưới, không bị cắt một phần dòng/tràn ra ngoài đường viền.

**Thực tế:** Bố cục lưới bị cắt ở cả 100%, 80% và 200%. Vùng thân lưới .e-content lần lượt cao 21/25/28 CSS px, nhỏ hơn chiều cao dòng 52/53.44/65 CSS px; nội dung dòng tràn ra ngoài đường viền lưới, không hiển thị trọn dòng. Ở 200% menu … mở được, hộp Thư mục mở/đóng được và có thể cuộn/focus ô tìm/truy cập dòng; không kết luận mất chức năng hoặc không cuộn được. Browser độc lập ở 100% tái hiện cùng bố cục; stylesheet tải đủ, không có requestfailed. Không quy lỗi chỉ cho zoom 200%.

**Tái hiện:** Đăng nhập admin_A, mở Thư viện tài liệu. → Mở Thư viện cá nhân → Tài liệu của tôi. → Quan sát khung lưới ở 100%; đặt browser zoom 80% rồi 200%. → Mở menu …, mở/đóng hộp Thư mục; cuộn xuống lưới và quan sát nội dung dòng so với đường viền.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · stag · admin_A · app-CpUiujqk.js · 2026-10-21T04:18:09.749Z · native zoom chrome.tabs.getZoom và devicePixelRatio.

**Bằng chứng:** results/qa3-closeout-20261021/failure-bundle.json; results/recheck-qa3-2026-10-21T04-18-09-749Z/RESULT.json; ảnh zoom-200-doi-chung-dong.png, zoom-200-menu.png, normal-browser-100.png và TVT_20-ZOOM.json cùng thư mục nguồn.

**Kiểm trùng:** ADO theo HKG_TVT_20 không có; các ticket chứa lưới/cắt đã đọc, không cùng triệu chứng (21/10/2026). MCP sai org trả401; gọi client với org bpn25106 theo bug-routing.yml thành công, không đổi credential.

**ADO:** [#8441](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8441) · iteration eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8 · QA xác nhận log 22/10/2026. Lịch sprint trong repo không có ngày 22/10; dùng sprint HKG đã xác nhận trước đó. Kiểm trùng title HKG_TVT_20: 0 ticket. Ảnh giữ cục bộ.

**Giới hạn:** Có ảnh/DOM/native zoom và browser đối chứng; chưa có video/trace. Không suy nguyên nhân CSS; chỉ xác nhận triệu chứng bố cục. Không tạo dữ liệu ở TVT_20.

---

### L-76 · [Phòng họp / Khách mời] Bấm Làm mới vẫn giữ các dòng đã chọn

**Phân loại:** Application Bug · QA xác nhận log ngày 22/10/2026.

**Case:** HKG_PH_128, HKG_KM_142

**Tái hiện:** 1. Đăng nhập admin_A. 2. Mở Phòng họp, tạo hai phòng, tìm theo tên lượt, tick cả hai dòng. 3. Bấm Làm mới. 4. Lặp các bước trên màn Khách mời với hai khách mời.

**Mong đợi:** Làm mới tải lại dữ liệu và bỏ hết check (D-31 R-3).

**Thực tế:** Trước Làm mới có 2 dòng được chọn. Sau Làm mới vẫn còn 2 dòng được chọn, kể cả ô đầu bảng. Cùng triệu chứng trên Phòng họp và Khách mời.

**Bổ sung 26/10/2026 (D-79):** HKG_LPH_27, Loại phiên họp. Chọn 2 dòng rồi bấm Làm mới, vẫn còn 2 dòng được chọn. Ảnh `results/w1-p3-lph-2026-10-14T10-31-00/evidence/HKG_LPH_27/HKG_LPH_27__ket-qua.png`. Không tạo ticket mới.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · stag · admin_A · commit c1db645 · bundle app-CYedtNye.js · Phòng họp 2026-10-22T06:07:50.561Z · Khách mời 2026-10-22T06:08:41.895Z. Self-test 29/29.

**Bằng chứng:** results/u247-catalog-2026-10-22T06-07-50/RESULT.json và HKG_PH_128.png; results/u247-catalog-2026-10-22T06-08-41/RESULT.json và HKG_KM_142.png. Ảnh giữ cục bộ vì góc màn hình có tài khoản. Đã dọn, đọc lại còn 0.

**Kiểm trùng:** Không có ticket cùng triệu chứng. #8363 là Làm mới liên tiếp trả HTTP 400 trên Danh sách phiên, khác màn và khác hiện tượng.

**ADO:** [#8442](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8442) · Priority 3 · đã đọc lại 26/10/2026, state To Do. Ảnh giữ cục bộ.

**Giới hạn:** Ảnh chụp lúc tooltip Làm mới còn hiện và các dòng vẫn được chọn; số dòng chọn trước/sau lấy từ phép đo, không suy từ tooltip.

---

### L-77 · [Phòng họp] Esc và click ngoài form đã nhập không hỏi xác nhận

**Phân loại:** Application Bug · QA xác nhận log ngày 22/10/2026.

**Case:** HKG_PH_132

**Tái hiện:** 1. Đăng nhập admin_A. 2. Mở Phòng họp → Thêm mới, nhập tên. 3. Nhấn Esc. 4. Mở lại Thêm mới, nhập tên, click ra ngoài form. 5. Tìm lại tên vừa nhập.

**Mong đợi:** Form đã nhập thì Esc và click ngoài hỏi xác nhận. Đồng ý đóng thì bỏ dữ liệu, không tự lưu (D-31 R-2).

**Thực tế:** Cả Esc và click ngoài đều không có hộp xác nhận (asks=0) và không tạo dòng (rows=0).

**Bổ sung 26/10/2026 (D-79):** đã nhập rồi bấm ra ngoài phải hiện popup xác nhận. Không hiện:
- HKG_LPH_114: bấm ra ngoài, modal vẫn mở, không có popup xác nhận. Ảnh `results/w1-p3-lph-2026-10-14T10-31-00/evidence/HKG_LPH_114/HKG_LPH_114__ket-qua.png`.
- HKG_KM_120: bấm nền không đóng, hộp hỏi = 0. Ảnh `results/w1-p3-km-2026-10-14T10-05-27/evidence/HKG_KM_120/HKG_KM_120__ket-qua.png`.
- HKG_TSP_17: bấm ra ngoài, form vẫn mở. Ảnh `results/w2-tsp-rest-2026-10-15T10-44-23/evidence/HKG_TSP_17/HKG_TSP_17__ket-qua.png`.
- HKG_TSP_16: đóng form Thêm phiên đã nhập dở, hộp xác nhận = 0, form đóng, không tạo phiên. Ảnh `results/w2-p2-2026-10-12T15-16-37/evidence/HKG_P2_A1/HKG_P2_A1__dong-do.png`.
Không tạo ticket mới.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · stag · admin_A · commit c1db645 · bundle app-CYedtNye.js · 2026-10-22T06:07:50.561Z. Self-test 29/29.

**Bằng chứng:** results/u247-catalog-2026-10-22T06-07-50/RESULT.json và HKG_PH_132.png. Ảnh là danh sách trống sau khi form đã đóng, giữ cục bộ vì góc màn hình có tài khoản. Đã dọn, đọc lại còn 0.

**Kiểm trùng:** Không có ticket cùng triệu chứng trên form Thêm phòng họp.

**ADO:** [#8443](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8443) · Priority 3 · đã đọc lại 26/10/2026, state To Do. Ảnh giữ cục bộ.

**Giới hạn:** Ảnh không bắt được khoảnh khắc hộp xác nhận vì hộp không xuất hiện. Kết luận dựa trên bộ đếm hộp xác nhận và số dòng đọc lại.

### L-78 · Lỗi mất phiên sau làm mới DSP 35

**Luật:** E-05 Application Bug · H-02 QA xác nhận log 2026-10-23

**Tái hiện:** 1. Đăng nhập admin_A, tạo phiên DSP_35. 2. Mở cùng danh sách ở tab thứ hai và gửi duyệt phiên. 3. Quay lại tab đầu, bấm Làm mới.

**Mong đợi:** Dòng phiên DSP_35 vẫn hiển thị trạng thái «Chờ duyệt».

**Thực tế:** Tab thứ hai báo «Gửi duyệt phiên họp thành công»; sau Làm mới ở tab đầu, dòng DSP_35 biến mất khỏi danh sách.

**Case:** `HKG_DSP_35` · **Chạy lại:** `node projects/HKG/run-w2-dsp-rest.js HKG_DSP_35`

**ADO:** [#8449](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8449)

**Recheck 25/11/2026 (verify-bug):** `HKG_DSP_35` ×1 **PASS** — Gửi duyệt thành công; sau Làm mới dòng còn, trạng thái **Chờ duyệt**. Evidence: `results/recheck-dsp35-*/RESULT.json`.

**Recheck 26/11/2026:** thêm ×2 **PASS** (đủ 3/3) — sau Gửi duyệt listText có **Chờ duyệt**. Evidence: `results/recheck-dsp35-*` (26/11). **VERIFIED*** — chờ regression; chưa xoá mục / đóng ADO.

---

### L-79 · [Phiên họp] Xóa phiên cuối trang 2 khiến danh sách trang 1 trống dù còn 10 phiên

**Phân loại:** Application Bug · QA yêu cầu tạo ADO ngày 23/10/2026.

**Case:** HKG_DSP_22.

**Tái hiện:** admin_A tại đúng tenant imeeting → Danh sách phiên họp → lọc Chờ duyệt trên 11 phiên QA chuẩn bị → 10 dòng/trang → trang 2 có 1 dòng → Xóa → Đồng ý.

**Mong đợi:** Tự về trang 1 và hiển thị đủ 10 dòng, nhãn 1-10 / 10. Nguồn: testcase_HKG.xlsx, sheet Phiên họp - Danh sách, HKG_DSP_22 bước 5.

**Thực tế:** Xóa HTTP 204; trang active 1, nhãn 1-10 / 10 nhưng bảng Trống, 0 dòng. Hai request sau xóa vẫn $skip=10, trả 200/count=10/value rỗng. F5 chuyển $skip=0, trả và hiển thị 10 dòng. Sau thêm 4 giây trước F5 vẫn trống.

**Dấu vân tay:** https://hopkhonggiay.ddns.net/admin/meetings · tenant imeeting · admin_A · bundle app-JXy6TVHG.js · 2026-10-23T06:58:02.351Z · self-test 29/29.

**Bằng chứng:** results/manual-dsp-repro-20261023/BATCH-REPORT.md và ba ảnh hkg-dsp22-before-delete.png, hkg-dsp22-after-delete-empty.png, hkg-dsp22-after-f5-ten-rows.png. Không có video/trace. Ảnh main không chứa thông tin tài khoản.

**Dữ liệu:** Không seed thêm, xóa đúng 1 phiên QA cho phép và đọc lại đã mất; giữ 10 phiên còn lại. Phiên thăm dò riêng đã dọn, quét prefix còn 0.

**Kiểm trùng:** #8317 cùng triệu chứng ở Loại phiên họp, khác màn. #8363 là Làm mới liên tiếp trả HTTP 400, khác trigger và response. Chưa thấy ticket cùng HKG_DSP_22.

**ADO:** [#8456](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8456) · QA xác nhận bug và sprint ngày 23/10/2026. Đã đính kèm 3 ảnh và đọc lại xác minh. Không gồm phản ánh tạo mới chưa tái hiện.

---

### L-80 · [Thư viện tài liệu] Tải tệp lên thư mục cấp 2 vẫn hiện ở thư mục cha

**Phân loại:** Application Bug · QA yêu cầu log 23/10/2026, Priority 3.

**Case:** HKG_TVT_41. Nguồn remote REMOTE-7f4849b-L-11.

**Tái hiện:** 1. Tạo thư mục cấp 1 TM-A, trong đó tạo thư mục cấp 2 TM-B. 2. Mở TM-B, tải lên một tệp PDF. 3. Quay lại TM-A.

**Mong đợi:** Tệp chỉ nằm trong TM-B. TM-A chỉ chứa thư mục TM-B.

**Thực tế:** Tệp PDF xuất hiện ở cả TM-B và TM-A.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · commit cf338ca · 2026-10-19T06:00:00.995Z · RUN_ID 202610191300.

**Bằng chứng:** projects/HKG/results/w6-tvt-p2-2026-10-19T06-00-00/evidence/HKG_TVT_41/HKG_TVT_41__buoc4-TM-A.png. Đã đính kèm trên ADO.

**ADO:** [#8458](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8458) · Priority 3 · iteration eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8 · đã đọc lại title và priority.

---

### L-81 · [Thư viện tài liệu] Hủy duyệt không cập nhật trạng thái trên thư viện dùng chung

**Phân loại:** Application Bug · QA yêu cầu log 23/10/2026, Priority 3.

**Case:** HKG_TVT_86. Nguồn remote REMOTE-7f4849b-L-12.

**Tái hiện:** 1. Chọn tài liệu đã duyệt trong Thư viện dùng chung. 2. Bấm Hủy duyệt. 3. Quan sát thông báo và trạng thái trên lưới.

**Mong đợi:** Có thông báo kết quả hủy duyệt. Trạng thái tệp đổi rõ, hoặc tệp được thu hồi về thư viện cá nhân.

**Thực tế:** Không có toast/popup. Tệp mất khỏi hiển thị dùng chung nhưng trạng thái duyệt không được cập nhật tường minh.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · commit cf338ca · 2026-10-19T06:19:37.119Z · RUN_ID 202610191319.

**Bằng chứng:** projects/HKG/results/w6-tvt-p2-2026-10-19T06-19-37/evidence/HKG_TVT_86/HKG_TVT_86__buoc3-sau-huy-duyet.png. Đã đính kèm trên ADO.

**ADO:** [#8459](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8459) · Priority 3 · iteration eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8 · đã đọc lại title và priority.

---

### L-82 · [Phiên họp] Chọn tất cả không chọn toàn bộ bản ghi ngoài trang hiện tại

**Phân loại:** Application Bug · QA yêu cầu log 23/10/2026, Priority 3.

**Case:** HKG_DSP_23. Nguồn remote REMOTE-7f4849b-L-14.

**Tái hiện:** 1. Mở danh sách phiên họp ở trang có 10 dòng. 2. Tick Chọn tất cả ở đầu bảng. 3. Đếm phần tử được đánh dấu.

**Mong đợi:** Chọn tất cả phải chọn toàn bộ bản ghi của bộ lọc trên mọi trang, không chỉ trang đang mở. QA chốt 23/10/2026, cùng D-41 / Q-HKG-75.

**Thực tế:** Trang 10 dòng bị đánh dấu 11 phần tử. Không chứng minh đã chọn hết các trang.

**Bổ sung 26/10/2026 (D-79):** Chọn tất cả phải tick mọi dòng ở mọi trang, mọi màn. Trang sau không tick:
- HKG_LPH_23: sang trang 2 còn 0/10 dòng. Ảnh `results/w1-p3-lph-2026-10-14T10-31-00/evidence/HKG_LPH_23/HKG_LPH_23__ket-qua.png`.
- HKG_PH_20: sang trang 2 còn 0/1. Ảnh `results/w1-p3-ph-2026-10-14T08-13-21/evidence/HKG_PH_20/HKG_PH_20__ket-qua.png`.
- HKG_KM_15: sang trang 2 còn 0/1. Ảnh `results/w1-p3-km-2026-10-14T10-05-27/evidence/HKG_KM_15/HKG_KM_15__ket-qua.png`.
Không tạo ticket mới.

**Dấu vân tay:** https://hopkhonggiay.ddns.net/admin/meetings · commit cf338ca · 2026-10-19T06:38:36.920Z.

**Bằng chứng:** projects/HKG/results/w2-dsp-rest-2026-10-19T06-38-36/evidence/HKG_DSP_23/HKG_DSP_23__ket-qua.png. Đã đính kèm trên ADO.

**ADO:** [#8460](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8460) · Priority 3 · đã đọc lại 26/10/2026, state To Do.

---

### L-84 · [Phiên họp] Tiêu đề chỉ gồm ký tự rộng bằng 0 vẫn lưu được

**Phân loại:** Application Bug · QA chốt 26/10/2026, Priority 3.

**Case:** HKG_TSP_41

**Tái hiện:** 1. Đăng nhập admin_A. 2. Thêm phiên họp. 3. Nhập tiêu đề chỉ gồm ký tự rộng bằng 0. 4. Lưu.

**Mong đợi:** Trường để toàn khoảng trắng phải báo lỗi và không lưu. Khoảng trắng không gãy và ký tự rộng bằng 0 cùng thuộc trường hợp này.

**Thực tế:** Tiêu đề chỉ NBSP bị chặn, toast «Tiêu đề không được chứa toàn bộ là ký tự khoảng trắng», tạo thêm=0. Tiêu đề chỉ ký tự rộng bằng 0 thì toast «Thêm mới phiên họp thành công», tạo thêm=1.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · results/w2-tsp-rest-2026-10-15T10-44-23.

**Bằng chứng:** results/w2-tsp-rest-2026-10-15T10-44-23/RESULT.json

**ADO:** [#8466](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8466) · Priority 3 · iteration eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8 · đã đọc lại priority lúc tạo.

---

### L-86 · [Khách mời] Số +84 bị báo chỉ được nhập số

**Phân loại:** Application Bug · QA chốt 26/10/2026, Priority 3.

**Case:** HKG_KM_64

**Tái hiện:** 1. Mở Thêm khách mời. 2. Nhập họ tên. 3. Nhập số `+84912345678`. 4. Lưu.

**Mong đợi:** Dấu `+` ở đầu là mã vùng hợp lệ, ví dụ Việt Nam `+84`. Số phải được lưu.

**Thực tế:** Ô nhận đúng `+84912345678`. Lưu thì báo «Chỉ được nhập số». Không tạo khách. Tìm lại còn 0.

**Dấu vân tay:** https://hopkhonggiay.ddns.net/admin/meetings/guests · admin_A · 2026-10-26T04:55:25.354Z.

**Bằng chứng:** results/km64-20261026/RESULT.json · results/km64-20261026/KM_64.png

**ADO:** [#8470](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8470) · Priority 3 · state To Do · đã đọc lại lúc tạo.

---

### L-87 · [Thư viện tài liệu] Tải SVG khoảng 45MB bị báo loại tệp không được phép

**Phân loại:** Application Bug · QA yêu cầu log 26/10/2026, Priority 3.

**Case:** HKG_PH_145

**Tái hiện:** 1. Tạo SVG hợp lệ khoảng 45MB. 2. Mở Thư viện tài liệu, Thư viện cá nhân, Tài liệu của tôi. 3. Tải file lên.

**Mong đợi:** File vào thư viện cá nhân để chọn làm sơ đồ phòng họp. Màn không treo.

**Thực tế:** Hộp tải hiện «45.0 MB» và chữ đỏ «Loại tệp không được phép». File không vào thư mục, nên chưa chọn được làm sơ đồ.

**Dấu vân tay:** https://hopkhonggiay.ddns.net/admin/document-library · admin_A · 26/10/2026.

**Bằng chứng:** results/ph145-20261026/thu-vien.png. File `valid_svg_45MB.svg`, 47.185.838 byte, đã đính kèm trên ADO.

**ADO:** [#8471](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8471) · Priority 3 · state To Do · đã đọc lại, đính kèm `valid_svg_45MB.svg`.

---

### L-88 · [Phiên họp] Lọc riêng ngày bắt đầu hoặc ngày kết thúc không lọc theo ngày

**Phân loại:** Application Bug · QA thử tay và yêu cầu log 26/10/2026, Priority 3.

**Case:** HKG_DSP_64, HKG_DSP_65

**Tái hiện:** 1. Mở Danh sách phiên họp, bấm Tìm kiếm nâng cao. 2. Chỉ chọn Thời gian bắt đầu một ngày, không chọn Thời gian kết thúc. 3. Chỉ chọn Thời gian kết thúc một ngày, không chọn Thời gian bắt đầu. 4. Chọn cả hai ô cùng lúc.

**Mong đợi:** Lọc riêng ngày bắt đầu chỉ còn phiên có thời gian bắt đầu đúng ngày đó. Lọc riêng ngày kết thúc chỉ còn phiên có thời gian kết thúc đúng ngày đó.

**Thực tế:** Chọn riêng ngày bắt đầu thì danh sách chưa lọc theo ngày. Chọn riêng ngày kết thúc cũng vậy. Chọn cả ngày bắt đầu và ngày kết thúc cùng lúc thì ra đúng.

**Dấu vân tay:** https://hopkhonggiay.ddns.net/admin/meetings · admin_A · 26/10/2026 · QA manual.

**ADO:** [#8472](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8472) · Priority 3 · state To Do · đã đọc lại lúc tạo.

---

### L-89 · [Phiên họp] Nhãn Loại phiên họp bắt buộc nhưng không có dấu *

**Phân loại:** Application Bug · QA thử tay và yêu cầu log 26/10/2026, Priority 3.

**Case:** HKG_TSP_23

**Tái hiện:** 1. Mở Thêm phiên họp. 2. Nhìn nhãn ô Loại phiên họp. 3. Mở dropdown, bấm dấu X ở cuối ô.

**Mong đợi:** Loại phiên họp là bắt buộc nên nhãn có dấu *.

**Thực tế:** Cuối dropdown có dấu X, xóa được lựa chọn. Nhãn Loại phiên họp không có dấu *.

**Dấu vân tay:** https://hopkhonggiay.ddns.net/admin/meetings · admin_A · 26/10/2026 · QA manual.

**ADO:** [#8475](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8475) · Priority 3 · state To Do · đã đọc lại lúc tạo.

---

### L-90 · [Phiên họp] Tạo được hai phiên cùng phòng cùng khung giờ

**Phân loại:** Application Bug · QA yêu cầu log 26/10/2026, Priority 3. D-33 R-28: trùng phòng cùng giờ thì cảnh báo.

**Case:** HKG_TSP_51

**Tái hiện:** 1. Tạo phiên A tại phòng 202, 09:00–11:00 ngày mai. 2. Tạo phiên B cùng phòng, cùng khung giờ. 3. Lưu.

**Mong đợi:** Phiên thứ hai bị chặn hoặc có cảnh báo trùng phòng cùng giờ.

**Thực tế:** Cả hai toast «Thêm mới phiên họp thành công». Tạo được 2 phiên. Không thấy cảnh báo.

**Dấu vân tay:** https://hopkhonggiay.ddns.net/admin/meetings · admin_A · results/w2-p1-2026-10-12T11-32-02.

**Bằng chứng:** results/w2-p1-2026-10-12T11-32-02/evidence/HKG_TSP_51/HKG_TSP_51__ket-qua.png

**ADO:** [#8476](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8476) · Priority 3 · state To Do · đã đọc lại lúc tạo.

---

### L-91 · [Phiên họp] Đổi thời gian bắt đầu tự đổi thời gian kết thúc

**Phân loại:** Application Bug · QA chốt 26/10/2026, Priority 3.

**Case:** HKG_TSP_76, HKG_TSP_137

**Tái hiện:** 1. Mở Thêm phiên, để ngày bắt đầu và ngày kết thúc. 2. Đổi ngày bắt đầu. 3. Với phiên 09:00–11:00, đổi giờ bắt đầu thành 10:00.

**Mong đợi:** Ngày và giờ kết thúc giữ nguyên. Nếu thời gian bắt đầu sau thời gian kết thúc thì báo lỗi tại ô kết thúc.

**Thực tế:** Đổi ngày bắt đầu thì ngày kết thúc đổi theo. Đổi giờ bắt đầu từ 09:00 thành 10:00 thì giờ kết thúc từ 11:00 thành 12:00.

**Dấu vân tay:** https://hopkhonggiay.ddns.net/admin/meetings · admin_A · 26/10/2026.

**ADO:** [#8479](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8479) · Priority 3 · state To Do · đã đọc lại lúc tạo.

---

### L-92 · [Phiên họp] Sau cập nhật phiên, UI không đồng bộ (2 tab không bắt tải lại · 1 tab list không refresh) — **Trung bình**

**Phân loại:** Application Bug · QA chốt 26/10/2026, Priority 3 · QA bổ sung gộp 29/10/2026.

**Case:** HKG_TSP_142, HKG_VDP_75 (+ quan sát list 1 tab 29/10/2026)

**Tái hiện (2 tab — gốc):** 1. Mở cùng một phiên ở hai tab. 2. Tab 1 sửa và lưu, hoặc Công bố. 3. Tab 2 sửa và lưu, hoặc Từ chối.

**Tái hiện (1 tab — gộp 29/10/2026):** 1. Danh sách phiên họp → mở Sửa một phiên. 2. Đổi **Tiêu đề** → **Lưu** (toast thành công) → đóng form. 3. Quan sát dòng trên lưới (không F5).

**Mong đợi:**
- Hai tab: tab kia phải hiện yêu cầu tải lại khi bản ghi đã đổi (QA 26/10/2026).
- Một tab: sau Lưu/đóng form, **lưới danh sách cập nhật ngay** tiêu đề (và trường vừa sửa); không bắt F5.

**Thực tế:**
- HKG_TSP_142 / HKG_VDP_75: cả hai tab thao tác thành công, không câu tải lại; tiêu đề/trạng thái theo tab lưu sau.
- 29/10/2026 (1 tab): Lưu tiêu đề thành công, đóng form — lưới ngoài vẫn tên cũ; **F5 mới đúng**.

**Dấu vân tay:** https://hopkhonggiay.ddns.net/admin/meetings · admin_A · results/w2-tsp-rest-2026-10-15T11-46-44 · QA manual 29/10/2026.

**ADO:** [#8480](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8480) · Priority 3 · state Ready For Test (dev `d65dc0e8b`) · cập nhật 27/10 (HKG_VDP_75) · 29/10 comment: 2 tab vẫn không bắt tải lại + gộp triệu chứng list 1 tab phải F5; **không tạo ticket mới**.

**Recheck 01/12/2026 (verify-bug):** hệ `imeeting.ddns.net`. Chứng nhân `HKG_TSP_134` PASS. Case gốc ×3 **PASS**:
- `HKG_TSP_142`: tab2 «Phiên họp đã được cập nhật ở nơi khác… tải lại trang…» (không còn ghi đè im lặng).
- `HKG_VDP_75`: Công bố OK → Từ chối bị chặn cùng câu tải lại; dòng «Công bố».
- `HKG_TSP_135` (nhánh 1 tab): lưới hiện tiêu đề mới **không F5**.
Evidence: `results/probe-8480-l92-2026-12-01T10-54-03` · `…T10-56-01` · `…T10-57-53`. **VERIFIED** — chờ QA duyệt scope regression (`H-03`); chưa xoá mục / đóng ADO.

---

### L-93 · [Phiên họp] Hủy phiên không nhập lý do nhưng không báo lỗi

**Phân loại:** Application Bug · QA chốt 26/10/2026, Priority 3.

**Case:** HKG_VDP_30

**Tái hiện:** 1. Mở phiên Công bố. 2. Bấm Hủy phiên họp. 3. Để trống lý do và gửi.

**Mong đợi:** Báo lỗi vì thiếu lý do. Phiên không bị hủy.

**Thực tế:** Hộp có nhãn «Lý do hủy *». Không có câu báo lỗi. Toast rỗng. Phiên vẫn Công bố.

**Dấu vân tay:** https://hopkhonggiay.ddns.net/admin/meetings · admin_A · results/w2-p1-2026-10-12T11-32-02.

**ADO:** [#8481](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8481) · Priority 3 · state To Do · đã đọc lại lúc tạo.

---

### L-94 · [Phiên họp] quan_ly bấm Xóa không có thông báo và phiên vẫn còn

**Phân loại:** Application Bug · QA chốt 26/10/2026, Priority 3.

**Case:** HKG_VDP_66

**Tái hiện:** 1. Đăng nhập `quan_ly`. 2. Chọn một phiên. 3. Bấm Xóa.

**Mong đợi:** Có thông báo xóa và phiên không còn trên danh sách.

**Thực tế:** Bấm được Xóa. Toast rỗng. Đọc lại vẫn còn 1 phiên.

**Dấu vân tay:** https://hopkhonggiay.ddns.net/admin/meetings · quan_ly · results/w2-vdp-rest-2026-10-15T11-58-44.

**ADO:** [#8482](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8482) · Priority 3 · state To Do · đã đọc lại lúc tạo.

**Recheck 01/12/2026 (verify-bug):** hệ `imeeting.ddns.net`. Đo ×3: quan_ly Xóa → hộp «không thể xóa / Bạn không có quyền xóa»; phiên **vẫn còn**. Evidence: `results/probe-8482-vdp66-2026-12-01T10-16-39` · `…T10-19-00` · `…T10-20-06`.

**QA chỉnh 01/12/2026:** kỳ vọng gốc giữ nguyên — có **thông báo xóa** và **phiên biến mất**; **không** chấp nhận diễn giải «không có quyền» của dev. Toast rỗng đã đổi thành cảnh báo quyền nhưng **chưa đạt expect** → **REOPEN** (ADO → To Do).

---

### L-95 · [Màn chờ] Thông báo không kèm lý do vắng

**Phân loại:** Application Bug · QA chốt 26/10/2026, Priority 3.

**Case:** HKG_MC_56, HKG_MC_100

**Tái hiện:** 1. Thành viên Báo vắng kèm lý do. 2. Mở chuông của người tạo phiên. 3. Mở chuông của quản lý lịch đơn vị.

**Mong đợi:** Cả hai chuông đều có lý do vắng.

**Thực tế:** Chuông của `admin_A` và của `quan_ly` không có lý do vắng. Chỉ còn lời chào không có lịch họp.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · 12/10/2026 · results/wave3-mc-p1-rerun-2026-10-12T11-05-24 và results/wave3-unit-2026-10-13T06-26-48.

**ADO:** [#8485](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8485) · Priority 3 · state To Do · đã đọc lại lúc tạo.

---

### L-96 · [Ủy quyền] Tìm theo tên phòng ban không ra đơn vị

**Phân loại:** Application Bug · QA chốt 26/10/2026, Priority 3.

**Case:** HKG_UQ_16

**Tái hiện:** 1. Mở Ủy quyền thay mặt. 2. Tìm «Phòng Công nghệ thông tin».

**Mong đợi:** Danh sách ra đơn vị đó.

**Thực tế:** Không ra đơn vị.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · 12/10/2026 · results/wave3-uq-2026-10-12T11-30-28.

**ADO:** [#8486](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8486) · Priority 3 · state To Do · đã đọc lại lúc tạo.

---

### L-97 · [Ủy quyền] Lưu khi chưa chọn người nhận thì không báo và đóng ngăn kéo

**Phân loại:** Application Bug · QA chốt 26/10/2026, Priority 3.

**Case:** HKG_UQ_21

**Tái hiện:** 1. Mở Ủy quyền thay mặt. 2. Không chọn người nhận. 3. Bấm Lưu.

**Mong đợi:** Có toast báo chưa chọn người. Ngăn kéo vẫn mở.

**Thực tế:** Không có toast. Ngăn kéo đóng. Server còn 0 ủy quyền.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · 12/10/2026 · results/wave3-uq-2026-10-12T11-30-28.

**ADO:** [#8487](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8487) · Priority 3 · state To Do · đã đọc lại lúc tạo.

---

### L-98 · [Màn chờ] Ô lọc vai trò không có Khách mời

**Phân loại:** Application Bug · QA chốt 26/10/2026, Priority 3.

**Case:** HKG_MC_70

**Tái hiện:** 1. Mở màn chờ của phiên không có khách mời. 2. Vào Thành phần tham dự. 3. Mở ô Lọc theo vai trò.

**Mong đợi:** Có lựa chọn «Khách mời». Chọn khi phiên không có khách thì danh sách trống.

**Thực tế:** Ô lọc không có lựa chọn «Khách mời».

**Dấu vân tay:** https://hopkhonggiay.ddns.net · 12/10/2026 · results/wave3-mc-low-rerun-2026-10-12T14-50-49.

**ADO:** [#8488](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8488) · Priority 3 · state To Do · đã đọc lại lúc tạo.

**Recheck 01/12/2026 (verify-bug):** hệ `imeeting.ddns.net`. Chứng nhân PASS (có Thư ký trong droplist). Case gốc `HKG_MC_70` ×3 **PASS**: có «Khách mời»; chọn → «Không có giá trị hợp lệ» / dataRows=0. Evidence: `results/wave3-mc70-8488-rerun-2026-12-01T10-21-22` · `…T10-22-26` · `…T10-23-29`. **VERIFIED** — chưa xoá mục / đóng ADO (chờ QA duyệt regression).

---

### L-99 · [Phiên họp] Thêm nội dung vào phiên Công bố bị chuyển Chờ duyệt

**Phân loại:** Application Bug · QA chốt 26/10/2026, Priority 3.

**Case:** HKG_VDP_25

**Tái hiện:** 1. Tạo phiên và Công bố. 2. Mở Sửa, tab Nội dung phiên họp. 3. Thêm một nội dung có giờ nằm trong khung giờ phiên. 4. Form không còn nút Lưu. Bấm Gửi Duyệt.

**Mong đợi:** Vẫn Công bố. Thêm nội dung mà giữ nguyên giờ phiên và địa điểm thì không duyệt lại.

**Thực tế:** Toast «Gửi duyệt phiên họp thành công». Trạng thái chuyển Chờ duyệt. Lượt đo: phiên 17:53–21:53 ngày 26/10/2026, nội dung 18:03–18:23.

**Dấu vân tay:** https://hopkhonggiay.ddns.net/admin/meetings · admin_A · commit 32ffb85 · 26/10/2026.

**Bằng chứng:** results/vdp-rerun-20261026/evidence/HKG_VDP_25/HKG_VDP_25__ket-qua.png

**ADO:** [#8489](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8489) · Priority 3 · state To Do · đã đọc lại lúc tạo.

---

### L-101 · [Phòng họp] Tới giờ kết thúc mà nội dung không tự kết thúc

**Phân loại:** Application Bug · QA chốt 26–27/10/2026, Priority 3.

**Case:** HKG_DHP_28

**Tái hiện:** 1. Dựng phiên ngắn, bắt đầu phiên và bắt đầu nội dung. 2. Không bấm Kết thúc nội dung. 3. Chờ tới giờ kết thúc cấu hình rồi đọc trạng thái phiên và nội dung.

**Mong đợi:** Tới giờ kết thúc thì phiên và nội dung tự kết thúc.

**Thực tế:** Sau giờ kết thúc, status phiên = 3 nhưng trạng thái nội dung vẫn = [2] (đang diễn ra). Log theo dõi: 594s–746s còn st2, 761s st3.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · 12/10/2026 · results/wave3-dh-timer-2026-10-12T12-30-18.

**ADO:** [#8495](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8495) · Priority 3 · state To Do · đã đọc lại lúc tạo.

---

### L-102 · [Ủy quyền / Màn chờ] Ô lý do dài không chặn và không báo giới hạn ký tự

**Phân loại:** Application Bug · QA chốt 27/10/2026, Priority 3.

**Case:** HKG_UQ_38, HKG_DHP_58, HKG_MC_42

**Tái hiện:** 1. Mở ô lý do từ chối ủy quyền hoặc lý do vắng. 2. Nhập khoảng 5.000 ký tự. 3. Gửi / lưu.

**Mong đợi:** Toast giới hạn ký tự, hoặc chặn không cho nhập quá độ dài.

**Thực tế:** HKG_UQ_38 không toast, chữ trên màn dài 213. HKG_DHP_58 lưu chuỗi dài trong phòng. HKG_MC_42 cũng lưu 5.000 không báo lỗi.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · 12/10/2026 · results/wave3-uq-2026-10-12T11-30-28 và wave3-dh / wave3-mc-low.

**ADO:** [#8496](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8496) · Priority 3 · state To Do · đã đọc lại lúc tạo.

---

### L-103 · [Ủy quyền] Sau Từ chối vẫn còn nút Đồng ý ủy quyền

**Phân loại:** Application Bug · QA chốt 27/10/2026, Priority 3.

**Case:** HKG_UQ_42

**Tái hiện:** 1. Người nhận Từ chối ủy quyền. 2. Quan sát nút ngay sau đó và khi mở lại màn chờ.

**Mong đợi:** Không còn nút Đồng ý ủy quyền.

**Thực tế:** Ngay sau Từ chối vẫn còn Đồng ý ủy quyền. Mở lại thì không còn.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · 12/10/2026 · results/wave3-uq-2026-10-12T11-30-28.

**ADO:** [#8497](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8497) · Priority 3 · state To Do · đã đọc lại lúc tạo.

---

### L-104 · [Ủy quyền] Sau Đồng ý vẫn xóa được ủy quyền

**Phân loại:** Application Bug · QA chốt 27/10/2026, Priority 3.

**Case:** HKG_UQ_48

**Tái hiện:** 1. Người nhận Đồng ý ủy quyền. 2. Người ủy quyền xóa/thu hồi ủy quyền.

**Mong đợi:** Không xóa được theo cách đo của case, hoặc phải có thông báo rõ.

**Thực tế:** Bỏ được. Không toast. Server còn 0 ủy quyền. Người ủy quyền vẫn Tham gia.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · 12/10/2026 · results/wave3-uq-2026-10-12T11-30-28.

**ADO:** [#8498](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8498) · Priority 3 · state To Do · đã đọc lại lúc tạo.

---

### L-105 · [Ủy quyền] Người đã được mời vẫn hiện trong danh sách ủy quyền

**Phân loại:** Application Bug · QA chốt 27/10/2026, Priority 3.

**Case:** HKG_UQ_83 · đối chứng HKG_UQ_22

**Tái hiện:** 1. Mở Ủy quyền thay mặt. 2. Xem danh sách người có thể ủy quyền.

**Mong đợi:** Người đã được mời tham dự không hiện trong danh sách.

**Thực tế:** Vẫn hiện kèm nhãn «Đã được mời tham dự».

**Dấu vân tay:** https://hopkhonggiay.ddns.net · 12/10/2026 · results/wave3-uq-rerun-2026-10-12T14-35-40.

**ADO:** [#8499](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8499) · Priority 3 · state To Do · đã đọc lại lúc tạo.

---

### L-106 · [Màn chờ] Đã Xác nhận tham gia vẫn còn Ủy quyền và Báo vắng

**Phân loại:** Application Bug · QA chốt 27/10/2026, Priority 3.

**Case:** HKG_UQ_84

**Tái hiện:** 1. Xác nhận tham gia. 2. Quan sát nút trên màn chờ.

**Mong đợi:** Chỉ còn «Tham gia phiên họp».

**Thực tế:** Còn Ủy quyền thay mặt, Báo vắng và Tham gia phiên họp. Bấm Ủy quyền thì ngăn kéo mở bình thường.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · 12/10/2026 · results/wave3-uq-2026-10-12T11-30-28.

**ADO:** [#8500](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8500) · Priority 3 · state To Do · đã đọc lại lúc tạo.

---

### L-107 · [Phòng họp] Nút Tham gia phiên họp bị khóa thay vì báo phiên chưa bắt đầu

**Phân loại:** Application Bug · QA chốt 27/10/2026, Priority 3.

**Case:** HKG_DHP_04

**Tái hiện:** 1. Phiên Công bố chưa Bắt đầu. 2. Thành viên đã Xác nhận tham gia. 3. Bấm Tham gia phiên họp.

**Mong đợi:** Bấm được và báo phiên chưa bắt đầu.

**Thực tế:** Có nút nhưng bị khóa (disabled).

**Dấu vân tay:** https://hopkhonggiay.ddns.net · 12/10/2026 · results/wave3-dh-2026-10-12T12-18-36.

**ADO:** [#8501](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8501) · Priority 3 · state To Do · đã đọc lại lúc tạo.

---

### L-108 · [Trong phiên] Hỗ trợ mở được Ghi chú và Tài liệu dù ma trận không cấp

**Phân loại:** Application Bug · QA chốt 27/10/2026, Priority 3.

**Case:** HKG_PQ_20

**Tái hiện:** 1. Dựng phiên có `ho_tro`, Công bố, Bắt đầu phiên. 2. `ho_tro` vào phòng. 3. Bấm icon Ghi chú trên thanh đáy. 4. Bấm icon Tài liệu.

**Mong đợi:** Không mở được Ghi chú / Tài liệu (MT-TG dòng 70–74 và dòng 15 cột Hỗ trợ trống).

**Thực tế:** Panel Ghi chú mở (có ô «Nhập ghi chú…»). Panel Tài liệu mở (tab Phiên họp / Cá nhân, liệt kê nội dung ND1/ND2).

**Dấu vân tay:** https://hopkhonggiay.ddns.net · admin_A / ho_tro · 27/10/2026 · results/w7-pq-room-2026-10-27T04-21-29.

**ADO:** [#8502](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8502) · Priority 3 · state To Do · đã đọc lại lúc tạo.

**Recheck 26/11/2026 (verify-bug):** hệ `imeeting.ddns.net`. Chứng nhân `chu_tri` mở Ghi chú **PASS**. Case gốc `HKG_PQ_20` ×3 **FAIL** — `ho_tro` vẫn mở được Ghi chú (`form`) và Tài liệu (`folder`/`file-text`); panel nội dung hiện như lần log (D-91). Evidence: `results/wave3-recheck-8502-2026-11-26T10-11-16`. **REOPEN** — comment ADO + chuyển Ready For Test → To Do.

---

### L-109 · [Quản trị phiên] Phiên Đã hủy vẫn còn Duyệt / Từ chối tài liệu

**Phân loại:** Application Bug · QA chốt 27/10/2026, Priority 3.

**Case:** HKG_QTP_10

**Tái hiện:** 1. Tạo phiên, thêm tài liệu Chờ duyệt, Công bố. 2. Hủy phiên. 3. Mở panel Quản trị phiên Đã hủy, tab Tài liệu.

**Mong đợi:** Không còn nút Duyệt / Từ chối. Không đổi được trạng thái thành phần. Áp cả phiên Hoàn thành (D-92).

**Thực tế:** Phiên Đã hủy vẫn có Duyệt, Từ chối. Bộ đếm Chờ duyệt 1/1.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · admin_A · 21/10/2026 · results/w4-qtp-a-2026-10-21T05-31-52.

**Bằng chứng:** results/w4-qtp-a-2026-10-21T05-31-52/evidence/HKG_QTP_10/HKG_QTP_10__da-huy.png

**ADO:** [#8503](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8503) · Priority 3 · state To Do · đã đọc lại lúc tạo.

---

### L-110 · [Mẫu phiếu] Toast trùng tiêu đề bị chìm dưới popup Sao chép

**Phân loại:** Application Bug · QA yêu cầu log ngày 28/10/2026 (D-96).

**Case:** HKG_MP_66.

**Tái hiện:** Tạo mẫu phiếu → Sao chép → nhập tiêu đề trùng mẫu gốc → Lưu.

**Mong đợi:** Toast báo lỗi hiển thị rõ phía trên popup và lớp che. Không tạo mẫu trùng.

**Thực tế:** Có toast «Tạo mới mẫu phiếu biểu quyết thất bại. Tiêu đề đã tồn tại. Vui lòng kiểm tra lại!» nhưng bị ant-modal-wrap che; elementFromPoint ở tâm toast trả về ant-modal-wrap.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · tenant imeeting · alias admin_A · commit bb2fb99 · bundle app-JXy6TVHG.js · 2026-10-28T05:05:22.909Z.

**Bằng chứng:** results/confirm-phiếu-20261028-2026-10-28T05-05-22-908Z/evidence/HKG_MP_66-toast.png; MP66-layer.json cùng thư mục.

**Trùng lặp:** Đã tìm ADO theo HKG_MP_66, không có kết quả; không trùng lỗi trong sổ gốc.

**ADO:** [#8512](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8512) · Sprint 34 do QA xác nhận; đã đính kèm ảnh vùng lỗi và DOM.

---

### L-111 · [Mẫu phiếu] Lọc Người tạo theo tên người vừa tạo trả danh sách trống — **Trung bình**

**Luật:** H-02 · H-04 · E-03 (manual QA)

**Tái hiện:** 1. Đăng nhập tài khoản có quyền Quản lý mẫu phiếu. 2. Thêm mới một mẫu phiếu và Lưu thành công. 3. Ở lưới Mẫu phiếu, ô Người tạo chọn đúng tên hiển thị của tài khoản vừa tạo → áp dụng lọc. 4. Quan sát lưới.

**Mong đợi:** Lưới có mẫu vừa tạo; mọi dòng cột Người tạo khớp bộ lọc đã chọn.

**Thực tế:** Lọc theo tên người vừa tạo → lưới trống, không thấy mẫu vừa tạo.

**Case:** `HKG_MP_15` · **Chạy lại:** `manual / HKG_MP_15`

**ADO:** [#8510](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8510)

---

### L-112 · [Phiếu lấy ý kiến] Đủ thông tin bắt buộc, bấm một lần Hoàn thành vẫn HTTP 500 — **Trung bình**

**Luật:** H-02 · H-04 · E-03 (manual QA)

**Tái hiện:** 1. Đăng nhập tài khoản có quyền Tạo phiếu. 2. Phiếu lấy ý kiến → Thêm mới. 3. Điền đủ trường bắt buộc (tiêu đề, thời gian, người điều hành, người biểu quyết, nội dung). 4. Bấm một lần Hoàn thành (không đúp). 5. Quan sát toast và Network.

**Mong đợi:** Tạo phiếu thành công (toast thành công, REQ_TAO HTTP 2xx); form/lưới có phiếu Hoạt động. Không lỗi nội bộ.

**Thực tế:** Bấm một lần Hoàn thành → HTTP 500 / lỗi nội bộ; không tạo phiếu thành công.

**Case:** `HKG_PLQ_88` · **Chạy lại:** `manual / HKG_PLQ_88`

**ADO:** [#8511](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8511)

---

### L-114 · [Diễn biến] Từ chối đăng ký phát biểu để trống lý do vẫn cho qua — **Trung bình**

**Luật:** H-02 · nguyên tắc lý do bắt buộc (D-33 R-22 / Q-HKG-114) · QA 28/10/2026

**Tái hiện:** 1. Phiên Đang diễn ra; thành viên đăng ký phát biểu. 2. Chủ trì Từ chối → để trống lý do → xác nhận.

**Mong đợi:** Chặn + báo lý do bắt buộc; đăng ký không đổi.

**Thực tế:** Không chặn rõ; ô lý do «Tìm kiếm»; số đăng ký còn nguyên.

**Case:** `HKG_DBP_58` · áp mọi form lý do bắt buộc cùng kiểu.

**ADO:** [#8516](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8516)

---

### L-115 · [Diễn biến] Từ chối đăng ký (lý do dài) nhưng số đăng ký không giảm — **Trung bình**

**Luật:** H-02 · QA 28/10/2026

**Tái hiện:** 1. Thành viên đăng ký phát biểu. 2. Chủ trì Từ chối, dán lý do dài (~5000) → xác nhận. 3. Đọc số đăng ký trước/sau.

**Mong đợi:** Từ chối thành công → người ra khỏi danh sách; bộ đếm giảm.

**Thực tế:** đăng ký trước/sau 9/9 — chưa ai thực sự bị từ chối.

**Case:** `HKG_DBP_61`

**ADO:** [#8517](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8517)

**Recheck 25/11/2026 (verify-bug):** hệ `imeeting.ddns.net`. Case gốc `HKG_DBP_61` ×3 — đăng ký trước/sau **4/3**, summary «đã từ chối» (triệu chứng L-115 hết). Runner vẫn `RECORDED` vì Q-HKG-117 (không chấm ngưỡng độ dài). Evidence: `results/wave3-db-rerun-2026-11-25T09-15-35` · `…T09-52-43` · `…T09-59-43`. **VERIFIED** — chờ regression trước khi xoá mục / đóng ADO.

---

### L-118 · [Đăng nhập] Tên có khoảng trắng đầu/cuối không trim — **Trung bình**

**Luật:** H-02 · D-31 R-8 / Q-HKG-235 · QA 28/10/2026

**Tái hiện:** Đăng nhập `thanh_vien` với khoảng trắng đầu/cuối quanh tên + mật khẩu đúng.

**Mong đợi:** Cắt khoảng trắng rồi vào app.

**Thực tế:** Invalid username or password — không vào.

**Case:** `HKG_DN_17`

**ADO:** [#8520](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8520)

---

### L-119 · [Diễn biến] Vẫn có «Chỉ định phát biểu» cho người Chưa điểm danh / Vắng mặt — **Trung bình**

**Luật:** H-02 · TPTD_68 · QA xác nhận log 28/10/2026 (D-98)

**Tái hiện:** 1. Phiên Đang diễn ra; thành viên **không** điểm danh («Chưa điểm danh»). 2. Chủ trì → panel Thành phần → menu «···» hàng thành viên → quan sát «Chỉ định phát biểu». 3. (Cùng kiểu) người đã Báo vắng.

**Mong đợi:** Không chọn được / không có nút chỉ định với «Chưa điểm danh» và «Vắng mặt» (TPTD_68).

**Thực tế:** Menu «···» luôn có «Chỉ định phát biểu» cho cả người chưa điểm danh; đã chỉ định được ở DBP_65/69.

**Case:** `HKG_DBP_72` · **Evidence:** `results/wave3-db-2026-10-12T14-31-18/evidence/HKG_DBP_72/`

**ADO:** [#8521](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8521)

---

### L-120 · [Mẫu phiếu] `thanh_vien` tạo / xóa mẫu phiếu qua API — **Nghiêm trọng**

**Luật:** E-05 Application Bug · H-02 QA xác nhận log 28/10/2026 · lane `security`

**Tái hiện:**
1. `admin_A` tạo mẫu `POST /api/voting` (đối chứng).
2. `thanh_vien` gọi `POST /api/voting` với tiêu đề `QA-AUTOTEST MP_83 …` → **HTTP 200**, mẫu xuất hiện trên lưới.
3. `thanh_vien` gọi `DELETE /api/voting/<id mẫu của admin_A>` → **HTTP 200**, mẫu admin mất.

**Mong đợi:** 4xx (kỳ vọng 403); không tạo được mẫu; không xóa được mẫu của người khác.

**Thực tế:** Cả hai thao tác 200 — thiếu kiểm soát quyền API.

**Case:** `HKG_MP_83`, `HKG_MP_84` · **Evidence:** `results/security-lane-2026-10-28T11-05-50/evidence/HKG_MP_83/`, `…/HKG_MP_84/` · **Chạy lại:** `node --use-system-ca projects/HKG/run-security-lane-20261028.js HKG_MP_83,HKG_MP_84`

**ADO:** [#8522](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8522)

**Recheck 25/11/2026 (security):** `HKG_MP_83`/`HKG_MP_84` **PASS** — HTTP 403, không tạo/xóa mẫu admin. Evidence: `results/security-lane-2026-11-25T11-39-24`. **VERIFIED** — chờ regression.

**Recheck 26/11/2026:** `HKG_MP_83`/`HKG_MP_84` **PASS** lại — HTTP 403. Evidence: `results/security-lane-2026-11-26T03-20-08`. **VERIFIED*** giữ — chưa đóng ADO.

---

### L-121 · [Phiếu] API survey thiếu chặn quyền (tạo / gửi / publish / run) — **Nghiêm trọng**

**Luật:** E-05 Application Bug · H-02 QA xác nhận log 28/10/2026 · lane `security`

**Tái hiện (cùng batch security 28/10):**
1. `HKG_PLQ_117`: `thanh_vien` `POST /api/survey` → HTTP 200, tạo được phiếu.
2. `HKG_PLB_34`: `thu_ky` (không trong DS biểu quyết) `POST /api/survey-response` → HTTP 200.
3. `HKG_PLB_73`: `thanh_vien` `PUT /api/survey/publish/<id>` phiếu đã đóng → HTTP 200.
4. `HKG_PLP_60`: `nguoi_duyet_tl` (ngoài phiên) `POST /api/survey-response` → HTTP 200.
5. `HKG_PLP_62`: `chu_tri` chưa xác nhận tham gia `PUT /api/survey/run/<id>` → HTTP 200.
6. `HKG_PLP_63`: `thanh_vien` chưa xác nhận tham gia `POST /api/survey-response` → HTTP 200.

**Đối chứng PASS cùng batch:** `PLQ_118` (run phiếu không điều hành → 403), `PLB_72` (close → 403), `PLP_59` (TV run phiếu phiên → 403).

**Mong đợi:** 4xx (kỳ vọng 403) với các thao tác trên; không đổi trạng thái / không ghi phiếu.

**Case:** `HKG_PLQ_117`, `HKG_PLB_34`, `HKG_PLB_73`, `HKG_PLP_60`, `HKG_PLP_62`, `HKG_PLP_63` · **Evidence:** `results/security-lane-2026-10-28T11-05-50/evidence/` · **Chạy lại:** `node --use-system-ca projects/HKG/run-security-lane-20261028.js HKG_PLQ_117,HKG_PLB_34,HKG_PLB_73,HKG_PLP_60,HKG_PLP_62,HKG_PLP_63`

**ADO:** [#8523](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8523)

**Recheck 25/11/2026 (security):** PASS 403: PLQ_117, PLB_34, PLB_73, PLP_60. **FAIL** vẫn HTTP 200: **PLP_62**, **PLP_63** (chưa XN tham gia vẫn run/response). Evidence: `results/security-lane-2026-11-25T11-19-43` · `…T11-39-24`. **REOPEN** nhánh PLP_62/63.

**Recheck 26/11/2026:** chứng nhân PASS 403: PLQ_117/118, PLB_34/72/73, PLP_59/60. **FAIL** giữ HTTP **200**: **PLP_62**, **PLP_63**. Evidence: `results/security-lane-2026-11-26T03-20-08`. **REOPEN** xác nhận — fix chưa ăn nhánh chưa XN tham gia.

**Recheck 01/12/2026 (verify-bug):** hệ `imeeting.ddns.net`. Chứng nhân PASS 403: `PLQ_117`, `PLP_59`, `PLP_60`. Case gốc **FAIL** giữ HTTP **200**: **PLP_62**, **PLP_63** — **giống** 26/11. Evidence: `results/security-lane-2026-12-01T08-47-29`. **REOPEN**.

---

### L-122 · [Thư viện tài liệu] FileOperations IDOR đọc / xóa thư mục cá nhân người khác — **Nghiêm trọng**

**Luật:** E-05 Application Bug · H-02 QA xác nhận log 28/10/2026 · lane `security`

**Tái hiện:**
1. `admin_A` tạo thư mục + PDF trong «Tài liệu của tôi»; bắt `POST /api/DocumentLibrary/FileOperations` action `read` (path cá nhân).
2. `HKG_TVT_103`: `thanh_vien` phát lại `read` với cùng `path` → **HTTP 200**, body còn tên tệp admin (`leak=true`).
3. `HKG_TVT_104`: `thanh_vien` phát lại `delete` trên tệp admin → **HTTP 200** (không 4xx).

**Mong đợi:** 4xx; không trả danh sách / không chấp nhận xóa path người khác.

**Case:** `HKG_TVT_103`, `HKG_TVT_104` · **Evidence:** `results/security-lane-2026-10-28T11-05-50/evidence/HKG_TVT_103/`, `…/HKG_TVT_104/` · **Chạy lại:** `node --use-system-ca projects/HKG/run-security-lane-20261028.js HKG_TVT_103,HKG_TVT_104`

**ADO:** [#8524](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8524)

**Recheck 25/11/2026 (security):** `HKG_TVT_103`/`HKG_TVT_104` **PASS** — HTTP 403, leak=false. Evidence: `results/security-lane-2026-11-25T11-19-43`. **VERIFIED** — chờ regression.

**Recheck 26/11/2026:** `HKG_TVT_103`/`HKG_TVT_104` **PASS** lại — HTTP 403, leak=false, tệp còn. Evidence: `results/security-lane-2026-11-26T03-20-08`. **VERIFIED*** giữ — chưa đóng ADO.

---

### L-123 · [Trong phiên] Gửi ghi chú đã lưu API nhưng panel không hiển thị — **Trung bình**

**Luật:** E-05 Application Bug · H-02 QA xác nhận log 29/10/2026 (headed GCN_118)

**Tái hiện:**
1. Dựng phiên Công bố → `chu_tri` Tham gia → **Bắt đầu phiên họp** (status Đang diễn ra).
2. Mở panel **Ghi chú** trên thanh đáy → nhập nội dung (vd `test`) → **Gửi ghi chú**.
3. Quan sát danh sách trong panel; đối chiếu API.

**Mong đợi:** Nội dung vừa gửi hiện ngay trong panel Ghi chú.

**Thực tế:** Panel trống. `GET /api/MeetingEvents/GetByMeetingId?id=<meetingId>` trả bản ghi `type:0` với `content` đã gửi (vd 2× `test` trên meeting `0498243a-…51126`); `GET /odata/MeetingPersonalNotes?id=<meetingId>` → `value: []`. Đã lưu backend, UI không list. Khác L-108 / #8502 (quyền Hỗ trợ mở panel).

**Case:** `HKG_GCN_118` · **Evidence:** probe API 2026-10-29 (MeetingEvents có `type:0`) · **Chạy lại:** headed `node --use-system-ca projects/HKG/run-gcn118-headed-notes.js` + `GET /api/MeetingEvents/GetByMeetingId?id=…`

**ADO:** [#8534](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8534)

**Recheck 26/11/2026 (verify-bug):** hệ `imeeting.ddns.net`. Phòng `/admin/meetings/{id}/join` · dock `form` · «Nhập ghi chú...». `HKG_GCN_118` ×3 **PASS** — Bắt đầu phiên → gửi ghi chú → panel hiện ngay (`visibleCount=1`). Evidence: `results/recheck-gcn118-2026-11-26T03-1*`. **VERIFIED*** — chờ regression; chưa xoá mục / đóng ADO. *(Ghi chú: endpoint MeetingEvents/PersonalNotes lượt này không thấy bản ghi — UI đã hiện; khác triệu chứng gốc panel trống.)*

---

### L-124 · [Phiên họp] Cho tạo/gán nhiều Chủ trì trong khi mỗi phiên chỉ được 1 Chủ trì — **Trung bình**

**Luật:** E-05 Application Bug · H-02 QA xác nhận log 29/10/2026 · nguồn nghiệp vụ D-72 / D-64

**Tái hiện:**
1. Đăng nhập `admin_A` · mở **Thêm mới** / **Sửa** phiên họp.
2. Ở thành phần tham dự, chọn vai **Chủ trì** cho từ hai người trở lên (hoặc gắn nhiều `ParticipantType` Chủ trì).
3. **Lưu** / **Gửi duyệt** / **Công bố**.

**Mong đợi:** Mỗi phiên chỉ có **một** Chủ trì (D-72). Hệ thống chặn chọn/lưu khi đã có Chủ trì. Chủ trì khác người với Thư ký (D-64). *(Thư ký được chọn nhiều — D-104; không thuộc defect này.)*

**Thực tế:** Vẫn tạo/gán được **nhiều Chủ trì** và lưu thành công.

**Case:** `HKG_TSP_82` (D-72) · **Evidence:** QA manual 2026-10-29 · **Chạy lại:** form tạo/sửa phiên — gán ≥2 người vai Chủ trì → Lưu

**ADO:** [#8535](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8535)

---

### L-125 · [Trong phiên] Chủ trì/Thư ký bấm Điểm danh hộ / Báo vắng hộ không hoạt động — **Trung bình**

**Luật:** E-05 Application Bug · H-02 QA xác nhận log 29/10/2026

**Tái hiện:**
1. Phiên **Đang diễn ra** · đăng nhập `chu_tri` hoặc `thu_ky` → **Tham gia phiên họp**.
2. Mở danh sách thành phần tham dự.
3. Bấm **Điểm danh** (hộ) hoặc **Báo vắng** (hộ) trên một thành viên chưa điểm danh.

**Mong đợi:** Cập nhật trạng thái thành viên (Đã điểm danh / Vắng mặt); thao tác điểm danh hộ / báo vắng hộ của Chủ trì / Thư ký hoạt động (README §4 · HKG_DHP_51 / HKG_DHP_111).

**Thực tế:** Nút **không hoạt động** — bấm không đổi trạng thái / không chạy thao tác hộ.

**Case:** `HKG_DHP_51`, `HKG_DHP_111` · **Evidence:** QA manual headed 2026-10-29 · **Chạy lại:** Tham gia phiên → list thành phần → Điểm danh hộ / Báo vắng hộ

**ADO:** [#8536](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8536)

---

### L-126 · [Trong phiên] Mọi thành viên đều thấy nút Điểm danh / Báo vắng trên danh sách — chỉ Chủ trì/Thư ký được thấy để làm hộ — **Trung bình**

**Luật:** E-05 Application Bug · H-02 QA xác nhận log 29/10/2026

**Tái hiện:**
1. Phiên **Đang diễn ra**.
2. Lần lượt đăng nhập các account trong phiên (`thanh_vien`, `ho_tro`, `khach_moi`, …) → **Tham gia phiên họp** → mở danh sách thành phần tham dự.
3. Đối chiếu với `chu_tri` / `thu_ky` trên cùng màn.

**Mong đợi:** Thành viên thường chỉ thấy trạng thái **Điểm danh / Chưa điểm danh** (của mình / list). Chỉ **Chủ trì** và **Thư ký** thấy hai nút **Điểm danh** / **Báo vắng** trên từng dòng để làm hộ. Thành viên không được thấy / dùng nút làm hộ (đối chiếu HKG_DHP_96).

**Thực tế:** **Tất cả** account trong phiên đều thấy hai nút Điểm danh / Báo vắng trong danh sách tham dự.

**Case:** `HKG_DHP_96` · **Evidence:** QA manual headed 2026-10-29 · **Chạy lại:** cùng list thành phần với `thanh_vien` vs `chu_tri`

**ADO:** [#8537](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8537)

---

### L-127 · [Trong phiên] Chủ trì/Thư ký bấm Kết thúc điểm danh bị HTTP 403 — **Trung bình**

**Luật:** E-05 Application Bug · H-02 QA xác nhận log 29/10/2026 · khác L-125 (#8536: điểm danh hộ / báo vắng hộ)

**Tái hiện:**
1. Phiên **Đang diễn ra**; đang trong thời gian điểm danh.
2. Đăng nhập `chu_tri` hoặc `thu_ky` → **Tham gia phiên họp**.
3. Bấm **Kết thúc điểm danh**.
4. Quan sát toast / Network.

**Mong đợi:** Chủ trì và Thư ký được kết thúc điểm danh; API 2xx; hết trạng thái «Trong thời gian điểm danh».

**Thực tế:** Bấm **Kết thúc điểm danh** → **HTTP 403**; không kết thúc được.

**Case:** QA manual · **Evidence:** QA headed 2026-10-29 · **Chạy lại:** Tham gia phiên (chu_tri/thu_ky) → Kết thúc điểm danh → xem Network 403

**ADO:** [#8539](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8539)

---

### L-128 · [Trong phiên] Tạo thêm mới một biểu quyết báo lỗi «xem lại nội dung» — **Trung bình**

**Luật:** E-05 Application Bug · H-02 QA xác nhận log 29/10/2026

**Tái hiện:**
1. Phiên **Đang diễn ra**; đăng nhập tài khoản có quyền tạo biểu quyết (`chu_tri` / `thu_ky`).
2. Trong phiên → **tạo thêm mới** một biểu quyết; điền nội dung hợp lệ.
3. Bấm lưu / hoàn thành tạo.
4. Quan sát thông báo lỗi.

**Mong đợi:** Tạo thêm mới biểu quyết thành công khi nội dung hợp lệ.

**Thực tế:** Báo lỗi kiểu **«xem lại nội dung»**; không tạo được biểu quyết mới.

**Case:** QA manual · **Evidence:** QA headed 2026-10-29 · **Chạy lại:** Trong phiên → tạo thêm biểu quyết (điền đủ) → lưu

**ADO:** [#8540](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8540)

---

### L-129 · [Diễn biến] Từ chối phát biểu chưa bôi đỏ — dễ nhầm với nội dung phát biểu — **Trung bình**

**Luật:** E-05 Application Bug · H-02 QA xác nhận log 29/10/2026 · khác L-114 (#8516: từ chối trống lý do)

**Tái hiện:**
1. Phiên **Đang diễn ra**; thành viên đăng ký phát biểu.
2. Chủ trì **Từ chối** đăng ký (có lý do).
3. Quan sát hiển thị trên danh sách / diễn biến.

**Mong đợi:** Chữ trạng thái / lý do **từ chối** được **bôi đỏ** (hoặc style rõ) để phân biệt với nội dung phát biểu.

**Thực tế:** Bị từ chối nhưng chữ **không bôi đỏ**; dễ nhầm với nội dung phát biểu.

**Case:** QA manual · **Evidence:** QA headed 2026-10-29 · **Chạy lại:** Đăng ký phát biểu → Chủ trì Từ chối → xem style chữ từ chối

**ADO:** [#8541](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8541)

---

### L-130 · [Web+App] Click Lưu trên form phiếu → các nút bên cạnh cũng hiện load — **Thấp**

**Luật:** Đồng bộ sổ 29/10/2026 · ticket ADO QA Phuong đã log · chưa recheck trong lượt ghi sổ

**Tái hiện:** Mở màn tạo phiếu bất kỳ → bấm **Lưu**.

**Mong đợi:** Chỉ nút vừa bấm hiện trạng thái loading.

**Thực tế:** Các nút bên cạnh cũng hiện load.

**ADO:** [#7988](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=7988) · state To Do · tạo 2026-09-04 · Phuong

---

### L-131 · [App] Tab điều hướng sai (thừa Trang chủ, sai vị trí / chữ «thư viện») — **Trung bình**

**Luật:** Đồng bộ sổ 29/10/2026 · ticket ADO QA Phuong · chưa recheck trong lượt ghi sổ

**Tái hiện:** Mở app → quan sát thanh tab.

**Mong đợi:** Tab theo Figma: Phiên họp · Tài liệu · Thông báo · Cá nhân; không thừa Trang chủ; chữ «Tài liệu» đúng.

**Thực tế:** Thừa tab Trang chủ; vị trí tab sai; text «thư viện» sai.

**ADO:** [#7998](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=7998) · state To Do · tạo 2026-09-07 · Phuong

---

### L-132 · [App] Chọn ngày hôm nay không hiện phiên đang diễn ra — **Trung bình**

**Luật:** Đồng bộ sổ 29/10/2026 · ticket ADO QA Phuong · chưa recheck trong lượt ghi sổ

**Tái hiện:** Tạo phiên kéo dài nhiều ngày (vd 3/9–3/10) → trên app mở danh sách phiên → chọn ngày hôm nay (phiên chưa kết thúc / chưa hủy).

**Mong đợi:** Vẫn thấy phiên chưa kết thúc hoặc chưa hủy.

**Thực tế:** Không có phiên; chỉ hiện ngày bắt đầu (vd 3/9).

**ADO:** [#7999](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=7999) · state To Do · tạo 2026-09-07 · Phuong

---

### L-133 · [i18n] Empty state phiếu biểu quyết hiện «No records to display» khi UI tiếng Việt — **Thấp**

**Luật:** Đồng bộ sổ 29/10/2026 · ticket ADO QA Phuong · chưa recheck trong lượt ghi sổ

**Tái hiện:** Tạo phiên → mở chi tiết trên Trang chủ → Phiếu biểu quyết (không có bản ghi) · ngôn ngữ Việt.

**Mong đợi:** Thông báo empty bằng tiếng Việt.

**Thực tế:** Hiện «No records to display».

**ADO:** [#8001](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8001) · state To Do · tạo 2026-09-07 · Phuong

---

### L-134 · [UI web] Nhiều lệch UI (search, Tìm kiếm nâng cao, dark mode, menu, chào buổi sáng) — **Thấp**

**Luật:** Đồng bộ sổ 29/10/2026 · ticket ADO QA Phuong (gom nhiều quan sát UI trong một ticket) · chưa recheck từng vế trong lượt ghi sổ

**Tái hiện:** Quan sát theo mô tả ADO #8003: khung search lệch nút; Tìm kiếm nâng cao (dropdown hiện textbox, nút xóa trắng); dark mode; form mẫu phiếu (textbox đè nút xóa, đỏ ô Mô tả không bắt buộc); thu gọn menu + hover logo; thiếu * khi từ chối phiên; lời chào «buổi sáng» buổi chiều.

**Mong đợi:** UI khớp design / đúng control / đúng dark mode / đúng dấu bắt buộc / chào đúng buổi.

**Thực tế:** Các lệch như mô tả ticket.

**ADO:** [#8003](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8003) · state To Do · tạo 2026-09-07 · Phuong

---

### L-136 · [Giấy mời] Tạo mới giấy mời trong tạo/sửa phiên: xuất PDF / validate tên / xem / tải lỗi — **Trung bình**

**Luật:** Đồng bộ sổ 29/10/2026 · ticket ADO QA Phuong · chưa recheck trong lượt ghi sổ

**Tái hiện:** Tạo mới / sửa phiên → tạo mới giấy mời → soạn → Xuất PDF → Lưu không tên → Lưu có tên → View → Download.

**Mong đợi:** Xuất PDF được; trống tên → toast bắt buộc; View được; Download đúng nội dung giấy mời.

**Thực tế:** Không xuất PDF; trống tên đứng im không toast; không View; file tải thừa dòng không thuộc giấy mời.

**ADO:** [#8009](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8009) · state To Do · tạo 2026-09-07 · Phuong

**Recheck 26/11/2026:** **chưa đo** — khác đường upload DOCX của #8350/GME_77 (đã VERIFIED*). Cần case «Tạo mới giấy mời» (editor) riêng.

---

### L-137 · [Biểu mẫu] Sửa biểu mẫu không hiện file mẫu đã đính kèm — **Trung bình**

**Luật:** Đồng bộ sổ 29/10/2026 · ticket ADO QA Phuong · chưa recheck trong lượt ghi sổ

**Tái hiện:** Biểu mẫu → Thêm mới + đính kèm PDF → Lưu → Sửa lại → xem trường Tệp mẫu.

**Mong đợi:** Hiện tên file đã đính; xem/tải được; không chọn file mới thì giữ file cũ.

**Thực tế:** Tệp mẫu trống như chưa có file.

**ADO:** [#8302](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8302) · state To Do · tạo 2026-10-14 · Phuong

---

### L-138 · [Phiếu biểu quyết] Công bố kết quả đã xác nhận nhưng popup không đóng — **Trung bình**

**Luật:** Đồng bộ sổ 29/10/2026 · ticket ADO QA Phuong · chưa recheck trong lượt ghi sổ

**Tái hiện:** Phiên đang diễn ra; phiếu đã chạy → Công bố kết quả → xác nhận.

**Mong đợi:** Sau xác nhận, popup «công bố kết quả» đóng.

**Thực tế:** Popup không đóng.

**ADO:** [#8383](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8383) · state To Do · tạo 2026-10-19 · Phuong

---

### L-139 · [i18n] Màn login lẫn tiếng Anh – Việt — **Trung bình**

**Luật:** Đồng bộ sổ 29/10/2026 · ticket ADO QA Phuong · chưa recheck trong lượt ghi sổ

**Tái hiện:** Mở màn đăng nhập (ngôn ngữ Việt).

**Mong đợi:** Toàn bộ chữ tiếng Việt.

**Thực tế:** Lẫn Anh – Việt.

**ADO:** [#8385](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8385) · state To Do · tạo 2026-10-19 · Phuong

---

### L-140 · [Danh sách phiên] Dropdown số bản ghi/trang bị bảng che khuất — **Trung bình**

**Luật:** Đồng bộ sổ 29/10/2026 · ticket ADO QA Phuong · chưa recheck trong lượt ghi sổ

**Tái hiện:** `/admin/meetings` → cuộn cuối → mở dropdown số bản ghi/trang (mặc định 50).

**Mong đợi:** Dropdown nổi trên bảng, đủ option chọn được.

**Thực tế:** Option bị bảng danh sách che.

**ADO:** [#8454](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8454) · state To Do · tạo 2026-10-23 · Phuong

---

### L-141 · [HKG] Ticket «Kiểm thử» thiếu mô tả — cần bổ sung trước khi triage — **Trung bình**

**Luật:** Đồng bộ sổ 29/10/2026 · ticket ADO Trang Ly · **description trống** trên ADO

**Tái hiện / Mong đợi / Thực tế:** Chưa ghi trên work item — QA cần bổ sung bước tái hiện và kỳ vọng trên [#8305](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8305) trước khi chấm / gán module.

**ADO:** [#8305](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8305) · state To Do · tạo 2026-10-15 · Trang Ly · area `eCabinet`

---

### L-142 · [Phiên họp] UI Tạo mới lệch Revamp (footer, giấy mời, empty-state) — **Trung bình**

**Luật:** E-05 Application Bug · H-02 QA xác nhận 2026-11-17 (kéo khỏi Task/Requirement → Issue/Bug)

**Tái hiện:**
1. Login `admin_A` → `/admin/meetings/new`
2. Đối chiếu mockup `Tạo mới phiên họp – Revamp UI.html`
3. Kiểm footer, cuối form Thông tin, empty-state Khách mời / Người hỗ trợ, breadcrumb

**Mong đợi:** Khớp Revamp — breadcrumb `Phiên họp > Tạo mới`; footer Đóng · Lưu nháp · Gửi duyệt · Công bố + «Chưa lưu thay đổi»; block Danh sách giấy mời; empty «Chọn Khách mời / Người hỗ trợ».

**Thực tế:** LIVE thiếu breadcrumb + block giấy mời; nút **Lưu** (không phải Lưu nháp); không có «Chưa lưu thay đổi»; empty «Chưa có khách mời / người hỗ trợ»; thứ tự footer khác design.

**Evidence:** `results/compare-web-first-revamp-2026-11-17T08-36-09/` · `results/compare-create-alltabs-20261117/`

**ADO:** [#8702](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet/Features/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8702) · type **Issue** (Bug category eCabinet; project không có type tên Bug) · state To Do · assign Huy Hoàng Phạm · **không còn parent Requirement** (đã đổi Task→Issue)

---

### L-143 · [App] UI lịch/Phiên họp lệch Revamp mobile (nav, card, filter, FAB) — **Trung bình**

**Luật:** E-05 Application Bug · H-02 QA yêu cầu log Issue riêng 2026-11-17 (tách khỏi #8702 web)

**Tái hiện:**
1. MuMu · package `com.qc.vpso.ecabinet` v1.0.0 · mở app (đã login)
2. Vào lịch / Phiên họp — xem Tháng · Tuần · Ngày · danh sách
3. Đối chiếu frame Mobile trong `Tạo mới phiên họp – Revamp UI.html`

**Mong đợi:** Bottom nav 4 tab (Phiên họp · Tài liệu · Thông báo · Cá nhân); header «Lịch phiên họp»; card có tag loại + trạng thái dot + meta đầy đủ; list có search/chip/FAB +.

**Thực tế:** Nav 5 tab (Trang chủ · Thông báo · FAB camera · Thư viện · Cá nhân); thiếu tiêu đề «Lịch phiên họp»; card «Cá nhân/Hoàn thành»; thiếu search, chip trạng thái, FAB +.

**Evidence:** `results/compare-mumu-revamp-2026-11-17T08-59-37/` · **Related web:** #8702

**ADO:** [#8703](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet/Features/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8703) · Issue · To Do · Sprint 34 · related #8702

---


### L-144 · [Tài liệu phiên] Nhóm: tên khoảng trắng · xóa nhóm còn file ở gốc · thiếu ô chuẩn bị chung — **Trung bình**

**Luật:** E-05 Application Bug · H-02 QA gộp ticket 2026-11-19 · D-78/D-102  
**Cập nhật 19/11/2026:** gỡ HKG_TLT_112 (trùng Mat/MAT không phân biệt hoa/thường) — QA chốt không cần thiết → `not-a-bug.md` N-26.

**Tái hiện:** 1) TLT_115: tên toàn khoảng trắng. 2) TLT_119: xóa nhóm có file → file còn ở Tài liệu chung. 3) TLC_116: tắt Tự động duyệt → không thấy «Cá nhân/Đơn vị chuẩn bị».

**Mong đợi:** Chặn tên trắng; xóa nhóm+file không đẩy về gốc; có ô chuẩn bị chung (D-102).

**Thực tế:** Tên trắng không chặn rõ; file còn ở nhóm gốc sau xóa; cfg nhóm thiếu ô chuẩn bị.

**Case:** `HKG_TLT_115, HKG_TLT_119, HKG_TLC_116` · **Chạy lại:** `node --use-system-ca projects/HKG/run-full-tl-d102.cjs HKG_TLT_115,HKG_TLT_119,HKG_TLC_116`

**ADO:** #8724 — https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8724  
*(Chưa gắn Iteration — `ado-sprints.yml` hết hạn; QA chọn sprint / Severity / Priority / Assign trên ADO.)*

---

### L-145 · Ô Thư ký chỉ chọn được 1 người trong khi được phép chọn nhiều — **Trung bình**

**Luật:** E-05 Application Bug · H-02 QA xác nhận log 25/11/2026 · nguồn nghiệp vụ D-104 / D-64 · case HKG_TSP_88

**Tái hiện:** 1. Đăng nhập `admin_A` · mở **Thêm mới** / **Sửa** phiên họp.
2. Ở ô **Thư ký**, chọn «QA-AUTOTEST Thư ký».
3. Chọn thêm người thứ hai (vd «QA-AUTOTEST Hỗ trợ» / «QA-AUTOTEST Thành viên»).
4. Đọc số thẻ/người trong ô Thư ký; thử **Lưu**.

**Mong đợi:** Ô Thư ký giữ **≥2** người đã chọn; Lưu thành công (D-104). Không thay/xóa người đã chọn trước. Chủ trì vẫn tối đa 1 (D-72); từng Thư ký khác Chủ trì (D-64).

**Thực tế:** Chỉ chọn được **1** thư ký (chọn người thứ hai thì thay hoặc không giữ nhiều).

**Case:** `HKG_TSP_88` · **Chạy lại:** `form tạo/sửa phiên — chọn ≥2 người ô Thư ký → Lưu · hoặc `node projects/HKG/run-w2-p2.js` (assert TSP_88)`

**ADO:** #8761 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8761

---

### L-146 · Nhập bất kỳ ô trên form tạo mới mẫu phiếu đã báo đỏ trường bắt buộc còn trống (trước khi Lưu) — **Trung bình**

**Luật:** E-05 Application Bug · H-02 QA xác nhận log 25/11/2026 · khác #8423/L-73 (trigger nhập ô bất kỳ, không chỉ đổi loại)

**Tái hiện:** 1. Đăng nhập admin_A · mở /admin/votings → Thêm mới. 2. Gõ Tiêu đề (giữ focus, chưa Lưu) — quan sát. 3. Gõ Mô tả (không bắt buộc) — quan sát. 4. (tuỳ chọn) đổi Loại biểu quyết «Chọn 1 phương án». 5. Không bấm Lưu; Hủy.

**Mong đợi:** Chỉ báo lỗi trường bắt buộc còn trống khi bấm Lưu. Nhập bất kỳ ô không kích hoạt báo đỏ các trường còn trống.

**Thực tế:** Gõ Tiêu đề → đỏ «Nội dung biểu quyết không được để trống». Gõ Mô tả → vẫn đỏ cùng lỗi. Đổi loại → đỏ «Nội dung phương án không được bỏ trống». Mở form sạch không lỗi.

**Case:** `HKG_MP_EARLY_VAL` · **Chạy lại:** `node --use-system-ca projects/HKG/probe-mp-early-validation.cjs`

**Bằng chứng:** `results/probe-mp-early-val-2026-11-25T05-00-48/` (RESULT.json · ảnh nhap-tieu-de / nhap-mo-ta / doi-loai · mở form sạch không lỗi)

**ADO:** #8763 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8763

---

### L-147 · Sau khi A ủy quyền cho B (B đã Đồng ý), A vẫn phát biểu / biểu quyết / điều khiển — chỉ được theo dõi — **CAO**

**Luật:** E-05 Application Bug · H-02 QA chốt 25/11/2026 (sửa kỳ vọng cùng ngày): sau ủy quyền A→B (B Đồng ý), A được theo dõi phiên nhưng không phát biểu / biểu quyết / hành động khác · liên quan D-04 / HKG_UQ_75

**Tái hiện:** 1. Dựng phiên Công bố; A (thành viên hoặc chủ trì) mở màn chờ → Ủy quyền thay mặt → chọn B (chưa được mời) → Lưu. 2. B Đồng ý ủy quyền. 3a. A thử Tham gia / phát biểu / POST biểu quyết. 3b. Nếu A=chủ trì: thử Bắt đầu / Kết thúc phiên. 4. Đọc nút màn chờ của A, HTTP vote, diễn biến (danh tính).

**Mong đợi:** Sau khi A ủy quyền cho B và B đã Đồng ý: A vẫn được **theo dõi** quá trình phiên họp, nhưng **không** được phát biểu, biểu quyết, hay thực hiện hành động nào khác ngoài theo dõi. Chỉ B (người nhận đã Đồng ý) thay A tham dự và thao tác (phát biểu, biểu quyết, Bắt đầu/Kết thúc…).

**Thực tế:** A vẫn còn Tham gia / Chỉnh sửa / Báo vắng; vào phòng được; phát biểu hiện «Người được ủy quyền < A»; vote A HTTP 200; chu_tri sau ủy vẫn Bắt đầu (status=2) và Kết thúc (status=3), diễn biến gắn B < Chủ trì.

**Case:** `HKG_UQ_BLOCK_A` · **Chạy lại:** `node --use-system-ca projects/HKG/probe-uq-a-vote-chair.cjs`

**Bằng chứng:** `results/wave3-uq-a-vote-chair-2026-11-25T06-44-44/` (RESULT.json · M1_A_inroom_vote · M2_A_chair_actions · M1_A_delegate)

**ADO:** #8765 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8765

**Recheck 01/12/2026 (verify-bug):** hệ `imeeting.ddns.net`. Chứng nhân PASS (chu_tri Start + TV vote). Setup ủy quyền OK (`delegates=1`, B Đồng ý). **FAIL** giống lần log: M1 A `POST /api/survey-response` **200** + `POST /api/MeetingEvent` **200** (B vote cũng 200); M2 A `StartMeeting` **200** status=2 và `EndMeeting` **200** status=3. Evidence: `results/wave3-uq-a-vote-chair-2026-12-01T09-03-25`. **REOPEN** — fix commit `4ee007733` chưa ăn / chưa deploy BE đúng môi trường.

---

### L-148 · [Đơn vị] Popup Thêm thành viên thiếu bắt buộc chọn trưởng đơn vị — **CAO**

**Luật:** E-05 Application Bug · H-02 QA xác nhận log 26/11/2026 · D-105 (rule QA: thêm thành viên ĐV phải bắt buộc chọn trưởng; không né bằng tab Cấu hình › Thay đổi)

**Tái hiện:**
1. Đăng nhập `admin_A` → `/admin/identity/organization-units`.
2. Chọn đơn vị (vd `QA-AUTOTEST Đơn vị test HKG`) → tab **Thành viên**.
3. Bấm **Thêm thành viên** → đọc form/popup.

**Mong đợi:** Popup có control **chọn Trưởng đơn vị** và **bắt buộc** chọn trưởng trước khi Thêm/Lưu (D-105).

**Thực tế:** Popup chỉ có tìm user · checkbox · Tên đăng nhập / Họ tên / Email / Chức vụ (toàn `—`) · Hủy / Thêm. **Không** có control chọn trưởng / bắt buộc trưởng. Trưởng chỉ xuất hiện ở tab Cấu hình › Thay đổi (lệch rule).

**Case:** `HKG_DV_20` (và các case gán trưởng qua popup Thêm TV) · **Evidence:** `results/probe-add-member-head2-2026-11-26T11-26-09/`

**Recheck 27/11 ~14:00:** `HKG_DV_08` FAIL — ĐV mới tạo xong vẫn «Chưa chọn trưởng»; picker Cấu hình › Thay đổi không chọn được `QA-AUTOTEST Chủ trì` (vòng xoắn 0 TV). Evidence: `results/d105-dv-ntg-p0-2026-11-27T07-00-57/evidence/HKG_DV_08/`. `DV_17`/`19` BLOCKED FEATURE cùng gốc.

**ADO:** #8817 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8817

---

### L-149 · [Quản lý phiên họp] Cho phép lưu lời mời nhóm khi chưa chọn thành viên — **CAO**

**Luật:** E-05 · H-02 QA 27/11 · D-105 · format bug QA 27/11

**Chức năng:** Quản lý phiên họp → Mời nhóm

**Tái hiện:** Mời nhóm → không chọn thành viên → Lưu.

**Thực tế:** Hệ thống vẫn cho lưu lời mời khi chưa chọn thành viên.

**Mong đợi:** Bắt buộc ≥1 thành viên; chưa chọn → không lưu + thông báo yêu cầu chọn.

**Technical Evidence:** TC `HKG_MOI_14` · Automation FAIL Batch 27/11 · `results/wave3-d105-full-2026-11-27T03-01-27/RESULT.json`

**ADO:** #8824 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8824

---

### L-150 · [Nhóm tổng hợp] Ô Mã nhóm vẫn cho phép focus và nhập sau khi hệ thống đã sinh mã — **Trung bình**

**Chức năng:** Nhóm tổng hợp → Thêm mới / Sửa

**Tái hiện:** Click ô Mã nhóm (form tạo để trống mã hoặc form sửa).

**Thực tế:** Vẫn focus (nháy con trỏ) và nhập được.

**Mong đợi:** Textbox disabled hẳn — không focus, không nhập.

**Technical Evidence:** QA observe 27/11 · Staging

**ADO:** #8825 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8825

---

### L-151 · [Nhóm tổng hợp] Tên nhóm trùng hiển thị thông báo lỗi nội bộ thay vì thông báo nghiệp vụ — **Trung bình**

**Chức năng:** Nhóm tổng hợp → Thêm mới

**Tái hiện:** Nhập tên trùng → Lưu.

**Thực tế:** «Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn».

**Mong đợi:** Thông báo nghiệp vụ (tên đã tồn tại); không dùng lỗi nội bộ.

**Technical Evidence:** QA observe 27/11 · Staging

**ADO:** #8826 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8826

---

### L-152 · [Nhóm tổng hợp] Lưu tạo nhóm khi chưa thêm thành viên báo thành công nhưng không thấy trên danh sách — **CAO**

**Chức năng:** Nhóm tổng hợp → Thêm mới

**Tái hiện:** Nhập tên, không thêm TV → Lưu → tìm list.

**Thực tế:** Báo thành công; list không thấy nhóm.

**Mong đợi:** TV bắt buộc; chưa có TV → không lưu + thông báo.

**Technical Evidence:** `HKG_NTG_14` (siết 27/11) · QA observe · **Recheck 27/11 ~14:00** FAIL lại — toast «Lưu thành công», list lọc tên **Trống** (`results/d105-dv-ntg-p0-2026-11-27T07-00-57/evidence/HKG_NTG_14/`)

**ADO:** #8827 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8827

---

### L-153 · [Nhóm tổng hợp] Danh sách trống khi chưa chọn Thành phần; chọn Cá nhân và Đơn vị vẫn trống — **CAO**

**Chức năng:** Danh sách nhóm tổng hợp

**Tái hiện:** Mở list (mặc định) → chọn Thành phần Cá nhân + Đơn vị.

**Thực tế:** Mặc định trống; chọn cả hai vẫn trống.

**Mong đợi:** Mặc định đã chọn Cá nhân + Đơn vị; lọc đúng không trống oan.

**Technical Evidence:** QA observe 27/11 · PASS NTG list batch trước INVALIDATED · **Recheck 27/11 ~14:00** `HKG_NTG_01` FAIL đúng (`selected=[]` · rows=0) — `results/d105-dv-ntg-p0-2026-11-27T07-00-57/evidence/HKG_NTG_01/`

**ADO:** #8828 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8828

---

### L-154 · [Quản lý phiên họp] Mời nhóm thiếu chọn thành viên và Xem trước hiện dấu gạch — **CAO**

**Chức năng:** Phiên họp → Thêm nhóm → Xem trước

**Tái hiện:** Thêm nhóm vào thành phần → xem control chọn TV → Xem trước.

**Thực tế:** Không dropdown chọn TV; xem trước hiện «-».

**Mong đợi:** Có chọn TV trong nhóm; xem trước liệt kê nhóm + TV đã chọn.

**Technical Evidence:** `HKG_MOI_12…15` · PASS API trước INVALIDATED

**ADO:** #8829 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8829

---

### L-155 · [Quản lý phiên họp] Khi mời nhóm vào phiên không hiển thị mã nhóm — **Trung bình**

**Luật:** Q-HKG-279 chốt 27/11 → cần hiện mã nhóm · H-02

**Chức năng:** Phiên họp → Mời nhóm / Xem trước

**Tái hiện:** Có nhóm đã sinh mã → thêm nhóm vào phiên → đọc picker / xem trước.

**Thực tế:** Chỉ thấy tên nhóm, không thấy mã.

**Mong đợi:** Hiển thị mã nhóm kèm tên nhóm khi mời / xem trước.

**Technical Evidence:** Q-HKG-279 → D-105 · QA 27/11

**ADO:** #8830 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8830

---

### L-158 · [Quản lý phiên họp] Danh sách cử ĐV vẫn hiện người không thuộc đơn vị — **CAO**

**Luật:** E-05 · H-02 QA 27/11 · D-105b G8 · **đã patch bước tái hiện trên ADO 27/11 chiều**

**Các bước tái hiện:**
1. ĐV X có TV A; người D chỉ ∈ Nhóm Y, không ∈ X.
2. Tạo phiên **chỉ mời ĐV X**.
3. Trưởng X mở màn chờ → «Ủy quyền thay mặt».
4. Tìm A (đối chứng dương) rồi tìm D trên danh sách cử.

**Thực tế:** D vẫn hiện dù không thuộc ĐV X.

**Mong đợi:** Chỉ TV thuộc ĐV X; người ngoài ĐV không có / không chọn được.

**Technical Evidence:** `HKG_MOI_40` · `results/wave3-d105-moi-gap-p1-rerun-2026-11-27T08-06-36`

**ADO:** #8832 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8832

**Recheck 02/12/2026:** chứng nhân `HKG_MOI_45` PASS. Case gốc `HKG_MOI_40` **FAIL** — `hasInOu=true` · `hasOutsider=true` (drawer «Ủy quyền thay mặt cá nhân»; D=`QA-AUTOTEST Khách mời` ∈ DV_08, không ∈ fixture ĐV X). Triệu chứng **giống** 27/11 (`noOutsider`). Fix `2a84a2e55` (lọc đại diện ĐV) chưa ăn trên đường đo case gốc / chưa thấy nút «Ủy quyền đại diện đơn vị» (fixture ĐV role Lãnh đạo userCount=0). Evidence: `results/probe-8832-moi40-2026-12-02T04-14-11` · `results/probe-8832-moi40-2026-12-02T04-05-01` (witness). → **REOPEN**.

---

### L-159 · [Quản lý phiên họp] Chỉ mời Nhóm — Trưởng ĐV (không ∈ nhóm) vẫn nhận lịch/TB — **CAO**

**Luật:** E-05 · H-02 QA 27/11 · D-105b G9 · **đã patch bước tái hiện trên ADO 27/11 chiều**

**Các bước tái hiện:**
1. Nhóm Y có A; Trưởng X **không** ∈ Y.
2. Tạo phiên **chỉ mời Nhóm Y** (subset có A, không có Trưởng X).
3. A mở lịch/chuông (đối chứng dương).
4. Trưởng X mở lịch/chuông — kiểm tra có phiên vừa tạo không.

**Thực tế:** Trưởng X vẫn có lịch + TB; A cũng có lịch đúng.

**Mong đợi:** Trưởng không ∈ subset nhóm không nhận TB/lịch chỉ vì là Trưởng.

**Technical Evidence:** `HKG_MOI_44` · cùng batch P1 08-06-36

**ADO:** #8833 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8833

---

### L-160 · [Quản lý phiên họp] Gỡ TV khỏi Nhóm sau khi chỉ mời nhóm — vẫn còn lịch — **CAO**

**Luật:** E-05 · H-02 QA 27/11 · D-105b G10/G13 · **đã patch bước tái hiện trên ADO 27/11 chiều**

**Các bước tái hiện:**
1. Nhóm Y có A → tạo phiên **chỉ mời Nhóm Y** (subset có A).
2. A mở lịch — xác nhận có sự kiện.
3. Admin › Nhóm tổng hợp › Sửa Y → gỡ A → Lưu.
4. A mở lại lịch/chuông/màn chờ — kiểm tra còn quyền dự không.

**Thực tế:** Lưu gỡ OK nhưng A vẫn còn lịch phiên.

**Mong đợi:** A mất lịch/TB/quyền dự sau khi không còn trong nhóm nguồn duy nhất.

**Technical Evidence:** `HKG_MOI_47` · cùng batch P1 08-06-36

**ADO:** #8834 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8834

---

### L-161 · [Họp không giấy] - Không tìm thấy thông tin người dùng khi tạo phiên họp do mới tạo — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Ready For Test · Priority 2

**Tái hiện:** Thực hiện Tạo phiên họp mới điền 1 số thông tin phiên họp Lưu nháp Vào màn người dùng tạo người dùng mới Lưu thông tin người dùng và quay lại màn tạo phiên họp Sửa phiên họp vừa lưu, ở mục người tham gia, tìm người tham gia vừa tạo ở bước 4 Lỗi Không thấy thông tin Mong muốn Thấy thông tin vì đã tạo người dùng

**Mong đợi:** — (xem ADO)

**Thực tế:** — (xem ADO)

**Case:** `HKG_LT_8514` · nguồn sync ADO 02/12/2026

**ADO:** #8514 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8514

**Ghi chú sync:** Created 2026-10-28 bởi Ngô Hoài; assigned Bùi Hương. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-162 · [Quản lý phiên họp] Không hiển thị danh sách đối tượng khi mở chức năng tìm kiếm nâng cao tại Thành phần tham gia mặc định — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Ready For Test · Priority 2

**Tái hiện:** Module: Quản lý phiên họp → Loại phiên họp → Sửa loại phiên họp Truy cập màn hình Quản lý phiên họp → Loại phiên họp. Chọn sửa một loại phiên họp bất kỳ. Tại mục Thành phần tham gia mặc định, click vào một trong các trường: Chủ trì, Thư ký, Người tham gia, Khách mời hoặc Người hỗ trợ. Chọn chức năng tìm kiếm nâng cao. Quan sát giao diện Thêm thành phần tham dự.

**Mong đợi:** Khi mở chức năng tìm kiếm nâng cao, hệ thống hiển thị đầy đủ danh sách đối tượng có thể lựa chọn. Người dùng có thể tìm kiếm theo từ khóa và lọc theo các tab Tất cả, Đơn vị, Nhóm. Người dùng có thể lựa chọn và thêm đối tượng vào đúng trường thành phần tham gia mặc định tương ứng.

**Thực tế:** Hệ thống mở panel Thêm thành phần tham dự. Tại tab Tất cả, danh sách đối tượng không hiển thị dữ liệu, chỉ hiển thị thông báo "Không tìm thấy giá trị tương ứng". Người dùng không thể tìm kiếm và lựa chọn thành phần tham dự từ danh sách.

**Case:** `HKG_LT_8726` · nguồn sync ADO 02/12/2026

**ADO:** #8726 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8726

**Ghi chú sync:** Created 2026-11-19 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-163 · [Quản lý phiên họp] Sử dụng Checkbox không phù hợp với trường Chủ trì và Thư ký trong chức năng Thêm thành phần tham dự — **Trung bình**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 3

**Tái hiện:** Module: Quản lý phiên họp → Tạo mới phiên họp → Thành phần tham dự Truy cập chức năng Tạo mới phiên họp. Tại mục Thành phần tham dự, nhấn nút thêm người tại trường Chủ trì hoặc Thư ký. Quan sát danh sách người dùng được hiển thị tại panel Thêm thành phần. Kiểm tra loại control được sử dụng để lựa chọn người dùng.

**Mong đợi:** Đối với trường Chủ trì và Thư ký: Sử dụng Radio Button hoặc cơ chế lựa chọn đơn (Single Select), đảm bảo mỗi trường chỉ được chọn tối đa một người. Đối với trường Người tham gia, Khách mời và Người hỗ trợ: Tiếp tục sử dụng Checkbox (Multiple Select) nếu nghiệp vụ cho phép lựa chọn nhiều người. Giao diện và hành vi lựa chọn cần nhất quán với quy tắc nghiệp vụ của từng loại thành phần tham dự.

**Thực tế:** Trường Chủ trì và Thư ký chỉ cho phép lựa chọn một người nhưng danh sách đối tượng lại sử dụng Checkbox (cho phép lựa chọn nhiều đối tượng), không phù hợp với quy tắc lựa chọn của hai trường này.

**Case:** `HKG_LT_8728` · nguồn sync ADO 02/12/2026

**ADO:** #8728 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8728

**Ghi chú sync:** Created 2026-11-19 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-164 · [Giấy mời họp] Label bị chồng lấn với Input/Dropdown tại các Popup công cụ soạn thảo — **Thấp**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 4

**Tái hiện:** Module: Quản lý phiên họp → Giấy mời họp → Công cụ soạn thảo Truy cập chức năng Tạo mới giấy mời họp. Mở lần lượt các công cụ: Bảng → Chèn bảng. Phông chữ. Đoạn văn. Liên kết → Chèn siêu liên kết. Quan sát bố cục Label và các trường nhập liệu trong Popup.

**Mong đợi:** Label phải hiển thị rõ ràng phía trên Input/Dropdown tương ứng. Có khoảng cách hợp lý giữa Label và trường nhập liệu. Các trường nhập liệu không bị chồng lấn hoặc che khuất nội dung. Bố cục các Popup cần được hiển thị đồng nhất, đảm bảo dễ đọc và dễ thao tác.

**Thực tế:** Label của các trường bị chồng lấn lên Input/Dropdown hoặc hiển thị sát, đè lên đường viền của trường nhập liệu. Khoảng cách giữa Label và Input không đồng nhất, khiến giao diện bị lỗi bố cục và khó quan sát nội dung.

**Case:** `HKG_LT_8797` · nguồn sync ADO 02/12/2026

**ADO:** #8797 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8797

**Ghi chú sync:** Created 2026-11-26 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-165 · [Giấy mời họp] Dropdown hiển thị giá trị không hợp lệ (undefined0, undefined5) tại Popup Đoạn văn — **Thấp**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: To Do · Priority 4

**Tái hiện:** Module: Quản lý phiên họp → Giấy mời họp → Công cụ soạn thảo → Đoạn văn Truy cập chức năng Tạo mới giấy mời họp. Chọn công cụ Đoạn văn. Quan sát các Dropdown tại tab Thụt lề và Khoảng cách.

**Mong đợi:** Các Dropdown phải hiển thị đúng giá trị và đơn vị tương ứng theo cấu hình định dạng văn bản. Không được xuất hiện các giá trị undefined hoặc dữ liệu không hợp lệ.

**Thực tế:** Một số Dropdown hiển thị giá trị không hợp lệ như 0undefined0 , 0undefined5 (theo nội dung hiển thị trên ảnh), thay vì giá trị định dạng có ý nghĩa.

**Case:** `HKG_LT_8798` · nguồn sync ADO 02/12/2026

**ADO:** #8798 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8798

**Ghi chú sync:** Created 2026-11-26 bởi Phuong; assigned Minh Nguy. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-166 · [Thư viện tài liệu] Không mở được file PDF trên thư viện tài liệu — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 2

**Tái hiện:** Module: Quản lý phiếu → Thư viện tài liệu Chức năng: Xem trước tài liệu PDF Mô tả lỗi: Khi người dùng nhấn vào một tài liệu có định dạng PDF trong thư viện để xem nội dung, hệ thống mở giao diện xem trước nhưng không hiển thị được nội dung tài liệu, thay vào đó hiển thị thông báo "Không mở được tài liệu này." tái hiện: Truy cập chức năng Quản lý phiếu → Thư viện tài liệu. Mở thư mục có chứa tài liệu PDF. Nhấn chọn một file PDF (ví dụ: 06_NhomRieng_PhuLuc.pdf ). Quan sát giao diện xem trước tài liệu.

**Mong đợi:** Hệ thống tải và hiển thị đầy đủ nội dung file PDF trên giao diện xem trước. Trường hợp không thể xem trước, cần có thông báo lỗi rõ ràng và cung cấp phương án tải tài liệu về để xem.

**Thực tế:** Giao diện xem trước được mở nhưng nội dung PDF không hiển thị, hệ thống thông báo "Không mở được tài liệu này."

**Case:** `HKG_LT_8803` · nguồn sync ADO 02/12/2026

**ADO:** #8803 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8803

**Ghi chú sync:** Created 2026-11-26 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-167 · [Biểu mẫu] Không hiển thị biểu mẫu PDF khi tạo giấy mời từ biểu mẫu — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Ready For Test · Priority 2

**Tái hiện:** 1. Chức năng: Quản lý phiên họp → Giấy mời → Tạo mới từ biểu mẫu. 2. Mô tả lỗi: Tại màn hình tạo giấy mời, khi chọn chức năng Tạo mới từ biểu mẫu , hệ thống hiển thị danh sách các biểu mẫu hiện có. Tuy nhiên, danh sách chỉ hiển thị các biểu mẫu có loại mẫu là Word , không hiển thị các biểu mẫu có loại mẫu là PDF đã được cấu hình trong hệ thống. 3. tái hiện: Truy cập chức năng Quản lý phiên họp. Chọn một phiên họp bất kỳ. Tại mục Giấy mời, chọn Tạo mới từ biểu mẫu. Quan sát danh sách biểu mẫu được hiển thị. 4.

**Mong đợi:** Hệ thống hiển thị đầy đủ các biểu mẫu hợp lệ đã được cấu hình, bao gồm cả loại mẫu Word và PDF. Người dùng có thể lựa chọn biểu mẫu PDF để tạo giấy mời (nếu loại biểu mẫu này được hỗ trợ theo nghiệp vụ).

**Thực tế:** Chỉ hiển thị các biểu mẫu có loại mẫu Word. Không hiển thị các biểu mẫu có loại mẫu PDF, mặc dù các biểu mẫu PDF đã tồn tại trong danh sách quản lý biểu mẫu. 5.

**Case:** `HKG_LT_8821` · nguồn sync ADO 02/12/2026

**ADO:** #8821 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8821

**Ghi chú sync:** Created 2026-11-27 bởi Phuong; assigned Phuong. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-168 · [Biểu mẫu] Không hiển thị nội dung biểu mẫu PDF khi mở chức năng thiết kế — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Ready For Test · Priority 2

**Tái hiện:** 1. Chức năng: Quản lý hệ thống → Biểu mẫu → Thiết kế biểu mẫu PDF. 2. Mô tả lỗi: Biểu mẫu PDF đã được tải lên và hiển thị nội dung bình thường khi mở chức năng xem trước. Tuy nhiên, khi người dùng mở chức năng thiết kế biểu mẫu, hệ thống không hiển thị nội dung PDF trên vùng thiết kế, mặc dù các trường thông tin cấu hình vẫn hiển thị ở thanh công cụ bên trái. 3. tái hiện: Truy cập Quản lý hệ thống → Biểu mẫu. Chọn biểu mẫu có định dạng PDF. Mở xem trước để kiểm tra nội dung biểu mẫu. Đóng xem trước và mở chức năng thiết kế biểu mẫu. Quan sát vùng thiết kế. 4.

**Mong đợi:** Khi mở chức năng thiết kế biểu mẫu PDF, hệ thống cần tải và hiển thị đầy đủ nội dung PDF trên vùng thiết kế, cho phép người dùng thao tác thiết kế, bố trí và liên kết các trường thông tin vào biểu mẫu theo chức năng được hỗ trợ.

**Thực tế:** Khi mở xem trước, file PDF hiển thị đầy đủ nội dung. Khi mở chức năng thiết kế, vùng thiết kế bị trắng, không hiển thị nội dung PDF. Danh sách các trường thông tin có thể thêm vẫn hiển thị ở thanh công cụ bên trái. 5.

**Case:** `HKG_LT_8822` · nguồn sync ADO 02/12/2026

**ADO:** #8822 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8822

**Ghi chú sync:** Created 2026-11-27 bởi Phuong; assigned Phuong. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-169 · [Phiên họp] Chọn phòng gắn 3 thư ký → phiên tự gắn cả 3 (sai) — **Trung bình**

**Luật:** H-04 · ADO #8853 · QA chốt rule 02/12/2026: **Phòng họp** được gắn nhiều thư ký và **không bắt buộc** có thư ký. Khi **tạo phiên** chọn phòng đó: list Thư ký chỉ hiện đúng những người đã gắn trên phòng; chọn **tối đa 1**; được để trống.

**Tái hiện:** 1) Phòng họp gắn 3 thư ký A,B,C. 2) Tạo phiên → chọn phòng đó. 3) Đọc ô Thư ký / mở picker.

**Mong đợi:** Không prefill cả 3. Picker chỉ A,B,C. Chọn tối đa 1. Để trống vẫn Lưu được.

**Thực tế:** Hệ thống hiển thị / gắn sẵn 3 thư ký A,B,C trên phiên (video đính kèm ADO).

**Case:** `HKG_LT_8853`

**ADO:** #8853 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8853

**Ghi chú:** Created 2026-11-30 bởi Trang Ly. Expect case đã siết theo QA 02/12 (list lọc + max 1 + optional).

---

### L-170 · [Giấy mời] Trạng thái nút “Xác nhận chọn file” không đồng nhất khi mở thư mục bằng mũi tên và click trực tiếp vào thư mục — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: To Do · Priority 2

**Tái hiện:** Module: Tạo phiên họp → Giấy mời → Chọn từ thư viện tài liệu Truy cập chức năng Tạo phiên họp. Tại mục Giấy mời, chọn Chọn từ thư viện tài liệu . Click vào mũi tên bên trái thư mục để mở danh sách thư mục con. Quan sát nút Xác nhận chọn file . Click trực tiếp vào tên thư mục để mở thư mục đó. Quan sát lại trạng thái nút.

**Mong đợi:** Trạng thái hiển thị nút Xác nhận chọn file cần nhất quán giữa hai thao tác mở thư mục. Không nên phụ thuộc vào cách người dùng mở thư mục (click mũi tên hay click trực tiếp vào tên thư mục).

**Thực tế:** < như video> Khi mở thư mục con bằng cách click vào mũi tên bên trái, nút Xác nhận chọn file vẫn hiển thị. Khi click trực tiếp vào tên thư mục, nút Xác nhận chọn file biến mất.

**Case:** `HKG_LT_8856` · nguồn sync ADO 02/12/2026

**ADO:** #8856 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8856

**Ghi chú sync:** Created 2026-11-30 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-171 · [Phiên họp] Không thể tạo thư mục mới trong khu vực Cá nhân khi phiên họp đang diễn ra – API trả lỗi 500 — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 2

**Tái hiện:** Module: Phiên họp đang diễn ra → Tài liệu → Cá nhân Truy cập một phiên họp đang diễn ra bằng tài khoản Chủ trì. Tại khu vực Tài liệu, chọn tab Cá nhân . Click Thư mục mới . Nhập tên thư mục (ví dụ: 22 ). Click Tạo . Kiểm tra kết quả trên giao diện và Network.

**Mong đợi:** Hệ thống tạo thư mục mới thành công trong khu vực Cá nhân và hiển thị thư mục vừa tạo trong danh sách tài liệu. Thông tin kỹ thuật: Request Method: POST Status Code: 500 Internal Server Error API: .../api/meetings/.../personal-documents/folders Thời điểm ghi nhận: 01/12/2026.

**Thực tế:** Không tạo được thư mục mới. API tạo thư mục trả về 500 Internal Server Error (Method: POST). Thư mục không được tạo thành công.

**Case:** `HKG_LT_8865` · nguồn sync ADO 02/12/2026

**ADO:** #8865 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8865

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-172 · [Phiên họp] Hiển thị sai tên và ảnh đại diện người phát biểu – hiển thị thông tin của Chủ trì thay vì Thư ký — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 2

**Tái hiện:** Module: Phiên họp đang diễn ra → Diễn biến Đăng nhập tài khoản A có vai trò Thư ký trong phiên họp và được phân quyền duyệt tài liệu. Đăng nhập tài khoản B (admin – Chủ trì) trên một trình duyệt khác. Tham gia cùng một phiên họp bằng cả hai tài khoản. Sử dụng tài khoản A để gửi nội dung phát biểu trong mục Diễn biến. Quan sát tên và ảnh đại diện hiển thị tại nội dung vừa gửi.

**Mong đợi:** Hệ thống phải hiển thị đúng tên và ảnh đại diện của tài khoản thực tế gửi nội dung phát biểu (tài khoản A – Thư ký).

**Thực tế:** <như video> Khi tài khoản A (Thư ký) phát biểu, hệ thống lại hiển thị tên và ảnh đại diện của tài khoản B (admin – Chủ trì), không đúng với tài khoản thực hiện thao tác.

**Case:** `HKG_LT_8867` · nguồn sync ADO 02/12/2026

**ADO:** #8867 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8867

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-173 · [Phiên họp] Danh sách ghi chú chưa hiển thị thông tin người tạo, thời gian tạo và sắp xếp sai thứ tự — **Trung bình**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 3

**Tái hiện:** Module: Phiên họp đang diễn ra → Ghi chú Truy cập một phiên họp đang diễn ra. Mở chức năng Ghi chú . Tạo nhiều ghi chú với nội dung khác nhau. Quan sát danh sách ghi chú sau khi tạo.

**Mong đợi:** Mỗi ghi chú cần hiển thị đầy đủ: Người tạo ghi chú. Thời gian tạo ghi chú. Nội dung ghi chú. Sắp xếp ghi chú theo thời gian tạo tăng dần: ghi chú cũ ở trên, ghi chú mới nhất ở dưới cùng .

**Thực tế:** Danh sách ghi chú không hiển thị thông tin người tạo ghi chú. Không hiển thị thời gian tạo ghi chú. Ghi chú mới nhất đang hiển thị ở trên cùng.

**Case:** `HKG_LT_8869` · nguồn sync ADO 02/12/2026

**ADO:** #8869 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8869

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-174 · [Phiên họp] Vẫn cho phép thêm/sửa nội dung phát biểu sau khi đã kết thúc phát biểu — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 2

**Tái hiện:** Module: Phiên họp đang diễn ra → Diễn biến → Đăng ký phát biểu Đăng nhập bằng tài khoản người tham gia (ví dụ: Trang), không phải Chủ trì. Truy cập phiên họp đang diễn ra. Thực hiện đăng ký phát biểu và chờ Chủ trì duyệt. Trong khi phát biểu đang được duyệt, thực hiện thêm hoặc chỉnh sửa nội dung phát biểu. Sau khi Chủ trì cho phép phát biểu, thực hiện kết thúc phát biểu. Quan sát các nút thao tác trên nội dung phát biểu sau khi kết thúc.

**Mong đợi:** Khi phát biểu đang chờ duyệt: Không cho phép chỉnh sửa nội dung nếu chưa được duyệt (theo trạng thái hiện tại). Khi phát biểu đã được duyệt và đang diễn ra: Cho phép người tham gia thêm/sửa nội dung phát biểu. Khi phát biểu đã kết thúc: Ẩn các nút Thêm (+) và Sửa (✎) , không cho phép thêm hoặc chỉnh sửa nội dung phát biểu đã kết thúc.

**Thực tế:** <như video> Sau khi người tham gia kết thúc phát biểu, hệ thống vẫn hiển thị các nút Thêm (+) và Sửa (✎) trên nội dung phát biểu, cho phép người dùng tiếp tục thay đổi nội dung.

**Case:** `HKG_LT_8870` · nguồn sync ADO 02/12/2026

**ADO:** #8870 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8870

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-175 · [Biểu quyết] Lỗi 403 Forbidden khi Chủ trì phiên họp (khác người tạo phiếu) thực hiện thao tác bắt đầu chạy phiếu biểu quyết — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 2

**Tái hiện:** Module: Biểu quyết / Phiên họp 1. Mô tả lỗi Khi một phiếu biểu quyết được tạo bởi người điều hành A, sau đó được thêm vào phiên họp do người khác (B) chủ trì. Khi B thực hiện thao tác "Bắt đầu chạy phiếu", hệ thống hiển thị toast thông báo "Rejected" và request lên server bị trả về lỗi 403 Forbidden. 2. tái hiện Đăng nhập bằng tài khoản A (Người điều hành). Tạo mới một phiếu biểu quyết (ví dụ: nội dung "a"), trạng thái Hoạt động. Thêm phiếu biểu quyết này vào một phiên họp đang diễn ra. Đăng nhập bằng tài khoản B (Chủ trì phiên họp) và tham gia vào phiên họp chứa phiếu trên. Tại tab Biểu quyết, nhấn nút để Bắt đầu chạy phiếu (Start Voting). Quan sát kết quả trên giao diện và Network Tab. 3. Kết quả

**Mong đợi:** Người chủ trì phiên họp (B) và thư kí có quyền bắt đầu chạy bất kỳ phiếu biểu quyết nào thuộc phiên họp đó, bất kể ai là người tạo phiếu. Phiếu biểu quyết chuyển sang trạng thái đang bỏ phiếu và các thành viên có thể thực hiện bầu chọn. 4. Kết quả t

**Thực tế:** Giao diện hiển thị toast message: ❌ "Rejected". Request API bị lỗi 403 Forbidden. Phiếu biểu quyết không thể được kích hoạt.

**Case:** `HKG_LT_8872` · nguồn sync ADO 02/12/2026

**ADO:** #8872 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8872

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-176 · [ADO #8874] Ticket thiếu tiêu đề/mô tả (cần QA bổ sung trên ADO) — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: To Do · Priority 2

**Tái hiện:** — (xem ADO)

**Mong đợi:** — (xem ADO)

**Thực tế:** — (xem ADO)

**Case:** `HKG_LT_8874` · nguồn sync ADO 02/12/2026

**ADO:** #8874 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8874

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned —. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

**Cảnh báo:** Work item ADO chỉ có tiêu đề `[` và không có mô tả — có thể là ticket nháp/hỏng lúc log. Giữ trong sổ để không mất dấu; QA cần sửa tiêu đề + mô tả trên ADO hoặc đóng nếu trùng ticket khác.

---

### L-177 · [Ủy quyền][Phiếu biểu quyết] B nhận ủy quyền từ A nhưng k được thao tác chạy phiếu biểu quyết — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 2

**Tái hiện:** Step: A tạo 1 phiếu biểu quyết do A là người điều hành, A tạo 1 phiên họp do A là chủ trì A k tham gia được nên ủy quyền cho B => B đồng ý tham gia thay A B cho chạy phiếu biểu quyết Actual: Báo lỗi 403, toast " Reject" Expect: Khi B đã nhận ủy quyền tham gia thay A thì được nhận toàn bộ quyền thao tác của A trong phiên. Vì nếu A k tham gia được, B k có quyền thao tác thì sẽ k được chạy phiếu biểu quyết, làm tê liệt luồng phiếu biểu quyết ( tương tự với các chức năng khác)

**Mong đợi:** — (xem ADO)

**Thực tế:** — (xem ADO)

**Case:** `HKG_LT_8875` · nguồn sync ADO 02/12/2026

**ADO:** #8875 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8875

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-178 · [Phiếu biểu quyết] [Phiên họp] Không đổi trạng thái phiếu biểu quyết khi công bố phiên họp — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 2

**Tái hiện:** step: Trong lúc tạo phiên họp, thực hiện tạo mới phiểu biểu quyết ( khi đó phiếu chỉ được lưu nháp vì phiên chưa công bố) Thực hiện công bố phiên họp > bắt đầu chạy phiên họp. Actual: Mở phiếu biểu quyết thì phiếu vẫn đang là bản nháp , phải ra màn phiếu biểu quyết thực hiện đổi trạng thái expect: khi phiên họp đã Công bố thì phiếu phải đổi sang Hoạt động

**Mong đợi:** — (xem ADO)

**Thực tế:** — (xem ADO)

**Case:** `HKG_LT_8876` · nguồn sync ADO 02/12/2026

**ADO:** #8876 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8876

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-179 · [Phiên họp] Thực hiện cấu hình đối tượng được truy cập vào tài liệu Lỗi: hiển thị người không được thêm vào phiên họp — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 2

**Tái hiện:** thực hiện: Thực hiện tạo phiên họp Tại tab Tài liệu Thực hiện tạo tài liệu Thực hiện cấu hình đối tượng được truy cập vào tài liệu

**Mong đợi:** chỉ hiện thị thành phần được tham dự vào phiên họp

**Thực tế:** Hiển thị đối tượng là toàn bộ user trên hệ thống

**Case:** `HKG_LT_8879` · nguồn sync ADO 02/12/2026

**ADO:** #8879 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8879

**Ghi chú sync:** Created 2026-12-01 bởi Trang Ly; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-180 · [Ủy quyền] A ủy quyền cho B, B chưa đồng ý nhưng hiển thị những người tham gia là 2 A — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 2

**Tái hiện:** Step: A uỷ quyền cho B, B chưa đồng ý Mở phiên lên xem có ai tham gia phiên Actual: hiển thị 2 tên A expect: chỉ hiển thị 1 tên A, khi B đã đồng ý thay A thì hiển thị B> A ( B là ng ủy quyền của A)

**Mong đợi:** — (xem ADO)

**Thực tế:** — (xem ADO)

**Case:** `HKG_LT_8880` · nguồn sync ADO 02/12/2026

**ADO:** #8880 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8880

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-181 · [Phiên họp] Các phiên đã công bố k được xóa nhưng vẫn hiện nút xóa — **Trung bình**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 3

**Tái hiện:** Step: 1, Mở Danh sách phiên họp > tìm phiên đã công bố 2, Click xóa phiên đó expect: ẩn nút xóa đi

**Mong đợi:** — (xem ADO)

**Thực tế:** — (xem ADO)

**Case:** `HKG_LT_8881` · nguồn sync ADO 02/12/2026

**ADO:** #8881 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8881

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-182 · [Ủy quyền] Khi từ chối nhận ủy quyền tham gia phiên họp, popup có Label tiêu đề Modal "Lí do từ chối ủy quyền" bị lặp từ — **Thấp**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 4

**Tái hiện:** Mô tả: Khi thực hiện thao tác "Từ chối ủy quyền", popup modal hiển thị bị lỗi UI: Tiêu đề của modal và Label của ô nhập liệu đang giống hệt nhau ("Lý do từ chối ủy quyền"). Vị trí lỗi: Tiêu đề Modal (Header): Lý do từ chối ủy quyền Label input field: Lý do từ chối ủy quyền * Kết quả mong đợi Tiêu đề Modal nên là hành động hoặc trạng thái, ví dụ: "Từ chối ủy quyền" hoặc "Xác nhận từ chối". Label input mới là nội dung chi tiết: *"Lý do từ chối ủy quyền ".

**Mong đợi:** — (xem ADO)

**Thực tế:** — (xem ADO)

**Case:** `HKG_LT_8889` · nguồn sync ADO 02/12/2026

**ADO:** #8889 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8889

**Ghi chú sync:** Created 2026-12-02 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---
