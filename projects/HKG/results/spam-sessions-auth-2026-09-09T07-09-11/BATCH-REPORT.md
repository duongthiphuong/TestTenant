# Báo cáo kiểm thử — HKG spam sessions/auth

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Thời điểm: 2026-09-09T07-09-11
- Alias: admin_A, chu_tri, thu_ky, ho_tro, thanh_vien, quan_ly (không ghi mật khẩu)
- Prefix: `QA-AUTOTEST-SPAM-2026090907`
- Meetings tạo: 12 · Login rounds: 3
- APK: RUN · Web: RUN

PASS 40 · FAIL 2 · BLOCKED 6 · CLEANUP_FAILED 0

## Kết quả
- **APK_WAKE** PASS — info-ok | port=16384 | launch-0 | adb-connect 127.0.0.1:16384
- **ENV_APK** PASS — device=127.0.0.1:16384 · package OK · spam login rounds=3
- **APK_LOGIN_admin_A** BLOCKED — r1 homeOk=false stillLogin=false seesQc2=false seesSpamPrefix=false sample=Allow Họp không giấy - VPSO to send you notifications? | ALLOW | DON’T ALLOW
- **APK_LOGIN_chu_tri** BLOCKED — r1 homeOk=false stillLogin=false seesQc2=false seesSpamPrefix=false sample=Allow Họp không giấy - VPSO to send you notifications? | ALLOW | DON’T ALLOW
- **APK_LOGIN_thu_ky** BLOCKED — r1 homeOk=false stillLogin=false seesQc2=false seesSpamPrefix=false sample=
- **APK_LOGIN_ho_tro** BLOCKED — r1 homeOk=false stillLogin=false seesQc2=false seesSpamPrefix=false sample=
- **APK_LOGIN_thanh_vien** BLOCKED — r1 homeOk=false stillLogin=false seesQc2=false seesSpamPrefix=false sample=Allow Họp không giấy - VPSO to send you notifications? | ALLOW | DON’T ALLOW
- **APK_LOGIN_quan_ly** BLOCKED — r1 homeOk=false stillLogin=false seesQc2=false seesSpamPrefix=false sample=Allow Họp không giấy - VPSO to send you notifications? | ALLOW | DON’T ALLOW
- **APK_LOGIN_NEG_R2** FAIL — Sai mật khẩu — vẫn ở login/có lỗi? blockedHint=false sample=                     
- **APK_LOGIN_SPAM_SUMMARY** FAIL — rounds=3 aliases=6 loginOk=0 loginFail=18 inviteSeen=0 inviteMiss=18
- **ENV_GATE_WEB** PASS — HTTP=200 loginOk=true denied=false url=https://hopkhonggiay.ddns.net/meetings
- **WEB_CREATE_1** PASS — title=QA-AUTOTEST-SPAM-2026090907-M01 found=true badge=Bản nháp
- **WEB_CREATE_2** PASS — title=QA-AUTOTEST-SPAM-2026090907-M02 found=true badge=Bản nháp
- **WEB_CREATE_3** PASS — title=QA-AUTOTEST-SPAM-2026090907-M03 found=true badge=Bản nháp
- **WEB_CREATE_4** PASS — title=QA-AUTOTEST-SPAM-2026090907-M04 found=true badge=Bản nháp
- **WEB_CREATE_5** PASS — title=QA-AUTOTEST-SPAM-2026090907-M05 found=true badge=Bản nháp
- **WEB_CREATE_6** PASS — title=QA-AUTOTEST-SPAM-2026090907-M06 found=true badge=Bản nháp
- **WEB_CREATE_7** PASS — title=QA-AUTOTEST-SPAM-2026090907-M07 found=true badge=Bản nháp
- **WEB_CREATE_8** PASS — title=QA-AUTOTEST-SPAM-2026090907-M08 found=true badge=Bản nháp
- **WEB_CREATE_9** PASS — title=QA-AUTOTEST-SPAM-2026090907-M09 found=true badge=Bản nháp
- **WEB_CREATE_10** PASS — title=QA-AUTOTEST-SPAM-2026090907-M10 found=true badge=Bản nháp
- **WEB_CREATE_11** PASS — title=QA-AUTOTEST-SPAM-2026090907-M11 found=true badge=Bản nháp
- **WEB_CREATE_12** PASS — title=QA-AUTOTEST-SPAM-2026090907-M12 found=true badge=Bản nháp
- **WEB_CREATE_SUMMARY** PASS — tạo được 12/12 · prefix=QA-AUTOTEST-SPAM-2026090907
- **WEB_LOGIN_admin_A** PASS — loginOk=true denied=false homeSeesQc2=true meetingsDenied=false spamRows=12 qc2Rows=1
- **WEB_LOGOUT_admin_A** PASS — sau logout vào /meetings → needLogin=true url=https://hopkhonggiay.ddns.net/Account/Login?ReturnUrl=%2Fmeetings
- **WEB_LOGIN_chu_tri** PASS — loginOk=true denied=false homeSeesQc2=true meetingsDenied=false spamRows=12 qc2Rows=1
- **WEB_LOGOUT_chu_tri** PASS — sau logout vào /meetings → needLogin=true url=https://hopkhonggiay.ddns.net/Account/Login?ReturnUrl=%2Fmeetings
- **WEB_LOGIN_thu_ky** PASS — loginOk=true denied=false homeSeesQc2=true meetingsDenied=false spamRows=12 qc2Rows=1
- **WEB_LOGOUT_thu_ky** PASS — sau logout vào /meetings → needLogin=true url=https://hopkhonggiay.ddns.net/Account/Login?ReturnUrl=%2Fmeetings
- **WEB_LOGIN_ho_tro** PASS — loginOk=true denied=false homeSeesQc2=true meetingsDenied=false spamRows=0 qc2Rows=0
- **WEB_LOGOUT_ho_tro** PASS — sau logout vào /meetings → needLogin=true url=https://hopkhonggiay.ddns.net/Account/Login?ReturnUrl=%2Fmeetings
- **WEB_LOGIN_thanh_vien** PASS — loginOk=true denied=false homeSeesQc2=true meetingsDenied=false spamRows=0 qc2Rows=0
- **WEB_LOGOUT_thanh_vien** PASS — sau logout vào /meetings → needLogin=true url=https://hopkhonggiay.ddns.net/Account/Login?ReturnUrl=%2Fmeetings
- **WEB_LOGIN_quan_ly** PASS — loginOk=true denied=false homeSeesQc2=false meetingsDenied=false spamRows=12 qc2Rows=1
- **WEB_LOGOUT_quan_ly** PASS — sau logout vào /meetings → needLogin=true url=https://hopkhonggiay.ddns.net/Account/Login?ReturnUrl=%2Fmeetings
- **WEB_LOGIN_NEG_R1** PASS — Sai mật khẩu — vẫn login page? true url=https://hopkhonggiay.ddns.net/Account/Login
- **WEB_LOGIN_NEG_R2** PASS — Sai mật khẩu — vẫn login page? true url=https://hopkhonggiay.ddns.net/Account/Login
- **WEB_LOGIN_NEG_R3** PASS — Sai mật khẩu — vẫn login page? true url=https://hopkhonggiay.ddns.net/Account/Login
- **WEB_LOGIN_SPAM_SUMMARY** PASS — rounds=3 × aliases · ok=18 fail=0
- **WEB_PERM_admin_A** PASS — /:OK · /meetings:OK · /scheduler:OK · /WaitingRoom:OK · /votes:OK · /Documents:OK · /meetingRooms:OK
- **WEB_PERM_chu_tri** PASS — /:OK · /meetings:OK · /scheduler:OK · /WaitingRoom:OK · /votes:OK · /Documents:OK · /meetingRooms:DENY
- **WEB_PERM_thu_ky** PASS — /:OK · /meetings:OK · /scheduler:OK · /WaitingRoom:OK · /votes:OK · /Documents:OK · /meetingRooms:DENY
- **WEB_PERM_ho_tro** PASS — /:OK · /meetings:OK · /scheduler:OK · /WaitingRoom:OK · /votes:OK · /Documents:OK · /meetingRooms:DENY
- **WEB_PERM_thanh_vien** PASS — /:OK · /meetings:OK · /scheduler:OK · /WaitingRoom:OK · /votes:OK · /Documents:OK · /meetingRooms:DENY
- **WEB_PERM_quan_ly** PASS — /:OK · /meetings:OK · /scheduler:OK · /WaitingRoom:OK · /votes:OK · /Documents:OK · /meetingRooms:OK
- **WEB_INVITE_COMPARE** PASS — So sánh visibility QA_QC2 trên home: thanh_vien=true · ho_tro=true (không có alias «không mời» riêng — Q-HKG-01). Evidence so sánh tương đối.
- **CLEANUP** PASS — đã xoá≈0 · còn sót=0 · prefix=QA-AUTOTEST-SPAM-2026090907

## Giới hạn phép đo
- Không có alias «không được mời» riêng trong account.md → so sánh tương đối + login sai mật khẩu.
- Sao chép phiên có thể mang theo thành phần từ nguồn (QA_QC2) — spam draft không chứng minh «chưa mời».
- APK login phụ thuộc UI EditText/Đăng xuất; thiếu control → clear package để đổi account.
