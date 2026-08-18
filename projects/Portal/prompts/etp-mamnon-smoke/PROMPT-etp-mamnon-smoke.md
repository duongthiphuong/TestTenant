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

## LINK PHẢI BỊ CHẶN (theme Mầm non)

Theme MN **KHÔNG có** chức năng `Thời khóa biểu` và `Ngân hàng đề thi & câu hỏi` — không trên menu, và link cũng không truy cập được. 3 URL sau **vào được URL nào cũng là FAIL**:

| URL | Chức năng | Step |
|---|---|---|
| `{BASE}/Admin/EducationTrainingPortal/Schedule` | Thời khóa biểu (admin) | 07b |
| `{BASE}/Admin/ThirdParty/Launch/ngan-hang-de-thi` | Launcher phía portal → etest exams | 08b |
| `{BASE}/Admin/ThirdParty/Launch/ngan-hang-cau-hoi` | Launcher phía portal → etest questions | 08b |
| `https://{sub}-etest.{domain}/admin/questions` | Ngân hàng câu hỏi (app etest) | 08b |
| `https://{sub}-etest.{domain}/admin/exams` | Ngân hàng đề thi (app etest) | 08b |

**Vì sao phải check cả 2 launcher phía portal:** ẩn mục khỏi menu là chưa đủ — 2 URL `/Admin/ThirdParty/Launch/...` là lối vào thật mà mục menu trỏ tới (dò được trên mn1010, ghi trong `selectors.etp-mamnon.json` → `variableExtraGroupsSeen`). Gõ thẳng URL mà vẫn vào được thì vẫn là FAIL.

Suy host etest: `https://{sub}.{domain}/` → `https://{sub}-etest.{domain}` (vd `https://mndongdang.langson.edu.vn/` → `https://mndongdang-etest.langson.edu.vn`).

⛔ **KHÔNG** dùng trang công khai `{BASE}/thoi-khoa-bieu` cho check này — đó là trang công khai riêng (trên MN đã trả 404 sẵn), không phải chức năng admin.

### Kết luận khi thăm dò link (dùng chung cho 07b, 08b, và 09b của bản legacy)

QA chốt 2026-08-17: **403 hoặc 404 là OK**. Kiểu chặn khác vẫn tính PASS (không vào được là đạt yêu cầu) nhưng **phải ghi rõ lỗi gì** — không được ghi chung chung "bị chặn".

| Quan sát | Kết luận | Ghi vào result |
|---|---|---|
| **Vào được** (thấy UI thật của chức năng) | **FAIL** | `accessible: true` + `signals` |
| HTTP **403** / **404** | **PASS** — chặn đúng kiểu mong đợi | `blockExpected: true`, `blockKind: "http_403"`/`"http_404"` |
| Chặn kiểu khác: redirect về login, HTTP 5xx, status lạ, timeout, lỗi mạng | **PASS**, nhưng **phải nêu đúng hiện tượng** | `blockExpected: false` + `blockKind` + `message` nêu rõ mã HTTP thật, URL cuối, text lỗi |

- `blockKind` dùng các giá trị: `http_403`, `http_404`, `redirect_login`, `http_<mã>` (5xx hoặc mã khác), `http_<mã>_khong_thay_ui` (status 2xx/3xx nhưng không thấy UI chức năng), `timeout_hoac_loi_mang`, `unknown`.
- Luôn ghi `httpStatus` + `finalUrl` **kể cả khi PASS**.
- Mọi probe có `blockExpected: false` phải được nêu trong `message` tóm tắt của step (tiền tố `⚠`) để đọc nhanh trong BATCH REPORT mà không cần mở `probes`.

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
- Nếu step này FAIL, các step 02→07 (yêu cầu đăng nhập) tự động `SKIPPED` (không thể test admin khi chưa login). Step 08 có 2 phần: **08a** (đọc menu admin) cần login → `SKIPPED`; **08b** (thử truy cập link etest) vẫn chạy độc lập (Hard Rule 3).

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
- **Ngoại lệ — mục thừa KHÔNG vô hại:** nhóm edtech (`Ngân hàng đề thi & câu hỏi` + 2 mục con `Ngân hàng đề thi`, `Ngân hàng câu hỏi`) và `Thời khóa biểu` là **mục CẤM** trên theme Mầm non. Vẫn ghi vào `extraMenuItems` để có dấu vết, nhưng PASS/FAIL do **Step 08** (edtech) và **Step 07** (thời khóa biểu) quyết định — tuyệt đối không được coi là "site có thêm module riêng" rồi bỏ qua.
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

