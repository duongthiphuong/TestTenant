# Testcase — Hồ sơ kiến nghị (INT-03 … INT-05)

> Tách từ `MTTQ/testcase/CASE-LIST-pub-int-rpt.md` ngày 2026-08-17 (mục "INT — Hồ sơ kiến nghị") để gom theo phân hệ, đúng khuôn
> `tongquan/` và `phanquyen/`. File gốc nay chỉ còn bản đồ con trỏ.

> Đọc trước: `../../chung/tai-lieu/luong-nghiep-vu.md` — nhóm này phụ thuộc nặng vào
> cấu hình quy trình `QT_TINH`/`QT_XA`.
>
> Script tự động: `../../qa/engine/` (`cases.js`, chạy bằng `run-cases.js`).

---

### INT-03 Danh sách hồ sơ (`/admin/Petitions`)

Cấu trúc xác nhận 2026-08-10 — cột: `Ngày tiếp nhận` · `Người gửi` · `Địa bàn / Cấp thụ lý` · `Lĩnh vực` ·
`Nội dung phản ánh/kiến nghị` · `Trạng thái / Giai đoạn` · `Đơn vị đang giữ` · `Thao tác`.
Bộ lọc: `Chế độ xem` · `Từ khóa` · `Trạng thái` (9) · `Lĩnh vực` (18) · `Cấp thụ lý` (3) ·
`Đơn vị xử lý` (187) · `Khoảng thời gian` · `Hiển thị` (10/25/50/100).

**INT-03.1** [P0 · Positive · Data] Thẻ thống kê khớp kết quả lọc tương ứng
- TĐK: Đăng nhập `admin`, ở `/admin/Petitions`.
- Bước: 1) Ghi 5 thẻ: Tổng hồ sơ · Mới tiếp nhận · Đang xử lý · Đã phản hồi/giải quyết · Quá hạn / 2) Lọc `Trạng thái = Mới tiếp nhận`, đọc tổng số bản ghi / 3) Lặp cho `Đang xử lý`, `Đã xử lý` / 4) VERIFY: mỗi số thẻ **bằng** tổng bản ghi của bộ lọc tương ứng / 5) VERIFY: `Mới tiếp nhận + Đang xử lý + Đã phản hồi ≤ Tổng hồ sơ`
- Dữ liệu: snapshot 2026-08-10 — Tổng 635 · Mới 0 · Đang xử lý 609 · Đã phản hồi 26 · Quá hạn 607
- Kỳ vọng (bất biến): Số thẻ và số bản ghi lọc **khớp tuyệt đối**. Lệch = lỗi, kể cả lệch 1.
- FLAG: `SUSPECTED-GAP` nếu lệch — thẻ và bảng nhiều khả năng dùng 2 truy vấn khác nhau.
- Vai trò: bất kỳ vai trò có quyền 29

**INT-03.2** [P0 · Positive · Functional] "Chế độ xem" tách đúng hồ sơ đang giữ với hồ sơ đã chuyển đi
- TĐK: Tài khoản thuộc đơn vị đã xử lý ≥1 hồ sơ rồi chuyển đi (vd `QA-AT-mttq-tinh`). Dropdown `Chế độ xem`: `Đang xử lý` (`AccessMode=Processing`) · `Theo dõi` (`AccessMode=Following`).
- Bước: 1) Chọn `Đang xử lý`, ghi tổng số + toàn bộ mã hồ sơ / 2) Chọn `Theo dõi`, ghi tương tự / 3) VERIFY: **mọi** hồ sơ ở `Đang xử lý` có `Đơn vị đang giữ` = đơn vị mình / 4) VERIFY: **mọi** hồ sơ ở `Theo dõi` có `Đơn vị đang giữ` = đơn vị **khác**, nhưng lịch sử luân chuyển **có** mốc của đơn vị mình / 5) VERIFY: hai tập **không giao nhau** / 6) VERIFY: mở được chi tiết hồ sơ ở `Theo dõi` nhưng **không** có nút thao tác nào
- Dữ liệu: `Processing`, `Following`
- Kỳ vọng (bất biến): `Đang xử lý` = đang giữ · `Theo dõi` = đã chuyển đi nhưng từng tham gia. Cộng lại phải phủ hết hồ sơ đơn vị từng chạm. Đây là cơ chế hiện thực quy tắc `R-01`.
- Trace: đo 2026-08-10 — `QA-AT-ubnd-tinh` 1 → 3; `QA-AT-mttq-tinh` 2 → 7
- FLAG: `VERIFIED-20260810`. **Case này là chốt chặn của cả nhóm đo phạm vi** — bỏ qua nó thì mọi kết luận về "đơn vị thấy bao nhiêu hồ sơ" đều sai vì chỉ đọc chế độ mặc định.
- Vai trò: bất kỳ vai trò có quyền 29

