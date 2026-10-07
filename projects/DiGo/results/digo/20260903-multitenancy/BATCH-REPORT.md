# Báo cáo kiểm thử — DiGo · Multi-tenancy + tạo tenant Pro + phân quyền

## Dấu vân tay môi trường (`E-02`)

| | |
|---|---|
| URL đã bắn vào | `https://digital-gov.ddns.net` — xác nhận đúng hệ (title "DigitalGov · Thôn bản số", OIDC client `DigitalGov_Client`) |
| Loại lượt | **Exploratory (lane ui/et)** theo yêu cầu user — KHÔNG chạy bộ 76 TC Wave 1 |
| Thời điểm | 2026-09-03 ~11:27–11:40 (giờ VN) |
| Run ID | `20260903-multitenancy` · Môi trường: `prod` (`testproject.yml`) — **có dữ liệu thật** (`D-03`) |
| Tài khoản | `admin_A` (alias) — đăng nhập được **Host** (`Organization = System administration (Host)`) **và** tenant `Hữu Lễ`. Mật khẩu convention `account.md`. |
| Kỹ thuật sản phẩm | ABP Commercial (SaaS module + LeptonX/Lepton theme + OpenIddict). SPA `/admin` + trang MVC `/Saas/Host/*` |
| Commit sản phẩm | n/a (không có sha phía sản phẩm) |

> **Cleanup (`D-01`):** KHÔNG có gì để dọn. Tenant `QA-AUTOTEST-Pro` **không tạo được** (500 — xem F-01);
> đã verify qua API `GET /api/saas/tenants` — vẫn chỉ 2 tenant `Hữu Lễ` + `Chi Lăng`, không có bản ghi
> rác. Không bấm "Seed data", không lưu thay đổi feature nào, không xoá edition (đã huỷ hộp thoại xoá
> "Basic" bị bấm nhầm — Basic vẫn còn, tenant count 0).

---

## Tóm tắt yêu cầu ↔ kết quả

| # | Yêu cầu user | Kết quả |
|---|---|---|
| 1 | **Gói Pro có AI không** | ✅ **CÓ.** Edition `Pro` → feature **"Allow AI LLM" = bật**. `Basic` = tắt. `Ultra` = bật. Tenant `Hữu Lễ` **và** `Thất Khê` (Pro) kế thừa AI = ON (checkbox "(E)" khoá ở mức tenant — quản ở edition). Màn `/admin/llm` (Cấu hình LLM) hoạt động trong tenant Pro. |
| 2 | **Tạo tenant mới gói Pro** | ⚠ **Lượt QA thử: HTTP 500 (F-01).** Sau đó **user tự tạo thành công** tenant **`Thất Khê`** (Pro, Active, admin `admin`/`thatkhe@gmail.com`). Tenant tạo ra **RỖNG** — 0 đơn vị, 1 user, chưa seed. Xem **F-01b**. |
| 3 | Tenant **root** hiển thị dữ liệu chính xác + phân quyền | ✅ Host: quản lý SaaS (Tenants/Editions) chạy. ⚠ Trang MVC SaaS có lỗi phụ (404 `application-configuration`, 405) nhưng dùng được. Chức năng **tạo tenant hỏng** (F-01). |
| 3 | Tenant **xã** (Hữu Lễ) hiển thị dữ liệu chính xác + phân quyền | 🔴 **Dữ liệu THẬT của tenant rỗng** (0 đơn vị, 1 user `admin`) **nhưng Bảng điều hành + Cổng công khai hiển thị đầy đủ dữ liệu demo hardcode** — xem **F-02**. |
| 3 | Tenant **thôn** | ℹ Không có "tenant thôn". Thôn = **đơn vị (org-unit) bên trong tenant xã**. Hiện Hữu Lễ có **0 đơn vị thôn**. Tài khoản vai thôn trong `account.md` (`dangthinhung.pohang`…) **đăng nhập KHÔNG được** nữa — xem **F-03**. |

---

## Kiến trúc multi-tenant quan sát được

