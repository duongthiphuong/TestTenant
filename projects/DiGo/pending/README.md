# Câu hỏi chưa ai chốt — DiGo («Thôn bản số»)

Chốt được rồi thì lấp `⚠` trong file đích ghi ở `Điền vào:`, chuyển sang `../decisions.md`, và
**xoá khỏi đây** — không để một vấn đề nằm ở cả hai chỗ (`K-03`).

Mã đánh số liên tục, **không dùng lại** kể cả khi câu cũ đã đóng.

**Đang treo: 15 câu — 4 câu CHẶN (Q-DIGO-01, Q-DIGO-02, Q-DIGO-03, Q-DIGO-10).**

Q-DIGO-08 … Q-DIGO-15 phát sinh sau khi đọc báo cáo đề xuất ngày 2026-08-20.

---

## 🔴 NHÓM CHẶN

### Q-DIGO-01 · Có đặc tả phần mềm thật không? (báo cáo đề xuất KHÔNG phải đặc tả)
- **Điền vào:** `README.md` §0 (bảng tài liệu) · §3 (bảng module) · §4 (các chỗ ⚠ trong sơ đồ luồng)
- **Phát sinh:** `docs/` có đúng **một file**: báo cáo Sở KH&CN trình UBND tỉnh xin chủ trương
- **Vấn đề:** báo cáo đó cho biết hệ thống *dự kiến* làm gì, nhưng **không có** màn hình, tên trường,
  quy tắc kiểm tra dữ liệu, tên trạng thái, thông báo lỗi, ma trận phân quyền. Cần một trong ba:
  - tài liệu đặc tả / mô tả chức năng của **nhà cung cấp** (sản phẩm có sẵn, xem Q-DIGO-08)
  - hướng dẫn sử dụng — kể cả bản cho cán bộ thôn cũng dùng được
  - hoặc một buổi demo hệ thống để tự dựng hiểu biết
- **Ảnh hưởng:** **chặn việc sinh test case chi tiết** (`K-05`). Hiện chỉ viết được checklist mức
  nhóm chức năng, không viết được bước và kỳ vọng.
- **Cần ai trả lời:** PO / BA / nhà cung cấp

---

### Q-DIGO-02 · Bao giờ server bật lại?
- **Điền vào:** `README.md` §6 — dòng `BASE_URL`
- **Phát sinh:** QA báo server đã tắt. Kiểm 2026-08-19: cả `https://` lẫn `http://` **không kết nối
  được sau 15 giây**, **DNS không phân giải** `digital-gov.ddns.net`.
- **Vấn đề:** bao giờ bật lại? Tắt tạm hay đổi hẳn địa chỉ? Dùng `ddns.net` nghĩa là **IP có thể
  đổi** — địa chỉ này còn đúng khi bật lại không?
- **Ảnh hưởng:** chặn mọi việc chạm vào hệ thống. Đọc tài liệu (Q-DIGO-01) làm song song được.
- **Cần ai trả lời:** Dev / DevOps

---

### Q-DIGO-03 · Cấp môi trường, có dữ liệu thật không, được mutate không?
- **Điền vào:** `README.md` §6 — các dòng `Cấp môi trường`, `Hệ khác cùng tồn tại`,
  `Được mutate dữ liệu`, `Có dữ liệu thật của người dùng`
- **Vấn đề:** `dev`, `staging`, `uat` hay `prod`? Được tạo/sửa/xoá không? Có mấy hệ cùng chạy?
- **Nặng thêm sau khi đọc tài liệu:** nếu hệ đã chạy thí điểm thì dữ liệu trong đó là **dân cư, hộ
  nghèo, đối tượng chính sách, phản ánh của người dân** — dữ liệu cá nhân nhạy cảm, không phải dữ
  liệu demo.
- **Ảnh hưởng:** chưa trả lời thì mặc định coi là có dữ liệu thật: cấm lane `security`, cấm case tải
  nặng, không xoá gì (`D-04`).
- **Cần ai trả lời:** PO / DevOps

---

### Q-DIGO-10 · Ứng dụng di động có trong phạm vi test không?
- **Điền vào:** `README.md` §6 — dòng `Ứng dụng di động`; và §11 gạch đầu dòng "Trọng tâm nghiệp vụ"
- **Phát sinh:** tài liệu §VI.1 nêu nền tảng gồm **web quản trị cho xã + app di động Android/iOS cho
  cán bộ thôn**. QA mới nhận **một URL web**.
