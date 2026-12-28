# Mode: otd — Sinh TC OTD từ UC/BR (JSON sheet-sync, full positive coverage)

**Tham khảo:** `QA/ai-sdlc/.claude/skills/otd-test-case-design/SKILL.md`

**Điểm mạnh được chắt lọc:**
- ✅ JSON schema chuẩn (14 field: id, featureName, type, priority, title, account, precondition, steps, expected, canBeAutomated)
- ✅ Bắt buộc liệt kê mọi positive path (mỗi option dropdown, mỗi Ax, mỗi role có quyền)
- ✅ Steps/expected dài bằng nhau, bước nào cũng có assert (bước nào cũng verify)
- ✅ Precondition mô tả "dạng dữ liệu" chứ không trỏ record cố định
- ✅ URL + credential chỉ ghi biến trong output/.env
- ✅ Permission test bắt buộc: positive + negative (nút ẩn AND API 403)
- ✅ type: Positive/Negative/Permission/Business rule verification
- ✅ canBeAutomated + ghi chú nếu data khó dựng
- ✅ Tiếng Anh toàn bộ
- ✅ Dry-run sync-to-sheet --dry-run để catch lỗi map
- ✅ Self-check checklist dài (41 điểm)

**Bắt buộc trước khi vào workflow:** nạp `references/test-design-engine.md` — pipeline 11 bước, nhãn PENDING/ASSUMPTION, P0–P3, ma trận phủ + gap, báo cáo 12 mục.

**Responsive Testing** (module có UI): áp `references/responsive-testing.md`. Giữ 14 field và tiếng Anh; metadata responsive ghi trong `precondition`; `type` dùng giá trị schema cho phép; `canBeAutomated` nêu rõ khi cần thiết bị thật, Browser Zoom hoặc OS Scaling. Responsive Coverage Matrix nằm trong báo cáo đi kèm.

**Workflow:**

```
Phase 1: Nạp quy tắc OTD (MSG_, OtherPass, 5 tài khoản, specs/srs final/, conflict answers)
Phase 2: Đọc SRS module (UC/BR/CBR/EC/field/permission)
Phase 3: Sinh TC — bắt buộc liệt kê mọi positive path
Phase 4: Permission test bắt buộc (positive + negative 403 via API)
Phase 5: Tiếng Anh, steps/expected dài bằng nhau
Phase 6: Dry-run sync-to-sheet, cập nhật Google Sheet
```

**Input:** OTD module (01-13) + UC scope

**Output:**
- `testcases/NN-<module>.json` — 14 field schema
- Sync vào Google Sheet `testcases` tab

---

## Thực thi

Gọi skill `ai-sdlc/otd-test-case-design` với toàn bộ workflow Phase 1-6.

**Đặc điểm cứng của OTD mode:**
- Spec: `specs/srs final/NN-<module>-v2.md` (SSOT duy nhất)
- MSG_: từ `§8.1` hoặc inline (module 07)
- MSG_D_: resolve trong owning file (module 04 vs 11 chia sẻ code)
- OtherPass: P action require re-prompt (§2.5)
- Accounts: PARALEGAL, SENIOR_PARALEGAL, BILLING, ADMIN, READ_ONLY × flags
- Permission matrix: `specs/cross/05-permissions-matrix.md`

---

## Constraint

- Tiếng Anh TOÀN BỘ (title, precondition, steps, expected, canBeAutomated reason)
- Mọi positive path phải có case riêng (không "representative" case duy nhất)
- Mọi permission-gated UC phải có 1 Permission positive + 1 Permission negative (403)
- Precondition: dạng dữ liệu (không record ID cố định)
- Steps: nguyên tử (1 click, 1 type, 1 wait)
- Expected: concrete (không "thành công", phải có `MSG_` code hoặc specific text)
- Dry-run sync-to-sheet trước update Sheet
