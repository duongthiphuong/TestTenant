# Câu hỏi chưa ai chốt — HKG (Họp không giấy)

Chốt được rồi thì lấp `⚠` trong file đích ghi ở `Điền vào:`, chuyển sang `../decisions.md`, và
**xoá khỏi đây** — không để một vấn đề nằm ở cả hai chỗ (`K-03`).

Mã đánh số liên tục, **không dùng lại** kể cả khi câu cũ đã đóng.

---

### Q-HKG-01 · Tài khoản test cho 10 vai trò
- **Điền vào:** `README.md` §2 bảng vai trò, cột "Tài khoản test"; và §6 dòng "Tài khoản"
- **Phát sinh:** `Thao tác cho từng thành phần tham gia.xlsx` liệt kê 10 vai trò, chưa có tài khoản nào
- **Vấn đề:** cần tối thiểu 10 tài khoản, mỗi vai trò một cái. Riêng case ủy quyền và case xem
  tài liệu chéo cần **ít nhất 2 tài khoản khác chủ sở hữu trong cùng một đơn vị**, và **2 đơn vị
  khác nhau** để kiểm ủy quyền cấp đơn vị.
- **Ảnh hưởng:** **chặn toàn bộ** — không có tài khoản thì không case nào chạy được
- **Cần ai trả lời:** Dev / PO
- **Gửi kèm khi hỏi:** danh sách 10 vai trò ở `README.md` §2, và ghi rõ cần cả tài khoản có
  **quyền quản lý lịch đơn vị** (người duyệt phiên họp) — quyền này ở cấp hệ thống, không phải vai
  trò trong phiên họp, rất dễ bị bỏ sót khi cấp tài khoản.

---

### Q-HKG-02 · 5 mục «chưa ưu tiên» có trong phạm vi test không?
- **Điền vào:** `README.md` §3 bảng module — cột "Trong phạm vi" cho 5 dòng tương ứng
- **Phát sinh:** `Module Họp Không Giấy.xlsx`, các dòng ghi «chưa ưu tiên»
- **Vấn đề:** 5 chức năng sau chưa rõ còn trong phạm vi:
  - Điểm danh theo tọa độ (kinh độ/vĩ độ phòng họp)
  - Kết luận → Tạo công việc / văn bản đến / văn bản đi
  - Kết luận → Giao việc
  - Chat → Gửi biểu tượng cảm xúc
- **Ảnh hưởng:** ~5 use case. Không chốt thì hoặc test thừa, hoặc bỏ sót rồi khách hỏi.
- **Cần ai trả lời:** PO

---

### Q-HKG-03 · Tên hiển thị chính xác của trạng thái phiên họp khi đang họp
- **Điền vào:** `README.md` §4.1 bảng trạng thái — dòng `Đang diễn ra`
- **Phát sinh:** tài liệu dùng cụm "đang diễn ra" trong văn xuôi, chưa thấy tên trạng thái hiển thị
  trên UI
- **Vấn đề:** test case assert theo **chuỗi hiển thị**, sai một chữ là FAIL oan. Cần tên đúng như
  UI hiển thị, kể cả hoa/thường.
- **Ảnh hưởng:** mọi case kiểm badge trạng thái phiên họp
- **Cần ai trả lời:** Dev — hoặc tự xác minh trên hệ thống thật khi có tài khoản (Q-HKG-01)

---

### Q-HKG-04 · Điểm không quay lui của phiên họp
- **Điền vào:** `README.md` §4.1 — dòng "Điểm không quay lui"
- **Phát sinh:** sơ đồ vòng đời phiên họp, tài liệu không mô tả
- **Vấn đề:** chưa biết:
  - `Đang diễn ra` có sửa được thông tin phiên họp không? Có hủy được không?
  - `Đã kết thúc` có sửa được không? Có mở lại được không?
  - Phiên họp `Đã hủy` có khôi phục được không?
- **Ảnh hưởng:** cả nhóm case negative về vòng đời — hiện chưa viết được vì không biết kỳ vọng
- **Cần ai trả lời:** BA

---

### Q-HKG-05 · Hai bộ tên trạng thái của phiếu biểu quyết
- **Điền vào:** `README.md` §4.5 — thay khối `⚠` bằng sơ đồ trạng thái phiếu thống nhất
- **Phát sinh:** `Test report Quản lý phiếu biểu quyết.xlsx` và `Test Report Quản lý mẫu phiếu biểu quyết.xlsx`
- **Vấn đề:** tài liệu dùng hai bộ tên mà không nói quan hệ:
  - bộ A: `Bản nháp` · `Lưu nháp` · `Hoạt động`
  - bộ B: `Đang biểu quyết` · `Kết thúc biểu quyết`
  Là hai thực thể khác nhau (**mẫu phiếu** vs **phiếu trong phiên họp**) hay hai cách gọi một thứ?
  Và `Bản nháp` khác `Lưu nháp` chỗ nào?
