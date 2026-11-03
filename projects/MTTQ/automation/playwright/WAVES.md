# MTTQ — Wave gen Playwright POM (full dự án)

Mục tiêu: phủ **luồng dài chính** toàn MTTQ bằng suite `automation/playwright/`, không ôm hết ~1400 case Excel.

Mỗi wave = một lần gọi `/gen-test-script MTTQ --wave=Wn` (sau khi feature đã có `auto-testcase.json`, hoặc gen-tc-auto trước).

**Nguyên tắc**
- `auto-testcase.json` **không** còn cắt chỉ happy: gồm `happy` + `negative`/`toast` + `e2e` luồng dài
- Gen script: `--tags=main_path,e2e,toast,negative` (hoặc `--all-smoke`). `--main-path` thuần chỉ khi cần daily siêu mỏng
- Wave sau phụ thuộc POM/fixture wave trước — **không nhảy cóc** qua W0
- Sheet Excel có 0 case → wave chỉ scaffold “mở trang + smoke control”, hoặc BLOCKED chờ gen manual trước
- Không trộn với `automation/qa/playwright-pub/` / engine JS cũ
- Case toast: expected phải chép **nguyên văn** thông báo UI (không bịa chữ)

**Map feature slug** → thư mục `projects/MTTQ/features/{slug}/auto-testcase.json`

---

## Tổng quan wave

| Wave | Tên | Feature slug(s) | ~script main-path (ước lượng) | Phụ thuộc |
|---|---|---|---|---|
| **W0** | Nền tảng | `dang-nhap`, `_shared` | ~12 (happy+toast+e2e) | — |
| **W1** | Cổng dân | `dashboard-cong-khai`, `gui-kien-nghi`, `tra-cuu`, `tin-tuc`, `huong-dan` | ~15+ | W0 |
| **W2** | Hồ sơ lõi E2E | `hoso`, `chi-tiet-hoso`, `tongquan` | ~15+ | W0 |
| **W3** | Quy trình động | `quy-trinh` | 2–4 | W0, W2 |
| **W4** | Phân quyền cổng | `phan-quyen` | 5–8 | W0, W2 |
| **W5** | Đăng ký + nhánh hồ sơ | `dang-ky`, `huy-ho-so`, `nghi-trung` | 4–7 | W0, W1/W2 |
| **W6** | Báo cáo | `bao-cao` | 2–4 | W0 |
| **W7** | Danh mục | `danh-muc` | 4–8 | W0 |
| **W8** | Identity & org | `nguoi-dung`, `don-vi` | 3–5 | W0, W4 |
| **W9** | Hệ thống phụ | `cms-thong-bao`, `hub-app-settings` | 4–6 | W0 |

Ước lượng cả bộ daily sau W0–W5: **~30–45** test main-path. W6–W9 bổ sung khi ổn định.

---

## W0 — Nền tảng (bắt buộc đầu tiên)

**Làm gì**
- Scaffold `package.json`, `playwright.config.ts`, `fixtures/` (auth `.auth/{role}.json`), `pages/layout`, `pages/login`
- 1–2 case đăng nhập thành công (admin / một role nghiệp vụ)
- Gate `MTTQ_ALLOW_CREATE` (mặc định tắt mutate)

**Nguồn:** sheet `Đăng nhập` → JSON đã mở rộng (~12): happy + toast sai TK/MK + validation trống + e2e login→Petitions→logout

**Lệnh**
```
/gen-testcase auto dang-nhap          # nếu chưa có JSON
/gen-test-script MTTQ --wave=W0
```

**Xong khi:** `npx playwright test` chạy được login + vào `/admin/Home` có bằng chứng; credential chỉ từ `account.md`/`.env`.

---

## W1 — Cổng dân

| Feature | Sheet / nguồn | Main-path lấy gì |
|---|---|---|
| `dashboard-cong-khai` | Dashboard công khai (304) | Mở `/`, đổi năm/tháng cơ bản, thấy bảng (không ôm filter biên/XSS) |
| `gui-kien-nghi` | Gửi kiến nghị (36) | 1 lần gửi thành công đã login → mã hồ sơ `QA-AUTOTEST` |
| `tra-cuu` | Tra cứu hồ sơ (8) | Tra cứu đúng mã vừa tạo / mã fixture |
| `tin-tuc` | Tin tức (11) | Mở list + 1 chi tiết |
| `huong-dan` | Hướng dẫn sử dụng (14) | Mở trang |

**Lệnh:** `/gen-test-script MTTQ --wave=W1`  
**Xong khi:** citizen path đọc + 1 submit xanh; cleanup queue có hồ sơ tạo ra.

---

## W2 — Hồ sơ lõi E2E

| Feature | Sheet | Main-path |
|---|---|---|
| `hoso` | Hồ sơ kiến nghị (183) | List + tạo thủ công (role đúng) + thấy ở Đang xử lý |
| `chi-tiet-hoso` | Chi tiết hồ sơ (25) | **Một** đường đời rút gọn: tiếp nhận → chuyển bước → (tối thiểu tới phân loại / giao) — không đủ mọi nhánh |
| `tongquan` | Dashboard tổng quan (166) | Mở Home admin, KPI/load không lỗi |

Phụ thuộc tài khoản `QA-AT-*` nhiều role. Hồ sơ test prefix `QA-AUTOTEST`.

**Lệnh:** `/gen-test-script MTTQ --wave=W2`  
**Xong khi:** tạo được hồ sơ và đi được ≥1 chuyển bước có assert trạng thái/bước đọc từ UI (không suy từ tên bước — README §4.2).

