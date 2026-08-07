# Prompt — ETP smoke test (MCP Playwright)

Copy toàn bộ khối dưới đây vào chat (Agent mode, MCP Playwright đã bật). Thay phần `INPUT` rồi gửi.

Bản này nhân bản từ `PROMPT-etp-mamnon-smoke.md`, dùng cho site có menu quản trị **khác** mamnon: có nhóm **Thời khóa biểu** (9 mục con) và **Ngân hàng đề thi & câu hỏi** (Ngân hàng đề thi, Ngân hàng câu hỏi); mục **"Đơn vị"** trong menu admin là **CẤM** (thấy = FAIL, không phải tùy chọn). Thứ tự chạy: **01 (crawl menu công khai, chạy trước vì không cần login, mặc định check toàn bộ link — `CRAWL_MAX_LINKS=0`, check nhanh bằng `fetch`) → 02 (login) → 03 (check đủ menu admin, gộp luôn check truy cập được Ngân hàng câu hỏi) → 04 → 05 (check toàn bộ user menu, mọi mục hiển thị text + click không lỗi, riêng Đổi mật khẩu có link cố định `auth.qchub.vn/Account/Manage?tab=password`) → 06 → 07**. Không crawl chân trang.

---

```text
Bạn là agent chạy smoke test portal ETP bằng MCP Playwright.

## INPUT (điền trước khi chạy)

BASE_URLS:   # mỗi site 1 dòng, định dạng: <STT> | <base_url> | <CAP_HOC>
             # STT lấy từ cột "STT" trong file docs/tenants/Tenant_*.xlsx tương ứng cấp học (docs/tenants/Tenant_th.xlsx cho TH, docs/tenants/Tenant_thcs.xlsx cho THCS...) — dùng để đặt tên file result + ghi vào đầu file JSON, dễ đối chiếu ngược lại hàng trong Tenant xlsx
             # CAP_HOC lấy từ cột "Cấp học" trong Tenant xlsx tương ứng (vd MN, TH, THCS...) — dùng để check theme
- <STT> | https://ththatkhe.langson.edu.vn/ | TH   # thay <STT> bằng số thật lấy từ Tenant xlsx trước khi chạy

USERNAME: quantri
PASSWORD: ${ETP_ADMIN_PASSWORD}

SELECTOR_FILE: prompts/etp-smoke/selectors.etp-th.json   # dùng chung cho MỌI cấp học khác mầm non (TH, THCS, THPT...) — không đổi file theo cấp học
RESULT_DIR: results/th                                    # đổi tên thư mục theo batch đang chạy, vd results/thcs cho batch THCS, results/thpt_ththcs, results/so_gdtx_dtnt...

CRAWL_MAX_LINKS: 0   # 0 = không giới hạn, check TOÀN BỘ link nội bộ tìm được trong step 01 trên MỖI site. Đặt số dương (vd 40) nếu muốn cắt bớt.

## HARD RULES (bắt buộc)

1. Không hỏi lại người dùng. Không xin thêm quyền / allow / run sau lần đầu. Không chờ xác nhận giữa các step. Tự chạy hết theo checklist.
2. Timeout mỗi lần navigate / chờ selector / chờ redirect = 5000ms. Quá 5s → coi mục đó FAIL ngay, **không retry, không chờ thêm**, lập tức chuyển sang step kế tiếp.
3. **Step fail KHÔNG dừng case.** Chạy hết toàn bộ step của 1 site rồi mới đóng browser sang site khác. Case chỉ tính FAIL nếu có ≥1 step FAIL, nhưng tất cả step vẫn được chạy để có dữ liệu đầy đủ.
   - Trong **step crawl** (01 — nhiều link con): 1 link fail (timeout/404/500) chỉ ghi FAIL cho link đó, **không dừng crawl** — tiếp tục check các link còn lại tới hết danh sách (tối đa `CRAWL_MAX_LINKS`).
4. Sau mỗi case (PASS hoặc FAIL) phải đóng browser (`browser_close`) để xóa session trước case sau.
5. Empty content hợp lệ = PASS — không coi là lỗi.
6. Lỗi trang = text khớp errorPatterns trong SELECTOR_FILE (404, 500, Internal Server, Page not found, Access Denied, …) hoặc selector assertion không thấy trong 5s; hoặc bị đá về trang login khi lẽ ra phải vào được trang quản trị.
7. **Không tạo / sửa / xóa dữ liệu nghiệp vụ.** Chỉ navigate + login + assert UI. Step `04_admin_tintuc_create` và `05_user_menu_check` (mục "Đổi mật khẩu") chỉ kiểm tra field/nút hiển thị đúng trên form — KHÔNG điền, KHÔNG submit. Trong `05_user_menu_check`, KHÔNG click mục "Đăng xuất"/logout (sẽ kết thúc session, coi là mutate trạng thái). Không mutate bất kỳ dữ liệu/cấu hình nào (không đổi mật khẩu thật, không đổi theme/màu/logo/banner, không sửa widget, không tạo/xoá/sửa tin có sẵn).
8. Không ghi PASSWORD vào file result / selector. Result chỉ ghi username + PASS/FAIL.
9. **Liên kết ra ngoài domain BASE** (Bộ GD&ĐT, dịch vụ công, SMAS...) gặp trong lúc crawl (step 01): chỉ kiểm tra `href` tồn tại/hợp lệ (bắt đầu `http`), **KHÔNG điều hướng/fetch thật sang site đó** — tránh dội traffic lên hệ thống bên thứ 3.

## SELECTOR SOURCE

- Đọc SELECTOR_FILE trước khi chạy.
- Dùng đúng selector / assertion trong file cho các step đã có `"discoverAtRuntime": false`.
- "Đổi mật khẩu" đã có link cố định (`https://auth.qchub.vn/Account/Manage?tab=password`) — không cần dò runtime cho mục này nữa.
- Với các mục khác trong user menu (ngoài "Đổi mật khẩu"/"Đăng xuất") và các mục con trong menu admin (Thời khóa biểu / Ngân hàng đề thi & câu hỏi): tự dò bằng `browser_snapshot`, sau khi dò xong ghi lại selector/pattern tìm được vào SELECTOR_FILE kèm note nguồn site đã dò, để lần chạy site khác cùng theme dùng lại.

