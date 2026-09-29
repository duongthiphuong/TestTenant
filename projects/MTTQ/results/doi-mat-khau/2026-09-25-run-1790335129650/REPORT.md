# REPORT — Đổi mật khẩu (DMK)

| URL | `https://ubmattran-caobang.ddns.net` |
| Thời điểm | 2026-09-25T11:27:48.092Z |
| TK fixture | `QA-AUTOTEST-dan-dmk-1790335129650` · `QA-AUTOTEST-dmk-canbo-1790335129650` |
| Tóm tắt | PASS 8 · FAIL 0 · BLOCKED 0 |

## Kết quả theo case

| ID | Status | Ghi chú |
|---|---|---|
| DMK_22 | **PASS** | Mở form · pwFields=3 · v=1.0.2 |
| DMK_23 | **PASS** | Đổi+ĐN lại OK · submitSuccess=false |
| DMK_24 | **PASS** | blocked=false success=false stillLogin=true |
| DMK_25 | **PASS** | blocked=false success=false still=true |
| DMK_26 | **PASS** | rounds=[{"i":1,"success":false,"blocked":false},{"i":2,"success":false,"blocked":false},{"i":3,"success":false,"blocked" |
| DMK_27 | **PASS** | phiên/ĐN MK cũ=false · ĐN MK mới(Web)=true |
| DMK_28 | **PASS** | webOk=true appNew=true appOld=false session=con-phien cleanup=true preApp=true |
| DMK_29 | **PASS** | username=true · SĐT=true (logged-in) — Q-MTTQ-82 ghi nhận |

## Cleanup
```json
{
  "skipped": false,
  "results": [
    {
      "alias": "dan",
      "user": "QA-AUTOTEST-dan-dmk29-1790335582785",
      "ok": true,
      "status": 204,
      "still": false
    },
    {
      "alias": "canbo",
      "user": "QA-AUTOTEST-dmk-canbo-1790335129650",
      "ok": true,
      "status": 204,
      "still": false
    },
    {
      "alias": "force",
      "user": "QA-AUTOTEST-dmk-force-1790335129650",
      "ok": false,
      "reason": "not-found"
    }
  ]
}
```

> MK runtime: `LOCAL-CREDS.json` (local only). Không đưa MK vào git.