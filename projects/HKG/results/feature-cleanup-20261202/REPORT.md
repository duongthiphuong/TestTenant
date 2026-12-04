# Dọn BLOCKED FEATURE — 2026-12-02

Đo lại / phân loại lại 11 ID có `blockedCause=FEATURE` trên sổ.

| ID | Trước | Sau | Ghi chú |
|---|---|---|---|
| HKG_TVT_72 | FEATURE | **PASS** | Runner chọn thư mục bằng checkbox (trước đó click vào trong thư mục). |
| HKG_TVT_85 | FEATURE | **PASS** | Tệp nằm trong «Thư mục gốc» của Thư viện dùng chung — sửa `sharedRow`. |
| HKG_GME_96 | FEATURE | **BLOCKED DATA** | UI giấy mời đã có (collapse); Lưu phiên bị «Chủ trì đang bận». |
| HKG_TLC_52 | FEATURE | **BLOCKED SPEC** | Không còn popup tìm kiếm nâng cao Người duyệt (TLPH_24). |
| HKG_TLC_53 | FEATURE | **BLOCKED SPEC** | Cùng gốc SPEC. |
| HKG_TLC_54 | FEATURE | **BLOCKED SPEC** | Cùng gốc SPEC. |
| HKG_QTP_07 | FEATURE | **BLOCKED TOOL** | `locator.fill` timeout khi dựng. |
| HKG_QTP_37 | FEATURE | **BLOCKED TOOL** | `locator.fill` timeout. |
| HKG_QTP_43 | FEATURE | **BLOCKED TOOL** | `locator.fill` timeout. |
| HKG_QTP_31 | FEATURE | **BLOCKED SPEC** | Không có ô tìm kết hợp bộ đếm. |
| HKG_QTP_14 | FEATURE | **BLOCKED FEATURE** | Vẫn thiếu gắn chủ đề vào nội dung / nút cây (Q-HKG-148). |

## Runner / hạ tầng đã chỉnh

- `run-wave6-gme-p1.js` — UI giấy mời mới (collapse), không còn gắn FEATURE khi chỉ lệch tab cũ.
- `run-wave6-tvt-p2.js` — chọn thư mục / `sharedRow` vào «Thư mục gốc».
- `run-w4-tlc-rest.js` — canary chấp nhận nút `+`; TLC_52–54 → SPEC.
- `run-w4-qtp-a.js` — hỗ trợ `ONLY=…`, EXPECT_URL = `L.BASE`, QTP_31 → SPEC.
- `sync-execution-registry.cjs` — TARGET = `https://imeeting.ddns.net`.

## Còn FEATURE thật

- `HKG_QTP_14` (và có thể case FEATURE khác ngoài lô 11 nếu sổ lệch).