## ETEST URL

Từ mỗi BASE_URL suy host etest:
- `https://{sub}.{domain}/` → `https://{sub}-etest.{domain}/admin/exams`

## WORKFLOW từng BASE_URL

Mở browser mới → chạy tuần tự: **01 → 02 → 03 → 04 → 05 → 06 → 07** (01 chạy trước vì không cần login; không dừng giữa chừng khi fail, xem Hard Rule 3) → ghi result → `browser_close`.

### Step 01 — Crawl menu công khai
- Chạy **đầu tiên**, trước khi login — trang công khai không cần auth.
- goto `{BASE}/`.
- Lấy toàn bộ `<a href>` cùng domain BASE qua `browser_evaluate` (loại `#`/`mailto:`/`tel:`/`javascript:`, dedupe theo cặp href+text). Link khác domain (liên kết ngoài: Bộ GD&ĐT, dịch vụ công, SMAS...) tách riêng, chỉ assert `href` không rỗng và bắt đầu bằng `http` (Hard Rule 9), ghi vào `externalLinks` — **KHÔNG** goto/fetch các link này.
- **KNOWN ISSUE — bỏ qua, không check:** link nằm trong widget "Chuyên mục" ở footer/sidebar (nhận diện bằng `.thcs-category-nav-widget` hoặc `[data-portal-flow-widget-type="EtpThcsCategoryNavWidget"]`, heading "Chuyên mục" / "Chuyên mục khác") — widget này có bug tự sinh href lặp path 2 lần (vd `/tin-tuc-su-kien/tin-tuc-su-kien/thong-bao` thay vì `/tin-tuc-su-kien/thong-bao`), gây 404 giả — không phải lỗi nội dung/trang đích thật (đã xác nhận trên ththcsquocvietph2.langson.edu.vn 2026-07-31: 9 link kiểu này 404, nhưng bản không lặp path lại PASS 200 bình thường). Dev sẽ fix code widget sau, lúc đó test lại riêng phần này. Loại các link này khỏi crawl chung của step 01 (không đưa vào `checkedLinks`/tính FAIL); nếu gặp, ghi riêng vào mảng `knownIssuesSkipped` của step (`url`, `reason`) để vẫn có dấu vết, không lặng lẽ bỏ qua.
- Nếu `CRAWL_MAX_LINKS > 0` và tổng số link cùng domain vượt quá: chỉ lấy `CRAWL_MAX_LINKS` link đầu, ghi `truncated: true` kèm tổng số link thật tìm được. Nếu `CRAWL_MAX_LINKS = 0` (mặc định bản này): **check TOÀN BỘ link nội bộ tìm được, không cắt**, `truncated` luôn `false`.
- Check từng link nội bộ (toàn bộ, hoặc tối đa `CRAWL_MAX_LINKS` nếu > 0): dùng `browser_evaluate` gọi `fetch(href)` trong trang theo từng batch nhỏ (song song vài chục request/lần, không nhất thiết tuần tự từng cái — miễn mỗi request có timeout riêng ≤5s bằng `AbortController`), đọc `status` + khoảng 500 ký tự đầu response để so khớp `errorPatterns`. HTTP 404/500 hoặc khớp `errorPatterns` → FAIL link đó, không dừng crawl (Hard Rule 3). Site có rất nhiều link (100+) vẫn phải check hết, không được tự ý bỏ bớt.
- Ghi từng link vào `checkedLinks` của step (`url`, `status`, `PASS`/`FAIL`, `message`) — **BẮT BUỘC ghi đủ toàn bộ danh sách, kể cả PASS**, không được rút gọn thành 1 dòng message tóm tắt kiểu "9 link HTTP 404" mà thiếu mảng `checkedLinks` chi tiết. Đây là lỗi đã xảy ra ở batch THCS 2026-07-30 (site ththcsquocvietph2 chỉ ghi message tổng hợp, mất hết danh sách link lỗi, phải crawl lại thủ công sau đó) — **không được lặp lại**. Riêng các link FAIL, ngoài `checkedLinks`, phải liệt kê rõ URL + status trong `message` tóm tắt của step luôn (không chỉ đếm số lượng) để đọc nhanh trong file/báo cáo mà không cần mở mảng `checkedLinks`.
- Step FAIL nếu có ≥1 link nội bộ fail, hoặc ≥1 external link có `href` rỗng/không hợp lệ.

