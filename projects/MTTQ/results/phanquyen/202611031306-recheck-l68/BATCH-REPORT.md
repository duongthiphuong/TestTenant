# Recheck L-68 / ADO #8275 — 2026-11-03

## Dấu vân tay môi trường

| Mục | Giá trị |
|---|---|
| URL đã bắn vào | `https://ubmattran-caobang.ddns.net` (UAT) — cùng hệ lượt gốc `202610071258-d23` và recheck `202611021116-recheck-l68` |
| Commit kho test | `0275943` |
| Thời điểm | 2026-11-03 06:06:50Z → 06:07:19Z |
| Tài khoản (alias) | `QA-AT-admin-hdnd`, `QA-AT-admin-ubnd`, `QA-AT-viewer-tinh`, `QA-AT-mttq-tinh`, `QA-AT-hdnd-tinh`, `QA-AUTOTEST-ban-tinh`; admin đọc lại và xóa mềm |
| Script | `testcases/int-02/recheck-l68.mjs` |
| Bug | L-68 · ADO [#8275](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8275) · case `INT02_100`, `INT02_102` · lượt gốc `results/phanquyen/202610071258-d23/` · VERIFIED trước `202611021116-recheck-l68` |

## Self-test

Đạt 4/4: phiên đúng tài khoản · admin đọc được đơn vị giữ và bước, hồ sơ chưa qua HĐND/UBND · Viewer mở `/admin/WorkflowConfig` bị AccessDenied · request chưa đăng nhập không nhận được id hồ sơ.

Chứng nhân `INT02_118` (Viewer tỉnh) Passed.

## Kết quả

**VERIFIED.** Admin khối **không** đọc được hồ sơ chưa qua khối (API/chi tiết HTTP **404**). Đối chứng hồ sơ đã qua khối vẫn xem được.

| Lần | Chứng nhân INT02_118 | INT02_100 ADMIN_HDND | INT02_102 ADMIN_UBND | Đối chứng đã qua khối |
|---|---|---|---|---|
| 1 | Passed | Passed (HTTP 404, không lộ nội dung) | Passed (HTTP 404) | HĐND/UBND xem được khi HS ở khối mình |
| 2 | (cùng hồ sơ) | Passed | Passed | vẫn xem được |
| 3 | (cùng hồ sơ) | Passed | Passed | vẫn xem được |

Hồ sơ ngoài phạm vi `KN-20261103-C9F78425` (MTTQ tỉnh / B1): cả hai admin khối — `GET /api/app/petition/{id}` HTTP 404 «Không có thực thể nào Petition…»; danh sách lọc theo mã không có; trang chi tiết 404.

Hồ sơ đối chứng `KN-20261103-A0B3ECD1`: lúc ở HĐND / B3 và UBND / B4, admin khối tương ứng xem được (HTTP 200, có mã).

## Dọn dữ liệu

Xóa mềm 3/3 hồ sơ (script báo `dọn 3/3`).

## ADO / sổ lỗi

- `BUG-LIST.md`: L-68 đã gỡ sau recheck + regression 02/11.
- ADO #8275 → **Done** (03/11). Comment VERIFIED + link `202611031306-recheck-l68/` đã ghi lên ticket.
