# MCP Azure DevOps — tích hợp log-bug

MCP là **công cụ gọi API**, không thay QA. Mọi lệnh `createBug` qua MCP **bắt buộc** truyền:

```json
{
  "CONFIRMED_BY_QA": true,
  "CREATE_NEW_BUG": true,
  "eligibleForAdo": true
}
```

Thiếu một cờ → tool trả lỗi, không tạo work item.

## Cấu hình Cursor

Thêm vào [`.cursor/mcp.json`](../../../.cursor/mcp.json):

```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["-y", "@playwright/mcp@latest"]
    },
    "azure-devops-log-bug": {
      "command": "node",
      "args": [".claude/skills/log-bug/mcp/ado-bridge.mjs"],
      "env": {
        "AZURE_DEVOPS_ORG": "${AZURE_DEVOPS_ORG}",
        "AZURE_DEVOPS_PAT": "${AZURE_DEVOPS_PAT}"
      }
    }
  }
}
```

**Lưu ý:** PAT phải set trong môi trường OS / Cursor secrets — không commit vào repo.

## Tools exposed

| Tool | Mô tả | Cổng |
|---|---|---|
| `ado_search_duplicates` | WIQL search Bug theo title/testId | Sau Phase 1 |
| `ado_create_bug` | Tạo Bug + attach | `CONFIRMED_BY_QA` + `CREATE_NEW_BUG` |
| `ado_upload_attachment` | Upload file lên ADO | Không tạo bug |

## Luồng với agent

1. Agent chạy skill log-bug Phase 0–2 (Manual Review).
2. Chỉ sau QA confirm → agent **được phép** gọi MCP `ado_search_duplicates`.
3. QA chọn create new → agent gọi `ado_create_bug` với guards.

Agent **không** được gọi `ado_create_bug` ngay khi đọc playwright-report FAIL.

## Bridge implementation

File: [`mcp/ado-bridge.mjs`](../mcp/ado-bridge.mjs) — stdio JSON-RPC MCP server wrap [`scripts/ado-client.js`](../scripts/ado-client.js).

Chạy tay kiểm tra:

```bash
echo '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | node .claude/skills/log-bug/mcp/ado-bridge.mjs
```

## Mở rộng sau

- Comment lên work item hiện có khi QA chọn «Sử dụng Bug hiện tại»
- Update Bug state khi `--recheck` PASS
- Official `@azure-devops/mcp` khi team publish — giữ cùng guard CONFIRMED_BY_QA