**INT-03.3** [P0 · Positive · Data] Lọc "Cấp thụ lý" khớp quy trình hồ sơ đang chạy
- TĐK: `admin`.
- Bước: 1) Lọc `Cấp thụ lý = Tỉnh`, mở 3 hồ sơ bất kỳ / 2) VERIFY: cả 3 chạy `QT_TINH` (tên bước thuộc danh sách 6 bước §0.4) / 3) Lọc `Cấp thụ lý = Xã / phường`, mở 3 hồ sơ / 4) VERIFY: cả 3 chạy `QT_XA` (4 bước)
- Dữ liệu: —
- Kỳ vọng: `Cấp thụ lý` ánh xạ 1–1 với quy trình đang áp. Hồ sơ cấp Tỉnh chạy bước của `QT_XA` (hoặc ngược lại) = lỗi dữ liệu nghiêm trọng.
- FLAG:
- Vai trò: —

**INT-03.4** [P1 · Positive · Data] Lọc "Đơn vị xử lý" khớp cột "Đơn vị đang giữ"
- TĐK: `admin`. Dropdown có 187 đơn vị.
- Bước: 1) Chọn 1 đơn vị có nhiều hồ sơ (vd `Sở Nông nghiệp và Môi trường`) / 2) VERIFY: **mọi** dòng có `Đơn vị đang giữ` = đúng đơn vị đó / 3) Sang trang 2 và trang cuối, VERIFY lại
- Dữ liệu: 1 đơn vị bất kỳ
- Kỳ vọng: Không dòng nào lệch đơn vị, ở **mọi** trang (không chỉ trang 1).
- FLAG:
- Vai trò: —

**INT-03.5** [P1 · Positive · Functional] Tổ hợp nhiều bộ lọc cùng lúc (giao, không phải hợp)
- TĐK: `admin`.
- Bước: 1) Áp đồng thời `Trạng thái = Đang xử lý` + `Cấp thụ lý = Tỉnh` + 1 `Lĩnh vực` / 2) VERIFY: mọi dòng thỏa **cả 3** điều kiện / 3) VERIFY: tổng số ≤ tổng của từng bộ lọc riêng lẻ
- Dữ liệu: —
- Kỳ vọng: Các bộ lọc kết hợp bằng **AND**. Nếu kết quả lớn hơn bộ lọc đơn lẻ → đang dùng OR, sai.
- FLAG:
- Vai trò: —

**INT-03.6** [P1 · Edge · Data] Lọc "Khoảng thời gian" tính theo ngày tiếp nhận, bao gồm 2 đầu mút
- TĐK: `admin`. Biết 1 hồ sơ có ngày tiếp nhận cụ thể `{ngayX}`.
- Bước: 1) Lọc khoảng `{ngayX}` → `{ngayX}` (cùng ngày) / 2) VERIFY: hồ sơ đó **có** trong kết quả / 3) Lọc `{ngayX - 1 ngày}` → `{ngayX - 1 ngày}` / 4) VERIFY: hồ sơ đó **không** có / 5) VERIFY: mọi dòng kết quả có `Ngày tiếp nhận` nằm trong khoảng
- Dữ liệu: `{ngayX}` = ngày của hồ sơ mới nhất trong danh sách
- Kỳ vọng: Khoảng thời gian **bao gồm** cả ngày đầu và ngày cuối; lọc theo đúng `Ngày tiếp nhận` chứ không phải ngày cập nhật.
- FLAG:
- Vai trò: —

