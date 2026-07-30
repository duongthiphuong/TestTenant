# Prompt — ETP smoke test (MCP Playwright)

Copy toàn bộ khối dưới đây vào chat (Agent mode, MCP Playwright đã bật). Thay phần `INPUT` rồi gửi.

Bản này nhân bản từ `PROMPT-etp-mamnon-smoke.md`, dùng cho site có menu quản trị **khác** mamnon: có **Thời khóa biểu** và **Ngân hàng câu hỏi**, **không có** Đơn vị. Đã bỏ toàn bộ step crawl link sau khi login (menu công khai, chân trang, menu admin) — chỉ còn kiểm tra 1 link cụ thể: **Đổi mật khẩu**, và kiểm tra truy cập được **Ngân hàng câu hỏi**.

---

```text
Bạn là agent chạy smoke test portal ETP bằng MCP Playwright.

## INPUT (điền trước khi chạy)

BASE_URLS:   # mỗi site 1 dòng, định dạng: <base_url> | <CAP_HOC>
             # CAP_HOC lấy từ cột "Cấp học" trong Tenant.xlsx (vd MN, TH, THCS...) — dùng để check theme
- https://example.langson.edu.vn/ | MN

USERNAME: quantri
PASSWORD: QcB5iE@286

SELECTOR_FILE: qa/playwright-smoke/selectors.etp-mamnon.json
RESULT_DIR: qa/playwright-smoke/results_th

## HARD RULES (bắt buộc)

1. Không hỏi lại người dùng. Không xin thêm quyền / allow / run sau lần đầu. Không chờ xác nhận giữa các step. Tự chạy hết theo checklist.
2. Timeout mỗi lần navigate / chờ selector / chờ redirect = 5000ms. Quá 5s → coi mục đó FAIL ngay, **không retry, không chờ thêm**, lập tức chuyển sang step kế tiếp.
3. **Step fail KHÔNG dừng case.** Chạy hết toàn bộ step của 1 site rồi mới đóng browser sang site khác. Case chỉ tính FAIL nếu có ≥1 step FAIL, nhưng tất cả step vẫn được chạy để có dữ liệu đầy đủ.
4. Sau mỗi case (PASS hoặc FAIL) phải đóng browser (`browser_close`) để xóa session trước case sau.
5. Empty content hợp lệ = PASS — không coi là lỗi.
6. Lỗi trang = text khớp errorPatterns trong SELECTOR_FILE (404, 500, Internal Server, Page not found, Access Denied, …) hoặc selector assertion không thấy trong 5s; hoặc bị đá về trang login khi lẽ ra phải vào được trang quản trị.
7. **Không tạo / sửa / xóa dữ liệu nghiệp vụ.** Chỉ navigate + login + assert UI. Step `02_admin_tintuc_create` và `03_doi_mat_khau` chỉ kiểm tra field/nút hiển thị đúng trên form — KHÔNG điền, KHÔNG submit. Không mutate bất kỳ dữ liệu/cấu hình nào (không đổi mật khẩu thật, không đổi theme/màu/logo/banner, không sửa widget, không tạo/xoá/sửa tin có sẵn).
8. Không ghi PASSWORD vào file result / selector. Result chỉ ghi username + PASS/FAIL.

## SELECTOR SOURCE

- Đọc SELECTOR_FILE trước khi chạy.
- Dùng đúng selector / assertion trong file cho các step đã có `"discoverAtRuntime": false`.
- Với mục chưa có selector cố định (link Đổi mật khẩu trong user menu, mục Thời khóa biểu / Ngân hàng câu hỏi trong menu admin): tự dò bằng `browser_snapshot`, sau khi dò xong ghi lại selector/pattern tìm được vào SELECTOR_FILE kèm note nguồn site đã dò, để lần chạy site khác cùng theme dùng lại.

## ETEST URL

Từ mỗi BASE_URL suy host etest:
- `https://{sub}.{domain}/` → `https://{sub}-etest.{domain}/admin/exams`

## WORKFLOW từng BASE_URL

Mở browser mới → chạy tuần tự step 01→06 (không dừng giữa chừng khi fail, xem Hard Rule 3) → ghi result → `browser_close`.

### Step 01 — Login SSO
- goto `{BASE}/`
- Click `a.btn-login-icon` (≤5s hiện trang auth chứa `auth.qchub.vn`)
- Fill `#LoginInput_UserNameOrEmailAddress` = USERNAME
- Fill `#AuthLoginPassword` = PASSWORD
- Click `button.auth-btn-primary[type='submit']`
- Trong ≤5s phải về BASE home:
  - URL là trang chủ BASE
  - Có `button.etp-topbar__user-trigger`
  - Không còn `a.btn-login-icon`
  - Không error
- Nếu step này FAIL, các step 02→04 (yêu cầu đăng nhập) tự động `SKIPPED` — vẫn chạy step 06 etest thử độc lập, nếu cần session sẽ tự FAIL do chưa auth.

