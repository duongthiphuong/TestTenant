# Báo cáo kiểm thử — MTTQ App MuMu · happy path theo wave

## Dấu vân tay môi trường
- URL đã bắn vào: `https://ubmattran-caobang.ddns.net`
- Commit / phiên bản app: `caobang.mttq.langnghedannoi` **1.0.4** (versionCode **9096**, lastUpdate **2026-11-05 10:25:34**)
- Máy: MuMu `127.0.0.1:16384` · SM-A235F
- Tài khoản: alias `dan_A`
- Thời điểm: 2026-11-05 (các run `…9347676` → `…0169056`)
- Phạm vi: **phía dân** theo `D-RFT-84` — không đo quản trị / eCabinet
- Cổng dụng cụ đo: ĐẠT (`shared/measurement-integrity/selftest.js`) · Vệ sinh dữ liệu: SẠCH
- Lane: ui (Appium/uiautomator qua adb MuMu)

## Tiến độ (hợp nhất lượt đạt)
- **PASS 10 · FAIL 0 · BLOCKED 0** (sau khi sửa package + CAPTCHA + cleanup)

| Wave | Case | Kết quả | Run evidence |
|---|---|---|---|
| **MW0** Shell + canary | MW0_01, MW0_02 | PASS · PASS | `…0040069` |
| **MW1** Đăng nhập / session | MW1_01 | PASS (session sẵn; Hồ sơ có field) | `…9615858` |
| **MW2** Đọc tin · thống kê · tra cứu | MW2_01…03 | PASS · PASS · PASS | `…9615858` |
| **MW3** Hồ sơ cá nhân | MW3_01 | PASS | `…9615858` |
| **MW4** Gửi KN → mã → tra cứu | MW4_01, MW4_02 | PASS · PASS (`KN-20261105-E76D44F6`) | `…0169056` |

## Wave plan (đã chạy)

| Wave | Mục tiêu happy |
|---|---|
| MW0 | Mở app, shell dân (home / tra cứu / gửi / tin / hồ sơ), canary tra cứu mã giả |
| MW1 | Đăng nhập username **hoặc** chứng minh session sẵn |
| MW2 | Thống kê · Tin tức list+chi tiết · Tra cứu mã không tồn tại |
| MW3 | Hồ sơ cá nhân đủ field (autofill đối tượng / SĐT…) |
| MW4 | Gửi kiến nghị E2E (CAPTCHA a11y) → mã KN → tra cứu chi tiết |

## FAIL / BLOCKED
*(không còn sau lượt chốt)*

## Dọn dẹp
- Tạo: `KN-20261105-E76D44F6` (mark `QA-AUTOTEST-MUMU-HAPPY-…`)
- Cleanup: soft-delete — GET lại `isDeleted=true` (endpoint `POST …/soft-delete`; DELETE thô 404)
- Runner đã sửa: `testcases/_run-mobile-happy-waves.mjs` dùng `soft-delete` + verify

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi CASE-LIST? |
|---|---|---|---|
| L1 | Package đúng: `caobang.mttq.langnghedannoi` (cạnh `com.digitalgov.mobile` cũ, a11y splash trống) | Cập nhật README §6 | chưa |
| L2 | Form gửi bước 3 còn **Mã xác minh**; chữ captcha lộ a11y cạnh «Đổi mã» | Case app CAPTCHA happy + negative sai mã | chưa |
| L3 | MuMu còn `com.qc.vpso.ecabinet` — dễ tap nhầm nếu không force-stop | Ghi precondition runner MuMu | chưa |
| L4 | SĐT trên form gửi chỉ đọc (khớp D-RFT-93) | Giữ assert readonly app | — |

## Giới hạn của phép đo này
- **Không** kết luận quản trị / phân quyền / quy trình nội bộ (ngoài phạm vi app dân).
- OTP SMS đăng ký / đổi SĐT: **chưa đo**.
- Login bằng SĐT trên app: **chưa đo** lượt này (session username sẵn).
- Web Playwright W0–W9: **không** chạy trong batch này.

## Cách chạy lại
```bash
# adb MuMu
& 'C:\Program Files\Netease\MuMuPlayer\nx_main\adb.exe' connect 127.0.0.1:16384
node projects/MTTQ/testcases/_run-mobile-happy-waves.mjs
node projects/MTTQ/testcases/_run-mobile-happy-waves.mjs --wave=MW4
```
