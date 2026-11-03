# Sweep theo bug #8568 — lọc theo Trạng thái

**ADO:** [#8568](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Portal/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8568)  
**Title ADO:** `[Lắng nghe dân nói] [ Báo cáo] Lọc theo Trạng thái đang k hoạt động đúng`  
**Mô tả ADO:** vào Báo cáo → lọc «Đã hoàn thành» / «đã đọc» → Actual lẫn kết quả khác; Expect đúng theo bộ lọc.  
**Môi trường:** `https://ubmattran-caobang.ddns.net` · `admin_A` · **2026-11-02**  
**Evidence:** thư mục này (`shots/`, `sweep-results.json`, `status-deep.json`, `reports-tabs.json`)

---

## 1) Recheck màn gốc — Báo cáo (#8568)

### Droplist «Trạng thái» thực tế (Báo cáo đến)

Chỉ có: **Tất cả · Chưa đọc · Đã đọc** (`AssignmentStatus` = `UNREAD` / `READ`).

**Không có** giá trị / nhãn **«Đã hoàn thành»** trên UI (đã quét tab Báo cáo đến / đi / Tra cứu / Tự lập).

### Lọc Đã đọc / Chưa đọc (đo được)

| Cách | Filter | Kết quả | Verdict |
|---|---|---|---|
| URL | `AssignmentStatus=UNREAD` | 5/5 Chưa đọc, 0 Đã đọc | **PASS** |
| URL | `AssignmentStatus=READ` | 5/5 Đã đọc, 0 Chưa đọc | **PASS** |
| UI Syncfusion + Lọc | Chưa đọc / Đã đọc | tương tự, không lẫn | **PASS** |

Baseline không lọc: 8 dòng (3 Đã đọc + 5 Chưa đọc) — chứng tỏ dữ liệu lẫn trạng thái; sau lọc thì tách đúng.

### Tab khác

| Tab | Trạng thái trên lưới | Droplist Trạng thái |
|---|---|---|
| Báo cáo đến | Đã đọc / Chưa đọc | Có (READ/UNREAD) — lọc **PASS** |
| Báo cáo đi | chỉ «Đã gửi» | **Không có** droplist AssignmentStatus |
| Tra cứu báo cáo | «Đã gửi» | Không thấy droplist tương tự |
| Tự lập | form tạo | Không áp dụng list filter |

### Kết luận recheck #8568

- Triệu chứng **«lọc đã đọc lẫn kết quả khác»** — **không tái hiện** trên UAT lúc đo (PASS).  
- Phần **«Đã hoàn thành»** — **BLOCKED / Requirement Unclear**: UI không có option này; không đo được đúng step ADO ghi.  
→ Cần QA xác nhận: đóng một phần #8568 (đã đọc), hay đổi mô tả / chỉ đúng tab / môi trường khác.

---

## 2) Sweep «lọc Trạng thái» các màn khác

| Màn | Control | Kết quả đo | Verdict |
|---|---|---|---|
| Hồ sơ kiến nghị | `Status=NEW` | 5/5 «Mới tiếp nhận» | **PASS** |
| Hồ sơ kiến nghị | `Status=PUBLISHED` | 4/4 «Đã công khai…» | **PASS** |
| Hồ sơ kiến nghị | `Status=CLASSIFIED_MTTQ` | 9/9 khớp | **PASS** |
| Hồ sơ kiến nghị | `IN_PROGRESS` / `PUBLIC_DONE` / `CANCELLED` | 0 dòng | **BLOCKED** (thiếu data) |
| Tổng quan | `Status=` cùng mã | NEW/PUBLISHED/CLASSIFIED_MTTQ khớp | **PASS** |
| Tổng quan | các status 0 dòng | — | **BLOCKED** |
| Danh mục Lĩnh vực | `Status=Active/Inactive` | không lẫn nhãn | **PASS** |
| Danh mục Đối tượng | tương tự | **PASS** |
| Tỉnh/TP | `IsActive=true/false` | **PASS** |
| Xã/Phường | `IsActive=true/false` | **PASS** |
| Thông báo (inbox) | `IsRead=true/false` | luôn 0 thông báo | **BLOCKED** (không có data / khác Quản lý thông báo) |
| Quản lý thông báo | — | không có select Status rõ | **BLOCKED** (chưa đo filter trạng thái) |

---

## 3) Tóm tắt cho QA

| Hạng mục | Kết luận |
|---|---|
| #8568 «đã đọc» lẫn sai | **Không tái hiện** (PASS) |
| #8568 «Đã hoàn thành» | **Không có trên UI** → cần làm rõ requirement |
| Lọc trạng thái catalog / HS / Tổng quan (có data) | **PASS** — không thấy lỗi lẫn giống #8568 |
| Chưa đủ data / control | Notifications inbox, vài Status HS, Báo cáo đi (không có filter đọc) |

**Chưa sửa ADO / BUG-LIST** — chờ QA chọn: comment recheck lên #8568 · đóng · hay giữ mở vì «Đã hoàn thành».

---

## 4) Retest sau seed (2026-11-02, cùng lượt)

Đã seed `QA-AUTOTEST` rồi đo lại các Status trước đó BLOCKED; soft-delete cleanup sau đo (`seed-retest2.json`).

| Màn | Status | Sau seed | Verdict |
|---|---|---|---|
| Hồ sơ kiến nghị | `IN_PROGRESS` | 1/1 «Đang xử lý» (KN-…C73D39EE) | **PASS** |
| Hồ sơ kiến nghị | `PUBLIC_DONE` | 1/1 «Đã xử lý, chờ công khai» (KN-…F6FEC7C1) | **PASS** |
| Hồ sơ kiến nghị | `CANCELLED` | 1/1 «Đã hủy tiếp nhận» (KN-…B2493139) | **PASS** |
| Tổng quan | `IN_PROGRESS` / `PUBLIC_DONE` / `CANCELLED` | 1/1 khớp nhãn, không lẫn | **PASS** |
| Thông báo inbox `IsRead` | — | vẫn 0/0 (admin không có inbox) | **BLOCKED** còn lại |
| «Đã hoàn thành» trên Báo cáo | — | UI không có option | **BLOCKED** (requirement) |

**Kết luận sau seed:** mọi BLOCKED do thiếu HS → **PASS**, không phát sinh FAIL. Còn BLOCKED thật sự: inbox Thông báo trống với `admin_A` + option «Đã hoàn thành» không tồn tại trên Báo cáo.
