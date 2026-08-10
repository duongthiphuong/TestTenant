# CLAUDE.md

Hướng dẫn chung cho kho này nằm ở `AGENTS.md` — file dùng chung cho mọi AI agent
(Claude Code, Cursor, công cụ khác). Đọc file đó trước.

@AGENTS.md

Quy trình chi tiết nằm trong `.claude/skills/*/SKILL.md`. Claude Code tự nạp chúng qua cơ chế
skill — không cần đọc tay trừ khi người dùng hỏi về nội dung của chính skill đó.

Cursor dùng cùng bộ quy trình này thông qua `.cursor/commands/*.md` (file mỏng trỏ ngược về
`.claude/skills/`). **Sửa quy trình thì sửa ở `.claude/skills/`, không sửa ở `.cursor/`** — bên
Cursor chỉ là con trỏ, không chứa nội dung.
