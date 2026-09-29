# REPORT — Đổi mật khẩu (DMK)

| URL | `https://ubmattran-caobang.ddns.net` |
| Thời điểm | 2026-09-25T11:01:53.095Z |
| TK fixture | `QA-AUTOTEST-dan-dmk-1790334092312` · `QA-AUTOTEST-dmk-canbo-1790334092312` |
| Tóm tắt | PASS 0 · FAIL 0 · BLOCKED 1 |

## Kết quả theo case

| ID | Status | Ghi chú |
|---|---|---|
| DMK_22 | **BLOCKED** | Không thấy mục Đổi MK · v=1.0.2/8661 |

## Cleanup
```json
{
  "skipped": false,
  "results": [
    {
      "alias": "dan",
      "user": "QA-AUTOTEST-dan-dmk-1790334092312",
      "ok": true,
      "status": 204,
      "still": false
    },
    {
      "alias": "canbo",
      "user": "QA-AUTOTEST-dmk-canbo-1790334092312",
      "ok": true,
      "status": 204,
      "still": false
    },
    {
      "alias": "force",
      "user": "QA-AUTOTEST-dmk-force-1790334092312",
      "ok": false,
      "reason": "not-found"
    }
  ]
}
```

> MK runtime: `LOCAL-CREDS.json` (local only). Không đưa MK vào git.