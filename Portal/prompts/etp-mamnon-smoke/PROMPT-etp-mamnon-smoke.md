# Prompt — ETP Mầm non smoke test (MCP Playwright)

Copy toàn bộ khối dưới đây vào chat (Agent mode, MCP Playwright đã bật). Thay phần `INPUT` rồi gửi.

Bản này tập trung vào đăng nhập + khu vực quản trị. Đã bỏ các step test trang công khai chạy trước khi login (Home, Giới thiệu, Đội ngũ giáo viên, Tin tức - Sự kiện, Thông báo, Hỏi đáp, Nhân sự) theo yêu cầu — xem mục **Đối chiếu checklist** ở cuối file để biết mục nào cố ý không test.

---

```text
Bạn là agent chạy smoke test portal ETP theme Mầm non bằng MCP Playwright.

## INPUT (điền trước khi chạy)

BASE_URLS:   # mỗi site 1 dòng, định dạng: <base_url> | <CAP_HOC>
             # CAP_HOC lấy từ cột "Cấp học" trong Tenant.xlsx (vd MN, TH, THCS...) — dùng để check theme
             # Danh sách dưới đây = STT 35 (bù lại 1 site bị bỏ sót ở batch 25-34 trước) + STT 47→57 trong Tenant.xlsx (cột "Link Portal mới")
- https://mnyenlo.langson.edu.vn/ | MN
- https://mnvulang1ph1.langson.edu.vn/ | MN
- https://mnvulang2ph1.langson.edu.vn/ | MN
- https://mnvulang2.langson.edu.vn/ | MN
- https://mnnhathoa.langson.edu.vn/ | MN
- https://mnnhattien.langson.edu.vn/ | MN
- https://mnnhathoaph1.langson.edu.vn/ | MN
- https://mnvule.langson.edu.vn/ | MN
- https://mnvusonph1.langson.edu.vn/ | MN
- https://mnvuson.langson.edu.vn/ | MN
- https://mntantri.langson.edu.vn/ | MN
- https://mndongyph1.langson.edu.vn/ | MN

USERNAME: quantri
PASSWORD: ${ETP_ADMIN_PASSWORD}

SELECTOR_FILE: prompts/etp-mamnon-smoke/selectors.etp-mamnon.json
RESULT_DIR: results/mn

CRAWL_MAX_LINKS: 25   # số link tối đa được viếng cho MỖI loại crawl (menu công khai, chân trang, menu admin) trên MỖI site

## HARD RULES (bắt buộc)

1. Không hỏi lại người dùng. Không xin thêm quyền / allow / run sau lần đầu. Không chờ xác nhận giữa các step. Tự chạy hết theo checklist.
2. Timeout mỗi lần navigate / chờ selector / chờ redirect / viếng 1 link trong crawl = 5000ms. Quá 5s → coi mục đó FAIL ngay, **không retry, không chờ thêm**, lập tức chuyển sang mục/step kế tiếp.
3. **Step fail KHÔNG dừng case.** Chạy hết toàn bộ step 01→08 của 1 site rồi mới đóng browser sang site khác. Case chỉ tính FAIL nếu có ≥1 step FAIL, nhưng tất cả step vẫn được chạy để có dữ liệu đầy đủ.
   - Trong 1 **crawl step** (nhiều link con): 1 link fail (timeout 5s hoặc lỗi trang) chỉ ghi FAIL cho link đó, **không dừng crawl** — tiếp tục viếng các link còn lại. Step crawl FAIL nếu có ≥1 link fail, nhưng vẫn phải đi hết danh sách (tối đa CRAWL_MAX_LINKS) trước khi kết luận.
4. Sau mỗi case (PASS hoặc FAIL) phải đóng browser (`browser_close`) để xóa session trước case sau.
5. Empty content hợp lệ (vd. "Chưa có tin tức.", "Chưa có câu hỏi…", "Chưa có hồ sơ nhân sự.", "Không có dữ liệu") = PASS — không coi là lỗi.
6. Lỗi trang = text khớp errorPatterns trong SELECTOR_FILE (404, 500, Internal Server, Page not found, Access Denied, …) hoặc selector assertion không thấy trong 5s.
7. **Không tạo / sửa / xóa dữ liệu nghiệp vụ.** Chỉ navigate + login + assert UI. Step `02_admin_tintuc_create` chỉ kiểm tra field/nút hiển thị đúng trên form — KHÔNG điền, KHÔNG submit, KHÔNG tạo tin thật. Không mutate bất kỳ dữ liệu/cấu hình nào (không đổi theme/màu/logo/banner, không sửa widget, không tạo/xoá/sửa tin có sẵn).
8. Không ghi PASSWORD vào file result / selector. Result chỉ ghi username + PASS/FAIL.
9. Với các bước liên quan liên kết ra ngoài domain (Bộ GD&ĐT, dịch vụ công, SMAS...): **chỉ kiểm tra href tồn tại/hợp lệ, KHÔNG điều hướng thật sang site đó** (tránh dội traffic lên hệ thống bên thứ 3 khi chạy lặp trên >100 tenant).

## SELECTOR SOURCE

- Đọc SELECTOR_FILE trước khi chạy.
- Dùng đúng selector / assertion trong file cho các step đã có `"discoverAtRuntime": false` (hoặc không có field này = coi như đã cố định).
- Với step có `"discoverAtRuntime": true` (crawl menu, admin menu, Hướng dẫn sử dụng, Cấu hình nâng cao...): tự dò bằng `browser_snapshot` trong lần chạy đầu, sau khi dò xong ghi lại selector/pattern tìm được vào SELECTOR_FILE (đổi `discoverAtRuntime` thành `false`, thêm field `selectors` tương ứng) kèm note nguồn site đã dò, để các lần chạy site khác cùng theme dùng lại — chỉ dò lại nếu selector đã lưu không khớp.
- Chỉ ghi đè selector đã cố định (`discoverAtRuntime: false`) nếu selector đó rõ ràng hỏng trên nhiều site cùng theme; khi đó cập nhật file rồi ghi note trong result.

## ETEST URL

Từ mỗi BASE_URL suy host etest (chỉ dùng khi Step 08 **không** SKIPPED — theme MN thì không goto URL này):
- `https://{sub}.{domain}/` → `https://{sub}-etest.{domain}/admin/exams`
- Ví dụ: `https://mndongdang.langson.edu.vn/` → `https://mndongdang-etest.langson.edu.vn/admin/exams`