```
Host (system / "System administration (Host)")
│  · /Saas/Host/Tenants   — danh sách + tạo/sửa/xoá tenant, gán edition, Set password
│  · /Saas/Host/Editions  — 3 edition: Ultra · Pro · Basic (mỗi cái có "Features")
│
├─ Tenant "Hữu Lễ"  — edition Pro, Active   (đăng nhập: Organization = "Hữu Lễ")
├─ Tenant "Chi Lăng" — edition Pro, Active   (chưa kiểm nội dung — cần tài khoản Chi Lăng)
└─ (không có tenant nào khác)

Trong 1 tenant xã:
   UBND xã  +  N đơn vị "thôn / tổ dân phố"  (quản ở /admin/org-units)
   User cán bộ (Admin / Cán bộ xã / Quản trị xã / Cán bộ thôn / Quản trị thôn / Trực xã)
```

- Đăng nhập màn `/Account/Login` có combobox **Organization**: `System administration (Host)` · `Chi Lăng` · `Hữu Lễ`. Chọn sai → vào nhầm tenant (E-02 rủi ro — nhưng ở đây mỗi tenant tách dữ liệu rõ).
- `admin` / mật khẩu convention: đăng nhập được **cả Host lẫn Hữu Lễ** (cùng username, khác Organization). Chưa rõ đây là 2 user khác nhau hay 1 user host + tự map — cần hỏi Dev.

### Editions và feature AI (`/Saas/Host/Editions` → Actions → Features → tab "General settings")

| Edition | "Allow AI LLM" | Số tenant | Ghi chú |
|---|---|---|---|
| **Ultra** | ✅ bật | 0 | — |
| **Pro** | ✅ **bật** | 2 (Hữu Lễ, Chi Lăng) | mô tả feature: *"When enabled, the tenant may call the LLM (incident analysis, speech-to-text, etc.)"* |
| **Basic** | ⬜ tắt | 0 | — |

- Ở mức **tenant** (`Features - Hữu Lễ` → General settings): checkbox hiển thị **"Allow AI LLM (E)" — bật, bị khoá (disabled)**. Hậu tố `(E)` = giá trị **kế thừa từ Edition**, không override được ở tenant. → Tenant Pro **luôn** có AI trừ khi đổi ở edition.
- Feature dialog **chỉ có 4 nhóm**: Identity · Setting management · Audit logging · **General settings** (chứa đúng 1 toggle: Allow AI LLM). Không có nhóm feature tuỳ biến nào khác (không có "module nào bật/tắt theo gói" ngoài AI).
- Màn **Cấu hình LLM** (`/admin/llm`) trong tenant Hữu Lễ: **hoạt động thật** (không phải mock) — thêm Instance (API key theo provider), chọn model mặc định, link "Xem lưu lượng" (`/admin/llm/usage`). Hiện **"Chưa có instance nào"** → AI đã bật cờ nhưng **chưa cấu hình provider key**, chưa gọi LLM thật được.
- **Chưa kiểm được:** tenant `Basic` (AI tắt) thì màn `/admin/llm` bị ẩn/chặn ra sao — không tạo được tenant Basic để thử (F-01).

Bằng chứng: `evidence/digo-tenant-02-pro-edition-AI-feature.png`, `evidence/digo-tenant-04-huule-llm-config.png`.

---

## FAIL / Phát hiện (Potential Failure — `E-05`, chưa phân loại, chờ QA)

### F-01 · `POST /api/saas/tenants` trả HTTP 500 — không tạo được tenant nào

- **Expected:** tạo tenant `QA-AUTOTEST-Pro` (edition Pro, admin email + password, Active) → tenant xuất hiện trong danh sách.
- **Actual:** HTTP **500** `{"error":{"code":null,"message":"An internal error occurred during your request!","details":null}}`. Không có `validationErrors` → **không phải lỗi validate, là exception phía server.**
- **Đã thử 3 biến thể, đều 500:**
  1. Modal MVC `POST /Saas/Host/Tenants/CreateModal` (điền form trên UI, bấm Save)
  2. API `POST /api/saas/tenants` với `editionId` = Pro
  3. API `POST /api/saas/tenants` **không** edition + email domain khác (`@example.com`)
