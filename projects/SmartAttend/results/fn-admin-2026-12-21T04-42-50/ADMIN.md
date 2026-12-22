# Probe quản trị

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson`
- **Commit:** `d5d0c2f` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-21T04:42:50.956Z
- **Tài khoản:** adm***
- **Run ID:** `fn-admin-2026-12-21T04-42-50`
- **Ghi chú:** probe QUẢN TRỊ người dùng



```json
{
  "vt": {
    "urlThucTe": "https://i-attendance.ddns.net/sgddtlangson",
    "commit": "d5d0c2f",
    "nhanh": "main",
    "banCay": true,
    "taiKhoan": "adm***",
    "thoiDiem": "2026-12-21T04:42:50.956Z",
    "runId": "fn-admin-2026-12-21T04-42-50",
    "ghiChu": "probe QUẢN TRỊ người dùng"
  },
  "console": [
    {
      "type": "error",
      "text": "Failed to load resource: the server responded with a status of 401 ()"
    },
    {
      "type": "error",
      "text": "[2026-12-21T04:42:52.807Z] Error: Failed to complete negotiation with the server: Error: : Status code '401'"
    },
    {
      "type": "error",
      "text": "[2026-12-21T04:42:52.808Z] Error: Failed to start the connection: Error: Failed to complete negotiation with the server: Error: : Status code '401'"
    },
    {
      "type": "error",
      "text": "Failed to load resource: the server responded with a status of 401 ()"
    },
    {
      "type": "error",
      "text": "[2026-12-21T04:42:55.781Z] Error: Failed to complete negotiation with the server: Error: : Status code '401'"
    },
    {
      "type": "error",
      "text": "[2026-12-21T04:42:55.781Z] Error: Failed to start the connection: Error: Failed to complete negotiation with the server: Error: : Status code '401'"
    }
  ],
  "checks": {},
  "error": "locator.click: Timeout 30000ms exceeded.\nCall log:\n  - waiting for locator('.ant-menu-submenu-title, .ant-menu-item, span').filter({ hasText: /^QUẢN TRỊ$/ }).first()\n\n    at C:\\Users\\qctec\\Downloads\\QC\\projects\\SmartAttend\\automation\\probe-fn-nguoi-dung.mjs:66:113"
}
```
