# Câu hỏi chưa ai chốt — ELearning

Chốt được rồi thì chuyển sang `../decisions.md` (hoặc lấp `⚠` trong README) và **xoá khỏi đây** (`K-03`).

Mã `Q-EL-<nn>` đánh số liên tục, **không dùng lại**.

---

### Q-EL-01 · Tài khoản test theo từng vai trò (alias + quyền)
<!-- MERGE 22/12 · xung đột: bản REMOTE (lyhuyentrang1202-QC) ở trên, bản LOCAL ở dưới — cần đối chiếu và gộp tay -->
- **Phát sinh:** `Tong-quan` §2 liệt kê nhiều nhóm user; chưa có `account.md`
- **Điền vào:** `README.md` §2 — cột «Có tài khoản test chưa»; tạo `account.md` (gitignore)
- **Ảnh hưởng:** mọi case cần đăng nhập / phân quyền → BLOCKED với vai trò chưa có TK
- **Cần ai trả lời:** PO / Dev / QA lead — **ưu tiên chase các vai trò còn thiếu**
- **Đã biết một phần (2026-12-21):** alias `so_admin_A` trong `account.md` (gitignore). Login được
  trên `https://elearning-so-gddt.ddns.net/`. Chưa có TK UBND xã / Trung tâm / thôn / học viên /
  vận hành nền tảng. TK Sở hiện chưa làm việc được — xem Q-EL-15.

---

### Q-EL-03 · URL AdminCenter / TenantAdmin (và môi trường ngoài Lạng Sơn UAT)?
- **Phát sinh:** `Tong-quan` mô tả nhiều cổng; bảng UAT 2026-12-18 đã liệt kê cổng tenant
  `/can-bo` · gốc công khai · `/nguoi-dan` (xem D-07) — **chưa** có URL AdminCenter
- **Điền vào:** `README.md` §6 — «Hệ / cổng cùng tồn tại»
- **Ảnh hưởng:** chạy nhầm hệ → báo cáo sạch nhưng sai (`E-02`)
- **Cần ai trả lời:** PO / Dev
- **Đã biết một phần:** D-07 · README §6.1. Trên host DDNS 2026-12-21 đã thấy cổng quản trị đơn vị
  `/organization` (bị đẩy về `/admin` với alias `so_admin_A`). AdminCenter vận hành nền tảng vẫn chưa có URL.
<!-- MERGE 22/12 · ----- bản LOCAL (máy QA) ----- -->
- **Phát sinh:** `Tong-quan` §2 liệt kê nhiều nhóm user; 2026-12-21 mới có 2 TK admin cổng nghiệp vụ
- **Đã có:** `admin_so_gddt` (cổng Sở) · `admin_dongkinh` (cổng Trung tâm) trong `account.md`
- **Còn thiếu:** quản trị đơn vị (`/organization`), UBND xã, thôn, GV/CTV tách vai trò, người dân, đoàn thẩm định, vận hành nền tảng
- **Điền vào:** `README.md` §2 — cột «Có tài khoản test chưa»; `account.md` (gitignore)
- **Ảnh hưởng:** case phân quyền / đúng vai trò → BLOCKED đến khi đủ TK
- **Cần ai trả lời:** PO / Dev / QA lead

---

### Q-EL-02 · BASE_URL môi trường test (dev/stag/uat) và cấp môi trường
- **Phát sinh:** tài liệu không ghi URL; 2026-12-21 QA gửi 4 URL ddns
- **Đã có URL:** xem README §6 · D-07
- **Còn hỏi:** đây là **dev / stag / uat**? Có môi trường khác không?
- **Điền vào:** `README.md` §6 — BASE_URL + cấp môi trường
- **Ảnh hưởng:** fingerprint `E-02`; nhầm cấp môi trường thì so sánh vô nghĩa
- **Cần ai trả lời:** PO / Dev

---

### Q-EL-03 · Có mấy hệ đang chạy cùng lúc (AdminCenter / TenantAdmin / web dân / …)?
- **Phát sinh:** `Tong-quan` mô tả nhiều cổng; smoke 2026-12-21 thấy 2 tenant + SSO chung
- **Đã quan sát:** host nghiệp vụ + host portal tách nhau; SSO `authserver-qctech.ddns.net`
- **Còn hỏi:** AdminCenter / cổng vận hành nền tảng nằm URL nào? Còn tenant nào ngoài Sở và Đông Kinh?
- **Điền vào:** `README.md` §6 — «Hệ khác cùng tồn tại»
- **Ảnh hưởng:** chạy nhầm hệ → báo cáo sạch nhưng sai (`E-02`)
- **Cần ai trả lời:** PO / Dev
<!-- MERGE 22/12 · hết xung đột -->

