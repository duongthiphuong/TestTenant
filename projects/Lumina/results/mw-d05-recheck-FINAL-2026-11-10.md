# Recheck cuối — MW-PICKER + MW-F (2026-11-10)

Môi trường: `https://lumina-qctechnology.ddns.me` · alias admin · rule D-05.

## MW-PICKER → **FAIL** (giữ nguyên, đo chặt hơn)

- Run: `mw-d05-recheck-2026-11-10T08-50-19`
- Catalog API: **14** mẫu
- `/mau` exact: **8** mẫu (Hệ thống)
- **Thiếu 6/14:** Nghị quyết (cá biệt); Quyết định (cá biệt) quy định trực tiếp; Quyết định (quy định gián tiếp); Văn bản có tên loại; Giấy giới thiệu; Giấy nghỉ phép
- Kết luận: **Application Bug** theo D-05 (kỳ vọng đủ mẫu trong `/mau`)

## MW-F → **PASS** sau recheck đúng file (đổi phân loại)

| Lượt | Kết quả | Phân loại |
|---|---|---|
| Batch đầu `mw-d05-…08-28-04` | File A≡B, không thấy QC-F-999 | FAIL — thực tế **Automation Issue** (bắt nhầm attachment cũ) |
| Recheck `…08-50-19` | Không bắt được download | BLOCKED dụng cụ |
| Probe `explore-mw-f-dl-probe` | Tải 2 file: `…09-RC2.docx` **không** mã; `…QC-F-999.docx` **có** `QC-F-999` | **PASS** sản phẩm |

- Hash mẫu gốc Giấy mời trước/sau: **không đổi** (L1 OK)
- Chat tuyên bố đã bổ sung: đúng với **file mới** đúng tên

## Tổng sau recheck

| ID | Batch đầu | Sau recheck |
|---|---|---|
| MW-PICKER | FAIL | **FAIL** (xác nhận 6/14) |
| MW-F | FAIL | **PASS** (lỗi đo lần 1) |
| Các lane khác | PASS | không đổi |

Artifact probe F: thư mục `results/mw-d05-recheck-f-dl-*` · `downloads-summary.json`.
