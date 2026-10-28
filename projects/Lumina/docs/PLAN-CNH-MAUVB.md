# Plan QA — Cá nhân hóa + Mẫu văn bản (gộp)

> **Trạng thái:** Phase 2 đã gen TC (2026-10-27). Blueprint coi như duyệt In-scope + Đề xuất=Not test; Q-LUM-22…30 trả lời sau.
> **YC gốc:** `yeu-cau-bo-sung-mau-vb-va-ca-nhan-hoa.md`
> **Blueprint:** `BLUEPRINT-CNH-MAUVB.md` · **Dữ liệu:** `DATA-INVENTORY-CNH-MAUVB.md`

Ghép điểm mạnh: khung quy trình kho Lumina (pending · cổng blueprint · E-02/E-03 · cleanup) + xương sống case dày (A/B hồ sơ, placeholder Word, giữ format, cách ly, NFR đề xuất).

---

## Nguyên tắc

| # | Luật | Áp dụng |
|---|---|---|
| 1 | Hai lớp phạm vi | **In-scope** = đúng YC gốc + quan sát được trên hệ. **Đề xuất** = mở rộng checklist (custom instructions, NFR…) → `pending/`, không chấm PASS/FAIL cho đến khi PO chốt |
| 2 | Không tự chọn ngưỡng | “Giọng chuyên ngành”, “giống mẫu” → quan sát + artifact; thiếu tiêu chí → `BLOCKED` / báo cáo đo, không bịa (`K-01`) |
| 3 | Khác chức năng cũ | #13 Xuất báo cáo ≠ thư viện mẫu. #21 Thông tin cá nhân chỉ tên/ảnh/múi giờ/MK → YC-2 **mở rộng** |
| 4 | Bằng chứng | PASS cần DOM/ảnh/file xuất. Word: mở ≥2 phần mềm + so mắt với mẫu chuẩn (`E-03`) |
| 5 | Cleanup | Mọi mẫu/hồ sơ test mang `QA-AUTOTEST` phải dọn sau case (`D-01`/`D-02`), trừ fixture đã đăng ký |
| 6 | Auto-seed | **Khi run nếu chưa có data thì tự seed** (local TPL/DOC + dataset/chat seed trên hệ), rồi cleanup |

---

## Phase 0 — Chốt tri thức mỏng (làm ngay)

- [x] Lưu YC vào `docs/`
- [x] Ghi plan này
- [x] `pending/` Q-LUM-22… (xem file pending)
- [x] Cập nhật README §3 hai nhóm mới
- [x] Inventory dữ liệu test

## Phase 1 — Blueprint 🚪 cổng QA

- [x] QA: làm tiếp, câu confirm trả lời sau → duyệt In-scope; Đề xuất giữ Not test
- [ ] Chốt Q-LUM-22…30 khi PO trả lời

## Phase 2 — Gen TC (sau duyệt)

- [x] Workbook `testcases/testcase_Lumina.xlsx` — sheet Cá nhân hóa hồ sơ / Mẫu văn bản / Kết hợp CNH-MAUVB
- [x] Phạm vi trong Ref + Coverage; Đề xuất prefill Not test
- [x] Jordan review → QA `tất cả` #1–#7 đã áp dụng (`REVIEW-CNH-MAUVB.md`, charter `CHARTER-CNH-MAUVB.md`)

## Phase 3 — Chuẩn bị dữ liệu + chạy smoke

- [ ] 2–3 tài khoản alias (kế toán / pháp chế / quản lý) — **không commit credential** (Q-LUM-29); user_A trong account.md **sai MK** (smoke 2026-10-27)
- [x] Mẫu `.docx` + negative + yêu cầu dài — `testdata/mau-vb/` (2026-10-27)
- [x] Fixture DOC-CNH-01/02 + CAU-HOI — `testdata/cnh-fixture/`
- [x] Self-test E-01 29/29 → E-02 OK `lumina.qctechnology.vn`
- [x] Smoke discover 2026-10-27 → **BLOCKED** YC chưa trên build; báo cáo `results/cnh-mauvb-smoke-2026-10-27T08-31-09/` · cleanup N/A

## Phase 4 — Mở rộng / NFR (sau PO)

- [ ] Chạy nhóm Đề xuất đã được chốt
- [ ] Lane security/perf chỉ khi được đồng ý rõ trên môi trường đích

## Phase 5 — Chốt chu kỳ

- [ ] `decisions.md` / learnings / README trạng thái test / BUG-LIST nếu QA xác nhận

---

## Ưu tiên chạy (sau khi có UI)

| P | Việc |
|---|---|
| P0 | CRUD mẫu + sinh + tải file; nhập/sửa 3 trường hồ sơ |
| P0 | A/B hai hồ sơ cùng câu hỏi (artifact text, không ngưỡng “đủ chuyên”) |
| P0 | Regression: trích dẫn / không bịa khi hỏi theo tài liệu |
| P1 | Placeholder, giữ header/footer/font, biên độ dài, mẫu hỏng |
| P1 | Cách ly dữ liệu A≠B |
| P2 | Nhóm Đề xuất đã chốt + NFR |