- **Không tạo bản ghi rác:** `GET /api/saas/tenants` sau đó vẫn đúng 2 tenant cũ.
- **Console kèm theo:** `GET /api/abp/application-configuration` → 404, `GET /Error?httpStatusCode=405` → 405, `SyntaxError: appendChild ... Unexpected token '<'` trong bundle LeptonX (trang MVC SaaS trả HTML lỗi vào chỗ mong đợi JSON).
- **Nghi nguyên nhân (CHƯA xác nhận — cần log server, `K-01`):** bước tạo schema/seed cho tenant mới lỗi · gửi email admin (SMTP) lỗi không nuốt · migration tenant DB · thiếu cấu hình `DigitalGov:Seed:*`. **Không tự kết luận.**
- **Ảnh hưởng:** chặn hoàn toàn yêu cầu #2. Không nhân bản được tenant cho xã mới → chặn kịch bản "nhân bản nhiều xã" (`D-08`).
- Bằng chứng: `evidence/digo-tenant-01-newtenant-form.png` + response body ở trên.

### F-01b · User tạo tenant `Thất Khê` thành công (sau F-01) — nhưng tenant RỖNG, chưa seed

- User tự tạo `Thất Khê` (Pro, Active). QA đăng nhập được: `admin` / mật khẩu convention · Organization `Thất Khê`.
- **Trạng thái tenant vừa tạo:** `/admin/org-units` = **0 đơn vị**, `/admin/users` = **1 user** (`admin`, `thatkhe@gmail.com`, vai `Admin`). Không có UBND xã, không có thôn.
- **Feature AI:** `Features - Thất Khê` → General settings → **"Allow AI LLM (E)" = bật, khoá** (kế thừa Pro). Xác nhận: **tenant Pro mới nào cũng có AI ON**.
- **Chưa rõ (F-01 vs thành công của user):** vì sao lượt QA 500 mà user OK — khác nhau ở `Name` (`QA-AUTOTEST-Pro` có dấu `-` vs `Thất Khê`) / email domain (`.test` vs `gmail.com`) / thời điểm / Dev vừa sửa. Cần Dev xác nhận — nếu là do ký tự `-` hoặc domain email thì đó là bug validate nuốt thành 500.
- **Để dùng được tenant:** phải vào **`/admin/dev-tools/seeding` → "Seed data"** (tạo UBND xã theo tên tenant + vài thôn + cán bộ xã + 2 cán bộ/thôn; mật khẩu lấy từ config `DigitalGov:Seed:DefaultPassword`). QA **chưa bấm** (chờ xác nhận có muốn seed vào `Thất Khê` không).

### F-02 · Bảng điều hành + Cổng công khai hiển thị dữ liệu DEMO hardcode, không phải dữ liệu tenant

- **Quan sát:** tenant `Hữu Lễ` có **dữ liệu thật rỗng** — `/admin/org-units` = **"0 đơn vị"**, `/admin/users` = **1 user** (`admin`, `huule@gov.local`).
- **Nhưng** `/admin` (Bảng điều hành) vẫn hiển thị: KPI "Nhiệm vụ đúng hạn 87%", "Thôn đã báo cáo hôm nay 22/24", "Sự cố mới (24h) 3", "Phản ánh dân đang xử lý 7"; mini-map **12 thôn có tên** (Nà Lầu, Bản Cáy, Pắc Nà, Bó Củng, Khuổi Ma…); danh sách "Sự cố hiện trường (24h)" 4 mục có tên người + giờ; bảng "Tiến độ nhiệm vụ theo thôn" 6 thôn + tên trưởng thôn + số liệu.
- **Cổng công khai** (`/`): "24 thôn, tổ dân phố · 12.847 nhân khẩu"; "Kết quả xử lý phản ánh" 3 mục có tên hộ dân; "Đóng góp làm đường bê tông thôn Bản Chè · 78.500.000₫" + danh sách 5 hộ đóng góp.
- **Kiểm mạng (cùng phiên đăng nhập):** trang `/admin` chỉ gọi `notification/unread-count`, `directive/directives/nav-stats` (→ `{"publicationInProgressCount":0}`), `emergency-alert-feed/active-summary`, `app/officer-context`. **KHÔNG có API nào** cấp số liệu cho KPI / bảng thôn / mini-map / danh sách sự cố → **hardcode trong frontend bundle.**
- **Đây là mở rộng của phát hiện #5/#10/#12 batch 2026-08-27** — nay DB rỗng nên tương phản rõ tuyệt đối: dữ liệu thật = 0, dashboard = đầy.
- **BẰNG CHỨNG QUYẾT ĐỊNH (2026-09-03, tenant `Thất Khê` vừa tạo):** tenant mới toanh, **0 đơn vị · 0 thôn · 0 dữ liệu**, mở `/admin` ra **dashboard giống HỆT `Hữu Lễ` tới từng byte** — cùng "87%", "22/24", mini-map 12 thôn (Nà Lầu, Bản Cáy, Pắc Nà…), cùng danh sách sự cố ("Sạt lở đường vào thôn Khuổi Ma / Trưởng thôn Lý Văn K. / 08:44"), cùng bảng xếp hạng 6 thôn + tên trưởng thôn. → **100% dữ liệu dashboard là mock hardcode frontend**, không phụ thuộc tenant.
- **Ảnh hưởng:** không thể dùng Bảng điều hành / Cổng công khai để đánh giá tình hình thật của xã. Với nghiệm thu nhà nước, một dashboard "đẹp" toàn số giả là rủi ro nghiêm trọng.
- **Chạm `D-03` (dữ liệu cá nhân):** các tên hộ dân trên dashboard/cổng công khai **là dữ liệu demo** (hiện đồng thời trên tenant rỗng `Thất Khê` → chắc chắn không phải dữ liệu thật của tenant nào).
- Bằng chứng: `evidence/digo-tenant-05-huule-orgunits-empty.png`, `evidence/digo-tenant-06-huule-dashboard-mockdata.png`, **`evidence/digo-tenant-07-thatkhe-empty-but-dashboard-full.png`**.

