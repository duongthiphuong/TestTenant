# Overlay — dự án Portal (ETP Lạng Sơn)

Đọc kèm `projects/Portal/testproject.yml` và `projects/Portal/README.md`.

## Đường dẫn

| Mục | Giá trị |
|---|---|
| Project root | `projects/Portal/` |
| Auto JSON | `features/{feature}/auto-testcase.json` |
| Playwright root | `automation/playwright/` — **tách** khỏi `testcases/scripts/wave*_runner.mjs` (legacy) và `perf/` |
| **Wave plan** | `automation/WAVES.md` — W0…W4 |
| Manual / Excel | `testcases/testcase_Portal.xlsx` |
| Accounts | `account.md` — user `quantri` + `Password:` (gitignore) |
| Base URL | `PORTAL_BASE_URL` hoặc `targets[]` |
| Target dự kiến (E-02) | `PORTAL_TARGET_DU_KIEN` |
| Prefix data | `QA-AUTOTEST` |

## Wave

1. **W0** — SSO login + theme phủ định (canary)
2. **W1–W3** — đã có sheet Excel + runner legacy; POM bổ sung dần
3. **W4** — `bug-regression` (`PORTAL-BUGREG_*`) từ sheet Bug regression

```
/gen-test-script Portal --wave=W4 --main-path
```

## Auth & an toàn

- ⛔ Nhiều tenant **đang vận hành thật** — không mutate theme/logo; không submit tin hàng loạt; không load TKB dual-job khi chưa được đồng ý.
- Tạo dữ liệu chỉ khi `PORTAL_ALLOW_CREATE=1` trên UAT/canary.
- Credential: `account.md` / `ETP_ADMIN_PASSWORD` / `PORTAL_ADMIN_PASSWORD` — không hardcode.

## Lọc

Mặc định `--main-path`: P0/P1 + tag `main_path`/`e2e`.  
RFT ưu tiên trong W4. Case cần tenant Sở / MN Bắc La riêng → `test.skip` + BLOCKED nếu URL chưa chốt.

## Chốt đợt 2026-11-04 (QA)

| Mục | Quyết định |
|---|---|
| `PORTAL_ALLOW_CREATE` | Chỉ bật trên **canary UAT** khi chạy case mutate; mặc định tắt; cleanup `QA-AUTOTEST` bắt buộc |
| W1 | `--all-smoke` — toàn bộ case trong `features/toa-soan/auto-testcase.json` |
| W2–W3 | **Chuyển POM** (không lấy legacy runner làm đích cuối) |
| Daily | Vẫn chỉ W0 cho đến khi QA chốt thêm |

### Tenant URL (từ `docs/tenants/`)

File runtime: `automation/playwright/data/tenant-targets.json` (env ghi đè).

| Biến | Mặc định | Nguồn |
|---|---|---|
| `PORTAL_THCS_BASE_URL` | `https://ththcsquocvietph2.langson.edu.vn` | `Tenant_thcs.xlsx` STT1 |
| `PORTAL_SO_GD_BASE_URL` | `https://langson.edu.vn` | `Tenant_So,GDTX,DTNT.xlsx` STT1 |
| `PORTAL_MN_BAC_LA_BASE_URL` | `https://mnbacla.langson.edu.vn` | `Tenant.xlsx` STT94 |

BUGREG_05/06/19 · 09→11 · 18 dùng các URL này. Sở/THCS/MN ở đây là **live** `*.langson.edu.vn` — chỉ đọc; mutate chỉ trên UAT canary.
