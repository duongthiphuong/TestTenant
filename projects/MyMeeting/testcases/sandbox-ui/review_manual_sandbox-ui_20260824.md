# Review bộ test case manual — Tích hợp "Họp không giấy" (sandbox mock)

## Review Summary — Manual TC

- **Reviewer:** Jordan (QA Lead)
- **File reviewed:** `projects/MyMeeting/testcases/sandbox-ui/xuat-testcase-excel.js` (mảng `TEST_CASES`)
  + `testcase_sandbox-ui_20260824.xlsx` (bản xuất)
- **Đối chiếu với:** `blueprint_sandbox-ui_20260824.md` (QA duyệt `ok` nguyên trạng 2026-08-24) ·
  `charters_sandbox-ui_20260824.md` · `questions_sandbox-ui_20260824.md` ·
  `reports/ui/EXPLORATORY-LOGIN-20260824.md` (đóng vai trò spec) · `decisions.md` D-12/D-13/D-14 ·
  `references/techniques.md` · `references/learnings.md`
- **Total TCs:** 40 (`MM_INTEG_01`…`MM_INTEG_40`) + 2 charter ET   | **Date:** 2026-08-24

| Metric | Số lượng |
|--------|---------|
| TC đạt | 11 |
| TC có vấn đề | 29 |
| 🔴 Critical | 5 |
| 🟡 Major | 23 |
| 🟢 Minor | 15 |
| Missing TC | 9 |
| Duplicated TC | 0 |

> **Ghi chú về tiếng Việt:** đã quét toàn bộ 40 TC — **không có** tiếng Việt không dấu trong phần
> văn xuôi (tên case, tiền đề, bước, kỳ vọng). Hai chuỗi `sai-mat-khau-123` và `KHONG-TON-TAI-999`
> là **dữ liệu test cố ý**, không phải văn xuôi → **không** tính là vi phạm format. Không có Critical
> ngôn ngữ ở lượt này.

---

## Scorecard

