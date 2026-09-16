# Session sheet — Monkey / Exploratory DiGo

- **Run ID:** 20260904-monkey
- **Thời điểm:** 2026-09-04T04:11:34Z → 04:13:27Z (UTC) · ~11:11–11:13 giờ VN
  (+ điều tra F-01 qua MCP ~04:00–04:08Z)
- **URL:** `https://digital-gov.ddns.net`
- **Tenant:** **Thất Khê** (verify từ `token.tenantid` = `3a237822-d031-ad4c-1fff-f80100b5de61`)
- **Tài khoản:** `nguyenvanhung` (QUAN_TRI — Quản trị xã) · `dangthinhung.pohang` (CAN_BO_THON) — alias, seed Thất Khê
- **Loại:** monkey (nav fuzz toàn sidebar + input fuzz benign + click an-toàn có blocklist) — KHÔNG mutate
- **Timebox:** ~15 phút + điều tra F-01
- **Evidence:** `results/digo/20260904-monkey/evidence/` (38 ảnh) · **Raw:** `monkey-ui.json`
- **Charter liên quan:** ET-01/02/03 (`testcases/wave1-core/charters_digo-wave1_20260822.md`) — không chạy trực tiếp (cần App)

---

## Đã đi qua

**PASS 1 — vai Quản trị xã (`nguyenvanhung`), 25 route:**
- Bảng điều hành · Bản đồ địa bàn · Phát hành chỉ đạo · Giao nhiệm vụ · Cảnh báo khẩn cấp · Lịch công tác
- Hộp thư sự cố đơn vị · **Lịch trực (CRASH)** · Loại vụ việc · Báo cáo hiện trường
- Mẫu báo cáo · Báo cáo định kỳ
- Cư dân · Hộ gia đình · Hộ nghèo/cận nghèo · Đối tượng chính sách · Hạ tầng & tài sản (trang PII — **không chụp chi tiết**, chỉ đếm dòng)
- Quản lý người dùng · Tệp & văn bản · Quản lý đơn vị · Cấu hình LLM · Quản trị thông báo · Danh mục sổ địa bàn · Cấu hình
- Input fuzz benign (chuỗi 300 ký tự / khoảng trắng / emoji / RTL / `-1` / `2e9` / `2026-02-29` / `2026-13-45` / `<>&"'\%_`) trên 14 màn có input — **fill rồi reload, KHÔNG submit**
- Click an-toàn (blocklist: đăng xuất / xoá / thu hồi / phát hành / gửi / lưu / duyệt / seed / reset…) — chỉ chạm nút xem/tab/quay lại

**PASS 1b — recheck BUG L-01** (`/admin/commune/incidents/duty`, nav URL thẳng).

**PASS 2 — vai Cán bộ thôn (`dangthinhung.pohang`):** gõ thẳng 4 URL admin-only.

**Điều tra F-01 (MCP):** đăng nhập/đăng xuất `admin` × nhiều Đơn vị + `nguyenvanhung` × Đơn vị đúng/sai, decode OIDC token mỗi lần.

---

## BUG (sản phẩm)

| Quan sát | Khớp / Trạng thái |
|---|---|
| **"Lịch trực" (`/admin/commune/incidents/duty`) crash trắng toàn trang** — `<main>` rỗng, cả sidebar mất. Tái hiện 2/2, vai Quản trị xã. | **BUG L-01** (`defects/BUG-LIST.md`) — recheck 4/9 **VẪN LỖI**, >1 tuần chưa fix. Bằng chứng `evidence/09-Lịch trực.png`, `crash__L-ch-tr-c.png`, `L01-lichtruc-recheck.png` |

Không có bug sản phẩm **mới** từ fuzz (fuzz benign không phá vỡ màn nào).

---

## ISSUE / quan sát (chưa đủ log bug — theo dõi)

1. **🔴 F-01 — Ô "Đơn vị" lúc login bị bỏ qua cho username `admin`.** Chọn "Hữu Lễ" → token ra
   `admin` của **Thất Khê** (`thatkhe@gmail.com`); script lượt 1 (không chọn được Đơn vị) → rơi vào
   **Hữu Lễ** (dữ liệu thật). Kết quả **không xác định**. Account seed tên riêng KHÔNG dính (chọn sai
   xã → chặn sạch). → **Q-DIGO-28**. Ảnh hưởng E-02 + D-03 mọi lượt dùng `admin`. Bảng bằng chứng: `BATCH-REPORT.md §F-01`.
2. **Màn "Cấu hình" (`/admin/settings`) là MOCK** — banner "Giao diện mô phỏng — chưa nối API".
   Mới. Bổ sung họ Q-DIGO-23. (`evidence/26-Cấu hình.png`)
3. **`/admin/org-units` vai QUAN_TRI:** 2× `403` console + `GET /Error?httpStatusCode=403` — trang vẫn
   render đủ 5 đơn vị. Cùng họ Q-DIGO-26 (403 trả HTML thay vì JSON).
4. **`/auth/unauthorized` vẫn để branding "React · Ant Design"** — Q-DIGO-26, chưa sửa.
5. Dashboard `/admin` vẫn mock hardcode (Q-DIGO-23) — 0 thôn trùng 4 thôn seed thật.
6. RBAC Cán bộ thôn: 4/4 route admin-only → `/auth/unauthorized`. ✓ (khớp S-02b)

---

## QUESTION

- **Q-DIGO-28** — `admin` login đa tenant: bug hay không hỗ trợ? (Dev/BA, gộp Q-DIGO-04)
- Q-DIGO-23 (mở rộng) — thêm `/admin/settings` vào danh sách mock; mốc nối API thật?
- Q-DIGO-26 (mở rộng) — 403 qua `/Error?httpStatusCode=` trên org-units.

---

## TC ĐỀ XUẤT

| # | Đề xuất | Rủi ro nếu bỏ sót |
|---|---|---|
| T1 | Case đăng nhập đa tenant: chọn Đơn vị X → assert `token.tenantid` == X; account không thuộc X → reject. | Đo/mutate nhầm tenant có dữ liệu thật (D-03) — đã xảy ra lượt này |
| T2 | Case: mỗi vai (5 vai) mở **từng** màn trong sidebar của vai đó → assert không blank, không 403 console, không mock-ngoài-dự-kiến. | Crash kiểu L-01 / màn mock lọt nghiệm thu |
| T3 | Case negative field (khi có ngưỡng từ BA): 14 màn có input hiện chưa có case boundary — chờ Q-DIGO-16 (whitelist) + ngưỡng. | Case biên trắng |

---

## Charter tiếp

- **Gate bắt buộc mọi lượt DiGo sau:** đăng nhập bằng account seed tên riêng (`nguyenvanhung` /
  `phamthimai` / `tranquocviet` / `dangthinhung.pohang`), **verify `token.tenantid` == Thất Khê**
  trước khi chạy. Không dùng `admin`. Đã ghi `run-tc/references/learnings.md`.
- ET-01/02/03 vẫn chờ: account App login được (Q-DIGO-25 — Dev đang fix) + Appium/`mobile-automation`.
- Recheck L-01 sau khi Dev báo fix.
- Monkey lần sau: bật `page.on('pageerror')`, chạy thêm vai `phamthimai` (Cán bộ xã) + `tranquocviet` (Trực xã).
  → **Đã chạy** 2026-09-04 · Run ID `20260904-monkey-r2` — xem `../20260904-monkey-r2/ET-MONKEY.md`.
