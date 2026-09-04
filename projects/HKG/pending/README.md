# Câu hỏi chưa ai chốt — HKG (Họp không giấy)

Chốt được rồi thì lấp `⚠` trong file đích ghi ở `Điền vào:`, chuyển sang `../decisions.md`, và
**xoá khỏi đây** — không để một vấn đề nằm ở cả hai chỗ (`K-03`).

Mã đánh số liên tục, **không dùng lại** kể cả khi câu cũ đã đóng.

**Đã đóng 2026-08-21:** Q-HKG-02→D-17 · 03→D-08 · 04→D-09 · 05→D-10 · 06→D-11 · 07→`ado-sprints.yml` eCabinet ·
08→D-15 · 11→D-12 · 12→D-13 · 14→D-14 · 15→D-16 (Q-HKG-09→D-05 · 13→D-07 trước đó).

---

### Q-HKG-01 · Tài khoản test cho 10 vai trò
- **Điền vào:** `README.md` §2 bảng vai trò, cột "Tài khoản test"; và §6 dòng "Tài khoản"
- **Phát sinh:** `Thao tác cho từng thành phần tham gia.xlsx` liệt kê 10 vai trò, chưa có tài khoản nào
- **Vấn đề:** cần tối thiểu 10 tài khoản, mỗi vai trò một cái. Riêng case ủy quyền và case xem
  tài liệu chéo cần **ít nhất 2 tài khoản khác chủ sở hữu trong cùng một đơn vị**, và **2 đơn vị
  khác nhau** để kiểm ủy quyền cấp đơn vị.
- **Ảnh hưởng:** **chặn toàn bộ** — không có tài khoản thì không case nào chạy được
- **Cập nhật 2026-08-20:** bộ smoke đã gen + sửa Jordan (45 TC, sau gộp vào
  `testcases/testcase_HKG_shared_20260828.xlsx`); **chưa chạy** — xem `testcases/RUN-STATUS_20260820.md`.
  Thiếu account → không có Passed hợp lệ (`E-03`).
- **Cập nhật 2026-08-21 · QA (Phuong):** chưa có account. QA sẽ **tự tạo** file `account.md` (gitignore)
  để agent đọc sau — không chờ Dev/PO cấp trong lượt này. Vẫn **treo** đến khi file có thật.
- **Cập nhật 2026-08-26 · QA (Phuong):** đã có `account.md` + alias `admin_A` (admin hệ thống) +
  BASE_URL `https://hopkhonggiay.ddns.net/`. **Vẫn treo** phần còn lại: bộ 10 vai trò phiên họp.
