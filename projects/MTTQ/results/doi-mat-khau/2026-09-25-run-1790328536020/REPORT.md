# REPORT — Đổi mật khẩu (DMK)

| URL | `https://ubmattran-caobang.ddns.net` |
| Thời điểm | 2026-09-25T09:30:01.413Z |
| TK fixture | `QA-AUTOTEST-dan-dmk-1790328536020` · `QA-AUTOTEST-dmk-canbo-1790328536020` |
| Tóm tắt | PASS 3 · FAIL 2 · BLOCKED 0 |

## Kết quả theo case

| ID | Status | Ghi chú |
|---|---|---|
| DMK_10 | **PASS** | homeToggle=false manageUrl=https://ubmattran-caobang.ddns.net/admin/Account/Login?ReturnUrl=%2Fadmin%2FAccount%2FManage |
| DMK_19 | **PASS** | deep=https://ubmattran-caobang.ddns.net/admin/Error?httpStatusCode=404 / tabForm=true / deepHead=Lắng nghe dân nói

404
 |
| DMK_02 | **FAIL** | blockedHint=true successHint=true stillLogin=true / TRANG CHỦ
GỬI KIẾN NGHỊ
TRA CỨU HỒ SƠ
TIN TỨC
HƯỚNG DẪN SỬ DỤNG
QA
T |
| DMK_06 | **FAIL** | blockedHint=true successHint=true stillLogin=true / TRANG CHỦ
GỬI KIẾN NGHỊ
TRA CỨU HỒ SƠ
TIN TỨC
HƯỚNG DẪN SỬ DỤNG
QA
T |
| DMK_16 | **PASS** | đo độ mạnh: a→Yếu · abcdef→Yếu · QaAtSt→Mạnh |

## Cleanup
```json
{
  "skipped": false,
  "results": [
    {
      "alias": "dan",
      "user": "QA-AUTOTEST-dan-dmk-1790328536020",
      "ok": true,
      "status": 204,
      "still": false
    },
    {
      "alias": "canbo",
      "user": "QA-AUTOTEST-dmk-canbo-1790328536020",
      "ok": true,
      "status": 204,
      "still": false
    },
    {
      "alias": "force",
      "user": "QA-AUTOTEST-dmk-force-1790328536020",
      "ok": false,
      "reason": "not-found"
    }
  ]
}
```

> MK runtime: `LOCAL-CREDS.json` (local only). Không đưa MK vào git.