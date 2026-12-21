## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson`
- **Commit:** `90d138a` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-17T07:34:48.525Z
- **Tài khoản:** adm***



# Kết quả SATCA — Thời gian điểm danh

- RUN_ID: `satca-2026-12-17T07-34-47`
- Alias: `admin_A`
- URL: `https://i-attendance.ddns.net/sgddtlangson/thiet-lap/ca`
- Tổng: 17 · PASS 5 · FAIL 1 · Blocked 9 · Not test 2

| ID | Status | Actual |
|----|--------|--------|
| SATCA_10 | BLOCKED | exception: locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-table-row, table tbody tr').filter({ hasText: 'QA-AUTOTEST-CA-1797492905335' }).first(). |
| SATCA_22 | PASS | chặn; msg=Hãy nhập thông tin cho trường Bắt đầu |
| SATCA_23 | PASS | chặn; msg=Hãy nhập thông tin cho trường Kết thúc |
| SATCA_24 | Not test | UI không cho clear Trường |
| SATCA_25 | PASS | chặn; msg=Chọn giờ bắt đầu tính muộn |
| SATCA_26 | BLOCKED | exception: locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-table-row, table tbody tr').filter({ hasText: 'QA-AUTOTEST-CA-EARLY-1797492905335' }).fi |
| SATCA_32 | Blocked | Observation Q-SA-11 — allowed=false; errs=(none); toast=Giờ bắt đầu phải nhỏ hơn hoặc bằng giờ tính muộn và giờ kết thúc; http4xx=none |
| SATCA_40 | BLOCKED | exception: locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-table-row, table tbody tr').filter({ hasText: 'QA-AUTOTEST-CA-NOLATE-1797492905335' }).f |
| SATCA_41 | Blocked | Observation Q-SA-11; saved=false; errs=Chọn giờ bắt đầu tính muộn; toast=(none) |
| SATCA_50 | PASS | Chiều OK; cleanup=đã xóa |
| SATCA_51 | BLOCKED | exception: locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-table-row, table tbody tr').filter({ hasText: 'QA-AUTOTEST-CA-TOI-1797492905335' }).firs |
| SATCA_61 | PASS | không 5xx; toast/errs=Chỉ nhận file Excel (.xlsx) hoặc CSV. |
| SATCA_62 | Blocked | BLOCKED DATA — chưa có file mẫu hệ (Q-UI-02) |
| SATCA_70 | Blocked | Observation scope; textChanged=true |
| SATCA_71 | BLOCKED | exception: locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-table-row, table tbody tr').filter({ hasText: 'QA-AUTOTEST-CA-ALL-1797492905335' }).firs |
| SATCA_80 | Not test | không tái hiện 4xx (saved=false); errs=(none) |
| SATCA_90 | FAIL | 5xx khi tên dài |

## Evidence
C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satca-2026-12-17T07-34-47\evidence