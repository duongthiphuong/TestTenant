# Báo cáo kiểm thử — mymeeting-sandbox-ui

## Dấu vân tay môi trường
- URL đã bắn vào: https://integration-sandbox.ddns.net/ (mock) + https://mymeeting.vn (staging thật)
- Commit / phiên bản: ⚠ chưa xác định — hệ không lộ phiên bản (Q-MYM-41)
- Thời điểm: 2026-08-24T16:04:32Z → 2026-08-25T00:35:00Z (HOÀN TẤT)
- Tài khoản: hkg_admin / hkg_staff (mock) · user_DEV (MyMeeting) — account.md, alias

- Run ID: 20260824-run1 | Môi trường: stag (mock nội bộ + MyMeeting staging)
- Tiến độ: 54/54 (HẾT) · PASS 48 · FAIL 2 · BLOCKED 4 · INVALIDATED 0
- Cổng dụng cụ đo (E-01a): ĐẠT — 29/29 (shared/measurement-integrity/selftest.js)
- Cổng môi trường: ĐẠT — canary "đăng nhập hkg_admin → /meetings tải được" qua ngay
- Vệ sinh dữ liệu (E-01b): SẠCH — không có 2 kết quả liên tiếp giống hệt, không trùng chuỗi mẫu
- Phân tầng đã dùng: T3 (agent + Playwright MCP) toàn bộ — mọi case cần đọc UI/DevTools, không hạ được xuống T1/T2 vì chưa có replay/selector đã ghi từ trước
- Lane đã chạy: ui

## Giới hạn của phép đo này
- Đây là lượt chạy tay đầu tiên của bộ TC này — chưa có replay script, mọi case đều T3.
- Kết quả trên mock chỉ chứng minh tích hợp kỹ thuật đúng theo giả định hiện tại về hệ khách —
  chưa chứng minh khớp hệ khách thật (D-12, Q-MYM-05).
- MM_INTEG_44 (mở 2 tab, dò "1 client được stream") **đo được một phần**: bước F5 reload đo đầy đủ
  (PASS), nhưng câu hỏi cốt lõi (tab nào được phép stream) không đo được vì môi trường chạy test
  không có micro thật (`getUserMedia` báo "Requested device not found") — cần chạy lại tay trên máy
  có micro/loopback audio để có câu trả lời đầy đủ.
- MM_INTEG_49/51 dùng file âm thanh **tổng hợp** (tông đơn 440Hz, không có giọng nói) để lấy Mã bóc
  băng thật — đủ để kiểm luồng UI (tải lên → tạo job → tra cứu theo mã), nhưng **không** kiểm được
  chất lượng nhận dạng giọng nói/AI — đúng phạm vi đã chốt ban đầu (D-01 gốc: test tích hợp, không
  phải chất lượng AI).
- ET-01/ET-02 (charter exploratory) chưa chạy — lane `et: false`, cần một lượt riêng có người lái.

## FAIL

### MM_INTEG_43 — Tiêu đề chứa Unicode, emoji và chuỗi rất dài (1.000 ký tự) làm vỡ layout danh sách
- Expected: tiêu đề hiển thị lại đúng nguyên văn phần đầu, **không vỡ layout danh sách**, không lỗi JS chưa bắt, iframe "Diễn biến" vẫn nạp được
- Actual: tạo thành công (không bị chặn — đây cũng là câu trả lời trực tiếp cho Q-MYM-48: **không có ngưỡng độ dài** cho Tiêu đề). Tiêu đề hiển thị lại đúng nguyên văn (`<b>x</b>` KHÔNG bị render thành in đậm — không có injection, nhất quán với MM_INTEG_10). Console sạch (0 lỗi mới). NHƯNG: chuỗi tiêu đề 1.028 ký tự không xuống dòng/rút gọn trong `<li>` của "Danh sách" → mọi `<li>` trong danh sách (kể cả các cuộc họp KHÁC không liên quan) bị kéo giãn theo, `scrollWidth` đo được **10.695px** thay vì khớp khung trang → toàn bộ trang cuộn ngang, các cuộc họp khác gần như không đọc được
- Bằng chứng: `evidence/MM_INTEG_43/MM_INTEG_43__step03__tieu-de-dai-emoji.png` (trang chi tiết, tiêu đề đúng), `evidence/MM_INTEG_43/MM_INTEG_43__step03b__danh-sach-khong-vo-layout.png` (danh sách vỡ layout, ảnh chụp full-page rộng 10874px)
- Phân loại (E-05): **Application Bug** — thiếu `word-break`/`overflow-wrap` (hoặc giới hạn độ dài hiển thị) trên tên cuộc họp trong danh sách; lỗi ảnh hưởng TOÀN BỘ danh sách chứ không riêng dòng có tiêu đề dài
- Đề xuất: QA cân nhắc log bug (H-02) — mức độ Medium (không mất dữ liệu, chỉ hỏng hiển thị, nhưng chặn thao tác với các cuộc họp khác khi danh sách có ≥1 tiêu đề dài)
- Dọn dẹp: cuộc họp test đã xoá ngay sau khi thu bằng chứng (D-01), verify qua reload — "Danh sách" trở lại (2)

