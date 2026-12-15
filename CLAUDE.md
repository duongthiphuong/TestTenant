# CLAUDE.md

Hướng dẫn chung cho kho này nằm ở `AGENTS.md` — file dùng chung cho mọi AI agent
(Claude Code, Cursor, công cụ khác). Đọc file đó trước.

@AGENTS.md

Kho vận hành theo **QA Workflow v1.1** — bốn lớp kiểm soát `K` Knowledge · `E` Execution Integrity ·
`D` Data Integrity · `H` Human Decision. `AGENTS.md` là bản rút gọn để làm việc; bộ luật đầy đủ kèm
lý do từng luật nằm ở `huong-dan-kho/quy-trinh-qa-workflow-v1.1.md`. Hai bên lệch nhau thì v1.1 đúng.

Quy trình chi tiết nằm trong `.claude/skills/*/SKILL.md`. Claude Code tự nạp chúng qua cơ chế
skill — không cần đọc tay trừ khi người dùng hỏi về nội dung của chính skill đó.

Cursor dùng cùng bộ quy trình này thông qua `.cursor/commands/*.md` (file mỏng trỏ ngược về
`.claude/skills/`). **Sửa quy trình thì sửa ở `.claude/skills/`, không sửa ở `.cursor/`** — bên
Cursor chỉ là con trỏ, không chứa nội dung.

Cấu hình MCP server cũng theo nguyên tắc đó: nguồn gốc là `.mcp.json`, còn `.cursor/mcp.json`
và `.vscode/mcp.json` được **sinh ra** bằng `node cong-cu-kho/sync-mcp.mjs` — đừng sửa tay hai file sau.