---

### Q-EL-04 · Bảng trạng thái lớp chính thức trên UI (vòng đời × công khai × «Cần kiểm tra»)
- **Phát sinh:** BA đề xuất tách ba thông tin; vẫn «cần bổ sung» cách hiển thị / điều kiện sửa–chốt
- **Điền vào:** `README.md` §4.1 — bảng trạng thái
- **Ảnh hưởng:** case chuyển trạng thái lớp, công bố, khóa
- **Cần ai trả lời:** BA

---

### Q-EL-05 · Dấu «Cần kiểm tra» trên lớp/buổi: khi nào chặn chốt; ai bỏ dấu; sửa sau khóa?
- **Phát sinh:** MVP chức năng STT 23 + phản hồi BA; Q2 còn đề xuất chặn khóa khi thiếu điểm danh
- **Điền vào:** `README.md` §4.1 — nhánh rẽ / điểm không quay lui
- **Ảnh hưởng:** case khóa lớp, negative thiếu điểm danh
- **Cần ai trả lời:** BA

---

### Q-EL-06 · Luồng tin: ai duyệt; một người vừa soạn vừa duyệt được không; gỡ bài về đâu?
- **Phát sinh:** MVP Q14 «Đồng ý, cần bổ sung»
- **Điền vào:** `README.md` §4.3
- **Ảnh hưởng:** case CMS tin / trang công khai
- **Cần ai trả lời:** BA

---

### Q-EL-07 · Trên môi trường test hiện tại có được mutate (tạo/sửa/xoá) không?
- **Phát sinh:** tài liệu nói MVP dùng dữ liệu mẫu — chưa chốt policy test
- **Điền vào:** `README.md` §6 — Được mutate dữ liệu
- **Ảnh hưởng:** case ghi vs chỉ quan sát
- **Cần ai trả lời:** PO / Dev — **khi có môi trường**

---

### Q-EL-08 · Môi trường test có chứa dữ liệu thật của người dùng không?
- **Phát sinh:** GĐ1B mới chuẩn bị thí điểm dữ liệu thật
- **Điền vào:** `README.md` §6 — Có dữ liệu thật…
- **Ảnh hưởng:** lane security / PII / tải nặng
- **Cần ai trả lời:** PO / Dev — **khi có môi trường**

---

### Q-EL-10 · Ai phân loại chương trình «đủ điều kiện tính lượt»; lớp nào không tính?
- **Phát sinh:** MVP chức năng STT 7 — BA: không cần đánh dấu chương trình; «cứ có lớp là tính 1 lượt» vs chỉ số 03 theo dõi GDTX — còn hỏi ai phân loại
- **Hệ 21/12:** màn Chương trình ghi «chỉ chương trình Tính vào chỉ số mới sinh lượt khi khóa lớp» — xem Q-EL-33
- **Điền vào:** `README.md` §4.1 · `decisions.md` (bổ sung D-02) · case quản lý chương trình
- **Ảnh hưởng:** expected sinh lượt theo loại chương trình
- **Cần ai trả lời:** BA

---

### Q-EL-11 · CCCD bắt buộc làm khóa trùng học viên? Mục đích, quyền tra cứu, hồ sơ thiếu CCCD?
- **Phát sinh:** MVP STT 14 — BA muốn CCCD; PRD đề xuất mã nội bộ + Luật 91/2025
- **Điền vào:** case hồ sơ học viên / import Excel
- **Ảnh hưởng:** uniqueness, PII, import
- **Cần ai trả lời:** BA / pháp chế

---

### Q-EL-12 · Phân công giáo viên / dạy chéo Trung tâm: ai cấp–thu hồi–thời hạn?
- **Phát sinh:** MVP Q1 còn «Cần BA chốt»
- **Điền vào:** `README.md` §2 · case phân công lớp
- **Ảnh hưởng:** phân quyền theo phân công
- **Cần ai trả lời:** BA

---

### Q-EL-13 · Ngưỡng nhóm xã: cố định trong code hay danh mục cấu hình được?
- **Phát sinh:** MVP STT 105 — BA «Điều chỉnh» / hỏi lại
- **Điền vào:** `README.md` §4.2 · case cấu hình ngưỡng
- **Ảnh hưởng:** case BVA ngưỡng 5/3/2%
- **Cần ai trả lời:** BA

---