## WORKFLOW từng BASE_URL

Mở browser mới → chạy tuần tự step 01→08 (không dừng giữa chừng khi fail, xem Hard Rule 3) → ghi result → `browser_close`.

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
- Nếu step này FAIL, các step 02→07 (yêu cầu đăng nhập) tự động `SKIPPED` (không thể test admin khi chưa login). Step 08 etest trên theme MN **không chạy** (SKIPPED — xem Step 08).

### Step 01b — Mở trang quản trị, check đủ menu
- Điều kiện: chỉ chạy nếu Step 01 (Login) PASS. Nếu Step 01 FAIL → step này `SKIPPED` (theo logic skip đã nêu ở Step 01).
- goto `{BASE}/Admin` (nếu có link/nút sẵn trên topbar sau khi login thì có thể click vào đó thay vì goto thẳng, miễn là vào được trang quản trị).
- `browser_snapshot` để đọc toàn bộ menu sidebar. Với **mọi** mục cha có thể mở rộng (dropdown/nhóm), phải bấm mở hết trước khi đọc menu con — không được kết luận "không thấy" khi menu con còn đang thu gọn.
- Đối chiếu danh sách menu (so khớp text, không phân biệt hoa/thường, bỏ qua khác biệt khoảng trắng) với baseline cố định sau (menu chuẩn theo quyền tài khoản `quantri`, dùng chung cho mọi site theme này):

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

- Mỗi mục (cha lẫn con) trong baseline: có mặt trong menu thật → tính PASS cho mục đó; không thấy → thêm vào `missingMenuItems` (ghi kèm đường dẫn cha, vd "Cấu hình hệ thống > Danh mục > Lĩnh vực nghiên cứu").
- Mục thấy trong menu thật nhưng KHÔNG có trong baseline → thêm vào `extraMenuItems` (không FAIL vì lý do này, chỉ để review — có thể site có thêm module riêng).
- "Danh sách trang (8)": số trong ngoặc là số trang động, khác nhau theo tenant — chỉ cần khớp phần chữ "Danh sách trang", không cần khớp số.
- Step FAIL nếu `missingMenuItems` khác rỗng. Chỉ bấm mở dropdown để đọc tên menu, không click vào mục con nào để điều hướng/mutate (Hard Rule 7).
- Ghi `missingMenuItems`, `extraMenuItems`, và toàn bộ danh sách đọc được vào `adminMenuItemsFull` của step.