### F-03 · Tài khoản vai thôn trong `account.md` không đăng nhập được nữa

- `dangthinhung.pohang` / mật khẩu convention · Organization `Hữu Lễ` → **"Invalid username or password!"**.
- Cùng lúc, `admin` / cùng mật khẩu · cùng Organization → **đăng nhập OK**.
- Khớp F-02: tenant `Hữu Lễ` chỉ còn 1 user. → **các tài khoản thôn (`thon_A`/`thon_B` và dự phòng) đã bị xoá/reset** khi DB tenant bị làm rỗng (so với `account.md` xác nhận 2026-08-27 các account này đăng nhập Web được).
- **Ảnh hưởng:** mọi case cần vai "Cán bộ thôn"/"Quản trị thôn"/"Cán bộ xã"… hiện `BLOCKED` (cause `ACCOUNT`). `account.md` cần cập nhật sau khi seed lại. Kéo dài `Q-DIGO-04`.

---

## Lượt 2 (cùng ngày) — seed `Thất Khê` + kiểm phân quyền + app di động

### S-01 · Seeding tenant `Thất Khê` — CHẠY ĐƯỢC, tạo đủ đơn vị + user

`/admin/dev-tools/seeding` → "Seed data" (popup "Run demo seed? Safe to run more than once") → **thành công**.

**5 đơn vị:** `COMMUNE-ROOT` UBND Xã Thất Khê (Commune) · `NACAI` Thôn Nà Cài · `POHANG` Thôn Pò Háng
· `BANCHAT` Thôn Bản Chắt · `BANDIU` Thôn Bản Díu (đều Village).

**11 user** (mật khẩu = config `DigitalGov:Seed:DefaultPassword` — thực nghiệm `xem account.md` đăng nhập được):

| Vai | User |
|---|---|
| `QUAN_TRI` (Quản trị xã) | nguyenvanhung |
| `CAN_BO_XA` (Cán bộ xã) | phamthimai |
| `TRUC_XA` (Trực xã) | tranquocviet |
| `CAN_BO_THON` × 8 | phungvanhai.nacai · ngothihuong.nacai · caovanson.pohang · **dangthinhung.pohang** · lyvanminh.banchat · hoangthithao.banchat · luongvanphong.bandiu · duongthile.bandiu |

> ⚠ Seed dùng **bộ tên cố định** — `dangthinhung.pohang`, `caovanson.pohang`, `phamthimai`, `nguyenvanhung`,
> `tranquocviet` **trùng tên** với account cũ của `Hữu Lễ` trong `account.md`. Cùng username, khác tenant,
> khác mật khẩu có thể. Khi cập nhật `account.md` phải ghi rõ **tenant nào**.
>
> ⚠ `QUAN_TRI_THON` (Quản trị thôn) **không** được seed — chỉ 4 vai + `admin`. `account.md` cũ nhắc 6 vai.

Bằng chứng: `evidence/digo-tenant-08-thatkhe-seed-result.png`, `digo-tenant-09-thatkhe-seeded.png`.