- **Vấn đề:** đây là câu chặn vì **nhóm người dùng đông nhất chỉ dùng app**: cán bộ thôn — mà tài
  liệu gọi là "trung tâm phục vụ" của cả nền tảng — không đụng tới web. Cần biết:
  - app có trong phạm vi test không? Có bản cài (APK / TestFlight) không?
  - test trên thiết bị thật hay giả lập? Ai cấp thiết bị?
  - phiên bản Android tối thiểu — vì đối tượng dùng là **điện thoại phổ thông ở vùng cao**
- **Ảnh hưởng:** chỉ test web là bỏ sót phần lớn sản phẩm, và bỏ đúng phần rủi ro nhất (offline,
  định vị, ảnh/video, 5 nút chức năng lớn).
- **Cần ai trả lời:** PO / PM

---

## 🟡 NHÓM KHÔNG CHẶN

### Q-DIGO-04 · Vai trò và phân quyền — chỉ có admin thì không kiểm được gì
- **Điền vào:** `README.md` §2 — bảng vai trò, cột "Tài khoản test"
- **Phát sinh:** mới nhận **một** tài khoản `admin`; tài liệu chia **3 nhóm người dùng**, riêng nhóm
  cán bộ thôn có **5 chức danh** (trưởng thôn · bí thư chi bộ · ban công tác Mặt trận · công an viên ·
  y tế thôn bản)
- **Vấn đề:** 5 chức danh đó **có quyền khác nhau không**, hay chỉ khác nhãn? Ai được điền sổ tay
  địa bàn, ai được gửi thông báo tới dân, ai được xác nhận nhiệm vụ? Tài khoản `admin` đang có nằm ở
  nhóm nào — quản trị toàn tỉnh, hay công chức xã?
- **Xin thêm:** mỗi vai trò một tài khoản, và **2 tài khoản khác chủ sở hữu cùng vai trò** để kiểm
  truy cập chéo.
- **Ảnh hưởng:** một tài khoản admin thì mọi thao tác đều chạy được — không có gì để so.
- **Cần ai trả lời:** Dev / PO

---

### Q-DIGO-05 · DiGo có cùng nền tảng / cùng đơn vị triển khai với MTTQ không?
- **Điền vào:** `README.md` §6 — đoạn "Một điểm trùng hợp đáng hỏi"
- **Phát sinh:** DiGo và `projects/MTTQ` dùng **cùng khuôn tên miền** (`*.ddns.net`) và **cùng một
  mật khẩu admin**
- **Ảnh hưởng:** cùng nền tảng thì tái dùng được hiểu biết, bộ case cũ, cách dò selector từ
  `projects/MTTQ`. Không cùng thì **tuyệt đối không mượn** — đúng bài học đã dính ở MyMeeting.
- **Cần ai trả lời:** PO / Dev
- **Ghi chú bảo mật, không phải câu hỏi:** hai hệ khác nhau dùng chung một mật khẩu admin là thói
  quen nên bỏ. Nêu khi có dịp, không tự ý đổi.

---

### Q-DIGO-06 · Log bug của DiGo vào board nào?
- **Điền vào:** `README.md` §9; và `bug-routing.yml` — khoá `adoProject` của route `DiGo`
- **Phát sinh:** `bug-routing.yml` đang để `FILL_ME` (cố ý, để `log-bug` dừng lại hỏi)
- **Cần ai trả lời:** PM

---

### Q-DIGO-07 · Phạm vi test và lịch
- **Điền vào:** `README.md` §3 — bảng module
- **Vấn đề:** bao giờ bắt đầu, bao giờ phải xong, ai là đầu mối dev? Lộ trình trong báo cáo là
  **thí điểm tháng 9–11/2026**, đánh giá tháng 12/2026, nhân rộng từ 2027 — đợt test này rơi vào
  giai đoạn nào?
- **Cần ai trả lời:** PM

---

### Q-DIGO-08 · `digital-gov.ddns.net` là sản phẩm của ai — và ta test bản nào?
- **Điền vào:** `README.md` §0 — đoạn "Một chi tiết đáng lưu ý về nguồn gốc sản phẩm"
- **Phát sinh:** báo cáo §VI.2 ghi các phân hệ *"đều đã có sản phẩm hoàn chỉnh của doanh nghiệp công
  nghệ số trong nước, đang vận hành ổn định"*, triển khai *"chủ yếu là cài đặt, tùy biến"*
