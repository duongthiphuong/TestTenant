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

### Q-SA-15 · «Xóa» ở tab Vai trò và phạm vi trường có phải xóa cả tài khoản đăng nhập không?
- **Phát sinh:** Check lại W1 23/12/2026 — hộp xác nhận ghi «Xóa tài khoản?» nhưng tài khoản đăng nhập vẫn còn; đăng nhập gặp «Không tải được phiên làm việc»
- **Điền vào:** `results/checklai-20261223/W1-quan-ly-nguoi-dung.md` bước 12
- **Ảnh hưởng:** chấm đạt / lỗi chức năng Quản lý người dùng
- **Cần ai trả lời:** PO / Dev

---

### Q-SA-16 · Lưu mặt học sinh thì bao giờ học sinh đó được đẩy xuống máy, và xuống những máy nào?
- **Phát sinh:** Check lại W2 23/12/2026 — đo lại lúc 15:21 thì máy cổng Bắc nhận sau khoảng 30 giây; máy `123` và cổng Tây chưa lần nào nhận
- **Điền vào:** `results/checklai-20261223/W2-ma-hs-the-khuon-mat-van-tay.md` mục 3, 5, 7
- **Ảnh hưởng:** chấm đạt / lỗi a.8; ảnh hưởng W3, W4
- **Cần ai trả lời:** Dev

---

### Q-SA-17 · Trạng thái vân tay «Chưa rõ» chuyển sang «Đã có» khi nào?
- **Phát sinh:** Check lại W2 — máy đã có vân tay, đã ánh xạ, đã «Đọc vân tay», web vẫn «Chưa rõ»
- **Điền vào:** cùng file W2, mục 6
- **Ảnh hưởng:** chấm đạt / lỗi trạng thái vân tay
- **Cần ai trả lời:** Dev / BA

---

### Q-SA-18 · Xóa học sinh trên web có phải xóa luôn PIN và vân tay trên máy không?
- **Phát sinh:** Check lại W2 — hộp xác nhận chỉ nói «Ảnh trên thiết bị cũng được yêu cầu xóa»
- **Điền vào:** cùng file W2, mục 8
- **Ảnh hưởng:** chấm xóa học sinh
- **Cần ai trả lời:** PO / Dev

---

### Q-SA-19 · Học sinh chấm ở máy ngoài «Khu vực được điểm danh» thì phải chặn, gắn nhãn hay ghi nhận bình thường? Có đẩy học sinh xuống máy ngoài khu vực không?
- **Phát sinh:** Check lại W3 23/12/2026 — lượt ngoài khu vực được ghi nhận như thường; máy ngoài khu vực vẫn nhận tên và mặt
- **Điền vào:** `results/checklai-20261223/W3-phan-quyen-khu-vuc.md`
- **Ảnh hưởng:** chấm đạt / lỗi a.10
- **Cần ai trả lời:** PO / BA

---

### Q-SA-20 · Vì sao lệnh ghi học sinh xuống máy cổng Đông / Tây nằm mãi ở «Đang chờ»? Bao lâu thì được coi là lỗi?
- **Phát sinh:** Check lại W4 23/12/2026 — chuyển Bắc → Đông, Bắc → Tây: thành công 0, đang chờ 4; máy chỉ nhận vân tay
- **Điền vào:** `results/checklai-20261223/W4-dong-bo-giua-thiet-bi.md` mục 3–5
- **Ảnh hưởng:** chấm đạt / lỗi b.5, a.8
- **Cần ai trả lời:** Dev

---

### Q-SA-21 · Báo cáo lịch sử đồng bộ điểm danh có phải cho chọn khoảng ngày không?
- **Phát sinh:** Check lại W5 23/12/2026 — dòng trống ghi «trong khoảng đã chọn», màn hình không có ô chọn ngày
- **Điền vào:** `results/checklai-20261223/W5-lich-su-dong-bo-diem-danh.md`
- **Ảnh hưởng:** chấm đạt / lỗi b.19
- **Cần ai trả lời:** BA / Dev

---

### Q-SA-22 · Xóa học sinh thì lượt chấm chưa đồng bộ của em đó có còn phải gửi sang phần mềm trường không?
- **Phát sinh:** Check lại W5 — sau khi xóa học sinh, `GET attendance` không trả lượt của em đó
- **Điền vào:** cùng file W5
- **Ảnh hưởng:** mất dữ liệu điểm danh phía phần mềm trường
- **Cần ai trả lời:** PO / Dev

---

### Q-SA-23 · Mất kết nối máy có phải báo trên chuông thông báo của web không, hay chỉ gửi qua địa chỉ nhận cảnh báo? Xin một địa chỉ nhận cảnh báo nội bộ để đo.
- **Phát sinh:** Check lại W6 23/12/2026 — máy «Ngoại tuyến» hơn 30 phút, chuông không có thông báo; chưa có nơi nhận để đo phần gửi
- **Điền vào:** `results/checklai-20261223/W6-canh-bao-mat-ket-noi.md` mục 5, 6
- **Ảnh hưởng:** chấm đạt / lỗi a.12
- **Cần ai trả lời:** Dev / PO

---

### Q-SA-24 · PIN 1001 trên máy trường hthvietteltest gắn hồ sơ học sinh nào?
- **Phát sinh:** Lượt phương thức 24/12/2026 — máy 8465561899 có PIN 1001 (mặt, ngón 0, mật khẩu), danh sách 81 HS không có PIN này; lịch sử 24/12 vẫn hiện mã `HS61840204`; lượt ngày tương lai PIN 1001 máy đẩy + ADMS 200 nhưng lịch sử trống
- **Điền vào:** `README.md` luồng đăng ký định danh trên TB · `results/QUESTIONS-HTH.md` Q6
- **Ảnh hưởng:** case vân tay / mật khẩu trên bộ dữ liệu sẵn có trường này
- **Cần ai trả lời:** QA / Dev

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
