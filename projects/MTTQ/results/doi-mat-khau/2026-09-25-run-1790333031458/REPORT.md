# REPORT — Đổi mật khẩu (DMK)

| URL | `https://ubmattran-caobang.ddns.net` |
| Thời điểm | 2026-09-25T10:47:54.109Z |
| TK fixture | `QA-AUTOTEST-dan-dmk-1790333031458` · `QA-AUTOTEST-dmk-canbo-1790333031458` |
| Tóm tắt | PASS 14 · FAIL 1 · BLOCKED 0 |

## Kết quả theo case

| ID | Status | Ghi chú |
|---|---|---|
| DMK_10 | **PASS** | homeToggle=false manageUrl=https://ubmattran-caobang.ddns.net/admin/Account/Login?ReturnUrl=%2Fadmin%2FAccount%2FManage |
| DMK_19 | **PASS** | deep=https://ubmattran-caobang.ddns.net/admin/Error?httpStatusCode=404 / tabForm=true / deepHead=Lắng nghe dân nói

404
 |
| DMK_02 | **PASS** | blocked=true success=false stillLogin=true /  /  / Mật khẩu không đúng. |
| DMK_03 | **PASS** | blocked=false success=false stillLogin=true /  /  / Yêu cầu của bạn không hợp lệ! |
| DMK_04 | **PASS** | blocked=true success=false stillLogin=true /  /  / Mật khẩu mới và xác nhận không khớp. |
| DMK_05 | **PASS** | blocked=true success=false stillLogin=true /  /  / Mật khẩu mới và xác nhận không khớp. |
| DMK_06 | **PASS** | blocked=true success=false stillLogin=true /  /  / Mật khẩu mới và xác nhận không khớp. |
| DMK_08 | **PASS** | blocked=true success=false stillLogin=true /  /  / Mật khẩu mới và xác nhận không khớp. |
| DMK_07 | **PASS** | đo=KHONG_RO (không chấm policy) /  /  / Mật khẩu mới không được giống mật khẩu hiện tại. |
| DMK_01 | **PASS** | Đổi OK · ĐN MK mới OK · submitSuccess=true |
| DMK_11 | **PASS** | MK cũ bị từ chối |
| DMK_09 | **PASS** | đo phiên B sau đổi A: url=https://ubmattran-caobang.ddns.net/ / hasLogin=false (không chấm policy) |
| DMK_13 | **PASS** | success=false blocked=true / Mật khẩu hiện tại *

Mật khẩu mới *
Độ mạnh: Mạnh

Xác nhận mật khẩu mới *
Gửi
Lắng nghe dâ |
| DMK_14 | **PASS** | success=false blocked=false / Mật khẩu hiện tại *

Mật khẩu mới *
Độ mạnh: Mạnh

Xác nhận mật khẩu mới *
Gửi
Lắng nghe d |
| BATCH | **FAIL** | locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('button[type=submit]').filter({ hasText: /gửi |

## Cleanup
```json
{
  "skipped": false,
  "results": [
    {
      "alias": "dan",
      "user": "QA-AUTOTEST-dan-dmk-1790333031458",
      "ok": true,
      "status": 204,
      "still": false
    },
    {
      "alias": "canbo",
      "user": "QA-AUTOTEST-dmk-canbo-1790333031458",
      "ok": true,
      "status": 204,
      "still": false
    },
    {
      "alias": "force",
      "user": "QA-AUTOTEST-dmk-force-1790333031458",
      "ok": false,
      "reason": "not-found"
    }
  ]
}
```

> MK runtime: `LOCAL-CREDS.json` (local only). Không đưa MK vào git.