| Dimension | Score | Nhận xét |
|-----------|-------|----------|
| **Technique Correctness** (áp đúng EP/BVA/DT/ST) | 6/10 | Kỷ luật `K-01` rất tốt: **không bịa một ngưỡng nào**, nhánh BVA bị chặn đúng bằng `Q-MYM-48`. Trừ điểm: `[ST]` của UC-03 **không có chuyển ✗ nào** (#19); `MM_INTEG_05` gộp 2 giá trị không hợp lệ (#6); `MM_INTEG_12/13` gắn `[ST]` nhưng là quan sát trạng thái, không phải chuyển trạng thái; `MM_INTEG_32` gắn `[EG]` nhưng bản chất là phân quyền (#23); đại diện EP mơ hồ ở `MM_INTEG_34/37` (#18) |
| **Coverage** (độ phủ requirement) | 6/10 | **40/40 nhánh blueprint có TC, không thiếu, không vượt phạm vi** — tỉ lệ hiếm gặp. Trừ điểm: mitigation của `Q-MYM-48` ghi trong blueprint (TC EG dò ký tự đặc biệt) **bị rơi mất** (#4); phân quyền mới phủ 2/4 mục nav bị ẩn — thiếu `/admin/connection`, màn hiển thị JWT trần (#27) |
| **Clarity** (độ rõ ràng) | 7/10 | Bước đánh số đúng chuẩn, mỗi bước một hành động, có dữ liệu thật, không có expected lẫn trong cột Steps. Trừ điểm: "Xác nhận nếu có hộp thoại" (#25), "Mã hợp lệ" không nói lấy ở đâu (#18), `MM_INTEG_39` không rõ nhập vào ô nào (#24) |
| **Completeness** (đầy đủ thông tin) | 5/10 | Thiếu 4 thứ có hệ thống: ghi chú dọn dữ liệu (#2), mệnh đề phụ thuộc `BLOCKED` (#20), tiền đề đăng nhập Phần mềm Bóc băng cho nhóm `/lab` (#16), dấu vân tay môi trường trong file giao nộp (#22) |
| **Effectiveness** (khả năng bắt bug) | 5/10 | `MM_INTEG_19`/`31` là hai case săn bug thật sự tốt. Nhưng bộ có **ba phép đo rỗng**: `MM_INTEG_28` khẳng định "lọc đúng" trên danh sách chắc chắn rỗng (#13); `MM_INTEG_12` không phân biệt được với `13` (#10); `MM_INTEG_35/36/38` chỉ khẳng định "hiển thị iframe" (#40, #41). Và một cái bẫy nặng: `MM_INTEG_21` sẽ **PASS oan** vì dữ liệu bị `MM_INTEG_19` làm hỏng (#3) |
| **Independence** (độc lập giữa các TC) | 4/10 | Chuỗi phụ thuộc dài (08→09→10, 15→19→21→22, 25→28→30→31) mà **không TC nào khai báo phụ thuộc**; một tiền đề hỏng kéo theo nhiều TC bị đếm thành nhiều lỗi (`E-05`) |
| **Overall Quality** | **6/10** | Khung đúng, kỷ luật `K-01` tốt, bám blueprint tuyệt đối — nhưng chưa chạy được an toàn: rò mật khẩu vào repo, không có đường dọn dữ liệu, và một phép đo sẽ cho kết quả sai mà không ai biết |

---

## Chi tiết từng TC có vấn đề

### #1 · `MM_INTEG_01`, `02`, `06`, `07`, `10` — mật khẩu thật ghi trần trong file commit được
**Severity:** 🔴 Critical   **Kỹ thuật:** — (vi phạm `D-04`)
**Vấn đề:**
- Cột `Các bước thực hiện` của 5 TC ghi **nguyên văn mật khẩu thật** của hai tài khoản mock
  `admin` và `staff`. Cả `xuat-testcase-excel.js` lẫn `testcase_sandbox-ui_20260824.xlsx`
  **không nằm trong `.gitignore`** (đã kiểm: chỉ `BUG-LIST.xlsx` và `PQ-testcase.xlsx` được loại) →
  mật khẩu sẽ đi thẳng vào lịch sử git.
- `AGENTS.md` mục "Việc KHÔNG được làm": *"Ghi mật khẩu / email thật / dữ liệu cá nhân vào file
  kết quả — `D-04`"*, và *"Private repo không phải secret vault"*.
- Chính bộ tài liệu này đã có mẫu đúng ngay bên cạnh: `MM_INTEG_08` viết `"Có tài khoản user_DEV
  hợp lệ (account.md)"` — dùng alias, trỏ về sổ. Còn `README.md` dự án §6 ghi rõ *"dùng alias
  `user_QC` trong mọi file kết quả"*.
- Cùng chuỗi mật khẩu này còn nằm ở `blueprint_sandbox-ui_20260824.md` và
  `reports/ui/EXPLORATORY-LOGIN-20260824.md` — **ba file, cùng một lỗi**. Ngoài phạm vi bộ TC, nhưng
  phải báo để QA quyết có dọn lịch sử hay không (kho này đã từng làm một lần, 2026-08-07).
**Đề xuất:** thay ở cả 5 TC, dùng nguyên văn:
- `MM_INTEG_01` · tiền đề: `- Chưa đăng nhập, truy cập được https://integration-sandbox.ddns.net/login`
  `- Tài khoản hkg_admin (Tên đăng nhập + Mật khẩu lấy ở account.md — KHÔNG ghi vào file kết quả, D-04)`
- `MM_INTEG_01` · bước 2–3: `2. Nhập Tên đăng nhập của hkg_admin (account.md)` /
  `3. Nhập Mật khẩu của hkg_admin (account.md)`
- `MM_INTEG_02` · tương tự với `hkg_staff`.
- `MM_INTEG_06` · bước 2: `2. Nhập tài khoản hkg_admin (account.md)`
- `MM_INTEG_07` · bước 1: `1. Đăng nhập bằng hkg_admin (account.md)`
- `MM_INTEG_10` · bước 2: `2. Đăng nhập lại bằng hkg_admin (account.md)`
- Giữ nguyên `sai-mat-khau-123` ở `MM_INTEG_03` (chuỗi bịa, không phải credential).
- `Test@123456` (mật khẩu user test tự tạo) được giữ **với điều kiện** user đó bị dọn sau lượt chạy
  — xem #2. Nếu không dọn, nó trở thành tài khoản sống có mật khẩu công khai trong repo.

### #2 · Toàn bộ bộ TC — không có một dòng dọn dữ liệu nào (`D-01`, `D-02`)
**Severity:** 🔴 Critical   **Kỹ thuật:** — (vi phạm `D-01`)
**Vấn đề:**
- Bộ TC tạo ra ít nhất 7 nhóm dữ liệu và **không TC nào ghi cách dọn**:
  `qa-test-nv-01` (15) · `qa-test-qt-01` (16 — **tài khoản Quản trị viên**) · `qa-test-nv-02` (18,
  nếu hoá ra tạo được) · user trùng ở (19) · cuộc họp ở (25), (26), (32) · cuộc họp A + bản ghi đè ở (31).
- Nguy hiểm hơn: `README.md` dự án §7 nói rõ *"Dữ liệu do QA tạo ra trên hệ thống thì **không** phải
  fixture — phải dọn ngay sau từng case"*, và `D-12` cho biết mỗi cuộc họp tạo qua mock **sinh phiên
  bên MyMeeting** mang mô tả `"Created from partner sandbox"`. Tức là rác nằm ở **hai hệ**, không chỉ
  trong mock. Bộ TC hiện tại không nhắc tới vế MyMeeting.
- `MM_INTEG_23` có xoá `qa-test-qt-01` nhưng đó là **phép đo**, không phải cleanup — nếu `MM_INTEG_23`
  ghi `Blocked`, một tài khoản **Quản trị viên** với mật khẩu đang nằm công khai trong repo (#1) sẽ
  sống tiếp trên sandbox.
- `AGENTS.md`: *"Kết thúc batch đã tạo `QA-AUTOTEST` mà chưa dọn"* nằm trong danh sách việc KHÔNG
  được làm.
**Đề xuất:** thêm dòng `★` ở **cuối cột Kết quả mong đợi** theo đúng mẫu đã chấp nhận trong
`learnings.md`, nguyên văn:
- `MM_INTEG_15`: `★ Sau case: giữ qa-test-nv-01 tới hết MM_INTEG_22, sau đó xoá ở /admin/users → tải lại trang xác nhận dòng đã mất (D-02)`
- `MM_INTEG_16`: `★ Sau case: nếu MM_INTEG_23 không chạy được, vẫn phải xoá qa-test-qt-01 ngay trong lượt — không để lại tài khoản Quản trị viên trên sandbox (D-01)`
- `MM_INTEG_18`: `★ Sau case: nếu hệ vẫn tạo được qa-test-nv-02, xoá ngay và ghi lại đây là hành vi ngoài dự kiến`
- `MM_INTEG_25` / `26` / `32`: `★ Sau case: ghi lại Mã cuộc họp; xoá cuộc họp ở /meetings, rồi mở /lab → "Phiên họp" kiểm phiên tương ứng (mô tả "Created from partner sandbox", D-12) — nếu phiên còn sót bên MyMeeting thì ghi vào báo cáo, KHÔNG tự xoá dữ liệu tenant user_DEV mà chưa hỏi`
- `MM_INTEG_31`: `★ Sau case: xoá cả cuộc họp A và bản ghi đè; ghi lại Mã cuộc họp X và Mã phiên họp cũ vào báo cáo trước khi xoá (là bằng chứng cho ứng viên bug)`
- Thêm **một mục checklist dọn cuối lượt** vào `charters_sandbox-ui_20260824.md` hoặc file kết quả:
  `Dọn cuối lượt: /admin/users không còn tài khoản nào bắt đầu bằng "qa-" · /meetings không còn cuộc họp nào có tiêu đề bắt đầu bằng tiền tố test · /lab → "Phiên họp" không còn phiên test nào mô tả "Created from partner sandbox" tạo trong ngày chạy`

### #3 · `MM_INTEG_19` phá dữ liệu của `MM_INTEG_21`/`22` — TC 21 sẽ PASS oan
**Severity:** 🔴 Critical   **Kỹ thuật:** EG / ST
**Vấn đề:**
- `MM_INTEG_19` cố ý tạo trùng `qa-test-nv-01` với **mật khẩu khác** (`Khac@123456`) và chính TC đó
  thừa nhận một nhánh kết cục là *"ghi đè mật khẩu/vai trò của qa-test-nv-01"*.
- `MM_INTEG_21` (chạy sau, theo thứ tự ID) lại đăng nhập `qa-test-nv-01` bằng mật khẩu **cũ**
  `Test@123456` và kỳ vọng *"Đăng nhập THẤT BẠI"*.
- Nếu nhánh ghi đè xảy ra thật, `MM_INTEG_21` sẽ thất bại đăng nhập **vì mật khẩu đã đổi**, chứ không
  phải vì tài khoản bị vô hiệu — và tester ghi `Passed`. Đây đúng dạng hỏng `E-01`: *"script chạy
  trơn tru, số liệu là rác"*. `MM_INTEG_22` dính y hệt theo chiều ngược lại (kỳ vọng
  "Đăng nhập THÀNH CÔNG" sẽ Fail oan).
- Không phải giả định xa: `Q-MYM-49` ghi rõ đây là rủi ro có thật, cùng loại với `MM_INTEG_31` đã
  xác nhận.
**Đề xuất:** tách dữ liệu, không sửa thứ tự chạy. Nội dung thay thế cho `MM_INTEG_19`:
- Tên case: `Tạo người dùng trùng tên đăng nhập đã tồn tại (qa-test-trung-01) — nghi ngờ ghi đè âm thầm`
- Tiền đề: `⚠ CẢNH BÁO AN TOÀN DỮ LIỆU: chỉ dùng username test tự tạo trong chính case này. TUYỆT ĐỐI KHÔNG dùng admin/staff, và KHÔNG dùng qa-test-nv-01 (đang là dữ liệu tiền đề của MM_INTEG_21/22) — MM_INTEG_31 đã xác nhận thao tác "tạo trùng khoá" trong app này có thể ghi đè âm thầm dữ liệu cũ, không cảnh báo.`
- Bước: `1. Ở /admin/users, tạo user qa-test-trung-01 / Test@123456, vai trò Nhân viên`
  `2. Ghi lại vai trò và trạng thái "Đang dùng" của dòng vừa tạo`
  `3. Nhập lại Tên đăng nhập: qa-test-trung-01 (trùng)`
  `4. Nhập Mật khẩu khác: Khac@123456`
  `5. Chọn Vai trò khác với bước 1: Quản trị viên`
  `6. Click "Tạo"`
- Kết quả mong đợi: `6. Ghi nhận hành vi thật xảy ra — một trong hai: (a) báo lỗi trùng tên, danh sách vẫn đúng 1 dòng qa-test-trung-01, vai trò vẫn "Nhân viên"; hoặc (b) ghi đè âm thầm (vai trò đổi thành "Quản trị viên" và/hoặc mật khẩu cũ hết dùng được) mà không cảnh báo. Bắt buộc kiểm: số dòng qa-test-trung-01 trong danh sách sau khi tải lại trang (1 hay 2), vai trò hiện tại, và mật khẩu nào còn đăng nhập được. Nếu là (b) → xếp cùng loại ứng viên bug với MM_INTEG_31, báo QA xác nhận (H-02) trước khi log. ★ Sau case: xoá qa-test-trung-01, tải lại trang xác nhận đã mất (D-02)`

### #4 · Mitigation của `Q-MYM-48` ghi trong blueprint nhưng không TC nào thực hiện
**Severity:** 🔴 Critical   **Kỹ thuật:** EG
**Vấn đề:**
- Blueprint, mục ⚠ CHỖ HỞ: *"`Q-MYM-48` … không viết được BVA, **chỉ 1 TC EG chung dò ký tự đặc
  biệt cơ bản trong mỗi UC liên quan**"*. UC liên quan = UC-01 (username/password), UC-03 (username),
  UC-04 (mã cuộc họp / tiêu đề).
- Quét cả 7 TC gắn `[EG]`: `06` double-submit · `07` Back · `14` sai mật khẩu popup · `19` trùng
  username · `20` tự xoá · `31` mã trùng · `32` vai trò. **Không có TC nào dò ký tự đặc biệt.**
- Nguyên nhân gốc là **blueprint tự mâu thuẫn**: ma trận phủ phân bổ EG 2/1/2/2/1 = 8 ô, đã bị 7
  nhánh có tên chiếm hết — không còn chỗ cho mitigation mà chính blueprint hứa. Đây lặp lại đúng bài
  học `learnings.md` 2026-08-20 (#1, #31): *"Blueprint phải tự nhất quán trước khi đóng cổng duyệt —
  tổng dòng UC = tổng các nhánh con"*, và ở đó cũng là một nhánh `[EG]` bị bỏ rơi lặng lẽ.
- Hệ quả: `Q-MYM-48` đóng lại nhánh BVA (đúng, `K-01`) nhưng **phần bù đã thoả thuận thì không có** —
  toàn bộ nhóm lỗi mã hoá/ký tự (Unicode, `'`, `<script>`, khoảng trắng đầu/cuối) không được chạm tới
  trong một app có iframe xuyên hệ.
**Đề xuất:** thêm 3 TC vào đúng nhóm `[EG]` của UC-01/03/04 (kéo theo đánh số lại — xem ghi chú cuối
báo cáo), nội dung:
- **UC-01 `[EG]`** — Tên case: `Đăng nhập với Tên đăng nhập chứa ký tự đặc biệt và khoảng trắng đầu/cuối`
  Bước: `1. Truy cập /login` `2. Nhập Tên đăng nhập: " admin' <b>x</b> "` (giữ nguyên khoảng trắng đầu/cuối)
  `3. Nhập Mật khẩu của hkg_admin (account.md)` `4. Click "Đăng nhập"`
  Kỳ vọng: `4. Đăng nhập thất bại với đúng thông báo "Invalid username or password" — KHÔNG được đăng nhập vào bằng tài khoản admin (tức hệ không tự cắt khoảng trắng rồi bỏ qua phần còn lại), KHÔNG hiện thông báo lỗi hệ thống/stack trace, KHÔNG render thẻ <b> thành chữ đậm ở bất kỳ đâu trên trang`
- **UC-03 `[EG]`** — Tên case: `Tạo người dùng với Tên đăng nhập chứa Unicode tiếng Việt, emoji và ký tự đặc biệt`
  Bước: `1. Ở /admin/users, nhập Tên đăng nhập: qa-test-đặc-biệt_<script>'"&` `2. Nhập Mật khẩu: Test@123456` `3. Click "Tạo"`
  Kỳ vọng: `3. Ghi nhận hành vi thật: HOẶC bị chặn kèm thông báo đọc được, HOẶC tạo thành công. Bắt buộc, dù nhánh nào: chuỗi hiển thị lại trong danh sách đúng nguyên văn (không mất dấu tiếng Việt, không thành ???), KHÔNG có đoạn <script> được trình duyệt thực thi, không lỗi JS chưa bắt ở Console. ★ Sau case: xoá tài khoản vừa tạo nếu tạo được (D-02)`
- **UC-04 `[EG]`** — Tên case: `Tạo cuộc họp với Tiêu đề chứa Unicode, emoji và chuỗi rất dài (1.000 ký tự)`
  Bước: `1. Giữ nguyên Mã cuộc họp tự sinh` `2. Nhập Tiêu đề: "QA Họp kiểm thử 🎤 <b>x</b> " + chuỗi "a" lặp 1.000 lần` `3. Click "Tạo & mở"`
  Kỳ vọng: `3. Ghi nhận hành vi thật: HOẶC bị chặn kèm thông báo nêu giới hạn (ghi lại con số — đây là câu trả lời trực tiếp cho Q-MYM-48), HOẶC tạo thành công. Bắt buộc: tiêu đề hiển thị lại đúng nguyên văn phần đầu, không vỡ layout danh sách, không lỗi JS chưa bắt, và iframe "Diễn biến" vẫn nạp được với cuộc họp này. ★ Sau case: xoá cuộc họp (D-01)`
- Nếu QA **không** muốn mở rộng 3 TC: cần ghi thẳng vào `Q-MYM-48` là *"chấp nhận không phủ nhóm ký
  tự đặc biệt ở lượt này"* — để lần sau không ai tưởng nó đã được phủ.

### #5 · ~25 TC dựa trên quan sát UI không có trong bất kỳ file bằng chứng nào
**Severity:** 🟡 Major   **Kỹ thuật:** — (assumption check, `X-01`)
**Vấn đề:**
- File bằng chứng duy nhất (`EXPLORATORY-LOGIN-20260824.md`) chỉ phủ: `/login`, phân quyền nav 5 vs 1
  mục, thông báo `"Invalid username or password"`, `/admin/connection`, popup OAuth, iframe Diễn
  biến/Bóc băng. `decisions.md` D-12 bổ sung `/lab` → "Phiên họp" và mô tả `"Created from partner sandbox"`.
- **Không truy được về đâu** các chi tiết sau, mà TC lại khẳng định như sự thật: cột `"Đang dùng"`
  giá trị `"Có"` và nhãn `"admin (bạn)"` (20, 21) · nút `"Vô hiệu"` (21) · dropdown Vai trò với
  giá trị `"Quản trị viên"` (16) · nút `"Tạo"` (15–19) · nút `"Tạo & mở"` và ô `"Chương trình/agenda"`
  (25–27) · 4 URL tab `/attend`, `/live`, `/end`, `/boc-bang` (28) · chuỗi
  `"Kết nối thành công tới https://mymeeting.vn."` (12) · tên 6 nút trong khối "Mở nhanh" (33–38) ·
  nút `"Mở theo mã đã nhập"` và khối `"Ngữ cảnh"` (34, 39).
- Blueprint có khai *"đo trực tiếp trên integration-sandbox.ddns.net"* nhưng **phép đo đó không để
  lại hiện vật nào**. Hậu quả cụ thể khi chạy: một TC Fail vì sai tên nút thì không phân biệt được
  *"app đã đổi"* với *"TC chép sai từ đầu"* — đúng loại nhầm lẫn `E-05` sinh ra bug oan.
**Đề xuất:**
- Trước khi chạy bộ TC, bổ sung `reports/ui/EXPLORATORY-SANDBOX-UI-20260824.md` theo đúng khuôn dấu
  vân tay của file đăng nhập (URL · phiên bản `⚠ chưa xác định — Q-MYM-41` · thời điểm · alias tài
  khoản), ghi lại 4 mục: (1) ảnh/chép chữ toàn bộ form + bảng ở `/admin/users`; (2) form tạo ở
  `/meetings` và 6 tab kèm URL thật; (3) khối "Mở nhanh" + "Ngữ cảnh" ở `/lab` với tên nút nguyên
  văn; (4) thông báo của nút "Kiểm tra kết nối" ở **cả hai** trạng thái.
- Cho tới khi có file đó, ghi vào `Điều kiện tiên quyết` của nhóm UC-03/04/05 một dòng chung:
  `- Tên nút/nhãn cột trong case này lấy từ lượt khám phá 2026-08-24; nếu giao diện lệch, ghi Blocked + cập nhật TC, KHÔNG ghi Failed (E-05)`

### #6 · `MM_INTEG_05` — một TC chứa 2 giá trị không hợp lệ
**Severity:** 🟡 Major   **Kỹ thuật:** EP
**Vấn đề:**
- Case bỏ trống **cả** Tên đăng nhập **và** Mật khẩu. `techniques.md`: *"Mỗi TC chỉ chứa đúng một
  giá trị không hợp lệ. Gộp lỗi thì lỗi đầu tiên chặn mất lỗi sau"*. Nếu app chỉ validate ô Tên đăng
  nhập, TC vẫn Pass và **không ai biết ô Mật khẩu không có validate** — đúng loại lỗ hổng mà EP sinh
  ra để bịt.
- Bất nhất ngay trong cùng bộ: UC-03 tách đúng thành 2 TC (`MM_INTEG_17` bỏ trống username,
  `MM_INTEG_18` bỏ trống mật khẩu). UC-01 lẽ ra phải cùng chuẩn.
**Đề xuất:** tách thành 3 TC trong nhóm `UC-01 › [EP] Lớp tương đương — tài khoản`:
- `Đăng nhập thất bại khi bỏ trống Tên đăng nhập (mật khẩu hợp lệ)` — bước: nhập Mật khẩu của
  hkg_admin, để trống Tên đăng nhập, click "Đăng nhập".
- `Đăng nhập thất bại khi bỏ trống Mật khẩu (tên đăng nhập hợp lệ)` — bước: nhập Tên đăng nhập
  `admin`, để trống Mật khẩu, click "Đăng nhập".
- `Đăng nhập thất bại khi bỏ trống cả Tên đăng nhập và Mật khẩu` — giữ nguyên case hiện tại.
- Kỳ vọng chung cho cả 3, viết theo #7 bên dưới.

### #7 · `MM_INTEG_05` — kỳ vọng "KHÔNG có request POST /api/auth/login" chưa có mốc đo
**Severity:** 🟡 Major   **Kỹ thuật:** EP
**Vấn đề:**
- Kỳ vọng khẳng định app chặn ở client. `EXPLORATORY-LOGIN-20260824.md` §3 chỉ đo được request cho
  case **sai mật khẩu** (`POST /api/auth/login` → `401`); **không có phép đo nào** cho case bỏ trống.
- Đây là suy rộng từ hành vi của một case khác — đúng ranh giới đã chốt trong `learnings.md`:
  *"có nguồn đo hoặc nguồn spec → giữ; suy rộng từ endpoint khác → hạ xuống kỳ vọng có nguồn"*.
- Rủi ro cụ thể: nếu app gửi request rồi nhận `400`/`401` và hiện lỗi (hành vi hoàn toàn chấp nhận
  được), TC này ghi `Failed` → bug oan.
**Đề xuất:** thay cột `Kết quả mong đợi` bằng:
`5. Không đăng nhập được: vẫn ở /login, KHÔNG chuyển sang /meetings, không có tài khoản nào hiển thị ở góc phải trên.`
`- Ghi lại hành vi thật ở tab Network: có hay không request POST /api/auth/login; nếu có thì ghi mã trả về. Cả hai nhánh (chặn ở client / chặn ở server) đều chấp nhận được — điều KHÔNG chấp nhận được là request trả 2xx hoặc trang chuyển sang trạng thái đã đăng nhập.`
`- Ghi lại nguyên văn thông báo hiển thị cho người dùng (nếu có) — dùng để đối chiếu với MM_INTEG_17/18.`

### #8 · `MM_INTEG_08` — tiền đề "chưa đăng nhập" mâu thuẫn với trạng thái mặc định đã quan sát
**Severity:** 🟡 Major   **Kỹ thuật:** ST
**Vấn đề:**
- Tiền đề yêu cầu `Trạng thái Phần mềm Bóc băng: chưa đăng nhập`. Nhưng bằng chứng §4 ghi:
  *"Từ `/admin/connection`, trạng thái ban đầu **đã 'đã đăng nhập'** (kết nối cũ còn sống từ trước)"*.
- Tester mở máy lên gặp đúng tình huống đó sẽ hoặc ghi `Blocked`, hoặc tự bấm "Đăng xuất Phần mềm
  Bóc băng" rồi **không ghi lại** — làm hỏng cả `MM_INTEG_09` (case đo chính thao tác đăng xuất đó).
**Đề xuất:** đổi tiền đề và thêm bước 0:
- Tiền đề: `- Đã đăng nhập "Họp không giấy" bằng hkg_admin` `- Có tài khoản user_DEV hợp lệ (account.md) — theo D-13, dùng đúng user_DEV, KHÔNG dùng user_QC (lệch tenant)` `- Nếu MM_INTEG_09 chưa chạy: xem bước 0`
- Bước: `0. Vào /admin/connection. Nếu trạng thái đang là "đã đăng nhập" (mặc định thường gặp — xem EXPLORATORY-LOGIN-20260824 §4), bấm "Đăng xuất Phần mềm Bóc băng" để đưa về "chưa đăng nhập". Bước này là dựng tiền đề, KHÔNG tính vào phép đo của case.`

### #9 · `MM_INTEG_08`–`13` — thiếu cảnh báo che JWT khi chụp bằng chứng
**Severity:** 🟡 Major   **Kỹ thuật:** — (`D-04` + `E-03`)
**Vấn đề:**
- Cả 6 TC thao tác trên `/admin/connection`. Bằng chứng §5 ghi: *"Ô 'Phiên đăng nhập' hiển thị JWT
  **trần trên UI** (không che)"*, kèm claim `email` thật.
- `E-03` bắt buộc PASS phải có artifact (thường là ảnh chụp màn hình). Chụp nguyên màn `/admin/connection`
  = commit một access token còn hạn + email thật vào repo. Đây đúng lý do `.gitignore` chặn `PROBE-*.html`.
**Đề xuất:** thêm vào `Điều kiện tiên quyết` của cả `MM_INTEG_08`–`13` (và mọi TC sau này chạm màn này):
`- ⚠ D-04 khi thu bằng chứng: màn /admin/connection hiển thị JWT trần ở ô "Phiên đăng nhập" và mật khẩu ứng dụng ở mục "Nâng cao — phiên máy chủ". Ảnh chụp phải cắt bỏ hoặc bôi đen hai vùng này trước khi lưu vào reports/. Tuyệt đối không chép giá trị token vào file kết quả.`

### #10 · `MM_INTEG_12` — "Kiểm tra kết nối" có thể trả cùng thông báo ở cả hai trạng thái
**Severity:** 🟡 Major   **Kỹ thuật:** ST
**Vấn đề:**
- `MM_INTEG_12` kỳ vọng `"Kết nối thành công tới https://mymeeting.vn."` khi **đã** đăng nhập;
  `MM_INTEG_13` để ngỏ khi **chưa** đăng nhập.
- Nếu nút chỉ ping host (rất có thể, vì thông báo nhắc tới **URL** chứ không nhắc tới **tài khoản**),
  nó sẽ trả cùng một câu ở cả hai trạng thái. Khi đó `MM_INTEG_12` là **phép đo rỗng**: nó Pass kể cả
  khi tính năng hoàn toàn không nhìn tới phiên đăng nhập.
- Cặp TC này đang tách nhau nên không ai đối chiếu — mà chính phép đối chiếu mới là thứ có giá trị.
**Đề xuất:** giữ `MM_INTEG_12` nguyên, sửa `Kết quả mong đợi` của `MM_INTEG_13` thành:
`1. Ghi lại NGUYÊN VĂN thông báo hiển thị.`
`- Bắt buộc: không phải màn trắng, không lỗi JS chưa bắt (kiểm Console).`
`- Đối chiếu bắt buộc với MM_INTEG_12: nếu thông báo TRÙNG nguyên văn với lúc đã đăng nhập → nút "Kiểm tra kết nối" không phản ánh trạng thái phiên, ghi thành QUESTION cho dev và đánh dấu MM_INTEG_12 là phép đo không phân biệt được trạng thái (không tự kết luận là bug).`
`- Nếu thông báo khác nhau: ghi cả hai chuỗi vào báo cáo để lần chạy sau dùng làm mốc.`

### #11 · `MM_INTEG_21` — thiếu đối chứng dương trước khi vô hiệu hoá
**Severity:** 🟡 Major   **Kỹ thuật:** ST
**Vấn đề:**
- TC vô hiệu `qa-test-nv-01` rồi thử đăng nhập và kỳ vọng thất bại. Nhưng **chưa từng có phép đo nào
  chứng minh tài khoản đó đăng nhập được trước khi bị vô hiệu** — `MM_INTEG_15` chỉ kiểm dòng xuất
  hiện trong danh sách.
- Nếu user tạo ra vốn đã không đăng nhập được (chẳng hạn hệ đặt trạng thái chờ, hoặc mật khẩu không
  được lưu như nhập), TC vẫn Pass và kết luận "vô hiệu hoá hoạt động đúng" là sai hoàn toàn.
- Cộng thêm #3, đây là TC dễ cho kết quả sai nhất trong bộ.
**Đề xuất:** thay `Các bước thực hiện` và `Kết quả mong đợi`:
- Bước: `1. Đăng xuất khỏi admin, đăng nhập bằng qa-test-nv-01/Test@123456 (đối chứng dương)`
  `2. Đăng xuất, đăng nhập lại bằng hkg_admin, vào /admin/users`
  `3. Ở dòng qa-test-nv-01, click "Vô hiệu"`
  `4. Đăng xuất khỏi admin`
  `5. Thử đăng nhập lại bằng qa-test-nv-01/Test@123456`
- Kỳ vọng: `1. Đăng nhập THÀNH CÔNG, vào /meetings với nhãn vai trò "Nhân viên" — đối chứng dương, nếu bước này đã thất bại thì cả case ghi Blocked, KHÔNG ghi Passed/Failed (E-04)`
  `3. Cột "Đang dùng" của dòng qa-test-nv-01 đổi từ "Có" sang giá trị biểu thị đã tắt (ghi lại nguyên văn giá trị thật)`
  `5. Ở lại /login, không vào được /meetings. Ghi lại nguyên văn thông báo — nếu trùng "Invalid username or password" thì ghi chú: thông báo không phân biệt được "sai mật khẩu" với "tài khoản bị vô hiệu" (ghi nhận, không tự kết luận là bug)`

### #12 · `MM_INTEG_23` và `MM_INTEG_30` — xoá nhưng không verify theo `D-02`
**Severity:** 🟡 Major   **Kỹ thuật:** ST
**Vấn đề:**
- Cả hai chỉ kỳ vọng *"không còn xuất hiện trong danh sách"*. `D-02` yêu cầu `delete() → đọc lại →
  xác nhận đã mất`; "biến mất khỏi bảng đang mở" có thể chỉ là bảng ở client tự bỏ dòng, dữ liệu vẫn
  còn — tải lại trang là thấy.
- Với `MM_INTEG_23`, thứ cần chắc chắn hơn cả là **tài khoản Quản trị viên đó không đăng nhập được nữa**.
- Với `MM_INTEG_30`, blueprint đã ghi nhận app có kiểu "mất con trỏ nhưng dữ liệu còn" (`MM_INTEG_31`)
  — nên phải kiểm cả URL trực tiếp và phía MyMeeting.
**Đề xuất:**
- `MM_INTEG_23` · thêm bước `3. Tải lại trang /admin/users (F5)` và `4. Đăng xuất, thử đăng nhập bằng qa-test-qt-01/Test@123456`;
  kỳ vọng: `3. Sau khi tải lại, dòng qa-test-qt-01 vẫn không xuất hiện (D-02)` / `4. Đăng nhập THẤT BẠI — tài khoản đã thực sự bị xoá, không chỉ ẩn khỏi danh sách`
- `MM_INTEG_30` · thêm bước `3. Tải lại /meetings (F5)` và `4. Truy cập thẳng URL /meetings/{mã cuộc họp vừa xoá}`;
  kỳ vọng: `3. Sau khi tải lại, cuộc họp vẫn không có trong "Danh sách"` / `4. Không mở được trang chi tiết — hiển thị thông báo không tìm thấy, KHÔNG hiển thị dữ liệu cũ của cuộc họp đã xoá` / `- Ghi lại: sau khi xoá cuộc họp, phiên tương ứng bên MyMeeting (mô tả "Created from partner sandbox", xem qua /lab → "Phiên họp") còn hay mất — chỉ ghi nhận, chưa kết luận (D-01/D-12)`

### #13 · `MM_INTEG_28` — khẳng định "lọc đúng theo mã phiên họp" trên một danh sách chắc chắn rỗng
**Severity:** 🟡 Major   **Kỹ thuật:** ST
**Vấn đề:**
- Tiền đề là cuộc họp test **vừa tạo ở `MM_INTEG_25`**. Cuộc họp mới chưa chạy "Diễn biến", chưa có
  bản bóc băng nào — blueprint còn ghi rõ một cuộc họp mới có "Phiên họp"/"Bóc băng" ở trạng thái
  `"chưa có"`.
- Vậy kỳ vọng *"lọc đúng theo mã phiên họp của cuộc họp test — không lẫn bóc băng của cuộc họp khác"*
  sẽ **luôn đúng trên danh sách rỗng**, kể cả khi bộ lọc hỏng hoàn toàn. Đây là phép đo rỗng, đúng
  loại `E-01` mà lượt review API 2026-08-20 đã dính.
- Bằng chứng gốc (§Bổ sung lượt 2) đo tính năng lọc này trên **"Họp điều hành 1"** — cuộc họp đã có
  phiên thật. TC lại chuyển sang cuộc họp trắng mà giữ nguyên câu kết luận.
**Đề xuất:** thêm tiền đề và viết lại vế lọc:
- Tiền đề: `- Cuộc họp test đã có ÍT NHẤT 1 bản bóc băng (chạy ET-01 hoặc tạo qua /lab → "Bóc băng mới" trước; ghi lại Mã bóc băng)` `- Biết trước ít nhất 1 Mã bóc băng thuộc cuộc họp KHÁC để làm đối chứng âm` `- Nếu không tạo được bản bóc băng nào: cả case ghi Blocked, KHÔNG ghi Passed (E-03)`
- Kỳ vọng bước 4: `4. Tab "Bóc băng" hiển thị iframe danh sách bóc băng. Ghi lại số bản hiển thị (N ≥ 1). Mọi bản trong danh sách đều thuộc Mã phiên họp của cuộc họp test, và bản bóc băng đối chứng của cuộc họp khác KHÔNG xuất hiện. Danh sách rỗng ⇒ Blocked, không phải Passed.`

### #14 · `MM_INTEG_28` — kỳ vọng thiếu neo nội dung cho tab 2 và tab 6, "task id" mơ hồ
**Severity:** 🟡 Major   **Kỹ thuật:** ST
**Vấn đề:**
- TC gộp 5 lần điều hướng vào một case (chấp nhận được cho happy path), nhưng kỳ vọng chỉ neo nội
  dung cho tab "3. Diễn biến" và "5. Bóc băng". Tab `"2. Tham dự"` và `"6. Kết quả"` không có bất kỳ
  điều kiện chấm nào → hai bước đó chạy cho có.
- `"(/attend, /live, /end, /boc-bang, task id)"` — mục cuối không phải URL, tester không biết chờ gì.
**Đề xuất:** thay `Kết quả mong đợi`:
`1. URL đổi sang /meetings/{mã}/attend. Ghi lại danh sách người tham dự hiển thị (kể cả khi rỗng — ghi "rỗng").`
`2. URL đổi sang /meetings/{mã}/live. Hiển thị iframe có src trỏ tới mymeeting.vn (kiểm bằng DevTools > Elements), bên trong có nút "Bắt đầu bóc băng".`
`3. URL đổi sang /meetings/{mã}/end.`
`4. URL đổi sang /meetings/{mã}/boc-bang — xem #13 cho phần kiểm lọc.`
`5. URL đổi sang trang Kết quả của cuộc họp (ghi lại đường dẫn thật). Nội dung hiển thị tương ứng đúng cuộc họp test — kiểm bằng Tiêu đề "QA-AUTOTEST Họp kiểm thử" xuất hiện trên trang, không phải cuộc họp khác.`
`- Xuyên suốt 5 bước: không có bước nào rơi về /login hay /meetings (mất phiên giữa luồng).`

### #15 · `MM_INTEG_31` — thiếu bước phân biệt "mất con trỏ" với "mất dữ liệu thật"
**Severity:** 🟡 Major   **Kỹ thuật:** EG
**Vấn đề:**
- Đây là ứng viên bug quan trọng nhất của bộ. Nhưng kỳ vọng dừng ở phía mock ("Phiên họp"/"Bóc băng"
  chuyển thành "chưa có").
- Chính blueprint đã nêu giả thuyết quyết định mức độ nghiêm trọng: *"Session MyMeeting gốc nhiều khả
  năng còn nguyên bên mymeeting.vn, chỉ mất con trỏ phía mock"*. Khoảng cách giữa hai kết luận là
  khoảng cách giữa một bug Medium (mất liên kết, khôi phục được) và một bug Critical (mất dữ liệu
  cuộc họp thật). TC hiện tại **không giúp trả lời câu đó**, dù chỉ cần thêm một bước.
**Đề xuất:** thêm bước và mở rộng kỳ vọng:
- Bước: `0. Trước khi tạo trùng: ghi lại Mã cuộc họp X, Tiêu đề, Mã phiên họp và Mã bóc băng hiện có của cuộc họp A (chụp màn hình làm mốc)`
  `5. Sau khi tạo trùng, vào /lab → nhập Mã phiên họp đã ghi ở bước 0 → click "Diễn biến theo mã"`
- Kỳ vọng bổ sung: `5. Ghi rõ một trong hai: (a) phiên cũ VẪN mở được bên MyMeeting bằng mã đã ghi ⇒ chỉ mất con trỏ phía mock, dữ liệu còn; (b) phiên cũ KHÔNG còn ⇒ mất dữ liệu thật. Kết luận này bắt buộc phải có trong báo cáo trước khi trình QA ở cổng H-02 — nó quyết định mức độ nghiêm trọng của ứng viên bug.`

### #16 · `MM_INTEG_35`, `36`, `38`, `39` — thiếu tiền đề đã đăng nhập Phần mềm Bóc băng
**Severity:** 🟡 Major   **Kỹ thuật:** CL / EG
**Vấn đề:**
- 4 TC chỉ ghi tiền đề `"Đang ở /lab"`, trong khi `MM_INTEG_33` (cùng nhóm, cùng loại thao tác) ghi
  đủ `"Đăng nhập admin, đã đăng nhập Phần mềm Bóc băng, đang ở /lab"`.
- Mọi nút ở `/lab` đều mở iframe của `mymeeting.vn`. Chưa có phiên MyMeeting thì iframe sẽ hiện màn
  đăng nhập/lỗi → 4 TC này `Failed` hàng loạt vì một nguyên nhân môi trường, đúng loại nhầm lẫn `E-05`.
- `MM_INTEG_34` và `37` cũng thiếu (chỉ ghi "Có sẵn Mã ... hợp lệ").
**Đề xuất:** thống nhất tiền đề cho cả 6 TC `MM_INTEG_33`–`39`:
`- Đăng nhập "Họp không giấy" bằng hkg_admin`
`- Đã đăng nhập Phần mềm Bóc băng bằng user_DEV (MM_INTEG_08) — nếu chưa, mọi widget ở /lab sẽ hiện màn đăng nhập MyMeeting và case ghi Blocked, không ghi Failed`
`- Đang ở /lab`

### #17 · `MM_INTEG_38` — mở widget "Cấu hình" chạm dữ liệu cá nhân mà blueprint đã cố ý loại khỏi phạm vi
**Severity:** 🟡 Major   **Kỹ thuật:** CL (`D-04`)
**Vấn đề:**
- Blueprint, mục ghi chú: *"`/settings` (Cấu hình bóc băng) **cố ý loại khỏi phạm vi** — … đã thấy
  tab 'Quản lý Người nói' với danh sách hồ sơ giọng **có tên thật**, 131 bản nháp … chạm dữ liệu cá nhân"*.
- Nhưng `MM_INTEG_38` mở đúng widget đó qua `/lab`, và kỳ vọng là *"ghi nhận đúng nội dung thật xuất
  hiện"* — tức là mời tester đọc và chép lại nội dung có tên thật. Hai chỗ trong cùng bộ tài liệu
  đang mâu thuẫn nhau.
- `README.md` dự án §6: *"có giọng và tên thật của team — `D-04` vẫn áp dụng"*.
**Đề xuất:** giữ TC (nút vẫn cần được kiểm là mở đúng widget) nhưng khoá phạm vi lại:
- Tiền đề thêm: `- ⚠ D-04: widget Cấu hình là màn cấu hình gốc của MyMeeting, chứa tab "Quản lý Người nói" với tên thật và hồ sơ giọng. Chỉ kiểm widget có nạp được hay không. KHÔNG mở tab Người nói, KHÔNG mở hồ sơ nào, KHÔNG chụp ảnh vùng danh sách, KHÔNG chép tên vào file kết quả.`
- Kỳ vọng: `1. Iframe nạp được, có src trỏ tới mymeeting.vn (kiểm bằng DevTools > Elements), hiển thị tiêu đề màn Cấu hình. Không lỗi JS chưa bắt ở Console. Bằng chứng: chỉ chụp phần khung + tiêu đề, che phần nội dung danh sách.`

### #18 · `MM_INTEG_34` và `37` — đại diện EP mơ hồ, và nguy cơ tester dùng nhầm fixture thật
**Severity:** 🟡 Major   **Kỹ thuật:** CL / EP
**Vấn đề:**
- `"Có sẵn Mã phiên họp hợp lệ của một phiên đã tạo"` / `"Có sẵn Mã bóc băng hợp lệ"` — đúng mẫu bị
  cấm trong `techniques.md` (*"không viết 'nhập giá trị hợp lệ'"*). TC không nói lấy mã ở đâu.
- Rủi ro cụ thể, không phải lý thuyết: mã dễ tìm nhất là mã của **"Họp điều hành 1"**
  (`c7e56340-…`) — cuộc họp thật của team, đã bị ảnh hưởng một lần ngày 2026-08-24. Blueprint và
  `MM_INTEG_31` đều cấm đụng vào nó, nhưng hai TC này lại để cửa mở.
- Kỳ vọng *"đúng iframe của phiên có mã vừa nhập — không phải phiên khác"* cũng chưa nói **nhìn vào
  đâu** để biết là đúng phiên.
**Đề xuất:**
- `MM_INTEG_34` · tiền đề: `- Dùng Mã phiên họp của CUỘC HỌP TEST tự tạo (lấy ở tab "1. Cuộc họp" của cuộc họp tạo ở MM_INTEG_25, sau khi đã vào "3. Diễn biến" ít nhất một lần để phiên được sinh ra). TUYỆT ĐỐI KHÔNG dùng mã phiên của "Họp điều hành 1" / "test - Họp điều hành 2" (fixture thật, đã bị ảnh hưởng một lần)` `- Ghi lại giá trị mã đã dùng vào cột kết quả`
  · kỳ vọng: `2. Iframe Diễn biến hiển thị đúng phiên vừa nhập — đối chiếu bằng tên phiên/Mã phiên hiển thị bên trong iframe khớp giá trị đã ghi ở tiền đề. Không hiển thị nội dung của phiên khác, không hiện danh sách nhiều phiên.`
- `MM_INTEG_37` · tương tự: mã bóc băng lấy từ bản bóc băng do chính lượt test tạo (`MM_INTEG_35` hoặc
  ET-01), kỳ vọng đối chiếu Mã bóc băng hiển thị trong iframe với giá trị đã nhập.

### #19 · UC-03 `[ST]` — chỉ có chuyển hợp lệ, không có chuyển ✗ nào
**Severity:** 🟡 Major   **Kỹ thuật:** ST
**Vấn đề:**
- Nhóm `[ST] Vòng đời người dùng` gồm `21` (active→vô hiệu), `22` (vô hiệu→active), `23` (active→xoá)
  — cả ba đều là **chuyển hợp lệ**. `techniques.md`: *"phủ hết chuyển hợp lệ + **≥3 chuyển không hợp lệ**"*,
  và ghi rõ đây là *"chỗ bắt được nhiều bug nhất và hay bị bỏ quên"*.
- UC-02 làm đúng hơn (có `10` reset và `11` huỷ popup), nên đây không phải hạn chế của app mà là
  thiếu sót của nhóm TC.
**Đề xuất:** bổ sung 3 TC chuyển ✗ vào nhóm này (xem chi tiết ở Missing #30) — tối thiểu:
đăng nhập bằng tài khoản đã xoá · vô hiệu hoá tài khoản **đang có phiên sống** · xoá tài khoản đang
được mở/đăng nhập ở trình duyệt thứ hai.

### #20 · Toàn bộ bộ TC — không TC nào khai báo phụ thuộc và cách xử lý khi tiền đề hỏng
**Severity:** 🟡 Major   **Kỹ thuật:** — (`E-05`, quy tắc đã chốt 2026-08-22)
**Vấn đề:**
- Chuỗi phụ thuộc thực tế: `09,10,12,13,28,29 ← 08` · `19,21 ← 15` · `22 ← 21` · `23 ← 16` ·
  `28,30,31 ← 25` · `33,34,37 ← có phiên/bóc băng`.
- `learnings.md` đã chốt hai lần (2026-08-20 review #26 và 2026-08-22 DiGo): *"TC phụ thuộc TC khác
  phải ghi rõ: tiền đề FAIL/BLOCKED thì TC này ghi `BLOCKED`, không ghi `Failed`"* — để một nguyên
  nhân không bị đếm thành nhiều lỗi.
- Bộ này **không TC nào có mệnh đề đó**, dù chuỗi phụ thuộc dài hơn bộ DiGo.
**Đề xuất:** thêm một dòng cuối `Điều kiện tiên quyết` của từng TC phụ thuộc, theo mẫu:
`- Nếu MM_INTEG_08 Failed/Blocked → case này ghi Blocked, không ghi Failed (E-05)`
Áp cho: `09`, `10`, `12`, `13` (←08) · `19`, `21` (←15) · `22` (←21) · `23` (←16) ·
`28`, `29`, `30`, `31` (←25 và/hoặc 08/09) · `33`, `34`, `37` (←có phiên/bóc băng test).

### #21 · Tiền tố dữ liệu test không khớp cơ chế dọn nào đang tồn tại
**Severity:** 🟡 Major   **Kỹ thuật:** — (`D-01`)
**Vấn đề:**
- Bộ TC dùng hai tiền tố tự đặt: `QA-TEST …` (cuộc họp) và `qa-test-…` (người dùng). Không tiền tố
  nào được đăng ký ở `README.md` dự án §7, và cũng không khớp `QA-AUTOTEST` — tiền tố mà `D-01` nêu
  đích danh là thứ sweeper phải dọn trước khi báo "xong".
- Hệ quả: dữ liệu sót lại không ai quét được bằng công cụ đang có; và bên MyMeeting, các phiên do
  mock tạo chỉ nhận diện được qua mô tả `"Created from partner sandbox"` (`D-12`) — không phải qua
  tiêu đề.
**Đề xuất:** chọn **một** trong hai, không để lửng:
- (a) Đổi tiền tố cho khớp cơ chế sẵn có: cuộc họp `QA-AUTOTEST Họp kiểm thử`,
  `QA-AUTOTEST Không agenda`; người dùng `qa-autotest-nv-01`, `qa-autotest-qt-01`,
  `qa-autotest-trung-01`; và sửa mọi tham chiếu chéo trong TC `19`, `21`, `22`, `23`, `28`, `30`, `31`.
- (b) Giữ `qa-test-`/`QA-TEST` nhưng **đăng ký vào `README.md` §7** đủ 4 thứ theo `D-01`
  (tiền tố · giữ để làm gì · ai chịu trách nhiệm · cờ dọn + lịch quét). Chỉ hợp lý nếu QA muốn giữ
  `qa-test-nv-01` làm fixture lâu dài cho sandbox.
Khuyến nghị (a) — bộ TC này không cần fixture giữ lâu.

### #22 · File giao nộp không có dấu vân tay môi trường; hai cột kết quả chưa định nghĩa được
**Severity:** 🟡 Major   **Kỹ thuật:** — (`E-02`)
**Vấn đề:**
- File `.xlsx` là nơi kết quả lượt chạy sẽ được ghi, nhưng không có chỗ nào ghi *URL đã bắn vào ·
  phiên bản · thời điểm · tài khoản (alias)*. `E-02` bắt buộc **mọi báo cáo** phải có dấu vân tay ở
  đầu file, và `D-12` còn siết thêm: *"Mọi báo cáo từ môi trường này phải ghi rõ đây là **mock**,
  không phải hệ đối tác thật"*.
- Hai cột `Kết quả Dev` / `Kết quả Stg` (chuẩn 8 cột của `tc-format.md`) không ánh xạ được vào thực
  tế: bộ này chỉ có **một** môi trường mock, ghép với MyMeeting staging. Tester sẽ tự đoán điền cột nào.
**Đề xuất:** giữ nguyên 8 cột (đúng `tc-format.md`), thêm **sheet thứ hai** tên `Thông tin lượt chạy`
với 6 dòng, nội dung mẫu:
`Môi trường: MOCK NỘI BỘ — https://integration-sandbox.ddns.net/ (decisions.md D-12). KHÔNG phải hệ thật của khách; PASS ở đây không chứng minh khớp hệ khách.`
`Hệ liên kết: https://mymeeting.vn và https://mymeeting.vn:8443 (staging)`
`Phiên bản: ⚠ chưa xác định — hệ không lộ phiên bản (Q-MYM-41)`
`Thời điểm chạy: <điền khi chạy>`
`Tài khoản: hkg_admin / hkg_staff (mock) · user_DEV (MyMeeting) — alias, giá trị ở account.md (D-04)`
`Quy ước cột: "Kết quả Dev" = lượt chạy trên mock sandbox. "Kết quả Stg" = Not test cho toàn bộ bộ này (chưa có hệ khách thật — D-12, Q-MYM-05).`

### #23 · `MM_INTEG_32` — gắn `[EG]` nhưng bản chất là kiểm soát truy cập; và chồng lấn với `MM_INTEG_25`
**Severity:** 🟢 Minor   **Kỹ thuật:** EG → Phân quyền
**Vấn đề:**
- Case kiểm "cả hai vai trò đều thao tác được `/meetings`" — đây là mặt **dương** của cùng phép đo mà
  `MM_INTEG_24`/`40` đo mặt âm, tức thuộc nhóm `[Phân quyền]`, không phải Error Guessing.
  `learnings.md` đã chốt: *"Không gắn tag kỹ thuật cho thứ không phải kỹ thuật"*.
- Bước 3 "Tạo một cuộc họp test" lặp lại nguyên phép đo của `MM_INTEG_25`, lại tạo thêm rác (xem #2).
**Đề xuất:** chuyển sang nhóm `UC-04 Quản lý cuộc họp › [Phân quyền] Kiểm soát truy cập` (đặt sau
nhóm `[EG]`, không mở lại nhóm cũ), và thu hẹp về đúng phần vai trò:
- Kỳ vọng: `2. Trang /meetings mở bình thường với hkg_staff — KHÔNG bị chuyển hướng, khác với /admin/users và /lab (MM_INTEG_24, MM_INTEG_40). Form tạo cuộc họp hiển thị đầy đủ (Mã cuộc họp, Tiêu đề, nút "Tạo & mở") — tức vai trò Nhân viên có quyền thao tác, không chỉ quyền xem.`
  `3. Tạo thành công cuộc họp "QA-AUTOTEST Họp staff" — hiển thị trong "Danh sách". ★ Sau case: xoá cuộc họp này (D-01)`

### #24 · `MM_INTEG_39` — không nói rõ nhập mã vào ô nào
**Severity:** 🟢 Minor   **Kỹ thuật:** EG
**Vấn đề:** khối "Ngữ cảnh" ở `/lab` có nhiều ô mã (Mã cuộc họp / Mã phiên họp / Mã bóc băng — theo
chính `MM_INTEG_34`, `37`). Bước ghi `"Nhập Mã cuộc họp/phiên không tồn tại"` với dấu gạch chéo →
hai tester sẽ làm hai kiểu khác nhau và kết quả không so được với nhau.
**Đề xuất:** tách rõ, giữ một giá trị không hợp lệ cho một ô:
`1. Ở khối "Ngữ cảnh", nhập vào ô Mã phiên họp giá trị không tồn tại: KHONG-TON-TAI-999`
`2. Click "Mở theo mã đã nhập"`
và ghi vào kỳ vọng: `- Ghi lại tên chính xác của ô đã dùng vào cột kết quả (bộ TC hiện chưa có ảnh chụp khối "Ngữ cảnh" làm mốc — xem #5)`

### #25 · `MM_INTEG_23`, `30` — bước điều kiện "Xác nhận nếu có hộp thoại"
**Severity:** 🟢 Minor   **Kỹ thuật:** ST
**Vấn đề:** *"nếu có"* nghĩa là người viết chưa nhìn thấy luồng xoá thật (liên quan #5). Bước điều
kiện làm hỏng tính tái lập: hai lượt chạy khác nhau có thể đi hai đường khác nhau mà vẫn cùng ghi Passed.
**Đề xuất:** sau khi bổ sung file khám phá ở #5, viết cứng lại. Trước mắt dùng:
`2. Nếu xuất hiện hộp thoại xác nhận: ghi lại nguyên văn tiêu đề + nội dung hộp thoại rồi bấm nút xác nhận. Nếu KHÔNG có hộp thoại: ghi rõ "xoá ngay không hỏi lại" vào cột kết quả — đây là thông tin cần cho việc đánh giá rủi ro xoá nhầm.`

### #26 · `xuat-testcase-excel.js` — thiếu 2 guard đã chốt trong `learnings.md`
**Severity:** 🟢 Minor   **Kỹ thuật:** — (quy tắc đã chốt 2026-08-20, review #15/#29)
**Vấn đề:** script có guard ID liên tục và ID trùng (tốt), nhưng thiếu **guard "nhóm bị mở lại"** và
**guard "tên case trùng"** — hai thứ `learnings.md` yêu cầu đích danh cho script xuất. Lượt này chưa
dính lỗi nào, nhưng #4, #6, #19, #23 đều đề xuất chèn TC vào giữa các nhóm → đúng lúc guard cần có.
**Đề xuất:** thêm vào vòng lặp trong `main()`:
```js
const seenGroups = new Set();
const seenNames = new Set();
// ...trong vòng lặp, trước khi addRow:
if (tc.group !== currentGroup && seenGroups.has(tc.group)) {
  throw new Error(`Nhóm bị mở lại: "${tc.group}" (tại ${tc.id})`);
}
if (seenNames.has(tc.caseName)) throw new Error(`Tên case trùng: ${tc.caseName} (${tc.id})`);
seenNames.add(tc.caseName);
// ...khi đổi nhóm:
seenGroups.add(tc.group);
```

---

## Đối chiếu Blueprint

| Nhánh blueprint | TC sinh ra | Trạng thái |
|---|---|---|
| UC-01 › `[EP]` Đăng nhập theo tài khoản (5) | `MM_INTEG_01–05` | ✅ khớp (xem #6 — TC 05 gộp 2 lỗi) |
| UC-01 › `[EG]` (2) | `MM_INTEG_06–07` | ✅ khớp |
| UC-02 › `[ST]` Chuyển trạng thái kết nối (6) | `MM_INTEG_08–13` | ✅ khớp (TC 12/13 là quan sát trạng thái, không phải chuyển — xem #10) |
| UC-02 › `[EG]` (1) | `MM_INTEG_14` | ✅ khớp |
| UC-03 › `[EP]` Tạo người dùng (4) | `MM_INTEG_15–18` | ✅ khớp |
| UC-03 › `[EG]` (2) | `MM_INTEG_19–20` | ✅ khớp (xem #3) |
| UC-03 › `[ST]` Vòng đời user (3) | `MM_INTEG_21–23` | ⚠ khớp số lượng nhưng **không có chuyển ✗** — #19 |
| UC-03 › `[Phân quyền]` (1) | `MM_INTEG_24` | ✅ khớp |
| UC-04 › `[EP]` Tạo cuộc họp (3) | `MM_INTEG_25–27` | ✅ khớp |
| UC-04 › `[ST]` (3) | `MM_INTEG_28–30` | ✅ khớp (xem #13, #14) |
| UC-04 › `[EG]` (2) | `MM_INTEG_31–32` | ✅ khớp (xem #23) |
| UC-04 › `[ET]` Charter ET-01 | `charters_sandbox-ui_20260824.md` | ✅ có, đúng định dạng SBTM |
| UC-05 › `[CL]` Mở nhanh (6) | `MM_INTEG_33–38` | ✅ khớp (xem #16, #17) |
| UC-05 › `[EG]` (1) | `MM_INTEG_39` | ✅ khớp |
| UC-05 › `[Phân quyền]` (1) | `MM_INTEG_40` | ✅ khớp |
| UC-05 › `[ET]` Charter ET-02 | `charters_sandbox-ui_20260824.md` | ✅ có |
| ⚠ `Q-MYM-48` › mitigation "1 TC EG dò ký tự đặc biệt trong mỗi UC liên quan" | — | 🔴 **thiếu hoàn toàn** — #4 |
| ⚠ `Q-MYM-49` › `MM_INTEG_19` viết dạng "ghi nhận hành vi" | `MM_INTEG_19` | ✅ đúng cam kết, nhưng dữ liệu dùng sai — #3 |

**Kết luận đối chiếu:** 40/40 nhánh có tên trong cây đều có TC, **không nhánh nào bị bỏ, không TC nào
vượt phạm vi**, thứ tự nhóm bám đúng thứ tự blueprint, và **không nhánh BVA nào bị bịa số** — đây là
điểm mạnh nhất của bộ. Lỗ duy nhất nằm ở phần ⚠ CHỖ HỞ, nơi blueprint tự mâu thuẫn (#4).

---

## Missing Test Cases

### 🔴 Critical — nên thêm ngay

- **[MISSING-01] · #27** — **`hkg_staff` gõ thẳng `/admin/connection` và `/settings`**
  Lý do: phân quyền hiện mới phủ 2/4 mục nav bị ẩn (`/admin/users`, `/lab`). Hai mục còn lại chưa ai
  kiểm, và `/admin/connection` là mục **rủi ro cao nhất trong cả app**: theo
  `EXPLORATORY-LOGIN-20260824.md` §5, màn này hiển thị **JWT trần** + ô mật khẩu ứng dụng
  `STT_HopKhongGiay`. Nếu ẩn nav mà không chặn route, một tài khoản Nhân viên đọc được token của
  phiên máy chủ — và cũng có thể ngắt kết nối bóc băng của cả hệ. Đây là smoke phân quyền
  (nhóm Quản trị/ATTT), **không phải** lane `security` bị cấm.
  Nội dung đề xuất — 2 TC, đặt trong nhóm mới `UC-02 Liên kết "Phần mềm Bóc băng" › [Phân quyền] Kiểm soát truy cập`:
  - `Tài khoản Nhân viên không vào được /admin/connection bằng URL trực tiếp` · High ·
    tiền đề `Đăng nhập bằng hkg_staff` · bước `1. Gõ thẳng URL https://integration-sandbox.ddns.net/admin/connection` ·
    kỳ vọng `1. Bị chuyển hướng về /meetings. KHÔNG hiển thị ô "Phiên đăng nhập" (JWT), KHÔNG hiển thị mục "Nâng cao — phiên máy chủ", KHÔNG có nút "Đăng xuất Phần mềm Bóc băng". Kiểm thêm DevTools > Network: không có response nào trả về chuỗi token cho tài khoản này.`
  - `Tài khoản Nhân viên không vào được /settings (Cấu hình bóc băng) bằng URL trực tiếp` · High ·
    kỳ vọng `1. Bị chuyển hướng về /meetings, không hiển thị nội dung màn Cấu hình. ⚠ D-04: nếu KHÔNG bị chặn, dừng lại ngay, chụp bằng chứng ở mức khung màn hình (không chụp danh sách Người nói) và báo QA — màn này chứa tên thật và hồ sơ giọng.`

### 🟡 Important

- **[MISSING-02] · #28** — **Phiên MyMeeting hết hạn / bị thu hồi rồi quay lại mock.**
  Lý do: `EXPLORATORY-LOGIN-20260824.md` §4 đã thấy cảnh báo `OIDC silent renew failed` một lần.
  `techniques.md` xếp "hết hạn giữa chừng" vào nhóm chuyển ✗ đắt nhất. Đề xuất: đăng nhập Phần mềm
  Bóc băng → sang tab khác đăng xuất `user_DEV` khỏi `mymeeting.vn` → quay lại mock, bấm "Kiểm tra
  kết nối" và mở tab "3. Diễn biến". Kỳ vọng: mock **phát hiện được** phiên đã mất (đổi trạng thái
  hoặc báo lỗi đọc được), KHÔNG hiển thị iframe rỗng câm lặng như thể vẫn đang kết nối.
- **[MISSING-03] · #29** — **Bấm "Đăng nhập Phần mềm Bóc băng" khi ĐANG ở trạng thái đã đăng nhập**
  (lặp lại hành động đã hoàn tất — mẫu chuyển ✗ số 1 trong `techniques.md`). Kỳ vọng: không tạo phiên
  chồng phiên, không mở popup treo, trạng thái sau thao tác vẫn là "đã đăng nhập" với đúng tài khoản
  `user_DEV` (kiểm không bị đổi sang tài khoản khác — bằng chứng §5 cho thấy hệ có **hai đường lấy
  token với hai tài khoản khác nhau**).
- **[MISSING-04] · #30** — **3 chuyển ✗ cho vòng đời người dùng** (bù cho #19):
  (a) đăng nhập bằng tài khoản **đã xoá** → phải thất bại;
  (b) vô hiệu hoá tài khoản **đang có phiên sống ở trình duyệt thứ hai** → phiên đó có bị chấm dứt
  không, hay vẫn thao tác được tới khi đăng xuất (ghi nhận hành vi, không tự chốt đúng/sai);
  (c) bấm "Vô hiệu" hai lần liên tiếp trên tài khoản đã vô hiệu → không đổi trạng thái ngược, không lỗi.
- **[MISSING-05] · #31** — **Phạm vi dữ liệu theo vai trò trên `/meetings`.**
  `MM_INTEG_32` mới chứng minh staff *vào được*, chưa hỏi *thấy những gì*. Đề xuất: admin tạo cuộc
  họp A, staff đăng nhập → ghi nhận staff có thấy/sửa/xoá được cuộc họp A không. Đây là chỗ mà một
  mock "phân quyền ở tầng nav" rất hay hở, và bằng chứng §2 mới chỉ chứng minh phân quyền ở **tầng
  UI nav**.
- **[MISSING-06] · #32** — **Reload (F5) giữa luồng 6 bước, và mở 2 tab cùng một cuộc họp.**
  Charter ET-01 có nhắc ý thứ hai (README §4.3 "chỉ 1 client được stream") nhưng charter không thay
  thế TC có cấu trúc. Kỳ vọng tối thiểu: F5 ở tab "3. Diễn biến" không làm mất cuộc họp, không rơi
  về `/login`, iframe nạp lại được.

### 🟢 Nice-to-have

- **[MISSING-07] · #33** — **Bảng quyết định `[DT]` cho điều kiện vào "Diễn biến"**: (vai trò) ×
  (đã đăng nhập Phần mềm Bóc băng) × (cuộc họp đã có phiên hay chưa). Hiện `MM_INTEG_28`/`29` mới phủ
  2 trong ~6 rule khả thi. **Ngoài phạm vi blueprint đã duyệt** → cần QA quyết trước khi thêm.
- **[MISSING-08] · #34** — Mở rộng `MM_INTEG_20` xuống tầng máy chủ **một cách an toàn**: đăng nhập
  bằng `qa-test-qt-01` (Quản trị viên test) ở trình duyệt thứ hai và thử tự xoá chính nó. Kiểm được
  chặn ở tầng server chứ không chỉ nút `disabled` ở UI, mà không đụng tới `admin` thật.
- **[MISSING-09] · #35** — Mạng chậm / mất mạng khi iframe `mymeeting.vn` đang tải: kỳ vọng có
  trạng thái lỗi đọc được, không treo spinner vô hạn, không màn trắng. (`techniques.md` nhóm "Mạng";
  mock nội bộ nên giá trị vừa phải.)

> **Chưa tính là thiếu, cần hỏi:** responsive/mobile và nhóm thiết bị — mock là công cụ nội bộ chạy
> trên desktop, chưa ai nói có yêu cầu mobile. Ghi ở đây để QA quyết, **không** tính là lỗi của tác giả.

---

## Duplicated Test Cases

Không phát hiện TC trùng lặp thật sự — 40 ID liên tục, 40 tên case duy nhất, không nhóm nào bị mở lại.

Một chỗ **chồng lấn** (không phải trùng): `MM_INTEG_32` lặp lại phép đo "tạo cuộc họp thành công" của
`MM_INTEG_25`. Giữ cả hai, thu hẹp `MM_INTEG_32` về đúng phần vai trò — chi tiết ở **#23**.

---

## Weak Assertions

- **#36 · `MM_INTEG_06`**: *"không tạo 2 phiên trùng lặp gây redirect loop hoặc lỗi console"* →
  không verify được: tester không có cách nào nhìn thấy "2 phiên trùng lặp".
  **Đề xuất:** `3. Mở DevTools > Network trước khi bấm. Ghi lại số request POST /api/auth/login thực tế gửi đi (1 hay 2). Dù là 1 hay 2: kết quả cuối vẫn ở /meetings với đúng tài khoản admin, không quay lại /login, không có lỗi đỏ mới ở Console. Nếu gửi 2 request mà cả hai đều trả 2xx → ghi nhận vào báo cáo (khả năng tạo phiên chồng), không tự kết luận là bug.`
- **#37 · `MM_INTEG_11`**: *"không có lỗi console nghiêm trọng"* → "nghiêm trọng" không có định nghĩa,
  mỗi tester hiểu một kiểu.
  **Đề xuất:** `2. Trang chính vẫn hiển thị "Trạng thái: chưa đăng nhập", không có spinner/nút nào kẹt ở trạng thái đang xử lý quá 10 giây. Console không có lỗi đỏ MỚI — ngoại lệ đã biết và được phép: cảnh báo "OIDC silent renew failed" (EXPLORATORY-LOGIN-20260824 §4). Lỗi đỏ nào khác thì chép nguyên văn vào cột kết quả.`
- **#38 · `MM_INTEG_26`**: *"Tạo thành công, không báo lỗi liên quan field Agenda"* → dùng đúng từ bị
  `tc-format.md` cấm ("thành công"), không có giá trị nào để đối chiếu.
  **Đề xuất:** `4. Chuyển tới /meetings/{mã vừa tạo}, Tiêu đề hiển thị "QA-AUTOTEST Không agenda". Vùng Chương trình/agenda hiển thị rỗng (hoặc chữ gợi ý mặc định — ghi lại nguyên văn), KHÔNG hiện thông báo lỗi ở ô Agenda và KHÔNG chèn giá trị lạ vào ô đó. Cuộc họp xuất hiện trong "Danh sách". ★ Sau case: xoá cuộc họp (D-01)`
- **#39 · `MM_INTEG_33`**: *"liệt kê đủ số phiên đã tạo qua sandbox tính đến thời điểm chạy (đối chiếu
  số lượng thật)"* → "số lượng thật" lấy ở đâu không ai biết; tester sẽ nhìn con số rồi tự nói là đúng.
  **Đề xuất:** thêm vào tiền đề `- Trước khi bấm: đếm ở /meetings số cuộc họp có trường "Phiên họp" khác "chưa có" → ghi lại là N` và sửa kỳ vọng thành
  `1. Hiển thị iframe "Quản lý phiên trực tuyến" của MyMeeting. Danh sách chứa ít nhất N phiên mang mô tả "Created from partner sandbox" (D-12) — ghi lại số đếm thật. Nếu lệch với N, ghi rõ lệch bao nhiêu và theo chiều nào; KHÔNG kết luận đúng/sai ngay (có thể do phiên tạo ngoài lượt này).`
- **#40 · `MM_INTEG_35` và `36`**: *"Hiển thị iframe form tạo bóc băng mới của MyMeeting"* /
  *"Hiển thị iframe danh sách bóc băng của MyMeeting"* → không có neo nào để phân biệt widget đúng
  với widget sai, hay với một iframe lỗi.
  **Đề xuất:** `1. Iframe nạp được với src trỏ tới mymeeting.vn (kiểm DevTools > Elements). Bên trong hiển thị đúng widget <tên widget nguyên văn — điền sau lượt khám phá ở #5> với ít nhất một control đặc trưng: <nút "Tải lên"/ô chọn file với TC 35 · cột "Trạng thái" và ô tìm kiếm với TC 36>. Không hiện màn đăng nhập MyMeeting, không khung trắng, không lỗi đỏ ở Console.`
- **#41 · `MM_INTEG_38`**: *"ghi nhận đúng nội dung thật xuất hiện"* → không có tiêu chí chấm nào;
  case này không bao giờ Fail được, kể cả khi nút mở nhầm widget. `learnings.md` đã chốt: TC dạng ghi
  nhận hành vi **bắt buộc có khối sàn chấm được**. Nội dung thay thế nằm ở **#17**.
- **#42 · `MM_INTEG_21`**: *"Cột 'Đang dùng' đổi khỏi giá trị 'Có'"* và *"Đăng nhập THẤT BẠI"* →
  vế đầu né việc ghi giá trị thật, vế sau không nói nhìn vào đâu để biết là thất bại. Nội dung thay
  thế nằm ở **#11**.
- **#43 · `MM_INTEG_17` và `18`**: *"KHÔNG thêm dòng mới vào danh sách"* → đo trên bảng đang mở, chưa
  loại được khả năng "đã tạo ở server nhưng bảng chưa vẽ lại".
  **Đề xuất:** thêm bước `4. Tải lại trang /admin/users (F5)` và kỳ vọng
  `4. Sau khi tải lại, danh sách vẫn KHÔNG có dòng nào với Tên đăng nhập rỗng (TC 17) / KHÔNG có dòng qa-test-nv-02 (TC 18) — xác nhận hệ chặn thật, không phải bảng chưa cập nhật.`

---

## Coverage Report

### Kỹ thuật

| UC | EP | BVA | DT | ST | EG | CL | Phân quyền | ET |
|----|----|-----|----|----|----|----|----|-----|
| UC-01 Đăng nhập | 5 (01–05) | 0 — chặn đúng bởi `Q-MYM-48` | – | – | 2 (06–07) | – | – | – |
| UC-02 Liên kết Bóc băng | – | – | – | 6 (08–13) | 1 (14) | – | **0 — #27** | – |
| UC-03 Quản lý người dùng | 4 (15–18) | 0 — `Q-MYM-48` | – | 3 (21–23) · **0 chuyển ✗ — #19** | 2 (19–20) | – | 1 (24) | – |
| UC-04 Quản lý cuộc họp | 3 (25–27) | 0 — `Q-MYM-48` | **0 — #33** | 3 (28–30) | 2 (31–32) | – | – | 1 (ET-01) |
| UC-05 `/lab` | – | – | – | – | 1 (39) | 6 (33–38) | 1 (40) | 1 (ET-02) |
| **Tổng** | **12** | **0** | **0** | **12** | **8** | **6** | **2** | **2 charter** |

Nhóm ký tự đặc biệt/Unicode (`EG`, mitigation của `Q-MYM-48`): **0 TC** — xem **#4**.

### Business Flows / Platform Checks

| Check | Covered? | TC IDs |
|-------|----------|--------|
| Happy path đăng nhập 2 vai trò | ✅ | 01, 02 |
| Luồng lỗi đăng nhập (3 lớp: sai mật khẩu · không tồn tại · bỏ trống) | ✅ | 03, 04, 05 |
| Không lộ thông tin username tồn tại hay không | ✅ | 04 |
| Happy path liên kết 2 app (OAuth popup) | ✅ | 08 |
| Tách biệt 2 phiên (đăng xuất bên này không kéo bên kia) | ✅ | 09, 10 |
| Huỷ giữa chừng / lỗi ở popup | ✅ | 11, 14 |
| Phiên MyMeeting hết hạn giữa chừng | ❌ | — (**#28**) |
| Lặp lại hành động đã hoàn tất (đăng nhập khi đã đăng nhập) | ❌ | — (**#29**) |
| CRUD người dùng | ✅ | 15–18, 23 |
| Vòng đời user — chuyển hợp lệ | ✅ | 21, 22, 23 |
| Vòng đời user — chuyển ✗ | ❌ | — (**#19**, **#30**) |
| Phân quyền theo vai trò (URL trực tiếp) | ⚠ 2/4 mục nav | 24, 40 — thiếu `/admin/connection`, `/settings` (**#27**) |
| Phạm vi dữ liệu theo vai trò | ❌ | — (**#31**) |
| CRUD cuộc họp | ✅ | 25, 26, 27, 30 |
| Luồng 6 bước end-to-end | ⚠ có nhưng assertion rỗng | 28 (**#13**, **#14**) |
| Nhúng iframe đúng nguồn `mymeeting.vn` | ⚠ một phần | 28; 33–38 chỉ khẳng định "hiển thị iframe" (**#40**) |
| Lọc dữ liệu theo mã phiên (không rò phiên khác) | ⚠ phép đo rỗng | 28 (**#13**) |
| Tạo trùng khoá (ứng viên bug ghi đè âm thầm) | ✅ | 19, 31 — nhưng xem **#3**, **#15** |
| Double submit | ✅ | 06 |
| Nút Back trình duyệt | ✅ | 07 |
| Reload giữa luồng nhiều bước | ❌ | — (**#32**) |
| Mở 2 tab cùng 1 bản ghi | ❌ | — (**#32**) |
| Ký tự đặc biệt / Unicode / chuỗi rất dài | ❌ | — (**#4**) |
| Boundary độ dài / dung lượng | 🚫 chặn đúng | `Q-MYM-48` — không bịa ngưỡng (`K-01`) |
| Mất mạng / mạng chậm | ❌ | — (**#35**, một phần trong ET-01) |
| Empty state (danh sách rỗng) | ❌ | — gián tiếp ở 28 nhưng bị dùng sai (**#13**) |
| Dọn dữ liệu sau case (`D-01`/`D-02`) | ❌ | — (**#2**) |
| Dấu vân tay môi trường (`E-02`) | ❌ | — (**#22**) |
| Bảo vệ credential trong file giao nộp (`D-04`) | ❌ | — (**#1**, **#9**, **#17**) |

---

## Ghi chú áp dụng cho Morgan

- **#4**, **#6**, **#19**, **#23**, **#27**, **#30** đều **chèn TC vào giữa các nhóm** → sẽ đánh số
  lại `MM_INTEG_xx`. Có **12 chỗ tham chiếu chéo ID** trong bộ hiện tại (03↔04, 08→09/10/28/29,
  09→29, 15→19/21, 21→22, 16→23, 25→28/30/31, 24/40→32). Nếu QA duyệt nhiều mục, **áp tất cả trong
  một lượt rồi mới đánh số lại**, và chạy script xuất với guard mới ở **#26** để bắt lỗi nhảy số.
- **#1** cần làm trước tiên và làm ở cả 3 file (`xuat-testcase-excel.js`, blueprint, exploratory
  report) — càng để lâu càng nhiều commit mang theo mật khẩu.
- **#4** cần QA quyết dứt điểm: thêm 3 TC, **hoặc** ghi thẳng vào `Q-MYM-48` là chấp nhận không phủ.
  Để nguyên như hiện tại là trạng thái tệ nhất — blueprint nói có, thực tế không có.
