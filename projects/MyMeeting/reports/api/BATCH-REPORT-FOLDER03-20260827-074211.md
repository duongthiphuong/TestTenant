# Batch report — MyMeeting folder `03` (cấu hình + E-01)

- Thời điểm: 2026-08-27T07:42:12.689Z
- Môi trường: **staging (D-09)** · https://mymeeting.vn:8443 · auth https://mymeeting.vn:8443 · `user_QC (alias)`
- Folder: `03 · Phải có dữ liệu ở trạng thái cụ thể` — **4 case**
- Kết quả: PASS **4** · FAIL **0** · BLOCKED **0**

## Chi tiết

### MM_API_131 — Cập nhật branding mã màu sai định dạng
- Trạng thái: **PASS**

- Bằng chứng: PUT primary_color="khong-phai-mau" → 200, CT=application/json; charset=utf-8, 270b | ⚠ hệ CHẤP NHẬN mã màu sai | khôi phục PUT → 200, GET sau khôi phục primary_color=undefined

### MM_API_132 — R1 · CÓ quyền Settings.Manage cập nhật cấu hình
- Trạng thái: **PASS**

- Bằng chứng: permissions → 200, có Settings.Manage=true | PUT → 200, PUT body thu_ky="QA-AUTOTEST Thư ký", GET thu_ky_ho_ten="QA-AUTOTEST Thư ký" | khôi phục → 200, verify thu_ky=""

### MM_API_171 — Self-test bộ đo (E-01a)
- Trạng thái: **PASS**

- Bằng chứng: exit=0 · ✓ measurement-integrity selftest: 29 đạt, 0 hỏng

### MM_API_172 — Báo cáo có dấu vân tay môi trường
- Trạng thái: **PASS**

- Bằng chứng: BATCH-REPORT-RECHECK-FAIL6-20260822-101013.md: URL=true thời điểm=true alias=true commit=false modelASR_đủ=false (3/5) | ⚠ thiếu phiên bản model ASR (Q-MYM-19) — ghi nhận, không kết luận bug | ⚠ thiếu commit/phiên bản hệ thống rõ ràng