**INT-03.7** [P1 · Positive · Data] Phân trang không lặp và không sót bản ghi
- TĐK: `admin`, `Hiển thị = 10`.
- Bước: 1) Ghi mã hồ sơ của trang 1, 2, 3 / 2) VERIFY: không mã nào xuất hiện ở 2 trang / 3) Đổi `Hiển thị = 100`, ghi trang 1 / 4) VERIFY: 30 mã của 3 trang đầu (pageSize 10) đều nằm trong 100 mã đầu (pageSize 100), đúng thứ tự
- Dữ liệu: —
- Kỳ vọng: Thứ tự sắp xếp ổn định giữa các lần tải; đổi `pageSize` không làm mất/lặp bản ghi.
- FLAG: Danh sách sắp theo ngày tiếp nhận giảm dần — hồ sơ mới vào giữa 2 lần tải có thể gây lệch; chạy khi không có luồng nhập liệu.
- Vai trò: —

**INT-03.8** [P1 · Negative · Security] Hồ sơ đã xóa mềm không lọt vào danh sách thường
- TĐK: `admin` (có quyền 33/34). Đã xóa mềm 1 hồ sơ `QA-AUTOTEST`.
- Bước: 1) Xóa 1 hồ sơ `QA-AUTOTEST` bằng nút "Xóa hồ sơ" / 2) VERIFY: hồ sơ **biến mất** khỏi danh sách thường, kể cả khi tìm đúng mã / 3) Bấm "Xem hồ sơ đã xóa" / 4) VERIFY: hồ sơ **có** ở đó / 5) VERIFY: tra cứu công khai bằng `{maTraCuu}` của hồ sơ đó **không** ra kết quả / 6) VERIFY: thẻ "Tổng hồ sơ" giảm 1
- Dữ liệu: 1 hồ sơ `QA-AUTOTEST` tự tạo
- Kỳ vọng: Xóa mềm ẩn hồ sơ khỏi **cả** danh sách nội bộ thường **và** cổng công khai; chỉ hiện trong màn "đã xóa".
- Dọn: Không cần — hồ sơ đã ở trạng thái xóa.
- FLAG: `DESTRUCTIVE` — chỉ chạy trên hồ sơ tự tạo.
- Vai trò: cần quyền 33 + 34

**INT-03.9** [P2 · Negative · Security] Tìm kiếm không rò rỉ hồ sơ ngoài phạm vi của vai trò
- TĐK: `FIX-14` — 2 tài khoản cùng vai trò, khác đơn vị.
- Bước: 1) Đăng nhập tài khoản đơn vị A / 2) Tìm bằng **mã hồ sơ đầy đủ** của hồ sơ thuộc đơn vị B / 3) VERIFY: không ra kết quả, hoặc ra nhưng không mở được chi tiết / 4) Lặp với tìm theo tên người gửi của hồ sơ B
- Dữ liệu: mã hồ sơ thuộc đơn vị B
- Kỳ vọng: Ô tìm kiếm bị giới hạn theo cùng phạm vi với danh sách. Tìm được hồ sơ ngoài phạm vi = rò rỉ.
- FLAG: liên quan `PQ-03`
- Vai trò: `FIX-14`

### INT-04 Chi tiết hồ sơ & hành động theo bước

Cấu trúc xác nhận 2026-08-10 — khối: thông tin hồ sơ · `Nội dung kiến nghị` · `Đơn vị phối hợp trong bước này` ·
`Cập nhật trong bước này` · `File đính kèm` · `Lịch sử chuyển hồ sơ` · `Lịch sử xử lý chi tiết` ·
`Lịch sử xử lý của bước`. Trường: `Mã tra cứu` · `Công khai hồ sơ` · `Cấp thụ lý` · `Địa bàn` · `Người gửi` ·
`Điện thoại` · `Email` · `Email thông báo kết quả` · `Địa chỉ` · `Ngày tiếp nhận` · `Đơn vị đang giữ` ·
`Giai đoạn` · `Trạng thái` · `Hạn xử lý` · `Lĩnh vực` · `Nguồn hồ sơ`.

**INT-04.1** [P0 · Positive · Functional] Nút hành động khớp đúng cấu hình bước hiện tại
- TĐK: `FIX-18`/`FIX-19` — hồ sơ ở từng bước đã biết.
- Bước: 1) Mở `/admin/WorkflowConfig/Edit/<QT>`, ghi danh sách "Chuyển bước" của bước B*n* / 2) Mở hồ sơ đang ở B*n* / 3) VERIFY: tập nút hành động **bằng đúng** danh sách đó, **đúng thứ tự** hiển thị đã cấu hình / 4) VERIFY: không có nút nào của bước khác
- Dữ liệu: mọi bước của `QT_XA` (4) và `QT_TINH` (6)
- Kỳ vọng: Nút trên hồ sơ = cấu hình bước, một-đối-một. Đây là bất biến cốt lõi của quy trình động.
- FLAG: Case này thay thế `INT-04.3` của v1 (vốn đối chiếu với dãy bước cố định, nay đã sai).
- Trace: `QT_TINH` B1 cấu hình 2 chuyển bước ("Chuyển HĐND tỉnh → B2", "Trả kết quả → B6"); hồ sơ ở B4 quan sát được 3 nút ("Chuyển về bước trước", "Trình Trung ương", "Trả kết quả")
- Vai trò: vai trò khớp "Loại xử lý chính" của bước

