# Báo cáo chạy CCT — Tóm tắt công văn
## Dấu vân tay môi trường
- URL dự kiến: https://lumina-qctechnology.ddns.me
- URL thực tế: https://lumina-qctechnology.ddns.me
- Thời điểm: 2026-11-10T08:25:59.246Z
- Run ID: cct-tom-2026-11-10T08-25-59
- Tài khoản: user
- Login: OK
- Tool: Tóm tắt công văn id=8e836aa8c71611f18f4407cf7b9df386
- Cổng môi trường: ĐẠT

## Kết quả case
| ID | Status | Chi tiết |
|---|---|---|
| `CCT_01` | PASS | URL=https://lumina-qctechnology.ddns.me/cong-cu/8e836aa8c71611f18f4407cf7b9df386 |
| `CCT_02` | PASS | emptyResult=true; snippet=Tóm tắt công văn Lịch sử NỘI DUNG CÔNG VĂN Chọn tệp Dán văn bản Chưa chọn tệp Kéo thả hoặc bấm để chọn Chọn từ bộ dữ liệ |
| `CCT_03` | PASS | Có kết quả 29745ms. Chất lượng nội dung: thu artifact — chưa chấm % (Q-LUM-33). ASSUMPTION định dạng nếu Bảng/Danh sách. |
| `CCT_19` | PASS | Có kết quả 7567ms. Chất lượng nội dung: thu artifact — chưa chấm % (Q-LUM-33). ASSUMPTION định dạng nếu Bảng/Danh sách. |
| `CCT_35` | PASS | run=true 7538ms; histOk=true; Q-LUM-33=artifact only |
| `CCT_37` | BLOCKED | Môi trường dùng chung — không chứng minh «chưa từng chạy» sạch. Artifact: Tóm tắt công văn Lịch sử NỘI DUNG CÔNG VĂN Chọn tệp Dán văn bản Chưa chọn tệp Kéo thả hoặc bấm để ch |
| `CCT_38` | PASS | stillEmpty=true; hasHint=true; body=Tóm tắt công văn Lịch sử NỘI DUNG CÔNG VĂN Chọn tệp Dán văn bản Chưa chọn tệp Kéo thả hoặc bấm để chọn Chọn từ bộ dữ liệu .pdf, .doc, .docx, .xl |

## Tóm tắt
PASS 6 · FAIL 0 · BLOCKED 1

Bằng chứng: `C:/Users/PCTEST/Downloads/TestTenant/projects/Lumina/results/cct-tom-2026-11-10T08-25-59`

## LESSONS
- Selector chip mức/định dạng dễ trùng với nút khác — ưu tiên vùng CẤU HÌNH.
- CCT_37 lịch sử trống khó chứng trên UAT dùng chung → BLOCKED (cần user/phiên sạch).
- Q-LUM-33: mọi PASS ở trên là chức năng (có kết quả), không phải % chính xác.