# Câu hỏi chưa ai chốt — SmartAttend

Chốt được rồi thì chuyển sang `../decisions.md` (hoặc lấp `⚠` trong README) và **xoá khỏi đây** (`K-03`).

Mã `Q-SA-<nn>` đánh số liên tục, **không dùng lại**.

---

### Q-SA-01 · Đợt test này gồm cả QC eAuth hay chỉ SmartAttend?
- **Phát sinh:** `docs/Danh_sach_chuc_nang_QC_eAuth_QC_SmartAttend.xlsx` liệt kê hai phần mềm; folder/URL là attendance
- **Điền vào:** `README.md` §1 (ghi chú phạm vi) · §3 bảng eAuth · §11
- **Ảnh hưởng:** phạm vi blueprint / gen TC; nhầm phạm vi → thiếu hoặc thừa case
- **Cần ai trả lời:** PO / QA lead

---

### Q-SA-02 · BASE_URL đang chạy thành phần (a) Giám sát thiết bị, (b) Nhận diện tích hợp trường, hay cả hai?
- **Phát sinh:** Excel tách hai thành phần SmartAttend; URL một site `/sgddtlangson`
- **Điền vào:** `README.md` §3 — cột «Trong phạm vi» các bảng (a)/(b)
- **Ảnh hưởng:** ưu tiên module; case thiết bị vs khai báo trường/lớp/HS
- **Cần ai trả lời:** Dev / PO

---

### Q-SA-03 · Có mấy hệ / tenant đang chạy cùng lúc trên host `i-attendance.ddns.net`?
- **Phát sinh:** path `/sgddtlangson` gợi ý nhiều tenant; cần danh sách để tránh chạy nhầm (`E-02`)
- **Điền vào:** `README.md` §6 — «Hệ khác cùng tồn tại»
- **Ảnh hưởng:** dấu vân tay môi trường; smoke nhầm tenant → báo cáo sạch nhưng sai
- **Cần ai trả lời:** Dev / PO

---

### Q-SA-04 · Ma trận vai trò–quyền và tài khoản test còn thiếu (ngoài admin)?
- **Phát sinh:** tài liệu không liệt kê vai trò; mới có `admin_A`
- **Điền vào:** `README.md` §2 · `account.md` (gitignore)
- **Ảnh hưởng:** case phân quyền → BLOCKED nếu thiếu role
- **Cần ai trả lời:** PO / Dev

---

### Q-SA-05 · ADO project / team để log bug SmartAttend?
- **Phát sinh:** init — `bug-routing.yml` đang `FILL_ME`
- **Điền vào:** `README.md` §9 · `cau-hinh-ado/bug-routing.yml` · (khi có) `ado-sprints.yml`
- **Ảnh hưởng:** `log-bug` dừng hỏi thay vì đoán nhầm board
- **Cần ai trả lời:** QA lead / PO

---

### Q-SA-06 · Vòng đời bản ghi điểm danh / định danh: trạng thái, sửa-xoá, điều kiện «bất thường», điểm không quay lui?
- **Phát sinh:** Excel chỉ liệt kê chức năng; README §4.1 không có expected chuyển trạng thái tin được
- **Điền vào:** `README.md` §4.1 — bảng trạng thái, nhánh rẽ, điểm không quay lui
- **Ảnh hưởng:** mọi case nghiệp vụ điểm danh / backup khuôn mặt / cảnh báo
- **Cần ai trả lời:** BA / PO / Dev

---

### Q-SA-07 · Ngưỡng min/max độ dài mã HS, tên (ngoài buổi ca), username, mật khẩu
- **Phát sinh:** Blueprint SAT Q1 · BVA UC-02/03 = ⚠0
- **Đã chốt một phần:** Tên buổi form ca = max **128** → `decisions.md` **D-06** (2026-12-17)
- **Còn thiếu:** mã HS · tên (màn khác) · username · mật khẩu
- **Điền vào:** bộ TC `SAT_*` nhánh BVA · `decisions.md`
- **Ảnh hưởng:** chưa sinh/chấm BVA các trường còn lại
- **Cần ai trả lời:** BA / Dev

---

### Q-SA-08 · Timeout mất kết nối TB · giới hạn số thiết bị / trường
- **Phát sinh:** Blueprint SAT Q2 · BVA UC-04
- **Điền vào:** `SAT_28` expected ngưỡng · decisions
- **Ảnh hưởng:** không chấm Pass/Fail theo giây tự đặt
- **Cần ai trả lời:** Dev / BA

---

### Q-SA-09 · Số mẫu / độ phân giải / định dạng ảnh khuôn mặt khi enroll
- **Phát sinh:** Blueprint SAT Q3 · BVA UC-05
- **Điền vào:** case enroll face
- **Ảnh hưởng:** BVA chất lượng ảnh
- **Cần ai trả lời:** Dev / BA

