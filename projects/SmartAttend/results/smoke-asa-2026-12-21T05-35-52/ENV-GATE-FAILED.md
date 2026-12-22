# ENV GATE FAILED

Login admin_A: url=https://i-attendance.ddns.net/auth/callback?code=pT1aa9RT2OsHo_0BLSfTXiN6q9p-KlS8_0HNBBANOhE&state=56e6adfe7b8b4e01b7dfe78d7bd72527&iss=https%3A%2F%2Fauthserver-qctech.ddns.net%2Fsgddtlangson&culture=vi&ui-culture=vi

```json
{
  "steps": [
    {
      "name": "E-02 đúng hệ",
      "ok": true,
      "detail": "https://i-attendance.ddns.net/sgddtlangson"
    },
    {
      "name": "HTTP target",
      "ok": true,
      "detail": "status 200"
    },
    {
      "name": "Login admin_A",
      "ok": false,
      "detail": "url=https://i-attendance.ddns.net/auth/callback?code=pT1aa9RT2OsHo_0BLSfTXiN6q9p-KlS8_0HNBBANOhE&state=56e6adfe7b8b4e01b7dfe78d7bd72527&iss=https%3A%2F%2Fauthserver-qctech.ddns.net%2Fsgddtlangson&culture=vi&ui-culture=vi"
    },
    {
      "name": "Canary open_admin_page (/dashboard)",
      "ok": false,
      "detail": "thiếu tín hiệu dashboard"
    }
  ],
  "ok": false,
  "failReason": "Login admin_A: url=https://i-attendance.ddns.net/auth/callback?code=pT1aa9RT2OsHo_0BLSfTXiN6q9p-KlS8_0HNBBANOhE&state=56e6adfe7b8b4e01b7dfe78d7bd72527&iss=https%3A%2F%2Fauthserver-qctech.ddns.net%2Fsgddtlangson&culture=vi&ui-culture=vi",
  "canaryShot": "C:\\Users\\qctec\\Downloads\\QC\\projects\\SmartAttend\\results\\smoke-asa-2026-12-21T05-35-52\\evidence\\_env-gate\\canary-dashboard.png",
  "canaryTextSample": "Đăng nhập Đang hoàn tất đăng nhập…"
}
```
