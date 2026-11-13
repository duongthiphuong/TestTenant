# Báo cáo chạy CCT — Tóm tắt công văn
## Dấu vân tay môi trường
- URL dự kiến: https://lumina-qctechnology.ddns.me
- URL thực tế: https://lumina-qctechnology.ddns.me
- Thời điểm: 2026-11-10T08:49:16.237Z
- Run ID: cct-tom-2026-11-10T08-49-16
- Tài khoản: user
- Login: OK
- Tool: Tóm tắt công văn id=8e836aa8c71611f18f4407cf7b9df386
- Cổng môi trường: ĐẠT

## Kết quả case
| ID | Status | Chi tiết |
|---|---|---|
| `CCT_40` | PASS | Sau quét ready: Tóm tắt công văn Lịch sử Tiếp tục trong Trò chuyện NỘI DUNG CÔNG VĂN Chọn tệp Dán văn bản CC-BAD-0byte.docx Đang đọc tệp Chọn từ bộ dữ liệu .pdf, .doc |

## Tóm tắt
PASS 1 · FAIL 0 · BLOCKED 0

Bằng chứng: `C:/Users/PCTEST/Downloads/TestTenant/projects/Lumina/results/cct-tom-2026-11-10T08-49-16`

## LESSONS
- Selector chip mức/định dạng dễ trùng với nút khác — ưu tiên vùng CẤU HÌNH.
- CCT_37 lịch sử trống khó chứng trên UAT dùng chung → BLOCKED (cần user/phiên sạch).
- Q-LUM-33: mọi PASS ở trên là chức năng (có kết quả), không phải % chính xác.

## Hiệu chỉnh phân loại
CCT_40 → **FAIL** (không còn PASS). File 0 byte vẫn vào luồng đọc/tóm tắt thay vì reject khi quét.
