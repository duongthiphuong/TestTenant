# cong-cu-kho — công cụ đồng bộ kho

Tên thư mục: tiếng Việt không dấu.

| File | Việc |
|---|---|
| `sync-mcp.mjs` | Sinh `.cursor/mcp.json` + `.vscode/mcp.json` từ `.mcp.json` |
| `sync-codex-skills.mjs` | Sinh `.agents/skills/*/SKILL.md` từ `.claude/skills/` |
| `luu-tru/` | Script một lần (cũ) — không chạy hàng ngày |

```bash
node cong-cu-kho/sync-mcp.mjs
node cong-cu-kho/sync-codex-skills.mjs
```

Client ADO: `.claude/skills/log-bug/scripts/ado-client.js`.