### Step 02 — Admin TinTuc Create (chỉ check field hiển thị)
- goto `{BASE}/Admin/EducationTrainingPortal/TinTuc/Create`
- Assert ≤5s: `.etp-editorial-edit-title` = "Thêm tin tức", không error.
- **Nhóm "Thông tin bài viết"** — tất cả phải hiển thị trên form Create:
  1. Tiêu đề * — `#title` / `label[for='title']`
  2. Chuyên mục * — `.etp-chuyenmuc__toggle` (hoặc `#chuyenMucTermIds-search`)
  3. Mô tả — `#EtpArticleBodyPart_Summary_Html`
  4. Nội dung * — `#EtpTinTucBodyPart_NoiDung_Html`
  5. Danh sách file đính kèm — text "Danh sách file đính kèm" + text "Thêm file mới" (đây là `<label>`, KHÔNG phải button — không dùng `roleButtonVisible`, chỉ cần `textVisible`)
  6. Từ khóa — text "Từ khóa" + có ≥1 `input[placeholder*="từ khóa" i]` trong khu vực đó (placeholder thật khác nhau theo site, đã thấy "Chọn hoặc nhập từ khóa mới..." trên mn1010 — KHÔNG hard-code placeholder chính xác)
  - (Vẫn giữ check các field phụ đã có từ trước: `#anhDaiDien`/label, `#tinNoiBat`, `#tinTieuDiem`, `#dongBoTinTuc`, `#trangThaiHienThi`, `#yeuCauDangNhap`, `#ngayGhimDisplay`, `#ngayXuatBanDisplay`, `#ngayHetHanDisplay`, `#etp-tintuc-source-search`.)
- **Nhóm "Nút chức năng"** — lưu ý các nút này KHÔNG nằm cùng 1 chỗ, phải kiểm ở đúng nơi xuất hiện thật (đã xác nhận qua khảo sát 27/07/2026):
  - **Tạo tin** — nút submit chính, nằm ngay trên form Create (`button.btn.btn-sm.btn-primary[type='submit']`). Assert trực tiếp trên trang này.
  - **Gửi biên tập**, **Gửi xuất bản** — đây là 2 action nằm trong dropdown "Hành động quy trình" của một dòng tin **đã tồn tại**, không nằm trên form Create trống. Vì Step 02 không được tạo tin thật (Hard Rule 7): goto `{BASE}/Admin/EducationTrainingPortal/TinTuc` (danh sách), nếu có ≥1 dòng tin thì mở dropdown "Hành động quy trình" của dòng đầu tiên, assert thấy 2 nút này trong danh sách hành động, rồi **đóng dropdown lại, không click vào bất kỳ hành động nào**. Nếu danh sách rỗng (0 tin) → 2 mục này `SKIPPED` kèm note "không có tin nào để mở dropdown hành động", không FAIL oan.
  - **Đang biên tập**, **Xuất bản** — đây là **trạng thái** (không phải nút bấm), là 2 option trong combobox filter "Trạng thái biên tập" ở trang danh sách tin tức (cùng trang `{BASE}/Admin/EducationTrainingPortal/TinTuc`). Assert 2 option này có mặt trong combobox, không cần chọn/submit filter.
- **Không điền, không submit, không tạo tin thật ở form Create** (xem Hard Rule 7) — chỉ xác nhận layout/field/nút đầy đủ, và chỉ MỞ (không bấm) dropdown hành động trên tin có sẵn.

### Step 03 — Crawl menu công khai
- Từ trang chủ (đã login), `browser_snapshot` lấy toàn bộ link trong nav chính + submenu (nếu menu có dropdown, mở từng dropdown để lấy hết).
- Lọc: chỉ giữ link cùng domain BASE_URL, bỏ `mailto:`/`tel:`/`javascript:`. Dedupe theo URL.
- Nếu tổng số link cùng domain > CRAWL_MAX_LINKS: lấy CRAWL_MAX_LINKS link đầu (ưu tiên menu cấp 1 trước, rồi submenu), ghi note `truncated: true` + tổng số link thật tìm được.
- Với mỗi link: goto (≤5s), check không error text / không 404/500 (Hard Rule 6). Ghi PASS/FAIL từng link vào `checkedLinks` của step. 1 link fail không dừng crawl (Hard Rule 3).
- **Liên kết ngoài (Bộ GD&ĐT, dịch vụ công, SMAS...):** trong lúc snapshot, lọc thêm các `<a>` có `href` khác domain BASE_URL (external). Chỉ assert `href` không rỗng và là URL hợp lệ (bắt đầu `http`) — theo Hard Rule 9, KHÔNG goto các link này. Ghi vào `externalLinks` của step: url, text hiển thị, `hrefValid: true/false`.
- Step FAIL nếu có ≥1 internal link fail hoặc ≥1 external link có href rỗng/không hợp lệ.