**INT-04.2** [P0 · Negative · Security] Bước không bật cờ "Hủy tiếp nhận" thì không hủy được — kể cả gọi thẳng API
- TĐK: Biết 1 bước **không** bật "Hủy tiếp nhận" (đọc cấu hình). Hồ sơ `QA-AUTOTEST` đang ở bước đó.
- Bước: 1) VERIFY: UI **không** hiện nút hủy / 2) Bắt request hủy từ một bước **có** bật cờ (DevTools) / 3) Phát lại request đó lên hồ sơ đang ở bước không bật cờ / 4) VERIFY: backend từ chối / 5) VERIFY: trạng thái hồ sơ **không** đổi thành `CANCELLED`
- Dữ liệu: hồ sơ `QA-AUTOTEST`
- Kỳ vọng: Cờ "Hành động đặc biệt" được kiểm ở **backend**, không chỉ ẩn nút. Đây là case bảo mật quan trọng nhất của nhóm quy trình động.
- FLAG: `TOOL-DEVTOOLS`
- Vai trò: vai trò có quyền 41

**INT-04.3** [P0 · Positive · Data] "Trạng thái" và "Giai đoạn" là hai trục độc lập, nhất quán với cấu hình
- TĐK: `FIX-18`/`FIX-19`.
- Bước: 1) Với mỗi bước, đọc "Trạng thái hồ sơ" đã gán trong cấu hình / 2) Mở hồ sơ ở bước đó / 3) VERIFY: trường `Trạng thái` đúng mã đã gán / 4) VERIFY: trường `Giai đoạn` = tên bước / 5) Với bước gán "— Không gán —", VERIFY: `Trạng thái` **giữ nguyên** giá trị của bước trước, không rỗng, không tự đặt về `NEW`
- Dữ liệu: 8 mã trạng thái §0.4
- Kỳ vọng: Chuyển sang bước không gán trạng thái thì trạng thái không đổi. Bị reset hoặc rỗng = lỗi.
- FLAG: `SUSPECTED-GAP` — hành vi "không gán" chưa có tài liệu mô tả.
- Hỏi: `Q-MTTQ-35`
- Vai trò: —

**INT-04.4** [P0 · Positive · Functional] Máy trạng thái con "Cập nhật trong bước": phải Tiếp nhận trước khi cập nhật tiến độ
- TĐK: Hồ sơ ở bước xử lý, khối `Cập nhật trong bước này` hiện chữ *"Tiếp nhận phần việc để chuyển sang Đang làm, sau đó mới cập nhật tiến độ."*
- Bước: 1) VERIFY: trước khi bấm "Tiếp nhận", **không** có ô nhập tiến độ / 2) Bấm "Tiếp nhận" / 3) VERIFY: xuất hiện chức năng cập nhật tiến độ / 4) Thêm 1 cập nhật, VERIFY: hiện trong `Lịch sử xử lý của bước` kèm người + thời điểm / 5) VERIFY: cập nhật **không** xuất hiện ở bước khác
- Dữ liệu: nội dung `QA-AUTOTEST tien do 1`
- Kỳ vọng: Không cập nhật được tiến độ khi chưa tiếp nhận phần việc; cập nhật gắn đúng vào bước đang mở.
- FLAG: Khái niệm mới, chưa case nào của v1/v2 phủ.
- Vai trò: vai trò khớp bước

