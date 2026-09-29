# REPORT — Đổi mật khẩu (DMK)

| URL | `https://ubmattran-caobang.ddns.net` |
| Thời điểm | 2026-09-25T11:14:04.160Z |
| TK fixture | `QA-AUTOTEST-dan-dmk-1790334626460` · `QA-AUTOTEST-dmk-canbo-1790334626460` |
| Tóm tắt | PASS 2 · FAIL 0 · BLOCKED 4 |

## Kết quả theo case

| ID | Status | Ghi chú |
|---|---|---|
| DMK_22 | **BLOCKED** | Không thấy mục Đổi MK trên tab Hồ sơ · v=1.0.2/8661 |
| DMK_23 | **BLOCKED** | Phụ thuộc DMK_22 PASS |
| DMK_24 | **BLOCKED** | Phụ thuộc DMK_22 / phiên App |
| DMK_27 | **BLOCKED** | Phụ thuộc DMK_23 PASS (cần MK mới sau App) |
| DMK_28 | **PASS** | webOk=true appNew=true appOld=true session=mat-phien-hoac-khac cleanup=true preApp=true |
| DMK_29 | **PASS** | username=true · SĐT=true (unknown) — Q-MTTQ-82 ghi nhận |

## Cleanup
```json
{
  "skipped": false,
  "results": [
    {
      "alias": "dan",
      "user": "QA-AUTOTEST-dan-dmk29-1790334777211",
      "ok": true,
      "status": 204,
      "still": false
    },
    {
      "alias": "canbo",
      "user": "QA-AUTOTEST-dmk-canbo-1790334626460",
      "ok": true,
      "status": 204,
      "still": false
    },
    {
      "alias": "force",
      "user": "QA-AUTOTEST-dmk-force-1790334626460",
      "ok": false,
      "reason": "not-found"
    }
  ]
}
```

> MK runtime: `LOCAL-CREDS.json` (local only). Không đưa MK vào git.