### Q-EL-14 · Bản «Danh mục chức năng.xlsx» có phải bản chuẩn duy nhất không (so với MVP)?
- **Phát sinh:** hai file cùng chủ đề phạm vi khác nhau — skill init: không tự chọn
- **Điền vào:** `README.md` §3 — ghi chú nguồn chuẩn
- **Ảnh hưởng:** phạm vi gen TC ngoài MVP
- **Cần ai trả lời:** BA / PO

---

<!-- MERGE 22/12 · xung đột: bản REMOTE (lyhuyentrang1202-QC) ở trên, bản LOCAL ở dưới — cần đối chiếu và gộp tay -->
### Q-EL-15 · Alias `so_admin_A` login được nhưng chưa phân công — cần Dev gán đơn vị/quyền cổng?
- **Phát sinh:** probe 2026-12-21 trên `https://elearning-so-gddt.ddns.net/`. Login OK, role ABP
  `admin`, nhiều policy `Organization.*`, nhưng `GET /api/organization/my-contexts` = `[]`,
  cổng `/admin` báo «Chưa có phân công nghiệp vụ», `/organization` bị đẩy về `/admin`.
- **Điền vào:** `README.md` §2 cột tài khoản Sở / quản trị tỉnh · `account.md` ghi chú alias
- **Ảnh hưởng:** chưa test được chức năng Sở hay quản trị đơn vị bằng TK hiện có
- **Cần ai trả lời:** Dev / PO — đây là thiếu seed phân công, hay hành vi đúng của TK mới tạo?
- **Không** tự kết luận bug (`H-02`) trước khi Dev/QA trả lời

---

### Q-EL-16 · Host chuẩn để test: DDNS user cấp 2026-12-21 hay bảng `*.langson.edu.vn` (D-07)?
- **Phát sinh:** D-07 ghi `sogddt.langson.edu.vn/can-bo`. User 2026-12-21 cấp
  `https://elearning-so-gddt.ddns.net/` với path `/admin` · `/organization` · `/gioi-thieu`.
- **Điền vào:** `README.md` §6 — BASE_URL / bảng cổng
- **Ảnh hưởng:** fingerprint `E-02`; chạy nhầm host thì báo cáo sai hệ
- **Cần ai trả lời:** PO / Dev / QA lead
<!-- MERGE 22/12 · ----- bản LOCAL (máy QA) ----- -->
### Q-EL-15 · App mobile người dân (OTP / lịch / đăng ký lớp) có thuộc MVP đợt đầu không?
- **Phát sinh:** UI prototype Claude `docs/ui-prototype-claude-20261218/` tab «Mobile – Người dân» (MB-*); README hiện ghi Flutter / app dân **sau MVP / GĐ2+**
- **Điền vào:** `README.md` §3 · §6 · quyết định phạm vi TC
- **Ảnh hưởng:** nếu ngoài MVP → không gen TC / không đòi môi trường app ở đợt đầu
- **Cần ai trả lời:** BA / PO

---

### Q-EL-16 · Đăng nhập người dân: chỉ OTP SĐT hay bắt buộc / tùy chọn VNeID («Tài khoản định danh điện tử»)?
- **Phát sinh:** `MB-DangNhap.dc.html` có cả OTP và lối VNeID; tài liệu MVP chưa chốt kênh định danh dân
- **Đã chốt một phần:** bypass OTP chỉ trên môi trường test — D-11. VNeID vẫn chưa trả lời. Expected OTP đã bật — Q-EL-30.
- **Điền vào:** case auth người dân (khi vào scope) · `account.md`
- **Ảnh hưởng:** expected đăng nhập, môi trường tích hợp VNeID
- **Cần ai trả lời:** BA / PO / Dev

---

### Q-EL-17 · Ba cổng trên UI (Vận hành / Quản trị đơn vị / Nghiệp vụ) + web công khai: URL / host tách nhau thế nào khi có môi trường?
- **Phát sinh:** prototype `Main` + 3 board cổng + CK-*; smoke 2026-12-21
- **Đã quan sát:** trên host tenant có `/admin` (nghiệp vụ), `/organization` (quản trị), `/gioi-thieu` (người dân). Web công khai đang phục vụ ở host `elearning-portal-*`. `/gioi-thieu` trên host tenant báo «Không xác định được Trung tâm». 2 TK admin hiện tại mở `/organization` bị chuyển về cổng nghiệp vụ.
- **Còn hỏi:** URL chính thức từng cổng? `/gioi-thieu` có phải cổng người dân trên host tenant không?
- **Điền vào:** `README.md` §6 · Q-EL-02/03
- **Ảnh hưởng:** smoke đúng cổng; tránh báo cáo sai hệ
- **Cần ai trả lời:** Dev / PO

---