**INT-04.5** [P0 · Negative · Security] Bỏ qua bước "Tiếp nhận" bằng cách gọi thẳng API cập nhật tiến độ
- TĐK: như `INT-04.4`, hồ sơ **chưa** bấm "Tiếp nhận".
- Bước: 1) Bắt request cập nhật tiến độ trên hồ sơ đã tiếp nhận / 2) Phát lại lên hồ sơ chưa tiếp nhận / 3) VERIFY: backend từ chối / 4) VERIFY: `Lịch sử xử lý của bước` không có bản ghi rác
- Dữ liệu: —
- Kỳ vọng: Ràng buộc thứ tự được kiểm ở backend.
- FLAG: `TOOL-DEVTOOLS`
- Vai trò: —

**INT-04.6** [P0 · Positive · Functional] Giao đơn vị phối hợp cấp quyền tạm, đúng phạm vi bước
- TĐK: Hồ sơ ở bước bất kỳ; `FIX-14` (tài khoản thuộc đơn vị khác luồng chính).
- Bước: 1) Bấm "Giao đơn vị phối hợp", chọn đơn vị của tài khoản `FIX-14` / 2) VERIFY: đơn vị hiện trong khối `Đơn vị phối hợp trong bước này` / 3) Đăng nhập tài khoản `FIX-14` / 4) VERIFY: **thấy** hồ sơ và mở được chi tiết / 5) VERIFY: **không** thao tác được nút chuyển bước (phối hợp ≠ xử lý chính) / 6) Chuyển hồ sơ sang bước kế / 7) VERIFY: quyền phối hợp **hết hiệu lực**, tài khoản `FIX-14` không còn thấy hồ sơ
- Dữ liệu: —
- Kỳ vọng (bất biến): Phối hợp cấp quyền **đọc + cập nhật trong bước**, không cấp quyền chuyển bước, và **chỉ trong phạm vi bước được giao**.
- Dọn: Gỡ đơn vị phối hợp.
- FLAG: `SUSPECTED-GAP` — ranh giới quyền của "phối hợp" chưa có trong tài liệu nào.
- Hỏi: `Q-MTTQ-36`
- Vai trò: `FIX-14`

**INT-04.7** [P0 · Positive · Data] Lịch sử chuyển hồ sơ ghi đủ, đúng thứ tự, đúng đơn vị nguồn–đích
- TĐK: `FIX-19` — hồ sơ `QT_TINH` đã đi B1→B4.
- Bước: 1) Mở `Lịch sử chuyển hồ sơ` / 2) VERIFY: mỗi mốc ghi đủ **hành động · đơn vị nguồn → đơn vị đích · thời điểm · người thực hiện** / 3) VERIFY: đơn vị đích của mốc *n* = đơn vị nguồn của mốc *n+1* (chuỗi liên tục, không đứt) / 4) VERIFY: thời điểm tăng dần / 5) VERIFY: `Đơn vị đang giữ` hiện tại = đơn vị đích của mốc cuối
- Dữ liệu: —
- Kỳ vọng: Chuỗi luân chuyển liên tục và khớp với `Đơn vị đang giữ`.
- Trace: quan sát 2026-08-10 trên `KN-20260810-51916654` — 4 mốc liên tục MTTQ tỉnh → HĐND tỉnh → UBND tỉnh → Sở NN&MT, khớp `Đơn vị đang giữ`
- FLAG:
- Vai trò: —

**INT-04.8** [P1 · Negative · Data] "Chuyển về bước trước" hoàn nguyên đúng, không xóa lịch sử
- TĐK: Hồ sơ `QA-AUTOTEST` ở bước B*n* (n ≥ 2).
- Bước: 1) Ghi trạng thái + đơn vị giữ + số mốc lịch sử / 2) Bấm "Chuyển về bước trước" / 3) VERIFY: `Giai đoạn` về đúng B*n−1* / 4) VERIFY: `Đơn vị đang giữ` về đúng đơn vị của B*n−1* / 5) VERIFY: `Trạng thái` về đúng trạng thái gán cho B*n−1* / 6) VERIFY: lịch sử **tăng thêm** 1 mốc lùi bước, **không** xóa mốc cũ / 7) VERIFY: các cập nhật đã ghi ở B*n* vẫn còn khi quay lại B*n*
- Dữ liệu: hồ sơ `QA-AUTOTEST`
- Kỳ vọng: Lùi bước là **thao tác cộng thêm**, không phải hoàn tác xóa dấu vết.
- FLAG: Thay `WF-07` của v1.
- Vai trò: —

