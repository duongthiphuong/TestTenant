> **INVALIDATED — cấm trích số từ lượt này.** Dụng cụ đo sai: punch NV bị máy từ chối «chưa đăng ký khuôn mặt» nhưng runner ghi punch thành công; PIN NV bị đọc nhầm thành `2026` từ năm trên lưới; enroll `face-synth-2` bị 403. Hồ sơ NV đã xóa. PIN 2026 trên máy đã dọn sau đó (`CLEANUP-PIN2026.json`). Các lượt HS PIN 1000 trên ngày 09–14/04/2027 còn trên lịch sử vì UI không xóa được lượt chấm.

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson + https://qc-gialap.ddns.net/Terminals`
- **Commit:** `ae0aa54` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-24T09:32:44.290Z
- **Tài khoản:** adm***
- **Run ID:** `nv-dongthoi-hth-2026-12-24T09-24-19`
- **Ghi chú:** GV/NV vào đồng thời với HS · máy 8465561899 · HS PIN 1000 · NV QA-AUTOTEST


# Báo cáo — GV/NV vào đồng thời với học sinh (hthvietteltest)

- **Tiến độ:** 5 mục · PASS 0 · FAIL 5 · BLOCKED 0 · INVALIDATED 0
- **Cổng dụng cụ đo:** ✓ measurement-integrity selftest: 29 đạt, 0 hỏng
- **Ca HS Buổi sáng:** hthvietteltest Buổi sáng Sáng Học sinh 06:30:00 07:15:00 10:45:00 11:30:00 Hoạt động
- **Ca NV Hành chính sáng:** hthvietteltest Hành chính sáng Sáng Giáo viên/ nhân viên 06:30:00 07:15:00 11:00:00 11:45:00 Hoạt động
- **NV:** mã `NVHTH04260064` · PIN máy `2026` · phương thức `Khuôn mặt`
- **HS:** `hthvietteltest-00-70` · PIN `1000` · Khuôn mặt
- **Dọn:** {"nv":{"deleted":1,"remain":0},"pinGone":{"gone":true,"already":true},"usersAfter":["1000 HS-00-70 Người dùng — — — Theo máy Server đẩy xuống","1002 PIN-1002 Người dùng 123 0 Theo máy Đăng ký trên máy","2026 NV-HTH Người dùng — — Theo máy Đăng ký trên máy"],"nvLeft":false,"staffPin":"2026","status":"CLEAN"}

## Expected (D-09 · D-10 · ca live trên /thiet-lap/ca)
- NV gắn ca **Hành chính sáng**, không dùng ca học sinh.
- Tab Học sinh không có hàng NV; tab Giáo viên/nhân viên không có hàng HS.
- Nhãn NV theo mốc ca Hành chính sáng: 06:30 / muộn 07:15 / kết thúc 11:45.
- Nhãn HS theo mốc ca Buổi sáng: 06:30 / muộn 07:15 / kết thúc 11:30.
- Giả lập không bấm hai PIN trong cùng một mili-giây; mỗi case gửi hai lượt **cùng ngày giờ** (ô `at`).

| ID | Kết quả | Thực tế |
|---|---|---|
| CANARY-NV | FAIL | không thấy hàng NV trên tab Giáo viên/nhân viên; ngày=2027-04-08; giờ=08:00:00; NV hàng=(trống); NV nhãn=(không đọc) caOK=false; HS=không chấm; NV trên tab HS=false; punch=nv:true |
| C01 | FAIL | không thấy hàng NV trên tab Giáo viên/nhân viên; ngày=2027-04-09; giờ=07:00:00; NV hàng=(trống); NV nhãn=(không đọc) caOK=false; HS hàng=hthvietteltest-00-70 HS-00-70 Buổi sáng Sáng Đúng giờ Gương mặt 09/04/2027 07:00:00 7A hthvietteltest hthvietteltest - ZKTeco - 8465561899 2014; HS nhãn=Đúng giờ caOK=true; NV trên tab HS=false; HS trên tab NV=false; punch=hs:true,nv:true |
| C02 | FAIL | không thấy hàng NV trên tab Giáo viên/nhân viên; ngày=2027-04-12; giờ=07:20:00; NV hàng=(trống); NV nhãn=(không đọc) caOK=false; HS hàng=hthvietteltest-00-70 HS-00-70 Buổi sáng Sáng Muộn Gương mặt 12/04/2027 07:20:00 7A hthvietteltest hthvietteltest - ZKTeco - 8465561899 2014; HS nhãn=Muộn caOK=true; NV trên tab HS=false; HS trên tab NV=false; punch=nv:true,hs:true |
| C03 | FAIL | không thấy hàng NV trên tab Giáo viên/nhân viên; ngày=2027-04-13; giờ=11:35:00; NV hàng=(trống); NV nhãn=(không đọc) caOK=false; HS hàng=hthvietteltest-00-70 HS-00-70 Không xác định Không xác định Ngoài ca Gương mặt 13/04/2027 11:35:00 7A hthvietteltest hthvietteltest - ZKTeco - 8465561899 2014; HS nhãn=Ngoài ca caOK=false; NV trên tab HS=false; HS trên tab NV=false; punch=hs:true,nv:true |
| C04 | FAIL | không thấy hàng NV trên tab Giáo viên/nhân viên; ngày=2027-04-14; giờ=06:20:00; NV hàng=(trống); NV nhãn=(không đọc) caOK=false; HS hàng=hthvietteltest-00-70 HS-00-70 Không xác định Không xác định Ngoài ca Gương mặt 14/04/2027 06:20:00 7A hthvietteltest hthvietteltest - ZKTeco - 8465561899 2014; HS nhãn=Ngoài ca caOK=false; NV trên tab HS=false; HS trên tab NV=false; punch=hs:true,nv:true |

## SETUP
```json
{
  "created": {
    "found": true,
    "toast": "Ảnh không đạt yêu cầu: Không thấy khuôn mặt",
    "save": {
      "status": 200,
      "method": "POST",
      "url": "/api/app/student"
    }
  },
  "staffPin": "2026",
  "staffMode": "Khuôn mặt",
  "usersReady": [
    "1000 HS-00-70 Người dùng — — — Theo máy Server đẩy xuống",
    "1002 PIN-1002 Người dùng — 0 Theo máy Đăng ký trên máy",
    "2026 NV-HTH Người dùng — — Theo máy Đăng ký trên máy"
  ]
}
```
