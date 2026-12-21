# Discover — ELearning host Sở · 2026-12-21

Chế độ `--discover`: dò UI, **không chấm PASS/FAIL** bộ TC (dự án chưa có `testproject.yml` / bộ case).
Không mutate. Không lane security active.

## Dấu vân tay môi trường (`E-02`)

- URL đã bắn vào: `https://elearning-so-gddt.ddns.net/`
- Commit / phiên bản: HTML Last-Modified `Sun, 20 Dec 2026 11:29:22 GMT` · bundle `/assets/index-BvYcaT2s.js` · UI ghi «Phiên bản 1.0 · MVP» trên `/me`
- Thời điểm: 2026-12-21 ~10:09 → 10:20 (UTC+7)
- Tài khoản: alias `so_admin_A`
- API: `https://elearning-server.ddns.net` · Auth: `https://authserver-qctech.ddns.net` · tenant app `langson_so_gddt`
- Đối chiếu D-07: `sogddt.langson.edu.vn` **không phân giải DNS** từ máy chạy (`Could not resolve host`)

## Cổng dụng cụ đo (`E-01a`)

`node shared/measurement-integrity/selftest.js` → **29 đạt, 0 hỏng**.

## Cổng môi trường

| Bước | Kết quả đo | Ghi chú |
|---|---|---|
| 0 Đúng hệ | ĐẠT trên host user cấp | Title «Trung tâm học tập số»; tenant `langson_so_gddt`. Host D-07 không vào được |
| 1 HTTP | ĐẠT | DDNS `/` trả 200 |
| 2 Login | ĐẠT | alias `so_admin_A` vào `/admin` sau ~3s |
| 3 API sau login | ĐẠT một phần | `my-contexts` 200 body `[]`; `application-configuration` authenticated, role `admin`, 82 policy |
| 4 Canary nghiệp vụ Sở | **KHÔNG ĐẠT** | Không mở được tổng quan tỉnh / lớp / quản trị đơn vị. Batch TC nghiệp vụ **không chạy** |

## Quan sát công khai (chưa login)

| Đường dẫn | Quan sát |
|---|---|
| `/` | Landing 3 cổng: `/gioi-thieu` · `/admin` · `/organization` |
| `/gioi-thieu` `/khoa-hoc` `/tai-lieu` `/hoc-tap` `/nguoi-dan` | «Không xác định được Trung tâm. Hãy kiểm tra lại tên miền…» — host Sở không gắn Trung tâm |
| `/can-bo` | «Không tìm thấy trang» — path D-07 không tồn tại trên host này |
| `/admin` chưa login | **3/3 lần** màn «Không khởi động được ứng dụng» · `Unexpected token '<', "<!doctype "... is not valid JSON`. Request: `GET https://elearning-so-gddt.ddns.net/api/organization/province-login` trả **HTML 200** (SPA fallback). Cùng path trên API host trả JSON |
| `/organization` chưa login | Redirect Auth Server |

Ứng viên lỗi để QA xem (chưa log bug, `H-02`): mở thẳng `/admin` khi chưa login không chuyển sang đăng nhập mà vỡ boot vì gọi API trên host web.

## Quan sát sau login alias `so_admin_A`

- `/admin`: «Chưa có phân công nghiệp vụ tại đơn vị này» · «Phân công hiệu lực: Chưa gán đơn vị» · menu chỉ Tổng quan + Hồ sơ thẩm định · nút phạm vi đơn vị disabled
- `/admin/province` và `/admin/province/overview` và `/admin/province/report`: vào được URL, nội dung «Mục này dành cho Cán bộ Sở. Phạm vi đơn vị đang chọn không phải phân công Cán bộ Sở cấp tỉnh.»
- `/admin/elearning/classes`: «Chưa chọn Trung tâm»
- `/admin/commune`: «Bạn chưa được cấp quyền xem kết quả chỉ số»
- `/admin/village`: «Chưa chọn thôn»
- `/admin/appraisal/mine`: «Bạn chưa có quyền tra cứu còn hiệu lực.»
- `/organization*`: bị đẩy về `/admin`
- `/me`: menu **đủ nhóm** Trung tâm / Cán bộ Sở / UBND xã / Thôn (khác `/admin`). Banner «Tài khoản chưa liên kết SSO» dù vừa đăng nhập qua Auth Server. Không bấm Lưu / Xác minh
- `/me/security-logs`: có dòng `LegacyStaffPasswordRemoved` ngày 20/12/2026
- `/me/sessions`: nhiều phiên OAuth từ các lượt probe

API đã login (Bearer lấy từ phiên trình duyệt, không ghi token ra file):

| API | HTTP | Body rút |
|---|---|---|
| `GET /api/organization/my-contexts` | 200 | `[]` |
| `GET /api/organization/my-contexts/capabilities` | 200 | `units: []`, `features: {}` |
| `GET /api/organization/account-scope` | 200 | `kind: 0`, `scopeName: null` |
| `GET /api/organization/communes` | 403 | AccessDenied |
| `GET /api/organization/accounts` | 403 | AccessDenied |
| `GET /api/identity/users` | 200 | `totalCount: 1` |
| `GET /api/identity/roles` | 200 | chỉ role `admin` |
| `GET /api/elearning/appraisal/mine` | 200 | `[]` |
| `GET /api/elearning/indicators/cs3/my-report` | 403 | `Organization:OutOfScope` |

`grantedPolicies` vẫn liệt kê nhiều `Organization.*` trong lúc API nghiệp vụ trả 403 / UI chặn — khớp Q-EL-15, chưa kết luận bug.

## Bản đồ route lấy từ bundle JS (có trong mã, chưa đi hết)

Nhóm `/admin/elearning/*` (lớp, điểm danh, học viên, khóa số liệu, chỉ số…) · `/admin/province/*` · `/admin/commune/*` · `/admin/village/*` · `/organization/units|users|settings|data/*`.

## Giới hạn phép đo

- Chưa có bộ TC → không có PASS/FAIL case
- Chưa có URL Trung tâm thật → cổng người dân trên host Sở không đo được nội dung
- Q-EL-07 chưa chốt → không tạo dữ liệu
- Ảnh có thể chứa định danh tài khoản — chỉ giữ local (`results/**` gitignore ảnh)

## Bài học UI / TC đề xuất

| # | Quan sát trên UI | Case đề xuất |
|---|---|---|
| L1 | `/admin` chưa login vỡ JSON thay vì chuyển Auth | AUTH-ADMIN-ANON |
| L2 | `/me` hiện menu đủ vai; `/admin` chỉ 2 mục khi chưa phân công | MENU-SCOPE |
| L3 | `/me` báo chưa liên kết SSO trong khi phiên là SSO | ME-SSO-BANNER |
| L4 | Cổng người dân trên host Sở: không xác định Trung tâm | PUB-HOST-SO |
| L5 | Path `/can-bo` 404 trên host DDNS | ROUTE-D07 |
