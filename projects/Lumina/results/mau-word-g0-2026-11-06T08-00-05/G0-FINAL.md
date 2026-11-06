# Giai đoạn 0 — Danh sách toàn bộ Mẫu Word

## Dấu vân tay môi trường
- URL đã bắn vào: https://lumina-qctechnology.ddns.me
- Tài khoản: admin
- Thời điểm: 2026-11-06T08:00:05Z
- Run ID: mau-word-g0-2026-11-06T08-00-05
- Bằng chứng ảnh: `evidence/01_mau_word_default.png`, `evidence/02_mau_word_tat_ca.png`
- File gốc đã tải: thư mục `mau-goc/` (14/14 HTTP 200)
- Text trích từ file gốc: `mau-goc-text/`

## 0.1 Danh sách UI — bộ lọc "Tất cả"
Header cột nguyên văn: "Tên" | "Loại" | "File" | "Phạm vi" | "Luồng" | "Nguồn" | "Thao tác"

1. Biên bản | Biên bản | nd30_08.docx | Dùng chung | Cấu trúc | Hệ thống |
2. Công điện | Công điện | nd30_06.docx | Dùng chung | Cấu trúc | Hệ thống |
3. Giấy mời | Giấy mời | nd30_07.docx | Dùng chung | Cấu trúc | Hệ thống |
4. Giấy nghỉ phép | Giấy nghỉ phép | Mau_1.10_-_Giay_nghi_phep_1011143252_2605082746.docx | Riêng | Tự do | — |
5. Công văn | Công văn | nd30_05.docx | Dùng chung | Cấu trúc | Hệ thống |
6. Giấy giới thiệu | Giấy giới thiệu | Mau_1.8_-_Giay_gioi_thieu_1011143252_2605082604.docx | Riêng | Tự do | — |
7. Văn bản có tên loại | Văn bản | Mau_1.4_-_Van_ban_co_ten_loai_1011143252_2605082055.docx | Riêng | Tự do | — |
8. Quyết định (quy định gián tiếp) | Quyết định | Mau_1.3_-_Quyet_dinh_(quy_dinh_gian_tiep)_1011143252_2605081844.docx | Riêng | Tự do | — |
9. Quyết định (cá biệt) quy định trực tiếp | Quyết định | Mau_1.2_-_Quyet_dinh_(ca_biet)_quy_dinh_truc_tiep_1011143252_2605081624.docx | Riêng | Tự do | — |
10. Nghị quyết (cá biệt) | Nghị quyết | Mau_1.1_-_Nghi_quyet_(ca_biet)_1011143252_2605081617.docx | Riêng | Tự do | — |
11. Báo cáo | Báo cáo | nd30_04.docx | Dùng chung | Cấu trúc | Hệ thống |
12. Quyết định | Quyết định | nd30_03.docx | Dùng chung | Cấu trúc | Hệ thống |
13. Nghị quyết | Nghị quyết | nd30_02.docx | Dùng chung | Cấu trúc | Hệ thống |
14. Văn bản hành chính chung | Văn bản | nd30_01.docx | Dùng chung | Cấu trúc | Hệ thống |

## 0.2 Tổng số
- Chuỗi góc dưới trang (nguyên văn): "Tổng 14"
- Số mẫu đếm UI: 14
- Số mẫu đếm API (`/api/v1/office-templates?format=docx`, total=14): 14
- Điểm lệch UI vs API vs "Tổng …": không
- File tải thành công: 14 · KHÔNG MỞ ĐƯỢC FILE: 0

## 0.3 Nhóm theo cột Nguồn trên UI

### Hệ thống (8)
1. "Biên bản"
2. "Công điện"
3. "Giấy mời"
4. "Công văn"
5. "Báo cáo"
6. "Quyết định"
7. "Nghị quyết"
8. "Văn bản hành chính chung"

### Nguồn UI hiển thị "—" (6) — API `is_official=false`, `visibility=private`, `fill_mode=freeform`
1. "Giấy nghỉ phép"
2. "Giấy giới thiệu"
3. "Văn bản có tên loại"
4. "Quyết định (quy định gián tiếp)"
5. "Quyết định (cá biệt) quy định trực tiếp"
6. "Nghị quyết (cá biệt)"

Ghi chú quan sát: trên UI cột Nguồn của 6 mẫu trên là "—" (không phải chữ "Tự tạo"). API không có field `source` dạng chữ; dùng `is_official` (true/false).

## 0.4 Trùng tên / gần giống
- Không có trùng tên khớp 100%.
- Gần giống:
  - "Quyết định" (Hệ thống, nd30_03.docx) · "Quyết định (quy định gián tiếp)" · "Quyết định (cá biệt) quy định trực tiếp"
  - "Nghị quyết" (Hệ thống, nd30_02.docx) · "Nghị quyết (cá biệt)"
  - "Văn bản hành chính chung" · "Văn bản có tên loại" (cùng Loại "Văn bản")