- **Ảnh hưởng:** toàn bộ module Phiếu biểu quyết (2 test report)
- **⚠ Đợi tích hợp xong rồi mới chốt.** QA thông báo 2026-08-19 sắp tích hợp Phiếu biểu quyết vào
  module Meeting (`decisions.md` D-04). Hai bộ tên rất có thể được thống nhất trong chính lần tích
  hợp đó — chốt theo tài liệu cũ bây giờ là chốt vào thứ sắp thay đổi.
- **Cần ai trả lời:** BA — hoặc tự đọc UI sau khi dev tích hợp xong

---

### Q-HKG-06 · 16 file nhị phân chưa ai đọc
- **Điền vào:** `README.md` §8 — thay khối `⚠` bằng kết luận (có thông tin mới hay không)
- **Phát sinh:** quét thư mục `docs/HKG_doc/`
- **Vấn đề:** agent không đọc được các định dạng sau, nên **không biết chúng có chứa luồng nghiệp
  vụ mà tài liệu chữ thiếu hay không**:
  - **12 file `.mp4`** — hướng dẫn sử dụng Văn phòng số (tiếp nhận/trả lời/ban hành văn bản, ký tài
    liệu, điều hành công việc…)
  - **1 file `.m4a`** — ghi âm "Họp tổng kết 2024-2025"
  - **2 file `.vsdx`** — `Huy_Meeting_Activity`, `UC Màn hình chờ - Tài liệu cá nhân`,
    `UC Màn Hình Phiên họp đang diễn ra` (Activity/UseCase diagram)
  - **2 file `.mdj`** — `UseCase-PhongHop-SoDoChoNgoi`, `UseCaseUyQuyen` (StarUML)
- **ĐÃ SÁNG TỎ MỘT PHẦN (2026-08-19):** `Danh sách liên kết thiết kế.xlsx` có **hai sheet** —
  `Meeting` và **`VBĐH` (Văn bản điều hành)**. VBĐH là **sản phẩm riêng**, không phải Họp không
  giấy. Vậy 12 file `.mp4` về văn bản đến/đi là **tài liệu sản phẩm khác lẫn vào**, không phải
  dấu hiệu HKG có tích hợp.
  → **Còn lại cần người xem:** ghi âm `Họp tổng kết 2024-2025.m4a` và **4 sơ đồ** `.vsdx`/`.mdj`
  (Activity Diagram, UseCase ủy quyền, UseCase sơ đồ chỗ ngồi) — đây mới là thứ có thể chứa luồng
  mà tài liệu chữ thiếu.
- **Ảnh hưởng:** chưa rõ — chính vì thế mới cần người xem
- **Cần ai trả lời:** QA / BA — nhờ xem và tóm tắt, hoặc xác nhận là tài liệu thừa

---

### Q-HKG-07 · Sprint path ADO của eCabinet
- **Điền vào:** `ado-sprints.yml` — thêm khối `eCabinet:` với `path` / `start` / `end`
- **Phát sinh:** đăng ký `bug-routing.yml` cho HKG (2026-08-19)
- **Vấn đề:** chưa lấy được sprint path thật vì môi trường **chưa có `AZURE_DEVOPS_PAT`**.
  Link trong test report gợi ý dạng `eCabinet\Sprint 20`, nhưng **không được tự đặt tên theo suy
  đoán** — sai path gây `TF401347 Invalid tree name` lúc tạo Bug (đã dính một lần ở dự án Lumina).
- **Cách lấy** (khi có PAT):
  ```bash
  curl -s -u ":$AZURE_DEVOPS_PAT" \
    "https://dev.azure.com/bpn25106/eCabinet/_apis/wit/classificationnodes/iterations?\$depth=5&api-version=7.1"
  ```
- **Ảnh hưởng:** chưa chặn gì — `log-bug` vẫn ghi được `defects/BUG-LIST.md` (nguồn sự thật theo
  `H-04`), chỉ chưa tạo được work item ADO.
- **Cần ai trả lời:** không cần ai — chỉ cần PAT

---

