# Portal — Cổng thông tin điện tử ngành Giáo dục Lạng Sơn (ETP)

> **Đọc trước khi làm bất cứ việc gì trong dự án này** (`K-04`).
>
> ⛔ **Đây là hệ thống ĐANG VẬN HÀNH THẬT của 628 trường học.** Không phải môi trường test. Xem §6
> trước khi chạy bất cứ thứ gì.
>
> **Hiện trạng cập nhật tới 2026-12-15** (đóng đợt QA ETP Lạng Sơn trong kho này). Nghiệp vụ rút từ
> prompt test / kịch bản tải / quan sát hệ thống thật — ban đầu **không có đặc tả chức năng riêng**.
> Chỗ chưa xác minh ghi `⚠`. Doc tiêu chí: `docs/261019_1.CV.BanHanhBoTieuChiDanhGiaCongTrang.v2.pdf`.

---

## 0. Hiện trạng đóng đợt (2026-12-15)

### Phạm vi đã chạy trong kho

| Mảng | Mốc mới nhất | Kết quả / ghi chú |
|---|---|---|
| Smoke đa tenant (MN / TH / THCS / …) | Batch MN 2026-08-17 + báo cáo theo cấp trong `reports/` | Gộp pattern; rule Thời khóa biểu đã sửa theo `D-02` (rule cũ PASS oan — `Q-POR-03` còn cần chạy lại full 628) |
| POM Playwright waves | 2026-11-04 · `automation/WAVES.md` · canary `qc-sgddt-langson.qchub.vn` | W0 daily ✓ · W1 35 case · W2/W3 POM · W4 bugreg: lần 1 63 pass / 20 skip / 6 fail → recheck còn **BUGREG_19 FAIL** (L-21 / #7543) |
| Bug regression #7655 (L-09) | 2026-11-27 | **VERIFIED** PASS 3/3 + chứng nhân — `reports/verify-7655/`. **Chưa xoá** khỏi `BUG-LIST` — chờ QA đóng / regression |
| Hiệu năng k6 Full Suite | 23/10 + recheck 26/10 | `perf/results/PORTAL-PERF-*` · inventory `docs/performance-test-inventory.md` |
| UX tải trang tiêu chí 1.5 | 2026-11-11 · host `ctt-langson2.qchub.vn` | **ĐẠT** 4/4 (median) công khai + sau login — `perf/results/PORTAL-UX-1.5-2026-11-11T06-52-49/` |

### Sổ lỗi khi đóng đợt

- **`defects/BUG-LIST.md`** là sổ gốc — kiểm lần cuối đồng bộ ADO **2026-11-03**, cộng recheck L-09 **2026-11-27**.
- Còn mở: L-01…L-04 (smoke MN, một phần chưa log ADO) · L-05…L-22 (bugreg / ADO) trừ việc L-09 đã VERIFIED chờ đóng.
- `not-a-bug.md`: chưa có mục (batch 08/17 chưa qua analyze-failure đủ).
- `pending/`: Q-POR-03…06 còn mở (chạy lại rule mới; ma trận quyền; checklist gốc; staging).

### Việc còn mở / không tự bịa khi đóng

1. QA đóng hoặc giữ L-09 #7655 sau VERIFIED; quyết định regression.
2. BUGREG_19 / L-21 #7543 còn FAIL trên canary 04/11.
3. L-01…L-04 chưa log ADO (L-04 chưa phân loại).
4. `Q-POR-03`: chưa chạy lại 628 tenant bằng rule Thời khóa biểu hiện hành — **không** đem số 43 tenant etest ra ngoài như số cuối.
5. ⚠ CHƯA CÓ — Q-POR-04 / 05 / 06 (vai trò, checklist gốc, staging).

### Hai dòng sản phẩm trong folder

1. **ETP Lạng Sơn** (`*.langson.edu.vn`) — phạm vi chính README §1–§11.
2. **Portal Khánh Hòa** — Figma `docs/figma/portal-khanh-hoa/` — **chưa chốt** cùng codebase (P-09 trong REVIEW). Không gộp sổ lỗi ETP.

---

## 1. Hệ thống này làm gì

Mỗi trường học ở Lạng Sơn có một **cổng thông tin riêng** — trang công khai cho phụ huynh và học
sinh (tin tức, thông báo, cơ cấu tổ chức, thời khoá biểu, thư viện ảnh…) và một **trang quản trị**
cho cán bộ nhà trường đăng tin, quản lý nội dung.

Tất cả chạy trên **một nền tảng dùng chung, đa tenant**: cùng một mã nguồn phục vụ **628 cổng**, mỗi
trường một tên miền con `<tên-trường>.langson.edu.vn`. Đăng nhập tập trung qua `auth.qchub.vn` (SSO).

Điểm quyết định mọi thứ khi test: **giao diện và chức năng khác nhau theo CẤP HỌC** (theme). Trường
mầm non không có những chức năng mà trường THPT có — và ngược lại.

**Nguồn:** `testcases/etp-mamnon-smoke/PROMPT-etp-mamnon-smoke.md` · `docs/tenants/*.xlsx` ·
quan sát hệ thống thật

---

## 2. Vai trò

⚠ **Không có tài liệu phân quyền.** Chỉ biết chắc một vai trò vì đó là vai trò đang được test:

| Vai trò | Là ai | Làm được gì |
|---|---|---|
| `quantri` | cán bộ quản trị của **một trường** | đăng nhập trang admin của trường mình; đăng/sửa tin bài; quản lý nội dung cổng |
| Khách (chưa đăng nhập) | phụ huynh, học sinh, người dân | xem trang công khai |

⚠ CHƯA CÓ — Q-POR-04 · cần hỏi Dev/PO: có vai trò nào khác không (admin Sở, admin toàn hệ thống,
giáo viên, kế toán…), và ma trận quyền của chúng.

**Cách kiểm quyền hiện tại** không dựa vào ma trận mà dựa vào **baseline menu**: đối chiếu danh sách
mục menu admin thấy được với một baseline cố định của tài khoản `quantri`. Thiếu mục → `missingMenuItems`;
thừa mục → `extraMenuItems`. Đây là cách gián tiếp, và nó **không** phát hiện được quyền ở tầng API.

**Tài khoản test:** một tài khoản `quantri` dùng chung cho mọi tenant. Mật khẩu **không** được ghi
vào file kết quả (Hard Rule 8).

---

## 3. Module trong phạm vi

Phạm vi test hiện tại **hẹp có chủ đích** — chỉ đăng nhập + quản trị, đã bỏ nhiều mục theo yêu cầu:

| Mảng | Trong phạm vi | Lý do nếu bỏ |
|---|---|---|
| Đăng nhập SSO | ✓ Step 01 | |
| Menu admin đúng theo quyền | ✓ Step 01b | đối chiếu baseline `quantri` |
| Form tạo tin bài | ✓ Step 02 | **chỉ kiểm field/nút hiển thị** — không điền, không submit |
| Rà menu công khai + submenu (404/500) | ✓ Step 03 | giới hạn `CRAWL_MAX_LINKS` link/site |
| Chân trang | ✓ Step 04 | |
| Xác định theme theo cấp học | ✓ Step 05 | |
| Rà menu quản trị (404/500) | ✓ Step 06 | |
| **Check phủ định theo theme** | ✓ Step 07, 08 | xem §4.2 — phần quan trọng nhất |
| Trang chủ / Giới thiệu | ✗ | bỏ theo yêu cầu |
| Cơ cấu tổ chức · widget thời tiết · banner/slider | ✗ | nằm trên trang chủ, bỏ cùng |
| **Cấu hình giao diện** (đổi theme/màu/logo/banner) | ✗ | **cố ý bỏ** — mutate giao diện toàn site thật, rủi ro cao trên tenant live |
| Điều hướng thật sang liên kết ngoài (Bộ GD&ĐT, DVC, SMAS) | ✗ | chỉ check `href` hợp lệ — tránh dội traffic lên bên thứ ba khi chạy lặp >600 tenant |

**Nguồn:** `PROMPT-etp-mamnon-smoke.md` §Đối chiếu checklist ↔ `Smoke_Test_Checklist_SGDDT_LangSon.xlsx`

⚠ File checklist gốc `Smoke_Test_Checklist_SGDDT_LangSon.xlsx` được prompt tham chiếu nhưng **không
có trong `docs/`**.
⚠ CHƯA CÓ — Q-POR-05 · cần xin lại từ khách

---

## 4. Luồng nghiệp vụ chính

### 4.1 Một lượt smoke trên một tenant

```
  [Trình duyệt sạch]
        │
   Step 01  Đăng nhập SSO ──FAIL──► Step 02→08 tự động SKIPPED
        │                            (không login được thì không test admin được)
        ▼
   Step 01b Mở /Admin, đối chiếu menu với baseline quantri
        │      → missingMenuItems · extraMenuItems
        ▼
   Step 02  Form tạo tin bài — CHỈ kiểm field/nút, KHÔNG submit
        ▼
   Step 03  Crawl menu công khai (≤ CRAWL_MAX_LINKS link) — bắt 404/500
        ▼
   Step 04  Chân trang — bấm hết link
        ▼
   Step 05  Xác định theme từ bodyClass  (mamnon / tieuhoc / thcs …)
        ▼
   Step 06  Crawl menu quản trị — bắt 404/500
        ▼
   Step 07  Check phủ định: Thời khóa biểu     ─┐  chỉ áp dụng theme MN
   Step 08  Check phủ định: Ngân hàng đề thi   ─┘  xem §4.2
        │
        ▼
  Đóng browser (xoá session) ──► tenant tiếp theo
```

**Luật chạy quan trọng:** *step FAIL **không** dừng case* — chạy hết 01→08 rồi mới sang tenant khác,
để có dữ liệu đầy đủ. Trong một crawl step, một link hỏng chỉ ghi FAIL cho link đó, không dừng crawl.

### 4.2 Check phủ định theo theme — phần dễ sai nhất

Mỗi cấp học có bộ chức năng khác nhau. Với **Mầm non (MN)** có **hai mục CẤM**:

| Chức năng | Mầm non | TH / THCS / THPT |
|---|---|---|
| Thời khóa biểu | **không có menu + link phải bị chặn** | có, 9 mục con trong baseline |
| Ngân hàng đề thi & câu hỏi | **không có menu + link etest phải bị chặn** | có, phải mở được |

Vì vậy **hai prompt khác nhau, không dùng lẫn**:
`testcases/etp-mamnon-smoke/` cho MN (check **phủ định**) ·
`testcases/etp-smoke/` cho các cấp còn lại (hai module trên nằm trong baseline **bắt buộc có**).

**Ba URL phải bị chặn trên MN** — vào được URL nào cũng là FAIL:

```
{BASE}/Admin/EducationTrainingPortal/Schedule          Thời khóa biểu (admin)
{BASE}/Admin/ThirdParty/Launch/ngan-hang-de-thi        launcher → etest exams
{BASE}/Admin/ThirdParty/Launch/ngan-hang-cau-hoi       launcher → etest questions
https://{sub}-etest.{domain}/admin/questions           Ngân hàng câu hỏi (app etest)
https://{sub}-etest.{domain}/admin/exams               Ngân hàng đề thi (app etest)
```

> **Ẩn mục khỏi menu là chưa đủ.** Hai URL `/Admin/ThirdParty/Launch/...` là lối vào thật mà mục menu
> trỏ tới. Gõ thẳng URL mà vẫn vào được thì **vẫn FAIL**.
>
> ⛔ **Không** dùng trang công khai `{BASE}/thoi-khoa-bieu` cho check này — đó là trang công khai
> riêng (trên MN đã trả 404 sẵn), không phải chức năng admin.

**Mã lỗi mong đợi khi bị chặn:** QA chốt 2026-08-17 — **403 hoặc 404 là OK**. Kiểu chặn khác vẫn
tính PASS (không vào được là đạt) nhưng **phải ghi rõ lỗi gì**, không ghi chung chung "bị chặn".

> ⚠ **Bẫy đã sập một lần:** rule cũ so khớp **nguyên chuỗi** `"Tạo thời khóa biểu"`. Menu thật là
> nhóm cha `"Thời khóa biểu"` + 9 mục con — **không có mục nào tên "Tạo thời khóa biểu"**, nên phép
> so đó **luôn PASS oan**. Rule hiện hành so khớp **CHỨA** trên `innerText` của cả khối `aside`, và
> còn thử truy cập link. Xem `decisions.md` D-02.

### 4.3 Đa tenant — hệ quả cho cách đọc kết quả

628 tenant chạy **cùng một mã nguồn**. Vì vậy:

- Một lỗi thường xuất hiện trên **hàng chục tenant cùng lúc** → báo cáo phải **gộp pattern**, không
  liệt kê 43 dòng cho cùng một lỗi
- Ngược lại, lỗi chỉ xuất hiện trên **vài tenant lẻ** thường là lỗi **dữ liệu/cấu hình của tenant
  đó**, không phải lỗi mã nguồn — đây là căn cứ loại trừ mạnh (xem `decisions.md` D-03)

**Nguồn:** `PROMPT-etp-mamnon-smoke.md` · `testcases/etp-mamnon-smoke/selectors.etp-mamnon.json`

---

## 5. Từ vựng nghiệp vụ

| Thuật ngữ | Nghĩa trong hệ thống này | Hay bị nhầm với |
|---|---|---|
| **Tenant** | một cổng thông tin của một trường, có tên miền con riêng | *trang* — một tenant có nhiều trang |
| **Theme** | bộ giao diện + bộ chức năng theo **cấp học** (`mamnon`, `tieuhoc`, `thcs`…) | *màu sắc* — theme ở đây quyết định cả **chức năng nào tồn tại** |
| **Cấp học** | MN · TH · THCS · THPT · TH+THCS · Sở/GDTX/DTNT | |
| **eTest** | hệ thống thi/ngân hàng đề, chạy trên **tên miền riêng** `{sub}-etest.{domain}` | *module trong portal* — nó là app tách biệt, portal chỉ có launcher |
| **Launcher** | link `/Admin/ThirdParty/Launch/...` trong portal, redirect sang eTest | *chức năng eTest* |
| **Check phủ định** | assert một chức năng **KHÔNG** tồn tại và **KHÔNG** truy cập được | *check thiếu* — phủ định là **kỳ vọng đúng**, không phải lỗi |
| **Baseline menu** | danh sách mục menu admin đầy đủ của tài khoản `quantri` | *quyền* — baseline là cách đo gián tiếp |
| **`missingMenuItems` / `extraMenuItems`** | thiếu / thừa so với baseline | |

---

## 6. Môi trường

| | |
|---|---|
| **Target** | `*.langson.edu.vn` — **628 tenant** · SSO `auth.qchub.vn` |
| **Cấp môi trường** | ⛔ **PRODUCTION — hệ thống đang vận hành thật** |
| Nguồn danh sách tenant | `docs/tenants/*.xlsx` — **không** lấy từ batch nhỏ mới nhất |
| **Hệ khác cùng tồn tại** | ⚠ CHƯA CÓ — Q-POR-06 · có môi trường staging/dev không? |
| Tài khoản | một tài khoản `quantri` dùng chung mọi tenant |
| **Được mutate dữ liệu** | ⛔ **KHÔNG** |
| **Có dữ liệu thật của người dùng** | **CÓ** — tin bài, hồ sơ nhân sự, dữ liệu học sinh của trường thật |

> ⛔ **Ràng buộc nặng nhất của cả kho.** Đây là cổng thông tin **đang phục vụ phụ huynh và học sinh
> thật** của 628 trường. Một thao tác sai hiện ra công khai ngay.
>
> - **KHÔNG tạo / sửa / xoá dữ liệu nghiệp vụ.** Chỉ `navigate` + `login` + `assert UI`
> - Form tạo tin bài: **chỉ kiểm field/nút hiển thị** — không điền, không submit
> - **KHÔNG** đổi theme/màu/logo/banner, không sửa widget, không đụng tin có sẵn
> - **KHÔNG** chạy lane `security`
> - **KHÔNG** chạy case tải nặng — trừ khi dùng `perf/` với cửa sổ thời gian đã được duyệt
> - **KHÔNG** điều hướng thật sang liên kết bên thứ ba (Bộ GD&ĐT, DVC, SMAS) — chạy lặp trên >600
>   tenant sẽ dội traffic lên hệ thống của họ
> - **KHÔNG** ghi mật khẩu vào file kết quả; result chỉ ghi username + PASS/FAIL

**Timeout:** 5000ms cho mỗi navigate / chờ selector / viếng link. Quá 5s → FAIL ngay, **không retry**.

---

## 7. Fixture giữ lâu (`D-01`)

Hiện **không có**, và **không được có** — dự án này không tạo dữ liệu (§6).

---

## 8. Bộ tài liệu

| File | Nội dung |
|---|---|
| `decisions.md` | nghiệp vụ đã chốt — **đọc cùng README** (`K-04`) |
| `not-a-bug.md` | FAIL đã kết luận không phải lỗi sản phẩm, kèm lý do |
| `pending/` | câu hỏi chưa ai chốt |
| `defects/BUG-LIST.md` | **sổ lỗi gốc** (`H-04`) |
| `docs/tenants/*.xlsx` | danh sách tenant theo cấp — **nguồn target chuẩn** (ETP Lạng Sơn) |
| `docs/performance-test-inventory.md` | Bảng quản lý kịch bản kiểm thử hiệu năng (SCR-01 đến SCR-11), ngưỡng SLA, endpoint và trạng thái thực thi |
| `reports/performance/BAO-CAO-TIEN-DO-KIEM-THU-HIEU-NANG.md` | Báo cáo tiến độ và tổng hợp kết quả các đợt chạy kiểm thử hiệu năng Portal |
| `perf/results/PORTAL-PERF-*.md` | Báo cáo kết quả các đợt chạy tải (Full Suite 23/10, Recheck 26/10) |
| `perf/ux-page-load/` · `perf/results/PORTAL-UX-1.5-*` | Đo UX tải trang (1.5) · mới nhất **2026-11-11** ĐẠT 4/4 · còn bản 2026-10-29 |
| `automation/WAVES.md` · `automation/playwright/` | Wave W0–W4 POM (từ 2026-11) — daily W0; bugreg W4 |
| `docs/261019_1.CV.BanHanhBoTieuChiDanhGiaCongTrang.v2.pdf` | CV ban hành bộ tiêu chí đánh giá cổng trang |
| `docs/figma/portal-khanh-hoa/` | Figma **Portal Khánh Hòa** — xem §0 |

### Bố cục thư mục

Năm tầng v1.1: `docs/ testcases/ automation/ reports/ defects/`.

- Bộ smoke gốc vẫn nằm trong `testcases/<tên>/` (PROMPT + `scripts/` + selectors) — tham chiếu tương đối.
- Từ 2026-11 thêm **`automation/playwright/`** (POM W0–W4) và `automation/WAVES.md` — không thay thế prompt smoke đa tenant.
- `perf/` (k6) và `verify/` / `reports/verify-*` nằm ngoài 5 tầng (ngoại lệ v1.1 §VI).

```
testcases/etp-mamnon-smoke/    PROMPT-*.md · selectors.*.json · scripts/
testcases/etp-smoke/           cho TH/THCS/THPT
testcases/chuyen-muc-thcs/
automation/playwright/         POM W0–W4
perf/                          k6 + UX page load
```

---

## 9. Defect — nguồn sự thật (`H-04`)

**`defects/BUG-LIST.md` là sổ gốc** (đối chiếu đóng đợt **2026-12-15**). ADO: org `bpn25106`,
project `Portal`, team `Portal Team`.

Ghi file trước, log ADO sau. Lệch nhau thì file đúng. Lỗi đã vá → **xoá khỏi file**.

**Mốc gần:** L-09 #7655 VERIFIED 27/11 (chờ QA đóng) · BUGREG_19 / L-21 #7543 còn FAIL canary 04/11 ·
L-01…L-22 xem file (không liệt kê đủ ở đây).

> ⚠ Số liệu L-01 / bảng eTest 43 tenant đo bằng **rule cũ** (PASS oan Thời khóa biểu). Chạy lại rule
> hiện hành sẽ ra **nhiều lỗi hơn**. Xem `pending/` Q-POR-03 — **không** báo số đó ra ngoài như số cuối.

---

## 10. Chạy

```bash
node shared/measurement-integrity/selftest.js    # E-01a — bắt buộc trước mỗi batch
```

Bộ smoke chạy qua **MCP Playwright** theo prompt, không phải script độc lập:
`testcases/etp-mamnon-smoke/PROMPT-etp-mamnon-smoke.md` (MN) ·
`testcases/etp-smoke/` (TH/THCS/THPT).

Gộp kết quả và sinh batch report:

```bash
node projects/Portal/testcases/etp-mamnon-smoke/scripts/compile_and_report.js
```

### Kiểm thử hiệu năng (Load test k6)

Hệ thống k6 gồm 6 luồng nghiệp vụ chính, quản lý chi tiết tại `docs/performance-test-inventory.md`:
- **SCR-01**: Cấu hình widget (`perf/cau-hinh-widget/script/config-widget.js`)
- **SCR-02**: Cấu hình SiteLayout admin (`perf/cau-hinh-widget/script/config-admin-sitelayout.js`)
- **SCR-04**: Quản trị nội dung: Tạo tin tức (`perf/tao-tin-tuc/script/create-news.js`)
- **SCR-05**: Đọc tin tức công khai (`perf/xem-tin-tuc/script/read-news.js`)
- **SCR-07**: Tạo thời khóa biểu ETP (`perf/tao-tkb/script/create-tkb-qc.js`)
- **SCR-09**: Tạo đề thi AI (`perf/tao-de-thi-ai/script/create-exam-ai.js`)

```bash
# Chạy Full Suite 6 luồng tuần tự (cần cửa sổ thời gian được duyệt trước):
node projects/Portal/perf/run-full-suite.cjs

# Chạy đơn lẻ 1 luồng:
k6 run projects/Portal/perf/tao-tin-tuc/script/create-news.js
```

---

## 11. Ràng buộc riêng

- **Production, dữ liệu thật, 628 trường** — xem §6. Ràng buộc nặng nhất của cả kho.
- **Check phủ định là kỳ vọng ĐÚNG, không phải lỗi.** Assert một chức năng *không* tồn tại — người
  mới hay đọc nhầm thành "thiếu chức năng".
- **Ẩn khỏi menu chưa đủ** — phải thử truy cập link trực tiếp. Ẩn menu mà URL vẫn vào được là FAIL.
- **Hai prompt cho hai nhóm cấp học**, không dùng lẫn. MN check phủ định; TH/THCS/THPT thì hai module
  đó nằm trong baseline **bắt buộc có**.
- **Gộp pattern khi báo cáo.** Lỗi trên hàng chục tenant cùng lúc thì viết một mục nêu nguyên nhân
  gốc; dev cần một nguyên nhân để sửa, không cần 43 vé.
- **Lỗi chỉ trên vài tenant lẻ** thường là lỗi cấu hình tenant đó, không phải lỗi mã nguồn — dùng
  làm căn cứ loại trừ (`decisions.md` D-03).
- **Timeout 5s, không retry.** Chậm hơn 5s coi như FAIL — đây là quyết định có chủ đích để chạy được
  trên >600 tenant, chấp nhận đánh đổi độ nhạy.
