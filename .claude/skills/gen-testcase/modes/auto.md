# Mode: auto — Sinh TC Auto từ Manual Excel (filter smoke → JSON → bàn giao script)

**Tham khảo:** `.claude/skills/gen-tc-auto/SKILL.md`

**Điểm mạnh được chắt lọc:**
- ✅ Load manual Excel
- ✅ Phase 2: Filter smoke test (chỉ happy path)
- ✅ Riley review tự động (coverage + Playwright best practices)
- ✅ Expand format (tách steps/expected dài)
- ✅ QA duyệt, chọn sửa
- ✅ Ghi learnings
- ✅ Smoke chuẩn: 1 action per case, data via API
- ✅ Bàn giao `gen-test-script` (Playwright POM, luồng dài chính) — không còn phụ thuộc Pasing

**Bắt buộc trước khi vào workflow:** nạp `references/test-design-engine.md` — pipeline 11 bước, nhãn PENDING/ASSUMPTION, P0–P3, ma trận phủ + gap, báo cáo 12 mục.

**Responsive Testing:** bộ smoke giữ nguyên. Nếu bộ manual có case `[Responsive]`, ghi `responsive-handoff.json` cạnh `auto-testcase.json` để bàn giao `run-tc` lane `responsive` (`references/responsive-testing.md` §9.1). Chỉ đưa case responsive vào `auto-testcase.json` khi QA yêu cầu rõ.

**Workflow:**

```
Phase 1: Nạp quy tắc (tc-format, techniques, learnings)
Phase 2: Load manual Excel → filter smoke (chỉ happy path)
Phase 3: Expand format (tách steps/expected)
Phase 4: Save auto-testcase.json
Phase 5: Riley review tự động
Phase 6: 🚪 QA chọn sửa
Phase 7: Export Excel + learnings
Phase 8: Bàn giao run-tc và/hoặc gen-test-script
```

**Input:** Feature name (tìm Excel tương ứng)

**Output:**
- `features/{feature}/auto-testcase.json` (source of truth automation TC)
- Learnings update
- Excel auto TC local (Phase 7)
- **Không** sinh `.spec.ts` trong mode này — bước script là `/gen-test-script`

---

## Thực thi

Gọi `.claude/skills/gen-tc-auto/SKILL.md` với toàn bộ workflow.

**Sau khi QA chốt:** append vào `references/learnings.md` các quy tắc Riley bắt được.

---

## Constraint

- DỪNG THẬT chờ user duyệt Riley findings / chọn mục sửa (`H-01`)
- Mỗi case: 1 action, data via API (smoke)
- Mode auto lấy từ bộ manual; chỉ lọc smoke — không tự thêm/bớt theo checklist control
- Script Playwright: skill `gen-test-script`, mặc định `--main-path`