### MM_INTEG_19 — Đăng nhập popup bằng tài khoản MyMeeting đúng nhưng sai mật khẩu
- Expected: "Popup hiển thị lỗi đăng nhập, KHÔNG tự đóng"
- Actual: Popup KHÔNG tự đóng (đúng phần đó) nhưng **không hiển thị bất kỳ thông báo lỗi nào** — form login trống trơn, không toast, không text đỏ. Đã kiểm cả DOM snapshot lẫn ảnh chụp màn hình, console sạch (0 lỗi)
- Bằng chứng: `evidence/MM_INTEG_19/MM_INTEG_19__step03__popup-sai-mat-khau.png`
- **Không phải phát hiện mới** — trùng khớp candidate bug #4 đã ghi ở `defects/BUG-LIST.md` § "Quan sát UI 19/08" ("login không báo lỗi"), lúc đó quan sát trên màn hình đăng nhập chính của `mymeeting.vn`. Lượt này xác nhận **cùng hành vi lặp lại y hệt trong popup OAuth nhúng qua mock** (cùng UI login gốc, chỉ khác ngữ cảnh nhúng iframe/popup) — củng cố thêm bằng chứng cho candidate #4, không phải bug riêng của mock.
- Đề xuất: QA cân nhắc log candidate #4 chính thức (H-02) — giờ có 2 bối cảnh độc lập cùng xác nhận

## BLOCKED

### MM_INTEG_17 — Phiên MyMeeting hết hạn/bị thu hồi giữa chừng rồi quay lại mock
- Lý do: đăng xuất `user_DEV` ở tab MyMeeting riêng **không thu hồi được token đã cấp cho mock** — kiến trúc dùng token/phiên riêng cho backend mock (cấp lúc hoàn tất OAuth popup), độc lập với cookie phiên trình duyệt của SPA MyMeeting. Sau khi đăng xuất ở tab khác, mock vẫn báo "đã đăng nhập" và "Kết nối thành công", iframe Diễn biến vẫn nạp bình thường — không mô phỏng được đúng kịch bản "hết hạn" bằng cách này
- Cause: TOOL (không có cách thu hồi đúng token cụ thể từ phía QA)
- Cần: hỏi dev cách buộc hết hạn 1 token cụ thể (hoặc chờ hết hạn tự nhiên ~24h theo D-08) để test lại đúng kịch bản

### MM_INTEG_28 — Tự-xoá qua account Quản trị viên test ở phiên thứ hai
### MM_INTEG_33 — Vô hiệu hoá tài khoản đang có phiên sống ở trình duyệt/tab thứ hai
- Lý do (chung cho cả 2): tab mới mở trong công cụ Playwright MCP **dùng chung cookie phiên** với
  tab chính (đã xác nhận: mở `/login` ở tab mới tự động điều hướng vào `/meetings` với phiên `admin`
  đang có, không hỏi lại đăng nhập) — không tạo được "phiên trình duyệt độc lập thật" như TC yêu cầu
- Cause: TOOL
- Cần: chạy lại bằng 2 trình duyệt/profile thật, hoặc 1 cửa sổ ẩn danh riêng biệt (ngoài khả năng
  công cụ hiện tại) để đo đúng kịch bản

