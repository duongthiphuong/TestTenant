# REPORT — Đổi mật khẩu (DMK)

| URL | `https://ubmattran-caobang.ddns.net` |
| Thời điểm | 2026-09-25T09:32:06.454Z |
| TK fixture | `QA-AUTOTEST-dan-dmk-1790328680119` · `QA-AUTOTEST-dmk-canbo-1790328680119` |
| Tóm tắt | PASS 3 · FAIL 0 · BLOCKED 0 |

## Kết quả theo case

| ID | Status | Ghi chú |
|---|---|---|
| DMK_10 | **PASS** | homeToggle=false manageUrl=https://ubmattran-caobang.ddns.net/admin/Account/Login?ReturnUrl=%2Fadmin%2FAccount%2FManage |
| DMK_02 | **PASS** | blocked=false success=false stillLogin=true /  /  / Mật khẩu không đúng. |
| DMK_06 | **PASS** | blocked=true success=false stillLogin=true /  /  / Mật khẩu mới và xác nhận không khớp. |

## Cleanup
```json
{
  "skipped": false,
  "results": [
    {
      "alias": "dan",
      "user": "QA-AUTOTEST-dan-dmk-1790328680119",
      "ok": true,
      "status": 204,
      "still": false
    },
    {
      "alias": "canbo",
      "user": "QA-AUTOTEST-dmk-canbo-1790328680119",
      "ok": true,
      "status": 204,
      "still": false
    },
    {
      "alias": "force",
      "user": "QA-AUTOTEST-dmk-force-1790328680119",
      "ok": false,
      "reason": "not-found"
    }
  ]
}
```

> MK runtime: `LOCAL-CREDS.json` (local only). Không đưa MK vào git.