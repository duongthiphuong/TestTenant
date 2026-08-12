Sinh + review automation TC (smoke) trong **một luồng**.

**Đọc `.claude/skills/gen-tc-auto/SKILL.md` và làm theo đúng từng phase.**

Tên feature là phần người dùng gõ sau tên lệnh. Không có → hỏi.

Luồng chính:
- Phase 1–4 load → filter smoke → expand → save JSON
- **Phase 5** Riley review **tự động**
- **Phase 6** 🚪 QA chọn sửa
- **Phase 7.5** ghi `references/learnings.md`

Smoke only · 1 action/TC · data `[API]` setup/cleanup.
