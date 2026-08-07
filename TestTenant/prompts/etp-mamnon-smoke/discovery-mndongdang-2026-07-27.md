# Selector discovery run — mndongdang

- **Base URL:** https://mndongdang.langson.edu.vn/
- **Date:** 2026-07-27
- **Result:** PASS (all steps reachable; selectors captured)
- **Selectors file:** `prompts/etp-mamnon-smoke/selectors.etp-mamnon.json`

## Step results

| Step | Path / action | Status | Key selectors |
|------|---------------|--------|---------------|
| 01 | `/` homepage | PASS | `body.mamnon-body--home`, `p.etp-slideshow-hero__overlay-text`, `a.btn-login-icon` |
| 02 | `/gioi-thieu` | PASS | `h1.etp-content-page__title`, `.etp-content-page__crumb`, `h2.etp-about__subtitle` |
| 03 | `/tin-tuc-su-kien` | PASS | `h2.etp-content-page__title`, `p.etp-cat-page__empty`, `h3.etp-most-read-sidebar__title` |
| 04 | `/tin-tuc-su-kien/thong-bao` | PASS | `h2.etp-content-page__title` = Thông báo, crumb |
| 05 | `/hoi-dap` | PASS | `h1`, `button.etp-hoidap-btn-send`, `input.etp-hoidap-list-filter__input`, `p.etp-hoidap-empty__text` |
| 06 | `/chuyen-muc-nhan-su` | PASS | `h2.etp-content-page__title` = Nhân sự, `p.etp-nhansu-cat__empty` |
| 07 | Login via `a.btn-login-icon` → auth.qchub.vn | PASS | `#LoginInput_UserNameOrEmailAddress`, `#AuthLoginPassword`, `button.auth-btn-primary` |
| 08 | Post-login home | PASS | `button.etp-topbar__user-trigger`, login icon hidden, hero still visible |
| 09 | `/Admin/.../TinTuc/Create` | PASS | `.etp-editorial-edit-title`, `#title`, editors, sidebar fields, `Tạo tin` |
| 10 | `mndongdang-etest.../admin/exams` | PASS | doc title, `.ant-table`, `Tạo đề thi`, user `quantri` |

## Notes

- Login SSO host: `auth.qchub.vn` (ABP Auth). Same credentials across portal tenants of this theme.
- Etest host pattern: `{subdomain}-etest.{domain}` e.g. `mndongdang` → `mndongdang-etest.langson.edu.vn`.
- Empty content states (Chưa có tin / câu hỏi / hồ sơ) are **valid PASS**, not failures.
- Browser closed after discovery to clear session.