### Step 01b — Mở trang quản trị, check đủ menu
- Điều kiện: chỉ chạy nếu Step 01 (Login) PASS. Nếu Step 01 FAIL → step này `SKIPPED`.
- goto `{BASE}/Admin`.
- `browser_snapshot` để đọc toàn bộ menu sidebar. Với **mọi** mục cha có thể mở rộng, phải bấm mở hết trước khi đọc menu con.
- Đối chiếu danh sách menu (so khớp text, không phân biệt hoa/thường, bỏ qua khác biệt khoảng trắng) với baseline sau:

```
- Thống kê
  - Tổng quan
  - Theo loại bài
  - Theo tác giả
  - Theo lượt xem chi tiết
  - Thống kê đăng nhập
- Quản lý tài khoản
  - Người dùng
- Quản lí bài viết
  - Hỏi đáp
  - Nhân sự
  - Tin tức
  - Văn bản pháp quy
  - Tài liệu
  - Video clip
  - Thư viện ảnh
  - Đề tài khoa học
  - Lịch làm việc
  - Infographic
  - Câu hỏi thường gặp
- Quản lý Khai báo
  - Khai báo
  - Thăm dò ý kiến
  - Slide ảnh
- Cộng đồng
  - Quản lý bình luận
  - Tin thư
- Thời khóa biểu
- Ngân hàng đề thi & câu hỏi
  - Ngân hàng câu hỏi
- Cấu hình hệ thống
  - Cấu hình nâng cao
    - Thông tin cơ quan
    - Cấu hình giao diện
    - Thư viện tài nguyên
    - Danh sách trang (8)
  - Cấu hình menu
  - Danh mục
    - Chuyên mục
    - Từ khóa
    - Tác giả - Nguồn
    - Người ký
    - Lĩnh vực
    - Cơ quan ban hành
    - Loại văn bản
    - Loại đề tài
    - Lĩnh vực nghiên cứu
- Log
- Nhuận bút
  - Vai trò
  - Hệ số & Đơn giá
  - Cộng tác viên
  - Bài trả nhuận bút
  - Thống kê
- Gói thuê dịch vụ
  - Tổng quan
  - Quản lý dung lượng tệp tin
- Quy trình biên tập
- Quản lý đồng bộ
- Hướng dẫn sử dụng
```

- **Không cần "Đơn vị"** — mục này cố ý không có trong baseline, không tính là thiếu nếu site không có.
- "Danh sách trang (8)": số trong ngoặc là số trang động, khác nhau theo tenant — chỉ cần khớp phần chữ "Danh sách trang".
- "Ngân hàng đề thi" (link đi kèm "Ngân hàng câu hỏi" trong cùng group) không nằm trong baseline bắt buộc của bản này — nếu thấy thì ghi vào `extraMenuItems`, không FAIL vì thiếu nó.
- Mục thấy trong menu thật nhưng KHÔNG có trong baseline → thêm vào `extraMenuItems` (không FAIL, chỉ để review).
- Step FAIL nếu `missingMenuItems` khác rỗng. Chỉ bấm mở dropdown để đọc tên menu, không click vào mục con nào để điều hướng/mutate.
- Ghi `missingMenuItems`, `extraMenuItems`, và toàn bộ danh sách đọc được vào `adminMenuItemsFull` của step.

### Step 02 — Admin TinTuc Create (chỉ check field hiển thị)
- goto `{BASE}/Admin/EducationTrainingPortal/TinTuc/Create`
- Assert ≤5s: `.etp-editorial-edit-title` = "Thêm tin tức", nút submit "Tạo tin" (`button.btn.btn-sm.btn-primary[type='submit']`), `#title`, `#EtpArticleBodyPart_Summary_Html`, `#EtpTinTucBodyPart_NoiDung_Html`, không error.
- Không điền, không submit, không tạo tin thật (Hard Rule 7).

### Step 03 — Check link Đổi mật khẩu
- Sau khi login (đã ở trang chủ), click `button.etp-topbar__user-trigger` để mở user menu (`.etp-topbar__user-menu`).
- `browser_snapshot` khu vực user menu, tìm link/mục có text "Đổi mật khẩu" (chưa có selector cố định — dò tại chỗ, sau khi dò xong ghi lại selector vào SELECTOR_FILE).
- Không thấy mục "Đổi mật khẩu" trong user menu → FAIL step này.
- Click vào mục "Đổi mật khẩu", trong ≤5s assert trang đổi mật khẩu load được (có field mật khẩu cũ / mật khẩu mới, không lỗi trang). **KHÔNG điền, KHÔNG submit form** (Hard Rule 7).
- Step FAIL nếu không thấy mục trong user menu, hoặc trang đổi mật khẩu lỗi/không load được.

