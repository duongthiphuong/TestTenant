# Câu hỏi chưa ai chốt — Lumina

Chốt được rồi thì chuyển sang `../decisions.md` và **xoá khỏi đây** — không để một vấn đề nằm ở cả
hai chỗ (`K-03`).

---

### Q-LUM-11 · Ngưỡng CER / % ký tự đúng cho OCR
- **Điền vào:** `README.md` §Phạm vi test — dòng OCR, cột Trạng thái; và ngưỡng dùng để chấm PASS/FAIL trong báo cáo OCR
- **Phát sinh:** `ING-006` và toàn bộ nhóm chấm CER (IMG/TBL/PRT/BLR/HWR)
- **Vấn đề:** spec chưa chốt ngưỡng chấp nhận được. `README` bộ testdata có thang nội bộ
  (≤1% / ≤5% / ≤15%) nhưng đó là thang của **bộ sinh dữ liệu**, không phải SLA sản phẩm.
- **Ảnh hưởng:** ~25 file chấm CER. Hiện ghi CER/WER làm bằng chứng, **không** chấm PASS/FAIL
  (`K-01` — không tự chọn ngưỡng).
- **Cần ai trả lời:** PO / BA

### Q-LUM-12 · Phạm vi bóc tách biểu đồ
- **Điền vào:** `README.md` §Phạm vi test — thêm dòng "bóc tách biểu đồ" nếu nằm trong phạm vi
- **Phát sinh:** `ING-007` (đã lọc khỏi lượt OCR)
- **Vấn đề:** chỉ bóc caption, hay cả nội dung biểu đồ bằng Vision?
- **Ảnh hưởng:** 1 case
- **Cần ai trả lời:** Dev / PO

### Q-LUM-13 · 8 câu BỎ QUA có phải lỗi hệ thống không
- **Điền vào:** `not-a-bug.md` N-02 — chuyển thành mục lỗi trong `defects/BUG-LIST.md` nếu tái lập được
- **Phát sinh:** run `20260817-193139` — xem `../not-a-bug.md` N-02
- **Vấn đề:** quãng đứng tạm thời hay lỗi tái lập được?
- **Cần:** chạy lại đúng 8 câu đó, không cần hỏi ai — chỉ cần thời gian máy

---

### Q-LUM-14 · Danh sách vai trò và ma trận quyền
- **Điền vào:** `README.md` §2 — thay bảng "suy đoán" bằng bảng vai trò thật
- **Phát sinh:** `docs/danh-sach-chuc-nang.xlsx` chỉ nhắc *"phân quyền ai được xem và dùng chung"*,
  không liệt kê vai trò
- **Vấn đề:** hiện §2 của README là **suy đoán từ mô tả chức năng**, chưa xác minh. Không có ma trận
  quyền thì không viết được case phân quyền — đặc biệt case chéo: user A có xem được bộ dữ liệu của
  user B không, thành viên nhóm thấy gì.
- **Ảnh hưởng:** cả nhóm chức năng "Nhóm & chia sẻ" (chưa test), và mọi case negative về quyền
- **Cần ai trả lời:** PO / Dev

---

### Q-LUM-15 · Tài khoản test cho kiểm chia sẻ nhóm
- **Điền vào:** `README.md` §2 — dòng "Tài khoản test"
- **Phát sinh:** rà README theo mẫu chuẩn 2026-08-19
- **Vấn đề:** hiện chỉ có tài khoản admin và một user. Kiểm chia sẻ cần **tối thiểu 2 user khác chủ
  sở hữu**, và kiểm nhóm cần thêm 1 user nữa để có chủ nhóm + thành viên + người ngoài.
- **Ảnh hưởng:** toàn bộ case chia sẻ và nhóm — hiện `BLOCKED`
- **Cần ai trả lời:** Dev

---

### Q-LUM-16 · Tài liệu bóc tách LỖI thì thế nào?
- **Điền vào:** `README.md` §4.1 — thay khối `⚠` trong sơ đồ vòng đời tài liệu
- **Phát sinh:** sơ đồ trạng thái `Chờ xử lý → Đang xử lý → Sẵn sàng`; không tài liệu nào mô tả
  nhánh lỗi
- **Vấn đề:** file hỏng / định dạng lạ / quá lớn thì hiển thị trạng thái gì? Có nút xử lý lại không?
  Tài liệu lỗi có bị tính vào bộ dữ liệu khi trả lời không?
- **Ảnh hưởng:** cả nhóm case biên của upload — hiện chưa viết được vì không biết kỳ vọng
- **Cần ai trả lời:** Dev / PO

---

### Q-LUM-17 · Luồng nhóm — từ chối lời mời và xoá thành viên
- **Điền vào:** `README.md` §4.3 — thay khối `⚠` trong sơ đồ chia sẻ và nhóm
- **Phát sinh:** `docs/danh-sach-chuc-nang.xlsx` mục "Quản lý nhóm" chỉ ghi *"đồng ý hoặc từ chối
  lời mời"*, không nói tiếp
- **Vấn đề:** từ chối rồi mời lại được không? Xoá thành viên khỏi nhóm thì dữ liệu đã chia sẻ với họ
  còn truy cập được không? Rời nhóm tự nguyện có khác bị xoá không?
- **Ảnh hưởng:** nhóm chức năng "Nhóm & chia sẻ"
- **Cần ai trả lời:** PO

---

### Q-LUM-18 · Hai hệ có chứa dữ liệu thật không?
- **Điền vào:** `README.md` §6 — dòng "Có dữ liệu thật của người dùng"
- **Phát sinh:** rà README theo mẫu chuẩn 2026-08-19
- **Vấn đề:** chưa ai xác nhận `lumina.qctechnology.vn` và `ai.quanglam.gov.vn` có chứa tài liệu
  thật của khách hay không. Nếu **có** thì cấm lane `security`, cấm case tải nặng, và phải che dữ
  liệu cá nhân trước khi ghi ra đĩa (`D-04`).
- **Ảnh hưởng:** quyết định được phép chạy lane nào — hiện đang mặc định coi là an toàn, **rủi ro**
- **Cần ai trả lời:** PO / Dev