### S-02b · Phân quyền web — kiểm 5 vai trên tenant `Thất Khê` (2026-09-03), ĐẠT

Ma trận menu sidebar (✓ thấy · ✗ ẩn):

| Chức năng | admin | Quản trị xã | Cán bộ xã | Trực xã | Cán bộ thôn |
|---|:-:|:-:|:-:|:-:|:-:|
| Bảng điều hành · Bản đồ · Tệp&VB · Cấu hình | ✓ | ✓ | ✓ | ✓* | ✓ |
| Phát hành chỉ đạo · Giao nhiệm vụ · Cảnh báo khẩn · Lịch công tác · Phản ánh dân | ✓ | ✓ | ✓ | ✗ | ✗ |
| Công việc của tôi | ✗ | ✗ | ✗ | ✗ | ✓ |
| Hộp thư sự cố đơn vị · Báo cáo hiện trường | ✓ | ✓ | ✓ | ✓ | ✓ |
| Lịch trực · Loại vụ việc | ✓ | ✓ | ✗ | ✗ | ✗ |
| Mẫu báo cáo · Báo cáo định kỳ | ✓ | ✓ | ✓ | ✗ | ✗ |
| Gửi báo cáo định kỳ | ✓ | ✗ | ✗ | ✗ | ✓ |
| Sổ địa bàn thôn/tổ (5) | ✓ | ✓ | ✓ | ✗ | ✓ |
| Sổ địa bàn xã/phường (5) | ✓ | ✓ | ✓ | ✗ | ✗ |
| Quản lý người dùng · Quản lý đơn vị · Quản trị thông báo · Danh mục sổ địa bàn | ✓ | ✓ | ✗ | ✗ | ✗ |
| Cấu hình LLM | ✓ | ✓ | ✓ ⚠ | ✗ | ✗ |
| Develop tool (Seeding, Phiên bản app) | ✓ | ✗ | ✗ | ✗ | ✗ |

\* Trực xã: menu rất tối thiểu (chỉ Bảng điều hành + Hộp thư sự cố + Báo cáo hiện trường + Tệp&VB + Cấu hình).

**Kiểm sâu (không chỉ ẩn menu — thực sự chặn):**
- `CAN_BO_THON`: gõ `/admin/users` → `/auth/unauthorized`; API `identity/users` `identity/roles` `saas/tenants` → **Access denied**; `officer-context` → **chỉ 1 đơn vị "Thôn Pò Háng"** (không lộ thôn khác). ✓
- `CAN_BO_XA` / `TRUC_XA`: API `identity/users` → **Access denied** (khớp việc ẩn menu). ✓
- `QUAN_TRI`: API `identity/users` → **200** (được quản user tenant); `saas/tenants` `identity/roles` → **Access denied**. ✓
- Không vai xã nào (kể cả admin tenant) vào được `/Saas/Host/*`. ✓

**Kết luận: phân quyền web ĐANG OK** — nhất quán ở 3 tầng (menu · route · API), gradient hợp lý
admin > Quản trị xã > Cán bộ xã > Trực xã, Cán bộ thôn bị khoanh về đúng thôn mình. Host tách hẳn.

**Điểm nhỏ cần hỏi (không chặn):**
- ⚠ "Cấu hình LLM" hiện với **Cán bộ xã** — cấu hình AI (API key) nên chỉ để admin/Quản trị xã?
- "Cấu hình" hiện với mọi vai kể cả Trực xã / Cán bộ thôn — chưa kiểm read-only hay sửa được.
- API bị từ chối trả HTML + 200 (xem `Q-DIGO-26`).

### S-02 · (chi tiết lần đầu) Phân quyền 3 tầng cho vai `CAN_BO_THON`, ĐẠT

Đăng nhập `dangthinhung.pohang` / `xem account.md` · Organization `Thất Khê`. Header hiện đúng
"UBND xã Thất Khê / **Thôn Pò Háng**", badge user "dangthinhung.pohang / CAN_BO_THON".

