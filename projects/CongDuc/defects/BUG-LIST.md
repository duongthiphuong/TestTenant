# Lỗi còn tồn tại — CongDuc

Môi trường: `https://congduc-qc.qchub.vn/` (Product) · UAT verify RFT: `https://congduclangson.ddns.net/denkycung/` · Kiểm lần cuối: **2026-12-21** · Nguồn: `manual-app`, `dev-audit-20261209`, `verify-rft-20261215`, `bug.docx-20261215`, `deep-uat-20261215`, `manual-20261221` · ADO: Portal / `Portal\Portal Merit`

> File này **chỉ chứa lỗi hiện còn**. Lỗi đã vá → xoá khỏi đây. Đây là **sổ gốc** (`H-04`);
> ADO là nơi dev nhận việc.

---

### L-00 · [App][UI] «Đăng nhập quản trị» bị che khuất — *(severity: chỉnh trên ADO)*

**Tái hiện:** Truy cập trang Đăng nhập trên mobile (iPhone 16) → quan sát tiêu đề phía trên form.

**Mong đợi:** Title «Đăng nhập quản trị» hiển thị đầy đủ, không bị overlap bởi header/banner.

**Thực tế:** Title bị che khuất một phần bởi vùng banner/logo phía trên, gây khó đọc.

**Case:** `ADO-9096` · **Chạy lại:** manual trên Product (mobile)

**ADO:** #9096 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9096

---

### L-01 · [Đăng nhập] Thiếu dấu * trường bắt buộc — *(severity: chỉnh trên ADO)*

**Tái hiện:** Mở màn Đăng nhập → quan sát nhãn trường bắt buộc.

**Mong đợi:** Trường bắt buộc có dấu `*`.

**Thực tế:** Không có dấu `*`.

**Case:** `MANUAL-L-01` · **Chạy lại:** manual trên Product

**ADO:** #9100 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9100

---

### L-02 · [Đăng nhập] Validation message tiếng Anh trên UI VN — *(severity: chỉnh trên ADO)*

**Tái hiện:** UI tiếng Việt → bỏ trống / nhập không hợp lệ → submit.

**Mong đợi:** Message validation tiếng Việt.

**Thực tế:** Message tiếng Anh.

**Case:** `MANUAL-L-02` · **Chạy lại:** manual trên Product

**ADO:** #9101 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9101

---

### L-03 · [Đăng nhập] Sai username/pw — lỗi bị che, msg sai — *(severity: chỉnh trên ADO)*

**Tái hiện:** Nhập sai username/password → đăng nhập.

**Mong đợi:** Lỗi hiển thị đầy đủ; nội dung phù hợp sai thông tin đăng nhập.

**Thực tế:** Lỗi bị che; msg «Cố gắng đăng nhập không hợp lệ.»

**Case:** `MANUAL-L-03` · **Chạy lại:** manual trên Product

**ADO:** #9102 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9102

---

### L-04 · [Đăng nhập] Label vs placeholder không thống nhất — *(severity: chỉnh trên ADO)*

**Tái hiện:** Đối chiếu label và placeholder trường đăng nhập.

**Mong đợi:** Cùng thuật ngữ.

**Thực tế:** Label «Tên người dùng hoặc địa chỉ email» / placeholder «Tên đăng nhập hoặc email».

**Case:** `MANUAL-L-04` · **Chạy lại:** manual trên Product

**ADO:** #9103 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9103

---

### L-05 · [Đăng nhập] Username không trim khoảng trắng đầu/cuối — *(severity: chỉnh trên ADO)*

**Tái hiện:** Username đúng nhưng có space đầu/cuối + mật khẩu đúng → đăng nhập.

**Mong đợi:** Trim space rồi xác thực.

**Thực tế:** Không trim → đăng nhập thất bại.

**Case:** `MANUAL-L-05` · **Chạy lại:** manual trên Product

**ADO:** #9104 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9104

---

### L-06 · [Chung] Đơn vị tiền tệ «đ» thay vì «VNĐ» — *(severity: chỉnh trên ADO)*

**Tái hiện:** Mở các màn có số tiền.

**Mong đợi:** Đơn vị `VNĐ`.

**Thực tế:** Hiển thị `đ`.

**Case:** `MANUAL-L-06` · **Chạy lại:** manual trên Product

**ADO:** #9105 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9105

---

### L-07 · [Trang chủ] Artifact «Đơn vị quản lý» (đúng phải «Địa chỉ») — *(severity: chỉnh trên ADO)*

**Tái hiện:** Mở Trang chủ → đối chiếu nhãn artifact với product.

**Mong đợi:** Nhãn «Địa chỉ».

**Thực tế:** «Đơn vị quản lý».

**Case:** `MANUAL-L-07` · **Chạy lại:** manual trên Product

**ADO:** #9106 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9106

---

### L-08 · [Trang chủ] Ảnh thiếu nguồn — *(severity: chỉnh trên ADO)*

**Tái hiện:** Trang chủ → xem dưới các ảnh.

**Mong đợi:** Có nguồn ảnh.

**Thực tế:** Thiếu nguồn.

**Case:** `MANUAL-L-08` · **Chạy lại:** manual trên Product

**ADO:** #9107 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9107

---

### L-09 · [Phát tâm công đức] Placeholder tổ chức sai copy — *(severity: chỉnh trên ADO)*

**Tái hiện:** Form Phát tâm → trường «Tên tổ chức / doanh nghiệp».

**Mong đợi:** Placeholder «VD: Công ty TNHH...».

**Thực tế:** «VD: Công ty / tổ chức ABC».

**Case:** `MANUAL-L-09` · **Chạy lại:** manual trên Product

**ADO:** #9108 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9108

---

### L-10 · [Phát tâm công đức] Ẩn danh thiếu alert bảng vàng — *(severity: chỉnh trên ADO)*

**Tái hiện:** Chọn Ẩn danh trên form Phát tâm.

**Mong đợi:** Alert «Bảng vàng sẽ hiển thị “Phát tâm ẩn danh”. Không cần ghi họ tên.»

**Thực tế:** Không có alert.

**Case:** `MANUAL-L-10` · **Chạy lại:** manual trên Product

**ADO:** #9109 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9109

---

### L-11 · [Bia lưu danh] Filter kỳ/quý → cần theo Tháng — *(severity: chỉnh trên ADO)*

**Tái hiện:** Bia lưu danh công đức → mở bộ lọc thời gian.

**Mong đợi:** Filter theo Tháng (vd `T12/2026`).

**Thực tế:** Filter theo kỳ / quý.

**Case:** `MANUAL-L-11` · **Chạy lại:** manual trên Product

**ADO:** #9110 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9110

---

### L-12 · [Công khai thu – chi] Thiếu filter theo Kỳ — *(severity: chỉnh trên ADO)*

**Tái hiện:** Mở Công khai thu – chi → vùng bộ lọc.

**Mong đợi:** Có filter theo Kỳ.

**Thực tế:** Không có.

**Case:** `MANUAL-L-12` · **Chạy lại:** manual trên Product

**ADO:** #9111 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9111

---

### L-13 · [Quản trị / Quản lí công đức] UI che mất «Chờ thanh toán» — *(severity: chỉnh trên ADO)*

**Tái hiện:** Quản trị → Quản lí công đức → quan sát trạng thái «Chờ thanh toán».

**Mong đợi:** «Chờ thanh toán» hiển thị đầy đủ, không bị che.

**Thực tế:** UI che mất nội dung «Chờ thanh toán».

**Case:** `MANUAL-L-13` · **Chạy lại:** manual trên Product

**ADO:** #9112 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9112

---

### L-14 · [Quản trị / Quản lí công đức] Lọc / tìm kiếm lỗi UI — *(severity: chỉnh trên ADO)*

**Tái hiện:** Quản lí công đức → mở / thao tác vùng lọc và tìm kiếm.

**Mong đợi:** Lọc và tìm kiếm hiển thị đúng, dùng bình thường.

**Thực tế:** Phần lọc, tìm kiếm lỗi UI.

**Case:** `MANUAL-L-14` · **Chạy lại:** manual trên Product

**ADO:** #9113 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9113

---

### L-15 · [Quản trị / Bảng vàng công đức] Toggle hiển thị báo 500 — *(severity: chỉnh trên ADO)*

**Tái hiện:** Bảng vàng công đức → click toggle hiển thị.

**Mong đợi:** Toggle thành công, không lỗi server.

**Thực tế:** Báo lỗi 500.

**Case:** `MANUAL-L-15` · **Chạy lại:** manual trên Product

**ADO:** #9114 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9114

---

### L-16 · [Quản trị / Lập phiếu chi] Dark mode — chữ nội dung chi không nhìn thấy — *(severity: chỉnh trên ADO)*

**Tái hiện:** Bật dark → Lập phiếu chi → nhập / xem trường nội dung chi.

**Mong đợi:** Chữ đọc được rõ trên dark mode.

**Thực tế:** Không nhìn thấy chữ.

**Case:** `MANUAL-L-16` · **Chạy lại:** manual trên Product

**ADO:** #9115 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9115

---

### L-17 · [Quản trị / Phiếu chi] Đã duyệt/đã chốt vẫn mở popup sửa + còn Lưu & gửi duyệt — *(severity: chỉnh trên ADO)*

**Tái hiện:** Mở xem phiếu chi đã duyệt, đã chốt → quan sát form/nút → thử Lưu.

**Mong đợi:** Chỉ nút Xem; trường và nút disable, không sửa được.

**Thực tế:** Hiện popup sửa, còn «Lưu & gửi duyệt»; click Lưu không thay đổi gì.

**Case:** `MANUAL-L-17` · **Chạy lại:** manual trên Product

**ADO:** #9116 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9116

---

### L-18 · [Công khai thu – chi] Số tiền đã chi không hiển thị (phiếu đã duyệt/chốt) — *(severity: chỉnh trên ADO)*

**Tái hiện:** Có phiếu chi đã duyệt/đã chốt → mở trang công khai → kiểm tra «Số tiền đã chi».

