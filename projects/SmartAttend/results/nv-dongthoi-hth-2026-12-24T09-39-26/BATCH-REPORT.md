> **Lượt chưa đo case.** Tạo NV và enroll mặt FN2 thành công; sau ~96s PIN trên máy vẫn trống; fallback thêm user trên máy dừng vì nút Lưu không khớp locator. Hồ sơ NV đã xóa, máy còn PIN 1000 và 1002. Không trích số case từ lượt này.

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson + https://qc-gialap.ddns.net/Terminals`
- **Commit:** `ae0aa54` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-24T09:43:05.811Z
- **Tài khoản:** adm***
- **Run ID:** `nv-dongthoi-hth-2026-12-24T09-39-26`
- **Ghi chú:** GV/NV vào đồng thời với HS · máy 8465561899 · HS PIN 1000 · NV QA-AUTOTEST


# Báo cáo — GV/NV vào đồng thời với học sinh (hthvietteltest)

- **Tiến độ:** 1 mục · PASS 0 · FAIL 0 · BLOCKED 1 · INVALIDATED 0
- **Cổng dụng cụ đo:** ✓ measurement-integrity selftest: 29 đạt, 0 hỏng
- **Ca HS Buổi sáng:** hthvietteltest Buổi sáng Sáng Học sinh 06:30:00 07:15:00 10:45:00 11:30:00 Hoạt động
- **Ca NV Hành chính sáng:** hthvietteltest Hành chính sáng Sáng Giáo viên/ nhân viên 06:30:00 07:15:00 11:00:00 11:45:00 Hoạt động
- **NV:** mã `NVHTH05167030` · PIN máy `2027` · phương thức `Khuôn mặt`
- **HS:** `hthvietteltest-00-70` · PIN `1000` · Khuôn mặt
- **Dọn:** {"nv":{"deleted":1,"remain":0},"pinGone":{"gone":true,"already":true},"usersAfter":["1000 HS-00-70 Người dùng — — — Theo máy Server đẩy xuống","1002 PIN-1002 Người dùng 123 0 Theo máy Đăng ký trên máy"],"nvLeft":false,"pinLeft":false,"staffPin":"2027","status":"CLEAN"}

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
  - waiting for locator('.modal.show, [role=dialog]').filter({ hasText: /Thêm người dùng/ }).last().locator('button').filter({ hasText: /^Lưu$/ }).last()

    at addDeviceUser (C:\Users\qctec\Downloads\QC\projects\SmartAttend\automation\run-nv-dongthoi-hth.mjs:368:69)
    at async main (C:\Users\qctec\Downloads\QC\projects\SmartAttend\a |

## SETUP
```json
{
  "created": {
    "found": true,
    "toast": "Đã thêm giáo viên/ nhân viên. Bấm Khai báo khuôn mặt trên dòng vừa tạo để gắn ảnh.",
    "save": {
      "status": 200,
      "method": "POST",
      "url": "/api/app/student"
    }
  },
  "staffPin": "2027",
  "staffMode": "Khuôn mặt"
}
```
