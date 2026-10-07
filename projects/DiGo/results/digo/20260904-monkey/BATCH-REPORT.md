# Báo cáo kiểm thử — DiGo · Monkey / structural-exploratory (tenant Thất Khê)

## Dấu vân tay môi trường (`E-02`)

| | |
|---|---|
| URL đã bắn vào | `https://digital-gov.ddns.net` — title "DigitalGov · Thôn bản số", OIDC client `DigitalGov_Client` |
| **Tenant** | **Thất Khê** — xác nhận **từ OIDC access_token** (`tenantid = 3a237822-d031-ad4c-1fff-f80100b5de61`) **sau** đăng nhập, KHÔNG tin ô "Đơn vị" trên màn login (xem **F-01**). Tenant test sạch, seed 2026-09-03. KHÔNG chạm Hữu Lễ / Chi Lăng (dữ liệu thật `D-03`). |
| Tài khoản | `xa_admin_A` = **nguyenvanhung** (role `QUAN_TRI` — Quản trị xã) · `thon_A` = **dangthinhung.pohang** (role `CAN_BO_THON`). Cả hai seed Thất Khê, mật khẩu = convention seed. **KHÔNG dùng `admin`** — xem F-01. |
| Nguồn | không theo bộ 76 TC — lượt **monkey** theo yêu cầu user ("monkey test digo"). Charter gần: `testcases/wave1-core/charters_digo-wave1_20260822.md` (ET-01/02/03). |
| Công cụ | `testcases/_monkey-ui.mjs` — Playwright headless, chromium. Raw: `monkey-ui.json`. |
| Thời điểm | 2026-09-04 ~11:11–11:13 (giờ VN) · Run ID `20260904-monkey` · env `prod` |
| Commit sản phẩm | n/a |

## Cổng trước batch

- **E-01a dụng cụ đo:** ĐẠT — `node shared/measurement-integrity/selftest.js` → **29 đạt, 0 hỏng**.
- **E-02 đúng hệ:** **LƯỢT 1 KHÔNG ĐẠT** — script bản đầu đăng nhập `admin` → phiên rơi vào tenant
  **Hữu Lễ** (dữ liệu thật) dù ý định là Thất Khê. Batch bị **DỪNG**, điều tra → **F-01**.
  **LƯỢT 2 ĐẠT** — đổi sang account seed tên riêng + cổng token cứng sau login:
  `nguyenvanhung` và `dangthinhung.pohang` đều cho `token.tenantid` = Thất Khê, không lệch.
- **Canary nghiệp vụ:** ĐẠT — `/admin` render (dashboard mock), sidebar "UBND xã Thất Khê", badge `QUAN_TRI`.
- Lane: **et / monkey** (nav fuzz + input fuzz benign + click an-toàn). security 0 · perf 0 · api 0 (`D-03`).
- **Mutation: KHÔNG** — lượt monkey chỉ nav + fuzz-fill-rồi-reload + click (blocklist verb ghi/xoá).
  Không tạo bản ghi nào. **`SKIP_CLEANUP`** theo yêu cầu user 2026-09-04 ("để dữ liệu trên đấy để tôi xem")
  — không có gì để dọn.

## Kết quả tổng

**25 route đi qua** (bề mặt vai Quản trị xã) · **1 CRASH** (L-01) · **0 bug sản phẩm mới từ fuzz** ·
**RBAC Cán bộ thôn 4/4 chặn đúng** · 2 màn MOCK · fuzz benign không phá vỡ render màn nào.

`PASS/FAIL` không áp cho lượt monkey (không chấm cứng) — ghi quan sát.

---

## F-01 · 🔴 Ô "Đơn vị / Organization" lúc đăng nhập KHÔNG được tôn trọng cho username `admin` — phiên rơi vào tenant không xác định

**Phát hiện thế nào:** script monkey bản đầu đăng nhập `admin` / mật khẩu convention, ô "Đơn vị"
để rơi vào mặc định (context mới, UI tiếng Việt, selector script không khớp nhãn) → **sidebar hiện
"UBND xã Hữu Lễ"** suốt lượt chạy (screenshot `evidence/` lượt cũ: `01-Bảng-điều-hành.png`,
`04-Giao-nhiệm-vụ.png`, `06-Lịch-công-tác.png` — đã thay bằng lượt 2, còn trong git history nếu cần).
Hữu Lễ = tenant **có dữ liệu thật** (`D-03`).

