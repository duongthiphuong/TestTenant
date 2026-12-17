# Test cases bổ sung — Toàn bộ trang Công khai, Điều hướng & Luồng Bình luận (2026-12-10)

> Bổ sung **16 TC chi tiết (`UI_17` → `UI_32`)** sau khi quét trực tiếp 11 trang Công khai trên `https://congduclangson.ddns.net/denkycung/` (`Docs/scan-public-deep-20261210.json`).

---

## Sheet `Cong-khai-va-UI` (bổ sung 16 TC: `UI_17` → `UI_32`)

### UI_17 — [Điều hướng Header & Footer] Toàn bộ link menu trên header và footer điều hướng đúng trang đích (HTTP 200)
- Priority: P0 · Tech: EP · Coverage: Navigation
- Ref: Header & Footer Public `/denkycung/`
- Data: Các mục: `Trang chủ`, `Giới thiệu` (`#dt-mo-ta`), `Tin tức`, `Lễ hội` (`/tin-tuc/le-hoi`), `Thư viện` (`#dt-thu-vien`), `Bản đồ di tích`, `Bảng vàng công đức`, `Công khai thu chi`, `Liên hệ`, `Công đức ngay`, `Đăng nhập quản trị`
- Steps:
  1. Mở `https://congduclangson.ddns.net/denkycung/`
  2. Lần lượt bấm từng link trên thanh Header và Footer
- Expected: Mọi link đều mở đúng trang đích (HTTP 200) hoặc cuộn mượt đúng anchor `#dt-mo-ta` / `#dt-thu-vien`, không link hỏng 404

### UI_18 — [Trang chủ · Giới thiệu & Thư viện] Bấm «Giới thiệu» và «Thư viện» cuộn đúng khối và bấm slider `‹` / `›` hoạt động mượt
- Priority: P1 · Tech: EP · Coverage: Functional / UI
- Ref: `/denkycung/#dt-mo-ta`, `/denkycung/#dt-thu-vien`
- Data: Nút chuyển slide `‹`, `›` và 4 mục Khám phá di tích trên Trang chủ
- Steps:
  1. Bấm menu `Giới thiệu` → xác nhận cuộn tới khối Giới thiệu di tích
  2. Bấm menu `Thư viện` → xác nhận cuộn tới khối Thư viện ảnh
  3. Bấm nút `‹` và `›` chuyển slide ảnh và bấm chuyển đổi 4 mục Khám phá di tích
- Expected: Cuộn đúng vị trí, slider và tab khám phá chuyển đổi mượt, ảnh hiển thị đầy đủ không vỡ

### UI_19 — [Trang Lễ hội] Mở `/tin-tuc/le-hoi`, kiểm tra danh sách bài lễ hội, khối «Đọc nhiều» và «Tin lễ hội»
- Priority: P1 · Tech: EP · Coverage: Happy path
- Ref: `/denkycung/tin-tuc/le-hoi`
- Data: Trang `/tin-tuc/le-hoi`
- Steps:
  1. Bấm menu `Lễ hội` trên header để mở `/tin-tuc/le-hoi`
  2. Kiểm tra danh sách bài viết lễ hội, ô lọc/sắp xếp, khối `Đọc nhiều` và `Tin lễ hội` ở cột phải
  3. Bấm mở chi tiết 1 bài viết từ danh sách
- Expected: Trang mở HTTP 200, hiển thị đúng bài thuộc chuyên mục Lễ hội, mở chi tiết bài viết thành công

### UI_20 — [Chi tiết bài viết · Nút thao tác] Bấm «In bài» và «Sao chép liên kết» hoạt động đúng
- Priority: P1 · Tech: EP · Coverage: Functional / Print
- Ref: `/denkycung/tin-tuc/chi-tiet/...`
- Data: Một bài viết bất kỳ trên `/tin-tuc`
- Steps:
  1. Mở chi tiết 1 bài viết
  2. Bấm nút `Sao chép liên kết` → dán ra thanh địa chỉ kiểm tra mở đúng bài viết
  3. Bấm nút `In bài` → kiểm tra hộp thoại in / bản xem trước in
- Expected: Sao chép đúng URL bài viết; nút `In bài` mở chế độ in gọn gàng, tiếng Việt không lỗi font

### UI_21 — [Chi tiết bài viết · Cột phải] Bấm bài trong «Tin mới nhất» và CTA «Công đức ngay» điều hướng đúng
- Priority: P2 · Tech: EP · Coverage: Navigation
- Ref: `/denkycung/tin-tuc/chi-tiet/...`
- Data: Cột phải chi tiết bài viết
- Steps:
  1. Bấm vào 1 bài viết trong khối `Tin mới nhất`
  2. Bấm nút `Công đức ngay` trong khối `Chung tay gìn giữ di tích`