---

### Q-SA-10 · [MAX_SIZE] và whitelist đuôi file backup khuôn mặt
- **Phát sinh:** Blueprint SAT Q4 · BVA UC-07
- **Điền vào:** `SAT_47`–`SAT_50`
- **Ảnh hưởng:** case dung lượng / đuôi file
- **Cần ai trả lời:** Dev / BA

---

### Q-SA-11 · Rule «đi muộn / về sớm» (phút) và điểm danh ngoài khung giờ
- **Phát sinh:** Blueprint SAT Q5 · DT UC-08
- **Đã chốt một phần (form ca):** D-05 — sai thứ tự giờ = chặn; noLate = ẩn ô muộn; bỏ tick = muộn bắt buộc lại (`SATCA_32/40/41`)
- **Đã chốt một phần (E2E chấm công):** D-08 — nhãn đúng giờ/muộn/ngoài ca/về sớm · seed 08:00/08:15/10:30/11:00 · nhiều lần chấm · ca chồng · giả lập Terminals (`SATCK_*`)
- **Còn thiếu:** số phút nghiệp vụ formal ngoài seed E2E (nếu BA có bảng phút khác)
- **Điền vào:** `SAT_55`–`SAT_57` · README §4.1 · `SATD_120`/`SATD_123`
- **Ảnh hưởng:** nhánh DT điểm danh ngoài bộ SATCK có thể vẫn Observation
- **Cần ai trả lời:** BA / PO / Dev

---

### Q-SA-12 · Phân trang báo cáo · khoảng ngày mặc định
- **Phát sinh:** Blueprint SAT Q6 · BVA UC-10
- **Điền vào:** case báo cáo
- **Ảnh hưởng:** BVA phân trang / khoảng ngày
- **Cần ai trả lời:** BA / Dev

---

### Q-SA-13 · Bật chấm công nhân viên trên đơn vị chủ quản để chạy S05?
- **Phát sinh:** S05 ma trận buổi sáng 2026-12-21 — tạo hồ sơ NV bị 403 `Attendance:PersonnelNotEnabled`
- **Điền vào:** điều kiện tiên quyết S05 · README phạm vi GV/NV
- **Ảnh hưởng:** S05 BLOCKED trên cả 6 trường tenant `sgddtlangson` cho đến khi đơn vị chủ quản bật cờ hoặc QA chỉ định môi trường đã bật
- **Cần ai trả lời:** Dev / PO / QA

---

### Q-probe-02 · QUẢN TRỊ — admin_A không thấy leaf path: thiếu quyền hay chưa có màn?
- **Phát sinh:** Probe M21 2026-12-15 (sau khi đóng Q-probe-01 → D-04)
- **Điền vào:** `blueprint_SAT-UI_20261215.md` dòng QUẢN TRỊ · README phạm vi quyền
- **Ảnh hưởng:** không gen TC quản trị hệ thống; có thể BLOCKED phân quyền
- **Cần ai trả lời:** Dev / PO

---

### Q-SA-14 · Ẩn cột qua nút «Cột» rồi Xuất Excel: file theo cột đang hiển thị hay luôn đủ cột?
- **Phát sinh:** Blueprint SATEXP 2026-12-22 · W5
- **Điền vào:** `blueprint_SATEXP_20261222.md` W5 · expected `SATEXP` nhóm W5
- **Ảnh hưởng:** case W5 chỉ ghi nhận, không chấm Failed
- **Cần ai trả lời:** PO / BA

---

### Q-UI-01 · Copy thông báo lỗi validation / Quên MK / format URL webhook / khoảng ngày báo cáo
- **Phát sinh:** Jordan SATUI · expected PENDING trên nhiều màn
- **Điền vào:** expected các case SATUI validation
- **Ảnh hưởng:** không chấm Pass theo đúng câu thông báo
- **Cần ai trả lời:** quan sát UI lúc chạy + BA nếu cần chốt

---

### Q-UI-02 · File mẫu Nhập Excel + whitelist đuôi (Trường / Học sinh / Khu vực…)
- **Phát sinh:** Jordan #6 SATUI · nút Nhập Excel trên nhiều màn
- **Đã chốt một phần:** màn ca `/thiet-lap/ca` → tự tải bằng **Xuất Excel** (`D-07`, `SATCA_62`)
- **Còn thiếu:** mẫu + whitelist đuôi các màn Trường / Học sinh / Khu vực…
- **Điền vào:** case Nhập Excel SATUI-M03/M05/M07
- **Ảnh hưởng:** thiếu mẫu → Blocked hàng loạt ngoài màn ca
- **Cần ai trả lời:** Dev / PO
