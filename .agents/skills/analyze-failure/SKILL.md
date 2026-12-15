---
name: analyze-failure
description: "Phân loại FAIL sau khi chạy test — loại trừ lỗi dụng cụ đo trước, rồi xếp vào 1 trong 8 nhãn kèm căn cứ. Không tạo bug ticket, không sửa test case. Dùng khi user nói \"phân tích lỗi\", \"FAIL này là gì\", \"phân loại failure\", hoặc sau khi run-tc trả về FAIL. KHÔNG dùng để log bug (dùng log-bug) hay recheck sau fix (dùng verify-bug)."
---

<!-- SINH RA từ .claude/skills/analyze-failure/SKILL.md — đừng sửa tay. Chạy: node cong-cu-kho/sync-codex-skills.mjs -->

**Đọc nguyên file `.claude/skills/analyze-failure/SKILL.md` rồi làm theo đúng từng phase.** Luật chung của kho nằm ở `AGENTS.md`; khi lệch thì `huong-dan-kho/quy-trinh-qa-workflow-v1.1.md` đúng.