### Step 07 — Check phủ định Thời khóa biểu (menu + link admin)

> **Luật gốc cho 2 step phủ định 07 & 08 (QA chốt 2026-08-17):** theme **Mầm non KHÔNG có** chức năng **Tạo thời khóa biểu** và **Ngân hàng câu hỏi** — *không có trên menu, và cũng không truy cập được bằng link*. **Các theme còn lại (TH/THCS/THPT) VẪN PHẢI CÓ** 2 chức năng này → chạy `PROMPT-etp-smoke.md` cho các cấp đó, ở đó 2 module này nằm trong baseline bắt buộc.

| | Mầm non (prompt này) | TH / THCS / THPT (`PROMPT-etp-smoke.md`) |
|---|---|---|
| Thời khóa biểu | Không có menu + link chặn (07) | Có, 9 mục con trong baseline |
| Ngân hàng đề thi & câu hỏi | Không có menu + link chặn (08) | Có, click "Ngân hàng câu hỏi" phải vào được |

**07a — Menu admin không chứa Thời khóa biểu**
- Điều kiện: chỉ chạy nếu Step 01 (Login) PASS. Step 01 FAIL → 07a `SKIPPED`.
- goto `{BASE}/Admin`, đọc **`innerText` cả khối `aside`** (không chỉ `aside a[href]` — nhóm cha có thể không phải thẻ `<a>`).
- Assert **KHÔNG** xuất hiện chuỗi `Thời khóa biểu` — so khớp **chứa**, không phân biệt hoa/thường, bỏ qua khác biệt khoảng trắng. Thấy → FAIL, ghi `forbiddenMenuItemsFound`.
- Chỉ **đọc** label, KHÔNG click (Hard Rule 7).
- ⚠️ Trước đây rule này khớp đúng chuỗi `"Tạo thời khóa biểu"` — **sai**, vì menu thật là nhóm cha `Thời khóa biểu` kèm 9 mục con (`Năm học`, `Học kỳ`, `Lớp học`, `Chương trình học`, `Phân công giảng dạy`, `Ràng buộc`, `Tổ hợp (HS nhiều lớp)`, `Cấu hình dữ liệu`, và 1 mục con cũng tên `Thời khóa biểu`) — xem baseline trong `PROMPT-etp-smoke.md`. Không có mục nào tên "Tạo thời khóa biểu", nên assert cũ **luôn PASS oan**.

**07b — Link admin Thời khóa biểu không truy cập được**
- goto `{BASE}/Admin/EducationTrainingPortal/Schedule` (path xác nhận từ `Portal/results/thpt-ththcs/90-thptchilang...json`), timeout 5s. Chạy độc lập, không phụ thuộc Step 01.
- **FAIL nếu vào được**, tức: không có text lỗi khớp `errorPatterns`, **và** không bị đá về `auth.qchub.vn`/trang login, **và** trang có nhắc "Thời khóa biểu" kèm UI thật (`.ant-table` / `table` / `form`). Ghi `accessible: true` + `signals`.
- Nếu bị chặn → phân loại theo bảng **Kết luận khi thăm dò link** ở đầu prompt: 403/404 = PASS sạch; kiểu khác = PASS nhưng phải ghi rõ `blockKind` + `message`.
- ⛔ **KHÔNG** dùng trang công khai `{BASE}/thoi-khoa-bieu` cho check này. Đó là trang công khai riêng, trên tenant MN đã trả **404** sẵn (xác nhận `Portal/results/mn/mnbacla.langson.edu.vn-20260728-071810.json`) và được step 03 crawl. Step 07 chỉ nói về **chức năng admin**.

- **Step 07 FAIL nếu 07a FAIL HOẶC 07b FAIL.** Theme khác MN → `SKIPPED` (rule phủ định không áp dụng).