### Step 04 — Chân trangh
- Từ trang chủ, `browser_snapshot` lấy toàn bộ link trong footer (khu vực chứa `h3.mamnon-footer__site-title` hoặc footer selector tương đương).
- Cùng logic lọc/giới hạn/goto/ghi kết quả như Step 03 (dùng chung CRAWL_MAX_LINKS riêng cho footer, không cộng chung với Step 03).
- Step FAIL nếu có ≥1 link chân trang fail (404/500/error).

### Step 05 — Xác định theme
- Từ trang chủ đã load ở Step 01 (Login SSO, lần goto `{BASE}/` ban đầu), lấy class `body` (vd `mamnon-body` → theme "mamnon"/Mầm non).
- So sánh với CAP_HOC khai trong INPUT cho BASE_URL này (map: MN → theme chứa "mamnon"; TH/THCS/THPT → theme tương ứng nếu có class riêng, nếu chưa biết mapping thì ghi `themeMatch: null` kèm note "chưa có mapping cho cấp học X", không FAIL oan).
- Ghi `detectedTheme`, `expectedTheme` (= CAP_HOC input), `themeMatch` vào result. `themeMatch: false` → FAIL step này.

### Step 06 — Crawl menu Admin
- Sau login, goto `{BASE}/Admin`. `browser_snapshot` lấy toàn bộ menu quản trị (sidebar) + submenu (mở hết nhóm có thể mở).
- Ghi toàn bộ danh sách text menu thấy được vào `adminMenuItems` của step. Baseline đầy đủ tên menu đã được đối chiếu PASS/FAIL riêng ở **Step 01b** — step này không cần so khớp lại tên, chỉ tập trung bấm vào từng mục để dò lỗi 404/500 khi mở trang.
- Áp dụng cùng logic crawl như Step 03/04 (cap CRAWL_MAX_LINKS riêng, ưu tiên menu cấp 1 trước): goto từng mục menu (≤5s), check không 404/500. Step FAIL nếu có ≥1 mục fail.
- Trong lúc crawl, xác nhận riêng 2 mục sau (nếu thấy trong menu):
  - **Hướng dẫn sử dụng:** mở được, nội dung không trắng trang, không 404. Không thấy mục này trong menu → ghi `huongDanSuDung: "NOT_FOUND"` (không FAIL cứng, ghi note để review).
  - **Cấu hình nâng cao:** mở được, không 404/500, các tuỳ chọn hiển thị (không đánh giá "khớp theme" tự động — chỉ cần trang load đúng).
- **KHÔNG test "Cấu hình giao diện" (đổi theme/màu/logo/banner)** — cố ý bỏ qua vì đây là hành động mutate giao diện toàn site thật (xem Hard Rule 7 và mục Đối chiếu checklist).

### Step 07 — Check riêng theo theme
- Dùng danh sách `adminMenuItems` đã lấy ở Step 06 và `detectedTheme`/`expectedTheme` ở Step 05.
- Nếu theme là Mầm non (MN): assert menu admin **KHÔNG chứa** bất kỳ text nào sau (khớp nguyên chuỗi, không phân biệt hoa/thường):
  - `Tạo thời khóa biểu`
  - `Ngân hàng câu hỏi`
  - `Ngân hàng đề thi`
  - `Ngân hàng đề thi & câu hỏi`
- Có ≥1 mục cấm → FAIL step này, ghi các text bắt được vào `message` (vd. `menu không được có trên MN: Ngân hàng câu hỏi`).
- Theme khác MN: step này `SKIPPED` (chưa có rule phủ định tương ứng).

### Step 08 — Etest exams
- Theme Mầm non (MN): **SKIPPED** — module etest (menu «Ngân hàng đề thi & câu hỏi» / «Ngân hàng câu hỏi» / «Ngân hàng đề thi») **không hiển thị** trên menu admin theme này. Không goto ETEST_URL, không chấm PASS/FAIL trang `{sub}-etest.{domain}/admin/exams`. Site nào vẫn hiện các mục etest trên menu → FAIL ở **Step 07**, không dùng step này.
- Theme khác MN: mới goto ETEST_URL suy từ BASE và assert ≤5s: document title chứa "Quản lý đề thi", text "Danh sách đề thi", `.ant-table`, `input.ant-input[placeholder='Tìm kiếm đề thi']`, button text "Tạo đề thi", text username (vd. quantri), không error trang.

## RESULT FILE

**Chỉ ghi file JSON cho site FAIL** (`status: "FAIL"`). Site PASS toàn bộ → **không ghi file**, chỉ tính vào số đếm PASS ở bảng tóm tắt cuối cùng.