**Điều tra (MCP Playwright, 2026-09-04 ~11:00–11:08, đăng nhập/đăng xuất lặp, clear cookie giữa các lần):**

| # | user + Đơn vị chọn lúc login | `__tenant` cookie | `token.tenantid` | `token.email` | Sidebar hiển thị |
|---|---|---|---|---|---|
| a | `admin` + Thất Khê | Thất Khê `…822-d031…` | — | — | UBND xã Thất Khê |
| **b** | `admin` + **Hữu Lễ** (chọn tường minh) | Hữu Lễ `…79d-8cf3…` | **Thất Khê `…822-d031…`** | **thatkhe@gmail.com** | **UBND xã Thất Khê** |
| c | `admin` + (không chọn — mặc định Host) | (none) | — | — | UBND xã Thất Khê (5 đơn vị) |
| d | `admin` + Thất Khê | Thất Khê | Thất Khê | thatkhe@gmail.com | UBND xã Thất Khê |
| — | **script lượt 1** (không chọn được Đơn vị) | — | — | — | **UBND xã Hữu Lễ** ← rơi nhầm |
| e | `nguyenvanhung` + **Hữu Lễ** | — | — | — | **"Invalid username or password!"** |
| f | `nguyenvanhung` + Thất Khê | Thất Khê | Thất Khê | nguyenvanhung@digitalgov.local (role QUAN_TRI) | UBND xã Thất Khê |

**Quan sát rút ra:**
- Dòng **b**: ô Đơn vị = Hữu Lễ → `__tenant` cookie ĐÚNG là Hữu Lễ, **nhưng danh tính xác thực ra là
  `admin` của Thất Khê** (`thatkhe@gmail.com`). Ô Đơn vị đặt cookie nhưng bước xác thực **bỏ qua nó**.
- Script lượt 1 vs MCP dòng c: **cùng đường (không chọn Đơn vị) mà ra khác tenant** (Hữu Lễ vs Thất Khê)
  — kết quả **không xác định**, phụ thuộc thời điểm / trạng thái phía server.
- Dòng **e/f**: account seed **tên riêng** (`nguyenvanhung`…) xử lý ĐÚNG — chọn sai xã → chặn sạch
  ("Invalid username or password"), chọn đúng xã → token + role khớp. Vấn đề **chỉ ở username `admin`**.

**Nghi nguyên nhân (CHƯA xác nhận — cần Dev/log server, `K-01`):** username `admin` tồn tại thành
**user riêng ở Host + mỗi tenant** (`huule@gov.local`, `thatkhe@gmail.com`, + Host), nhiều khả năng
**dùng chung mật khẩu seed** `xem account.md`. Password grant của OpenIddict/ABP phân giải `admin` **không
chặt theo `__tenant`** mà ô Đơn vị đặt. Không tự kết luận cơ chế.

**Ảnh hưởng:**
- **`E-02`** — không được tin ô "Đơn vị" đặt bạn vào đúng tenant. **Mọi lượt DiGo (thủ công hoặc
  automation) dùng `admin` phải verify tenant từ token/sidebar sau login**, không tin lựa chọn dropdown.
- **`D-03`** — rủi ro thật: đo / mutate nhầm Hữu Lễ / Chi Lăng (dữ liệu thật) khi ý định là Thất Khê.
  Lượt script 1 đã rơi vào Hữu Lễ (chỉ đọc, **không ghi gì** — xem "Không có tác động ghi" bên dưới).
- **`Q-DIGO-04` / `Q-DIGO-24`** — trả lời một phần "admin là 1 user hay nhiều" → **nhiều** (một `admin`
  mỗi tenant + Host, dùng chung username/mật khẩu).

**Không có tác động ghi trong lượt script 1 (Hữu Lễ):** monkey không submit form nào (fuzz-fill →
`page.reload()`; click có blocklist verb ghi/phát hành/xoá; đa số input bị timeout fill). Log chỉ có
`NAV`. Màn "Giao nhiệm vụ" Hữu Lễ **rỗng** (khớp Q-DIGO-24 — Hữu Lễ đã bị làm rỗng). Phơi nhiễm đọc tối thiểu.

**→ `pending/` Q-DIGO-28.** QA quyết định có nâng lên `BUG-LIST` không (cổng `H-02`) — hiện đang lẫn
với câu hỏi thiết kế "admin có phải login đa tenant hợp lệ không" (Q-DIGO-04).