| Tầng | Kết quả |
|---|---|
| **Menu** | Bị cắt đúng: chỉ còn Bảng điều hành · Bản đồ địa bàn · **Công việc của tôi** \| Sự cố đơn vị \| Báo cáo hiện trường · Gửi báo cáo định kỳ \| Sổ địa bàn thôn/tổ (5 mục) \| Tệp & văn bản · Cấu hình. **MẤT hết:** Phát hành chỉ đạo, Giao nhiệm vụ, Cảnh báo khẩn, Lịch công tác, Phản ánh của dân, Lịch trực, Loại vụ việc, Mẫu/Báo cáo định kỳ, **toàn bộ Sổ địa bàn xã/phường**, Quản lý người dùng, Quản lý đơn vị, Cấu hình LLM, Quản trị thông báo, Danh mục sổ địa bàn, **Develop tool**. |
| **Route (gõ URL thẳng)** | `/admin/users` → redirect `/auth/unauthorized` "Không đủ quyền truy cập — Tài khoản của bạn đã đăng nhập nhưng chưa được cấp quyền cho khu vực này". ✅ chặn |
| **API** | `GET /api/identity/users` · `/api/identity/roles` · `/api/saas/tenants` → **"Access denied!"** ✅ chặn. `GET /api/app/officer-context` → 200, trả **đúng 1 đơn vị "Thôn Pò Háng"** (không lộ thôn khác). ✅ scope đúng |

> ⚠ **API hygiene nhỏ:** endpoint bị từ chối trả **trang HTML "Access denied!" với HTTP 200** thay vì `403 JSON`
> — client API thật sẽ hiểu nhầm là thành công. Không phải lỗ hổng quyền (quyền vẫn bị chặn), nhưng sai contract.
> Trang `/auth/unauthorized` còn để **branding placeholder "React · Ant Design"**.

Bằng chứng: `evidence/digo-tenant-10-thon-access-users.png`.

### S-03 · Dữ liệu hiển thị — dashboard VẪN mock kể cả sau khi seed thật (khẳng định F-02)

Sau khi seed `Thất Khê` (thôn thật = **Nà Cài, Pò Háng, Bản Chắt, Bản Díu**), mở `/admin`:
dashboard **không đổi** — vẫn "87%", "22/24", mini-map thôn **Nà Lầu / Bản Cáy / Pắc Nà / Khuổi Ma…**
(0 thôn trùng với 4 thôn vừa seed), bảng xếp hạng vẫn 6 thôn mock. Vai `CAN_BO_THON` cũng thấy y
hệt dashboard xã-rộng đó (không scope về thôn mình). → **dashboard 100% mock, bất kể tenant có dữ liệu hay không.**

### S-04 · App di động `com.digitalgov.mobile` v1.0.1 — Dev ĐÃ cập nhật; lỗi: acc seed không login được

- **Bản mới:** versionName **1.0.1** (versionCode 2), cài **2026-08-28 11:56** — trước là v1.0.0/vc1 (2026-08-24).
- **UI đổi:** giờ là **màn đăng nhập trước** ("Đăng nhập hệ thống" — Tài khoản/Email/SĐT + Mật khẩu +
  Quên mật khẩu). Trước v1.0.0 vào thẳng màn "Cán bộ thôn". Tích hợp **bản đồ OSM** + **FCM push**.
- **Xác nhận từ user 2026-09-03 (nguồn chính, thiết bị thật):** app **kết nối server bình thường**,
  `admin` đăng nhập + thao tác OK. **LỖI thật:** tài khoản **seed** (`dangthinhung.pohang`…) **không
  đăng nhập được trên app** — dù cùng account đó QA **đăng nhập WEB thành công** (S-02).
- **Đính chính quan sát QA:** trên máy ảo MuMu, app báo "Không kết nối được máy chủ" — đây là **lỗi
  cục bộ máy ảo** (browser trên chính máy ảo mở web ra bình thường; `busybox wget` trả `308`; DNS OK).
  KHÔNG phải lỗi app. Bỏ giả thuyết "app trỏ sai URL / ngrok chết".
- **Nghi nguyên nhân acc seed không login app được (CHƯA xác nhận, `K-01`):** email chưa xác nhận ·
  cờ `ShouldChangePasswordOnNextLogin` · thiếu SĐT · client `DigitalGov_Mobile` giới hạn vai. `admin`
  tạo khác luồng nên không dính.
- **App login KHÔNG có ô chọn Organization/tenant** (web bắt buộc) — chưa rõ cơ chế chọn xã.
- Bằng chứng: `evidence/digo-tenant-11-mobileapp-v101-login-noserver.png` (máy ảo — lỗi cục bộ),
  `digo-tenant-12-emulator-browser-reaches-server.png`, `digo-app-v101.env*.txt`.