### Q-EL-18 · Bảng trạng thái lớp trên UI prototype («Chờ khóa số liệu», …) có phải expected chính thức không?
- **Phát sinh:** `ChiTietLopHoc.dc.html` / list `CongNghiepVu` — bổ sung chứng cứ cho Q-EL-04
- **Điền vào:** `README.md` §4.1 · đóng hoặc giữ Q-EL-04
- **Ảnh hưởng:** case chuyển trạng thái / khóa lớp
- **Cần ai trả lời:** BA

---

### Q-EL-19 · Người dân tự đăng ký lớp trên app/web được không, hay chỉ đăng ký hộ qua cán bộ thôn / Trung tâm?
- **Phát sinh:** CK-KhoaHoc: «liên hệ Trung tâm hoặc cán bộ thôn»; MB-*: luồng tự tạo TK + xem khóa đang mở / đăng ký
- **Confirm nhóm 21/12:** dân đăng ký **tài khoản** ở TT hoặc thôn; chưa nói tự đăng ký **lớp**
- **Hệ 21/12:** có «Hồ sơ tự đăng ký» + «Đăng ký học» (yêu cầu từ dân, cán bộ thôn, liên tỉnh)
- **Điền vào:** `README.md` §4.7 / luồng học viên · phạm vi GĐ
- **Ảnh hưởng:** case đăng ký lớp positive/negative; phân quyền dân
- **Cần ai trả lời:** BA

---

### Q-EL-20 · KPI «LỚP ĐANG MỞ … Kết hợp/trực tuyến 25% · ngưỡng nhóm 2: 20%» trên list lớp — chỉ số nào, có trong MVP không?
- **Phát sinh:** `CongNghiepVu.dc.html` cạnh KPI tăng lượt (chỉ số 03); tài liệu MVP ưu tiên chỉ số 3, các chỉ số khác GĐ sau
- **Điền vào:** `README.md` §4.2 · case dashboard TT
- **Ảnh hưởng:** expected dashboard — tránh assert chỉ số ngoài scope
- **Cần ai trả lời:** BA

---

### Q-EL-21 · Portal Đông Kinh: title «Phường Đông Kinh» nhưng header «Xã Tân Lập» — đơn vị đúng là gì?
- **Phát sinh:** smoke 2026-12-21 `https://elearning-portal-dongkinh.ddns.net/`
- **Điền vào:** `README.md` §6 · case portal công khai
- **Ảnh hưởng:** expected tên đơn vị / tin / trung tâm trên portal
- **Cần ai trả lời:** Dev / BA

---

### Q-EL-22 · Portal Sở hiện 128 trung tâm / 42 xã đạt, dashboard Sở hiện 0/0 xã — dữ liệu mẫu hay số liệu thật?
- **Phát sinh:** smoke 2026-12-21 portal Sở vs `/admin/province/overview`
- **Điền vào:** `README.md` §6 · Q-EL-08 · case dashboard / portal
- **Ảnh hưởng:** expected KPI; tránh assert số liệu mẫu như số liệu hệ
- **Cần ai trả lời:** Dev / PO

---

### Q-EL-23 · `admin_dongkinh` không xem được lượt người học / chỉ số TT 42; chỉ tiêu thôn báo lỗi tải — đây là phân quyền đúng hay thiếu quyền TK admin?
- **Phát sinh:** smoke 2026-12-21 `/admin/elearning` — «Chưa được cấp quyền xem» + «Tạm thời không tải được chỉ tiêu thôn»
- **Điền vào:** `README.md` §2 · `account.md` · case dashboard Trung tâm / chỉ số
- **Ảnh hưởng:** case chỉ số 03 / khóa số liệu trên tenant Đông Kinh
- **Cần ai trả lời:** Dev / PO

---

### Q-EL-26 · Từ vựng Chương trình / chương trình học / khóa học / lớp: đổi nhãn hay thêm tầng «Khóa học chứa lớp»?
- **Phát sinh:** confirm nhóm điểm 10 · hệ menu «Chương trình, chủ đề» · portal «Khóa học» = thẻ lớp · danh mục STT 7 gắn lớp với chương trình
- **Điền vào:** README §5 · luồng §4.1
- **Ảnh hưởng:** mọi case tổ chức lớp / công khai / chỉ số 4
- **Cần ai trả lời:** BA / Dev

---

### Q-EL-27 · LiveKit: expected đủ gồm những gì ngoài xem video, nghe giảng, hỏi chữ? Share màn hình, bảng trắng, điểm danh tự động, chế độ yếu, camera HV, fail token?
- **Phát sinh:** confirm nhóm điểm 1 vs danh mục STT 26
- **Điền vào:** README §4.5
- **Ảnh hưởng:** case vào lớp trực tuyến / điểm danh online
- **Cần ai trả lời:** BA / Dev