**Bằng chứng:** `evidence/ENV-GATE` không sinh (lượt 2 pass); bảng trên dựng từ MCP session; token
decode trong hội thoại QA 2026-09-04. `monkey-ui.json` → 2× finding `ENV-GATE` (lượt 2, đều Thất Khê).

---

## F-02 · L-01 recheck — Màn "Lịch trực" VẪN crash trắng hoàn toàn

- **URL:** `/admin/commune/incidents/duty` (menu Sự cố → Lịch trực).
- **Actual:** `<main>` **len = 0**, screenshot `evidence/09-Lịch trực.png` + `evidence/crash__L-ch-tr-c.png`
  + `evidence/L01-lichtruc-recheck.png` — **trắng toàn trang**, cả sidebar/header cũng mất (React sập cả cây).
- **Tái hiện 2/2** lượt này (click menu + nav URL thẳng), vai **Quản trị xã** trên tenant Thất Khê.
- Đây là **BUG L-01** (`defects/BUG-LIST.md`). Tổng hợp các lần xác nhận: **27/8 ×3 · 3/9 ×2 · 4/9 ×2**
  — nay thêm vai QUAN_TRI (trước chỉ thử vai admin/xã). **>1 tuần chưa fix.**
- Chuỗi console `object is not iterable … DocumentWorkspace.module … useMemo` đã có trong BUG-LIST từ
  27/8; lượt này script không bắt được chuỗi (thiếu `page.on('pageerror')` — cải tiến lần sau), nhưng
  triệu chứng blank-screen y hệt.

---

## F-03 · Màn "Cấu hình" (`/admin/settings`) là MOCK

- Banner **"Giao diện mô phỏng — chưa nối API. Dữ liệu trên trang này là dữ liệu mẫu."**
  (`evidence/26-Cấu hình.png`).
- **Chưa được ghi nhận là mock trước đây.** Bổ sung vào họ `Q-DIGO-23` (các màn mock: Dashboard,
  Bản đồ địa bàn, Phản ánh của dân, Đóng góp minh bạch, **+ Cấu hình**).
- "Bản đồ địa bàn" (`/admin/map`) vẫn mock (đã biết — `evidence/02-Bản đồ địa bàn.png`).

---

## F-04 · `/admin/org-units` — 2× lỗi `403` console + `GET /Error?httpStatusCode=403` (vai Quản trị xã)

- Vai `QUAN_TRI` mở "Quản lý đơn vị" → **trang render đủ 5 đơn vị** (`evidence/22-Quản lý đơn vị.png`),
  **nhưng** console ném 2× `Failed to load resource: … 403` và có 1 điều hướng `GET /Error?httpStatusCode=403`.
- Một sub-call quyền bị từ chối (nghi: tải danh sách cán bộ theo đơn vị, hoặc 1 widget). Không chặn dùng.
- **Cùng họ `Q-DIGO-26`** — call bị từ chối trả về qua `/Error?httpStatusCode=NNN` (HTML) thay vì `403 JSON` sạch.
- Mức: thấp / Dev hygiene. Không tự kết luận là bug phân quyền (trang vẫn hoạt động đúng cho vai này).

---

## F-05 · RBAC vai Cán bộ thôn — 4/4 route admin-only chặn đúng

`dangthinhung.pohang` (CAN_BO_THON, Thất Khê) gõ URL thẳng:

| URL | Kết quả |
|---|---|
| `/admin/users` | → `/auth/unauthorized` "Không đủ quyền truy cập" ✓ |
| `/admin/org-units` | → `/auth/unauthorized` ✓ |
| `/admin/llm` | → `/auth/unauthorized` ✓ |
| `/admin/dev-tools/seeding` | → `/auth/unauthorized` ✓ |

Nhất quán với `S-02b` (multitenancy 2026-09-03). **Trang `/auth/unauthorized` vẫn để branding
placeholder "React · Ant Design"** — `Q-DIGO-26`, chưa sửa.

---

## Quan sát khác (không phải bug)

- **Dashboard `/admin`** vẫn mock hardcode (`Q-DIGO-23`): "87%", "22/24 thôn", bảng xếp hạng 6 thôn
  (Bản Rào / Pắc Nà / Còn Nả…), mini-map 12 thôn mock — **0 thôn trùng** 4 thôn seed thật của Thất Khê.
