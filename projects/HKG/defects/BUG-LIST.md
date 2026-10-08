# Lỗi còn tồn tại — HKG (Họp không giấy)

Môi trường: `https://hopkhonggiay.ddns.net` (stag)
Kiểm lần cuối: **2026-09-03** · ADO: eCabinet (`bpn25106/eCabinet`, team `eCabinet Team`)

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