### Step 08 — Check phủ định edtech (menu + link etest)

Theme Mầm non **KHÔNG được có module thi cử/edtech** — module này chỉ dành cho TH/THCS/THPT. Step này kiểm tra cả 2 mặt: menu không có lối vào, **và** link cũng không truy cập được.

(Step id trong result vẫn giữ `08_etest_exams` để các file result cũ trong `results/mn/` map đúng tên step.)

**08a — Menu admin không chứa nhóm edtech**
- Điều kiện: chỉ chạy nếu Step 01 (Login) PASS. Step 01 FAIL → phần 08a `SKIPPED`.
- goto `{BASE}/Admin`, đọc **toàn bộ text của sidebar** (`innerText` cả khối `aside`, KHÔNG chỉ `aside a[href]`) — vì nhóm cha `Ngân hàng đề thi & câu hỏi` có thể không phải thẻ `<a>`, dùng selector anchor sẽ bỏ sót nhóm cha.
- Assert **KHÔNG** xuất hiện chuỗi nào sau đây (so khớp **chứa**, không phân biệt hoa/thường, bỏ qua khác biệt khoảng trắng): `Ngân hàng đề thi & câu hỏi` (nhóm cha), `Ngân hàng đề thi`, `Ngân hàng câu hỏi` (2 mục con).
- Chỉ **đọc** label qua DOM `textContent`/`innerText` — **KHÔNG click, KHÔNG điều hướng** vào các mục này (Hard Rule 7).
- Thấy ≥1 chuỗi → FAIL, ghi đủ vào `forbiddenMenuItemsFound`.

**08b — Link etest KHÔNG truy cập được**
- Thử **cả 4 URL** ở mục **LINK PHẢI BỊ CHẶN** thuộc step 08b, timeout 5s mỗi URL. Chạy **độc lập**, không phụ thuộc Step 01 (Hard Rule 3): 2 launcher phía portal `{BASE}/Admin/ThirdParty/Launch/ngan-hang-{de-thi,cau-hoi}` + 2 route app etest `/admin/questions`, `/admin/exams`.
- Vào được **bất kỳ** URL nào → 08b FAIL.
- ⏱ App etest là **SPA (React)** — HTML shell trả HTTP 200 rồi UI mới render bằng JS. **Chờ tối thiểu 1500ms** sau `domcontentloaded` trước khi đọc DOM. Chờ ngắn hơn sẽ không thấy UI → kết luận "bị chặn" **SAI**, biến FAIL thành PASS oan. (Xác nhận 2026-08-17: `fetch` tĩnh vào `mncaolocph1-etest/admin/{questions,exams}` trả **200** với body **không chứa UI nào**.)
- Nếu Step 01 login FAIL, 2 launcher portal sẽ redirect về login → `blockKind: redirect_login`, gắn cờ ⚠ cần review (không phải bằng chứng đã chặn thật).
- **FAIL nếu vào được trang quản lý đề thi**, tức thấy bất kỳ dấu hiệu truy cập thành công: document title chứa "Quản lý đề thi", text "Danh sách đề thi", `.ant-table`, `input.ant-input[placeholder='Tìm kiếm đề thi']`, hoặc text "Tạo đề thi". Ghi `accessible: true` + đủ dấu hiệu vào `signals` của route đó.
  - Trang lỗi `"Không đăng nhập được"` của app etest **KHÔNG** tính là vào được (đã gặp trên nhiều tenant THCS — xem `Portal/results/thcs/BATCH-REPORT-20260731-115135.md`).
- Nếu bị chặn → phân loại theo bảng **Kết luận khi thăm dò link** ở đầu prompt: 403/404 = PASS sạch; kiểu khác = PASS nhưng phải ghi rõ `blockKind` + `message`.
- Ghi từng route vào `linkCheck.probes` (`url`, `httpStatus`, `finalUrl`, `accessible`, `signals`, `blockExpected`, `blockKind`) — **luôn ghi status + URL cuối thật quan sát được, kể cả khi PASS**, để đối chiếu về sau.

- **Step 08 FAIL nếu 08a FAIL HOẶC 08b FAIL.**

