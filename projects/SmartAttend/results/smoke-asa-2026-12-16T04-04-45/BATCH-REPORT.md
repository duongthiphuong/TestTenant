# Báo cáo kiểm thử — SmartAttend

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson`
- **Commit:** `3f9bc13` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-16T04:04:45.726Z
- **Tài khoản:** adm***
- **Run ID:** `smoke-asa-2026-12-16T04-04-45`
- **Ghi chú:** lane ui · smoke A_SA · env stag

- **Run ID:** `smoke-asa-2026-12-16T04-04-45` | **Môi trường:** stag
- **Tiến độ:** 10/10  ·  PASS 8 · FAIL 0 · BLOCKED 2 · INVALIDATED 0
- **Cổng dụng cụ đo:** ĐẠT — self-test 29/29
- **Cổng môi trường:** ĐẠT — canary open_admin_page
- **Vệ sinh dữ liệu:** SẠCH
- **Phân tầng:** T1 0 · T2 10 · T3 0
- **Lane:** ui 10 · api 0 · security 0 · perf 0 · et 0
- **Thời điểm:** 2026-12-16T04:04:46.808Z → 2026-12-16T04:07:11.940Z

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
### A_SA_06 — cause TOOL
- Không mở/điền form HS: locator.waitFor: Timeout 8000ms exceeded.
Call log:
  - waiting for locator('.ant-modal').filter({ hasText: /Học sinh|Họ tên/i }).last().locator('#fullName').first() to be visible

- Bằng chứng: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\smoke-asa-2026-12-16T04-04-45\evidence\A_SA_06\A_SA_06__blocked-form.png

### A_SA_09 — cause FEATURE
- Không Thêm mới @https://i-attendance.ddns.net/sgddtlangson/dashboard textHas=false
- Bằng chứng: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\smoke-asa-2026-12-16T04-04-45\evidence\A_SA_09\A_SA_09__blocked.png

## PASS
A_SA_01, A_SA_02, A_SA_03, A_SA_04, A_SA_05, A_SA_07, A_SA_08, A_SA_10

## Dọn dẹp
- Sweeper quét sót trước dọn: 0 khớp QA-AUTOTEST trên lưới tìm kiếm
- Chi tiết sót ban đầu: không

## Bài học UI / TC đề xuất
| # | Quan sát | Đề xuất |
|---|---|---|
| L1 | Form Trường/HS phụ thuộc label/DOM thực tế | Ghi selector ổn định vào cache/selectors.smartattend.json sau batch |