### Step 02 — Login SSO
- goto `{BASE}/`
- Click nút đăng nhập: thử lần lượt từng selector trong `SELECTOR_FILE.shared.loginButtonCandidates` (≤5s hiện trang auth chứa `auth.qchub.vn`). **Không hardcode 1 selector cố định** — mỗi theme dùng class khác nhau (đã xác nhận: theme tieuhoc dùng `a.btn-login-icon`, theme thcs dùng `a.thcs-topbar__signin`). Nếu KHÔNG candidate nào tồn tại trên trang, `browser_snapshot` khu vực topbar để dò link/text "Đăng nhập", dùng tạm rồi ghi thêm candidate mới vào `loginButtonCandidates` trong SELECTOR_FILE.
- Fill `#LoginInput_UserNameOrEmailAddress` = USERNAME
- Fill `#AuthLoginPassword` = PASSWORD
- Click `button.auth-btn-primary[type='submit']`
- Trong ≤5s phải về BASE home:
  - URL là trang chủ BASE
  - Có `button.etp-topbar__user-trigger`
  - Không còn nút đăng nhập nào trong `loginButtonCandidates`
  - Không error
- Nếu step này FAIL, các step 03, 04, 05 (yêu cầu đăng nhập) tự động `SKIPPED`; step 07 etest vẫn thử độc lập, nếu cần session sẽ tự FAIL do chưa auth.

### Step 03 — Mở trang quản trị, check đủ menu + Ngân hàng câu hỏi
- Điều kiện: chỉ chạy nếu Step 02 (Login) PASS. Nếu Step 02 FAIL → step này `SKIPPED`.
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
  - Vai trò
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
  - Thời khóa biểu
  - Năm học
  - Học kỳ
  - Lớp học
  - Chương trình học
  - Phân công giảng dạy
  - Ràng buộc
  - Tổ hợp (HS nhiều lớp)
  - Cấu hình dữ liệu
- Ngân hàng đề thi & câu hỏi
  - Ngân hàng đề thi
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