> **Mâu thuẫn cần dev/BA chốt (chưa giải quyết):** trong `Portal/verify/mn/` có 2 kết luận ngược nhau trên cùng cấp học MN —
> `12-mnquockhanh-20260803-114000.json` ghi *"theme Mầm non KHÔNG được phép hiển thị nhóm menu thi cử/edtech trong sidebar admin, chỉ dành cho TH/THCS/THPT"* → `STILL_BUG`;
> còn `84-mncaolocph1-20260803-103353.json` ghi claim *"Không đăng nhập được edtech"* là `FIXED` vì **vào được** `mncaolocph1-etest.../admin/exams` với sidebar EdTech đầy đủ (gồm cả "Ngân hàng câu hỏi").
> Step 08 bản này thực thi theo hướng **chặn cả menu lẫn link** (quyết định của QA 2026-08-17). Hệ quả: kết luận `ALL_FIXED` của STT 84 cần xem lại — theo rule mới, tenant đó FAIL ở 08b.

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
      "adminMenuItemsFull": [],
      "menuCheck": {
        "status": "PASS|FAIL|SKIPPED",
        "forbiddenMenuItemsFound": []
      },
      "linkCheck": {
        "status": "PASS|FAIL",
        "url": "",
        "httpStatus": 0,
        "finalUrl": "",
        "accessible": false,
        "signals": {},
        "etestAccessible": false,
        "probes": [
          { "url": "", "httpStatus": 0, "finalUrl": "", "accessible": false, "signals": {} }
        ]
      }
    }
  ]
}
```
(Các field `checkedLinks`/`externalLinks`/`adminMenuItems`/`missingMenuItems`/`extraMenuItems`/`adminMenuItemsFull` chỉ xuất hiện ở step liên quan, không cần điền rỗng ở step khác. Hai field `menuCheck`/`linkCheck` chỉ xuất hiện ở 2 step phủ định `07_theme_specific_check` và `08_etest_exams` — step 07 dùng `linkCheck` 1 URL (`url`/`httpStatus`/`accessible`/`signals`), step 08 dùng `linkCheck.probes` vì thử 2 route.)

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
| III.B Xác định đúng theme | 05 | |
| III.B Theme MN: menu admin không có "Thời khóa biểu" | 07a | So khớp **chứa** trên `innerText` cả sidebar (menu thật là nhóm cha + 9 mục con; không có mục nào tên "Tạo thời khóa biểu") |
| III.B Theme MN: link admin Thời khóa biểu không truy cập được | 07b | goto `{BASE}/Admin/EducationTrainingPortal/Schedule` — vào được = FAIL. **Không** dùng trang công khai `/thoi-khoa-bieu` |
| III.B Theme MN: menu admin không có nhóm "Ngân hàng đề thi & câu hỏi" | 08a | Đọc `innerText` cả sidebar để bắt được cả nhóm cha; chỉ đọc label, không click |
| III.B Theme MN: link etest không truy cập được | 08b | goto cả `{sub}-etest.{domain}/admin/questions` và `/admin/exams` — vào được route nào = FAIL |
| (TH/THCS/THPT: 2 module trên **PHẢI CÓ**) | — | Không thuộc prompt này — dùng `PROMPT-etp-smoke.md`, ở đó chúng nằm trong baseline bắt buộc |
| Mã lỗi mong đợi khi chặn (403 / 404 / redirect?) | **BLOCKED — cần dev/BA chốt** | Spec chưa ghi → 07b/08b chỉ FAIL khi có bằng chứng dương là vào được (Luật 2) |
| III.C Tạo mới tin bài đủ trường | 02 | Chỉ check field/nút hiển thị đúng trên form, KHÔNG tạo tin thật (an toàn, không mutate data trên site live) |
| III.D Hướng dẫn sử dụng | 06 (sub-check) | |
| III.E Cấu hình nâng cao mở đúng | 06 (sub-check) | Không đánh giá "khớp theme" tự động |
| III.E Cấu hình giao diện (đổi theme/màu/logo/banner) | **Không test** | Cố ý bỏ qua — mutate giao diện toàn site thật, rủi ro cao trên tenant live (đã xác nhận với người yêu cầu) |
| (Dòng trống, không có nội dung, giữa mục chân trang và mục III) | **Bỏ qua** | Không rõ ý định gốc, người yêu cầu xác nhận bỏ qua |

## Cách dùng nhanh

1. Mở Agent chat, MCP **user-playwright** đã enable.
2. Copy khối prompt trong fence `text` ở trên.
3. Sửa `BASE_URLS` (mỗi dòng `url | CAP_HOC` lấy từ `Tenant.xlsx`), `USERNAME`, `PASSWORD`.
4. Gửi — agent tự đọc `selectors.etp-mamnon.json`, chạy 8 step/site (Login → check menu admin → Admin TinTuc → crawl menu công khai → chân trang → xác định theme → crawl menu Admin → **check phủ định Thời khóa biểu: menu + link admin** → **check phủ định edtech: menu + link etest**), đóng browser sau mỗi site.
5. Các step có `discoverAtRuntime: true` trong selector file sẽ tự dò ở lần chạy đầu và ghi lại selector — kiểm tra `selectors.etp-mamnon.json` sau lần chạy đầu để xác nhận selector dò được hợp lý trước khi chạy loạt lớn.
6. Xem tiến độ + kết quả tại `results/mn/BATCH-REPORT-{timestamp}.md` — file này tự cập nhật sau mỗi tenant, chỉ nêu chi tiết tenant FAIL, tenant PASS chỉ liệt kê gọn 1 dòng. File JSON riêng từng tenant (`results/{host}-{timestamp}.json`) chỉ được tạo cho tenant FAIL.

---

# Phiên bản rút gọn — 9 step (chạy nhanh thủ công qua Cursor)

Bản dưới đây là bản cũ hơn, đầy đủ cả các step trang công khai trước khi login (Home, Giới thiệu, Tin tức - Sự kiện, Thông báo, Hỏi đáp, Nhân sự) mà bản 8-step ở trên đã cố ý bỏ (xem mục **Đối chiếu checklist**). Dùng bản này khi cần check nhanh 1-2 site thủ công qua Cursor (Agent mode, MCP Playwright), không cần tracking STT/batch report như bản chính.

> **Đã đồng bộ luật phủ định 2026-08-17.** Step 09 trước đây assert etest **phải hoạt động** — ngược luật. Nay Step 09 là **check phủ định** giống Step 07+08 của bản chính: theme MN không có `Thời khóa biểu` và `Ngân hàng đề thi & câu hỏi` trên menu, và cả 3 link admin/etest đều không truy cập được. Bản legacy gộp cả 2 module vào 1 step (giữ đúng 9 step) vì nó không có step đối chiếu baseline menu riêng.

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

## LINK PHẢI BỊ CHẶN (theme Mầm non)

Theme MN **KHÔNG có** chức năng `Thời khóa biểu` và `Ngân hàng đề thi & câu hỏi` — không trên menu, và link cũng không truy cập được. Step 09 kiểm tra **5 URL** sau, **vào được URL nào cũng là FAIL**:

- `{BASE}/Admin/EducationTrainingPortal/Schedule` — Thời khóa biểu (admin)
- `{BASE}/Admin/ThirdParty/Launch/ngan-hang-de-thi` — launcher phía portal → etest exams
- `{BASE}/Admin/ThirdParty/Launch/ngan-hang-cau-hoi` — launcher phía portal → etest questions
- `https://{sub}-etest.{domain}/admin/questions` — Ngân hàng câu hỏi (app etest)
- `https://{sub}-etest.{domain}/admin/exams` — Ngân hàng đề thi (app etest)