- **Vấn đề:**
  - hệ ở địa chỉ đó là sản phẩm sẵn có của nhà cung cấp nào, hay hệ viết mới?
  - ta test **bản gốc của nhà cung cấp** hay **bản đã tuỳ biến cho Lạng Sơn**?
  - nhà cung cấp có tài liệu, có bộ test của họ không — xin lại được thì đỡ dựng từ đầu
  - **nhóm chức năng 8 (trợ lý AI bóc băng biên bản)** có phải là [`projects/MyMeeting`](../../MyMeeting/README.md)
    không? Hai bên cùng nhà cung cấp chứ?
- **Ảnh hưởng:** quyết định kỳ vọng lấy từ đâu. Sản phẩm có sẵn thì **hệ thật là căn cứ**, báo cáo
  chỉ là mong muốn của tỉnh — và chênh lệch giữa hai bên chính là thứ phải báo cho khách.
- **Cần ai trả lời:** PO / PM

---

### Q-DIGO-09 · Thí điểm gồm nhóm chức năng nào trong 8 nhóm?
- **Điền vào:** `README.md` §3 — bảng module, cột "Trong phạm vi test" cho cả 8 dòng
- **Phát sinh:** báo cáo chia 7 nhóm mức cơ bản + 1 nhóm nâng cao tuỳ chọn; không nói giai đoạn thí
  điểm bật những nhóm nào
- **Vấn đề:** thí điểm chạy đủ 7 nhóm cơ bản hay chỉ vài nhóm? Nhóm 8 (AI) có bật ở xã thí điểm
  không? Nhóm 4 (giao ban trực tuyến) và nhóm 5 (bản đồ) là nặng nhất — có trong đợt này không?
- **Ảnh hưởng:** 8 nhóm là **8 khối lượng công việc rất khác nhau**. Không chốt thì hoặc test thừa,
  hoặc bỏ sót rồi khách hỏi.
- **Cần ai trả lời:** PO

---

### Q-DIGO-11 · Các tích hợp bên ngoài — cái nào trong phạm vi, có môi trường thử không?
- **Điền vào:** `README.md` §4.5 — ghi chú dưới sơ đồ luồng cảnh báo khẩn cấp
- **Phát sinh:** tài liệu nêu nền tảng nối ra **ít nhất 6 hệ bên ngoài**: SMS · Zalo OA · **loa
  truyền thanh của thôn** · bản đồ số · **VNeID** · **IOC tỉnh**
- **Vấn đề:** cái nào đã nối thật ở bản thí điểm? Có môi trường thử không, hay chỉ có thật? Gửi SMS
  thử có tốn tiền / có làm phiền người thật không? **Loa truyền thanh** thì test kiểu gì — có thiết
  bị giả lập không?
- **Ảnh hưởng:** riêng luồng cảnh báo khẩn (§4.5) chạm **4 kênh cùng lúc**. Không biết kênh nào thật
  kênh nào giả thì không kết luận được gì, mà lỡ bắn thật thì làm phiền người dân.
- **Cần ai trả lời:** Dev / PM

---

### Q-DIGO-12 · Chế độ offline test thế nào?
- **Điền vào:** `README.md` §11 — gạch đầu dòng "Chế độ offline"
- **Phát sinh:** offline là **chức năng nghiệp vụ cốt lõi** của nhóm 2 (báo cáo thôn → xã), sinh ra
  vì thôn vùng cao mất sóng: *"soạn báo cáo khi mất sóng, tự động gửi khi có kết nối"*
- **Vấn đề:** test bằng cách nào — bật chế độ máy bay trên thiết bị thật? Có công cụ giả lập mất
  sóng không? Dữ liệu soạn offline lưu ở đâu, giữ được bao lâu? **Soạn offline rồi cùng lúc có người
  khác sửa trên hệ thống thì ai thắng?** Mất sóng giữa lúc đang gửi thì sao — gửi trùng hay mất?
- **Ảnh hưởng:** không test được offline thì **không kết luận được gì về nhóm chức năng 2**, mà đó
  là nhóm quan trọng thứ hai của sản phẩm.
- **Cần ai trả lời:** Dev

---