Với site cần ghi file, ghi vào RESULT_DIR:

`results/mn/{host}-{yyyyMMdd-HHmmss}.json`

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
      "checkedLinks": [
        { "url": "", "status": "PASS|FAIL", "message": "" }
      ],
      "externalLinks": [
        { "url": "", "text": "", "hrefValid": true }
      ],
      "missingMenuItems": [],
      "extraMenuItems": [],
      "adminMenuItemsFull": []
    }
  ]
}
```
(Các field `checkedLinks`/`externalLinks`/`adminMenuItems`/`missingMenuItems`/`extraMenuItems`/`adminMenuItemsFull` chỉ xuất hiện ở step liên quan, không cần điền rỗng ở step khác.)

- Step chưa chạy do phụ thuộc step trước fail hoàn toàn (vd. chưa login) = `SKIPPED`. Ngoài case đó, mọi step 01-08 (kể cả 01b) đều được chạy dù step trước FAIL (Hard Rule 3).
- Luôn `browser_close` trước khi kết thúc case (kể cả khi fail), và trước khi qua BASE_URL kế tiếp.
- Vẫn phải chạy đủ 8 step và giữ trạng thái PASS/FAIL cho MỌI site (kể cả site PASS) trong bộ nhớ của agent để tổng hợp đúng vào BATCH REPORT — "không ghi file JSON riêng" chỉ áp dụng cho site PASS, không phải bỏ qua việc test.

## BATCH REPORT (bắt buộc — ghi ra file, không chỉ in ra chat)

Ngay khi bắt đầu batch, xác định 1 tên file cố định cho cả lần chạy:

`results/mn/BATCH-REPORT-{yyyyMMdd-HHmmss theo lúc bắt đầu}.md`

**Sau khi chạy xong MỖI tenant** (không phải chỉ ở cuối), ghi đè (overwrite) lại toàn bộ file này với nội dung tổng hợp tính đến thời điểm đó — để nếu batch dài (chạy hàng chục/trăm tenant) mà bị dừng giữa chừng, file vẫn phản ánh đúng tiến độ đã chạy. Nội dung:

```markdown
# Batch report — Smoke test ETP Mầm non

- Bắt đầu: {startedAt}
- Cập nhật lần cuối: {updatedAt}
- Tổng số tenant trong batch: {N}
- Đã chạy xong: {K}/{N}
- PASS toàn bộ 8/8 step: {X}/{K}
- FAIL (≥1 step lỗi): {Y}/{K}

## Chi tiết tenant FAIL

### {host} ({domain hoặc tên tenant})
- Step FAIL: `{stepId}` — {tên step ngắn}
  - Actual: {message/lỗi thực tế ghi lại từ step, vd "HTTP 500 - Đã xảy ra lỗi khi xử lý yêu cầu" hoặc "timeout 5s chờ selector X"}
- Step FAIL: `{stepId2}` — ...
  - Actual: {...}
- Result file: `results/{host}-{timestamp}.json`

(Lặp lại 1 khối `###` cho mỗi tenant FAIL. Không thêm mục riêng cho tenant PASS.)

## Tenant PASS toàn bộ (chỉ liệt kê gọn, không chi tiết)

{host1}, {host2}, {host3}, ...

## Tenant SKIPPED (không có site riêng / đã sáp nhập)

{host4}, {host5}, ...
```

- Nếu ≥2 tenant FAIL cùng 1 `stepId` với `message` giống/tương tự nhau, được phép thêm 1 mục **"Nhóm lỗi lặp lại"** ngay trên "Chi tiết tenant FAIL", liệt kê các host cùng nhóm + step + lỗi chung — best-effort, không bắt buộc phải phân tích sâu.
- Cuối phản hồi trong chat, vẫn tóm tắt ngắn: "{K}/{N} đã chạy — PASS {X}, FAIL {Y}" + đường dẫn tới file BATCH-REPORT vừa ghi, không cần in lại toàn bộ bảng chi tiết trong chat (đã có trong file).

## TOOLS

Dùng MCP Playwright: `browser_navigate`, `browser_click`, `browser_fill_form` / type, `browser_snapshot` / `browser_evaluate` để assert, `browser_wait_for` chỉ khi cần và vẫn tôn trọng tổng wait ≤5s mỗi bước chuyển trang/mỗi link crawl, `browser_close`.

Bắt đầu chạy ngay với INPUT ở trên. Không hỏi lại.
```

---

## Đối chiếu checklist (`Smoke_Test_Checklist_SGDDT_LangSon.xlsx`)