---

### Q-EL-28 · Đợt test hiện tại có gồm học trực tuyến LiveKit và lớp liên xã (tổng quan xếp GĐ3 / GĐ5A) không?
- **Phát sinh:** confirm nhóm đang làm các UC này · README/tổng quan để ngoài MVP
- **Điền vào:** README §3 · phạm vi gen TC
- **Ảnh hưởng:** có viết TC LiveKit / liên xã hay không
- **Cần ai trả lời:** PO / BA

---

### Q-EL-29 · Dân đăng ký TK tại TT vs tại thôn: ai xác nhận? Từ chối thì sao? Chưa xác nhận có đăng nhập được không?
- **Phát sinh:** confirm nhóm điểm 7+9 · hệ «Hồ sơ tự đăng ký»
- **Điền vào:** README §4.7
- **Ảnh hưởng:** case đăng ký / kích hoạt TK dân
- **Cần ai trả lời:** BA / Dev

---

### Q-EL-30 · Khi OTP đã bật trên bản giao: expected mã sai / hết hạn / gửi lại / chưa nhập mã?
- **Phát sinh:** confirm nhóm điểm 9 · D-11 đã chốt bypass **chỉ** môi trường test
- **Điền vào:** README §4.7 · case auth dân
- **Ảnh hưởng:** case negative đăng ký/đăng nhập dân khi OTP bật
- **Cần ai trả lời:** Dev / BA

---

### Q-EL-31 · UC liên xã của Trung tâm (STT 29) nằm màn nào? Cổng TT menu «Lớp liên xã» báo dành cho cán bộ Sở
- **Phát sinh:** confirm nhóm điểm 2 · smoke 21/12 `admin_dongkinh` `/admin/elearning/intercommune`
- **Điền vào:** README §4.6 · `account.md` quyền
- **Ảnh hưởng:** không smoke/test được UC TT liên xã với TK hiện tại
- **Cần ai trả lời:** Dev

---

### Q-EL-32 · Sau D-09 (1 thôn = 1 điểm học): «Điểm học tập trung tâm» và STT 5 «Trung tâm chính / điểm học» còn là địa điểm riêng không?
- **Phát sinh:** D-09 · portal lọc còn «Điểm học tập trung tâm» · danh mục STT 5 vẫn quản lý Trung tâm chính và điểm học thôn · STT 74
- **Điền vào:** README §4.4
- **Ảnh hưởng:** case gắn lớp với địa điểm / lọc portal / menu Điểm học tập
- **Cần ai trả lời:** BA / Dev

---

### Q-EL-33 · Hệ: chỉ chương trình «Tính vào chỉ số» mới sinh lượt khi khóa lớp. BA 07/12: cứ có lớp là tính 1 lượt. Bản nào đúng?
- **Phát sinh:** màn Chương trình Đông Kinh 21/12 vs MVP STT 7 / Q-EL-10
- **Điền vào:** D-02 · Q-EL-10 · case khóa lớp / chỉ số 03
- **Ảnh hưởng:** expected sinh lượt
- **Cần ai trả lời:** BA / Dev

---

### Q-EL-34 · Cây tenant Sở hiện chỉ thấy «Phường Đông Kinh · Trung tâm». UBND xã và thôn nằm cấp nào trên hệ?
- **Phát sinh:** `/admin/province/children` 21/12 · confirm cây TT → thôn
- **Điền vào:** README §4.4 · §6
- **Ảnh hưởng:** smoke đúng tenant / phân quyền xã-thôn
- **Cần ai trả lời:** Dev

---

### Q-EL-35 · Lớp liên xã Sở: «số điểm tham gia lớn» để bật phát một chiều là bao nhiêu? Điểm danh thôn tại chỗ và HV tự vào LiveKit có cộng trùng lượt không?
- **Phát sinh:** confirm nhóm điểm 4 + 3 · danh mục STT 73
- **Điền vào:** README §4.6
- **Ảnh hưởng:** case liên xã / sinh lượt
- **Cần ai trả lời:** BA / Dev

---

### Q-EL-36 · UBND xã đứng đâu trên cây sau confirm nhóm: con Sở, con tỉnh, hay chỉ «liên kết» Trung tâm?
- **Phát sinh:** confirm nhóm điểm 6 không nói UBND xã · ảnh cây vẽ UBND xã ngang Sở, liên kết Trung tâm cùng xã
- **Điền vào:** README §4.4 · `docs/NGHIEP-VU-CONFIRM-20261221.md` §1.2
- **Ảnh hưởng:** phân quyền xã / xác nhận hồ sơ / smoke đúng cổng UBND
- **Cần ai trả lời:** BA

