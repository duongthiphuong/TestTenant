## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson + https://qc-gialap.ddns.net/Terminals`
- **Commit:** `ae0aa54` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-24T10:10:06.241Z
- **Tài khoản:** adm***
- **Run ID:** `nv-dongthoi-hth-2026-12-24T10-07-52`
- **Ghi chú:** GV/NV vào đồng thời với HS · máy 8465561899 · HS PIN 1000 · NV QA-AUTOTEST


# Báo cáo — GV/NV vào đồng thời với học sinh (hthvietteltest)

- **Tiến độ:** 5 mục · PASS 0 · FAIL 1 · BLOCKED 4 · INVALIDATED 0
- **Cổng dụng cụ đo:** ✓ measurement-integrity selftest: 29 đạt, 0 hỏng
- **Ca HS Buổi sáng:** hthvietteltest Buổi sáng Sáng Học sinh 06:30:00 07:15:00 10:45:00 11:30:00 Hoạt động
- **Ca NV Hành chính sáng:** hthvietteltest Hành chính sáng Sáng Giáo viên/ nhân viên 06:30:00 07:15:00 11:00:00 11:45:00 Hoạt động
- **NV:** mã `NVHTH06872999` · PIN máy `1004` · phương thức `Khuôn mặt`
- **HS:** `hthvietteltest-00-70` · PIN `1000` · Khuôn mặt
- **Dọn:** {"nv":{"deleted":1,"remain":0},"pinGone":{"gone":true,"users":["1000 HS-00-70 Người dùng — — — Theo máy Server đẩy xuống","1002 PIN-1002 Người dùng 123 0 Theo máy Đăng ký trên máy"]},"usersAfter":["1000 HS-00-70 Người dùng — — — Theo máy Server đẩy xuống","1002 PIN-1002 Người dùng 123 0 Theo máy Đăng ký trên máy"],"nvLeft":false,"pinLeft":false,"staffPin":"1004","status":"CLEAN"}

## Expected (D-09 · D-10 · ca live trên /thiet-lap/ca)
- NV gắn ca **Hành chính sáng**, không dùng ca học sinh.
- Tab Học sinh không có hàng NV; tab Giáo viên/nhân viên không có hàng HS.
- Nhãn NV theo mốc ca Hành chính sáng: 06:30 / muộn 07:15 / kết thúc 11:45.
- Nhãn HS theo mốc ca Buổi sáng: 06:30 / muộn 07:15 / kết thúc 11:30.
- Giả lập không bấm hai PIN trong cùng một mili-giây; mỗi case gửi hai lượt **cùng ngày giờ** (ô `at`).

| ID | Kết quả | Thực tế |
|---|---|---|
| CANARY-NV | FAIL | ngày=2027-04-15; giờ=08:00:00; NV hàng=NVHTH06872999 NV-HTH Hành chính sáng Sáng Muộn Gương mặt 15/04/2027 08:00:00 hthvietteltest hthvietteltest - ZKTeco - 8465561899 —; NV nhãn=Muộn caOK=true; HS=không chấm; NV trên tab HS=true; punch=nv:true |
| C01 | BLOCKED | Canary NV không đạt — dừng case đồng thời. canary=ngày=2027-04-15; giờ=08:00:00; NV hàng=NVHTH06872999 NV-HTH Hành chính sáng Sáng Muộn Gương mặt 15/04/2027 08:00:00 hthvietteltest hthvietteltest - ZKTeco - 8465561899 —; NV nhãn=Muộn caOK=true; HS=không chấm; NV trên tab HS=true; punch=nv:true |
| C02 | BLOCKED | Canary NV không đạt — dừng case đồng thời. canary=ngày=2027-04-15; giờ=08:00:00; NV hàng=NVHTH06872999 NV-HTH Hành chính sáng Sáng Muộn Gương mặt 15/04/2027 08:00:00 hthvietteltest hthvietteltest - ZKTeco - 8465561899 —; NV nhãn=Muộn caOK=true; HS=không chấm; NV trên tab HS=true; punch=nv:true |
| C03 | BLOCKED | Canary NV không đạt — dừng case đồng thời. canary=ngày=2027-04-15; giờ=08:00:00; NV hàng=NVHTH06872999 NV-HTH Hành chính sáng Sáng Muộn Gương mặt 15/04/2027 08:00:00 hthvietteltest hthvietteltest - ZKTeco - 8465561899 —; NV nhãn=Muộn caOK=true; HS=không chấm; NV trên tab HS=true; punch=nv:true |
| C04 | BLOCKED | Canary NV không đạt — dừng case đồng thời. canary=ngày=2027-04-15; giờ=08:00:00; NV hàng=NVHTH06872999 NV-HTH Hành chính sáng Sáng Muộn Gương mặt 15/04/2027 08:00:00 hthvietteltest hthvietteltest - ZKTeco - 8465561899 —; NV nhãn=Muộn caOK=true; HS=không chấm; NV trên tab HS=true; punch=nv:true |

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
  "staffPin": "1004",
  "staffMode": "Khuôn mặt",
  "usersReady": [
    "1000 HS-00-70 Người dùng — — — Theo máy Server đẩy xuống",
    "1002 PIN-1002 Người dùng 123 0 Theo máy Đăng ký trên máy",
    "1004 QA-AUTOTEST-NVHTH-068729 Người dùng — — 0 Theo máy Server đẩy xuống"
  ]
}
```
