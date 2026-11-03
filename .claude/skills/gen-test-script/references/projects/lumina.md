# Overlay — dự án Lumina

Đọc kèm `projects/Lumina/testproject.yml` và `projects/Lumina/README.md`.

## Đường dẫn

| Mục | Giá trị |
|---|---|
| Project root | `projects/Lumina/` |
| Auto JSON | `features/{feature}/auto-testcase.json` (tạo bởi gen-tc-auto khi có) |
| Playwright root | `automation/playwright/` — **tách** khỏi `automation/smoke-*.js`, `automation/ocr-testdata/` |
| **Wave plan** | `automation/playwright/WAVES.md` — W0…W9; gọi `/gen-test-script Lumina --wave=Wn` |
| Manual / Excel | `testcases/testcase_Lumina.xlsx` |
| Accounts | `account.md` (gitignore) — section `User:` / `Admin:` + `email=` / `password=` |
| Base URL | `LUMINA_BASE_URL` hoặc `targets[]` trong `testproject.yml` |
| Target dự kiến (E-02) | `LUMINA_TARGET_DU_KIEN` — bắt buộc khớp BASE trước batch |
| Prefix data | `QA-AUTOTEST` |

## Wave — bắt buộc khi gen full dự án

Không gen một phát cả Excel. Làm theo `WAVES.md`:

1. **W0** login `/login-next` (`auth-email` / `auth-password` / `auth-submit`) + session `.auth/`
2. **W1–W3** = lõi daily (bộ dữ liệu → trợ lý hỏi đáp → tìm/trích dẫn)
3. **W4–W5** CNH / MAUVB — có thể BLOCKED nếu UI chưa có (smoke 2026-10-27)
4. **W6** nhóm — cần ≥2 user (Q-LUM-15)
5. **W7–W9** phụ / OCR bridge

Mỗi wave xong → tick bảng tiến độ trong `WAVES.md` → QA review → mới W tiếp.

## Auth & an toàn

- Nhiều hệ cùng mã nguồn, **khác route và dữ liệu** (`lumina.qctechnology.vn` vs `ai.quanglam.gov.vn` còn `/portal/...`). Assert host trước mọi batch.
- Session: fixture đọc `account.md` / env `LUMINA_*` — không ghi mật khẩu vào spec.
- Token sau login thường nằm `localStorage` (`Authorization` hoặc `token`) — assert kèm URL không còn `/login`.

## Seed / cleanup

- Prefix `QA-AUTOTEST`. Cờ tạo: `LUMINA_ALLOW_CREATE=1`.
- Tham chiếu cleanup/smoke đã có: `automation/smoke-cnh-mauvb.js`, seed trong `automation/cnh-seed-user-b.js`.
- OCR nặng giữ ở `automation/ocr-testdata` — W9 chỉ bridge, không nhét batch OCR vào POM.

## Lọc case gợi ý Lumina (cập nhật 2026-11-03)

Giống MTTQ: **không** chỉ happy. JSON W0–W3 đã có tag:

| Tag | Mục đích |
|---|---|
| `happy` / `main_path` | Login OK · tạo bộ · hỏi có nội dung · có citation chunk |
| `negative` + `toast` | Sai MK / trống field / trùng tên / hỏi ngoài phạm vi → toast hoặc validation (chép nguyên văn) |
| `e2e` | Một case = luồng dài (nhiều bước + cleanup) |

```
/gen-test-script Lumina --wave=Wn --tags=main_path,e2e,toast,negative
```

Daily mỏng: `--main-path`.  
Vẫn loại: OCR full corpus, load test, security lane — trừ khi user gọi tên.

## Không làm

- Không đụng `ocr-testdata` trừ wave W9 bridge hoặc user yêu cầu.
- Không coi `run-tc` replay là thay thế POM.