---

## W3 — Quy trình

**Nguồn:** sheet `Quy trình` (10) + quan sát cấu hình QT_TINH  
**Main-path:** mở `/admin/WorkflowConfig`, đọc được danh sách bước; **không** sửa/xoá bước trên UAT trừ khi có cờ riêng + QA đồng ý.  
**Lệnh:** `/gen-test-script MTTQ --wave=W3`

---

## W4 — Phân quyền (cổng, không từng nút)

**Nguồn:** sheet `phân quyền` (390) — chỉ case “đăng nhập role X → vào được / không vào được menu hoặc màn”  
**Không** gen hết INT02 field-level trong wave này.  
**Lệnh:** `/gen-test-script MTTQ --wave=W4`  
**Xong khi:** 3–5 role đại diện (Ban, MTTQ, HĐND, UBND, Viewer) assert cổng đúng.

---

## W5 — Đăng ký + nhánh hồ sơ

| Feature | Nguồn thư mục / sheet | Main-path |
|---|---|---|
| `dang-ky` | `testcases/dang-ky/` | 1 đăng ký thành công (hoặc BLOCKED nếu UAT cấm tạo user thật — hỏi QA) |
| `huy-ho-so` | `testcases/huy-ho-so/` | 1 hủy tiếp nhận → `CANCELLED` theo `D-29`/`D-32` |
| `nghi-trung` | `testcases/canh-bao-nghi-trung/` | 1 lần hiện popup nghi trùng khi tạo trùng |

**Lệnh:** `/gen-test-script MTTQ --wave=W5`

---

## W6 — Báo cáo

Sheet `Báo cáo` hiện **0 case** trên xlsx → trước hết cần `/gen-testcase manual` hoặc auto từ docs, rồi mới script.  
Main-path mục tiêu: mở list → (nếu được) 1 luồng gửi báo cáo theo `D-02`/`D-04`.  
**Lệnh:** `/gen-test-script MTTQ --wave=W6` (BLOCKED nếu chưa có auto JSON).

---

## W7 — Danh mục

Gộp các sheet catalog đang 0 case / hoặc có case sau này:

`Lĩnh vực`, `Nhóm lĩnh vực`, `Đối tượng`, `Tỉnh - TP`, `Xã - Phường`, `Trạng thái`, `Cấp đơn vị`, `Cấu hình lọc trùng`

Main-path mỗi màn: mở + tìm kiếm/list không 500. CRUD chỉ khi đã có TC High và cờ create.  
Feature slug gộp: `danh-muc` (một spec nhiều describe) hoặc tách sau.

---

## W8 — Identity & tổ chức

`Người dùng`, `Đơn vị tổ chức`, (smoke `Loại claim` / `Nhật ký bảo mật` nếu cần)  
Main-path: mở list user; không tạo user hàng loạt trên UAT trừ QA đồng ý (`D-31` đã có runner riêng — có thể wrap, không nhân bản).

---

## W9 — Hệ thống phụ

`Thông báo`, `Đăng bài`, `Quản lý thông báo`, `Cấu hình Hub`, `Kết nối Hub`, `Cập nhật APK`, `Phiên bản app`, `Cài đặt`, `Nhật ký kiểm tra`, `Thông tin trang`, `Mẫu email`, `Seed dữ liệu mẫu`, `Yêu cầu xóa tài khoản`, `Hướng dẫn sử dụng quản trị`

Chỉ **mở trang + title/heading** — không seed/hub mutate trên UAT chung.

---

## Thứ tự chạy đề xuất

```
W0 → W1 → W2 → W3 → W4 → W5 → (ổn định daily)
         ↘ W6 (khi có TC báo cáo)
         ↘ W7 → W8 → W9 (smoke admin)
```

Sau mỗi wave: QA review script (`H-01`) → merge vào suite → mới sang wave sau.

---

## Theo dõi tiến độ

| Wave | auto JSON | Script POM | Daily | Ghi chú |
|---|---|---|---|---|
| W0 | ☑ | ☑ | ☐ | 2026-11-03 · A_DN_01 + A_DN_108 + auth setup pass trên UAT |
| W1 | ☑ | ☑ | ☐ | 2026-11-03 · A_DC/GUI_01/TR/TT/HD pass; A_GUI_02 skip CAPTCHA (cần interactive) |
| W2 | ☑ | ☑ | ☐ | 2026-11-03 · A_HS_01/02, A_CT_01, A_TQ_01 · cần MTTQ_ALLOW_CREATE=1 |
| W3 | ☑ | ☑ | ☐ | 2026-11-03 · A_QT_01 read-only QT_TINH |
| W4 | ☑ | ☑ | ☐ | 2026-11-03 · A_PQ_01…05 (Ban/MTTQ/HĐND/UBND/Viewer) |
| W5 | ☑ | ☑ | ☐ | 2026-11-03 · A_DK_01 (không tạo user) · A_HUY_01 · A_NT_01 |
| W6 | ☑ | ☑ | ☐ | 2026-11-03 · A_BC_01 smoke Reports (sheet TC vẫn 0) |
| W7 | ☑ | ☑ | ☐ | 2026-11-03 · A_DM_01 catalog smoke |
| W8 | ☑ | ☑ | ☐ | 2026-11-03 · A_ND_01 Users + OU |
| W9 | ☑ | ☑ | ☐ | 2026-11-03 · A_SYS_01; AuditLogs UAT có thể 500 (ghi nhận, không fail wave) |

Cập nhật bảng này khi xong từng cột (không để trạng thái chỉ trong chat).