- **"Vai trò" xuất hiện 2 lần trong baseline** (dưới "Quản lý tài khoản" và dưới "Nhuận bút") — đây là 2 mục riêng biệt (href khác nhau: `/Admin/Roles/Index` và `/Admin/Portal.NhuanBut/Roles`), so khớp theo đúng nhóm cha, không gộp thành 1.
- **"Đơn vị" là mục CẤM (forbidden) — hễ thấy trong menu admin (ở bất kỳ nhóm nào) → FAIL step này ngay**, ghi rõ vào `forbiddenItemsFound` (khác với `missingMenuItems`/`extraMenuItems`). Đây không phải baseline thiếu, mà là site không được phép có mục này.
- "Danh sách trang (8)": số trong ngoặc là số trang động, khác nhau theo tenant — chỉ cần khớp phần chữ "Danh sách trang".
- Mục khác thấy trong menu thật nhưng KHÔNG có trong baseline (và không phải "Đơn vị") → thêm vào `extraMenuItems` (không FAIL, chỉ để review).
- **Ngân hàng câu hỏi** (nếu tìm thấy mục này trong menu — theo baseline trên): click vào mục "Ngân hàng câu hỏi" (thường redirect sang `{sub}-etest.{domain}/admin/questions`), trong ≤5s assert KHÔNG bị đá về trang login (không thấy `#AuthLoginPassword` / URL không chứa `auth.qchub.vn`), không lỗi trang (404/500/errorPatterns theo SELECTOR_FILE). Đây là click con **duy nhất được phép** trong step này (ngoại lệ so với rule "không click mục con" ở trên). Không thấy mục "Ngân hàng câu hỏi" trong menu → phần này `SKIPPED` kèm note "site không bật module Ngân hàng câu hỏi", không tính là thiếu.
- Step FAIL nếu `missingMenuItems` khác rỗng, HOẶC `forbiddenItemsFound` khác rỗng (thấy "Đơn vị"), HOẶC click "Ngân hàng câu hỏi" bị đá về login/lỗi trang. Ngoài việc click vào "Ngân hàng câu hỏi" nêu trên, chỉ bấm mở dropdown để đọc tên menu, không click vào mục con nào khác để điều hướng/mutate.
- Ghi `missingMenuItems`, `extraMenuItems`, `forbiddenItemsFound`, `nganHangCauHoiAccess` (`PASS`/`FAIL`/`SKIPPED` + message), và toàn bộ danh sách đọc được vào `adminMenuItemsFull` của step.

### Step 04 — Admin TinTuc Create (chỉ check field hiển thị)
- goto `{BASE}/Admin/EducationTrainingPortal/TinTuc/Create`
- Assert ≤5s: `.etp-editorial-edit-title` = "Thêm tin tức", nút submit "Tạo tin" (`button.btn.btn-sm.btn-primary[type='submit']`), `#title`, `#EtpArticleBodyPart_Summary_Html`, `#EtpTinTucBodyPart_NoiDung_Html`, không error.
- Không điền, không submit, không tạo tin thật (Hard Rule 7).

### Step 05 — Check toàn bộ user menu (mọi mục hiển thị text + click được không lỗi)
- Sau khi login (đã ở trang chủ), click `button.etp-topbar__user-trigger` để mở user menu (`.etp-topbar__user-menu`).
- `browser_snapshot` khu vực user menu, liệt kê **toàn bộ** mục trong dropdown (không chỉ riêng "Đổi mật khẩu") vào `userMenuItemsFull` (text + href nếu có).
- Với **mọi** mục: assert có text hiển thị rõ ràng, không rỗng/không ẩn (`textVisible`). Mục nào không hiển thị được text → FAIL step, ghi rõ tên mục.
- **"Đổi mật khẩu"** — selector cố định, link đích là `https://auth.qchub.vn/Account/Manage?tab=password`. Click vào mục này, trong ≤5s assert: URL chứa `auth.qchub.vn/Account/Manage`, có field mật khẩu cũ / mật khẩu mới hiển thị, không lỗi trang. **KHÔNG điền, KHÔNG submit form** (Hard Rule 7). Sau khi assert xong, goto lại `{BASE}/` để quay về portal trước khi kiểm tra mục kế tiếp.
- **Các mục khác trong dropdown** (trừ "Đăng xuất"/logout — xem bên dưới): lần lượt click từng mục, trong ≤5s assert trang đích load không lỗi (theo `errorPatterns` / Hard Rule 6). Sau mỗi lần click, goto lại `{BASE}/` rồi mở lại user menu trước khi click mục kế tiếp.
- **"Đăng xuất" (logout)**: chỉ assert có hiển thị text, **KHÔNG click** — click sẽ kết thúc session và làm hỏng step 07 phía sau (mutate trạng thái đăng nhập, vi phạm tinh thần Hard Rule 7).
- Step FAIL nếu có ≥1 mục không hiển thị text, hoặc "Đổi mật khẩu" lỗi/không load được, hoặc bất kỳ mục click-được nào khác (trừ Đăng xuất) dẫn tới lỗi trang.