### MM_INTEG_44 — Reload (F5) giữa luồng 6 bước, và mở 2 tab cùng một cuộc họp
- Bước 2 (F5 reload) **đo được, PASS**: sau reload không mất cuộc họp, không rơi về /login, iframe "Diễn biến" nạp lại bình thường, trạng thái "Đang diễn ra" và tiêu đề giữ nguyên, console chỉ còn đúng 1 lỗi nền sẵn có (404 `meeting-note/status`, không phải lỗi mới do reload)
- Bước 3 (mở tab thứ hai, xem tab nào được phép bấm "Bắt đầu bóc băng") **không đo được**: nút "Bắt đầu bóc băng" bị khoá (disabled) ở CẢ HAI tab cho tới khi bật mic thành công; bấm "Bật mic" trả về lỗi trình duyệt "Lỗi kết nối — Requested device not found" — môi trường chạy test (Playwright MCP, máy chủ/agent) **không có thiết bị micro thật**, không có cách cấp quyền/giả lập audio device qua bộ công cụ hiện tại
- Cause: **TOOL/ENV** (không có micro thật trong môi trường tự động hoá) — không phải lỗi sản phẩm
- Bằng chứng: `evidence/MM_INTEG_44/MM_INTEG_44__step03__2tab-khong-co-mic-that.png`
- Cần: chạy lại thủ công trên máy có micro thật (hoặc micro ảo/loopback) để đo đúng câu hỏi README §4.3 "chỉ 1 client được stream"
- Dọn dẹp: đã xoá cuộc họp test ở cả 2 phía — mock (`/meetings`, xác nhận qua reload) VÀ MyMeeting thật (phiên "Đã liên kết phiên họp" tương ứng, xoá qua `/lab` → "Phiên họp", xác nhận Tổng cuộc họp 4→3)

## PASS

### UC-01 Đăng nhập "Họp không giấy" (10/10 PASS)
- **MM_INTEG_01** — admin/hợp lệ → /meetings, vai trò Quản trị, đủ 5 mục nav. Evidence: `evidence/MM_INTEG_01/MM_INTEG_01__step04__dang-nhap-thanh-cong.png`
- **MM_INTEG_02** — staff/hợp lệ → /meetings, vai trò Nhân viên, chỉ 1 mục nav "Cuộc họp"
- **MM_INTEG_03** — sai mật khẩu → "Invalid username or password", không vào được
- **MM_INTEG_04** — username không tồn tại → CÙNG thông báo với 03, không lộ thông tin tồn tại
- **MM_INTEG_05** — bỏ trống Tên đăng nhập → KHÔNG gửi POST /api/auth/login (chặn client), xác nhận qua Network log sạch (chỉ có GET /api/auth/me từ page load)
- **MM_INTEG_06** — bỏ trống Mật khẩu → cùng hành vi chặn client như 05
- **MM_INTEG_07** — bỏ trống cả 2 → chặn client, không request
- **MM_INTEG_08** — double-submit (dblclick) → chỉ 1 request POST /api/auth/login (200), không tạo phiên chồng, kết quả cuối đúng /meetings
- **MM_INTEG_09** — Back trình duyệt sau đăng xuất → về /login, KHÔNG hiện lại /meetings từ cache
- **MM_INTEG_10** — Tên đăng nhập `" admin' <b>x</b> "` (khoảng trắng + nháy đơn + thẻ HTML) → đăng nhập thất bại đúng, thông báo chuẩn, KHÔNG render `<b>` thành in đậm — không có dấu hiệu injection

