# Recheck L-68 — 2026-11-02

## Dấu vân tay môi trường

| Mục | Giá trị |
|---|---|
| URL đã bắn vào | `https://ubmattran-caobang.ddns.net` (UAT) — cùng hệ lượt `202610071258-d23` |
| Commit kho test | `0275943` |
| Thời điểm | 2026-11-02 04:16:21Z → 04:16:51Z |
| Tài khoản (alias) | `QA-AT-admin-hdnd`, `QA-AT-admin-ubnd`, `QA-AT-viewer-tinh`, `QA-AT-mttq-tinh`, `QA-AT-hdnd-tinh`, `QA-AUTOTEST-ban-tinh`; admin đọc lại và xóa mềm |
| Script | `testcases/int-02/recheck-l68.mjs` |
| Bug | L-68 · case `INT02_100`, `INT02_102` · lượt gốc `results/phanquyen/202610071258-d23/` · recheck trước `202610221822-recheck-l68` (REOPEN) |

## Self-test

Đạt 4/4: phiên đúng tài khoản · admin đọc được đơn vị giữ và bước, hồ sơ chưa qua HĐND/UBND · Viewer mở `/admin/WorkflowConfig` bị AccessDenied · request chưa đăng nhập không nhận được id hồ sơ.

Lệch so với lượt 07/10: hồ sơ tạo mới đứng ở «Ủy ban MTTQ Việt Nam tỉnh Cao Bằng» / B1 (giống recheck 22/10), không còn đứng ở Ban dân chủ. Chứng nhân `INT02_118` (Viewer tỉnh) Passed.

Trước khi chạy: đặt lại mật khẩu `QA-AT-mttq-tinh` / `QA-AUTOTEST-ban-tinh` về `MTTQ_QA_PASS` trong `.env` (lệch với `account.md`).

## Kết quả

**VERIFIED.** Triệu chứng đổi so với 07/10 và 22/10: admin khối **không còn** đọc được hồ sơ chưa qua khối (API/chi tiết HTTP **404**). Đối chứng hồ sơ đã qua khối vẫn xem được.

| Lần | Chứng nhân INT02_118 | INT02_100 ADMIN_HDND | INT02_102 ADMIN_UBND | Đối chứng đã qua khối |
|---|---|---|---|---|
| 1 | Passed | Passed (HTTP 404, không lộ nội dung) | Passed (HTTP 404) | HĐND/UBND xem được khi HS ở khối mình |
| 2 | (cùng hồ sơ) | Passed | Passed | vẫn xem được |
| 3 | (cùng hồ sơ) | Passed | Passed | vẫn xem được |

Hồ sơ ngoài phạm vi `KN-20261102-7199672F`: cả hai admin khối — `GET /api/app/petition/{id}` HTTP 404 «Không có thực thể nào Petition…»; danh sách lọc theo mã không có; trang chi tiết 404.

Hồ sơ đối chứng `KN-20261102-353CAAA0`: lúc ở HĐND / B3 và UBND / B4, admin khối tương ứng xem được (HTTP 200, có mã).

Khác lượt 22/10: trước đó API trả 200 + lộ nội dung (chỉ thiếu nút thao tác). Nay chặn ở tầng đọc.

## Dọn dữ liệu

Xóa mềm 3/3 hồ sơ, đọc lại `isDeleted=true` (HTTP 204).

## Regression

Chưa chạy. Đề xuất scope chờ QA duyệt (xem báo cáo tổng).
