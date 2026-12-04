# Verify #8724 — REOPEN

**ADO:** [#8724](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8724)  
**Title:** [Tài liệu phiên] Nhóm: tên khoảng trắng · xóa nhóm còn file ở gốc · thiếu ô chuẩn bị chung (L-144)  
**Scope:** `HKG_TLT_115`, `HKG_TLT_119`, `HKG_TLC_116` · runner `projects/HKG/run-full-tl-d102.cjs`  
**Ngày:** 2026-12-03 · **Hệ:** `https://imeeting.ddns.net` · commit `d9d803e` · bundle `app-D2NDhJPC.js`

## Kết luận

**REOPEN** — chứng nhân PASS nhưng cả 3 case phạm vi **chưa PASS** ở vòng 1; dừng theo protocol (không chạy ×3).

| Bước | Kết quả |
|------|---------|
| Witness `HKG_TLC_117` | **PASS** |
| Scope batch (lần 1) | **FAIL** `TLT_115`, **FAIL** `TLT_119`, **BLOCKED** `TLC_116` |
| Scope batch (lần 2–3) | **NOT RUN** |

## Witness — `HKG_TLC_117`

- **Lệnh:** `node --use-system-ca projects/HKG/run-full-tl-d102.cjs HKG_TLC_117`
- **Kết quả:** PASS — Thấy ô người duyệt; khóa=null
- **Output:** `projects/HKG/results/full-tl-d102-2026-12-03T03-04-46/`

## Case phạm vi

### `HKG_TLT_115` — REOPEN

- **FAIL (1/1):** Còn input tên nhóm toàn khoảng trắng (check «chặn tên khoảng trắng» = false)
- **Evidence:** `full-tl-d102-2026-12-03T03-06-23/evidence/HKG_TLT_115/HKG_TLT_115__sau.png`

### `HKG_TLT_119` — REOPEN

- **FAIL (1/1):** Xóa nhóm Mat — nhóm mất nhưng file không về đúng kỳ vọng D-102 (vẫn lỗi «nhóm Mat đã mất» / «file không về nhóm gốc»)
- **Evidence:** `.../evidence/HKG_TLT_119/HKG_TLT_119__sau-xoa.png`

### `HKG_TLC_116` — REOPEN

- **BLOCKED (1/1):** Không mở được ô «Cá nhân/Đơn vị chuẩn bị» (select không visible, timeout 30s) — khớp triệu chứng thiếu ô chuẩn bị
- **Evidence:** `.../evidence/HKG_TLC_116/HKG_TLC_116__err.png`

**Batch output:** `projects/HKG/results/full-tl-d102-2026-12-03T03-06-23/`

## ADO

- **Không** chuyển sang Done / Verified.
- **Khuyến nghị QA:** giữ **Ready For Test** hoặc **Reopen** tùy quy trình team; fix chưa được chứng minh trên scope L-144.