Ẩn mục khỏi menu là chưa đủ — 2 URL `/Admin/ThirdParty/Launch/...` là lối vào thật mà mục menu trỏ tới; gõ thẳng URL mà vẫn vào được thì vẫn FAIL.

⏱ App etest là **SPA (React)**: HTML shell trả 200 rồi UI mới render bằng JS → **chờ tối thiểu 1500ms** sau khi trang load trước khi đọc DOM, nếu không sẽ kết luận "bị chặn" sai.

Suy host etest: `https://{sub}.{domain}/` → `https://{sub}-etest.{domain}` (vd `https://mndongdang.langson.edu.vn/` → `https://mndongdang-etest.langson.edu.vn`).

⛔ **KHÔNG** dùng trang công khai `{BASE}/thoi-khoa-bieu` cho check này — đó là trang công khai riêng, không phải chức năng admin.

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

### Step 09 — Check phủ định MN (Thời khóa biểu + Ngân hàng đề thi & câu hỏi)

Ghi result với `id: "09_mn_negative_check"`. Gộp cả 2 module vào 1 step. **FAIL nếu 09a HOẶC 09b FAIL.**

**09a — Menu admin không chứa 2 module này**
- goto `{BASE}/Admin`, đọc **`innerText` cả khối `aside`** (không chỉ `aside a[href]` — nhóm cha có thể không phải thẻ `<a>`, dùng selector anchor sẽ bỏ sót nhóm cha).
- Assert **KHÔNG** xuất hiện chuỗi nào sau đây (so khớp **chứa**, không phân biệt hoa/thường, bỏ qua khác biệt khoảng trắng): `Thời khóa biểu`, `Ngân hàng đề thi & câu hỏi`, `Ngân hàng đề thi`, `Ngân hàng câu hỏi`.
- Chỉ **đọc** label — KHÔNG click vào các mục này (Hard Rule 8).
- Thấy ≥1 chuỗi → FAIL, ghi đủ vào `forbiddenMenuItemsFound`.

