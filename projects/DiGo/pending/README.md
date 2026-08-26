# Câu hỏi chưa ai chốt — DiGo («Thôn bản số»)

Chốt được rồi thì lấp `⚠` trong file đích ghi ở `Điền vào:`, chuyển sang `../decisions.md`, và
**xoá khỏi đây** — không để một vấn đề nằm ở cả hai chỗ (`K-03`).

Mã đánh số liên tục, **không dùng lại** kể cả khi câu cũ đã đóng.

**Đã đóng 2026-08-22:** Q-DIGO-01→D-09 · 03→D-03 · 06→D-06 · 07→D-07 · 08→D-08 · 09→D-10 ·
10→D-04 · 11→D-11 · 12→D-12 · 13→D-13 · upload/phiên/offline bổ sung → **D-14…D-18** (QA Phuong).

**Đang treo:** Q-DIGO-02 (server) · Q-DIGO-04 (account/phân quyền) · Q-DIGO-05 (MTTQ) ·
Q-DIGO-14 · Q-DIGO-15 · Q-DIGO-16 (whitelist upload) · Q-DIGO-17 (phiên 2 máy) ·
Q-DIGO-18 (ảnh chụp results/mobile chứa PII) ·
**offline/sync** → `offline-sync-chua-chot.md` (chờ confirm, tạm không dùng D-12 làm spec kỹ thuật).

---

## 🔴 NHÓM CHẶN

### Q-DIGO-02 · Bao giờ server / môi trường sẵn sàng chạy?
- **Điền vào:** `README.md` §6 — dòng `BASE_URL`
- **Cập nhật 2026-08-22 · QA:** **chưa** — không coi là sẵn sàng join chạy dù từng thấy HTTP 200.
- **Vấn đề:** bao giờ bật ổn định? URL `digital-gov.ddns.net` còn đúng không (ddns có thể đổi IP)?
- **Ảnh hưởng:** chặn chạy trên hệ; **không** chặn gen TC (`D-04` · `D-05` · `D-07`).
- **Cần ai trả lời:** Dev / DevOps

---

## 🟡 NHÓM KHÔNG CHẶN

### Q-DIGO-04 · Vai trò và phân quyền — chưa có bộ account theo nhóm
- **Điền vào:** `README.md` §2 — bảng vai trò, cột "Tài khoản test"
- **Cập nhật 2026-08-22 · QA:** chưa bổ sung account. Dev đang triển khai. Phase hiện tại = phân
  tích + gen dần TC (`D-05`) — **không chặn gen**.
- **Vẫn cần khi chạy:** mỗi nhóm người dùng / chức danh thôn một tài khoản; 2 chủ sở hữu cùng vai
  để kiểm chéo; `admin` thuộc nhóm nào.
- **Cần ai trả lời:** Dev / PO — trước hoặc ngay khi join ~24/8 (`D-07`)

---

### Q-DIGO-05 · DiGo có cùng nền tảng / cùng đơn vị triển khai với MTTQ không?
- **Điền vào:** `README.md` §6 — đoạn trùng hợp ddns / mật khẩu
- **Cập nhật 2026-08-22 · QA:** **có thể chung**, QA **không rõ** — giữ treo, **không mượn** case/selector MTTQ cho đến khi chốt.
- **Cần ai trả lời:** PO / Dev

---

### Q-DIGO-14 · Nhiều xã trên một hệ — cách ly dữ liệu kiểm thế nào?
- **Điền vào:** `README.md` §6 — dòng `Mô hình dữ liệu`
- **Phát sinh:** báo cáo §VII.1: mỗi xã một không gian dữ liệu riêng; lãnh đạo tỉnh giám sát đến thôn
- **Vấn đề:** xã A thấy dữ liệu xã B không? Cần ≥2 tài khoản 2 xã để kiểm.
- **Cần ai trả lời:** Dev / PO

---

### Q-DIGO-15 · Chi tiết còn thiếu trong 5 luồng nghiệp vụ
- **Điền vào:** `README.md` §4.1 và §4.3 — các dòng ⚠ dưới sơ đồ
- **Phát sinh:** luồng có bước nhưng thiếu nhánh rẽ / tên trạng thái UI
- **Vấn đề:** từ chối/thu hồi nhiệm vụ · cộng dồn khi trả sửa · danh mục vụ việc · ngưỡng nghiêm trọng…
- **Ảnh hưởng:** không đoán (`K-01`). Gen case mức luồng + chỗ hở; khi có UI thì lấp expected.
- **Cần ai trả lời:** BA / khi demo ~25–26/8 (`D-07`)

---

### Q-DIGO-16 · Whitelist đuôi file upload App — danh sách đầy đủ?
- **Điền vào:** `decisions.md` D-14 — bổ sung danh sách đuôi cho phép
- **Phát sinh:** QA chốt chặn sai định dạng + >15MB (`D-14`); W1_61 cần biết đuôi nào **được** để đối chiếu
- **Cần ai trả lời:** Dev / BA

---

### Q-DIGO-17 · Đăng nhập cùng account trên 2 thiết bị — hành vi máy cũ mong muốn?
- **Điền vào:** `decisions.md` D-17 — bổ sung chính sách (đăng xuất máy cũ / song song / cảnh báo)
- **Phát sinh:** W1_64 — hiện chỉ ghi quan sát
- **Cần ai trả lời:** PO / Dev bảo mật

---

### Q-DIGO-18 · Ảnh chụp trong `results/mobile/` có thể chứa dữ liệu dân cư — xử lý thế nào?
- **Điền vào:** `mobile-automation/README.md` §7.3 (đổi ⚠ thành kết luận) + `decisions.md` D-19
- **Phát sinh:** kho **có** commit `results/` (không gitignore ảnh). Bằng chứng E-03 của mobile-automation
  là ảnh chụp màn hình app **đang đăng nhập** — hiện màn "Sổ địa bàn" còn trống nên chưa lộ gì, nhưng
  chạy case UC-04 / sổ tay địa bàn trên dữ liệu thật thì ảnh sẽ chứa dữ liệu dân cư (chạm `D-04`, và
  Nghị định 13/2023/NĐ-CP nêu ở `run-tc/references/schemas.md`).
- **Ba lựa chọn đã liệt kê trong README, chưa chọn:** (a) gitignore `results/mobile/evidence/*.png` ·
  (b) che vùng nhạy cảm trước khi ghi đĩa (cần thêm bước xử lý ảnh vào `evidence.js`) · (c) chỉ giữ
  XML bỏ ảnh (yếu bằng chứng E-03 hơn — ảnh chứng minh "nhìn thấy", XML chứng minh "phần tử tồn tại",
  mất ảnh là mất một nửa).
- **Ảnh hưởng:** không chặn smoke (màn hiện tại trống dữ liệu); **chặn** batch nghiệp vụ đầu tiên chạy
  trên hệ có dữ liệu thật — phải chốt trước, không chạy rồi tính sau.
- **Cần ai trả lời:** QA (chọn phương án) — có thể tự chốt không cần PO/Dev, đây là quyết định vận
  hành nội bộ của kho, không phải nghiệp vụ sản phẩm.
