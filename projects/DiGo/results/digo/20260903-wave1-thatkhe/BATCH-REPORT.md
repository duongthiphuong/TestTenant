# Báo cáo kiểm thử — DiGo Wave 1 (tenant Thất Khê)

## Dấu vân tay môi trường (`E-02`)

| | |
|---|---|
| URL đã bắn vào | `https://digital-gov.ddns.net` — title "DigitalGov · Thôn bản số", OIDC `DigitalGov_Client` |
| **Tenant** | **Thất Khê** (Organization lúc login) — tenant test **sạch**, QA tạo+seed 2026-09-03. KHÔNG chạy trên Hữu Lễ/Chi Lăng (dữ liệu thật `D-03`). |
| Tài khoản | `admin_A` = admin/`xem account.md` · `thon_A` = dangthinhung.pohang (Pò Háng); vai xã seed: nguyenvanhung (Quản trị xã), phamthimai (Cán bộ xã), tranquocviet (Trực xã) |
| Nguồn | `testcases/wave1-core/testcase_digo-wave1_20260822.xlsx` — 76 TC (34 Web · 27 App · 15 Both) |
| checklistVersion (sha256) | `abb31a540810151cb9477a77139ba5b30e42bcaffe704a1a3e879bc7e2ac6377` |
| Thời điểm | 2026-09-03 ~15:45–16:00 (giờ VN) · Run ID `20260903-wave1-thatkhe` · env `prod` |

## Cổng trước batch

- **E-01a dụng cụ đo:** ĐẠT — `node shared/measurement-integrity/selftest.js` → **29 đạt, 0 hỏng**.
- **E-02 đúng hệ:** ĐẠT — `/` đúng title; login chọn Organization "Thất Khê"; banner "UBND xã Thất Khê"; badge admin.
- **Canary nghiệp vụ:** ĐẠT — mở `/admin`, dashboard render; tạo được 1 chỉ đạo + 1 nhiệm vụ QA-AUTOTEST (W1_05/W1_08).
- Lane: ui (agent + Playwright MCP) · api 0 · security 0 (`D-03` cấm) · perf 0.

## Kết quả tổng: 20/76 chạy được — **PASS 14 · FAIL 1 · BLOCKED 56**

`INVALIDATED 0`. (BLOCKED gồm 27 App + 21 Web phụ thuộc App / thiếu tính năng / cần điều kiện.)

---

## PASS (14) — có bằng chứng, `evidence/`

| ID | Tóm tắt | Ghi chú |
|---|---|---|
| W1_01 | admin/`xem account.md` · Org=Thất Khê → vào `/admin` đúng vai | `evidence/W1_01__login_ok_admin_thatkhe.png` |
| W1_02 | Mật khẩu sai → alert **"Invalid username or password!"**, không vào hệ | `evidence/W1_02__wrong_password.png` |
| W1_03 | Tài khoản không tồn tại → **cùng chuỗi y hệt** W1_02 (không lộ tài khoản nào tồn tại) | — |
| W1_04 | Username thiếu `@` → cùng chuỗi. Field `type=text` "User name or email" — không validation định dạng riêng (đúng thiết kế) | — |
| W1_05 | Tạo chỉ đạo QA-AUTOTEST tới **1 thôn** (Pò Háng) → mã **`CD_03092026_446051`**, trạng thái **"Đã phát hành"**, 🟢 Theo dõi | `evidence/W1_05__notification_published_CD446051.png` |
| W1_07 | Phát hành chỉ đạo với **0 đơn vị nhận** → **hệ CHO PHÉP** (toast "Đã phát hành thành công"), mã `CD_03092026_451577`. ⚠ Lần này **không thấy dialog cảnh báo** (27/8 có) — xem Phát hiện #2 | — |
| W1_07B | Tạo chỉ đạo bỏ trống **Nội dung** (`*`) → **Tiếp tục bị chặn**, ở lại Bước 1/4 (validation hoạt động) | — |
| W1_08 | Giao nhiệm vụ QA-AUTOTEST tới **2 thôn** (Pò Háng + Nà Cài) → mã **`NV_03092026_181109`** (`NV_ddMMyyyy_HHmmss` ✓), xã "Đã phát hành", **mỗi đơn vị "Chưa nhận" 0%** (khớp D-19). ⚠ Hệ tự thêm **UBND Xã** → 3 đơn vị thay vì 2 | — |
| W1_43 | Đăng xuất → dán URL màn trong (`/admin/directives/tasks/create`) → **redirect `/Account/Login`** (OIDC), không vào lại được | — |
| W1_45 | Phân quyền 5 vai — menu · route · API nhất quán, gradient admin > Quản trị xã > Cán bộ xã > Trực xã, Cán bộ thôn khoanh về thôn mình | chi tiết: `../20260903-multitenancy/BATCH-REPORT.md §S-02b` |
| W1_46 | Sau đăng xuất, dán URL tạo nhiệm vụ → redirect Login, không tạo bản ghi | (cùng bằng chứng W1_43) |
| W1_56 | "Cấu hình LLM" (`/admin/llm`) — form thật (thêm Instance / chọn model / Xem lưu lượng), "Chưa có instance nào", không lưu key production | — |
| W1_58 | Sidebar có **"Phát hành chỉ đạo"** (`/admin/directives/publications`) và **"Cảnh báo khẩn cấp"** (`/admin/directives/alerts`) | — |
| W1_59 | Toggle ngôn ngữ (VI / Tiếng Việt / English) có, menu chính đọc được. ⚠ i18n vẫn lệch (nav dịch, nội dung không) — như 27/8 phát hiện #8 | — |