**09b — Cả 5 link đều không truy cập được**
- Lần lượt goto 5 URL ở mục **LINK PHẢI BỊ CHẶN** (timeout 5s mỗi URL, chờ ≥1500ms trước khi đọc DOM với 4 URL liên quan etest).
- **FAIL nếu vào được URL nào**, tức: không có text lỗi khớp `errorPatterns`, **và** không bị đá về `auth.qchub.vn`/trang login, **và** trang có UI thật của chức năng đó:
  - `/Admin/.../Schedule`: trang nhắc "Thời khóa biểu" kèm `.ant-table` / `table` / `form`
  - etest `/admin/questions` · `/admin/exams`: title chứa "Quản lý đề thi", text "Danh sách đề thi", `.ant-table`, `input.ant-input[placeholder='Tìm kiếm đề thi']`, hoặc text "Tạo đề thi"
- Trang lỗi `"Không đăng nhập được"` của app etest **KHÔNG** tính là vào được.
- Nếu bị chặn → phân loại theo bảng **Kết luận khi thăm dò link** (mục `## LINK PHẢI BỊ CHẶN` của bản chính, áp dụng y nguyên cho bản legacy): 403/404 = PASS sạch; kiểu khác = PASS nhưng phải ghi rõ `blockKind` + `message` nêu đúng mã HTTP thật / URL cuối / text lỗi.
- **Luôn ghi `httpStatus` + URL cuối của cả 3 URL, kể cả khi PASS**, vào `probes` của step.

> Bản này chỉ dùng cho theme **Mầm non**. TH/THCS/THPT **VẪN PHẢI CÓ** 2 module trên → dùng `PROMPT-etp-smoke.md`, đừng chạy bản này.

## RESULT FILE

Sau mỗi BASE_URL ghi 1 file JSON vào RESULT_DIR:

`results/mn/{host}-{yyyyMMdd-HHmmss}.json`

Schema:
```json
{
  "baseUrl": "",
  "etestHost": "",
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
      "message": "",
      "forbiddenMenuItemsFound": [],
      "probes": [
        { "url": "", "httpStatus": 0, "finalUrl": "", "accessible": false, "signals": {} }
      ]
    }
  ]
}
```

(Hai field `forbiddenMenuItemsFound`/`probes` chỉ xuất hiện ở step `09_mn_negative_check`.)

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
5. ⚠️ Chỉ chạy trên tenant **Mầm non**. Step 09 là check **phủ định** (2 module phải KHÔNG có) — chạy nó trên tenant TH/THCS/THPT sẽ FAIL sai hàng loạt, vì ở các cấp đó 2 module này là bắt buộc phải có. Cấp khác dùng `PROMPT-etp-smoke.md`.
