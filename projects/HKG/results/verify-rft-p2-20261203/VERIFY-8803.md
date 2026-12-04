# Verify #8803 — REOPEN (FAIL)

**ADO:** [#8803](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8803)  
**Case:** `HKG_LT_8803`  
**Title:** Không mở được file PDF trên thư viện tài liệu  
**Môi trường:** `https://imeeting.ddns.net` (HKG stag) · `admin_A`  
**Ngày verify:** 2026-12-03 · **runId:** `202612031005`

## Kết luận

**Verdict: REOPEN** — lỗi vẫn tái hiện trên stag (1/1 lượt FAIL).

Mở `valid_pdf_1KB.pdf` tại **Thư viện cá nhân → Tài liệu của tôi** vẫn hiện toast/modal: **«Không mở được tài liệu này.»** — không có preview nội dung PDF.

## Witness (TVT)

- `W.sfOpen` → gốc FileManager có **Thư viện cá nhân** + **Thư viện dùng chung** (PASS).

## Checks

| Check | Kết quả |
|---|---|
| Upload/dùng PDF hợp lệ | PASS (`valid_pdf_1KB.pdf`) |
| Không báo «Không mở được tài liệu này» | **FAIL** |
| Viewer PDF | Không (chỉ shell modal + thông báo lỗi) |

## Bằng chứng

- `evidence/8803/preview-1796267158169.png`

## Probe

```bash
node --use-system-ca projects/HKG/results/verify-rft-p2-20261203/probe-8803-pdf-lib.js
```

**ADO:** không đổi state trong lượt này — QA khuyến nghị **Reopen** / giữ **Ready For Test** cho dev.