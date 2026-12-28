# Mode: tcgen — Sinh TC từ Spec với Atom + 13 Gate (critic context sạch)

**Tham khảo:** `QA/tcgen/skills/gen/SKILL.md`

**Điểm mạnh được chắt lọc:**
- ✅ Atom extraction (3 dạng spec: BA-modular, SRS-monolith, free-form)
- ✅ 13 gate tất định: G0-G12 (exit 0 mới qua, không nới gate)
- ✅ Writer cách ly: ≤8 atom/lô, không thấy cả spec (chống bịa mạnh nhất)
- ✅ Atom gắn vào bước: độ phủ tính được thật sau chạy
- ✅ Risk chấm theo cụm: probability × impact (thang 1-3)
- ✅ Ma trận độ phủ: atom × technique → dự kiến TC + status
- ✅ Critic context sạch: nhận atoms, matrix, case list (bị cấm nói "đủ" khi còn UNCOVERED)
- ✅ 11 nhóm taxonomy, 15 lessons-from-client-bugs
- ✅ Sổ bài học: EARS/ALT/ERR/BR/VAL/state/edge case
- ✅ Spec-gating: GRID-A..G (list), CROSS-A..E (cross-module)

**Bắt buộc trước khi vào workflow:** nạp `references/test-design-engine.md` — pipeline 11 bước, nhãn PENDING/ASSUMPTION, P0–P3, ma trận phủ + gap, báo cáo 12 mục.

**Responsive Testing** (spec có UI): áp `references/responsive-testing.md`. Phase 1 tạo atom responsive có nguồn; Phase 2 chấm risk; Phase 3 đưa vào coverage-matrix; Phase 4 writer nhận atom responsive cùng metadata; Phase 6 critic soát theo §7. Không nới gate. Nếu gate không nhận atom ngoài spec, ghi phần responsive thành phụ lục cạnh coverage-matrix và báo QA ở Phase 7.

**Workflow:**

```
Phase 0: Preflight — module + path
Phase 1: Atom extraction (3 dạng spec) + G0 gate
Phase 2: Risk chấm (probability × impact, 1-9)
Phase 3: Ma trận độ phủ (trước viết case nào)
Phase 4: Writer cách ly (≤8 atom/lô, không thấy cả spec)
Phase 5: 13 GATE tất định (exit 0 mới qua)
Phase 6: Critic context sạch (ngữ nghĩa + coverage)
Phase 7: 🚪 Cửa duyệt (QA duyệt, DỪNG THẬT)
Phase 8: Render (cây + xlsx)
```

**Input:** BA spec file + SRS file (hoặc free-form spec)

**Output:**
- `testgen/<module>/atoms.md` — đặc tả atom
- `testgen/<module>/risk.md` — đánh giá rủi ro
- `testgen/<module>/coverage-matrix.md` — ma trận phủ
- `cases/TC-*.md` — markdown case files (1 case/file)
- `output/tree.txt` — cây ASCII phủ atom → case → bước
- `output/testcase_<module>_<YYYYMMDD>.xlsx` — Excel render (một chiều)

---

## Thực thi

Gọi skill `tcgen/skills/gen` với toàn bộ workflow Phase 0-8.

**Điểm then chốt:**

1. **G0 gate ngay:** Khi atom extract xong → chạy `gate.py` kiểm G0 (mọi ID đều có atom). Nếu đỏ quay P1 fix.
2. **Writer cách ly:** Mỗi writer nhận ≤8 atom + spec_text + MSG + dải ID. KHÔNG cho toàn bộ spec.
3. **13 gate tất định:** Mỗi gate kiểm một khía cạnh. Exit 1 → sửa ma trận/case/spec, không nới gate.
4. **Critic context sạch:** Nhận atoms.md, coverage-matrix.md, danh sách case rút gọn. Bị cấm nói "đủ".
5. **Phase 7 DỪNG THẬT:** Trình QA: spec gaps + case P0 risk≥6 + cây ASCII + UNCOVERED lộ. Gõ `ok` rồi mới render.

---

## Constraint

- Phase 7: DỪNG THẬT chờ user gõ `ok`
- Không bịa ngưỡng (spec không nói → ⚠0 + câu hỏi)
- Cấm case QA không tự chạy được (không gọi hàm nội bộ, không giả lập)
- Mọi case phải gắn được 1 technique
- UNCOVERED không được im lặng (phải lộ tất cả UNCOVERED)
- Gate là script đếm, không phải cảm nhận
