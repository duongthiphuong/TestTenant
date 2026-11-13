# Bộ dữ liệu quay video — Công cụ

Ngữ cảnh giả định: **cán bộ Văn phòng UBND xã Minh Phú** thao tác công việc hàng ngày trên Lumina.
Không dùng tiền tố QA/test trong tên file hay nội dung.

## File dùng khi quay

| STT | Công cụ | Kéo thả | Gõ/dán (dự phòng) |
|---|---|---|---|
| 1 | Soạn thảo công văn | `01-To-trinh-de-nghi-trien-khai-ke-hoach-Q4-2026.docx` | `01-Noi-dung-yeu-cau-soan-cong-van.txt` |
| 2 | Lập phương án phát triển KT-XH | `02-Bang-chi-tieu-KTXH-xa-Minh-Phu-2026-2027.xlsx` (+ tùy chọn `02b-...`) | `02-Chi-tieu-nhiem-vu-lap-phuong-an.txt` |
| 3 | Viết biên bản họp | `03-Phieu-ghi-chep-hop-giao-ban-tuan-12-11-2026.docx` | `03-Noi-dung-chinh-cuoc-hop.txt` |

## Sheet tổng hợp

Mở `00-Bang-du-lieu-quay-Cong-cu.xlsx`:
- Sheet **Chỉ tiêu KT-XH 2026**: bảng số liệu đẹp
- Sheet **Hướng dẫn quay & điền form**: map tool ↔ file ↔ cấu hình ↔ CTA

## Sinh lại

```bash
node projects/Lumina/docs/kich-ban-video/data/_gen-data-quay.js
```