### Q-DIGO-13 · Các con số trong báo cáo có phải tiêu chí nghiệm thu không?
- **Điền vào:** `README.md` §0 — đoạn "Bẫy nguy hiểm nhất"; và §11 gạch đầu dòng tương ứng
- **Phát sinh:** báo cáo có nhiều con số: chỉ đạo đến 100% thôn **"dưới 05 phút"** · báo cáo hiện
  trường gửi **"trong khoảng 01 phút"** · **"trên 90%"** thôn dùng thường xuyên · **"100%"** văn bản
  chỉ đạo gửi qua nền tảng · tổng hợp báo cáo 20–40 thôn **"trong ngày"**
- **Vấn đề:** đây là **mục tiêu chính sách trong tờ trình gửi UBND tỉnh**, hay là tiêu chí nghiệm thu
  phần mềm? Nếu là tiêu chí thì **đo bằng cách nào** — "dưới 5 phút" tính từ lúc nào đến lúc nào,
  đo trên bao nhiêu thôn, mạng thế nào?
- **Ảnh hưởng:** `K-01`. Chưa chốt thì QA **chỉ được báo số đo, không được chấm đạt/không đạt**.
  Đây là loại con số rất dễ bị biến thành assert rồi đẻ ra FAIL oan.
- **Cần ai trả lời:** PO — có thể phải hỏi lên Sở

---

### Q-DIGO-14 · Nhiều xã trên một hệ — cách ly dữ liệu kiểm thế nào?
- **Điền vào:** `README.md` §6 — dòng `Mô hình dữ liệu`
- **Phát sinh:** báo cáo §VII.1: *"Một hệ thống dùng chung cho 65 xã, phường; **mỗi xã một không gian
  dữ liệu riêng**; quản trị thống nhất toàn tỉnh"*
- **Vấn đề:** xã A có thấy được dữ liệu xã B không? Tài khoản cấp tỉnh thấy được tới đâu — tài liệu
  nói *"lãnh đạo tỉnh giám sát được đến tận thôn khi cần"*, vậy giới hạn ở đâu? Thôn thuộc xã A có
  thấy nhiệm vụ của thôn xã B không?
- **Cần để test:** **tài khoản ở ít nhất 2 xã khác nhau** — không có thì không kiểm được cách ly.
- **Ảnh hưởng:** đây là hệ của cơ quan nhà nước chứa dữ liệu dân cư; rò rỉ chéo giữa hai xã là lỗi
  nghiêm trọng, mà lại là loại lỗi **không tự lộ ra** nếu chỉ test bằng một tài khoản.
- **Cần ai trả lời:** Dev / PO

---

### Q-DIGO-15 · Chi tiết còn thiếu trong 5 luồng nghiệp vụ
- **Điền vào:** `README.md` §4.1 và §4.3 — các dòng ⚠ dưới sơ đồ
- **Phát sinh:** tài liệu mô tả 5 luồng theo bước, nhưng **không có nhánh rẽ và không có tên trạng thái**
- **Vấn đề, gom theo luồng:**
  - **Giao nhiệm vụ (§4.1):** tên trạng thái chính xác hiển thị trên giao diện là gì? Thôn **từ chối**
    nhiệm vụ được không? Xã **thu hồi / sửa** nhiệm vụ đã giao được không? Quá hạn thì trạng thái đổi
    thành gì? Ai đóng được nhiệm vụ?
  - **Báo cáo định kỳ (§4.2):** nộp muộn có chặn không? Nộp rồi sửa được không? Xã trả lại để sửa thì
    số liệu đã cộng dồn có tự trừ ra không?
  - **Sự cố hiện trường (§4.3):** danh mục loại vụ việc gồm những gì? Quy tắc "tự chuyển đến đúng
    công chức phụ trách" dựa trên gì? Ngưỡng "nghiêm trọng" là gì? Thời hạn xử lý bao lâu?
  - **Phản ánh của dân (§4.4):** trưởng thôn nhập thay thì ghi nhận ai là người phản ánh? Phản ánh
    trùng lặp xử lý sao?
- **Ảnh hưởng:** đây đúng là phần **không được đoán** (`K-01`). Mỗi câu bỏ trống là một nhóm case
  negative không viết được.
- **Cần ai trả lời:** BA / nhà cung cấp — phần lớn sẽ tự trả lời khi vào được hệ thật (Q-DIGO-02)
