# Recheck L-68 — 2026-10-22

## Dấu vân tay môi trường

| Mục | Giá trị |
|---|---|
| URL đã bắn vào | `https://ubmattran-caobang.ddns.net` (UAT) — cùng hệ lượt `202610071258-d23` |
| Commit kho test | `f5b803b` |
| Thời điểm | 2026-10-22 11:22:20Z → 11:22:43Z |
| Tài khoản (alias) | `QA-AT-admin-hdnd` (vai ADMIN_HDND, đơn vị HĐND tỉnh Cao Bằng), `QA-AT-admin-ubnd` (vai ADMIN_UBND, đơn vị UBND tỉnh Cao Bằng), `QA-AT-viewer-tinh`, `QA-AT-mttq-tinh`, `QA-AT-hdnd-tinh`, `QA-AUTOTEST-ban-tinh`; admin đọc lại và xóa mềm |
| Script | `testcases/int-02/recheck-l68.mjs` |
| Bug | L-68 · case `INT02_100`, `INT02_102` · lượt gốc `results/phanquyen/202610071258-d23/` |

## Self-test

Đạt 4/4: phiên đúng tài khoản (6/6) · admin đọc được đơn vị giữ và bước, hồ sơ chưa qua HĐND/UBND · Viewer mở `/admin/WorkflowConfig` bị chuyển sang AccessDenied · request chưa đăng nhập không nhận được id hồ sơ.

Lệch so với lượt 07/10: hồ sơ tạo mới đứng ở «Ủy ban MTTQ Việt Nam tỉnh Cao Bằng» / B1, không còn đứng ở đơn vị «Ban dân chủ MTTQ tỉnh Cao Bằng». Bước vẫn B1, chưa qua HĐND và UBND. Chứng nhân dùng `INT02_118` (Viewer tỉnh xem hồ sơ đang ở MTTQ — lần trước Passed), không dùng `INT02_131` vì hồ sơ không còn ở Ban.

## Kết quả

**REOPEN.** Triệu chứng giống lượt 07/10: API chi tiết HTTP 200 và có dữ liệu hồ sơ.

| Lần | Chứng nhân INT02_118 | INT02_100 ADMIN_HDND | INT02_102 ADMIN_UBND | Đối chứng đã qua khối |
|---|---|---|---|---|
| 1 | Passed | Failed | Failed | HĐND xem được, có nút B3 · UBND xem được, có nút B4 |
| 2 | (cùng hồ sơ) | Failed | Failed | vẫn xem được |
| 3 | (cùng hồ sơ) | Failed | Failed | vẫn xem được |

Hồ sơ ngoài phạm vi `KN-20261022-5BCDDE23`: cả hai admin khối — `GET /api/app/petition/{id}` HTTP 200, id và mã khớp; lọc danh sách theo mã có hồ sơ; `/admin/Petitions/Detail/{id}` HTTP 200, trang hiện mã, không có nút thao tác (`actions=[]`).

Hồ sơ đối chứng `KN-20261022-9D31E814`: lúc ở HĐND tỉnh Cao Bằng / B3, admin HĐND thấy nút `B3_B2_BACK`, `B3_B4`, `B3_B6`, `B3_B7H`. Lúc ở UBND tỉnh Cao Bằng / B4, admin UBND thấy nút `B4_B3_BACK`, `B4_B5`, `B4_B7U`.

Không chạy regression. Case gốc chưa Passed, chưa tới cổng duyệt scope.

## Dọn dữ liệu

Xóa mềm cả hai hồ sơ, đọc lại `isDeleted=true` (HTTP 204). `KN-20261022-5BCDDE23`, `KN-20261022-9D31E814`.