| Mục checklist | Step tương ứng | Ghi chú |
|---|---|---|
| I. Đăng nhập thành công | 01 | |
| II. Trang chủ/Giới thiệu không 404 | **Không test** | Đã bỏ Step Home/Giới thiệu theo yêu cầu — bản này chỉ tập trung đăng nhập + quản trị |
| II. Cơ cấu tổ chức không 404 | **Không test** | Đã bỏ (trước đây test qua path "Đội ngũ giáo viên") theo yêu cầu |
| II. Rà toàn bộ menu + submenu công khai, không 404/500 | 03 | Giới hạn `CRAWL_MAX_LINKS` link/site để không chạy quá lâu trên >100 tenant |
| II. Widget thời tiết | **Không test** | Widget thời tiết nằm trên trang chủ — đã bỏ cùng Step Home |
| II. Banner/slider chuyển ảnh đúng | **Không test** | Hero banner nằm trên trang chủ — đã bỏ cùng Step Home |
| II. Liên kết ngoài (Bộ GD&ĐT, DVC, SMAS) | 03 (sub-check `externalLinks`) | Chỉ check href hợp lệ, không điều hướng thật (Hard Rule 9) |
| II. Bấm hết link chân trang, không 404 | 04 | |
| III.A Rà toàn bộ menu quản trị + submenu | 06 | |
| III.A Menu đúng theo quyền tài khoản quantri | 01b (`missingMenuItems`/`extraMenuItems`), tiếp tục dò 404/500 ở 06 | 01b đối chiếu với baseline cố định (danh sách đầy đủ menu theo quyền quantri) → tự PASS/FAIL được |
| III.B Xác định đúng theme; nếu MN không có "Tạo thời khóa biểu" và không có menu etest ("Ngân hàng câu hỏi" / "Ngân hàng đề thi") | 05, 07 | Theme MN không hiện module etest trên menu — thấy các mục đó là FAIL 07 |
| III.B Etest / Quản lý đề thi | **08 SKIPPED** trên MN | Không goto `{sub}-etest` vì menu không có; các cấp học khác mới chạy step 08 |
| III.C Tạo mới tin bài đủ trường | 02 | Chỉ check field/nút hiển thị đúng trên form, KHÔNG tạo tin thật (an toàn, không mutate data trên site live) |
| III.D Hướng dẫn sử dụng | 06 (sub-check) | |
| III.E Cấu hình nâng cao mở đúng | 06 (sub-check) | Không đánh giá "khớp theme" tự động |
| III.E Cấu hình giao diện (đổi theme/màu/logo/banner) | **Không test** | Cố ý bỏ qua — mutate giao diện toàn site thật, rủi ro cao trên tenant live (đã xác nhận với người yêu cầu) |
| (Dòng trống, không có nội dung, giữa mục chân trang và mục III) | **Bỏ qua** | Không rõ ý định gốc, người yêu cầu xác nhận bỏ qua |

## Cách dùng nhanh

1. Mở Agent chat, MCP **user-playwright** đã enable.
2. Copy khối prompt trong fence `text` ở trên.
3. Sửa `BASE_URLS` (mỗi dòng `url | CAP_HOC` lấy từ `Tenant.xlsx`), `USERNAME`, `PASSWORD`.
4. Gửi — agent tự đọc `selectors.etp-mamnon.json`, chạy 8 step/site (Login → check menu admin → Admin TinTuc → crawl menu công khai → chân trang → xác định theme → crawl menu Admin → check riêng theo theme; step 08 etest **SKIPPED** trên MN), đóng browser sau mỗi site.
5. Các step có `discoverAtRuntime: true` trong selector file sẽ tự dò ở lần chạy đầu và ghi lại selector — kiểm tra `selectors.etp-mamnon.json` sau lần chạy đầu để xác nhận selector dò được hợp lý trước khi chạy loạt lớn.
6. Xem tiến độ + kết quả tại `results/mn/BATCH-REPORT-{timestamp}.md` — file này tự cập nhật sau mỗi tenant, chỉ nêu chi tiết tenant FAIL, tenant PASS chỉ liệt kê gọn 1 dòng. File JSON riêng từng tenant (`results/{host}-{timestamp}.json`) chỉ được tạo cho tenant FAIL.

---

# Phiên bản rút gọn — 9 step (chạy nhanh thủ công qua Cursor)

Bản dưới đây là bản cũ hơn, đầy đủ cả các step trang công khai trước khi login (Home, Giới thiệu, Tin tức - Sự kiện, Thông báo, Hỏi đáp, Nhân sự) mà bản 8-step ở trên đã cố ý bỏ (xem mục **Đối chiếu checklist**). Dùng bản này khi cần check nhanh 1-2 site thủ công qua Cursor (Agent mode, MCP Playwright), không cần tracking STT/batch report như bản chính.