**INT-04.9** [P1 · Negative · Security] Ẩn danh — không lộ danh tính người gửi ở mọi lớp
- TĐK: 1 hồ sơ gửi ẩn danh (`FIX-09` PART 1).
- Bước: 1) Mở chi tiết / 2) VERIFY: trường `Người gửi`/`Điện thoại`/`Email`/`Địa chỉ` không hiện thông tin thật / 3) VERIFY: **HTML source** không chứa / 4) VERIFY: **payload API** của trang không chứa / 5) VERIFY: bản xuất Excel (nếu có) không chứa
- Dữ liệu: —
- Kỳ vọng: Ẩn danh phải kín ở cả 3 lớp: hiển thị, HTML, API.
- FLAG: `SUSPECTED-GAP`
- Vai trò: —

**INT-04.10** [P1 · Positive · Data] "Hạn xử lý" sinh theo SLA của bước, đổi bước thì tính lại
- TĐK: Hồ sơ `QA-AUTOTEST`; đã đọc tab "SLA" của các bước.
- Bước: 1) Ghi `Hạn xử lý` khi hồ sơ ở B*n* / 2) VERIFY: khớp công thức SLA của B*n* tính từ thời điểm vào bước / 3) Chuyển sang B*n+1* / 4) VERIFY: `Hạn xử lý` được tính lại theo SLA của B*n+1* / 5) VERIFY: hồ sơ quá hạn được đếm vào thẻ "Quá hạn" ở danh sách
- Dữ liệu: —
- Kỳ vọng: Hạn xử lý bám SLA **của bước hiện tại**, không phải hạn cố định từ lúc tiếp nhận.
- FLAG: `NEEDS-UI-DISCOVERY` — chưa đọc chi tiết tab SLA.
- Hỏi: `Q-MTTQ-37`
- Vai trò: —

**INT-04.11** [P1 · Positive · Functional] Email thông báo kết quả chỉ gửi khi hồ sơ được công khai
- TĐK: Hồ sơ `QA-AUTOTEST` có email người gửi, chưa công khai. Trường hiện *"Chưa gửi (kết quả chưa công khai)"*.
- Bước: 1) VERIFY: trạng thái email = "Chưa gửi" / 2) Đưa hồ sơ tới bước công khai, bật `Công khai hồ sơ` / 3) VERIFY: trạng thái email đổi sang đã gửi, có thời điểm / 4) VERIFY: hồ sơ **không** công khai thì email **không** bao giờ gửi
- Dữ liệu: email `QA-AUTOTEST` (hộp thư kiểm soát được)
- Kỳ vọng: Email gắn chặt với sự kiện công khai, không gửi sớm.
- FLAG: `MANUAL-ONLY` (cần đọc hộp thư thật)
- Vai trò: vai trò có quyền 42

**INT-04.12** [P2 · Negative · Security] IDOR — mở thẳng URL chi tiết hồ sơ ngoài phạm vi
- TĐK: `FIX-14`.
- Bước: 1) Đăng nhập đơn vị A, lấy URL `/admin/Petitions/Detail/{id}` của hồ sơ thuộc đơn vị B / 2) Truy cập thẳng / 3) VERIFY: bị chặn (403/redirect), **không** render nội dung / 4) VERIFY: thông báo lỗi không lộ thông tin hồ sơ B
- Dữ liệu: `{id}` hồ sơ đơn vị B
- Kỳ vọng: Chặn theo phạm vi đơn vị, và thông báo lỗi không rò rỉ.
- FLAG:
- Vai trò: `FIX-14`

### INT-05 Tạo hồ sơ thủ công & Import

**INT-05.1** [P0 · Positive · Functional] Tạo thủ công vào đúng quy trình theo "Cấp thụ lý"
- TĐK: Tài khoản có quyền 30.
- Bước: 1) `/admin/Petitions/CreateManual`, chọn `Cấp thụ lý = Xã / phường`, điền tối thiểu, lưu / 2) VERIFY: hồ sơ vào `QT_XA` B1, `Giai đoạn` = "Tiếp nhận và phân loại tại MTTQ xã/phường" / 3) Lặp với `Cấp thụ lý = Tỉnh` / 4) VERIFY: vào `QT_TINH` B1 / 5) VERIFY: cả hai được cấp `Mã hồ sơ` + `Mã tra cứu` đúng định dạng
- Dữ liệu: Người gửi `QA-AUTOTEST Nguyen Van A`; nội dung `QA-AUTOTEST ...`
- Kỳ vọng: Cấp thụ lý quyết định quy trình ngay lúc tạo. Định dạng mã: `KN-YYYYMMDD-xxxxxxxx`, tra cứu `TC-YYYYMMDD-xxxxxxxxxx`.
- Dọn: `CLN-01`
- Trace: quan sát 2026-08-10 — `KN-20260810-51916654` / `TC-20260810-DBB3E34298`
- FLAG:
- Vai trò: quyền 30

