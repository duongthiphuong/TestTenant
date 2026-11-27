# Bộ tài liệu hành chính (seed / demo)

Chủ đề mặc định: **Ban Chỉ đạo CCHC — UBND Thành phố Hà Nội** (dữ liệu minh họa, không phải văn bản thật).

| Thư mục | Dùng khi |
|---|---|
| [`bieu-mau/`](bieu-mau/) | Tạo **Biểu mẫu** trên `/admin/identity/dynamic-forms` — Loại biểu mẫu Giấy mời / Kết luận; Loại mẫu Word (`.docx`) hoặc PDF (`.pdf`) |
| [`tai-lieu-phien/`](tai-lieu-phien/) | Đính kèm tài liệu vào phiên họp seed / showcase |
| [`so-do/`](so-do/) | Ảnh sơ đồ phòng họp |

## `bieu-mau/` — gắn form Thêm biểu mẫu

| File | Loại mẫu | Loại biểu mẫu |
|---|---|---|
| `BM_GiayMoi_Hop_BanChiDao_CCHC.docx` | Mẫu Word | Giấy mời |
| `BM_ThongBao_KetLuan_PhienHop_CCHC.docx` | Mẫu Word | Kết luận |
| `BM_GiayMoi_Hop_BanChiDao_CCHC.pdf` | Mẫu PDF | Giấy mời |
| `BM_ThongBao_KetLuan_PhienHop_CCHC.pdf` | Mẫu PDF | Kết luận |

Sinh lại: `node shared/seed-documents/gen-bieu-mau-files.cjs`

Placeholder trong file khớp **Trường biểu mẫu** hệ thống: `{{Chu_Tri}}`, `{{Thu_Ky}}`, `{{Tieu_De}}`, `{{Noi_Dung}}`, `{{Ket_luan_cuoc_hop}}`, …
