# Mode: auto — Sinh TC Auto từ Manual Excel (Playwright, Riley review, trigger Pasing)

**Tham khảo:** `.claude/skills/gen-tc-auto/SKILL.md`

**Điểm mạnh được chắt lọc:**
- ✅ Load manual Excel từ Quantico platform
- ✅ Phase 2: Filter smoke test (chỉ happy path, happy path chính)
- ✅ Phase 3: Riley review tự động (coverage scan + Playwright best practices)
- ✅ Phase 4: Expand format (tách steps/expected dài)
- ✅ Phase 5: QA duyệt, chọn sửa
- ✅ Phase 6: Ghi learnings
- ✅ Trigger Pasing để gen .spec.ts tự động
- ✅ Smoke test chuẩn: 1 action per case, data via API

**Bắt buộc trước khi vào workflow:** nạp `references/test-design-engine.md` — pipeline 11 bước, nhãn PENDING/ASSUMPTION, P0–P3, ma trận phủ + gap, báo cáo 12 mục.

**Workflow:**

```
Phase 1: Nạp quy tắc (tc-format, techniques, learnings)
Phase 2: Load manual Excel → filter smoke (chỉ happy path)
Phase 3: Riley review tự động (coverage + best practices)
Phase 4: Expand format (tách steps/expected)
Phase 5: 🚪 QA duyệt, chọn sửa mục nào
Phase 6: Ghi learnings + trigger Pasing
```

**Input:** Feature name (tìm Excel tương ứng)

**Output:**
- JSON automation TC (đẩy sang Pasing)
- Learnings update
- `.spec.ts` auto-gen (từ Pasing)

---

## Thực thi

Gọi `.claude/skills/gen-tc-auto/SKILL.md` với toàn bộ workflow Phase 1-6.

**Sau khi QA chốt (Phase 5):** append vào `references/learnings.md`:
- Quy tắc team đã chốt (Riley catch được gì mà thường bỏ sót)
- Mẫu Playwright đã chấp nhận (đừng flag lại lần sau)

---

## Constraint

- Phase 3: DỪNG THẬT chờ user duyệt Riley findings
- Phase 5: DỪNG THẬT chờ QA chốt xuất
- Luôn trigger Pasing khi xong
- Mỗi case: 1 action, data via API (smoke test chuẩn)