### UC-02 Liên kết "Phần mềm Bóc băng" (9 PASS · 1 FAIL · 1 BLOCKED)
- **MM_INTEG_11** — popup OAuth, đăng nhập user_DEV → "Trạng thái: đã đăng nhập"
- **MM_INTEG_12** — đăng xuất Phần mềm Bóc băng → chưa đăng nhập, outer vẫn sống
- **MM_INTEG_13** — đăng xuất outer rồi đăng nhập lại → reset về chưa đăng nhập (xác nhận qua trang mới, không phải cache)
- **MM_INTEG_14** — huỷ popup giữa chừng → vẫn "chưa đăng nhập". Quan sát phụ: dòng trạng thái phụ "Đang mở cửa sổ đăng nhập…" bị treo, không tự cập nhật khi popup đóng không hoàn tất (không chặn chức năng, chỉ là text cũ — ghi vào bài học UI)
- **MM_INTEG_15** — Kiểm tra kết nối khi đã đăng nhập → "Kết nối thành công tới https://mymeeting.vn."
- **MM_INTEG_16** — Kiểm tra kết nối khi chưa đăng nhập → **CÙNG thông báo y hệt MM_INTEG_15**. Ghi QUESTION (xem dưới), không tự kết luận bug — đúng yêu cầu thiết kế TC
- **MM_INTEG_18** — bấm lại "Đăng nhập Phần mềm Bóc băng" khi đã đăng nhập → không chồng phiên, vẫn đúng user_DEV
- **MM_INTEG_20** — staff → `/admin/connection` trực tiếp → chuyển hướng `/meetings`, không lộ gì
- **MM_INTEG_21** — staff → `/settings` trực tiếp → chuyển hướng `/meetings`

### UC-03 Quản lý người dùng (12 PASS · 2 BLOCKED)
- **MM_INTEG_22/23** — tạo `qa-autotest-nv-01` (Nhân viên), `qa-autotest-qt-01` (Quản trị viên) thành công
- **MM_INTEG_24/25** — bỏ trống Tên đăng nhập / Mật khẩu → không tạo, xác nhận qua reload (F5)
- **MM_INTEG_26** — tạo trùng `qa-autotest-trung-01` (mật khẩu khác, vai trò khác) → báo lỗi **"username already exists"**, KHÔNG ghi đè vai trò/mật khẩu cũ. **Khác hẳn hành vi ghi đè của MM_INTEG_42 (mã cuộc họp)** — hai đường code xử lý trùng khoá không giống nhau. Đóng Q-MYM-49
- **MM_INTEG_27** — nút "Xóa" disabled ở dòng chính mình
- **MM_INTEG_29** — vô hiệu `nv-01`: đối chứng dương (đăng nhập được trước) → vô hiệu → đăng nhập lại thất bại "Invalid username or password" (không phân biệt được với sai mật khẩu — ghi nhận)
- **MM_INTEG_30** — kích hoạt lại `nv-01` → đăng nhập lại thành công
- **MM_INTEG_31** — xoá `qa-autotest-qt-01` → verify qua F5 (D-02) → đăng nhập lại thất bại, xác nhận xoá thật
- **MM_INTEG_32** — đăng nhập bằng `qt-01` sau khi đã xoá → "Invalid username or password"
- **MM_INTEG_34** — nút tự đổi "Vô hiệu"→"Kích hoạt" sau khi bấm, không có nút "Vô hiệu" thứ 2 để bấm lại → UI tự chặn double-toggle bằng thiết kế
- **MM_INTEG_35** — staff → `/admin/users` trực tiếp → chuyển hướng `/meetings`

