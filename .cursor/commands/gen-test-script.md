Sinh script Playwright (TypeScript + Page Object) từ `auto-testcase.json` hoặc TC JSON/CSV đã duyệt.

**Đọc `.claude/skills/gen-test-script/SKILL.md` và làm theo đúng từng phase.**

Tham chiếu:
- Convention: `.claude/skills/gen-test-script/references/playwright-conventions.md`
- Lọc main-path: `.claude/skills/gen-test-script/references/selection.md`
- Overlay dự án (vd MTTQ): `.claude/skills/gen-test-script/references/projects/mttq.md`

Cú pháp sau tên lệnh: `{project} [{feature}|--wave=Wn] [--main-path|--all-smoke] [--priority=…]`.

Mặc định chỉ **luồng dài chính**. MTTQ full dự án: đọc `projects/MTTQ/automation/playwright/WAVES.md`, bắt đầu `W0`.  
Không đoán selector. Không tự log bug.