- Expected: Mở đúng bài viết mới nhất và điều hướng đúng sang `/cong-duc`

### UI_22 — [Bình luận · CAPTCHA] Bấm nút làm mới mã CAPTCHA (`↻`) đổi sang mã hình ảnh mới
- Priority: P1 · Tech: ST · Coverage: Functional
- Ref: `/denkycung/tin-tuc/chi-tiet/...`
- Data: Nút `↻` cạnh ô `Nhập mã` trong khung Bình luận
- Steps:
  1. Mở chi tiết bài viết → kéo xuống khu vực Bình luận
  2. Ghi nhận ảnh CAPTCHA hiện tại → bấm nút `↻`
- Expected: Ảnh CAPTCHA đổi sang mã mới ngay lập tức, không reload toàn trang

### UI_23 — [Bình luận · E2E Chờ duyệt] Gửi bình luận hợp lệ → báo đã gửi chờ duyệt và CHƯA hiển thị công khai trước khi duyệt
- Priority: P0 · Tech: ST · Coverage: Workflow (`R-38`)
- Ref: `/denkycung/tin-tuc/chi-tiet/...`
- Data: Nội dung `QA-AUTOTEST Binh luan cho duyet`, email `qa-autotest@example.invalid`, mã CAPTCHA đúng (xóa sau test)
- Steps:
  1. Nhập nội dung bình luận, email hợp lệ và đúng mã CAPTCHA → bấm `Gửi bình luận`
  2. F5 tải lại trang chi tiết bài viết (khi chưa duyệt trong Admin)
- Expected: Hiển thị thông báo gửi bình luận thành công (chờ duyệt); khi F5 trước khi duyệt thì bình luận chưa hiển thị công khai và bộ đếm `Bình luận (N)` chưa tăng