### S-05 · "Dev cập nhật tính năng mới" — quan sát menu web (Thất Khê, vai admin)

Menu web **về cơ bản giống 2026-08-27** — không thấy nhóm chức năng mới nào trên sidebar. Điểm khác/đáng chú ý:
- **Multi-tenant + Seeding + RBAC theo vai** giờ chạy được (2026-08-22 còn `Q-DIGO-02` "chưa sẵn sàng"). Đây là tiến bộ chính.
- Nhóm "Sự cố" tách rõ: "Hộp thư sự cố đơn vị" + "Lịch trực" + "Loại vụ việc"; "Báo cáo & Dữ liệu" có "Báo cáo hiện trường" riêng.
- **Chưa kiểm** BUG `L-01` (crash Lịch trực) đã fix chưa — cần đăng nhập lại vai admin/xã (hết thời lượng lượt này).
- Bản đồ OSM thật đã lên **app di động** (chưa rõ web `/admin/map` — 2026-08-27 còn là mock).
- **Kết luận thẳng:** để biết chính xác Dev thêm/sửa gì cần **changelog của Dev** hoặc so diff build — QA không dựng lại được từ UI.

---

## Việc cần người quyết / câu hỏi (Phase 8)

| Q | Vấn đề | Cần ai |
|---|---|---|
| **Q-DIGO-22** | `POST /api/saas/tenants` 500 — tạo tenant hỏng hoàn toàn (F-01). Nguyên nhân server? | Dev / DevOps |
| **Q-DIGO-23** | Bảng điều hành + Cổng công khai hardcode dữ liệu demo, không nối dữ liệu tenant (F-02). Có phải chủ đích giai đoạn demo không? Bao giờ nối API thật? | Dev / PO |
| **Q-DIGO-24** | Dữ liệu tenant `Hữu Lễ` bị làm rỗng (0 đơn vị, 1 user) so với 2026-08-27 (10 đơn vị, 15 user). Ai reset, có phải quy trình chuẩn "reset rồi seed lại" không? | Dev |
| **Q-DIGO-04** (mở rộng) | Bộ account chuẩn giờ **seed được** (`/admin/dev-tools/seeding`): 4 vai (QUAN_TRI, CAN_BO_XA, TRUC_XA, CAN_BO_THON) + admin. Thiếu `QUAN_TRI_THON`. Seed dùng tên cố định trùng nhau giữa các tenant → `account.md` phải ghi rõ tenant. Tài khoản `admin` dùng chung Host + tenant — là 1 hay 2 user? | Dev / PO |
| **Q-DIGO-25** | App **v1.0.1** (Dev cập nhật 28/8): server OK, `admin` login app được. **Lỗi: tài khoản seed KHÔNG login được trên app** (cùng account đó login web OK). Nghi user seed thiếu điều kiện login mobile (email confirm / cờ đổi MK / SĐT / client theo vai). App login không có ô chọn tenant. | Dev |
| **Q-DIGO-26** | API bị từ chối quyền trả **HTML "Access denied!" + HTTP 200** thay vì `403 JSON`. Trang `/auth/unauthorized` để branding "React · Ant Design". | Dev (hygiene, không gấp) |
| *(ghi nhận)* | Tenant `Basic` (AI tắt) — hành vi `/admin/llm` chưa kiểm (chưa tạo tenant Basic). | QA sau |
| *(ghi nhận)* | BUG `L-01` (crash Lịch trực) — chưa recheck lượt này. | QA lượt sau |
| *(ghi nhận)* | Tenant `Chi Lăng` — chưa kiểm nội dung dữ liệu (thiếu account Chi Lăng). | user cấp account |

---

## Giới hạn của phép đo này

- **Không** kết luận gì về tenant `Chi Lăng` (thiếu account).
- **Không** kiểm được luồng tạo-tenant end-to-end (500 chặn ngay bước đầu).
- **Không** xác minh được AI/LLM *gọi thật* — feature bật nhưng chưa có provider key (đúng trạng thái quan sát, không phải lỗi).
- **Không** chạy lane security/perf (`D-03` cấm; `env=prod`).
- Nguyên nhân gốc của F-01/F-02/F-03 **chưa xác nhận** — cần log server / Dev.
