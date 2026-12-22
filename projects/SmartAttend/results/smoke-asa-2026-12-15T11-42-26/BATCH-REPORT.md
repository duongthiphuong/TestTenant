# Báo cáo kiểm thử — SmartAttend

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson`
- **Commit:** `3f9bc13` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-15T11:42:26.934Z
- **Tài khoản:** adm***
- **Run ID:** `smoke-asa-2026-12-15T11-42-26`
- **Ghi chú:** lane ui · smoke A_SA · env stag

- **Run ID:** `smoke-asa-2026-12-15T11-42-26` | **Môi trường:** stag
- **Tiến độ:** 10/10  ·  PASS 9 · FAIL 0 · BLOCKED 1 · INVALIDATED 0
- **Cổng dụng cụ đo:** ĐẠT — self-test 29/29
- **Cổng môi trường:** ĐẠT — canary open_admin_page
- **Vệ sinh dữ liệu:** SẠCH
- **Phân tầng:** T1 0 · T2 10 · T3 0
- **Lane:** ui 10 · api 0 · security 0 · perf 0 · et 0
- **Thời điểm:** 2026-12-15T11:42:27.121Z → 2026-12-15T11:44:31.939Z

## Giới hạn của phép đo này
- Chỉ smoke 10 case auto (A_SA_01..10), không phủ ~349 case manual.
- Chưa có API cleanup đã chốt → dọn bằng UI; CLEANUP_FAILED = không PASS.
- Q-SA-* pending vẫn mở (eAuth, vai trò, workflow…).

## Cổng môi trường
- ✓ E-02 đúng hệ: https://i-attendance.ddns.net/sgddtlangson
- ✓ HTTP target: status 200
- ✓ Login admin_A: url=https://i-attendance.ddns.net/sgddtlangson/dashboard
- ✓ Canary open_admin_page (/dashboard): sidebar TỔNG QUAN + screenshot

## BLOCKED
### A_SA_06 — cause DATA
- Form Thêm học sinh (`#fullName`) bắt buộc chọn Lớp; dropdown Lớp không chọn được / lượt trước validation «Chọn lớp». Lượt này modal/điền không ổn định.
- Bằng chứng: `evidence/A_SA_06/` · QUESTIONS.md Q1

## PASS
A_SA_01, A_SA_02, A_SA_03, A_SA_04, A_SA_05, A_SA_07, A_SA_08, A_SA_09, A_SA_10

## Dọn dẹp
- Sweeper quét sót: 0 khớp QA-AUTOTEST trên lưới
- Cleanup trong case CRUD Trường: OK (UI delete)

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi CASE-LIST? |
|---|---|---|---|
| L1 | Form Trường: `#name` bắt buộc, `#code` disabled tự sinh, Lưu trong modal | cache selectors | chưa |
| L2 | Form HS: `#fullName`, `#schoolId`, `#classRoomId` (Lớp enable sau Trường) | A_SA_06 + setup danh mục lớp | chưa |
| L3 | Xóa dòng = icon cuối hàng (không chữ «Xóa») | CRUD delete TC | chưa |
| L4 | Landing không còn button role «Đăng nhập» — vào `/dashboard` hoặc `/auth/login` → SSO | A_SA_01 | chưa |