### UI_24 — [Bình luận · E2E Duyệt & Xem lại] Admin duyệt bình luận → mở lại bài viết hiển thị đúng bình luận và tăng bộ đếm `Bình luận (N)`
- Priority: P0 · Tech: ST · Coverage: Cross-module (`L-57`, ADO #9145)
- Ref: `/Admin/.../CommentAdmin/Index` → `/tin-tuc/chi-tiet/...`
- Data: Bình luận `QA-AUTOTEST Binh luan cho duyet` vừa gửi ở `UI_23` (xóa sau test)
- Steps:
  1. Đăng nhập Admin → mở Bình luận → tìm và bấm **Duyệt** bình luận `QA-AUTOTEST`
  2. Quay lại trang chi tiết bài viết công khai (F5)
  3. Kiểm tra trang mở bình thường (không 500), nội dung bình luận hiển thị đầy đủ và số lượng `Bình luận (N)` tăng thêm 1
- Expected: Bài viết mở HTTP 200, hiển thị đúng nội dung bình luận đã duyệt và tăng bộ đếm chính xác

### UI_25 — [Bình luận · Từ chối / Xóa] Admin từ chối hoặc xóa bình luận → biến mất khỏi bài viết công khai
- Priority: P1 · Tech: ST · Coverage: Cross-module
- Ref: `/Admin/.../CommentAdmin/Index` → `/tin-tuc/chi-tiet/...`
- Data: Bình luận `QA-AUTOTEST` đã duyệt ở `UI_24`
- Steps:
  1. Trong Admin → Bình luận, thực hiện Từ chối hoặc Xóa bình luận `QA-AUTOTEST`
  2. F5 lại trang chi tiết bài viết công khai
- Expected: Bình luận không còn hiển thị trên bài viết và bộ đếm `Bình luận (N)` giảm tương ứng

### UI_26 — [Bình luận · Email bị chặn] Gửi bình luận bằng email đang nằm trong danh sách «Email bị chặn» bị từ chối
- Priority: P1 · Tech: DT · Coverage: Security / Cross-module
- Ref: `/Admin/.../BlockedEmailAdmin/Index` → `/tin-tuc/chi-tiet/...`
- Data: Email `qa-autotest-block@example.invalid` đã thêm vào Email bị chặn (gỡ sau test)
- Steps:
  1. Thêm `qa-autotest-block@example.invalid` vào Email bị chặn trong Admin
  2. Mở bài viết công khai, nhập bình luận bằng email đó + CAPTCHA đúng → bấm `Gửi bình luận`
  3. Gỡ email khỏi danh sách chặn sau khi test
- Expected: Hệ thống từ chối gửi bình luận và báo thông báo phù hợp bằng tiếng Việt

### UI_27 — [Công khai thu – chi] Đổi bộ lọc kỳ / thời gian và đối chiếu số liệu tổng thu, tổng chi, số dư
- Priority: P0 · Tech: EP · Coverage: Filter / Calculation
- Ref: `/denkycung/cong-khai-thu-chi`
- Data: Dropdown bộ lọc trên `/cong-khai-thu-chi`
- Steps:
  1. Mở `/cong-khai-thu-chi`
  2. Đổi lựa chọn trong bộ lọc kỳ/thời gian
  3. Đối chiếu Tổng thu, Tổng chi, Số dư và bảng chi tiết hiển thị
- Expected: Số liệu cập nhật theo kỳ được chọn; Số dư = Tồn đầu kỳ + Tổng thu − Tổng chi (hoặc hiển thị thông báo rõ nếu kỳ chưa chốt)

### UI_28 — [Bia lưu danh · Tra cứu] Nhập từ khóa bấm «Tra cứu» và kiểm tra kết quả / phân trang
- Priority: P0 · Tech: EP · Coverage: Search / Pagination
- Ref: `/denkycung/bang-vang`
- Data: Tên/mã có thật trên Bảng vàng và chuỗi không tồn tại `QA-KHONG-CO-999`
- Steps:
  1. Mở `/bang-vang`, nhập tên có thật → bấm `Tra cứu`
  2. Kiểm tra danh sách kết quả và chuyển trang (nếu có nhiều trang)
  3. Nhập `QA-KHONG-CO-999` → bấm `Tra cứu`
- Expected: Tìm đúng bản ghi công đức; chuyển trang mượt; không có kết quả hiển thị empty state tiếng Việt rõ ràng

### UI_29 — [Danh bạ di tích] Tìm kiếm trên `/di-tich` bằng từ khóa hợp lệ và không có kết quả
- Priority: P1 · Tech: EP · Coverage: Search
- Ref: `/denkycung/di-tich`
- Data: Từ khóa `"Kỳ Cùng"` và `"QA-KHONG-CO-999"`
- Steps:
  1. Mở `/di-tich`, nhập `"Kỳ Cùng"` → bấm `Tìm kiếm`
  2. Nhập `"QA-KHONG-CO-999"` → bấm `Tìm kiếm`
- Expected: Trả đúng kết quả khớp (hoặc empty state rõ ràng), không lỗi JS/500

### UI_30 — [Bản đồ di tích] Mở `/ban-do`, kiểm tra hiển thị bản đồ và nút điều hướng không lỗi JS
- Priority: P1 · Tech: EP · Coverage: Functional / UI
- Ref: `/denkycung/ban-do`
- Data: Trang `/ban-do`
- Steps:
  1. Mở `/ban-do`
  2. Quan sát khung bản đồ, thao tác phóng to/thu nhỏ hoặc bấm điểm di tích (nếu có) và kiểm tra Console trình duyệt
- Expected: Trang mở HTTP 200, bản đồ tải ổn định, không lỗi JS/console nghiêm trọng

### UI_31 — [Tìm kiếm chung] Tìm kiếm từ khóa trên `/tim-kiem` và bấm mở trực tiếp bài viết từ kết quả
- Priority: P0 · Tech: EP · Coverage: Search / Navigation
- Ref: `/denkycung/tim-kiem`
- Data: Từ khóa `"Đền Kỳ Cùng"` hoặc `"lễ hội"`
- Steps:
  1. Mở `/tim-kiem`, nhập từ khóa → bấm `Tìm kiếm`
  2. Bấm vào 1 bài viết trong danh sách kết quả trả về
- Expected: Hiển thị danh sách kết quả liên quan; bấm vào mở đúng trang chi tiết bài viết (HTTP 200)

### UI_32 — [Trang Liên hệ] Kiểm tra hiển thị đầy đủ thông tin liên hệ và khối «Kênh kết nối»
- Priority: P2 · Tech: EP · Coverage: Display / UI
- Ref: `/denkycung/lien-he`
- Data: Trang `/lien-he`
- Steps:
  1. Mở `/lien-he`
  2. Kiểm tra địa chỉ, giờ mở cửa, SĐT, email, bản đồ và các link mạng xã hội trong khối «Kênh kết nối»
- Expected: Thông tin hiển thị đầy đủ, rõ ràng, khớp cấu hình từ `/Admin/ThongTinCong`, các link ngoài mở hợp lệ