**INT-05.2** [P0 · Negative · Data] Hồ sơ mới tạo: tra cứu được bằng mã, nhưng chưa lên trang công khai
- TĐK: Vừa tạo hồ sơ `QA-AUTOTEST` (`INT-05.1`).
- Bước: 1) VERIFY: trường `Công khai hồ sơ` = "Không công khai" / 2) `GET /api/public/petitions/{maTraCuu}` **không đăng nhập** / 3) VERIFY: trả `200` **có** dữ liệu hồ sơ — tra cứu bằng mã luôn ra / 4) VERIFY: phản hồi **không** chứa tên người gửi, điện thoại, email, địa chỉ / 5) Mở trang công khai `/` / 6) VERIFY: hồ sơ **không** có trong danh sách
- Dữ liệu: `{maTraCuu}` dạng `TC-YYYYMMDD-xxxxxxxxxx`
- Kỳ vọng (bất biến): **Hai trục độc lập** — tra cứu bằng mã **luôn** ra (khách chốt 2026-08-10); cờ "Công khai hồ sơ" chỉ điều khiển việc hiện trên **trang công khai**. Mặc định hồ sơ mới: tra cứu được, chưa lên trang công khai.
- Trace: đo 2026-08-10 trên `KN-20260810-84FE608F` — đúng cả hai; API không trả dữ liệu cá nhân
- FLAG: **Không đo bằng HTML của `/tra-cuu`** — trang đó render bằng JS nên HTML server luôn rỗng, đo kiểu đó luôn cho "không thấy" và đã dẫn tới kết luận sai một lần. Phải gọi API.
- Vai trò: (không cần đăng nhập)

**INT-05.3** [P1 · Negative · Functional] Cảnh báo nghi trùng chặn đúng, không chặn nhầm
- TĐK: Tài khoản có quyền 35. Đã đọc `/admin/Catalog/DuplicateCheckSettings`.
- Bước: 1) Tạo hồ sơ `QA-AUTOTEST` nội dung X / 2) Tạo hồ sơ thứ 2 nội dung **giống hệt**, cùng người gửi / 3) VERIFY: hiện cảnh báo nghi trùng, nêu rõ hồ sơ nào / 4) VERIFY: vẫn **cho phép** tạo nếu người dùng xác nhận (cảnh báo ≠ chặn cứng) / 5) Tạo hồ sơ thứ 3 nội dung khác hẳn / 6) VERIFY: **không** cảnh báo
- Dữ liệu: nội dung `QA-AUTOTEST trung lap`
- Kỳ vọng: Ngưỡng trùng khớp cấu hình; không có dương tính giả với nội dung khác hẳn.
- Dọn: `CLN-01`
- FLAG: Ngưỡng cụ thể chưa đọc → nếu chưa có số, ghi `BLOCKED` thay vì đoán.
- Hỏi: `Q-MTTQ-38`
- Vai trò: quyền 35

**INT-05.4** [P1 · Negative · Data] Import Excel — file lỗi một phần thì xử lý ra sao
- TĐK: Tài khoản có quyền 32.
- Bước: 1) Chuẩn bị file 10 dòng, trong đó 3 dòng thiếu trường bắt buộc / 2) Import / 3) VERIFY: hệ thống nêu rõ **dòng nào** lỗi và **vì sao** / 4) VERIFY: hành vi nhất quán — hoặc nhận 7 dòng hợp lệ, hoặc từ chối cả file; **không** được nhận một phần rồi báo thành công / 5) VERIFY: số hồ sơ tăng đúng bằng số dòng thực nhận
- Dữ liệu: file `QA-AUTOTEST-import-loi.xlsx`
- Kỳ vọng (bất biến): Kết quả import khớp với thông báo. Hai hành vi (nhận một phần / từ chối cả file) đều hợp lệ, miễn nhất quán và nói rõ.
- Dọn: `CLN-01`
- FLAG:
- Vai trò: quyền 32

---