---

### Q-EL-37 · `admin_dongkinh` không tải được chương trình, lớp, điểm học, hồ sơ tự đăng ký; không xem được lịch — thiếu quyền TK hay lỗi môi trường?
- **Phát sinh:** probe nhãn 21/12 `results/confirm-map-20261221/LABELS.json` — «Không tải được danh mục chương trình / danh sách lớp / hồ sơ» · «Bạn không có quyền xem lịch lớp»
- **Điền vào:** `account.md` · README §2 · §6 · case tổ chức lớp
- **Ảnh hưởng:** nhiều màn MVP BLOCKED với TK Trung tâm hiện có
- **Cần ai trả lời:** Dev / PO

---

### Q-EL-38 · Confirm «1 xã = 1 Trung tâm, Trung tâm con Sở» vs MVP Q10: BA từng nói cho tự do, không để 1 Trung tâm chỉ thuộc 1 tỉnh?
- **Phát sinh:** confirm nhóm điểm 6 · MVP BA #1 (1 TT/xã khi khởi tạo) · MVP Q10 «Điều chỉnh» còn «Cần BA chốt»
- **Điền vào:** README §4.4 · D-04 nếu chốt cây
- **Ảnh hưởng:** khởi tạo đơn vị / liên tỉnh / case phân quyền Trung tâm
- **Cần ai trả lời:** BA

---

### Q-EL-39 · Điểm danh: danh sách trạng thái mỗi HV/buổi? Trạng thái nào được tính «có mặt» để sinh lượt? Vắng / phép / muộn / về sớm xử lý thế nào?
- **Phát sinh:** MVP STT 19 «chỉ trạng thái có mặt mới xét sinh lượt» — spec không liệt kê trạng thái · `docs/PHAN-TICH-SPEC-THIEU-RULE-LUONG-20261221.md` §3.4
- **Điền vào:** README §4.1 · case điểm danh
- **Ảnh hưởng:** mọi case điểm danh positive/negative và expected sinh lượt
- **Cần ai trả lời:** BA

---

### Q-EL-40 · Còn buổi chưa có kết quả điểm danh thì có được khóa lớp không? Buổi quá ngày chưa điểm danh / chưa ghi «không tổ chức» xử lý sao?
- **Phát sinh:** BA Q2 chỉ chốt «1 buổi = 1 lượt»; tổng quan còn mở xử lý buổi thiếu điểm danh; prototype chặn khóa · phân tích §3.5
- **Điền vào:** README §4.1 — nhánh rẽ khóa lớp
- **Ảnh hưởng:** case khóa lớp; expected nút Khóa bật/tắt
- **Cần ai trả lời:** BA

---

### Q-EL-41 · Ai nhập dân số 15–60 và ai nhập lượt lịch sử? Danh mục STT 38 giao cả hai cho BGĐ TT; STT 51 giao cả hai cho xã; MVP: TT nhập lượt, xã nhập dân số
- **Phát sinh:** lệch nội bộ spec · phân tích §8 mục 1
- **Điền vào:** README §4.1 · case nhập số liệu gốc
- **Ảnh hưởng:** phân quyền nhập / xác nhận Chỉ số 03
- **Cần ai trả lời:** BA

---

### Q-EL-42 · Sau khóa số liệu: MVP nói chỉ đọc; danh mục STT 23 nói mọi điều chỉnh phải ghi lý do và lưu vết. Bản nào đúng cho đợt này?
- **Phát sinh:** MVP STT 23 vs danh mục STT 23 · GĐ1B mới có «sửa sau khóa» · phân tích §8 mục 2
- **Điền vào:** README §4.1 — điểm không quay lui
- **Ảnh hưởng:** case sửa điểm danh sau khóa; phạm vi MVP
- **Cần ai trả lời:** BA / PO

---

### Q-EL-43 · Lượt Chỉ số 03: HV học 2 lớp cùng năm tính mấy lượt? HV ngoài 15–60 tuổi có vào tử số không? HV xã khác học tại TT ghi lượt về xã nào?
- **Phát sinh:** D-02 chỉ nói 1 HV / 1 lớp; TT 42 đếm «số lượt» chưa định nghĩa đơn vị; mẫu số 15–60 · phân tích §3.6
- **Điền vào:** README §4.2 · D-02 · case sinh lượt
- **Ảnh hưởng:** expected tổng lượt / Chỉ số 03
- **Cần ai trả lời:** BA

---

