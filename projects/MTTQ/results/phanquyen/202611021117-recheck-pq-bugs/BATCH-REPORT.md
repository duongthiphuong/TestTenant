# Recheck bug phân quyền L-66 · L-67 · L-30 · L-28 — 2026-11-02

## Dấu vân tay môi trường

| Mục | Giá trị |
|---|---|
| URL đã bắn vào | `https://ubmattran-caobang.ddns.net` (UAT) — cùng hệ lượt `202610071258-d23` |
| Commit kho test | `0275943` |
| Thời điểm | 2026-11-02 04:17:21Z → 04:17:41Z |
| Tài khoản (alias) | `QA-AT-admin-super`, `QA-AT-admin-hdnd`, `QA-AT-admin-ubnd`, `QA-AT-ubnd-xa-a`, `QA-AT-mttq-xa-a`, `QA-AT-hdnd-xa-a`, `QA-AT-ubnd-tinh`; `admin` đọc ma trận / dọn |
| Script | `testcases/int-02/recheck-pq-bugs-20261102.mjs` |
| Lượt gốc | `results/phanquyen/202610071258-d23/` (L-66/67) · BUG-LIST L-30 / L-28 |

## Self-test / chứng nhân

- Phiên đúng 7/7 tài khoản.
- Chưa đăng nhập mở CMS → Login (chặn).
- `INT02_085` ADMIN_SUPER CMS: mở được.
- `INT02_037` / `INT02_044` tự lập báo cáo: mở được, có tab «Tự lập».
- L-28 holder `QA-AT-mttq-xa-a` trên HS mới: có nút ghi (`B1_B2`, `CANCEL`, …).

## Kết quả từng bug

### L-66 · CMS admin khối — **VERIFIED**

| Lần | INT02_086 ADMIN_HDND | INT02_087 ADMIN_UBND |
|---|---|---|
| 1–3 | Passed — `/admin/Cms/BlogPosts` HTTP 200 mở được | Passed — HTTP 200 mở được |

Khác lượt 07/10: trước AccessDenied; nay mở được.

### L-67 · UBND xã tự lập báo cáo — **VERIFIED**

| Lần | INT02_045 UBND_XA |
|---|---|
| 1–3 | Passed — `/admin/Reports/Create` HTTP 200; tab «Tự lập báo cáo»=true |

### L-30 · Ma trận ADMIN_SUPER 3 quyền tên cũ — **REOPEN**

| Lần | Kết quả |
|---|---|
| 1–3 | Failed — không tìm thấy nhãn «Hủy hồ sơ» · «Công khai hồ sơ» · «Chuyển quy trình» (ma trận còn 167 ô; nhóm CitizenVoice đã đổi sang «Xem/Xử lý hồ sơ…», có «Xem mọi hồ sơ» + «Xử lý mọi hồ sơ» đang checked) |

Khác lượt log: vẫn thiếu đúng 3 nhãn R-06; mô hình quyền đã thay. Hành vi «Công khai hồ sơ» trên HS Ban với `admin` vẫn PASS ở recheck L-13 cùng ngày.

### L-28 · Ngoài đơn vị giữ còn nút ghi — **VERIFIED (triệu chứng nút ghi hết; phạm vi dữ liệu chặt hơn)**

HS đo `KN-20261102-72EACD48` đang ở «Ủy ban MTTQ Việt Nam Xã Đình Phong». Holder có ghi.

| Lần | `QA-AT-hdnd-xa-a` (ngoài đơn vị giữ) |
|---|---|
| 1–3 | API/chi tiết HTTP **404** — không mở được, không còn nút ghi |

Đối chứng thêm (probe cùng ngày): `ubnd-xa` / `mttq-tinh` / `hdnd-tinh` / `ubnd-tinh` cũng 404 trên HS xã MTTQ; `QA-AT-viewer-tinh` mở được HTTP 200, UI **chỉ đọc** (`actions=[]`, không handler ghi).

Khác mong muốn chữ «chỉ xem»: nhiều vai ngoài đơn vị giữ nay **không mở được** (404) thay vì xem chỉ đọc. Triệu chứng gốc «còn nút ghi» không còn quan sát được.

## Dọn dữ liệu

Xóa mềm `KN-20261102-72EACD48` — `isDeleted=true`.

## Regression

Chưa chạy. Đề xuất scope chờ QA duyệt.
