# Overlay — dự án MTTQ

Đọc kèm `projects/MTTQ/testproject.yml` và `projects/MTTQ/README.md`.

## Đường dẫn

| Mục | Giá trị |
|---|---|
| Project root | `projects/MTTQ/` |
| Auto JSON | `features/{feature}/auto-testcase.json` (tạo bởi gen-tc-auto) |
| Playwright root (suite gen bởi skill này) | `automation/playwright/` — **tách** khỏi `automation/qa/playwright-pub/` (suite PUB viết tay) và engine JS `automation/qa/engine/`, `automation/phanquyen/` |
| **Wave plan (full MTTQ)** | `automation/playwright/WAVES.md` — W0…W9; gọi `/gen-test-script MTTQ --wave=Wn` |
| Manual / CASE-LIST | `testcases/` · module list: `testcases/dat-danh-sach-module.mjs` |
| Accounts | `account.md` (gitignore) · `automation/tai-khoan/tai-khoan.json` |
| Base URL | `targets[]` trong `testproject.yml` (vd UAT Cao Bằng) |
| Prefix data | `QA-AUTOTEST` |
| Selector cache (tham khảo, không copy secret) | `cache/selectors.mttq.json` nếu có |

## Wave — bắt buộc khi gen full dự án

Không gen một phát cả Excel (~1400 case). Làm theo `WAVES.md`:

1. **W0** nền tảng + đăng nhập trước mọi wave khác  
2. **W1–W5** = lõi daily (cổng dân → hồ sơ E2E → QT → PQ cổng → nhánh)  
3. **W6–W9** = báo cáo / danh mục / identity / hệ thống phụ (nhiều sheet đang 0 case → gen TC trước)

Mỗi wave xong → tick bảng tiến độ trong `WAVES.md` → QA review → mới W tiếp.

## Auth & an toàn UAT

- UAT có dữ liệu công dân thật — không mutate hồ sơ có sẵn; mọi bản ghi test dùng prefix `QA-AUTOTEST`.
- Cờ tạo dữ liệu (khi scaffold): tôn trọng pattern đã có ở playwright-pub (`MTTQ_ALLOW_CREATE`) nếu reuse helper; suite mới dưới `automation/playwright/` nên có gate tương đương trong config/README cục bộ.
- Session role: fixture đọc alias từ `account.md` / env (`MTTQ_QA_PASS`, …) — không ghi mật khẩu vào spec.
- `ignoreHTTPSErrors` có thể cần (ddns) — chỉ bật trong config, ghi rõ lý do.

## Seed / cleanup

- Ưu tiên API identity / nghiệp vụ đã dùng trong `automation/qa/engine` và `automation/phanquyen` — bọc lại vào `apis/` của playwright root thay vì gọi UI.
- Sau batch gen+chạy: sweeper prefix `QA-AUTOTEST` (`D-01`). Tham chiếu cleanup hiện có: `automation/qa/engine/cleanup-rpt.js`, `automation/phanquyen/cleanup.js`.
- Không dùng lại hồ sơ FIX/PUB cũ làm precondition cho case mới trừ fixture đã đăng ký README.

## Lọc case gợi ý MTTQ (cập nhật 2026-11-03)

QA yêu cầu **không** chỉ happy path. `features/*/auto-testcase.json` được phép và nên có:

| Tag | Mục đích |
|---|---|
| `happy` / `main_path` | Luồng đúng |
| `negative` + `toast` | Sai / thiếu field → **hiện toast hoặc validation** (chép nguyên văn UI) |
| `e2e` | **Một case = một luồng dài** (nhiều bước), không cắt vụn chỉ vì “1 action” |

Lệnh script mặc định khi gen full wave:

```
/gen-test-script MTTQ --wave=Wn --tags=main_path,e2e,toast,negative
```

Daily siêu mỏng mới dùng `--main-path` (chỉ tag main_path).

Vẫn loại: OTP/flood/captcha manual, case PENDING chưa chốt chữ thông báo — trừ khi user gọi tên ID. Case `A_DN_05` (sai MK trên TK thật) chỉ chạy khi có `TK_test_sai_mk`.

## Không làm

- Không đụng code trong `automation/qa/playwright-pub/` trừ khi user yêu cầu rõ migrate.
- Không coi `run-tc` replay là thay thế POM — hai đường song song: explorative vs suite daily.