### UC-04 Quản lý cuộc họp (9/11 PASS · 1 FAIL · 1 BLOCKED)
- **MM_INTEG_36** — tạo cuộc họp đủ trường (mã tự sinh, tiêu đề "QA-AUTOTEST Họp kiểm thử", agenda) → thành công, xuất hiện trong Danh sách
- **MM_INTEG_37** — tạo cuộc họp bỏ trống Agenda (optional) → thành công, không lỗi ở ô Agenda, không chèn giá trị lạ
- **MM_INTEG_38** — tạo cuộc họp bỏ trống Tiêu đề → ghi nhận hành vi thật: **cho tạo được** (không chặn), không màn trắng, không lỗi JS — câu trả lời trực tiếp cho câu hỏi thiết kế TC (không giả định trước)
- **MM_INTEG_39** — luồng 6 bước happy path Cuộc họp→Tham dự→Diễn biến→Kết thúc→Bóc băng→Kết quả: cả 6 tab chuyển được, không lỗi
- **MM_INTEG_40** — vào "Diễn biến" khi CHƯA đăng nhập Phần mềm Bóc băng → ghi nhận hành vi thật: hiển thị trạng thái rõ ràng nhắc đăng nhập, không phải màn trắng
- **MM_INTEG_41** — xoá cuộc họp test → biến mất khỏi Danh sách (F5 xác nhận), truy cập thẳng URL cũ không mở lại được
- **MM_INTEG_42** — tạo lại cuộc họp với Mã TRÙNG mã đã tồn tại → **xác nhận lại bug ghi đè âm thầm** (mock: cuộc họp B ghi đè con trỏ của cuộc họp A). Phát hiện quan trọng: dữ liệu **phiên họp thật trên MyMeeting KHÔNG bị mất** — vẫn còn nguyên trong `/lab` → "Phiên họp" (trạng thái "Đã tạo", "Created from partner sandbox") sau khi mock đã trỏ sang cuộc họp B. **Hạ mức độ nghiêm trọng đánh giá ban đầu**: từ "có thể mất dữ liệu vĩnh viễn" xuống **Medium — mất liên kết (link), dữ liệu thật vẫn khôi phục được thủ công**. Đã dọn cả 2 phía (mock B + 2 phiên MyMeeting mồ côi từ MM_INTEG_36/39/41 và case này)
- **MM_INTEG_45** — hkg_staff vào /meetings: KHÔNG bị chuyển hướng (khác /admin/users, /admin/connection, /settings, /lab), form "Tạo cuộc họp" hiển thị đầy đủ, tạo cuộc họp "QA-AUTOTEST Họp staff" thành công → Nhân viên có quyền thao tác, không chỉ quyền xem
- **MM_INTEG_46** — hkg_admin tạo "QA-AUTOTEST Phạm vi vai trò" → đăng xuất, đăng nhập hkg_staff → **staff THẤY được** cuộc họp do admin tạo trong "Danh sách" dùng chung (không có phân tách theo người tạo) → staff **mở được** (không 403) → staff **xoá được** (nút "Xóa" hoạt động bình thường, đã verify qua reload). Đây là phép đo theo đúng thiết kế TC (không có kỳ vọng đúng/sai định trước) — xem Q2 ở Sổ câu hỏi để QA đánh giá có phải thiếu sót phân quyền không
- MM_INTEG_43 (FAIL) và MM_INTEG_44 (BLOCKED) — xem mục FAIL/BLOCKED phía trên

### UC-05 "/lab" — Thử nghiệm (8/8 PASS)
- **MM_INTEG_47** — nút "Phiên họp" mở đúng widget "Quản lý phiên trực tuyến"; 2 phiên mang mô tả "Created from partner sandbox" khớp đúng 2 cuộc họp mock đã liên kết
- **MM_INTEG_48** — nút "Diễn biến theo mã" với Mã phiên họp tự tạo (`d93874c8-...`, lấy qua network request `GET /api/v2/sessions`, không dùng fixture) → iframe hiển thị đúng phiên "QA-AUTOTEST UC05 phien lab", không lộ phiên khác
- **MM_INTEG_49** — nút "Bóc băng mới" mở đúng widget "Chuẩn bị bóc băng / Xử lý âm thanh cuộc họp" với control "Chạm để chọn file"; đã thật sự tải lên 1 file WAV tổng hợp (tông đơn, 2s, 31KB, tự sinh — dữ liệu thăm dò, không phải nghiệp vụ) để lấy **Mã bóc băng thật** dùng cho MM_INTEG_51, thay vì cần đến ET-01/dữ liệu fixture
- **MM_INTEG_50** — nút "Danh sách bóc băng" mở đúng widget, có cột trạng thái và ô "Tìm mã hoặc tên cuộc họp"
- **MM_INTEG_51** — nút "Bóc băng theo mã" với Mã bóc băng vừa tạo (`77a3c246-...`) → "Chi tiết Bóc băng" khớp đúng ID và tên "QA-AUTOTEST UC05 boc bang"
- **MM_INTEG_52** — widget "Cấu hình" nạp được, có src trỏ mymeeting.vn, hiển thị "Cấu hình hệ thống". **Phát hiện quan trọng (D-04):** tab mặc định khi mở widget là **"Quản lý Người nói"** — hiển thị NGAY danh sách tên người nói thật (Huy, Hoài, Hương, Minh, Đ/c A, Hiếu, Nam, Anh Phùng Bền…) mà KHÔNG cần bấm gì thêm. Điều kiện của TC gốc ("không mở tab Người nói") không thể tuân thủ đơn thuần bằng cách không bấm — phải chủ động chuyển tab ngay khi widget vừa mở mới tránh lộ. Đã chuyển sang tab "Nhận diện thương hiệu" trước khi chụp bằng chứng — ảnh không chứa PII
- **MM_INTEG_53** — nhập mã không tồn tại `KHONG-TON-TAI-999` → UI hiển thị rõ ràng "Không tìm thấy phiên" (đúng yêu cầu TC). Quan sát phụ: request nền trả **HTTP 401** (`/api/v2/sessions/KHONG-TON-TAI-999`) thay vì 404 — lựa chọn mã trạng thái lạ cho trường hợp "không tồn tại", nhưng KHÔNG ảnh hưởng tới thông báo hiển thị cho người dùng nên không chấm Fail — ghi vào Sổ câu hỏi (Q3) để Dev xác nhận có chủ đích không
- **MM_INTEG_54** — hkg_staff gõ thẳng URL `/lab` → chuyển hướng `/meetings`, nhất quán với MM_INTEG_20/21/35

