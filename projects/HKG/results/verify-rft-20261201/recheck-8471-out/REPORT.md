# Recheck ADO #8471 — FAIL

- URL: https://imeeting.ddns.net
- Account: admin_A
- Time: 2026-12-01T08:49:10.968Z → 2026-12-01T08:50:21.559Z
- Run ID: 202612011549
- Fixture SVG45: 47185838 byte

## Steps
- **Vào Thư viện cá nhân › Tài liệu của tôi**: OK — pers=true mine=true
- **Smoke SVG 1KB upload**: NG — dialog=«Tải lên tệp QA-AUTOTEST PH_145 202612011549 smoke .svg 0.2 KB Loại tệp không được phép» hit=false blockedType=true
- **Upload SVG ~45MB vào Thư viện cá nhân**: NG — hit=false blockedType=true ui=«Tải lên tệp QA-AUTOTEST PH_145 202612011549 sodo .svg 45.0 MB Loại tệp không được phép» api=[{"s":200,"u":"FileOperations","b":"{\"cwd\":{\"path\":\"/3704253a-0337-eebb-0988-5c860b72c5db/3704253a-0437-3f03-f34e-9fd061aeb014/3704253a-0837-b929-5cf7-f58ef8ff22f7/\",\"action\":\"\",\"newName\":\"\",\"names\":null,\"name\":\"Tài liệu của tôi\",\"size\""},{"s":200,"u":"FileOperations","b":"{\"cwd\":{\"path\":\"/3704253a-0337-eebb-0988-5c860b72c5db/3704253a-0437-3f03-f34
- **Chọn SVG từ thư viện làm sơ đồ phòng họp**: NG — Bỏ qua vì upload 45MB chưa vào thư viện
- **Cleanup thư viện**: OK — còn 0 dòng

## Actual
Vẫn bị chặn «Loại tệp không được phép» khi tải SVG ~45MB. UI=«Tải lên tệp QA-AUTOTEST PH_145 202612011549 sodo .svg 45.0 MB Loại tệp không được phép»

## Evidence
- evidence/01-after-login.png
- evidence/02-personal-docs.png
- evidence/03-smoke-svg-dialog.png
- evidence/04-upload-45mb-dialog.png
- evidence/05-after-upload-grid.png
