# Sổ câu hỏi sớm — HKG (cập nhật 2026-09-17 sau seed-roles)

Nguồn: `pending/README.md` · `testcases/questions_HKG_full_20260828.md` · kết quả `results/seed-roles-pass3-*`.

### Q1 — Tài khoản còn thiếu (Q-HKG-01) — **giảm**
- Đã tự tạo + login OK: `nguoi_duyet_tl` (`QA_duyetTL`) · `nguoi_uy_quyen` (`QA_uyquyen`) — ghi `account.md` local
- Còn thiếu map **đúng** role nghiệp vụ (duyệt TL / ủy quyền / khách mời / quản trị phiên) — user mới mới tick «Thành viên»
- Ảnh hưởng: case cần đúng permission bit → vẫn có thể BLOCKED quyền, không còn BLOCKED «không có user»

### Q2 — «Chỉ định phát biểu» trên web (Q-HKG-16)
- Ảnh hưởng: ~1 case (`HKG_SM_75`)
- Cần ai: BA / Dev

### Q3 — `quan_ly` có quyền duyệt phiên đơn vị? (Q-HKG-17)
- Ảnh hưởng: `HKG_SM_67` · `HKG_SM_68`
- Ghi nhận: seed Công bố bằng `quan_ly` **đã được** trên lượt 2026-09-16/17

### Q4 — Ủy quyền menu global vs màn chờ (Q-HKG-19)
- Ảnh hưởng: `HKG_SM_59`…`61` vs `HKG_SM_42`
- Cần ai: BA

### Q5 — Deep link thông báo [Mời] (Q-HKG-20)
- Ảnh hưởng: `HKG_SM_72`
- Cần ai: Dev

### Q6 — Phạm vi i18n khi toggle English (Q-HKG-21)
- Ảnh hưởng: `HKG_SM_78`
- Cần ai: BA / PO

### Q7 — Ngưỡng / sơ đồ / mail blueprint full (Q-HKG-22…40)
- Ưu tiên wave 1: Q-HKG-26 · Q-HKG-28 · Q-HKG-22–25
- Cần ai: BA / Dev / PO

### Q8 — Link Figma thiếu trên xlsx (Q-HKG-10)
- Không chặn chạy

### Q9 — Thư viện dùng chung: root không cho upload
- Toast chọn thư mục khác — seed shared có thể blocked

### Q10 — Hết hạn tài liệu (mới 2026-09-17)
- Figma có badge Đã/Sắp/Chưa đến hạn; **modal Chia sẻ tài liệu không thấy field hết hạn**
- Case đề xuất: `testcases/CASE-LIST-proposed-share-role.md`
- Cần ai: BA chỉ màn/form đúng

### Q11 — Phân quyền DocumentLibrary (mới)
- Chỉ `admin` / `quan_ly` vào được; `chu_tri` · `thanh_vien` · `ho_tro` = AccessDenied
- Case share cho thanh_vien không verify trên DocLib của họ trừ khi cấp quyền
- Cần ai: BA xác nhận thiết kế

### Q12 — Picker «Chọn từ danh sách phiếu» trống (2026-09-17 → 2026-09-18)
- **Root cause:** `GET /odata/survey?$filter=(Status eq 'Draft' or Status eq 'Active') and IsUseable eq true` → **0 phiếu** toàn tenant
- Ba list hay bị nhầm:
  | List | URL / chỗ | Vào picker? |
  |---|---|---|
  | **Mẫu phiếu** | `/votings` | **Không** — chỉ dùng dropdown «Mẫu phiếu» khi Tạo phiếu mới |
  | **Phiếu của tôi / Quản lý phiếu** | `/my-surveys`, `/surveys` | Chỉ khi `IsUseable=true`. Phiếu đã gắn UBND → `false` → không vào |
  | **Picker trong phiên** | modal «Chọn từ danh sách phiếu» | Đúng filter `IsUseable eq true` ở trên |
- Kỳ vọng user (2026-09-18): đã có mẫu/list phiếu thì picker trong tạo phiên phải hiện → **đúng với Figma**, nhưng hiện 0 vì không có survey `IsUseable=true` (mẫu ≠ phiếu khả dụng)
- **Đề xuất:** Application Bug *hoặc* Requirement Unclear — cần BA chốt: phiếu nào được `IsUseable=true`? Mẫu có phải hiện ở picker không?
- **Chưa ghi BUG-LIST / ADO** — chờ QA xác nhận `H-02`
- Evidence: `results/seed-ballot-ui-*` · `results/_probe-usable-*` · `results/seed-ballot-link-*`

### Q14 — Form phiếu trong phiên: người trống / báo lỗi (2026-09-18)
- **QA làm rõ 2026-09-18:** người điều hành / tham gia đã chọn ở **phiên** chỉ đổ vào form phiếu khi bật **«Tự động đồng bộ từ phiên họp»**. Chưa bật → báo «không được bỏ trống» là đúng hành vi.
- Automation trước đó seed không bật sync (hoặc bật nhưng vẫn pick tay lệch bind) → không kết luận bug form từ lượt đó.
- **Không đề xuất bug** trừ khi bật sync rồi vẫn trống / vẫn lỗi.

### Q13 — «Tải file từ thư viện» mở ở root, trông như trống
- Modal mở `DocumentManagements/root` → chỉ thấy 2 folder. File seed nằm trong **Thư viện cá nhân → Tài liệu của tôi**
- Seed cũ từng upload nhầm folder cha → File upload canceled
- Đã sửa `seed-batch-data.js` bắt buộc dblclick «Tài liệu của tôi» (tree + lưới)