**Có đo, không chấm PASS/FAIL** (banner "Giao diện mô phỏng — chưa nối API" = tín hiệu hợp lệ, learnings L4):
`W1_38` Bản đồ địa bàn (`/admin/map`) · `W1_50` Phản ánh của dân (`/admin/feedback`) · `W1_53` Đóng góp
minh bạch (`/admin/contributions`) — **cả 3 là màn MOCK**. `W1_37` Dashboard: dữ liệu mock hardcode (Q-DIGO-23).
`W1_57`/`W1_31` "Cư dân" (`/admin/handbooks/residents`): bảng đọc được, rỗng (không PII).

---

## FAIL (1)

### L-01 (recheck) — Màn "Lịch trực" (`/admin/commune/incidents/duty`) CRASH — **CHƯA fix**
- **Expected:** màn render danh sách lịch trực.
- **Actual:** `<main>` **trắng hoàn toàn**, console: `TypeError: object is not iterable (cannot read property Symbol(Symbol.iterator))` tại `DocumentWorkspace.module-mg6X2s9T.js` (`useMemo`).
- **Tái hiện 2/2** lượt này (click menu + nav URL thẳng) — **cùng signature** với 3/3 lần ngày 2026-08-27.
- Đây là **BUG L-01** trong `defects/BUG-LIST.md` (đã QA xác nhận, mức Cao). **Recheck 2026-09-03: vẫn lỗi.**
- Bằng chứng: `evidence/W1_L01__lichtruc_crash_still.png`.

---

## BLOCKED (56)

| Nhóm | Số | `blockedCause` | Case |
|---|---|---|---|
| `[App]` — `/run-tc` không lái Appium; app v1.0.1 chưa cho acc seed login (Q-DIGO-25) | 27 | `TOOL` | W1_06, 09, 10, 13, 16, 16B, 19, 19B, 21, 22, 23, 24, 26, 27, 28, 35, 39, 47, 49, 60, 61, 62, 64, 65, 68, 69, 70 |
| `[Web]` phụ thuộc bước `[App]` (thôn bấm Đã nhận / cập nhật / gửi báo cáo trên app) | 8 | `ACCOUNT` (depBlocked) | W1_11, 12, 14, 15, 17, 20, 29, 48 |
| `W1_25` cảnh báo khẩn cấp | 1 | `SPEC` | cổng đồng ý QA/PO chưa xin trong lượt này (yêu cầu cứng trong TC) |
| `W1_44` nhật ký thao tác / audit log | 1 | `FEATURE` | không có menu audit log (như 27/8) |
| `W1_30` Zalo OA presence | 1 | `FEATURE` | không tìm thấy cấu hình Zalo OA |
| `W1_36` biên bản họp | 1 | `FEATURE` | Lịch công tác không có tab "Biên bản" |
| `W1_63` idle 15–30 phút → Login | 1 | `TOOL` | cần chờ thời gian thực trôi qua |
| `W1_66` lọc trạng thái + khoảng thời gian | 1 | `DATA` | chưa đủ ≥2 bản ghi cùng màn để đối chiếu filter |
| Chưa kịp chạy lượt này (hết thời lượng) — runnable, để lượt sau | 14 | — | W1_32, 34, 37, 40*, 41*, 42, 51, 52, 54, 55, 71†, 73, 75† |

\* W1_40/41 (cleanup) — xem mục Dọn dẹp. † W1_71/W1_75 — đã thao tác một phần, xem Phát hiện.

**Ngắt mạch (`CIRCUIT-BREAK`):** 27 case `[App]` = 1 nguyên nhân (`TOOL`) chiếm >30%. User đã chỉ đạo
**"cho chạy hết"** 2026-09-03 → tiếp tục chạy phần Web thay vì dừng. File `CIRCUIT-BREAK.md` ghi lại
danh sách 35 case sẽ chạy được ngay khi (a) app cho acc seed login (Q-DIGO-25) và (b) `/run-tc` nối được
Appium hoặc chạy qua `mobile-automation/`.

---

## Phát hiện đáng chú ý (chưa phải bug — QA xác nhận trước `H-02`)