### Q-HKG-08 · Hai module có thư mục Test nhưng không nằm trong danh sách chức năng
- **Điền vào:** `README.md` §3 bảng module — thêm 2 dòng nếu trong phạm vi, hoặc ghi rõ ngoài phạm vi
- **Phát sinh:** quét `docs/HKG_doc/.../Tài liệu Test/` — có 2 thư mục **rỗng**:
  - `Module Thư viện tài liệu`
  - `Module Đơn vị tổ chức`
- **Vấn đề:** `Module Họp Không Giấy.xlsx` chỉ có **9 sheet / 9 module**, và **không có** hai module
  này. Nhưng thư mục Test của chúng đã được tạo sẵn — tức có người đã tính tới.
  - *"Thư viện tài liệu"* xuất hiện **146 lần** trong tài liệu, nhưng chỉ với tư cách **nơi lấy
    tài liệu** (`thêm tài liệu từ thư viện`, `đưa vào thư viện cá nhân`) — chưa rõ đó là một
    **module riêng cần test** hay chỉ là một chức năng bên trong module khác.
  - *"Đơn vị tổ chức"* **không xuất hiện lần nào** trong toàn bộ tài liệu chữ đã trích.
- **Ảnh hưởng:** chưa xác định được — có thể là 2 module nằm ngoài phạm vi hiện tại, hoặc 2 mảng
  bị bỏ sót khỏi danh sách chức năng. Cả hai khả năng đều đáng hỏi.
- **Cần ai trả lời:** PO / BA

---

### Q-HKG-09 · Kết nối Figma MCP để đọc thiết kế
- **Điền vào:** `README.md` §4.1 (Q-HKG-03 tên trạng thái) · §4.5 (Q-HKG-05 trạng thái phiếu) —
  thiết kế là nguồn tốt nhất để chốt cả hai
- **Phát sinh:** QA cung cấp link Figma Meeting 2026-08-19; `.mcp.json` đã khai báo server `figma`
- **Vấn đề:** server kiểu `http` trỏ `https://mcp.figma.com/mcp` **chưa dùng được** — phiên hiện tại
  không có tool nào của nó. Nhiều khả năng cần OAuth với tài khoản Figma, hoặc cần khởi động lại
  phiên sau khi thêm vào `.mcp.json`.
- **Đọc được thì trả lời được ngay 2 câu đang treo:**
  - `Q-HKG-03` — tên hiển thị chính xác của trạng thái phiên họp (assert theo chuỗi hiển thị, sai
    một chữ là FAIL oan)
  - `Q-HKG-05` — hai bộ tên trạng thái phiếu biểu quyết là một hay hai thực thể
- **Giới hạn phải nhớ:** **thiết kế ≠ hệ thống thật**. Figma nói cái gì *được vẽ ra*, không nói cái
  gì *đã dựng đúng*. Lấy tên từ Figma vẫn phải xác minh lại trên UI trước khi chốt vào README.
- **Ảnh hưởng:** không chặn — chỉ là đường tắt cho Q-HKG-03 và Q-HKG-05
- **Cần ai trả lời:** không cần ai — cần kết nối/uỷ quyền Figma MCP

---

### Q-HKG-10 · 8 tính năng «Đã Duyệt» nhưng không có link thiết kế
- **Điền vào:** `README.md` §8 bảng Figma — điền link cho 8 dòng đang ghi *(không có link)*
- **Phát sinh:** `Danh sách liên kết thiết kế.xlsx` §Meeting, đọc theo hàng 2026-08-19
- **Vấn đề:** 13 tính năng, 12 ghi **«Đã Duyệt»**, nhưng **chỉ 5 có link Figma**. Tám tính năng sau
  ghi đã duyệt thiết kế mà không có link để xem:
  Cấu hình quản lý đơn vị · Loại phiên họp · Phiếu biểu quyết · Quản lý khách mời ·
  Quản trị phiên họp · Quản lý nhóm tổng hợp · Cấu hình trưởng đơn vị · (và Tham gia họp — «Chờ Duyệt»)
- **Vì sao đáng hỏi:** **Phiếu biểu quyết** và **Quản trị phiên họp** là hai module có test report
  riêng và đang có câu hỏi treo (`Q-HKG-05`). Thiết kế của chúng sẽ trả lời được, nhưng không có link.
- **Ảnh hưởng:** không chặn, nhưng mất đường tắt cho nhiều câu hỏi
- **Cần ai trả lời:** BA / designer — xin link, hoặc xác nhận thiết kế nằm chung trong file `Meeting`
