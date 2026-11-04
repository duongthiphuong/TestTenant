# ENV — không chạy được recheck Pass giả (2026-10-30)

## Dấu vân tay
- URL: https://lumina-qctechnology.ddns.me
- Mode: headless
- Script: automation/recheck-suspect-pass-headless.js
- Lượt: results/recheck-suspect-pass-2026-10-30T03-15-40 (và 03-13-59)

## Quan sát
- POST /api/v1/auth/login → HTTP 200
- UI toast: «Đăng nhập thất bại…»
- localStorage không có token → GATE_LOGIN FAIL
- Không case nghiệp vụ nào được đo trong lượt này (đúng E-03: không Pass)

## Việc cần user
- Kiểm tra / cập nhật admin trong account.md trên đúng UAT ddns
- Khi login được: `node projects/Lumina/automation/recheck-suspect-pass-headless.js`
