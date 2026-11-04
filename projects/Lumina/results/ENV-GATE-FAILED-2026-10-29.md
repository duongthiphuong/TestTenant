# ENV-GATE-FAILED — 2026-10-29 (headless)

## Dấu vân tay
- URL: `https://lumina-qctechnology.ddns.me`
- Mode: headless Playwright
- Thời điểm: ~10:17–10:22 UTC+7

## Quan sát
- `POST /api/v1/auth/login` → HTTP 200, body:
  `{"code":100,"data":null,"message":"An unexpected error occurred. Please try again later."}`
- Thử **admin** và **user** trong `account.md` — cùng lỗi.
- Prod `lumina.qctechnology.vn`: admin không đăng ký trên hệ đó (code 109) — không phải target UAT.

## Hệ quả
- Full suite headless **không chạy được** case nào sau GATE_LOGIN.
- Cùng `code:100` đã thấy ở CNH_38 (PATCH user giả) trong lượt headed trước → nghi **backend UAT / auth** bất ổn, không phải chỉ headless.

## Việc đã xong trước cổng env
- Siết TC → đã gộp vào `testcases/testcase_Lumina.xlsx` (+ review `docs/REVIEW-TIGHTEN-CNH-MAUVB-2026-10-29.md`)
- Runner mặc định headless: `automation/run-full-tight-suite.js` (`HEADED=1` nếu cần có cửa sổ)

## Đề xuất
Chờ Dev/hạ tầng UAT hết lỗi login `code:100`, rồi:
`node projects/Lumina/automation/run-full-tight-suite.js`
