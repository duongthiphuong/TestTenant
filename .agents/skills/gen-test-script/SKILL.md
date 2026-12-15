---
name: gen-test-script
description: "Sinh script Playwright (TypeScript + Page Object) từ auto-testcase.json hoặc TC JSON/CSV đã duyệt, chỉ luồng dài chính (smoke/happy path). Dùng chung mọi dự án trong kho (MTTQ, Portal, Lumina, OTD…). Gọi khi user nói \"gen script\", \"sinh script automation\", \"generate test script\", \"tự động hoá test case\", hoặc sau gen-tc-auto khi đã có auto-testcase.json và muốn có .spec.ts."
---

<!-- SINH RA từ .claude/skills/gen-test-script/SKILL.md — đừng sửa tay. Chạy: node cong-cu-kho/sync-codex-skills.mjs -->

**Đọc nguyên file `.claude/skills/gen-test-script/SKILL.md` rồi làm theo đúng từng phase.** Luật chung của kho nằm ở `AGENTS.md`; khi lệch thì `huong-dan-kho/quy-trinh-qa-workflow-v1.1.md` đúng.