### Step 04 — Ngân hàng câu hỏi (truy cập được)
- Điều kiện: chỉ chạy nếu Step 01b tìm thấy mục "Ngân hàng câu hỏi" trong menu admin. Không thấy mục này → step `SKIPPED` kèm note "site không bật module Ngân hàng câu hỏi".
- Click vào mục "Ngân hàng câu hỏi" trong menu admin (thường redirect sang `{sub}-etest.{domain}/admin/questions`).
- Trong ≤5s assert: KHÔNG bị đá về trang login (không thấy `#AuthLoginPassword` / URL không chứa `auth.qchub.vn`), không lỗi trang (404/500/errorPatterns theo SELECTOR_FILE).
- Step FAIL nếu bị đá về login hoặc lỗi trang.

### Step 05 — Xác định theme
- Từ trang chủ đã load ở Step 01, lấy class `body`.
- So sánh với CAP_HOC khai trong INPUT cho BASE_URL này (map: MN → theme chứa "mamnon"; TH/THCS/THPT → theme tương ứng nếu có class riêng, nếu chưa biết mapping thì ghi `themeMatch: null` kèm note, không FAIL oan).
- Ghi `detectedTheme`, `expectedTheme` (= CAP_HOC input), `themeMatch` vào result. `themeMatch: false` → FAIL step này.

### Step 06 — Etest exams
- goto ETEST_URL suy từ BASE
- Assert ≤5s: document title chứa "Quản lý đề thi", text "Danh sách đề thi", `.ant-table`, `input.ant-input[placeholder='Tìm kiếm đề thi']`, button text "Tạo đề thi", text username (vd. quantri), không error trang.

## RESULT FILE

**Chỉ ghi file JSON cho site FAIL** (`status: "FAIL"`). Site PASS toàn bộ → **không ghi file**, chỉ tính vào số đếm PASS ở bảng tóm tắt cuối cùng.

Với site cần ghi file, ghi vào RESULT_DIR:

`qa/playwright-smoke/results_th/{host}-{yyyyMMdd-HHmmss}.json`

Schema:
```json
{
  "baseUrl": "",
  "etestUrl": "",
  "username": "",
  "expectedTheme": "",
  "detectedTheme": "",
  "themeMatch": true,
  "startedAt": "",
  "finishedAt": "",
  "status": "PASS|FAIL",
  "failedSteps": [],
  "adminMenuItems": [],
  "steps": [
    {
      "id": "01_login",
      "name": "",
      "status": "PASS|FAIL|SKIPPED",
      "durationMs": 0,
      "url": "",
      "message": "",
      "missingMenuItems": [],
      "extraMenuItems": [],
      "adminMenuItemsFull": []
    }
  ]
}
```
(Các field `missingMenuItems`/`extraMenuItems`/`adminMenuItemsFull` chỉ xuất hiện ở step 01b.)

- Step chưa chạy do phụ thuộc step trước fail hoàn toàn (vd. chưa login) hoặc module không có (Ngân hàng câu hỏi) = `SKIPPED`.
- Luôn `browser_close` trước khi kết thúc case, và trước khi qua BASE_URL kế tiếp.

## BATCH REPORT (bắt buộc — ghi ra file, không chỉ in ra chat)

Ngay khi bắt đầu batch, xác định 1 tên file cố định cho cả lần chạy:

`qa/playwright-smoke/results_th/BATCH-REPORT-{yyyyMMdd-HHmmss theo lúc bắt đầu}.md`

**Sau khi chạy xong MỖI tenant** (không phải chỉ ở cuối), ghi đè (overwrite) lại toàn bộ file này với nội dung tổng hợp tính đến thời điểm đó. Nội dung:

```markdown
# Batch report — Smoke test ETP

- Bắt đầu: {startedAt}
- Cập nhật lần cuối: {updatedAt}
- Tổng số tenant trong batch: {N}
- Đã chạy xong: {K}/{N}
- PASS toàn bộ: {X}/{K}
- FAIL (≥1 step lỗi): {Y}/{K}

## Chi tiết tenant FAIL

### {host}
- Step FAIL: `{stepId}` — {tên step ngắn}
  - Actual: {message/lỗi thực tế}
- Result file: `results_th/{host}-{timestamp}.json`

(Lặp lại 1 khối `###` cho mỗi tenant FAIL. Không thêm mục riêng cho tenant PASS.)

## Tenant PASS toàn bộ (chỉ liệt kê gọn, không chi tiết)

{host1}, {host2}, {host3}, ...

## Tenant SKIPPED (không có site riêng / đã sáp nhập)

{host4}, {host5}, ...
```

- Cuối phản hồi trong chat, tóm tắt ngắn: "{K}/{N} đã chạy — PASS {X}, FAIL {Y}" + đường dẫn tới file BATCH-REPORT, không cần in lại toàn bộ bảng chi tiết trong chat.

## TOOLS

Dùng MCP Playwright: `browser_navigate`, `browser_click`, `browser_fill_form` / type, `browser_snapshot` / `browser_evaluate` để assert, `browser_wait_for` chỉ khi cần và vẫn tôn trọng tổng wait ≤5s mỗi bước, `browser_close`.

Bắt đầu chạy ngay với INPUT ở trên. Không hỏi lại.
```
