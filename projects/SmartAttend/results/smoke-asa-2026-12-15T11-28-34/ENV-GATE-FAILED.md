# ENV GATE FAILED

Login/canary: page.waitForURL: Timeout 45000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================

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
      "name": "Login/canary",
      "ok": false,
      "detail": "page.waitForURL: Timeout 45000ms exceeded.\n=========================== logs ===========================\nwaiting for navigation until \"load\"\n============================================================"
    }
  ],
  "ok": false,
  "failReason": "Login/canary: page.waitForURL: Timeout 45000ms exceeded.\n=========================== logs ===========================\nwaiting for navigation until \"load\"\n============================================================"
}
```