**Mong đợi:** Số tiền đã chi hiển thị đúng.

**Thực tế:** Không hiển thị.

**Case:** `MANUAL-L-18` · **Chạy lại:** manual trên Product

**ADO:** #9117 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9117

---

### L-19 · [Quản trị] Trường bắt buộc thiếu dấu * (gộp quét module) — *(severity: chỉnh trên ADO)*

**Tái hiện:**
1. Đối soát két → Lập biên bản đối soát → «Số tiền đếm trong két»
2. Loại hiện vật → Thêm loại hiện vật → «Tên loại hiện vật»
3. Quét các form Thêm/Lập/Tạo khác trong Quản trị CongDuc: trường bắt buộc phải có `*`

**Mong đợi:** Mọi trường bắt buộc có dấu `*` trên nhãn (thống nhất toàn module).

**Thực tế (Product, đã xác nhận):**
- «Số tiền đếm trong két» bắt buộc nhưng không có `*`
- «Tên loại hiện vật» bắt buộc nhưng không có `*` (form Thêm loại hiện vật cũng thiếu `*` các trường bắt buộc khác)
- Cần Dev quét/vá đồng bộ các màn Quản trị còn lại cùng pattern

**Case:** `MANUAL-L-19` · **Chạy lại:** manual + `probe-asterisk-shots/` · **Liên quan:** L-01 (#9100) Đăng nhập thiếu `*` (ticket riêng)

**ADO:** #9119 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9119

---

### L-20 · [Điểm tiếp nhận / CTV] Trạng thái điểm tiếp nhận hiển thị sai («Đang mở», «Tạm đóng») — *(severity: chỉnh trên ADO)*

**Tái hiện:** Màn CTV chọn điểm tiếp nhận → quan sát trạng thái các điểm.

**Mong đợi:** Hiển thị đúng 3 trạng thái: «Đang có người trực», «Chưa có người trực», «Tạm đóng».

**Thực tế:** Đang hiển thị «Đang mở», «Tạm đóng».

**Case:** `MANUAL-L-20` · **Chạy lại:** manual trên Product

**ADO:** #9128 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9128

---

### L-21 · [Quản trị / Điểm tiếp nhận] Tên trạng thái điểm chưa phù hợp («Đang dùng», «Tạm ẩn») — *(severity: chỉnh trên ADO)*

**Tái hiện:** Màn tạo điểm tiếp nhận → quan sát các lựa chọn trạng thái.

**Mong đợi:** Đổi tên trạng thái: «Đang dùng» → «Đang hoạt động»; «Tạm ẩn» → «Ngừng hoạt động» (khi thực sự muốn vô hiệu hóa điểm).

**Thực tế:** Đang hiển thị «Đang dùng», «Tạm ẩn».

**Case:** `MANUAL-L-21` · **Chạy lại:** manual trên Product

**ADO:** #9129 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9129

---

### L-22 · [Quản trị / Điểm tiếp nhận] Popup tạo điểm — click vào trường mã điểm tự động vẫn hiện trỏ chuột — *(severity: chỉnh trên ADO)*

**Tái hiện:** Màn tạo điểm tiếp nhận → popup tạo điểm → click vào trường mã điểm tự động.

**Mong đợi:** Không hiện con trỏ chuột khi click vào mã điểm tự động.

**Thực tế:** Click vào vẫn hiện con trỏ chuột.

**Case:** `MANUAL-L-22` · **Chạy lại:** manual trên Product

**ADO:** #9130 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9130

---

### L-23 · [Quản trị / Điểm tiếp nhận] Popup tạo điểm thừa trường «Thứ tự» và «Biểu tượng» — *(severity: chỉnh trên ADO)*

**Tái hiện:** Màn tạo điểm tiếp nhận → popup tạo điểm → quan sát các trường.

**Mong đợi:** Bỏ 2 trường «Thứ tự» và «Biểu tượng».

**Thực tế:** Đang hiển thị thừa trường «Thứ tự» và «Biểu tượng».

**Case:** `MANUAL-L-23` · **Chạy lại:** manual trên Product

**ADO:** #9131 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9131

---

### L-24 · [Đăng xuất] Không đăng xuất được khỏi hệ thống — *(severity: chỉnh trên ADO)*

**Tái hiện:** Đăng nhập hệ thống → thực hiện Đăng xuất.

**Mong đợi:** Đăng xuất thành công, thoát phiên đăng nhập.

**Thực tế:** Không đăng xuất được.

**Case:** `MANUAL-L-24` · **Chạy lại:** manual trên Product

**ADO:** #9132 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9132

---

<!-- L-25 / ADO #9133 — ĐÓNG 2026-12-15: VERIFIED + regression tất cả vòng SẠCH (results/verify-rft-20261215 · results/regression-rft-verified-20261215). -->

<!-- Nguồn: Dev audit 2026-12-09 (reports/audit-congduc-qc-20261209/index.html) — CD-001..CD-023 -->

### L-26 · [Tìm kiếm] Tìm kiếm chung (/tim-kiem) không trả về kết quả nào — *(severity: Cao)*

**Tái hiện:** Bấm biểu tượng kính lúp trên header → nhập `"Tam Thanh"` (hoặc `"chùa"`), Enter → so sánh với `/tin-tuc?keyword=Tam%20Thanh`.

**Mong đợi:** Trả về các bài viết/di tích chứa từ khóa (ít nhất 5 bài tin tức có `"Tam Thanh"`).

**Thực tế:** Luôn hiện «Không tìm thấy nội dung phù hợp.» trong khi ô tìm trong trang Tin tức trả về 5 bài.

**Case:** `DEV-AUDIT-CD-001` · **Bằng chứng:** `reports/audit-congduc-qc-20261209/shots/evidence/CD-search-compare.png` · **Chạy lại:** `/tim-kiem?query=Tam%20Thanh` trên Product

**ADO:** Chưa log ADO

---

### L-27 · [Hạ tầng / HTTPS] Truy cập http:// trả về 502 Bad Gateway, không chuyển hướng sang HTTPS — *(severity: Cao)*

**Tái hiện:** Mở `http://congduc-qc.qchub.vn/` và `http://congduc-qc.qchub.vn/lien-he` (gõ tên miền không có `https://`).

**Mong đợi:** Trả 301/308 chuyển hướng sang `https://congduc-qc.qchub.vn/…`.

**Thực tế:** Trả `HTTP/1.1 502 Bad Gateway` (`Server: Pingora`), body rỗng (lặp lại 3 lần đều 502). Production `quanlyditich.qchub.vn` cũng bị tương tự.

**Case:** `DEV-AUDIT-CD-002` · **Bằng chứng:** `reports/audit-congduc-qc-20261209/shots/evidence/CD-http-502.png` · **Chạy lại:** `curl -I http://congduc-qc.qchub.vn/`

**ADO:** Chưa log ADO

---

### L-28 · [Tin tức / Lễ hội] Widget «Tin lễ hội» hiển thị tháng sai («THG 47», «THG 30») — *(severity: Trung bình)*

**Tái hiện:** Mở `/tin-tuc` (hoặc trang chuyên mục / chi tiết) → xem khối «Tin lễ hội» ở cột phải.

**Mong đợi:** Bài đăng 08/12/2026 hiển thị «THG 12 · 08»; bài 10/03/2026 hiển thị «THG 3 · 10».

**Thực tế:** Hiển thị «THG 47 · 08» và «THG 30 · 10» — dùng sai format `mm` (phút) thay vì `MM` (tháng).

**Case:** `DEV-AUDIT-CD-003` · **Bằng chứng:** `reports/audit-congduc-qc-20261209/shots/evidence/CD-thg-month.png` · **Chạy lại:** `/tin-tuc` trên Product

**ADO:** Chưa log ADO

---

### L-29 · [Tin tức] Sắp xếp «Mới nhất» không đúng thứ tự thời gian — *(severity: Trung bình)*

**Tái hiện:** Mở `/tin-tuc` (mặc định «Mới nhất») → đọc ngày đăng của 7 bài trang 1, rồi sang trang 2.

**Mong đợi:** Giảm dần theo ngày đăng (08/12/2026 → 10/03/2026 → 26/02/2026 → 20/02/2026…); trang 2 chỉ gồm các bài cũ hơn trang 1.

**Thực tế:** Trang 1: 08/12/2026, 10/03/2026, 20/02/2026, 15/01/2026, 05/01/2026, **20/04/2025, 26/02/2026**; trang 2 lại có 20/11/2025 và 12/08/2025 (mới hơn 20/04/2025). Sắp xếp «Cũ nhất» thì đúng.

**Case:** `DEV-AUDIT-CD-004` · **Bằng chứng:** `reports/audit-congduc-qc-20261209/shots/evidence/CD-sort-newest.png` · **Chạy lại:** `/tin-tuc` trên Product

**ADO:** Chưa log ADO

---

### L-30 · [Công đức trực tuyến / Bảo mật] Form `/cong-duc` thiếu kiểm tra dữ liệu và không có captcha — *(severity: Trung bình)*

**Tái hiện:** Mở `/cong-duc` → nhập Họ tên `"[TEST QC] a"` (hoặc tên 600 ký tự / chứa HTML), SĐT `"abc"`, Email `"khong-phai-email"`, Số tiền `99.999.999.999.999` → bấm «Tạo mã QR công đức» (chặn POST ở trình duyệt để soi payload).

**Mong đợi:** Báo lỗi ngay trên form (SĐT 9–11 chữ số, email hợp lệ, trần số tiền, maxlength tên, encode/strip HTML); có captcha + rate-limit cho endpoint công khai ghi lên Bảng vàng.

**Thực tế:** Client vẫn gửi `POST /tiep-nhan-cong-duc/cong-duc/create` với `donorPhone="abc"`, `donorEmail` sai, `amount=99999999999999`, tên 610 ký tự / chứa HTML; `captchaToken` luôn rỗng. (Chỉ chặn tên trống và số tiền < 10.000đ.)

**Case:** `DEV-AUDIT-CD-005` · **Liên quan:** L-25 (#9133) phía CTV · **Bằng chứng:** `reports/audit-congduc-qc-20261209/shots/evidence/CD-donation-payload.png`

**ADO:** Chưa log ADO

---

### L-31 · [Bảo mật] Thiếu security headers; trang chủ và form công đức có thể bị nhúng iframe (clickjacking) — *(severity: Trung bình)*

**Tái hiện:** `curl -I https://congduc-qc.qchub.vn/` và thử nhúng trang chủ vào `<iframe>` từ trang khác.

**Mong đợi:** Có đầy đủ `Content-Security-Policy` (kèm `frame-ancestors`), `X-Frame-Options`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` trên mọi trang.

**Thực tế:** Trang chủ chỉ có HSTS; thiếu CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy. Trang chủ hiển thị đầy đủ trong iframe bên thứ ba (chỉ `/login` có `X-Frame-Options: SAMEORIGIN`). Production `quanlyditich.qchub.vn` cũng bị tương tự.

**Case:** `DEV-AUDIT-CD-006` · **Bằng chứng:** `reports/audit-congduc-qc-20261209/shots/evidence/CD-clickjacking-iframe.png`

**ADO:** Chưa log ADO

---

### L-32 · [Danh bạ / Bản đồ di tích] Không có dữ liệu di tích và bản đồ — *(severity: Trung bình)*

**Tái hiện:** Mở `/di-tich` (tìm `"Tam"`), mở `/ban-do`, xem khối «Bản đồ di tích» cuối trang chủ.

**Mong đợi:** Hiển thị ít nhất di tích chùa Tam Thanh cùng vị trí trên bản đồ (hoặc ẩn menu khi chưa có dữ liệu).

**Thực tế:** «Chưa có di tích phù hợp.» ở cả `/di-tich` và `/ban-do`; trang chủ hiện «Bản đồ đang cập nhật». Production `quanlyditich.qchub.vn` cũng trống.

**Case:** `DEV-AUDIT-CD-007` · **Bằng chứng:** `reports/audit-congduc-qc-20261209/shots/evidence/CD-ditich-empty.png`, `CD-bando-empty.png`

**ADO:** Chưa log ADO

---

### L-33 · [Công khai thu – chi] Trang trống, không khớp với Bảng vàng (20.800 lượt · 106,68 tỷ đ) — *(severity: Trung bình)*

**Tái hiện:** Mở `/bang-vang` thấy «20800 lượt công đức đã ghi nhận · 106,68 tỷ đ» → mở `/cong-khai-thu-chi`.

**Mong đợi:** Số liệu thu – chi theo kỳ đã chốt tương ứng với các khoản công đức đã ghi nhận (hoặc giải thích rõ trạng thái chưa chốt kỳ).

**Thực tế:** Số dư, tổng thu, tổng chi đều «—»; «0 khoản thu»; «Chưa có kỳ thu chi đã chốt.» gây mâu thuẫn với Bảng vàng.

**Case:** `DEV-AUDIT-CD-008` · **Liên quan:** L-18 (#9117) · **Bằng chứng:** `reports/audit-congduc-qc-20261209/shots/evidence/CD-thuchi-vs-bangvang.png`

**ADO:** Chưa log ADO

---

### L-34 · [Liên hệ / Header] Thiếu SĐT, email; link header «Số điện thoại» / «Email» chỉ dẫn về /lien-he — *(severity: Thấp)*

**Tái hiện:** Bấm «Số điện thoại» hoặc «Email Ban Quản lý» trên thanh trên cùng → xem trang `/lien-he`.

**Mong đợi:** Link `tel:`/`mailto:` thật; trang Liên hệ có SĐT, email, kênh kết nối.

**Thực tế:** Cả hai link dẫn về `/lien-he`; trang hiện «Điện thoại: Đang cập nhật», «Email: Đang cập nhật», «Chưa có kênh kết nối trực tuyến.»

**Case:** `DEV-AUDIT-CD-009` · **Bằng chứng:** `reports/audit-congduc-qc-20261209/shots/evidence/CD-lienhe-dangcapnhat.png`

**ADO:** Chưa log ADO

---

### L-35 · [Trang chủ] Dùng nội dung mẫu (hero chung chung) và ảnh «Khám phá di tích» là placeholder — *(severity: Thấp)*

**Tái hiện:** Mở trang chủ `/` → xem khối hero và kéo tới «Khám phá di tích».

**Mong đợi:** Hero giới thiệu đúng di tích (tên, mô tả); các slide «Khám phá di tích» có ảnh thật.

**Thực tế:** H1 là «Giới thiệu di tích», mô tả chung chung của sản phẩm; khối ảnh slide chỉ có icon placeholder kèm chữ «Ngôi chùa trong lòng núi đá».

**Case:** `DEV-AUDIT-CD-010` · **Bằng chứng:** `reports/audit-congduc-qc-20261209/shots/evidence/CD-hero-placeholder.png`

**ADO:** Chưa log ADO

---

### L-36 · [Trang lỗi 404] Trả về trang trắng (0 byte), không có giao diện/điều hướng — *(severity: Thấp)*

**Tái hiện:** Mở URL không tồn tại, vd `/trang-khong-ton-tai` hoặc `/tin-tuc/chi-tiet/xxxxxxxx`.

**Mong đợi:** Trang 404 thân thiện theo theme, có link về trang chủ và ô tìm kiếm.

**Thực tế:** HTTP 404 với body rỗng (0 byte) → trình duyệt hiện trang trắng; trên mobile bố cục 980px do không có thẻ viewport.

**Case:** `DEV-AUDIT-CD-011` · **Bằng chứng:** `reports/audit-congduc-qc-20261209/shots/evidence/CD-404-blank.png`

**ADO:** Chưa log ADO

---

### L-37 · [Responsive / Tablet] Menu chính bị xuống 2 dòng ở viewport 800px — *(severity: Thấp)*

**Tái hiện:** Mở trang bất kỳ ở độ rộng `800×1280` (tablet dọc).

**Mong đợi:** Menu nằm gọn 1 dòng hoặc chuyển sang nút hamburger như ở 768px.

**Thực tế:** «Công khai thu chi» và «Liên hệ» rơi xuống dòng 2, căn lệch hai đầu.

**Case:** `DEV-AUDIT-CD-012` · **Bằng chứng:** `reports/audit-congduc-qc-20261209/shots/evidence/CD-tablet-nav-wrap.png`

**ADO:** Chưa log ADO

---

### L-38 · [Responsive / Mobile-Tablet] Vùng chạm (tap target) quá nhỏ (cao 15–20px) — *(severity: Thấp)*

**Tái hiện:** Mở trang ở viewport `390×844`, `360×740`, iPad, Tablet → kiểm tra link footer, breadcrumb, nhãn chuyên mục, «← Về trang chủ» ở `/login`.

**Mong đợi:** Vùng chạm tối thiểu ≥ 24px (WCAG 2.2), khuyến nghị 44–48px.

**Thực tế:** Link footer cao 18px, breadcrumb 19px, nhãn chuyên mục «LỄ HỘI» 15px, link top bar 16px (tablet), «← Về trang chủ» 16px.

**Case:** `DEV-AUDIT-CD-013` · **Bằng chứng:** `reports/audit-congduc-qc-20261209/shots/evidence/CD-mobile-tap-footer.png`, `CD-mobile-tap-breadcrumb.png`

**ADO:** Chưa log ADO

---

### L-39 · [Responsive / Mobile] Chữ quá nhỏ (10–11px) trên mobile — *(severity: Thấp)*

**Tái hiện:** Mở trang chủ `/` ở `360×740` / `390×844` → xem khối Bia lưu danh công đức và Bản đồ.

**Mong đợi:** Cỡ chữ nội dung ≥ 12px (khuyến nghị ≥ 14px).

**Thực tế:** «lượt công đức đã ghi nhận» 10px, địa chỉ người công đức 10,8px, nhãn «Tất cả» 10,4px, «Bản đồ đang cập nhật» 11px.

**Case:** `DEV-AUDIT-CD-014` · **Bằng chứng:** `reports/audit-congduc-qc-20261209/shots/evidence/CD-mobile-tiny-text.png`

**ADO:** Chưa log ADO

---

### L-40 · [Hiệu năng] Thời gian phản hồi máy chủ (TTFB) ~1s mỗi trang; ảnh banner nặng 813 KB — *(severity: Thấp)*

**Tái hiện:** Đo TTFB 3 lần cho 6 trang chính; đo tải trang chủ `/` bằng Chromium.

**Mong đợi:** TTFB < 600ms; trang chủ < 1 MB; ảnh hero nén tối ưu (≤ 200 KB) + responsive `srcset`.

**Thực tế:** TTFB 0,83–1,34s ở mọi trang; trang chủ 32 request ~1,4 MB, load ~2,6–3,3s; `merit-banner-1440.webp` 813 KB, `donor-board-frame.png` 254 KB.

**Case:** `DEV-AUDIT-CD-015` · **Bằng chứng:** `reports/audit-congduc-qc-20261209/shots/evidence/CD-perf.png`

**ADO:** Chưa log ADO

---

### L-41 · [Bảo mật / Cookie] Cookie antiforgery thiếu cờ Secure — *(severity: Thấp)*

**Tái hiện:** `curl -I https://congduc-qc.qchub.vn/login` → kiểm tra header `Set-Cookie`.

**Mong đợi:** Mọi cookie có đủ `Secure; HttpOnly; SameSite`.

**Thực tế:** `__orchantiforgery_…` có `HttpOnly`, `SameSite=Strict` nhưng thiếu `Secure`.

**Case:** `DEV-AUDIT-CD-016` · **Bằng chứng:** `reports/audit-congduc-qc-20261209/shots/evidence/CD-headers.png`

**ADO:** Chưa log ADO

---

### L-42 · [Bảo mật / HSTS] HSTS chỉ 30 ngày, thiếu includeSubDomains — *(severity: Thấp)*

**Tái hiện:** Kiểm tra header `Strict-Transport-Security` trên `https://congduc-qc.qchub.vn/`.

**Mong đợi:** `max-age >= 31536000; includeSubDomains` (sau khi sửa HTTPS toàn subdomain).

**Thực tế:** `strict-transport-security: max-age=2592000` (30 ngày).

**Case:** `DEV-AUDIT-CD-017` · **Bằng chứng:** `reports/audit-congduc-qc-20261209/shots/evidence/CD-headers.png`

**ADO:** Chưa log ADO

---

### L-43 · [SEO / Cấu trúc] Mọi trang cùng `<title>`, thiếu robots.txt/sitemap.xml/favicon.ico, một số trang không có H1 — *(severity: Thấp)*

**Tái hiện:** Mở `/robots.txt`, `/sitemap.xml`, `/favicon.ico`; kiểm tra `<title>` và thẻ `<h1>` các trang.

**Mong đợi:** Mỗi trang có `<title>` riêng và 1 thẻ `<h1>`; có `robots.txt`, `sitemap.xml`, `favicon.ico`.

**Thực tế:** `robots.txt`, `sitemap.xml`, `favicon.ico` đều 404; mọi trang (kể cả bài viết) cùng title «Công Đức QC»; `/cong-duc`, `/bang-vang`, `/cong-khai-thu-chi` không có `<h1>`.

**Case:** `DEV-AUDIT-CD-018` · **Bằng chứng:** `reports/audit-congduc-qc-20261209/shots/evidence/CD-seo.png`

**ADO:** Chưa log ADO

---

### L-44 · [Bảng vàng] Chứa dữ liệu test/trùng lặp; định dạng số không thống nhất — *(severity: Thấp)*

**Tái hiện:** Mở `/bang-vang` trang 1 và đối chiếu với trang chủ `/`.

**Mong đợi:** Dữ liệu thật, không trùng lặp; định dạng số thống nhất `vi-VN` ở mọi nơi.

**Thực tế:** 20.800 lượt (1.040 trang) cùng ngày 08/12/2026 với nhiều tên lặp lại ngay trang 1; trang chủ ghi «20.800», `/bang-vang` ghi «20800».

**Case:** `DEV-AUDIT-CD-019` · **Bằng chứng:** `reports/audit-congduc-qc-20261209/shots/evidence/CD-bangvang-duplicates.png`

**ADO:** Chưa log ADO

---

### L-45 · [Công đức trực tuyến / UI] Lặp tiêu đề «Công đức trực tuyến»; mức tiền gợi ý khác trang chủ — *(severity: Thấp)*

**Tái hiện:** Mở `/cong-duc` → so sánh tiêu đề và các nút mức tiền gợi ý với khối «Phát tâm công đức» trên trang chủ `/`.

**Mong đợi:** Một tiêu đề duy nhất; cùng bộ mức tiền gợi ý giữa trang chủ và `/cong-duc`.

**Thực tế:** Tiêu đề «Công đức trực tuyến» xuất hiện 2 lần (khối QR tĩnh + form); trang chủ có mức `50.000`, `/cong-duc` thì không.

**Case:** `DEV-AUDIT-CD-020` · **Bằng chứng:** `reports/audit-congduc-qc-20261209/shots/evidence/CD-congduc-duplicate-heading.png`

**ADO:** Chưa log ADO

---

### L-46 · [Bảo mật / TLS] Chứng chỉ *.qchub.vn hết hạn 15/01/2027 (còn ~37 ngày) — *(severity: Thông tin)*

**Tái hiện:** `openssl s_client -connect congduc-qc.qchub.vn:443`.

**Mong đợi:** Gia hạn trước hạn ≥ 30 ngày hoặc bật tự động gia hạn.

**Thực tế:** `notAfter=Jan 15 23:59:59 2027 GMT` (Sectigo DV R36). TLS 1.0/1.1 bị từ chối, TLS 1.2/1.3 OK.

**Case:** `DEV-AUDIT-CD-021` · **Bằng chứng:** `reports/audit-congduc-qc-20261209/shots/evidence/CD-tls-oidc.png`

**ADO:** Chưa log ADO

---

### L-47 · [Bảo mật / OIDC] OIDC discovery công khai hỗ trợ PKCE «plain»; cổng HTTP lộ «Server: Pingora» — *(severity: Thông tin)*

**Tái hiện:** Mở `/.well-known/openid-configuration` và chạy `curl -I http://congduc-qc.qchub.vn/`.

**Mong đợi:** Chỉ bật `code_challenge_method` là `S256`; ẩn header `Server` ở proxy.

**Thực tế:** `code_challenge_methods_supported: ["plain","S256"]`; HTTP 502 kèm header `Server: Pingora`.

**Case:** `DEV-AUDIT-CD-022` · **Bằng chứng:** `reports/audit-congduc-qc-20261209/shots/evidence/CD-tls-oidc.png`

**ADO:** Chưa log ADO

---

### L-48 · [Đăng nhập] Form đăng nhập không có kiểm tra phía client (gửi POST khi để trống) — *(severity: Thông tin)*

**Tái hiện:** Mở `/login`, để trống tất cả trường, bấm Đăng nhập (chặn POST ở trình duyệt).

**Mong đợi:** Báo lỗi «Vui lòng nhập…» ngay phía client trước khi gửi request.

**Thực tế:** Trình duyệt gửi `POST /Login` ngay; validate chỉ dựa vào server (`merit-login.js` có chuỗi «Vui lòng nhập mật khẩu.» nhưng không chặn submit).

**Case:** `DEV-AUDIT-CD-023` · **Liên quan:** L-02 (#9101)

**ADO:** Chưa log ADO

---

### L-49 · [Tiếp nhận công đức / Chọn điểm tiếp nhận] «Phiên làm việc của bạn» hiển thị sai giờ (chênh 7 tiếng) — *(severity: chỉnh trên ADO)*

**Tái hiện:** Màn Tiếp nhận công đức → Chọn điểm tiếp nhận → quan sát thời gian tại mục «Phiên làm việc của bạn».

**Mong đợi:** Thời gian hiển thị đúng theo múi giờ Việt Nam (UTC+7).

**Thực tế:** Hiển thị sai giờ, chênh 7 tiếng so với giờ thực tế (UTC vs UTC+7).

**Case:** `MANUAL-L-49` · **Chạy lại:** manual trên Product

**ADO:** #9135 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9135

---

### L-50 · [Quản trị / Quản lý thu] Khoản thu đã khóa — click Xem vẫn cho chọn/thay đổi số tiền — *(severity: chỉnh trên ADO)*

**Tái hiện:** Quản trị → Quản lý thu → mở Xem một khoản thu đã khóa → thử click chọn/thay đổi số tiền.

**Mong đợi:** Chỉ cho xem; tất cả trường và tùy chọn chọn số tiền phải disable, không cho click thay đổi.

**Thực tế:** Vẫn click chọn/thay đổi số tiền được (chỉ là không Lưu được).

**Case:** `MANUAL-L-50` · **Chạy lại:** manual trên Product · **Liên quan:** L-17 (#9116)

**ADO:** #9136 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9136

---

### L-51 · [Quản trị / Phiếu chi] Nhập nội dung chi, diễn giải chi tiết dài → Lưu & gửi duyệt báo lỗi 500 — *(severity: chỉnh trên ADO)*

**Tái hiện:** Quản trị → Tạo phiếu chi → nhập Nội dung chi, Diễn giải chi tiết dài → click «Lưu & gửi duyệt».

**Mong đợi:** Validate giới hạn độ dài ký tự rõ ràng trên form (không vượt quá giới hạn DB/server); với các trường textbox có validate số ký tự nên có bộ đếm ký tự. Lưu & gửi duyệt thành công, không báo lỗi 500.

**Thực tế:** Hệ thống báo lỗi 500.

**Case:** `MANUAL-L-51` · **Chạy lại:** manual trên Product

**ADO:** #9137 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9137

---

### L-52 · [Quản trị] Bộ lọc từ ngày – đến ngày cho phép chọn ngày bắt đầu > ngày kết thúc (Quản lý chi, Quản lý thu, Quản lý công đức) — *(severity: chỉnh trên ADO)*

**Tái hiện:** Mở Quản lý chi (`/Admin/Merit/CongDuc/Chi`), Quản lý thu (`/Admin/Merit/CongDuc/Thu`), Quản lý công đức (`/Admin/Merit/CongDuc/CongDuc`) → chọn Từ ngày `31/12/2026`, Đến ngày `29/11/2026` → bấm Lọc.

**Mong đợi:** Không cho phép chọn ngày bắt đầu > ngày kết thúc (ràng buộc `min`/`max` giữa 2 ô ngày hoặc validate + thông báo lỗi rõ ràng, chặn gửi yêu cầu lọc).

**Thực tế:** Cả 3 màn đều cho phép chọn và gửi lọc với `fromDate=2026-12-31` > `toDate=2026-11-29` mà không chặn hay báo lỗi.

**Case:** `MANUAL-L-52` · **Chạy lại:** manual + `probe-date-filters-20261209.json`

**ADO:** #9139 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9139

---

### L-53 · [Quản trị / Ghi nhận công đức] Trường «Ngày nhận» hiển thị giờ UTC và chi tiết tới giây/tích tắc — *(severity: chỉnh trên ADO)*

**Tái hiện:** Quản trị → Công đức → bấm «+ Ghi nhận công đức» → quan sát trường «Ngày nhận» (`#ReceivedAt`).

**Mong đợi:** Hiển thị đúng giờ Việt Nam (UTC+7), chỉ hiển thị giờ:phút (AM/PM), không hiển thị giây và tích tắc (mili giây).

**Thực tế:** Đổ giá trị theo giờ UTC (chênh 7 tiếng, vd `06:50` thay vì `13:50`) và chi tiết tới giây + mili giây (`2026-12-09T06:50:47.544`). Đã quét toàn bộ 19 màn Merit/CongDuc và các form Tạo/Thêm/Ghi nhận — chỉ màn này bị.

**Case:** `MANUAL-L-53` · **Chạy lại:** manual + `probe-datetime-inputs-20261209.json`

**ADO:** #9140 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9140

---

### L-54 · [Quản trị / UI] Cụm «Hiển thị số dòng / trang» đang đặt chung với bộ lọc thay vì đặt ở khu vực phân trang phía dưới (7 màn) — *(severity: chỉnh trên ADO)*

**Tái hiện:** Mở các màn danh sách trong Quản trị CongDuc → quan sát vị trí dropdown chọn số dòng/trang (`pageSize`).

**Mong đợi:** Cụm «Hiển thị số dòng / trang» đặt ở phía dưới bảng, đi cùng thanh phân trang — không đặt chung với bộ lọc phía trên.

**Thực tế:** 7 màn đang đặt chung với khu vực bộ lọc phía trên bảng: Quản lý công đức (`/Admin/Merit/CongDuc/CongDuc`), Bảng vàng công đức (`/Admin/Merit/CongDuc/BangVang`), Quản lý thu (`/Admin/Merit/CongDuc/Thu`), Quản lý chi (`/Admin/Merit/CongDuc/Chi`), Tài khoản nhận (`/Admin/Merit/CongDuc/TaiKhoan`), Loại hiện vật (`/Admin/Merit/CongDuc/HienVat`), Điểm tiếp nhận (`/Admin/Merit/CongDuc/DiemTiepNhan`).

**Case:** `MANUAL-L-54` · **Chạy lại:** manual + `probe-pagesize-position-20261209.json`

**ADO:** #9141 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9141

---

### L-55 · [Tin tức / Bình luận] Nhập sai mã CAPTCHA — thông báo lỗi không bôi đỏ — *(severity: chỉnh trên ADO)*

**Tái hiện:** Mở chi tiết bài tin tức → khu vực Bình luận → nhập sai mã CAPTCHA → gửi bình luận.

**Mong đợi:** Thông báo lỗi sai mã CAPTCHA (và/hoặc viền ô nhập) hiển thị màu đỏ theo đúng trạng thái lỗi.

**Thực tế:** Có hiển thị message lỗi nhưng không bôi đỏ.

**Case:** `MANUAL-L-55` · **Chạy lại:** manual trên Product

**ADO:** #9143 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9143

---

### L-56 · [Quản trị / Tạo mới Tin tức] Validation báo lỗi tiếng Anh và đánh dấu * trường bắt buộc không khớp — *(severity: chỉnh trên ADO)*

**Tái hiện:** Quản trị → Tạo mới Tin tức → không nhập gì → click Tạo tin → quan sát message lỗi và dấu `*` các trường Tiêu đề, Nội dung, Liên kết cố định.

**Mong đợi:** Thông báo lỗi tiếng Việt hoàn toàn; các trường bắt buộc (Tiêu đề, Nội dung, Chuyên mục...) có dấu `*`; trường «Liên kết cố định» bỏ dấu `*` nếu không bắt buộc (hoặc validate bắt buộc nếu có `*`).

**Thực tế:** Báo lỗi tiếng Anh «A value is required for Chuyên mục.»; nhãn «Tiêu đề» và «Nội dung» không có `*` nhưng lại bắt buộc; «Liên kết cố định» đánh `*` nhưng bỏ trống không báo lỗi.

**Case:** `MANUAL-L-56` · **Chạy lại:** manual trên Product

**ADO:** #9144 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9144

---

### L-57 · [Tin tức / Bình luận] Sau khi duyệt bình luận → mở xem bài viết bị lỗi 500 — *(severity: chỉnh trên ADO)*

**Tái hiện:** Gửi bình luận trên một bài viết (lúc chưa duyệt vẫn xem bài bình thường) → vào Quản trị duyệt bình luận → mở lại bài viết.

**Mong đợi:** Bài viết mở xem bình thường kèm bình luận đã duyệt, không lỗi server.

**Thực tế:** Mở xem bài viết sau khi duyệt bình luận bị lỗi 500.

**Mở rộng 2026-12-09 (smoke `results/smoke-tablet-mobile-500-2026-12-09`):** quét 11 bài trên `/tin-tuc` (trang 1–3) → 3 bài trả **HTTP 500** khi mở chi tiết, 8 bài còn lại 200:
- `/tin-tuc/chi-tiet/41spjx4zfc8ctzvey5vyyejndy` — Khai mạc Lễ hội chùa Tam Thanh – Tam Giáo xuân Bính Ngọ 2026
- `/tin-tuc/chi-tiet/492nnfzwa4mz7sx16y4bnd8jn8` — Thông báo: Bảo đảm an ninh trật tự phục vụ mùa lễ hội đầu xuân
- `/tin-tuc/chi-tiet/4v7mn2w71j479ztwwwh0w0rfdf` — Thông báo: Giờ mở cửa và quy định khi vào chiêm bái di tích

Chưa xác nhận 3 bài này có bình luận đã duyệt hay không — cần kiểm để khẳng định đúng nguyên nhân như L-57.

**Case:** `MANUAL-L-57` · **Chạy lại:** manual trên Product

**ADO:** #9145 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9145

---

### L-58 · [Quản trị / Quản lý công đức] Click dấu sao ở cột Bảng vàng làm reload toàn trang — *(severity: chỉnh trên ADO)*

**Tái hiện:** Quản trị → Quản lý công đức (`/Admin/Merit/CongDuc/CongDuc`) → click biểu tượng dấu sao ở cột «Bảng vàng».

**Mong đợi:** Cập nhật trạng thái dấu sao tại chỗ (AJAX/fetch), giữ nguyên vị trí cuộn và bộ lọc, không reload toàn trang.

**Thực tế:** Hệ thống reload lại toàn bộ trang.

**Case:** `MANUAL-L-58` · **Chạy lại:** manual trên Product

**ADO:** #9146 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9146

---

<!-- L-59 / ADO #9147 — ĐÓNG 2026-12-15: case gốc HienVat VERIFIED. Regression @1024 Thu/Chi/Điểm TN vẫn cắt = L-61 có sẵn (không reopen #9147). results/regression-rft-verified-20261215 -->

### L-60 · [Quản trị / Quản lý công đức] Lọc theo ngày biên (`toDate=9999-12-31`) trả lỗi 500 — *(severity: Cao)*

**Tái hiện:** Mở `/Admin/Merit/CongDuc/CongDuc?toDate=9999-12-31` (hoặc `?fromDate=0001-01-01&toDate=9999-12-31`) trên Product.

**Mong đợi:** Lọc thành công hoặc báo lỗi validate rõ ràng (vd «Ngày không hợp lệ»), không trả trang lỗi server.

**Thực tế:** Trả HTTP 500 — trang «Hệ thống đang gặp sự cố · Hệ thống Công đức số». Chỉ riêng màn Quản lý công đức bị; cùng tham số trên `Thu`, `Chi`, `BangVang`, `ThuChi`, `Dashboard`, `HomCongDuc`, `ChoNhapCongDuc`, `Kho`, `BaoCao`, `DoiSoatKet` đều không 500. `fromDate=0001-01-01` một mình không 500.

**Nghi ngờ nguyên nhân (chưa xác nhận từ code):** xử lý «đến hết ngày» (cộng ngày / đổi múi giờ) trên giá trị `9999-12-31` gây tràn kiểu `DateTime`.

**Case:** `QA-SMOKE-CD-20261209-01` · **Liên quan:** L-52 (bộ lọc ngày chưa validate) · **Chạy lại:** `curl -I "https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/CongDuc?toDate=9999-12-31"` (cần cookie admin) · **Bằng chứng:** `results/smoke-tablet-mobile-500-2026-12-09/phase3-deep-probe.json` (mục `date500s`)

**ADO:** Chưa log ADO

---

### L-61 · [Quản trị / Responsive iPad Pro 13] Bảng danh sách bị cắt — nút «Xóa», «Duyệt», «Mở khóa», «Sao chép liên kết» nằm ngoài màn hình; tiêu đề cột đè lên nhau (mở rộng L-59) — *(severity: Trung bình)*

**Recheck kèm regression #9147 2026-12-15:** Vẫn FAIL @1024 trên **Thu · Chi · Điểm tiếp nhận**. CongDuc + Bảng vàng PASS. Kho đo clip nút Xóa — xem `results/regression-rft-verified-20261215/evidence/9147-Kho.png`. L-59 (HienVat) đã đóng riêng.

**Tái hiện:** Mở trên iPad Pro 13 dọc (`1024×1366`) từng màn dưới đây → xem cuối các dòng trong bảng.
- Quản lý thu — `/Admin/Merit/CongDuc/Thu`
- Quản lý chi — `/Admin/Merit/CongDuc/Chi`
- Điểm tiếp nhận — `/Admin/Merit/CongDuc/DiemTiepNhan`
- Bảng vàng công đức — `/Admin/Merit/CongDuc/BangVang`

**Mong đợi:** Toàn bộ nút thao tác hiển thị và bấm được; cột không đè nhau; nếu bảng rộng thì có thanh cuộn ngang trong khung bảng.

**Thực tế:**
- **Thu:** nút «Xóa» nằm hoàn toàn ngoài màn hình (x 1082–1127 / viewport 1024); nút «Khóa» bị cắt nửa; tiêu đề «PHIẾU / NỘI DUNG» đè lên «QUỸ»; badge «Quỹ tiền mặt» đè lên mã phiếu.
- **Chi:** nút «Duyệt», «Mở khóa», «Xóa» bị cắt/mất hoàn toàn; tiêu đề «NỘI DUNG» đè lên «DANH MỤC»; badge danh mục đè lên nội dung chi.
- **Điểm tiếp nhận:** nút «Xóa» mất hoàn toàn; «Sao chép liên kết» bị cắt chữ («Sao chép l»).
- **Bảng vàng:** tiêu đề cột «HIỂN THỊ» bị cắt thành «HIỂN TH»; công tắc toggle sát/cắt mép phải (~4px).

Không thấy lỗi cùng kiểu ở: Quản lý công đức, Hòm công đức, Quỹ, Tài khoản nhận, Đối soát két, Chờ nhập từ công đức, Kho hiện vật, Kỳ tài chính, Cấu hình QR.

**Case:** `QA-SMOKE-CD-20261209-02` · **Cùng nguyên nhân khả nghi với:** L-59 (`Loại hiện vật`) — sidebar cố định + khung bảng không cuộn ngang ở 1024px · **Bằng chứng:** `results/smoke-tablet-mobile-500-2026-12-09/shots/ipadPro13P__quan-ly-thu.png`, `ipadPro13P__quan-ly-chi.png`, `ipadPro13P__iem-tiep-nhan.png`, `ipadPro13P__bang-vang-cong-uc.png`

**ADO:** Chưa log ADO

---

### L-62 · [Chung / Responsive 360px] Không thấy/không bấm được nút tài khoản (đăng xuất) trên thanh header Admin — *(severity: Cao)*

**Tái hiện:** Mở `/Admin/Merit/CongDuc/Dashboard` (hoặc bất kỳ màn Admin nào) trên màn 360×740 (Android) → nhìn góc phải thanh trên cùng.

**Mong đợi:** Nút tài khoản (avatar / dropdown đăng xuất) hiển thị đầy đủ trong màn hình và bấm được.

**Thực tế:** Cụm Ngôn ngữ «Tiếng Việt» + Cài đặt + Xem trang chiếm hết chiều ngang; nút `#navbarDropdown` nằm ở x 355–387 (viewport 360) → bị cắt 27px, avatar không thấy. Gặp trên các màn Admin đã quét (Tổng quan, Quản lý công đức, Hòm công đức, Bảng vàng, Thu, Chi, Quỹ, Tài khoản nhận, Đối soát két, Hiện vật, Điểm tiếp nhận, Cấu hình QR, Nội dung, ...). Trên 390×844 không thấy lỗi này.

**Ảnh hưởng:** Trên điện thoại 360px không thể đăng xuất qua menu tài khoản (liên quan L-24).

**Case:** `QA-SMOKE-CD-20261209-03` · **Liên quan:** L-24 (#9132) · **Bằng chứng:** `results/smoke-tablet-mobile-500-2026-12-09/shots/android360__tong-quan-cong-uc.png`

**ADO:** Chưa log ADO

---

### L-63 · [Đăng nhập / Mobile] Trang `/Login` trên mobile: tiêu đề «Log in» bằng tiếng Anh, sát/đè mép banner — *(severity: Thấp)*

**Tái hiện:** Mở `https://congduc-qc.qchub.vn/Login` trên 390×844 → nhìn tiêu đề phía trên form.

**Mong đợi:** Tiêu đề tiếng Việt (vd «Đăng nhập quản trị») hiển thị đầy đủ, không bị banner che.

**Thực tế:** Tiêu đề hiển thị «Log in» (tiếng Anh) nằm sát mép dưới của banner ảnh, phần trên chữ bị đè. Đây là cùng vị trí với L-00.

**Lưu ý đối chiếu:** `results/run-full-2026-12-09/RESULT.md` ghi AUTH_02 PASS (title top=222px, không bị che) — kết quả mâu thuẫn với ảnh chụp lần này. Cần QA chụp lại trên thiết bị thật trước khi đóng L-00.

**Case:** `QA-SMOKE-CD-20261209-04` · **Liên quan:** L-00 (#9096), L-02 (#9101) · **Bằng chứng:** `results/smoke-tablet-mobile-500-2026-12-09/shots/iphone390__login.png`

**ADO:** Chưa log ADO

---

### L-64 · [Quản trị / Nội dung] Badge metadata trong danh sách Nội dung bị cắt chữ trên iPad 1024px — *(severity: Thấp)*

**Tái hiện:** Quản trị → Các mục Nội dung (`/Admin/Contents/ContentItems`) trên 1024×1366 → xem cột badge loại nội dung / trạng thái / thời gian / tác giả.

**Mong đợi:** Badge hiển thị đủ chữ hoặc xuống dòng gọn.

**Thực tế:** Badge bị bóp còn ~37px trong khi nội dung rộng 61–100px → chữ «NewsArticle», «Đã phát hành», «Bản nháp», «1 ngày trước», «admin» bị cắt.

**Case:** `QA-SMOKE-CD-20261209-05` · **Bằng chứng:** `results/smoke-tablet-mobile-500-2026-12-09/shots/ipadPro13P__cac-muc-noi-dung.png`

**ADO:** Chưa log ADO

---

### L-65 · [Quản trị / Menu] Mở hết dropdown của menu không scroll được hết xuống dưới, bị che mất mục «Cài đặt» — *(severity: chỉnh trên ADO)*

**Tái hiện:** Đăng nhập trang Quản trị → mở hết các dropdown của menu bên trái → cuộn (scroll) xuống cuối menu.

**Mong đợi:** Scroll được hết xuống dưới cùng, hiển thị đầy đủ và bấm được mục «Cài đặt».

**Thực tế:** Khi mở hết dropdown của menu thì không scroll được hết xuống dưới, mục «Cài đặt» bị che mất.

**Case:** `MANUAL-L-65` · **Chạy lại:** manual trên Product

**ADO:** #9156 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9156

---

### L-66 · [Quản trị / Header] Đổi nút «Visit site» góc trên phải thành icon trái đất kèm tooltip «Trang công khai» — *(severity: chỉnh trên ADO)*

**Tái hiện:** Đăng nhập trang Quản trị → quan sát nút «Visit site» ở góc trên cùng bên phải thanh header.

**Mong đợi:** Hiển thị icon trái đất (globe); khi hover chuột vào hiển thị tooltip «Trang công khai».

**Thực tế:** Hiện đang hiển thị nút chữ tiếng Anh «Visit site» (chưa dùng icon trái đất và tooltip «Trang công khai»).

**Case:** `MANUAL-L-66` · **Chạy lại:** manual trên Product

**ADO:** #9157 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9157

---

### L-67 · [Quản trị / Menu / Đa ngôn ngữ] Đổi ngôn ngữ sang tiếng Anh nhưng các menu vẫn giữ tiếng Việt — *(severity: chỉnh trên ADO)*

**Tái hiện:** Đăng nhập trang Quản trị → đổi ngôn ngữ hệ thống sang tiếng Anh (English) → quan sát các mục menu.

**Mong đợi:** Các mục menu chuyển sang hiển thị tiếng Anh tương ứng với ngôn ngữ đã chọn.

**Thực tế:** Khi đổi sang tiếng Anh, các mục menu vẫn giữ nguyên tiếng Việt.

**Case:** `MANUAL-L-67` · **Chạy lại:** manual trên Product

**ADO:** #9158 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9158

---

### L-68 · [Quản trị / Menu / Responsive Tablet] Màn hình tablet ngang bị che mất 2 tab «Di tích» và «Cổng thông tin» — *(severity: chỉnh trên ADO)*

**Tái hiện:** Đăng nhập trang Quản trị trên kích thước màn hình tablet ngang → quan sát 2 tab «Di tích» và «Cổng thông tin» trên menu quản trị.

**Mong đợi:** 2 tab «Di tích» và «Cổng thông tin» hiển thị đầy đủ, không bị che khuất và bấm chọn được bình thường.

**Thực tế:** Khi ở kích thước ngang màn hình tablet, 2 nút tab «Di tích» và «Cổng thông tin» trên menu quản trị bị che mất.

**Case:** `MANUAL-L-68` · **Chạy lại:** manual trên Product (tablet ngang)

**ADO:** #9159 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9159

---

### L-69 · [Quản trị / Ghi nhận công đức] Chọn số tiền, không nhập trường nào → Lưu & cấp phiếu hiển thị cảnh báo ở cả Địa chỉ, SĐT, Email — *(severity: chỉnh trên ADO)*

**Tái hiện:** Trang Quản trị → Quản lý công đức (`/Admin/Merit/CongDuc/CongDuc`) → click «Ghi nhận công đức» → chọn số tiền, không nhập trường thông tin nào → click «Lưu & cấp phiếu».

**Mong đợi:** Chỉ hiển thị cảnh báo bắt buộc ở trường «Họ tên».

**Thực tế:** Hiển thị cảnh báo ở cả Địa chỉ, SĐT, Email.

**Case:** `MANUAL-L-69` · **Chạy lại:** manual trên Product

**ADO:** #9163 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9163

---

### L-70 · [Quản trị / Ghi nhận công đức] Không nhập số tiền, chỉ nhập Họ tên vẫn cho phép lưu với số tiền = 0 VNĐ — *(severity: chỉnh trên ADO)*

**Tái hiện:** Trang Quản trị → Quản lý công đức (`/Admin/Merit/CongDuc/CongDuc`) → click «Ghi nhận công đức» → không nhập/chọn số tiền, chỉ nhập «Họ tên» → click «Lưu & cấp phiếu».

**Mong đợi:** Không cho phép lưu khi chưa nhập số tiền (hoặc số tiền = 0); yêu cầu nhập số tiền công đức hợp lệ (> 0).

**Thực tế:** Hệ thống cho phép lưu với số tiền công đức = 0 VNĐ.

**Case:** `MANUAL-L-70` · **Chạy lại:** manual trên Product

**ADO:** #9164 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9164

---

### L-71 · [Quản trị / Tổng quan công đức] Bảng công đức 6 tháng gần nhất — các cột Tiền mặt, Chuyển khoản, Hiện vật quá sát nhau khiến số liệu đè lên nhau — *(severity: chỉnh trên ADO)*

**Tái hiện:** Trang Quản trị → Tổng quan công đức (`/Admin/Merit/CongDuc/Dashboard`) → quan sát bảng «Công đức 6 tháng gần nhất» tại các cột Tiền mặt, Chuyển khoản, Hiện vật.

**Mong đợi:** Khoảng cách giữa các cột Tiền mặt, Chuyển khoản, Hiện vật hợp lý; số liệu hiển thị rõ ràng, không chồng/đè lên nhau.

**Thực tế:** Các cột Tiền mặt, Chuyển khoản, Hiện vật đặt quá gần nhau khiến số liệu của cột trước đè sang cột kế tiếp.

**Case:** `MANUAL-L-71` · **Chạy lại:** manual trên Product

**ADO:** #9165 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9165

---

### L-72 · [Tin tức / Bình luận] Bỏ trống trường bắt buộc hiện thông báo tiếng Anh — *(severity: chỉnh trên ADO)*

**Tái hiện:** Mở chi tiết một bài viết trên cổng UAT Đền Kỳ Cùng → để trống Nội dung bình luận, Email hoặc CAPTCHA → bấm Gửi bình luận.

**Mong đợi:** Chặn gửi bình luận và hiển thị thông báo lỗi tiếng Việt rõ ràng tại từng trường.

**Thực tế:** Form không gửi. Trình duyệt hiện «Please fill out this field.» bằng tiếng Anh trên trường Email. Không có thông báo tiếng Việt tại từng trường.

**Case:** `TN_12` · **Chạy lại:** 2026-12-11 trên UAT `https://congduclangson.ddns.net/denkycung`

**ADO:** #9197 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9197

---

### L-73 · [Host Admin / Dropdown tài khoản] Hai mục cùng nhãn «Cài đặt tài khoản» — *(severity: chỉnh trên ADO)*

**Recheck 2026-12-15 (Ready For Test · assign Phuong):** **REOPEN** — chứng nhân Admin PASS; case `HT_02` FAIL **3/3**. Vẫn 2 mục «Cài đặt tài khoản», không có nhãn «Đổi mật khẩu» (giống triệu chứng gốc). Bằng chứng: `results/verify-rft-phuong-20261215/evidence/HT_02-run*.png`.

**Tái hiện:** Đăng nhập Host `/admin` bằng alias `host_admin` → mở dropdown tài khoản góc trên phải → đọc nhãn hai mục và mở trang đích.

**Mong đợi:** Hai mục có hai nhãn khác nhau: «Cài đặt tài khoản» và «Đổi mật khẩu». Mỗi mục mở đúng trang đích.

**Thực tế:** Hai mục cùng nhãn «Cài đặt tài khoản». Mục đầu mở `/Admin/Users/Edit` HTTP 200. Mục sau mở trang Change Password HTTP 200. Không có nhãn «Đổi mật khẩu».

**Case:** `HT_02` · **Chạy lại:** `results/verify-rft-phuong-20261215/verify-phuong-rft.mjs`

**ADO:** #9198 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9198

---

### L-74 · [Quản trị / Đa ngôn ngữ] Còn sót nút và nhãn tiếng Anh trên UI tiếng Việt — *(Severity: Trung bình)*

**Tái hiện:** Đăng nhập Quản trị Product QC (UI Tiếng Việt) → mở Người dùng, Tính năng, Tạo/Clone Vai trò, menu theme header.

**Mong đợi:** Toàn bộ nhãn/nút/thông báo tiếng Việt có dấu.

**Thực tế:** Còn sót nhiều chuỗi tiếng Anh: «Change password», «Disable», «Filter by role», «View», «item», «Showing … features», Visibility/Status, «Name»/«Description», «Clone … Role», «Search permissions», theme «Auto/Light/Dark», «Signed in as …», v.v.

**Case:** `MANUAL-20261215-EN` · **Chạy lại:** mobile viewport iPhone · Product `congduc-qc.qchub.vn` · **Bằng chứng:** `defects/evidence/20261215-bug-word/` (A/B/C/D/G-theme)

**ADO:** #9221 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9221 · Assign: Tuan Huy · Priority **2** · Cập nhật ảnh 2026-12-15

---

### L-75 · [Quản trị / Người dùng] Form Thêm người dùng — danh sách vai trò 1 cột dài trên mobile — *(Severity: Thấp)*

**Tái hiện:** Mobile → Người dùng → Thêm người dùng → cuộn khối Vai trò.

**Mong đợi:** Vai trò bố cục nhiều cột/lưới; nút thao tác dễ với tới.

**Thực tế:** Danh sách vai trò xếp một cột dọc rất dài, form khó dùng trên điện thoại.

**Case:** `MANUAL-20261215-F` · **Bằng chứng:** `defects/evidence/20261215-bug-word/F-add-user-roles-*.png`

**ADO:** #9260 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9260 · Assign: Tuan Huy · Priority **3**

---

### L-76 · [Quản trị / Header / Mobile] Menu theme Auto/Light/Dark tiếng Anh; dropdown che thao tác — *(Severity: Trung bình)*

**Tái hiện:** Mobile Admin → bấm icon theme trên header; thử bấm nút bên dưới khi dropdown đang mở.

**Mong đợi:** Nhãn theme tiếng Việt; dropdown không che thao tác.

**Thực tế:** Menu hiện «Auto / Light / Dark»; dropdown theme có thể chặn click nút phía dưới. Liên quan #9221 và L-62.

**Case:** `MANUAL-20261215-G` · **Bằng chứng:** `defects/evidence/20261215-bug-word/G-*.png`

**ADO:** #9261 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9261 · Assign: Tuan Huy · Priority **2**

---

### L-77 · [Trang công khai / Công khai thu–chi] Mũi tên chọn Kỳ nằm ngoài ô dropdown — *(Severity: Thấp)*

**Tái hiện:** Mở `/cong-khai-thu-chi` trên mobile → quan sát ô «Kỳ» và mũi tên.

**Mong đợi:** Mũi tên nằm trong/ô sát mép phải control chọn Kỳ.

**Thực tế:** `select` ~224px nhưng ::after của wrapper `.dt-transparency-preview__picker` đặt theo wrapper rộng hơn → mũi tên lệch ra ngoài ô.

**Case:** `MANUAL-20261215-H` · **Bằng chứng:** `defects/evidence/20261215-bug-word/H-thuchi-*.png`

**ADO:** #9262 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9262 · Assign: Tuan Huy · Priority **3**

---

### L-78 · [Chung / Date picker] Placeholder/ô ngày `dd/mm/yyyy` hoặc `mm/dd/yyyy` trên UI tiếng Việt — *(Severity: Trung bình)*

**Tái hiện:** Bảng vàng `/bang-vang` → bộ lọc «Từ ngày» / «Đến ngày».

**Mong đợi:** Định dạng ngày phù hợp locale tiếng Việt, không lộ placeholder kiểu `dd/mm/yyyy` lẫn Anh.

**Thực tế:** Placeholder `dd/mm/yyyy` trên overlay của input date (Product QC 2026-12-15). Ticket gốc #9237 (RFT) — đã gắn thêm ảnh tự chụp.

**Case:** `MANUAL-20261215-E` · **Bằng chứng:** `defects/evidence/20261215-bug-word/E-bangvang-date-placeholder.png` · **Liên quan:** #9237

**ADO:** #9237 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9237 · Assign: Tuan Huy · Priority **2** · Cập nhật ảnh 2026-12-15

---

### L-83 · [Quản trị / Quản lý công đức] Bản ghi ẩn danh vẫn cho tích ngôi sao lên Bảng vàng

**Recheck 2026-12-15 (RFT · Phuong):** **VERIFIED** case gốc — ngôi sao trên dòng Ẩn danh disabled PASS **3/3**.  
**Regression 2026-12-15 (tất cả vòng):** chưa đủ để đóng — `REG_star_non_anon` **BLOCKED** (không bắt được control ngôi sao trên dòng không ẩn danh). **Giữ mục.** Evidence: `results/verify-rft-phuong-20261215/` · `results/regression-rft-verified-20261215/`.

**Case:** `MANUAL-L-83` · **ADO:** [#9196](https://dev.azure.com/bpn25106/Portal/_workitems/edit/9196)

---

### L-84 · [Quản trị / UI] Popup confirm trình duyệt thay modal hệ thống (6 màn)

**Recheck 2026-12-15 (RFT · Phuong):** **REOPEN** — DOM vẫn còn `confirm()` native trên Chi/Thu/Kho/… FAIL **3/3** (giống gốc). Evidence: `results/verify-rft-phuong-20261215/` · scan L84.

**Case:** `MANUAL-L-84` · **ADO:** [#9209](https://dev.azure.com/bpn25106/Portal/_workitems/edit/9209)

---

<!-- L-85 / ADO #9211 — ĐÓNG 2026-12-15: VERIFIED + regression filter SẠCH (PaymentEvents/CongDuc/Thu/Chi + click Lọc). results/regression-rft-verified-20261215 -->

### L-86 · [Quản trị / UX] Checkbox chọn dòng / Chọn tất cả trên danh sách

**Recheck 2026-12-15 (RFT · Phuong):** **REOPEN — fix dở.** Quản lý công đức đã có checkbox; **Thu/Chi vẫn 0** checkbox hàng loạt FAIL **3/3**. Evidence: `…/L86-Thu-run*.png`.

**Case:** `MANUAL-L-86` · **ADO:** [#9214](https://dev.azure.com/bpn25106/Portal/_workitems/edit/9214)

---

<!-- L-97 / ADO #9226 — ĐÓNG 2026-12-15: VERIFIED + regression logo SẠCH (admin/public/login/host). results/regression-rft-verified-20261215 -->

### L-107 · [Màn khách] Sau CK thành công — thiếu thông tin khách / lệch CTV

**Recheck 2026-12-15 (RFT · Phuong):** **BLOCKED** — chưa đo được trạng thái sau CK thành công (thiếu mock Pay/QR hoàn tất). Evidence: `…/L107-*-run*.png`.

**Case:** `MANUAL-L-107` · **ADO:** [#9238](https://dev.azure.com/bpn25106/Portal/_workitems/edit/9238)

---

### L-116 · [Admin / Email] Trang Email bị chặn (/Admin/OrchardCore.Email/EmailBlocked) trả 404 — *(Severity: Cao)*

**Tái hiện:** Đăng nhập `host_admin_qc` Product QC → mở `/Admin/OrchardCore.Email/EmailBlocked`.

**Mong đợi:** Màn Email bị chặn mở thành công (HTTP 200), thao tác được.

**Thực tế:** HTTP 404.

**Case:** `EMAIL_02` (+ EMAIL_03→07) · **Chạy lại:** deep UAT 2026-12-15 · **Bằng chứng:** `results/run-w4-deep-uat-2026-12-15/evidence/W4_CTT-Email-bi-chan_EMAIL_02.png`

**ADO:** #9274 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9274 · Assign: Tuan Huy

---

### L-117 · [Admin / Menu] /Admin/Navigation trả 404 — *(Severity: Cao)*

**Tái hiện:** Đăng nhập `host_admin_qc` → mở `/Admin/Navigation`.

**Mong đợi:** Màn quản lý menu/Navigation mở thành công.

**Thực tế:** HTTP 404.

**Case:** `MENU_07` (+ MENU_08→10) · **Chạy lại:** deep UAT 2026-12-15 · **Bằng chứng:** `results/run-w5-deep-uat-2026-12-15/evidence/W5_CTT-Menu_MENU_07.png`

**ADO:** #9275 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9275 · Assign: Tuan Huy

---

### L-118 · [Admin / Workflow] /Admin/Workflows/Types trả 404 — *(Severity: Cao)*

**Tái hiện:** Đăng nhập `host_admin_qc` → mở `/Admin/Workflows/Types`.

**Mong đợi:** Màn cấu hình loại quy trình biên tập mở thành công.

**Thực tế:** HTTP 404.

**Case:** `QTBT_03` (+ CTT_07/08, QTBT_04→08) · **Chạy lại:** deep UAT 2026-12-15 · **Bằng chứng:** `results/run-w5-deep-uat-2026-12-15/evidence/W5_CTT-Quy-trinh-bien-tap_QTBT_03.png`

**ADO:** #9276 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9276 · Assign: Tuan Huy

---

### L-119 · [Admin / Workflow] /Admin/Workflows trả 404 — *(Severity: Cao)*

**Tái hiện:** Đăng nhập `host_admin_qc` → mở `/Admin/Workflows`.

**Mong đợi:** Màn danh sách workflow biên tập mở thành công.

**Thực tế:** HTTP 404.

**Case:** `DSBT_03` (+ CTT_09/10, DSBT_04→07) · **Chạy lại:** deep UAT 2026-12-15 · **Bằng chứng:** `results/run-w5-deep-uat-2026-12-15/evidence/W5_CTT-Danh-sach-bien-tap_DSBT_03.png`

**ADO:** #9277 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9277 · Assign: Tuan Huy

---

### L-120 · [Admin / Deployment] /Admin/Deployment trả 404 — *(Severity: Cao)*

**Tái hiện:** Đăng nhập `host_admin_qc` → mở `/Admin/Deployment`.

**Mong đợi:** Màn đồng bộ/deployment nội dung mở thành công.

**Thực tế:** HTTP 404.

**Case:** `CTT_19` (+ CTT_20, CTT_52→55) · **Chạy lại:** deep UAT 2026-12-15 · **Bằng chứng:** `results/run-w5-deep-uat-2026-12-15/evidence/W5_CTT-Dong-bo-noi-dung_CTT_19.png`

**ADO:** #9278 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9278 · Assign: Tuan Huy

---

### L-121 · [Admin / Phân quyền] host_admin_qc bị AccessDenied tại /Admin/Roles/Index — *(Severity: Cao)*

**Tái hiện:** Đăng nhập `host_admin_qc` → mở `/Admin/Roles/Index`.

**Mong đợi:** Host admin vào được trang Vai trò và thao tác phân quyền.

**Thực tế:** AccessDenied (HTTP ≈200), heading «Công đức».

**Case:** `PQA_50` (+ CTT_51, PT_10, PQA_03) · **Chạy lại:** deep UAT 2026-12-15 · **Bằng chứng:** `results/run-w6-deep-uat-2026-12-15/evidence/W6_Phan-quyen-Va-Audit_PQA_50.png`

**ADO:** #9279 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9279 · Assign: Tuan Huy

---

### L-122 · [Tiếp nhận công đức / CAPTCHA] Không hiển thị thời gian chờ khi vượt giới hạn lấy mã xác nhận — *(severity: chỉnh trên ADO)*

**Tái hiện:**
1. Truy cập màn hình Tiếp nhận công đức.
2. Click nút «Lấy mã mới» liên tục khoảng 13 lần.
3. Tiếp tục click nút lấy mã khi đã vượt giới hạn.
4. Quan sát thông báo trên giao diện.

**Mong đợi:** Hệ thống vẫn có thể giới hạn tần suất yêu cầu CAPTCHA để đảm bảo bảo mật. Khi vượt giới hạn, hiển thị thông báo rõ ràng về thời gian chờ. Có thể hiển thị countdown và tự động mở lại chức năng lấy mã khi hết thời gian giới hạn.

**Thực tế:** Hệ thống chặn yêu cầu lấy CAPTCHA mới sau khoảng 13 lần thao tác. API trả về `429 Too Many Requests`. Không có thông báo cụ thể về thời gian cần chờ để được phép lấy mã mới. Người dùng không biết khi nào có thể tiếp tục thao tác.

**Case:** `MANUAL-L-122` · **Chạy lại:** manual trên Staging · **Bằng chứng:** chưa đính ảnh (QA mô tả tay 2026-12-21)

**ADO:** #9380 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9380

---

### L-123 · [Trang chủ / Bảng vàng công đức] Chọn Danh nghĩa «Tổ chức» chưa bấm Áp dụng, đổi 50 dòng/trang thì bộ lọc tự áp dụng — *(severity: chỉnh trên ADO)*

**Tái hiện:**
1. Mở Trang chủ → Bảng vàng công đức.
2. Chọn Danh nghĩa «Tổ chức» (tương tự với các bộ lọc khác).
3. Không bấm Áp dụng.
4. Chọn hiển thị 50 dòng / 1 trang.
5. Quan sát danh sách và trạng thái bộ lọc.

**Mong đợi:** Bộ lọc chỉ áp dụng khi bấm Áp dụng. Đổi số dòng mỗi trang không được tự áp dụng bộ lọc chưa xác nhận.

**Thực tế:** Chọn Danh nghĩa «Tổ chức» (và các bộ lọc khác tương tự) nhưng chưa bấm Áp dụng. Khi chọn hiển thị 50 dòng / 1 trang, hệ thống tự áp dụng bộ lọc.

**Case:** `MANUAL-L-123` · **Chạy lại:** manual trên Staging · **Bằng chứng:** chưa đính ảnh (QA mô tả tay 2026-12-21)

**ADO:** #9381 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9381

---

### L-124 · [Trang chủ / Bảng vàng công đức] Hiển thị 50 dòng/trang — địa chỉ dài phải cuộn ngang, danh sách dài cuộn cả trang — *(severity: chỉnh trên ADO)*

**Tái hiện:**
1. Mở Trang chủ → Bảng vàng công đức.
2. Chọn hiển thị 50 dòng / trang.
3. Quan sát các dòng có địa chỉ dài.
4. Thử xem cột «Ngày ghi nhận».
5. Khi danh sách dài, quan sát cách cuộn trang / danh sách.

**Mong đợi:** Địa chỉ dài xuống dòng để không cần cuộn ngang xem cột «Ngày ghi nhận». Khi danh sách dài, cuộn dọc trong danh sách, không cuộn cả trang.

**Thực tế:** Khi chọn hiển thị 50 dòng / trang, nếu địa chỉ dài quá thì phải cuộn ngang mới xem được cột «Ngày ghi nhận». Khi danh sách dài, đang cuộn cả trang thay vì cuộn dọc trong danh sách.

**Case:** `MANUAL-L-124` · **Chạy lại:** manual trên Staging · **Bằng chứng:** chưa đính ảnh (QA mô tả tay 2026-12-21)

**ADO:** #9382 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9382

---

### L-125 · [Trang công khai / Công đức trực tuyến] Popup — nút «Đổi mã» chưa đẹp, cần đổi thành «Lấy mã mới» — *(severity: chỉnh trên ADO)*

**Tái hiện:**
1. Mở trang công khai.
2. Click «Công đức ngay».
3. Click «Công đức trực tuyến».
4. Trong popup «Công đức trực tuyến», quan sát nút đổi mã CAPTCHA.

**Mong đợi:** Đổi nút thành «Lấy mã mới», UI giống ảnh mẫu QA đính kèm.

**Thực tế:** Trong popup «Công đức trực tuyến», nút đổi mã CAPTCHA đang hiện nhãn kiểu «Đổi mã» và UI chưa đẹp / chưa thống nhất.

**Case:** `MANUAL-L-125` · **Chạy lại:** manual trên Staging · **Bằng chứng:** chưa đính ảnh — QA báo sẽ gửi ảnh UI mẫu «Lấy mã mới» (2026-12-21)

**ADO:** #9384 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9384

---

### L-126 · [Công đức trực tuyến / Thông tin chuyển khoản] Nội dung chuyển khoản thừa «[Họ và tên]», chỉ cần mã công đức — *(severity: chỉnh trên ADO)*

**Tái hiện:**
1. Mở Công đức trực tuyến.
2. Vào phần Thông tin chuyển khoản.
3. Quan sát trường Nội dung chuyển khoản.

**Mong đợi:** Nội dung chuyển khoản chỉ có mã công đức. Mã này tự động điền và không cho sửa.

**Thực tế:** Nội dung chuyển khoản đang thừa «[Họ và tên]». Trường này tự điền và không sửa được.

**Case:** `MANUAL-L-126` · **Chạy lại:** manual trên Staging · **Bằng chứng:** chưa đính ảnh (QA mô tả tay 2026-12-21)

**ADO:** #9386 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9386

---
