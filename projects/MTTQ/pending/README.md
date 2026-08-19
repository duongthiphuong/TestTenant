# Câu hỏi chưa ai chốt — MTTQ Cao Bằng

Chốt được rồi thì chuyển sang `../decisions.md` và **xoá khỏi đây** (`K-03`).

---

### Q-MTTQ-55…58 · Bốn câu hỏi màn Tổng quan
- **Điền vào:** `README.md` — phần mô tả màn Tổng quan; và `testcases/tongquan/` cho các case đang BLOCKED
- **Phát sinh:** nhóm `TQ` — chi tiết ở `tongquan/tai-lieu/man-hinh-tong-quan.md` §5
- **Cần ai trả lời:** khách hàng
- **Ảnh hưởng:** các case nhóm TQ đang `BLOCKED` chờ trả lời

---

### Q-MTTQ-60 · Danh sách 13 vai trò thật trên `/admin/Identity/Roles`
- **Điền vào:** `README.md` §2 — thay khối `⚠` bằng bảng 13 vai trò thật
- **Phát sinh:** `docs/chung/luong-nghiep-vu.md` §0.4 ghi hệ thống dùng **63 quyền CitizenVoice gán
  cho 13 vai trò**, nhưng chưa tài liệu nào chép danh sách 13 vai trò đó ra
- **Vấn đề:** `ROLE_PERMISSION_MATRIX_V4.md` liệt kê 10 role code — **đã lỗi thời**. Không có danh
  sách vai trò thật thì không viết được case phân quyền đúng, và không biết 19 tài khoản `QA-AT-*`
  đang phủ mấy trong 13 vai trò.
- **Ảnh hưởng:** toàn bộ phân hệ `PQ` (30 case)
- **Cần ai trả lời:** không cần ai — chỉ cần dò lại `/admin/Identity/Roles` bằng tài khoản `admin`

---

### Q-MTTQ-61 · Có hệ dev/staging riêng ngoài UAT không?
- **Điền vào:** `README.md` §6 — dòng "Hệ khác cùng tồn tại"
- **Phát sinh:** rà README theo mẫu chuẩn 2026-08-19
- **Vấn đề:** chỉ biết một URL là UAT `ubmattran-caobang.ddns.net`. Nếu có hệ thứ hai (dev/staging)
  thì phải ghi cả danh sách kèm cảnh báo `E-02` — chạy nhầm hệ **không** làm script chết, nó cho ra
  báo cáo hợp lý và sai.
- **Ảnh hưởng:** không chặn gì hiện tại, nhưng là rủi ro âm thầm nếu về sau có người chạy nhầm
- **Cần ai trả lời:** Dev / QA
