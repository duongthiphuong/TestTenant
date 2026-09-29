# Đổi mật khẩu — chạy test

Bộ TC: `tc-data/doi-mat-khau.js` (`DMK_01…29`) · blueprint đã duyệt 2026-09-25.

## Chạy

```powershell
# E-01a (bắt buộc)
node shared/measurement-integrity/selftest.js

# Đủ bộ Web + App MuMu (adb)
node projects/MTTQ/testcases/_run-doi-mat-khau.mjs

# Chỉ vài case
node projects/MTTQ/testcases/_run-doi-mat-khau.mjs --only=DMK_01,DMK_10,DMK_19

# Bỏ App (MuMu chưa bật)
node projects/MTTQ/testcases/_run-doi-mat-khau.mjs --skip-app

# Giữ fixture sau chạy
node projects/MTTQ/testcases/_run-doi-mat-khau.mjs --skip-cleanup
```

Env tuỳ chọn: `MTTQ_TARGET_DU_KIEN` · `MTTQ_ADB` · `MTTQ_MUMU_SERIAL` (mặc định `127.0.0.1:16384`).

Kết quả: `projects/MTTQ/results/doi-mat-khau/<run>/REPORT.md` · `results.json` · `evidence/`.  
`LOCAL-CREDS.json` chứa MK runtime — **không commit**.

## Lưu ý

- Fixture: `QA-AUTOTEST-dan-dmk-<stamp>` · `QA-AUTOTEST-dmk-canbo-<stamp>` — script tự tạo/xoá.
- App Flutter trên MuMu: dump UI hạn chế → nhiều case App có thể `BLOCKED` (cần chạy tay / Appium sau).
- Không đổi MK của `dan_A` / `QA-AT-mttq-xa-a` (trừ case quan sát không submit).