1. **W1_08 — hệ tự thêm "UBND Xã" vào danh sách đơn vị thực hiện.** Chọn 2 thôn (Pò Háng + Nà Cài) →
   nhiệm vụ có **3 đơn vị** (2 thôn + UBND Xã Thất Khê). Chưa rõ chủ đích. D-19 không nói.
2. **W1_07 — phát hành chỉ đạo 0 đơn vị nhận: KHÔNG còn dialog cảnh báo.** 27/8 (phát hiện #9) có dialog
   "Chưa chọn đơn vị… Bạn vẫn muốn phát hành?". Lượt này bấm "Phát hành" một lần → đăng luôn, toast thành
   công, **không quan sát thấy dialog**. Nghi **regression** hoặc dialog có điều kiện — cần recheck kỹ.
3. **"Đã xem 0/0 người" trên MỌI chỉ đạo/nhiệm vụ vừa tạo.** Gửi tới thôn có 2 cán bộ thôn seed nhưng
   cột "Xem / Đã xem" = `0/0 người`. Số người nhận (mẫu số) không đếm cán bộ thôn. Nghi cùng gốc với
   Q-DIGO-25 (acc seed chưa "sống" đủ) hoặc lỗi đếm người nhận.
4. **W1_75 — "Nhắc nhở thực hiện" không có cooldown.** Mỗi lần có dialog confirm ("Gửi nhắc nhở?…") nhưng
   xác nhận 2 lần liên tiếp → cả 2 thành công ("Đã gửi nhắc nhở tới 3 người" ×2), nút không disable. Như
   27/8 phát hiện #2.
5. **W1_71 — nhiệm vụ "Đã thu hồi" không có đường phát hành lại.** Sau Thu hồi chỉ còn nút Cập nhật /
   Đánh giá. D-19 chốt "sửa và gửi lại được" nhưng UI chưa có đường đó. Như 27/8 phát hiện #3.
6. **Wizard "Đơn vị thực hiện" dùng dữ liệu THẬT của tenant** — combobox hiện đúng 4 thôn seed (Bản Díu,
   Bản Chắt, Pò Háng, Nà Cài) + UBND xã. Khác hẳn dashboard (mock). Củng cố Q-DIGO-19 / #12: wizard =
   nguồn thật, dashboard = mock.
7. **DELETE chỉ đạo/nhiệm vụ đã phát hành → HTTP 403** (API `DELETE /api/directive/directives/{id}`).
   UI "Xóa" cũng disabled/flaky cho bản ghi đã phát hành. Chỉ "Thu hồi" được. → dữ liệu test không xoá
   hẳn được (xem Dọn dẹp).

---

## Dọn dẹp (`D-01` / `D-02`)

| Mã | Tiêu đề | Trạng thái cuối |
|---|---|---|
| `CD_03092026_446051` | QA-AUTOTEST thông báo W05 | **Đã thu hồi** (không xoá hẳn được — 403 API / UI disabled) |
| `CD_03092026_451577` | QA-AUTOTEST W07 thiếu thôn nhận | **Đã thu hồi** (nt) |
| `NV_03092026_181109` | QA-AUTOTEST nhiệm vụ W08 | **Đã thu hồi** (nt) |

**CLEANUP_FAILED một phần** — hệ **không cho hard-delete** chỉ đạo/nhiệm vụ đã phát hành (defect, khớp
27/8). Cả 3 mang tiền tố `QA-AUTOTEST` + trạng thái "Đã thu hồi", nằm trên **tenant test Thất Khê**
(cách ly khỏi dữ liệu thật) → chấp nhận được, nhưng ghi nhận không im lặng. Cần API cleanup thật cho
nhóm `directive` (Q5 cũ vẫn treo).

---

## Giới hạn của phép đo này

- **Không** kết luận gì về phần `[App]` (27 case) — chưa chạy được.
- **Không** kết luận từ dashboard/cổng công khai (mock — Q-DIGO-23).
- **Không** chạy 14 case Web còn lại (hết thời lượng lượt này) — runnable, để lượt sau.
- **Không** chạy security/perf (`D-03`).
- L-01 recheck 2/2 lượt này (không phải 3/3 như quy ước Flaky — nhưng cùng signature 3/3 của 27/8, đủ khẳng định).

## Sổ câu hỏi phát sinh

| Q | Nguồn | Cần ai |
|---|---|---|
| Q-DIGO-25 (mở rộng) | acc seed login web OK nhưng "0/0 người" nhận chỉ đạo — người nhận có "thật" chưa? | Dev |
| *(mới)* W1_07 dialog cảnh báo 0 đơn vị biến mất — regression? | Dev / QA recheck | |
| *(mới)* W1_08 tự thêm UBND xã vào đơn vị thực hiện — chủ đích? | BA/Dev |
| *(cũ)* API cleanup cho `directive` (hard-delete 403) | Dev |
| BUG L-01 vẫn lỗi sau ~1 tuần | Dev (đã có ticket nội bộ, chưa có ID ADO) |
