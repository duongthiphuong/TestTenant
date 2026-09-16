# Báo cáo kiểm thử — HKG spam sessions/auth

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Thời điểm: 2026-09-09T07-42-14
- Alias: admin_A, chu_tri, thu_ky, ho_tro, thanh_vien, quan_ly (không ghi mật khẩu)
- Prefix: `QA-AUTOTEST-SPAM-2026090907`
- Meetings tạo: 12 · Login rounds: 2
- APK: RUN · Web: SKIP

PASS 9 · FAIL 2 · BLOCKED 1 · CLEANUP_FAILED 0

## Kết quả
- **APK_WAKE** PASS — info-ok | port=16384 | launch-0 | adb-connect 127.0.0.1:16384
- **ENV_APK** PASS — device=127.0.0.1:16384 · package OK · spam login rounds=2
- **APK_LOGIN_admin_A** PASS — r1 homeOk=true stillLogin=false tappedBtn=true seesQc2=false sample=
- **APK_LOGIN_chu_tri** PASS — r1 homeOk=true stillLogin=false tappedBtn=true seesQc2=false sample=
- **APK_LOGIN_thu_ky** PASS — r1 homeOk=true stillLogin=false tappedBtn=true seesQc2=false sample=
- **APK_LOGIN_ho_tro** PASS — r1 homeOk=true stillLogin=false tappedBtn=true seesQc2=false sample=
- **APK_LOGIN_thanh_vien** PASS — r1 homeOk=true stillLogin=false tappedBtn=true seesQc2=false sample=
- **APK_LOGIN_quan_ly** PASS — r1 homeOk=true stillLogin=false tappedBtn=true seesQc2=false sample=
- **APK_LOGIN_NEG_R1** FAIL — Sai mật khẩu — vẫn ở login/có lỗi? blockedHint=false sample=admin | •••••••••••••
- **APK_LOGIN_NEG_R2** FAIL — Sai mật khẩu — vẫn ở login/có lỗi? blockedHint=false sample=admin | •••••••••••••
- **APK_LOGIN_SPAM_SUMMARY** PASS — rounds=2 aliases=6 loginOk=12 loginFail=0 inviteSeen=0 inviteMiss=12
- **ENV_GATE_WEB** BLOCKED — SPAM_SKIP_WEB=1

## Giới hạn phép đo
- Không có alias «không được mời» riêng trong account.md → so sánh tương đối + login sai mật khẩu.
- Sao chép phiên có thể mang theo thành phần từ nguồn (QA_QC2) — spam draft không chứng minh «chưa mời».
- APK login phụ thuộc UI EditText/Đăng xuất; thiếu control → clear package để đổi account.
