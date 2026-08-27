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
- **Cập nhật 2026-08-20:** bộ smoke `testcases/testcase_HKG_smoke_shared_20260820.xlsx` (45 TC)
  đã gen + sửa Jordan; **chưa chạy** — xem `testcases/RUN-STATUS_20260820.md`. Thiếu account → không có
  Passed hợp lệ (`E-03`).
- **Cập nhật 2026-08-21 · QA (Phuong):** chưa có account. QA sẽ **tự tạo** file `account.md` (gitignore)
  để agent đọc sau — không chờ Dev/PO cấp trong lượt này. Vẫn **treo** đến khi file có thật.
- **Cập nhật 2026-08-26 · QA (Phuong):** đã có `account.md` + alias `admin_A` (admin hệ thống) +
  BASE_URL `https://hopkhonggiay.ddns.net/`. **Vẫn treo** phần còn lại: bộ 10 vai trò phiên họp.
- **Cập nhật 2026-08-27 · QA (Phuong):** đã bổ sung `chu_tri` · `ho_tro` · `thu_ky` · `thanh_vien` ·
  `quan_ly` vào `account.md` và README §2. Fixture phiên `QA_Qc` (Công bố) đã gán thành phần.
  **Chặn mới:** user QA **AccessDenied** trên `/scheduler` — thiếu quyền lịch cá nhân
  (`MeetingManage.MANAGER_PERSONAL_SCHEDULE`). Case trong phiên vẫn BLOCKED đến khi Dev/Admin cấp quyền.
  **Vẫn treo** phần còn lại: quản trị cuộc họp · duyệt/chuẩn bị tài liệu · khách mời · người được ủy quyền.
- **Cần ai trả lời:** QA (bổ sung phần còn thiếu rồi đóng Q-HKG-01)
- **Gửi kèm khi hỏi:** danh sách 10 vai trò ở `README.md` §2, và ghi rõ cần cả tài khoản có
  **quyền quản lý lịch đơn vị** (người duyệt phiên họp) — quyền này ở cấp hệ thống, không phải vai
  trò trong phiên họp, rất dễ bị bỏ sót khi cấp tài khoản.

---

### Q-HKG-10 · 8 tính năng «Đã Duyệt» nhưng không có link thiết kế
- **Điền vào:** `README.md` §8 bảng Figma — điền link cho các dòng đang thiếu link trong xlsx
- **Phát sinh:** `Danh sách liên kết thiết kế.xlsx` §Meeting
- **Tiến triển:** đã có snapshot B/C + mobile (`D-05` · `D-16`). QA 2026-08-21: **để khi có UI lên sẽ xem** — giữ treo, không chặn chạy smoke/checklist.
- **Ảnh hưởng:** nguồn «đã duyệt» chính thức trên xlsx vẫn thiếu link; assert bám snapshot + `decisions.md`
- **Cần ai:** QA khi UI sẵn · BA/designer nếu cần bổ sung xlsx
