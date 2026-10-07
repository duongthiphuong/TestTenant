# Lưu trữ — bộ test case UI cũ (trước iMeeting)

Chuyển vào đây ngày 2026-10-06 theo `decisions.md` D-23. **Không sửa thêm, không chạy** — hệ đã lên giao diện iMeeting.

Bộ đang dùng: `../testcase_HKG.xlsx` (tài liệu ở `../imeeting/`). Map case cũ → mới: `../imeeting/MAP-cu-moi.md`.

Giữ lại để:
- truy vết các bug trong `defects/BUG-LIST.md` vẫn trỏ ID cũ (`HKG_SM_08`, `HKG_REG_220`…)
- tra câu hỏi Q-HKG-22…40 (`questions_HKG_full_20260828.md`) đang mở ở `pending/`
- tham khảo ý case cho các màn wave 2–7 chưa sinh lại

| File | Nội dung |
|---|---|
| `testcase_HKG_shared_20260828.xlsx` | 427 TC `HKG_SM_*` · `HKG_REG_*` (đã áp #1–#10 của `../IMPACT-iMeeting-20261006.md`) |
| `gen_testcase_HKG_smoke_shared.js` · `tc-data/` · `.draft_HKG_shared.json` | Script và dữ liệu sinh workbook trên |
| `blueprint_HKG_full_20260828.md` · `charters_HKG_full_20260828.md` · `JORDAN-REVIEW_HKG_shared_20260828.md` · `questions_HKG_full_20260828.md` | Tài liệu gen-testcase của bộ cũ |
| `RUN-STATUS_20260820.md` · `PHAN-CONG-2QA-20260828.md` · `CASE-LIST-proposed-share-role.md` · `INVENTORY-reuse-pass.md` | Trạng thái chạy, phân công, đề xuất của bộ cũ |