## Dọn dẹp
- UC-01/UC-02 không tạo dữ liệu nghiệp vụ nào (chỉ đăng nhập/đăng xuất/kết nối) — không cần dọn.
- UC-03: `qa-autotest-qt-01` đã xoá (MM_INTEG_31). `qa-autotest-nv-01` **còn giữ lại** — là tiền đề
  cho MM_INTEG_36+ (chuỗi phụ thuộc UC-03→UC-04 không có, nhưng giữ để tránh tạo lại) — sẽ xoá cuối
  batch cùng sweeper.
- UC-04: mọi cuộc họp `QA-AUTOTEST *` tạo trong nhóm này đã xoá ngay sau case tạo ra nó (D-01), verify
  qua reload F5 (D-02): MM_INTEG_36/39/41 (dùng chung 1 cuộc họp xuyên suốt luồng), MM_INTEG_37, 42
  (cả bản gốc A và bản ghi đè B), 44, 45, 46. Case nào tạo phiên MyMeeting thật liên kết ("Đã liên kết
  phiên họp") đều dọn cả 2 phía — mock trước, rồi phiên mồ côi bên `/lab` → "Phiên họp" sau, xác nhận
  qua số đếm "Tổng cuộc họp" giảm đúng 1 mỗi lần.
- UC-05: cuộc họp "QA-AUTOTEST UC05 phien lab" (mock + phiên MyMeeting liên kết) và transcript
  "QA-AUTOTEST UC05 boc bang" (tạo thật ở MM_INTEG_49 để phục vụ MM_INTEG_51) đã xoá đủ cả 3 nơi —
  verify qua F5 (`/meetings` "Danh sách (2)" khôi phục) và qua widget (số đếm "Tổng cuộc họp" và
  "Tổng" transcript giảm đúng 1). File âm thanh tổng hợp tạm `qa-autotest-tone.wav`
  (`.playwright-mcp/`, dữ liệu thăm dò tự sinh, không phải nghiệp vụ) đã xoá khỏi máy.
- `qa-autotest-nv-01` (giữ lại từ UC-03 làm tiền đề UC-04) — **đã xoá ở sweeper cuối batch**, verify
  qua reload `/admin/users`: chỉ còn `admin`/`staff` (2 tài khoản fixture gốc). **Sạch toàn bộ batch —
  không còn dữ liệu `QA-AUTOTEST*`/`qa-autotest-*` nào trên cả hai hệ (mock + MyMeeting thật).**

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Dòng trạng thái phụ "Đang mở cửa sổ đăng nhập…" ở /admin/connection không tự xoá khi popup đóng mà không hoàn tất (huỷ hoặc login sai) | mở rộng MM_INTEG_14/19 lần review sau | chưa |
| L2 | Widget "Cấu hình" ở /lab mở mặc định vào tab "Quản lý Người nói" — lộ tên thật ngay khi mở, TC không thể "tránh mở tab đó" bằng cách không bấm | sửa lại điều kiện MM_INTEG_52: bắt buộc chuyển tab AN TOÀN ngay khi widget vừa nạp xong, trước khi thao tác/chụp bất kỳ gì khác | chưa |
| L3 | Danh sách cuộc họp (`/meetings`) không có `word-break`/`overflow-wrap` hay giới hạn hiển thị cho Tiêu đề dài — 1 tiêu đề dài kéo vỡ layout của TOÀN BỘ danh sách, không riêng dòng đó | thêm case kiểm layout khi có ≥2 cuộc họp cùng lúc, 1 cái tiêu đề dài | chưa |

## Sổ câu hỏi (QUESTIONS)

### Q1 — ĐÃ ĐÓNG 2026-08-25 (`decisions.md` D-17)
"Kiểm tra kết nối" không phân biệt trạng thái đăng nhập — QA xác nhận **thiếu sót**. Đã log
**BUG-MYM-008** (`defects/BUG-LIST.md`).

### Q2 — ĐÃ ĐÓNG 2026-08-25 (`decisions.md` D-16)
Nhân viên thấy/mở/xoá được cuộc họp do Quản trị tạo — QA xác nhận **thiết kế cố ý** (khác biệt duy
nhất giữa 2 vai trò là quyền sửa cấu hình tenant). **Không log bug cho MM_INTEG_46.**

### MM_INTEG_53 — không phải câu hỏi mới, đã gộp vào bug có sẵn
`GET /api/v2/sessions/{mã không tồn tại}` trả 401 thay vì 404 — cùng pattern với **BUG-MYM-002**
(`defects/BUG-LIST.md`, phát hiện từ MM_API_08/42). Đã gộp làm bằng chứng thứ 3, không tách câu hỏi
riêng — xem `defects/BUG-LIST.md` § BUG-MYM-002.

## Kết luận

**54/54 test case đã chạy — HẾT bộ.** PASS 48 · FAIL 2 · BLOCKED 4 · INVALIDATED 0.

| Trạng thái | Case | Ghi chú |
|---|---|---|
| FAIL | MM_INTEG_19, MM_INTEG_43 | 19 = ứng viên bug đã có sẵn (candidate #4), củng cố thêm bằng chứng. 43 = phát hiện mới (vỡ layout danh sách) |
| BLOCKED (TOOL/ENV) | MM_INTEG_17, 28, 33, 44 | Đều do giới hạn công cụ Playwright MCP: không thu hồi được token cụ thể (17), tab mới dùng chung cookie phiên (28/33), không có micro thật (44) — không phải lỗi sản phẩm |

**Việc cần QA quyết định (H-02, cổng Bug):**
1. MM_INTEG_19/candidate #4 — login không báo lỗi sai mật khẩu — đã có 2 bối cảnh độc lập xác nhận, đề xuất log chính thức
2. MM_INTEG_43 — tiêu đề dài làm vỡ layout toàn bộ danh sách cuộc họp — đề xuất log (Medium)
3. MM_INTEG_42 — vẫn tái hiện lỗi ghi đè âm thầm khi trùng mã cuộc họp — mức độ đã hạ (Medium, dữ liệu thật không mất, chỉ mất liên kết) — QA quyết định log hay chỉ ghi vào backlog cải tiến

**Cần chạy bù (không phải BLOCKED do sản phẩm, mà do công cụ):**
- MM_INTEG_17, 28, 33, 44 — cần trình duyệt/profile thật hoặc quyền thu hồi token cụ thể từ dev để đo đúng kịch bản

**Sổ câu hỏi:** cả 2 câu (Q1, Q2) đã được QA trả lời và đóng ngày 2026-08-25 — xem `decisions.md`
D-16/D-17. (MM_INTEG_53 đã gộp vào BUG-MYM-002, không tính là câu hỏi riêng.)

**Dọn dẹp:** đã xác nhận sạch 100% — không còn dữ liệu `QA-AUTOTEST*`/`qa-autotest-*` nào trên mock lẫn MyMeeting thật.

**ET-01/ET-02** (exploratory charter) chưa chạy — cần một lượt riêng có người lái, xem `charters_sandbox-ui_20260824.md`.
