# Verify #8821 — PASS (Done candidate)

**ADO:** [#8821](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8821)  
**Case:** `HKG_LT_8821`  
**Title:** Không hiển thị biểu mẫu PDF khi tạo giấy mời từ biểu mẫu  
**Môi trường:** `https://imeeting.ddns.net` (HKG stag) · `admin_A`  
**Ngày verify:** 2026-12-03 · **runId:** `202612031009`–`202612031010`

## Kết luận

**Verdict: PASS** — 3/3 lượt probe ổn định (policy: PASS lần 1 → xác nhận thêm 2 lượt).

Khi admin có biểu mẫu **Loại mẫu = PDF** (8 dòng, gồm Giấy mời), picker **«Chọn biểu mẫu giấy mời»** (mở qua **Tạo mới từ biểu mẫu** trên form phiên Công bố) hiển thị các dòng **`.pdf`** (vd. `BM_GiayMoi_Hop_BanChiDao_CCHC.pdf`), không còn chỉ Word.

## Bước đã chạy

1. `/admin/identity/dynamic-forms` — đếm 11 biểu mẫu; **8 PDF**, **3 Word** (cột Loại mẫu).
2. Sửa phiên QA (`QA-AUTOTEST …`) → **Tạo mới từ biểu mẫu** → đọc danh sách picker.

## Bằng chứng

- `evidence/8821/admin-forms-1796267463474.png`
- `evidence/8821/picker-1796267485580.png` (lượt 3/3)

## Probe

```bash
node --use-system-ca projects/HKG/results/verify-rft-p2-20261203/probe-8821-pdf-template-picker.js
```

**ADO:** không đổi state — QA khuyến nghị chuyển **Done** khi PM duyệt.