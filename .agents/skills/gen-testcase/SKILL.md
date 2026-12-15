---
name: gen-testcase
description: "Unified orchestrator sinh test case — 4 mode: manual (tiếng Việt, blueprint gate, Jordan review), auto (Playwright smoke JSON, Riley review; script POM qua gen-test-script), otd (JSON sheet-sync, full positive coverage), tcgen (atom+gate, critic context sạch). Chắt lọc điểm mạnh từ claude_QC/gen-tc-manual, claude_QC/gen-tc-auto, ai-sdlc/otd-test-case-design, tcgen/gen. Dùng khi user nói \"gen test case\", \"gen tc\", \"sinh test case\", hoặc cung cấp spec/file kèm yêu cầu."
---

<!-- SINH RA từ .claude/skills/gen-testcase/SKILL.md — đừng sửa tay. Chạy: node cong-cu-kho/sync-codex-skills.mjs -->

**Đọc nguyên file `.claude/skills/gen-testcase/SKILL.md` rồi làm theo đúng từng phase.** Luật chung của kho nằm ở `AGENTS.md`; khi lệch thì `huong-dan-kho/quy-trinh-qa-workflow-v1.1.md` đúng.
