---
name: run-tc
description: "Thực thi test case đã có trên site thật theo 3 tầng — fetch tĩnh, node+Playwright replay, agent lái browser khi cần phán đoán hoặc site lạ. Sinh dữ liệu thăm dò cho case biên, chạy theo lane ui/api/security/perf/exploratory, thu bằng chứng ảnh-video-trace. Tự ghi lại thành script replay để recheck và fan-out sang nhiều tenant chạy miễn phí. Dùng khi user nói \"chạy test\", \"run test case\", \"execute test\", \"smoke test tenant\", \"test API\", \"test bảo mật\", \"đo hiệu năng\", \"recheck sau khi dev fix\". KHÔNG dùng để sinh test case (dùng gen-tc-manual) hay sinh automation TC (dùng gen-tc-auto)."
---

<!-- SINH RA từ .claude/skills/run-tc/SKILL.md — đừng sửa tay. Chạy: node cong-cu-kho/sync-codex-skills.mjs -->

**Đọc nguyên file `.claude/skills/run-tc/SKILL.md` rồi làm theo đúng từng phase.** Luật chung của kho nằm ở `AGENTS.md`; khi lệch thì `huong-dan-kho/quy-trinh-qa-workflow-v1.1.md` đúng.