- **Fuzz benign** (chuỗi 300 ký tự, `   `, emoji, RTL override, `-1`, `2e9`, `2026-02-29`, `2026-13-45`,
  ký tự đặc biệt `< > & " ' \ % _`) trên **14 màn có input** → **không màn nào vỡ render**, không lỗi
  runtime console mới. (14 lần fill bị timeout 1s — combobox / field readonly / input react-controlled;
  **artefact công cụ**, không phải lỗi sản phẩm.)
- **`Phản ánh của dân`** bị script báo `MENU-MISS` → **sai, lỗi selector** (nút có badge "7" nên
  regex khớp-chính-xác trượt). Xác nhận lại bằng MCP: **có** trong menu Quản trị xã.
- `Gửi báo cáo định kỳ` `MENU-MISS` → **đúng** (vai QUAN_TRI không có mục này — khớp S-02b).
- Route map 25 màn + selector đã ghi vào `monkey-ui.json` (`routeMap`) — nguồn URL thật cho các lượt sau.

---

## Giới hạn của phép đo này

- **Không** kết luận gì về phần `[App]` (không chạm).
- **Không** lane security / perf (`D-03` cấm; `env=prod`).
- Monkey **không submit** form nào → **không** kiểm validation lưu/ghi, không kiểm luồng nghiệp vụ.
- **F-01**: chỉ mô tả **hiện tượng** (ô Đơn vị bị bỏ qua cho `admin`), **chưa** xác nhận cơ chế server
  — cần Dev / log. Không đoán (`K-01`).
- L-01: 2/2 lượt này (không phải 3/3 quy ước Flaky) — nhưng cùng signature với 3/3 của 27/8, đủ khẳng định.
- Script thiếu `page.on('pageerror')` → crash bắt qua blank-screen, không lấy được chuỗi lỗi runtime lượt này.

---

## Sổ câu hỏi phát sinh (Phase 8)

| Q | Vấn đề | Cần ai |
|---|---|---|
| **Q-DIGO-28** *(mới)* | Ô "Đơn vị" lúc login KHÔNG được tôn trọng cho username `admin` → phiên rơi vào tenant không xác định (lượt script rơi vào Hữu Lễ). Là bug hay `admin` không phải login đa tenant hợp lệ? | Dev / BA — cùng `Q-DIGO-04` |
| `Q-DIGO-23` (mở rộng) | Thêm màn `/admin/settings` "Cấu hình" vào danh sách mock. Bao giờ nối API thật? | Dev / PO |
| `Q-DIGO-26` (mở rộng) | `/admin/org-units` (vai QUAN_TRI): 403 trả qua `/Error?httpStatusCode=403` (HTML) thay vì `403 JSON`. `/auth/unauthorized` vẫn branding "React · Ant Design". | Dev (hygiene) |
| `L-01` | Lịch trực crash — recheck 4/9 **vẫn lỗi**, sau >1 tuần. | Dev |

---

## Dọn dẹp (`D-01` / `D-02`)

- **Không có gì để dọn** — lượt monkey **không mutate** (không submit form, không tạo/sửa/xoá bản ghi).
- `SKIP_CLEANUP` theo yêu cầu user 2026-09-04 ("để dữ liệu trên đấy để tôi xem").
- Sweeper prefix `QA-AUTOTEST` / `QA-AUTOTEST-MONKEY`: **0 bản ghi** (không tạo).

---

## Bài học UI / TC đề xuất

| # | Quan sát | Đề xuất | Ghi vào |
|---|---|---|---|
| L1 | `admin` login: chọn Đơn vị X ↛ token.tenantid == X | Case: đăng nhập đa tenant — assert `token.tenantid` == Đơn vị đã chọn (hoặc reject nếu account không thuộc). `admin` hiện FAIL case này. | blueprint Wave 2 (cần QA duyệt scope — `K-06`) |
| L2 | Không tin ô Đơn vị để xác định hệ | **Mọi lượt run-tc DiGo: gate tenant từ OIDC access_token sau login.** Dùng account seed tên riêng, KHÔNG dùng `admin`. | `run-tc/references/learnings.md` · `testproject.yml` (ghi chú) |
| L3 | Script monkey chưa bắt `pageerror`; selector menu trượt khi có badge số | `_monkey-ui.mjs`: thêm `page.on('pageerror')`; match menu theo prefix (bỏ badge). | `testcases/_monkey-ui.mjs` |
| L4 | Route map 25 màn Quản trị xã đã có | Nạp `routeMap` (monkey-ui.json) làm nguồn URL cho `cache/selectors.digo.json` khi có automation. | `gen-tc-auto` lần sau |