Copy toàn bộ khối dưới đây vào chat Cursor (Agent mode, MCP Playwright đã bật). Thay phần `INPUT` rồi gửi.

---

```text
Bạn là agent chạy smoke test portal ETP theme Mầm non bằng MCP Playwright.

## INPUT (điền trước khi chạy)

BASE_URLS:   # mỗi site 1 dòng; thêm bao nhiêu cũng được
- https://mndongdang.langson.edu.vn/
- https://mnmaipha.langson.edu.vn/

USERNAME: quantri
PASSWORD: ${ETP_ADMIN_PASSWORD}

SELECTOR_FILE: prompts/etp-mamnon-smoke/selectors.etp-mamnon.json
RESULT_DIR: results/mn

## HARD RULES (bắt buộc)

1. Không hỏi lại người dùng. Không xin thêm quyền / allow / run sau lần đầu. Không chờ xác nhận giữa các step. Tự chạy hết theo checklist.
2. Timeout mỗi lần navigate / chờ selector / chờ redirect = 5000ms. Quá 5s → FAIL step đó ngay.
3. Fail ở bất kỳ step nào → dừng case đó ngay (không chạy step sau), ghi FAIL cho cả case, chuyển sang BASE_URL tiếp theo (nếu còn).
4. Sau mỗi case (PASS hoặc FAIL) phải đóng browser (`browser_close`) để xóa session trước case sau.
5. Empty content hợp lệ (vd. "Chưa có tin tức.", "Chưa có câu hỏi…", "Chưa có hồ sơ nhân sự.", "Không có dữ liệu") = PASS — không coi là lỗi.
6. **Ngoại lệ — hero slider trống = FAIL:** nếu trang chủ hiện `.etp-slideshow-hero-widget.is-empty` / `.etp-slideshow-hero__empty` hoặc text "Chưa có ảnh hero…" (không có ảnh slide) → FAIL step `01_home` ngay. Phải có ít nhất 1 `img` trong hero widget.
7. Lỗi trang = text khớp errorPatterns trong SELECTOR_FILE (404, 500, Internal Server, Page not found, Access Denied, …) hoặc selector assertion không thấy trong 5s; hoặc dính `failIfVisible.homeHeroEmpty`.
8. Không tạo / sửa / xóa dữ liệu nghiệp vụ. Chỉ navigate + login + assert UI.
9. Không ghi PASSWORD vào file result / selector. Result chỉ ghi username + PASS/FAIL.

## SELECTOR SOURCE

- Đọc SELECTOR_FILE trước khi chạy.
- Dùng đúng selector / assertion trong file. Không đoán lại từ ảnh.
- Chỉ ghi đè SELECTOR_FILE nếu selector trong file rõ ràng hỏng trên nhiều site cùng theme; khi đó cập nhật file rồi ghi note trong result.
- Lần chạy sau: luôn đọc SELECTOR_FILE, không discovery lại từ đầu trừ khi file thiếu step.

## ETEST URL

Từ mỗi BASE_URL suy host etest:
- `https://{sub}.{domain}/` → `https://{sub}-etest.{domain}/admin/exams`
- Ví dụ: `https://mndongdang.langson.edu.vn/` → `https://mndongdang-etest.langson.edu.vn/admin/exams`

## WORKFLOW từng BASE_URL

Mở browser mới → chạy tuần tự steps trong SELECTOR_FILE → ghi result → `browser_close`.

### Step 01 — Home
- goto BASE_URL
- Assert trong ≤5s: `body.mamnon-body.mamnon-body--home`, hero widget `.etp-slideshow-hero-widget` / `.mamnon-slideshow-hero-widget` **có ảnh** (ít nhất 1 `img` trong hero).
- **FAIL ngay** nếu thấy: `.etp-slideshow-hero-widget.is-empty`, `.mamnon-slideshow-hero-widget.is-empty`, `.etp-slideshow-hero__empty`, hoặc text "Chưa có ảnh hero — chọn Slide show trong cấu hình widget."
- Thêm: nav `a.etp-nav__link…[href='/gioi-thieu']`, `a.btn-login-icon`, không error text.

### Step 02 — /gioi-thieu
- goto `{BASE}/gioi-thieu`
- Assert: `h1.etp-content-page__title` = "Giới thiệu", crumb `.etp-content-page__crumb`, `h2.etp-about__subtitle`, không error.