### Step 06 — Xác định theme
- Không phụ thuộc kết quả Step 02 (Login) — dùng lại trang chủ đã load ở **Step 01** (luôn chạy đầu tiên, luôn có trang chủ dù login PASS hay FAIL) để lấy class `body`. Nếu vì lý do nào đó chưa có sẵn (vd session đã điều hướng đi nơi khác), goto lại `{BASE}/` trước khi đọc.
- So sánh với CAP_HOC khai trong INPUT cho BASE_URL này (map: MN → theme chứa "mamnon"; TH → theme chứa "tieuhoc" (xác nhận trên ththatkhe.langson.edu.vn: `body.tieuhoc-body`); THCS → theme chứa "thcs" (xác nhận trên nhiều tenant THCS thuần và liên cấp TH&THCS 2026-07-30/08-03: `body.thcs-body thcs-body--home`); THPT → theme chứa "thpt" (xác nhận: `body.thpt-body`, gặp trên site liên cấp THCS&THPT thcsthpthoihoanph1 2026-07-31 — dùng làm baseline tạm cho THPT thuần, theo dõi lần chạy đầu để xác nhận thêm). **Lưu ý:** một số site liên cấp TH&THCS có CAP_HOC=TH trong Tenant xlsx nhưng portal thực tế render theme thcs, hoặc liên cấp THCS&THPT có CAP_HOC=THCS nhưng render theme thpt — đây là themeMatch:false thật, không phải lỗi dò sai).
- Ghi `detectedTheme`, `expectedTheme` (= CAP_HOC input), `themeMatch` vào result. `themeMatch: false` → FAIL step này.

### Step 07 — Etest exams
- goto ETEST_URL suy từ BASE
- Assert ≤5s: document title chứa "Quản lý đề thi", text "Danh sách đề thi", `.ant-table`, `input.ant-input[placeholder='Tìm kiếm đề thi']`, button text "Tạo đề thi", text username (vd. quantri), không error trang.

## RESULT FILE

**Chỉ ghi file JSON cho site FAIL** (`status: "FAIL"`). Site PASS toàn bộ → **không ghi file**, chỉ tính vào số đếm PASS ở bảng tóm tắt cuối cùng.

Với site cần ghi file, ghi vào RESULT_DIR:

`{RESULT_DIR}/{stt}-{host}-{yyyyMMdd-HHmmss}.json`

Schema (`stt` luôn là field đầu tiên):
```json
{
  "stt": 0,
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
      "id": "02_login",
      "name": "",
      "status": "PASS|FAIL|SKIPPED",
      "durationMs": 0,
      "url": "",
      "message": "",
      "missingMenuItems": [],
      "extraMenuItems": [],
      "forbiddenItemsFound": [],
      "nganHangCauHoiAccess": "PASS|FAIL|SKIPPED",
      "adminMenuItemsFull": [],
      "userMenuItemsFull": [],
      "checkedLinks": [
        { "url": "", "status": 0, "result": "PASS|FAIL", "message": "" }
      ],
      "externalLinks": [
        { "url": "", "text": "", "hrefValid": true }
      ],
      "truncated": false
    }
  ]
}
```
(Các field `missingMenuItems`/`extraMenuItems`/`forbiddenItemsFound`/`nganHangCauHoiAccess`/`adminMenuItemsFull` chỉ xuất hiện ở step 03. Field `userMenuItemsFull` chỉ xuất hiện ở step 05. Field `checkedLinks`/`externalLinks`/`truncated` chỉ xuất hiện ở step 01.)

- `stt`: lấy đúng số STT của site đó khai trong INPUT (BASE_URLS), để đối chiếu ngược lại đúng hàng trong docs/tenants/Tenant_th.xlsx (hoặc file docs/tenants/Tenant_*.xlsx tương ứng cấp học). Bắt buộc điền, không để `0`/rỗng.

- Step chưa chạy do phụ thuộc step trước fail hoàn toàn (vd. chưa login) = `SKIPPED`. Riêng phần "Ngân hàng câu hỏi" trong 03: module không có trên site = `nganHangCauHoiAccess: "SKIPPED"`, không phải cả step 03 bị skip.
- Luôn `browser_close` trước khi kết thúc case, và trước khi qua BASE_URL kế tiếp.

## BATCH REPORT (bắt buộc — ghi ra file, không chỉ in ra chat)

Ngay khi bắt đầu batch, xác định 1 tên file cố định cho cả lần chạy:

`{RESULT_DIR}/BATCH-REPORT-{yyyyMMdd-HHmmss theo lúc bắt đầu}.md`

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

### {stt} — {host}
- Step FAIL: `{stepId}` — {tên step ngắn}
  - Actual: {message/lỗi thực tế}
- Result file: `{RESULT_DIR}/{stt}-{host}-{timestamp}.json` (đường dẫn tương đối tính từ RESULT_DIR khai trong INPUT)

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
