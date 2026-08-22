# Batch report — MyMeeting folder `03` (cấu hình + E-01)

- Thời điểm: 2026-08-22T09:59:32.508Z
- Môi trường: **staging (D-09)** · https://mymeeting.vn · auth https://mymeeting.vn:8443 · `user_QC (alias)`
- Folder: `03 · Phải có dữ liệu ở trạng thái cụ thể` — **4 case**
- Kết quả: PASS **1** · FAIL **2** · BLOCKED **1**

## Chi tiết

### MM_API_131 — Cập nhật branding mã màu sai định dạng
- Trạng thái: **BLOCKED**

- Bằng chứng: GET branding → 200 | không tìm được trường màu trong app_name, subtitle, logo_file_id, logo_url, favicon_url

### MM_API_132 — R1 · CÓ quyền Settings.Manage cập nhật cấu hình
- Trạng thái: **FAIL**

- Bằng chứng: permissions → 200, có Settings.Manage=true | PUT → 200, GET thu_ky_ho_ten="" | khôi phục → 200, verify thu_ky=""

### MM_API_171 — Self-test bộ đo (E-01a)
- Trạng thái: **FAIL**

- Bằng chứng: exit=0 · ✓ measurement-integrity selftest: 29 đạt, 0 hỏng

### MM_API_172 — Báo cáo có dấu vân tay môi trường
- Trạng thái: **PASS**

- Bằng chứng: BATCH-REPORT-FOLDER02-20260822-095731.md: URL=true thời điểm=true alias=true commit=false modelASR_đủ=false (3/5) | ⚠ thiếu phiên bản model ASR (Q-MYM-19) — ghi nhận, không kết luận bug | ⚠ thiếu commit/phiên bản hệ thống rõ ràng