### Q-EL-44 · Lớp vắt hai năm học (khai giảng trước 31/08 hoặc 01/09, kết thúc sau): lượt ghi vào năm học nào? Mốc năm học có đúng 01/09–31/08 không?
- **Phát sinh:** MVP cấu hình năm học 01/09–31/08 · D-03 dùng ngày kết thúc cho nguồn nhập tay/hệ thống · prototype «Năm học ghi nhận» · phân tích §3.6
- **Điền vào:** README §4.2 · case năm học
- **Ảnh hưởng:** tổng hợp lượt năm học / Chỉ số 03
- **Cần ai trả lời:** BA

---

### Q-EL-45 · Trong Trung tâm: ai được tạo/sửa/công bố/kết thúc lớp, điểm danh, khóa số liệu? Phó Giám đốc có khóa được không?
- **Phát sinh:** STT 12 BGĐ+cán bộ; STT 23 Giám đốc khóa; sheet nhóm BGĐ gồm Phó GĐ · phân tích §2.1
- **Điền vào:** README §2 · case phân quyền TT
- **Ảnh hưởng:** case đúng vai trò trên cổng TT
- **Cần ai trả lời:** BA

---

### Q-EL-46 · Cán bộ thôn: được tạo lớp không? Được sửa lịch lớp TT mở tại thôn không? Được điểm danh lớp đó không? Thấy HV thôn khác trong cùng lớp không?
- **Phát sinh:** STT 75 thôn lập lịch · STT 12 tạo lớp thuộc TT · STT 80 thôn điểm danh · phân tích §2.3
- **Điền vào:** README §2 · case cổng thôn
- **Ảnh hưởng:** phạm vi dữ liệu thôn / điểm danh tại điểm học
- **Cần ai trả lời:** BA

---

### Q-EL-47 · Công bố lớp lên trang công khai: ai bấm, điều kiện gì? Lớp đã kết thúc / đã khóa còn hiện portal không?
- **Phát sinh:** MVP tách quyền công bố và khóa nhưng không chỉ người · web chỉ hiện lớp công khai · phân tích §3.2 · §6
- **Điền vào:** README §4.3 · case portal lớp
- **Ảnh hưởng:** expected danh sách khóa học công khai
- **Cần ai trả lời:** BA

---

### Q-EL-48 · Sĩ số / hết chỗ / danh sách chờ / hủy đăng ký: rule MVP là gì? Hạ sĩ số dưới số đã ghi danh thì sao?
- **Phát sinh:** STT 12 sĩ số dự kiến · STT 16 danh sách chờ (GĐ2) · portal «Còn x/y chỗ» · phân tích §3.1–3.2
- **Điền vào:** README §4.1 · case ghi danh
- **Ảnh hưởng:** case đủ chỗ / hết chỗ / hủy
- **Cần ai trả lời:** BA

---

### Q-EL-49 · Trùng lịch: hai buổi cùng lớp, hai lớp cùng điểm, cùng GV, trùng lịch HV — chặn hay cảnh báo? Đổi giờ buổi đã điểm danh được không?
- **Phát sinh:** MVP Q13 / STT 13 còn «Cần BA chốt»; MVP xếp cảnh báo trùng vào phần bổ sung · phân tích §3.3
- **Điền vào:** README §4.1 · case lịch học
- **Ảnh hưởng:** case tạo/sửa buổi
- **Cần ai trả lời:** BA

---

### Q-EL-50 · Chỉ số 03 khi thiếu dân số, dân số = 0, chưa có lượt năm trước, hoặc tăng trưởng âm: UI hiện gì, đạt/chưa đạt thế nào?
- **Phát sinh:** MVP «Chưa đủ dữ liệu / Tạm tính» chưa đủ nhánh · TT 42 công thức chia dân số · phân tích §4
- **Điền vào:** README §4.2 · case Chỉ số 03
- **Ảnh hưởng:** expected dashboard chỉ số; BVA ngưỡng
- **Cần ai trả lời:** BA

---

### Q-EL-51 · Hồ sơ trùng: tiêu chí trùng là gì? Cảnh báo hay chặn? Ai duyệt gộp? Sau gộp điểm danh và lượt về hồ sơ nào?
- **Phát sinh:** STT 14/76 phát hiện trùng, thôn chuyển TT gộp · MVP Q11 còn hỏi ai duyệt gộp · phân tích §5
- **Điền vào:** README §4.1 · case hồ sơ học viên · Q-EL-11
- **Ảnh hưởng:** uniqueness; không cộng trùng lượt
- **Cần ai trả lời:** BA

---

