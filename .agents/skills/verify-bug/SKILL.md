---
name: verify-bug
description: "Recheck sau khi dev báo đã fix — chạy lại ĐÚNG case đã fail, chứng minh fix có thật (không phải flaky/môi trường đổi), rồi phân tích ảnh hưởng và đề xuất scope regression cho QA duyệt. Dùng khi user nói \"dev fix rồi\", \"recheck\", \"verify bug\", \"kiểm tra lại lỗi đã sửa\". KHÔNG dùng để chạy batch mới (dùng run-tc) hay phân loại FAIL lần đầu (dùng analyze-failure)."
---

<!-- SINH RA từ .claude/skills/verify-bug/SKILL.md — đừng sửa tay. Chạy: node cong-cu-kho/sync-codex-skills.mjs -->

**Đọc nguyên file `.claude/skills/verify-bug/SKILL.md` rồi làm theo đúng từng phase.** Luật chung của kho nằm ở `AGENTS.md`; khi lệch thì `huong-dan-kho/quy-trinh-qa-workflow-v1.1.md` đúng.
