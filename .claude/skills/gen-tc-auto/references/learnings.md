# Bài học tích lũy — Automation TC

> Cập nhật sau mỗi lần QA chốt ở **gen-tc-auto Phase 6/7**.
> **Alex** (gen) và **Riley** (review) bắt buộc đọc file này trước Phase 1 / Bước 0.

Mục tiêu: lần gen/review sau **ít lặp lại** cùng một phản hồi — agent áp dụng quy tắc đã chốt,
không flag lại mục QA đã từ chối sửa.

---

## Quy tắc team đã chốt (áp dụng khi expand auto TC)

| Ngày | Feature | Quy tắc |
|------|---------|---------|
| 2026-12-15 | SmartAttend `smartattend` · QA `tất cả` Riley #1–#5 | Smoke từ SATUI P0: login · dashboard · list/CRUD Trường (C/U/D) · list/create HS · báo cáo · mở Nhân viên. Bỏ ★ HW. Cleanup `[UI]` + **CLEANUP_FAILED nếu ≤30s còn**. Mỗi TC tự login (không share session). HS: setup lớp `QA-AUTOTEST-LOP-{ts}` hoặc BLOCKED danh mục. Prefix + `Date.now()`. Chưa API → không bịa endpoint. |

---

## Mẫu đã chấp nhận — Riley không flag lại

| Mẫu | Ghi chú |
|-----|---------|
| `A_SA_*` + `main_path` + After CLEANUP_FAILED 30s | SmartAttend smoke 2026-12-15 — Riley chấp nhận sau QA `tất cả` |

---

## Phát hiện đã báo nhưng QA giữ nguyên

| Ngày | # issue | TC-ID | Lý do QA giữ nguyên |
|------|---------|-------|---------------------|
| _(chưa có)_ | | | |

---

## Cách ghi thêm (agent tự làm, không hỏi)

Sau Phase 6 khi user chốt xuất — cùng logic như `gen-tc-manual/references/learnings.md`.