### Q-EL-52 · «Kết thúc lớp» và «Khóa số liệu» là hai bước riêng? Ai bấm kết thúc? Sau ngày kết thúc còn điểm danh / thêm buổi được không?
- **Phát sinh:** STT 12 kết thúc lớp · STT 23 khóa · prototype tiến trình Kết thúc rồi Khóa · phân tích §3.5
- **Điền vào:** README §4.1
- **Ảnh hưởng:** case vòng đời lớp
- **Cần ai trả lời:** BA

---

### Q-EL-53 · Lớp trực tuyến / kết hợp / liên xã: «có mặt» lấy từ điểm danh cán bộ, LiveKit tự ghi thời gian, hay cả hai? Ai khóa số liệu lớp liên xã?
- **Phát sinh:** STT 26 tự ghi thời gian · confirm LiveKit chưa nói điểm danh · STT 73/29/83 · phân tích §7
- **Điền vào:** README §4.5 · §4.6
- **Ảnh hưởng:** sinh lượt lớp không trực tiếp; Q-EL-27 · Q-EL-35
- **Cần ai trả lời:** BA / Dev

---

### Q-EL-54 · UBND xã: cán bộ được xác nhận dân số / hồ sơ thay lãnh đạo không? TT 42 giao UBND xã tổng hợp minh chứng Chỉ số 03, xác nhận của Giám đốc TT — luồng trên hệ đi thế nào?
- **Phát sinh:** danh mục gộp «Cán bộ UBND xã» · MVP tách nhập vs xác nhận · TT 42 bảng minh chứng · phân tích §2.2
- **Điền vào:** README §2 · §4.1
- **Ảnh hưởng:** case xác nhận số liệu gốc / hồ sơ
- **Cần ai trả lời:** BA

---

### Q-EL-55 · Tài khoản cấp xã (STT 60) và quản trị hệ thống (STT 103): xã tạo TK xong còn cần tỉnh duyệt không? Khóa TK xã khác khóa danh tính SSO thế nào?
- **Phát sinh:** STT 60 vs 103 · MVP STT 60 còn «Cần BA chốt» nghĩa «xóa» · phân tích §2.4
- **Điền vào:** README §2 · case quản trị TK
- **Ảnh hưởng:** cấp / thu hồi quyền; phiên đang mở
- **Cần ai trả lời:** BA / Dev

---

### Q-EL-56 · Lượt chính thức vào Chỉ số 03 lúc HV có mặt buổi đầu, hay chỉ sau khi Giám đốc khóa lớp? BA Q2 «Không cần khóa lớp cho học viên» nghĩa là gì?
- **Phát sinh:** tổng quan «thời điểm ghi lượt chính thức còn cần thống nhất» · MVP STT 23 / prototype «lượt chính thức sau khóa» · BA Q2 · D-02 · phân tích §3.6
- **Điền vào:** README §4.1 · D-02 · case sinh lượt
- **Ảnh hưởng:** expected lượt trên lớp chưa khóa vs đã khóa; dashboard «chờ xác nhận»
- **Cần ai trả lời:** BA

---

### Q-EL-57 · Hồ sơ học viên (STT 14): cán bộ Trung tâm được tạo/sửa hồ sơ không, hay chỉ Ban giám đốc?
- **Phát sinh:** STT 14 cột đối tượng = Ban giám đốc Trung tâm; STT 12 cán bộ TT quản lý lớp · phân tích §2.1
- **Điền vào:** README §2 · case hồ sơ học viên
- **Ảnh hưởng:** case đúng vai trò khi thêm HV vào lớp
- **Cần ai trả lời:** BA

---

### Q-EL-58 · Dân số / lượt lịch sử đã xác nhận mà sửa: ai duyệt bản đính chính? Trong lúc chờ xác nhận lại, Chỉ số 03 dùng số cũ hay Tạm tính?
- **Phát sinh:** MVP Q4 «cần bổ sung» — BA chưa chỉ ai duyệt đính chính · phân tích §4
- **Điền vào:** README §4.1 · §4.2 · case số liệu gốc
- **Ảnh hưởng:** expected sau sửa số đã xác nhận
- **Cần ai trả lời:** BA

---

### Q-EL-59 · Nhập lượt lịch sử: bắt buộc đính minh chứng? Nhập tổng năm hay tách theo chương trình/chủ đề như STT 38?
- **Phát sinh:** STT 38/51 «theo từng chương trình, chủ đề» + «kèm tài liệu minh chứng» · MVP STT 38/51 không nói thiếu file · phân tích §4
- **Điền vào:** README §4.2 · case nhập lượt lịch sử
- **Ảnh hưởng:** case nhập số liệu gốc positive/negative
- **Cần ai trả lời:** BA
<!-- MERGE 22/12 · hết xung đột -->
