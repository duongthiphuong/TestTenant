## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson + https://qc-gialap.ddns.net/Terminals`
- **Commit:** `ae0aa54` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-24T10:49:12.080Z
- **Tài khoản:** adm***
- **Run ID:** `nv-dongthoi-hth-2026-12-24T10-47-42`
- **Ghi chú:** GV/NV vào đồng thời với HS · máy 8465561899 · HS PIN 1000 · NV QA-AUTOTEST


# Báo cáo — GV/NV vào đồng thời với học sinh (hthvietteltest)

- **Tiến độ:** 1 mục · PASS 0 · FAIL 0 · BLOCKED 1 · INVALIDATED 0
- **Cổng dụng cụ đo:** ✓ measurement-integrity selftest: 29 đạt, 0 hỏng
- **Ca HS Buổi sáng:** 
- **Ca NV Hành chính sáng:** 
- **NV:** mã `NVHTH09263082` · PIN máy `2027` · phương thức `Khuôn mặt`
- **HS:** `hthvietteltest-00-70` · PIN `1000` · Khuôn mặt
- **Dọn:** {"status":"CLEANUP_FAILED","err":"locator.click: Timeout 30000ms exceeded.\nCall log:\n  - waiting for locator('a').filter({ hasText: /SenseFace 6/ }).first()\n"}

## Expected (D-09 · D-10 · ca live trên /thiet-lap/ca)
- NV gắn ca **Hành chính sáng**, không dùng ca học sinh.
- Tab Học sinh không có hàng NV; tab Giáo viên/nhân viên không có hàng HS.
- Nhãn NV theo mốc ca Hành chính sáng: 06:30 / muộn 07:15 / kết thúc 11:45.
- Nhãn HS theo mốc ca Buổi sáng: 06:30 / muộn 07:15 / kết thúc 11:30.
- Giả lập không bấm hai PIN trong cùng một mili-giây; mỗi case gửi hai lượt **cùng ngày giờ** (ô `at`).

| ID | Kết quả | Thực tế |
|---|---|---|
| RUN | BLOCKED | exception: locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('a').filter({ hasText: /SenseFace 6/ }).first()

    at openMachine (C:\Users\qctec\Downloads\QC\projects\SmartAttend\automation\run-nv-dongthoi-hth.mjs:175:70)
    at async envGate (C:\Users\qctec\Downloads\QC\projects\SmartAttend\automation\run-nv-dongthoi-hth.mjs:775:3)
    at async main (C:\Users\qctec\Downlo |

## SETUP
```json
{
  "staffPin": "2027",
  "staffMode": "Khuôn mặt"
}
```
