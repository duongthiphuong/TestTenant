# Recheck ADO #8694 — BLOCKED

- URL: `https://ubmattran-caobang.ddns.net`
- Commit kho: `060ded4`
- Thời điểm: 2026-11-25T03:48:17.693Z → 2026-11-25T03:49:47.539Z
- Tài khoản: admin_A · songanh_A · QA-AT-mttq-tinh
- Seed long: `QA-AUTOTEST-8694-Nghị quyết Quy định mức chi hỗ trợ hoạt động tiếp xúc cử tri và tiếp nhận ý kiến phản ánh kiến nghị của Nhân dân trên địa bàn tỉnh Cao Bằng năm 2026 kèm phụ lục hướng dẫn thực hiệ.pdf` (200 ký tự)

## Verdict: **BLOCKED**
locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('#modalAddPetitionResultFiles button[type=submit]')
    - locator resolved to <button type="submit" class="btn btn-primary" data-cv-petition-result-upload-submit="">…</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div tabindex="-1" role="dialog" aria-modal="true" aria-live="assertive" aria-labelledby="swal2-title" aria-describedby="swal2-html-container" class="swal2-popup swal2-modal swal2-icon-warning swal2-show">…</div> from <div data-swal2-theme="light" class="swal2-container swal2-center swal2-backdrop-show">…</div> subtree intercepts pointer events
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div tabindex="-1" role="dialog" aria-modal="true" aria-live="assertive" aria-labelledby="swal2-title" aria-describedby="swal2-html-container" class="swal2-popup swal2-modal swal2-icon-warning swal2-show">…</div> from <div data-swal2-theme="light" class="swal2-container swal2-center swal2-backdrop-show">…</div> subtree intercepts pointer events
    - retrying click action
      - waiting 100ms
    57 × waiting for element to be visible, enabled and stable
       - element is visible, enabled and stable
       - scrolling into view if needed
       - done scrolling
       - <div tabindex="-1" role="dialog" aria-modal="true" aria-live="assertive" aria-labelledby="swal2-title" aria-describedby="swal2-html-container" class="swal2-popup swal2-modal swal2-icon-warning swal2-show">…</div> from <div data-swal2-theme="light" class="swal2-container swal2-center swal2-backdrop-show">…</div> subtree intercepts pointer events
     - retrying click action
       - waiting 500ms


## Chứng nhân
- PASS · file ngắn hiện ổn, không tràn · HS `KN-20261125-B4521275`

## Case gốc ×3

## Evidence
- Thư mục: `projects/MTTQ/results/recheck-buglist/2026-11-25-verify-8694-2026-11-25T03-48-17/evidence/`