- **Cập nhật 2026-08-27 · QA (Phuong):** đã bổ sung `chu_tri` · `ho_tro` · `thu_ky` · `thanh_vien` ·
  `quan_ly` vào `account.md` và README §2. Fixture phiên `QA_Qc` (Công bố) đã gán thành phần.
  **Chặn quyền `/scheduler` (2026-08-27):** đã **hết AccessDenied** sau khi QA cấp quyền — recheck
  2026-09-03 (`results/recheck-roles-2026-09-03T05-09-56/`). Case trong phiên chuyển sang chặn
  **SM_08 FAIL** (Bắt đầu phiên thất bại — L-02 / ADO #7982), không còn BLOCKED vì permission.
  **Vẫn treo** phần còn lại: quản trị cuộc họp · duyệt/chuẩn bị tài liệu · khách mời · người được ủy quyền.
- **Cập nhật 2026-08-28:** bổ sung **47 TC** (`HKG_SM_59`…`105`) — gap · shell · Missing Jordan · admin smoke. Tổng **105 TC**. Xem `blueprint_HKG_full_20260828.md` Phụ lục B.
- **Cần ai trả lời:** QA (bổ sung phần còn thiếu rồi đóng Q-HKG-01)
- **Gửi kèm khi hỏi:** danh sách 10 vai trò ở `README.md` §2, và ghi rõ cần cả tài khoản có
  **quyền quản lý lịch đơn vị** (người duyệt phiên họp) — quyền này ở cấp hệ thống, không phải vai
  trò trong phiên họp, rất dễ bị bỏ sót khi cấp tài khoản.

---

### Q-HKG-16 · UI «Chỉ định phát biểu» trên build web
- **Điền vào:** `testcases/tc-data/bo-sung-ui-gap.js` · `HKG_SM_75`
- **Phát sinh:** quét UI 2026-08-28 — README mô tả chủ trì chỉ định phát biểu, smoke gốc chỉ có đăng ký/duyệt
- **Ảnh hưởng:** 1 TC (SM_75) — không thấy control → Blocked
- **Cần ai:** BA / Dev

### Q-HKG-17 · `quan_ly` có quyền duyệt phiên đơn vị không
- **Điền vào:** README §2 · `HKG_SM_67` · `HKG_SM_68`
- **Phát sinh:** bổ sung UC-18 vòng đời phiên
- **Ảnh hưởng:** 2 TC duyệt/từ chối
- **Cần ai:** QA / Admin hệ

### Q-HKG-18 · Lối vào phiên khi `/scheduler` AccessDenied
- **Điền vào:** `pending/` (đã ghi 2026-08-27) · mở rộng cho bộ bổ sung
- **Ảnh hưởng:** SM_59…75 + toàn bộ case trong phiên smoke gốc
- **Cập nhật 2026-09-03:** `chu_tri` / `thu_ky` / `ho_tro` / `thanh_vien` vào được `/scheduler` +
  `/meetings` (hết AccessDenied). Có thể **đóng nhánh permission** sau khi ghi `decisions.md`;
  chặn hiện tại là L-02 (Bắt đầu phiên thất bại), không phải Q-HKG-18.
- **Cần ai:** QA chốt đóng (permission) · Dev (L-02)

### Q-HKG-19 · Ủy quyền — menu global vs màn chờ phiên
- **Điền vào:** `HKG_SM_59`…`61` vs `HKG_SM_42`
- **Cần ai:** BA

### Q-HKG-20 · Deep link thông báo [Mời]
- **Điền vào:** `HKG_SM_72`
- **Cần ai:** Dev

### Q-HKG-21 · Phạm vi i18n khi toggle English
- **Điền vào:** `HKG_SM_78` · `decisions.md` nếu chốt
- **Phát sinh:** re-check UI probe 2026-08-28 — toggle EN có trên header; chưa rõ toàn trang hay chỉ nav
- **Ảnh hưởng:** SM_78 — không Fail oan nếu nội dung trang vẫn VI (tham chiếu DiGo W1_59)
- **Cần ai:** BA / PO

---

### Q-HKG-22 … Q-HKG-40 · Blueprint Full (`HKG_REG`) — 2026-08-28
- **Điền vào:** `testcases/blueprint_HKG_full_20260828.md` · `testcases/questions_HKG_full_20260828.md`
- **Phát sinh:** QA chọn lập blueprint full (không chỉ smoke)
- **Ảnh hưởng:** ~286 TC mới `HKG_REG_001`…`286` — chi tiết từng mã trong file questions
- **Ưu tiên chặn wave 1:** Q-HKG-26 (ngưỡng upload) · Q-HKG-28 (sơ đồ) · Q-HKG-22–25 (thông báo/mail)
- **Cần ai:** BA / Dev / PO tùy mã — xem bảng trong `questions_HKG_full_20260828.md`

---

### Q-HKG-10 · Link Figma trên xlsx
- **Điền vào:** `README.md` §8 bảng Figma — điền link cho các dòng đang thiếu link trong xlsx
- **Tiến triển:** đã có snapshot B/C + mobile (`D-05` · `D-16`). QA 2026-08-21: **để khi có UI lên sẽ xem** — giữ treo, không chặn chạy smoke/checklist.
- **Ảnh hưởng:** nguồn «đã duyệt» chính thức trên xlsx vẫn thiếu link; assert bám snapshot + `decisions.md`
- **Cần ai:** QA khi UI sẵn · BA/designer nếu cần bổ sung xlsx
