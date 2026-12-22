# Báo cáo S05 — giáo viên/nhân viên chấm 07:20

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson` + `https://qc-gialap.ddns.net/Terminals`
- **Commit:** `d5d0c2f` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-21T12:26:39.257Z · chụp lại lịch sử tab Giáo viên/nhân viên sau đó
- **Tài khoản:** `admin_A` · alias `terminal_sim_A`
- **Run ID:** `blank-create-2026-12-21T12-10-58`
- **Ghi chú:** S05 tạo nhân viên QA mới · expected đề xuất, không chấm Pass/Fail

## Kết quả

- **S05:** `PASS` — QA chốt 22/12 D-10: ca học sinh và ca nhân viên khác nhau. Đo được ca Hành chính sáng.
- **Tạo hồ sơ:** `NV55076588` / `QA-AUTOTEST-CK-NV-S05-55076588`. Toast «Đã thêm giáo viên/ nhân viên…». `POST /api/app/student` HTTP 200.
- **Map:** PIN `75569749387` gán được sang NV. Toast «Đã gán PIN và ghi các lượt điểm danh chưa ánh xạ.»
- **Chấm:** giả lập Vào 07:20:00 ngày 21/01/2027. Toast «Đã ghi lượt Vào PIN 75569749387 lúc 07:20:00».
- **Lịch sử tab Giáo viên/nhân viên:** 1 hàng `NV55076588` · Hành chính sáng · Sáng · **Muộn** · Vào · `21/01/2027 07:20:00`.
- **Lịch sử tab Học sinh:** tìm `NV55076588` → không có hàng.
- **Đề xuất spec:** «Không áp dụng ca của học sinh». Thực tế hệ thống gắn ca **Hành chính sáng** và nhãn **Muộn**.

## Lượt sáng cùng ngày

- Run `matrix-s05-2026-12-21T09-01-26`: tạo NV bị 403 `Attendance:PersonnelNotEnabled`. Lượt chiều tạo được hồ sơ. Q-SA-13 chưa đóng.

## Bằng chứng

- `results/blank-create-2026-12-21T12-10-58/evidence/S05/S05__form-sau-luu.png`
- `results/blank-create-2026-12-21T12-10-58/evidence/S05/S05__nv-grid.png`
- `results/blank-create-2026-12-21T12-10-58/evidence/S05/S05__map-search.png`
- `results/blank-create-2026-12-21T12-10-58/evidence/S05/S05__punch.png`
- `results/blank-create-2026-12-21T12-10-58/evidence/S05/S05__history-gv-recapture.png`
- `results/blank-create-2026-12-21T12-10-58/evidence/S05/S05__history-hs-nv.png`
- `results/blank-create-2026-12-21T12-10-58/RECAPTURE-S05.json`

## Dọn dẹp

- HS Trang / HS trường khác / NV remain 0 · máy giả lập QA-AUTOTEST-CK remain false
- QA chốt 22/12 D-10 → PASS