### Step 03 — /tin-tuc-su-kien
- goto `{BASE}/tin-tuc-su-kien`
- Assert: title "Tin tức - Sự kiện", crumb, sidebar `h3.etp-most-read-sidebar__title`, và (empty `p.etp-cat-page__empty` HOẶC có list tin), không error.

### Step 04 — /tin-tuc-su-kien/thong-bao
- goto `{BASE}/tin-tuc-su-kien/thong-bao`
- Assert: title "Thông báo", crumb có "Thông báo", empty hoặc list, không error.

### Step 05 — /hoi-dap
- goto `{BASE}/hoi-dap`
- Assert: `h1` "Hỏi đáp", `button.etp-hoidap-btn-send`, `input.etp-hoidap-list-filter__input[name='q']`, empty `p.etp-hoidap-empty__text` hoặc list, không error.

### Step 06 — /chuyen-muc-nhan-su
- goto `{BASE}/chuyen-muc-nhan-su`
- Assert: title "Nhân sự", crumb, empty `p.etp-nhansu-cat__empty` hoặc list, không error.

### Step 07 — Login SSO
- goto `{BASE}/`
- Click `a.btn-login-icon` (≤5s hiện trang auth chứa `auth.qchub.vn`)
- Fill `#LoginInput_UserNameOrEmailAddress` = USERNAME
- Fill `#AuthLoginPassword` = PASSWORD
- Click `button.auth-btn-primary[type='submit']`
- Trong ≤5s phải về BASE home:
  - URL là trang chủ BASE
  - Có `button.etp-topbar__user-trigger`
  - Không còn `a.btn-login-icon`
  - Hero vẫn visible
  - Không error

### Step 08 — Admin TinTuc Create
- goto `{BASE}/Admin/EducationTrainingPortal/TinTuc/Create`
- Assert ≤5s: `.etp-editorial-edit-title` = "Thêm tin tức", nút submit "Tạo tin", `#title`, chuyên mục toggle/search, `#EtpArticleBodyPart_Summary_Html`, `#EtpTinTucBodyPart_NoiDung_Html`, `#anhDaiDien` / label, `#tinNoiBat`, `#tinTieuDiem`, `#dongBoTinTuc`, `#trangThaiHienThi`, `#yeuCauDangNhap`, `#ngayGhimDisplay`, `#ngayXuatBanDisplay`, `#ngayHetHanDisplay`, `#etp-tintuc-source-search`, không error.

### Step 09 — Etest exams
- Theme Mầm non: **SKIPPED** — menu admin không hiển thị «Ngân hàng câu hỏi» / module etest. Không goto ETEST_URL.
- Theme khác MN: goto ETEST_URL suy từ BASE; assert ≤5s: document title chứa "Quản lý đề thi", text "Danh sách đề thi", `.ant-table`, `input.ant-input[placeholder='Tìm kiếm đề thi']`, button text "Tạo đề thi", text username (vd. quantri), không error trang.

## RESULT FILE

Sau mỗi BASE_URL ghi 1 file JSON vào RESULT_DIR:

`results/mn/{host}-{yyyyMMdd-HHmmss}.json`

Schema:
```json
{
  "baseUrl": "",
  "etestUrl": "",
  "username": "",
  "startedAt": "",
  "finishedAt": "",
  "status": "PASS|FAIL",
  "failedStepId": null,
  "failedStepName": null,
  "error": null,
  "steps": [
    {
      "id": "01_home",
      "name": "",
      "status": "PASS|FAIL|SKIPPED",
      "durationMs": 0,
      "url": "",
      "message": ""
    }
  ]
}
```

- Step chưa chạy sau fail = `SKIPPED`.
- Cuối cùng in bảng tóm tắt tất cả BASE_URL: host | PASS/FAIL | failedStep | result file path.
- Luôn `browser_close` trước khi kết thúc (kể cả khi fail).

## TOOLS

Dùng MCP Playwright: `browser_navigate`, `browser_click`, `browser_fill_form` / type, `browser_snapshot` / `browser_evaluate` để assert, `browser_wait_for` chỉ khi cần và vẫn tôn trọng tổng wait ≤5s mỗi bước chuyển trang, `browser_close`.

Bắt đầu chạy ngay với INPUT ở trên. Không hỏi lại.
```

---

### Cách dùng nhanh (bản 9 step)

1. Mở Agent chat, MCP **user-playwright** đã enable.
2. Copy khối prompt trong fence `text` ở trên.
3. Sửa `BASE_URLS`, `USERNAME`, `PASSWORD`.
4. Gửi — agent tự đọc `selectors.etp-mamnon.json`, chạy, ghi `results/`, đóng browser.
