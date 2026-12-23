# BLUEPRINT — Test giao diện theo design: app người dân (ELearning)

- Ngày: 23/12/2026 · Mode: manual, **chỉ blueprint, chưa viết test case** · 🚪 chờ QA duyệt
- Nguồn design: `docs/ui-prototype-claude-20261223/project/` (trang `page-ljioam` trong `canvas.json`, 27 màn), bản chữ `text/`
- Đối chiếu: `decisions.md` (D-11…D-35), `docs/_extract/danh-muc-chuc-nang.md` (STT 152–170), 694 case ở `testcases/*/tc-data/w*.mjs`
- Chưa có app: chưa đối chiếu hệ thật. Design là prototype; dữ liệu trong đó (tên, số, ngày, mật khẩu điền sẵn) là giả, **không dùng làm dữ liệu test hay kỳ vọng**.
- Tổng ước tính: **3164 case** (giữ trọn mục checklist; phương án gộp ở cuối §8)

## 1. Cách đọc

- Kỳ vọng lấy theo thứ tự: `decisions.md` → danh mục → design. Design trái decisions thì chấm theo decisions và ghi «Spec mismatch». Chỉ có design (nhãn, câu chữ, 6 chữ số, tối đa 3 lựa chọn) thì lấy design, gắn nguồn (R-86).
- Ngưỡng không có trong design và đặc tả (độ dài, dung lượng, số lần thử, thời gian tải): ghi số đo, không chấm.
- Phần tử `display:none` trong design coi là **không có trên UI**; bản chữ `text/*.txt` vẫn liệt kê chúng nên không dùng riêng bản chữ.
- `[P0]`…`[P3]` trên một lá = một case.
- Số case mỗi mục = số bullet lá của mục trong checklist (không tính dòng chỉ ghi `⚠`). Bullet có `⚠ HỎI QA` mà doc và design chưa trả lời thì thành chỗ hở khi sinh, không tự đặt kết quả.
- Case luồng và logic tạo dữ liệu mới `QA-AUTOTEST` và dọn sau case (R-38).

## 2. Phạm vi và kỹ thuật

- In scope: bố cục, control, trạng thái hiển thị, điều hướng và logic nhìn thấy được trên 27 màn.
- Out of scope: cổng cán bộ (`page-so-mb`, gồm MB-TT-*), web công khai CK-*, cổng quản trị, hiệu năng tải nặng.
- Nghiệp vụ đã có case (đăng ký trùng, danh sách chờ, điểm danh QR, tính lượt, công bố tin…): chỉ ghi ID, không sinh lại.
- Kỹ thuật: ST (điều hướng, trạng thái), EP, BVA (chỉ nơi design có số), DT, CL, EG, AUTHZ.

## 3. Happy path (đứng đầu nhóm khi sinh)

| Luồng | Vai | Màn | Đã phủ | Case mới |
|---|---|---|---|---|
| Vào app → chọn đơn vị → đăng nhập mật khẩu | dân, cán bộ | ChaoMung, ChonTrungTam, DangNhap | — | 6.1–6.3 |
| Đăng nhập OTP | dân | DangNhap-OTP, NhapMa | HVTK_01 | 6.4–6.5 (bypass D-11 → Not test) |
| Tạo tài khoản | người mới | DangKy, ThanhCong | GD_01, HVTK_01 | 6.7–6.8 |
| Xem trang chủ, tin, lịch | dân | TrangChu, TinTuc, LichHoc | HLC_06, HVLH_01 | 6.9–6.11 |
| Đăng ký / hủy lớp | dân | KhoaHoc, ChiTiet, DangKyKhoaHoc | GD_01, GD_12 | 6.12–6.14 |
| Cá nhân, đổi tài khoản | dân, cán bộ | CaNhan, CaNhan-CanBo, DoiTaiKhoan, XacThucSDT | — | 6.6, 6.15–6.17 |
| Học lớp trực tiếp, video | dân | KhoaHocCuaToi, LopHoc-*, BuoiHoc, BaiGiang | HLH_01, HLH_02 | 6.19–6.23 |
| Kết quả, đánh giá, chứng nhận, lịch sử | dân | KetQua, ChungNhan, LichSu | HLH_06, HLH_11, HLH_15 | 6.24–6.26 |
| Làm và xem lại khảo sát | dân | KhaoSat, KhaoSat-XemLai | DNKS_02 | 6.18, 6.27 |

## 4. Lệch và câu hỏi ưu tiên

| # | Vấn đề | Căn cứ | Mã |
|---|---|---|---|
| 1 | Tạo tài khoản đi thẳng tới «thành công», không có bước OTP | D-22 | Q-NEW-DD-1 |
| 2 | Checkbox đồng ý dữ liệu bị ẩn và tick sẵn | D-33 (Q-EL-73), HVDL_01/06, QTDL_13 | Q-NEW-DD-2 |
| 3 | Form tạo tài khoản không có CCCD | D-33 (Q-EL-11), D-27 | Q-NEW-DD-3 |
| 4 | Lớp đủ chỗ thì khóa đăng ký, không vào danh sách chờ | D-25, D-33 (Q-EL-61), D-35 | Q-NEW-DD-5 |
| 5 | Form đăng ký lớp hẹn gọi xác nhận 2 ngày, popup lại nói vào lớp ngay; form không có lối vào | D-22, D-25 | Q-NEW-DD-6 |
| 6 | Đăng nhập mở ở chế độ mật khẩu; dân không đặt mật khẩu; không có chỗ đặt lại | STT 152 | Q-NEW-DD-4 |

## 5. Câu hỏi mới (mã tạm, chưa ghi vào `pending/`)

| Mã | Câu hỏi | Ảnh hưởng | Ai trả lời |
|---|---|---|---|
| Q-NEW-DD-1 | Bước nhập OTP khi tạo tài khoản nằm ở đâu? | UIDDK, UIDDN | BA |
| Q-NEW-DD-2 | Ô đồng ý xử lý dữ liệu có hiện và để trống mặc định không? | UIDDK | BA |
| Q-NEW-DD-3 | Người dân nhập CCCD ở bước nào? | UIDDK, nối hồ sơ | BA |
| Q-NEW-DD-4 | Người dân có đăng nhập mật khẩu không; đặt / đặt lại ở đâu; màn mặc định là OTP hay mật khẩu? | UIDDN, UIDCN | BA |
| Q-NEW-DD-5 | Lớp đủ chỗ hiện gì; nút vào danh sách chờ? | UIDLP | BA |
| Q-NEW-DD-6 | Màn «Đăng ký lớp học» (form) còn dùng không, mở từ đâu (quét QR?) | UIDLP | BA |
| Q-NEW-DD-7 | Người dân chỉ thấy lớp của thôn hay cả Trung tâm? | UIDLP | BA |
| Q-NEW-DD-8 | «Hạn đăng ký», «Học phí», «Lưu lớp học», «Thời hạn học» có trong phạm vi không; quá hạn thì sao? | UIDLP, UIDHT | BA |
| Q-NEW-DD-9 | Một app chọn đơn vị cho mọi vai (kể cả Sở, thôn) hay theo domain (D-13)? Tỉnh đúng là tỉnh nào? | UIDVA | BA / Dev |
| Q-NEW-DD-10 | Nhiều tài khoản trên máy: ghi nhớ bao lâu, «Tùy chọn» có gì, đăng xuất ảnh hưởng tài khoản nào; có thay STT 155 «nhiều hồ sơ»? | UIDCN | BA |
| Q-NEW-DD-11 | Cảnh báo chưa có SĐT bị ẩn: lối vào xác thực SĐT ở đâu, xong quay về đâu? | UIDCN | BA |
| Q-NEW-DD-12 | «Mỗi hộ trả lời 1 lần» có phải luật? Hộ xác định bằng gì? (liên quan Q-EL-72) | UIDKS | BA |
| Q-NEW-DD-13 | Có xếp loại (Khá…), điểm số, «Không hoàn thành» ngoài Đạt / Chưa đạt không? | UIDKQ | BA |
| Q-NEW-DD-14 | «Buổi đã học» có cộng bài video không? | UIDKQ | BA |
| Q-NEW-DD-15 | Design còn thiếu màn: thông báo, quét QR, làm bài kiểm tra, thông tin cá nhân, cỡ chữ, trợ giúp, chi tiết tin, yêu cầu dữ liệu, chứng nhận đã đạt, đề xuất chủ đề, tài liệu — bổ sung khi nào? | nhiều | BA / design |
| Q-NEW-DD-16 | Nút loa và «Nói thay vì gõ» đọc / nhận những gì, tiếng nào? | UIDKC, UIDKS, UIDHT | BA |
| Q-NEW-DD-17 | Học viên có được xem ảnh minh chứng buổi học không? | UIDHT | BA |

Mã cũ còn mở trong `pending/` được dùng lại: Q-EL-01, Q-EL-37, Q-EL-109. Mã cũ **đã chốt**, chỉ dẫn làm căn cứ: Q-EL-72, -75, -77, -95, -101, -115, -125, -128.

## 6. Chi tiết 27 màn

### 6.1 `MB-ChaoMung.dc.html` — Chào mừng (sheet `UIDVA_`)

**Control đọc được:** logo (alt «Logo Trung tâm học tập số»), tiêu đề «Trung tâm học tập số», câu mời, nút «Bắt đầu», nút loa «Nghe hướng dẫn màn này».

**Checklist control áp dụng (trọn mục):**
- §1 Giao diện chung = **19**
- §22 Giao diện, responsive = **10**
- §23 Ngôn ngữ, copy, đối chiếu prototype = **7**
- §13.1 Nút chung = **9**
- §12 Link = **10** — «Bắt đầu» là link

**Case cũ đã phủ (không sinh lại):** Không có (STT 152, 154 chưa có case cho màn này).

**Nhánh case mới (riêng theo design):**

```text
Chào mừng
├─ [ST] Happy: mở app lần đầu → «Bắt đầu» → Chọn trung tâm hoặc đơn vị [P1]
├─ [ST] Đã đăng nhập, mở lại app: ghi nhận có bỏ qua màn chào không (Q-NEW-DD-10) [P2]
├─ [ST] Nút Back hệ thống ở màn chào: thoát app, không quay về màn đã đăng xuất [P2]
└─ [EG] Loa: nghe đọc nội dung màn bằng tiếng Việt; bấm lại để dừng; rời màn thì dừng (STT 154) [P2]
```

**Ước tính:** checklist 55 + nhánh design 4 = **59** (P0 0 · P1 12 · P2 33 · P3 14)

**Chỗ hở / câu hỏi:** Q-NEW-DD-16 (hành vi nút loa).

**Lệch design ↔ đặc tả / decisions:** Chữ «TRUNG TÂM HỌC TẬP SỐ» phía trên tiêu đề bị ẩn trong design (không kỳ vọng hiển thị).

### 6.2 `MB-ChonTrungTam-CanBo.dc.html` — Chọn trung tâm / đơn vị (sheet `UIDVA_`)

**Control đọc được:** tab «Trung tâm học tập» (mặc định) / «Đơn vị quản lý»; ô «Tìm trung tâm», «Tìm đơn vị» (type=search); nhóm radio 7 mục (tab Trung tâm, có cả thôn/bản/tổ) và 3 mục (tab Đơn vị: Sở, TTHTCĐ, UBND xã); dòng cảnh báo «không đổi được»; nút «Tiếp tục» khóa khi chưa chọn; nút loa.

**Checklist control áp dụng (trọn mục):**
- §1 Giao diện chung = **19**
- §22 Giao diện, responsive = **10**
- §23 Ngôn ngữ, copy, đối chiếu prototype = **7**
- §2.6 Ô tìm kiếm × 2 = **18** — hai ô tìm
- §7 Radio × 2 = **22** — hai nhóm radio
- §13.1 Nút chung = **9**
- §15.4 Trạng thái rỗng / lỗi × 2 = **12** — tìm không ra ở hai tab

**Case cũ đã phủ (không sinh lại):** QTDV_10 (tài khoản xã, thôn không đăng nhập được domain Sở).

**Nhánh case mới (riêng theo design):**

```text
Chọn đơn vị
├─ [ST] Mặc định: tab «Trung tâm học tập», không mục nào chọn, «Tiếp tục» khóa [P1]
├─ [EP] Happy theo vai: người dân chọn TTHTCĐ xã → đăng nhập [P0]
├─ [EP] Happy: cán bộ chọn tab «Đơn vị quản lý» (mỗi loại Sở / UBND xã / TTHTCĐ 1 case) [P1][P1][P1]
├─ [EP] Chọn mục là thôn / bản / tổ dân phố → màn đăng nhập hiện đúng tên đã chọn [P1]
├─ [ST] Chọn ở tab A rồi sang tab B: ghi nhận «Tiếp tục» còn bật và đơn vị nào được mang đi [P1]
├─ [ST] Đăng nhập xong không có chỗ đổi đơn vị; đăng xuất rồi chọn lại được đơn vị khác [P1]
├─ [ST] Tài khoản đơn vị A chọn đơn vị B rồi đăng nhập → không vào được dữ liệu B (Q-NEW-DD-9) [P0]
├─ [EP] Tìm theo tên, theo địa chỉ dòng phụ, có dấu / không dấu: ghi nhận cách khớp [P2]
├─ [EG] Đang chọn mục bị lọc khỏi danh sách: trạng thái nút «Tiếp tục» [P2]
└─ [CL] Dòng giới thiệu tỉnh khớp tỉnh của tenant đang test (không trộn Lào Cai / Lạng Sơn) [P2]
```

**Ước tính:** checklist 97 + nhánh design 12 = **109** (P0 2 · P1 28 · P2 60 · P3 19)

**Chỗ hở / câu hỏi:** Q-NEW-DD-9. Danh sách trung tâm / thôn thật lấy từ tenant UAT (dữ liệu nghiệp vụ, không bịa). Ô tìm trong prototype không lọc.

**Lệch design ↔ đặc tả / decisions:** «tỉnh Lào Cai» trong khi cùng màn có «Sở GD&ĐT tỉnh Lạng Sơn». D-13 tách domain Sở / Trung tâm, design cho chọn Sở ngay trong một app. Tab «Trung tâm học tập» liệt kê cả thôn/bản/tổ.

### 6.3 `MB-DangNhap.dc.html` — Đăng nhập bằng mật khẩu (trạng thái mặc định của file) (sheet `UIDDN_`)

**Control đọc được:** Quay lại, loa, thẻ «Đăng nhập vào <đơn vị>» + «Chọn lại», ô «Tên đăng nhập, email hoặc số điện thoại», ô «Mật khẩu» + nút hiện/ẩn, «Quên mật khẩu?» (mở/đóng), «Đăng nhập», «Đăng nhập bằng mã OTP», «Tạo tài khoản».

**Checklist control áp dụng (trọn mục):**
- §1 Giao diện chung = **19**
- §22 Giao diện, responsive = **10**
- §23 Ngôn ngữ, copy, đối chiếu prototype = **7**
- §2.1 Textbox chung × 2 = **72**
- §2.11 Mật khẩu (phần thêm) = **10**
- §21 Đăng nhập / Đăng xuất = **7**
- §12 Link = **10**
- §13.1 Nút chung = **9**
- §19 XSS + SQL Injection (lane security) = **23**

Bỏ mục: VNeID và câu «Cán bộ thôn… đăng ký giúp» bị ẩn trong design (D-22: chưa VNeID). Giá trị mật khẩu điền sẵn trong prototype là dữ liệu giả, không kỳ vọng.

**Case cũ đã phủ (không sinh lại):** HVTK_07 (tài khoản dân không vào trang quản trị), UBTI_04 (khóa tài khoản), UBTI_08 (định danh không trùng).

**Nhánh case mới (riêng theo design):**

```text
Đăng nhập mật khẩu
├─ [EP] Happy theo 3 dạng định danh: tên đăng nhập / email / số điện thoại [P0][P1][P1]
├─ [ST] Mặc định: hai ô trống, mật khẩu bị che, phần «Quên mật khẩu?» đóng [P2]
├─ [ST] Hiện / ẩn mật khẩu: đổi kiểu ô, đổi nhãn «Hiện mật khẩu» ↔ «Ẩn mật khẩu», giữ giá trị [P2]
├─ [CL] Thẻ đơn vị hiện đúng đơn vị đã chọn; «Chọn lại» quay về màn chọn và đổi được [P1][P1]
├─ [ST] «Quên mật khẩu?» hiện đúng đoạn hướng dẫn; làm theo được tới chỗ đặt lại mật khẩu (Q-NEW-DD-4) [P1]
├─ [ST] Chuyển «Đăng nhập bằng mã OTP» và quay lại: đơn vị đã chọn giữ nguyên [P2]
└─ [ST] Quay lại → màn chọn đơn vị [P3]
```

**Ước tính:** checklist 167 + nhánh design 10 = **177** (P0 13 · P1 48 · P2 81 · P3 35)

**Chỗ hở / câu hỏi:** Q-NEW-DD-4. Câu thông báo sai mật khẩu, số lần khóa: không có trong design (ghi số đo, D-31; OTP theo D-29).

**Lệch design ↔ đặc tả / decisions:** STT 152: người dân đăng nhập bằng SĐT + mã xác thực; design mở màn này ở chế độ mật khẩu trước, còn form tạo tài khoản không đặt mật khẩu. «đặt lại mật khẩu trong mục Cá nhân» nhưng MB-CaNhan không có mục đó.

### 6.4 `MB-DangNhap-OTP.dc.html` — Đăng nhập bằng mã OTP (sheet `UIDDN_`)

**Control đọc được:** ô «Số điện thoại» tiền tố +84, «Nhận mã xác nhận», «Đăng nhập bằng mật khẩu», «Tạo tài khoản», Quay lại (về Chào mừng), loa. File còn nhánh mật khẩu trỏ tới file không tồn tại (chỉ là lỗi prototype).

**Checklist control áp dụng (trọn mục):**
- §1 Giao diện chung = **19**
- §22 Giao diện, responsive = **10**
- §23 Ngôn ngữ, copy, đối chiếu prototype = **7**
- §2.1 Textbox chung = **36**
- §2.4 Số điện thoại (phần thêm) = **13**
- §21 Đăng nhập / Đăng xuất = **7**
- §13.1 Nút chung = **9**
- §19 XSS + SQL Injection (lane security) = **23**
- trừ **1** (đã phủ: HVTK_06 số chưa đăng ký)

**Case cũ đã phủ (không sinh lại):** HVTK_01 (đăng nhập lại bằng SĐT), HVTK_06.

**Nhánh case mới (riêng theo design):**

```text
Đăng nhập OTP
├─ [ST] Happy: SĐT đã đăng ký → «Nhận mã xác nhận» → màn nhập mã (bypass D-11 thì ghi Not test phần tin nhắn) [P0]
├─ [EP] SĐT nhập dạng 0912…, 912…, +84912…, có khoảng trắng như placeholder «0912 345 678»: chuẩn hóa ra cùng một số [P1][P1]
├─ [CL] Đơn vị đang chọn có hiện trên màn này không; Quay lại về đâu (so với màn mật khẩu) [P2]
└─ [ST] Đổi qua lại hai chế độ: số đã gõ giữ hay mất [P3]
```

**Ước tính:** checklist 123 + nhánh design 5 = **128** (P0 12 · P1 35 · P2 56 · P3 25)

**Chỗ hở / câu hỏi:** Đầu số hợp lệ, có nhận +84 gõ tay không: theo UI, ghi nhận (D-31).

**Lệch design ↔ đặc tả / decisions:** Không có thẻ đơn vị + «Chọn lại» như màn mật khẩu; Quay lại về Chào mừng thay vì màn chọn đơn vị.

### 6.5 `MB-NhapMa.dc.html` — Nhập mã xác nhận (sheet `UIDDN_`)

**Control đọc được:** Quay lại, loa, số che «0912 *** 678», link «Đổi số», nhóm 6 ô mã, đếm ngược «Gửi lại sau 00:45», «Xác nhận», câu «Không chia sẻ mã này cho bất kỳ ai.».

**Checklist control áp dụng (trọn mục):**
- §1 Giao diện chung = **19**
- §22 Giao diện, responsive = **10**
- §23 Ngôn ngữ, copy, đối chiếu prototype = **7**
- §2.1 Textbox chung = **36** — nhóm ô mã tính là một textbox số
- §13.1 Nút chung = **9**
- §12 Link = **10**
- §19 XSS + SQL Injection (lane security) = **23**

**Case cũ đã phủ (không sinh lại):** Không có case nhập mã (HVTK_01 chạy bypass). D-29 Q-EL-30 đã chốt kỳ vọng mã sai / trống / đã dùng / quá 10 phút.

**Nhánh case mới (riêng theo design):**

```text
Nhập mã (môi trường bypass D-11 → Not test)
├─ [ST] Happy: mã đúng từ đăng nhập → vào Trang chủ [P0]
├─ [DT] Mã sai; để trống; mã đã dùng; quá 10 phút → bị từ chối (D-29) [P0][P1][P0][P1]
├─ [EG] Thử sai liên tục bị giới hạn, ghi số lần đo được (D-29) [P1]
├─ [BVA] Gõ 5 / 6 / 7 chữ số (design: «Mã gồm 6 chữ số») [P1][P2][P2]
├─ [EP] Dán 6 số; tự nhảy ô; xóa lùi; tự điền từ tin nhắn; chữ và ký tự đặc biệt [P1][P2][P2][P2][P2]
├─ [ST] Đếm ngược chạy về 00:00 → có nút gửi lại; mã cũ sau khi gửi lại bị từ chối (ghi số giây, D-29) [P1][P1]
├─ [ST] «Đổi số» quay lại màn nhập số [P2]
└─ [ST] Đích sau xác nhận theo lối vào: đăng nhập / tạo tài khoản / xác thực SĐT cán bộ / đổi tài khoản [P1][P1][P1][P1]
```

**Ước tính:** checklist 114 + nhánh design 21 = **135** (P0 13 · P1 39 · P2 60 · P3 23)

**Chỗ hở / câu hỏi:** Q-NEW-DD-1, Q-NEW-DD-11.

**Lệch design ↔ đặc tả / decisions:** Prototype luôn quay về Đăng nhập và đi tiếp Trang chủ, không phân biệt luồng gọi. Màn «Tạo tài khoản» không đi qua màn này (xem 6.8).

### 6.6 `MB-XacThucSDT.dc.html` — Xác thực số điện thoại (tài khoản chưa có số) (sheet `UIDCN_`)

**Control đọc được:** Quay lại, loa, ô SĐT +84, «Nhận mã xác nhận». VNeID và ba gạch đầu dòng «Sau khi xác thực» bị ẩn.

**Checklist control áp dụng (trọn mục):**
- §1 Giao diện chung = **19**
- §22 Giao diện, responsive = **10**
- §23 Ngôn ngữ, copy, đối chiếu prototype = **7**
- §2.1 Textbox chung = **36**
- §2.4 Số điện thoại (phần thêm) = **13**
- §13.1 Nút chung = **9**
- §19 XSS + SQL Injection (lane security) = **23**

**Case cũ đã phủ (không sinh lại):** Không có.

**Nhánh case mới (riêng theo design):**

```text
Xác thực SĐT
├─ [ST] Happy: tài khoản chưa có số → nhập số → nhận mã → xác thực → quay về Cá nhân, hết cảnh báo (Q-NEW-DD-11) [P1]
├─ [EP] Số đã gắn tài khoản khác → không gắn được [P0]
├─ [ST] Sau xác thực đăng nhập được bằng OTP số đó [P1]
├─ [ST] Lối vào màn: từ cảnh báo trên Cá nhân cán bộ (Q-NEW-DD-11) [P2]
└─ [ST] Bỏ giữa chừng: số chưa được gắn [P2]
```

**Ước tính:** checklist 117 + nhánh design 5 = **122** (P0 11 · P1 32 · P2 56 · P3 23)

**Chỗ hở / câu hỏi:** Q-NEW-DD-11.

**Lệch design ↔ đặc tả / decisions:** Lối vào duy nhất (cảnh báo «Tài khoản chưa có số điện thoại» ở MB-CaNhan-CanBo) đang bị ẩn trong design.

### 6.7 `MB-DangKy.dc.html` — Tạo tài khoản (sheet `UIDDK_`)

**Control đọc được:** Họ và tên*, Ngày sinh* (gõ dd/mm/yyyy), Số điện thoại* +84, Email (không bắt buộc), Tỉnh/thành phố*, Xã/phường*, Thôn/bản/tổ*, Địa chỉ (không bắt buộc), «Đăng ký», Quay lại, loa. Checkbox đồng ý + «Xem cách bảo vệ dữ liệu» bị ẩn và tick sẵn.

**Checklist control áp dụng (trọn mục):**
- §1 Giao diện chung = **19**
- §22 Giao diện, responsive = **10**
- §23 Ngôn ngữ, copy, đối chiếu prototype = **7**
- §2.1 Textbox chung × 4 = **144** — họ tên, SĐT, email, địa chỉ
- §2.4 Số điện thoại (phần thêm) = **13**
- §2.3 Email (phần thêm) = **16**
- §5 Date picker = **20** — ô gõ, chưa có lịch: case lịch ghi nhận
- §3 Droplist × 3 = **60** — tỉnh, xã, thôn (ô chọn)
- §4.4 Phụ thuộc cha – con × 2 = **14**
- §6.1 Checkbox đơn = **12**
- §12 Link = **10**
- §13.1 Nút chung = **9**
- §21 Đăng nhập / Đăng xuất = **7**
- §19 XSS + SQL Injection (lane security) = **23**
- trừ **1** (đã phủ: HVTK_04 SĐT trống)
- trừ **1** (đã phủ: HVTK_05 SĐT chứa chữ)
- trừ **1** (đã phủ: HVDL_06 / QTDL_13 không đồng ý)

**Case cũ đã phủ (không sinh lại):** GD_01, HVTK_01, HVTK_02, HVTK_03, HVTK_04, HVTK_05, HVTK_08, HVTK_09, HVDL_01, HVDL_06, QTDL_13.

**Nhánh case mới (riêng theo design):**

```text
Tạo tài khoản
├─ [DT] Happy chỉ trường bắt buộc; happy đủ cả email + địa chỉ [P0][P1]
├─ [ST] Mặc định: mọi ô trống, placeholder đúng design, dấu * ở 6 trường [P2]
├─ [CL] Bỏ trống từng trường bắt buộc (design đánh dấu) [P1][P1][P1][P1][P1]
├─ [ST] «Đăng ký» → phải qua bước mã OTP trước màn thành công (D-22) [P0]
├─ [ST] Checkbox đồng ý hiện ra, KHÔNG tick sẵn (D-33 Q-EL-73) [P0]
├─ [CL] «Xem cách bảo vệ dữ liệu» mở nội dung, quay lại không mất dữ liệu đã nhập [P2]
├─ [DT] Dưới 14 / từ 14 tuổi: có ô CCCD và luật bắt buộc theo D-33 Q-EL-11 [P0]
├─ [EG] Ngày sinh ở tương lai; 29/02 năm không nhuận [P2][P2]
├─ [ST] Đổi tỉnh → xã, thôn bị xóa; đổi xã → thôn bị xóa [P1][P1]
└─ [ST] Quay lại khi đang nhập dở: ghi nhận có hỏi xác nhận không [P2]
```

**Ước tính:** checklist 361 + nhánh design 17 = **378** (P0 15 · P1 95 · P2 189 · P3 79)

**Chỗ hở / câu hỏi:** Q-NEW-DD-1, -2, -3, -4. Danh mục tỉnh/xã/thôn lấy từ tenant.

**Lệch design ↔ đặc tả / decisions:** Thiếu bước OTP (D-22); đồng ý dữ liệu ẩn và tick sẵn (trái D-33 Q-EL-73, HVDL_01/06, QTDL_13); không có ô CCCD (D-33 Q-EL-11, HVTK_08/09 phụ thuộc CCCD); dòng «Mục có dấu * là bắt buộc» bị ẩn.

### 6.8 `MB-ThanhCong.dc.html` — Tạo tài khoản thành công (sheet `UIDDK_`)

**Control đọc được:** loa, tiêu đề, đoạn thông báo có tên Trung tâm, «Hoàn thiện hồ sơ» (chưa có đích), «Để sau».

**Checklist control áp dụng (trọn mục):**
- §1 Giao diện chung = **19**
- §22 Giao diện, responsive = **10**
- §23 Ngôn ngữ, copy, đối chiếu prototype = **7**
- §13.1 Nút chung = **9**
- §12 Link = **10**

**Case cũ đã phủ (không sinh lại):** GD_01 (đăng ký xong dùng được ngay).

**Nhánh case mới (riêng theo design):**

```text
Thành công
├─ [CL] Tên Trung tâm trong câu khớp đơn vị đã chọn, không cố định «xã Tân Lập» [P1]
├─ [ST] «Để sau» → Trang chủ ở trạng thái đã đăng nhập [P1]
├─ [ST] «Hoàn thiện hồ sơ» → mở màn hồ sơ (chưa có design, Q-NEW-DD-15) [P2]
└─ [ST] Back hệ thống sau thành công: không quay lại form, không tạo tài khoản lần hai [P1]
```

**Ước tính:** checklist 55 + nhánh design 4 = **59** (P0 0 · P1 14 · P2 31 · P3 14)

**Chỗ hở / câu hỏi:** Q-NEW-DD-15. «sẽ nhắn tin khi có lớp mới»: kênh tin thật chưa rõ (Q-EL-109).

**Lệch design ↔ đặc tả / decisions:** Không phát hiện.

### 6.9 `MB-TrangChu.dc.html` — Trang chủ (sheet `UIDTC_`)

**Control đọc được:** avatar + lời chào, loa, chuông «Thông báo, 2 mới»; thẻ khảo sát gom (mở/đóng) hoặc thẻ đơn; thống kê «Chuyên cần», «Giờ đã học», «Đang học», «Đã hoàn thành»; dải lịch tuần (vuốt, «Hôm nay»), thẻ buổi («Đang diễn ra», «Tham gia», «Điểm danh», «Nhắc lịch»); tin mới (carousel) + 4 tin, «Xem tất cả»; thanh điều hướng 5 mục.

**Checklist control áp dụng (trọn mục):**
- §1 Giao diện chung = **19**
- §22 Giao diện, responsive = **10**
- §23 Ngôn ngữ, copy, đối chiếu prototype = **7**
- §12 Link = **10**
- §13.1 Nút chung = **9**
- §15.4 Trạng thái rỗng / lỗi × 3 = **18** — khảo sát, lịch ngày, tin

Bỏ mục: §15.1–15.3 (không có phân trang / cột / sắp xếp). Chỉ số «+5%», «Chuỗi học liên tiếp», biểu đồ tháng bị ẩn → không kỳ vọng.

**Case cũ đã phủ (không sinh lại):** HLC_06/07 (tin, thông báo), HVLH_01/02 (lịch), DNKS_02 (trả lời khảo sát). Chưa phủ bố cục và logic trang chủ.

**Nhánh case mới (riêng theo design):**

```text
Trang chủ
├─ [ST] Happy: dân có lớp, có khảo sát, có tin → đủ 4 khối đúng dữ liệu của mình [P0]
├─ [DT] Khảo sát chờ: 0 (không có khối) / 1 (thẻ đơn + «Làm khảo sát») / nhiều (thẻ gom «Còn n», «Đã làm x/y») [P2][P1][P1]
├─ [ST] Thẻ gom: đóng mặc định, bấm mở / đóng; dòng đã trả lời có «Xem lại» [P2][P2]
├─ [CL] Hạn khảo sát: ghi «Còn n ngày», sắp đúng; khảo sát quá hạn không còn mời làm [P2][P1]
├─ [CL] Chuyên cần «x/y buổi», tỉ lệ = x/y (1 số lẻ, dấu phẩy, bỏ «,0»), «vắng» = y − x [P1][P2]
├─ [BVA] Màu vòng theo code design: >70% / 50–70% / 30–<50% / <30% (biên 30, 50, 70) [P3][P3][P3]
├─ [EG] Tài khoản chưa có buổi nào: không chia cho 0, không NaN [P1]
├─ [CL] «Giờ đã học trong tháng», «Đang học», «Đã hoàn thành» khớp dữ liệu dựng [P1][P2][P2]
├─ [ST] Lịch tuần: mặc định chọn hôm nay; chấm dưới ngày có buổi; chọn ngày không buổi → «Không có lớp học nào.» [P1][P2][P2]
├─ [ST] Vuốt trái / phải đổi tuần; «Hôm nay» chỉ hiện khi khác tuần này và đưa về đúng [P2][P2]
├─ [DT] Nút trên thẻ: đang diễn ra + trực tuyến → «Tham gia»; đang diễn ra + trực tiếp → «Điểm danh»; chưa tới → «Nhắc lịch»; đã qua → không nút [P0][P0][P2][P1]
├─ [ST] Tin: bấm tin mở chi tiết; «Xem tất cả» → Tin tức; carousel chuyển tin [P1][P2][P3]
├─ [ST] Chuông: số chưa đọc khớp; mở danh sách thông báo (chưa có design) [P1]
└─ [ST] Điều hướng 5 mục đúng đích, mục hiện tại được đánh dấu; «Quét QR» mở máy quét (chưa có design) [P1][P1]
```

**Ước tính:** checklist 73 + nhánh design 32 = **105** (P0 3 · P1 29 · P2 55 · P3 18)

**Chỗ hở / câu hỏi:** Q-NEW-DD-15. Ngưỡng màu chỉ lấy từ code prototype (Spec mismatch nếu UI thật khác). Công thức «Chuyên cần», «Giờ đã học» không có trong danh mục: ghi giá trị, chấm khớp dữ liệu dựng khi hiển nhiên (D-31).

**Lệch design ↔ đặc tả / decisions:** Khối thống kê chuyên cần, giờ học không có trong STT 152–170. Câu rỗng «Không có lớp học nào.» khác câu ở màn Lịch học.

### 6.10 `MB-TinTuc.dc.html` — Tin tức (sheet `UIDTC_`)

**Control đọc được:** Quay lại, loa, ô «Tìm tin tức», 5 chip «Tất cả / Thông báo / Hoạt động / Gương học tập / Hướng dẫn», tin nổi bật (carousel), danh sách tin, câu rỗng «Không tìm thấy tin phù hợp.».

**Checklist control áp dụng (trọn mục):**
- §1 Giao diện chung = **19**
- §22 Giao diện, responsive = **10**
- §23 Ngôn ngữ, copy, đối chiếu prototype = **7**
- §2.6 Ô tìm kiếm = **9**
- §13.1 Nút chung = **9**
- §12 Link = **10**
- §15.4 Trạng thái rỗng / lỗi = **6**
- §19 XSS + SQL Injection (lane security) = **23**

**Case cũ đã phủ (không sinh lại):** HLC_06, HLC_07, HLC_09, HLT_07, HLT_10, HLT_11 (công bố / gỡ / nháp).

**Nhánh case mới (riêng theo design):**

```text
Tin tức
├─ [EP] Happy: mặc định chip «Tất cả», tin mới nhất ở khung nổi bật, còn lại xếp mới → cũ [P1][P2]
├─ [EP] Mỗi chip chỉ ra đúng chuyên mục (4 chuyên mục) [P2][P2][P2][P2]
├─ [DT] Chip + từ khóa cùng lúc; đổi chip giữ từ khóa [P2][P2]
├─ [EP] Tìm một phần tiêu đề, không phân biệt hoa thường, cắt khoảng trắng đầu cuối (theo code design); có / không dấu ghi nhận [P2][P3]
├─ [ST] Lọc còn 1 tin: chỉ khung nổi bật, không danh sách trống thừa; 0 tin: câu rỗng [P3][P2]
├─ [ST] Bấm tin → chi tiết; Quay lại giữ chip và từ khóa [P1][P3]
└─ [CL] Danh sách nhiều tin: cách tải thêm ghi nhận (design không có phân trang) [P3]
```

**Ước tính:** checklist 93 + nhánh design 15 = **108** (P0 10 · P1 26 · P2 53 · P3 19)

**Chỗ hở / câu hỏi:** Q-NEW-DD-15 (màn chi tiết tin chưa có). Tên chuyên mục phải khớp danh mục chuyên mục bên CMS.

**Lệch design ↔ đặc tả / decisions:** Bốn chuyên mục chưa thấy trong đặc tả.

### 6.11 `MB-LichHoc.dc.html` — Lịch học (sheet `UIDLI_`)

**Control đọc được:** nút chọn tháng (listbox 08/2026–07/2027), nhãn «Hôm nay / Sau n ngày / n ngày trước», loa, lịch tháng (vuốt, chấm ngày có buổi), tay nắm thu gọn về tuần, thẻ buổi, nút «Về hôm nay», thanh điều hướng (số 17).

**Checklist control áp dụng (trọn mục):**
- §1 Giao diện chung = **19**
- §22 Giao diện, responsive = **10**
- §23 Ngôn ngữ, copy, đối chiếu prototype = **7**
- §13.1 Nút chung = **9**
- §15.4 Trạng thái rỗng / lỗi = **6**
- §5 Date picker = **20** — lịch tháng tự chế: case gõ tay ghi Not test

**Case cũ đã phủ (không sinh lại):** HVLH_01, HVLH_02, HVLH_03, HVLH_05, ONTG_01 (vào lớp từ lịch), THLH_07.

**Nhánh case mới (riêng theo design):**

```text
Lịch học
├─ [ST] Happy: mở màn chọn hôm nay, thấy buổi hôm nay đúng giờ, tên lớp, địa điểm [P0]
├─ [CL] Nhãn tương đối: hôm nay / mai / hôm qua [P2][P2][P3]
├─ [ST] Chọn tháng từ danh sách: giữ ngày, ngày 31 sang tháng ngắn thì về ngày cuối tháng [P2][P2]
├─ [ST] Bấm ra ngoài đóng danh sách tháng, không đổi ngày [P3]
├─ [ST] Vuốt trái / phải: đổi tháng (mở rộng) hoặc đổi tuần (thu gọn) [P2][P2]
├─ [ST] Thu gọn / mở rộng bằng bấm và bằng kéo; giữ ngày đang chọn [P2][P2]
├─ [EP] Bấm ngày mờ của tháng khác → nhảy sang tháng đó [P3]
├─ [BVA] Ranh giới năm 31/12/2026 → 01/01/2027; thứ trong tuần đúng lịch [P2][P2]
├─ [BVA] Phạm vi danh sách tháng: buổi ngoài 08/2026–07/2027 có xem được không [P2]
├─ [DT] Nút thẻ theo trạng thái + hình thức (Tham gia / Điểm danh / Nhắc lịch / không nút) [P0][P0][P2][P2]
├─ [ST] «Về hôm nay» đưa về đúng ngày chạy (không cố định 17) [P1]
└─ [ST] Lớp đổi lịch / hủy buổi → lịch cập nhật [P1]
```

**Ước tính:** checklist 71 + nhánh design 21 = **92** (P0 3 · P1 17 · P2 54 · P3 18)

**Chỗ hở / câu hỏi:** Q-EL-95 (mốc vào sớm, D-31 ghi nhận). «Nhắc lịch» làm gì: Q-EL-109, Q-EL-75.

**Lệch design ↔ đặc tả / decisions:** Câu rỗng «Không có buổi học nào trong ngày dd/mm.» khác Trang chủ. Danh sách tháng cố định một năm học.

### 6.12 `MB-KhoaHoc.dc.html` — Lớp học (đăng ký) (sheet `UIDLP_`)

**Control đọc được:** loa, tên Trung tâm + «Thôn của bạn», bộ «Thôn / Cả trung tâm» (ẩn), «n lớp đang mở đăng ký», thẻ lớp (hình thức, chỗ còn, tên, khóa, khai giảng, lịch, địa điểm, giáo viên), «Đăng ký» / «Lớp đã đủ học viên» / «Đã đăng ký» + «Hủy đăng ký», popup xác nhận, toast, điều hướng.

**Checklist control áp dụng (trọn mục):**
- §1 Giao diện chung = **19**
- §22 Giao diện, responsive = **10**
- §23 Ngôn ngữ, copy, đối chiếu prototype = **7**
- §13.1 Nút chung = **9**
- §12 Link = **10**
- §14 Popup xác nhận = **12**
- §15.4 Trạng thái rỗng / lỗi = **6**

**Case cũ đã phủ (không sinh lại):** HLC_02, HLC_03, HLC_05, LH_14–16, GD_01, GD_07, GD_10–12, GD_14, GD_15, HVDK_03, HVDK_05–08.

**Nhánh case mới (riêng theo design):**

```text
Lớp học
├─ [ST] Happy: «Đăng ký» → popup → «Xác nhận đăng ký» → toast «Đã đăng ký <lớp>», thẻ đổi «Đã đăng ký», chỗ còn giảm 1 [P0]
├─ [CL] Popup hiện đúng tên lớp, tên + SĐT che + thôn của người đăng nhập, lịch đúng lớp đã bấm (bấm lớp thứ 2) [P1][P1]
├─ [ST] «Để sau» đóng popup, không đăng ký [P2]
├─ [ST] «Hủy đăng ký»: toast «Đã hủy đăng ký <lớp>», chỗ tăng 1; ghi nhận có hỏi xác nhận không [P1][P1]
├─ [BVA] Nhãn chỗ: còn >3, còn 3 (đổi màu theo code), còn 1, đủ → «Đã đủ n/n» [P3][P3][P2][P1]
├─ [ST] Lớp đủ chỗ: vẫn vào được danh sách chờ (D-25, D-33 Q-EL-61) thay vì khóa nút [P0]
├─ [EP] Xem được lớp ngoài thôn (bộ «Cả trung tâm») (Q-NEW-DD-7) [P1]
├─ [CL] Số «n lớp» khớp số thẻ [P2]
├─ [EG] Toast tự ẩn / không che nút cuối [P3]
└─ [CL] Tìm kiếm, lọc theo lĩnh vực / thời gian / địa điểm (STT 157) có trên màn [P1]
```

**Ước tính:** checklist 73 + nhánh design 15 = **88** (P0 2 · P1 24 · P2 43 · P3 19)

**Chỗ hở / câu hỏi:** Q-NEW-DD-5, -7.

**Lệch design ↔ đặc tả / decisions:** Lớp đủ chỗ bị khóa đăng ký, trái D-25. Bộ lọc phạm vi bị ẩn, mặc định chỉ lớp thôn. Không có ô tìm / lọc dù STT 157 yêu cầu.

### 6.13 `MB-KhoaHoc-ChiTiet.dc.html` — Chi tiết lớp học (sheet `UIDLP_`)

**Control đọc được:** ảnh, Quay lại, «Lưu lớp học» (bật/tắt), loa, nhãn lĩnh vực / «Miễn phí» / hình thức, bảng thông tin (khai giảng, lịch, địa điểm, giáo viên, sĩ số, hạn đăng ký, học phí), «Về khóa học», «Nội dung học», «Bạn cần chuẩn bị», thanh «Đăng ký» ↔ «Bạn đã đăng ký» + «Xem lịch học» + «Hủy đăng ký», popup.

**Checklist control áp dụng (trọn mục):**
- §1 Giao diện chung = **19**
- §22 Giao diện, responsive = **10**
- §23 Ngôn ngữ, copy, đối chiếu prototype = **7**
- §17 Màn xem chi tiết = **10**
- §13.1 Nút chung = **9**
- §12 Link = **10**
- §14 Popup xác nhận = **12**

**Case cũ đã phủ (không sinh lại):** HLC_01 (xem chi tiết khóa), GD_07, GD_12, GD_15.

**Nhánh case mới (riêng theo design):**

```text
Chi tiết lớp
├─ [ST] Happy: mở từ danh sách → đúng lớp đã bấm → Đăng ký → xác nhận → thanh đổi trạng thái [P0]
├─ [CL] «Sĩ số x/y · còn z» = khớp thẻ ở danh sách, cập nhật khi đăng ký / hủy [P1]
├─ [ST] Trạng thái đăng ký đồng bộ hai chiều với màn danh sách [P1]
├─ [ST] «Xem lịch học» → Lịch học có lớp vừa đăng ký [P2]
├─ [ST] Lớp đủ chỗ mở ở chi tiết: nút và chữ theo D-25 [P1]
├─ [EG] Quá hạn đăng ký: không đăng ký được (Q-NEW-DD-8) [P1]
├─ [ST] «Lưu lớp học» bật / tắt, giữ sau khi mở lại (Q-NEW-DD-8) [P3]
└─ [EG] Ảnh lớp thiếu → có ảnh thay thế, không vỡ [P3]
```

**Ước tính:** checklist 77 + nhánh design 8 = **85** (P0 1 · P1 21 · P2 42 · P3 21)

**Chỗ hở / câu hỏi:** Q-NEW-DD-8, Q-EL-77 (hủy trước buổi đầu đã chốt D-33).

**Lệch design ↔ đặc tả / decisions:** «Hạn đăng ký», «Học phí», «Lưu lớp học» không có trong danh mục STT 112/157/160.

### 6.14 `MB-DangKyKhoaHoc.dc.html` — Đăng ký lớp học (form) (sheet `UIDLP_`)

**Control đọc được:** thẻ lớp; Họ tên*, Ngày sinh*, SĐT* chỉ đọc «Đã xác minh», Xã*, Thôn* (điền sẵn), Địa chỉ, Ghi chú (textarea), checkbox đồng ý (tick sẵn), «Gửi đăng ký» (khóa khi bỏ tick); màn «Đã gửi đăng ký» + «Xem lịch học», «Về trang chủ».

**Checklist control áp dụng (trọn mục):**
- §1 Giao diện chung = **19**
- §22 Giao diện, responsive = **10**
- §23 Ngôn ngữ, copy, đối chiếu prototype = **7**
- §2.1 Textbox chung × 3 = **108** — họ tên, địa chỉ, ghi chú
- §2.8 Textbox chỉ đọc = **4**
- §2.10 Textarea (phần thêm) = **8**
- §5 Date picker = **20**
- §3 Droplist × 2 = **40**
- §4.4 Phụ thuộc cha – con = **7**
- §6.1 Checkbox đơn = **12**
- §13.1 Nút chung = **9**
- §19 XSS + SQL Injection (lane security) = **23**

**Case cũ đã phủ (không sinh lại):** GD_01, GD_07, GD_10, HVDK_01, HVDK_02 (mã QR tại nhà văn hóa).

**Nhánh case mới (riêng theo design):**

```text
Form đăng ký lớp (chạy khi Q-NEW-DD-6 xác nhận màn còn dùng)
├─ [ST] Happy: form điền sẵn đúng tài khoản → «Gửi đăng ký» → màn kết quả [P0]
├─ [ST] Lối vào màn (quét QR tại nhà văn hóa hay từ chi tiết) [P1]
├─ [ST] Bỏ tick đồng ý → nút khóa; tick lại → bật [P1]
├─ [ST] Sửa họ tên / thôn trên form: hồ sơ gốc có bị đổi theo không [P1]
├─ [ST] Câu kết quả nhất quán với D-22 / D-25 (vào ngay, chờ, hay gọi xác nhận) [P0]
├─ [CL] Lịch, địa điểm, ngày khai giảng khớp màn chi tiết cùng lớp [P1]
└─ [ST] Đã đăng ký rồi mở lại form → bị chặn (D-25) [P1]
```

**Ước tính:** checklist 267 + nhánh design 7 = **274** (P0 12 · P1 68 · P2 137 · P3 57)

**Chỗ hở / câu hỏi:** Q-NEW-DD-6.

**Lệch design ↔ đặc tả / decisions:** «Trung tâm sẽ gọi… trong 2 ngày làm việc để xác nhận» trái popup «Bạn vào lớp ngay» và D-22/D-25. Không màn nào dẫn tới form. Cùng «Lớp Nà Pồng 01» khai giảng 09/01 (form) và 06/01 (chi tiết).

### 6.15 `MB-CaNhan.dc.html` — Cá nhân – người dân (sheet `UIDCN_`)

**Control đọc được:** avatar chữ cái, tên, SĐT che, đơn vị, loa; «Khóa học của tôi» (huy hiệu 3), «Lịch sử học tập», «Chứng nhận đã đạt», «Thông tin cá nhân», «Cỡ chữ và hiển thị», «Trợ giúp», «Đổi tài khoản», «Đăng xuất», điều hướng.

**Checklist control áp dụng (trọn mục):**
- §1 Giao diện chung = **19**
- §22 Giao diện, responsive = **10**
- §23 Ngôn ngữ, copy, đối chiếu prototype = **7**
- §12 Link = **10**
- §13.1 Nút chung = **9**
- §21 Đăng nhập / Đăng xuất = **7**

**Case cũ đã phủ (không sinh lại):** HVCL_01–04 (chữ lớn), HVDL_02–05 (yêu cầu dữ liệu), HLH_12.

**Nhánh case mới (riêng theo design):**

```text
Cá nhân (dân)
├─ [ST] Happy: hiện đúng tên, SĐT che dạng «0912 *** 678», đơn vị [P1]
├─ [CL] Số «Đang học / Đã đăng ký», huy hiệu, số chứng nhận khớp dữ liệu và khớp màn đích [P1][P1]
├─ [ST] Từng mục mở đúng đích (Chứng nhận, Thông tin cá nhân, Cỡ chữ, Trợ giúp chưa có design) [P2][P2][P2]
├─ [ST] Lối vào yêu cầu xem / sửa / xóa dữ liệu cá nhân (STT 156) [P1]
├─ [ST] Không thấy lối vào cán bộ «Quản lý trung tâm» [P0]
├─ [ST] «Đăng xuất»: ghi nhận có hỏi xác nhận; về Chào mừng; Back không xem lại được [P2][P0]
└─ [EG] Tên rất dài / không có ảnh đại diện: không vỡ đầu trang [P3]
```

**Ước tính:** checklist 62 + nhánh design 11 = **73** (P0 3 · P1 18 · P2 36 · P3 16)

**Chỗ hở / câu hỏi:** Q-NEW-DD-4, -15.

**Lệch design ↔ đặc tả / decisions:** Không thấy lối vào STT 156 (yêu cầu dữ liệu) và đặt lại mật khẩu.

### 6.16 `MB-CaNhan-CanBo.dc.html` — Cá nhân – cán bộ trung tâm (sheet `UIDCN_`)

**Control đọc được:** như Cá nhân, dòng phụ là tên đăng nhập; cảnh báo «Tài khoản chưa có số điện thoại» + «Xác thực số điện thoại» (ẩn); thẻ «Quản lý trung tâm»; các mục Học tập / Tài khoản; Đổi tài khoản; Đăng xuất.

**Checklist control áp dụng (trọn mục):**
- §1 Giao diện chung = **19**
- §22 Giao diện, responsive = **10**
- §23 Ngôn ngữ, copy, đối chiếu prototype = **7**
- §12 Link = **10**
- §13.1 Nút chung = **9**
- §21 Đăng nhập / Đăng xuất = **7**

**Case cũ đã phủ (không sinh lại):** Không có case cho màn cá nhân cán bộ trên app.

**Nhánh case mới (riêng theo design):**

```text
Cá nhân (cán bộ)
├─ [ST] Happy: hiện tên đăng nhập, đơn vị, thẻ «Quản lý trung tâm» → vào cổng cán bộ [P0]
├─ [DT] Theo vai: GĐ / cán bộ / thôn / xã / Sở → thẻ vào đúng phần quản lý hoặc không có (Q-EL-37) [P1][P1][P1]
├─ [DT] Chưa có SĐT → hiện cảnh báo + nút xác thực; đã có → ẩn (Q-NEW-DD-11) [P1][P2]
├─ [ST] Mục Học tập của cán bộ chỉ ra dữ liệu học của chính họ [P2]
└─ [ST] Đăng xuất rồi đăng nhập tài khoản dân: không còn thẻ quản lý [P0]
```

**Ước tính:** checklist 62 + nhánh design 8 = **70** (P0 3 · P1 18 · P2 34 · P3 15)

**Chỗ hở / câu hỏi:** Q-NEW-DD-11. Vai cán bộ: Q-EL-01, Q-EL-37.

**Lệch design ↔ đặc tả / decisions:** Cảnh báo chưa có SĐT bị ẩn trong design.

### 6.17 `MB-DoiTaiKhoan.dc.html` — Đổi tài khoản (sheet `UIDCN_`)

**Control đọc được:** Quay lại; danh sách radio tài khoản (tên, SĐT che, đơn vị, «Đang dùng»); nút «Tùy chọn cho tài khoản …»; một tài khoản phải nhập mã lại; «Thêm tài khoản»; toast «Đã chuyển sang …» + «Về trang chủ». Câu «ghi nhớ 30 ngày» bị ẩn.

**Checklist control áp dụng (trọn mục):**
- §1 Giao diện chung = **19**
- §22 Giao diện, responsive = **10**
- §23 Ngôn ngữ, copy, đối chiếu prototype = **7**
- §7 Radio = **11**
- §13.1 Nút chung = **9**
- §12 Link = **10**
- §15.4 Trạng thái rỗng / lỗi = **6**

**Case cũ đã phủ (không sinh lại):** Không có (STT 155 chưa có case).

**Nhánh case mới (riêng theo design):**

```text
Đổi tài khoản
├─ [ST] Happy: «Thêm tài khoản» → đăng nhập số thứ hai → danh sách có 2, đúng «Đang dùng» [P0]
├─ [ST] Chạm tài khoản khác → chuyển một thao tác, toast đúng tên, dữ liệu Trang chủ / Lịch / Lớp đổi theo, không sót của người trước [P0][P0]
├─ [ST] «Về trang chủ» của tài khoản cán bộ / dân đưa về đúng màn theo vai [P1]
├─ [ST] Tài khoản hết ghi nhớ → phải nhập mã mới vào được [P1]
├─ [ST] «Tùy chọn» → gỡ tài khoản khỏi máy; gỡ tài khoản đang dùng (Q-NEW-DD-10) [P1][P1]
├─ [ST] Đăng xuất khi có nhiều tài khoản: thoát tài khoản nào, còn lại ra sao (Q-NEW-DD-10) [P0]
├─ [ST] Tài khoản bị khóa ở phía quản trị: không chuyển vào được [P0]
└─ [CL] SĐT luôn che trong danh sách [P1]
```

**Ước tính:** checklist 72 + nhánh design 10 = **82** (P0 5 · P1 20 · P2 40 · P3 17)

**Chỗ hở / câu hỏi:** Q-NEW-DD-10.

**Lệch design ↔ đặc tả / decisions:** STT 155 nói «nhiều hồ sơ học viên cho thành viên hộ», design là nhiều tài khoản đăng nhập (khớp biên bản C-03 nhưng chưa vào decisions). «không đổi được trung tâm» (màn chọn đơn vị) vs chuyển tài khoản khác đơn vị.

### 6.18 `MB-KhaoSat-XemLai.dc.html` — Xem lại câu trả lời khảo sát (sheet `UIDKS_`)

**Control đọc được:** Quay lại, nhãn «Đã gửi», tên phiếu, đơn vị, «Gửi lúc giờ, ngày», 4 câu với đáp án «đã chọn», nút «Đóng». Không có nút loa.

**Checklist control áp dụng (trọn mục):**
- §1 Giao diện chung = **19**
- §22 Giao diện, responsive = **10**
- §23 Ngôn ngữ, copy, đối chiếu prototype = **7**
- §17 Màn xem chi tiết = **10**
- §13.1 Nút chung = **9**

**Case cũ đã phủ (không sinh lại):** DNKS_02 (trả lời), DNKS_05, HVKS_05. Chưa có case xem lại.

**Nhánh case mới (riêng theo design):**

```text
Xem lại
├─ [ST] Happy: gửi phiếu → «Xem lại» → đúng từng đáp án, giờ gửi đúng [P1]
├─ [EP] Câu góp ý bỏ trống hiển thị hợp lý; góp ý dài nhiều dòng không vỡ [P2][P2]
├─ [ST] Chỉ đọc: không sửa được đáp án nào [P1]
├─ [ST] «Đóng» và Quay lại về Trang chủ [P3]
└─ [CL] Phiếu do cán bộ thôn nhập hộ: người dân có xem được không, ghi nhận [P2]
```

**Ước tính:** checklist 55 + nhánh design 6 = **61** (P0 0 · P1 13 · P2 33 · P3 15)

**Chỗ hở / câu hỏi:** Q-EL-72 (nhiều lần trả lời → xem lại lần nào).

**Lệch design ↔ đặc tả / decisions:** Không phát hiện.

### 6.19 `MB-KhoaHocCuaToi.dc.html` — Khóa học của tôi (sheet `UIDHT_`)

**Control đọc được:** Quay lại, loa, ô «Tìm khóa học của tôi», «n khóa học đang tham gia», thẻ (tên, hình thức, «Đã học x/y buổi» hoặc «Đã xem x/y bài», %, thanh tiến độ, «Buổi tới» hoặc «Tiếp tục: Bài n»), «Xem khóa đã hoàn thành».

**Checklist control áp dụng (trọn mục):**
- §1 Giao diện chung = **19**
- §22 Giao diện, responsive = **10**
- §23 Ngôn ngữ, copy, đối chiếu prototype = **7**
- §2.6 Ô tìm kiếm = **9**
- §12 Link = **10**
- §15.4 Trạng thái rỗng / lỗi × 2 = **12** — chưa có lớp; tìm không ra
- §19 XSS + SQL Injection (lane security) = **23**

**Case cũ đã phủ (không sinh lại):** HLH_12, HLH_02 (tiến độ được lưu).

**Nhánh case mới (riêng theo design):**

```text
Khóa của tôi
├─ [ST] Happy: chỉ lớp mình đang học, số đếm khớp số thẻ [P1]
├─ [BVA] Tiến độ 0%, làm tròn (1/3), 100% → chữ %, thanh, số x/y khớp nhau [P2][P2][P2]
├─ [DT] Thẻ theo hình thức: trực tiếp / trực tuyến / video → đơn vị «buổi» hay «bài», dòng phụ đúng [P2]
├─ [CL] «Buổi tới» là buổi gần nhất chưa diễn ra, thứ khớp ngày [P2]
├─ [ST] Thẻ mở đúng màn theo hình thức [P1]
├─ [ST] Lớp kết thúc rời khỏi danh sách, sang «khóa đã hoàn thành» [P1]
└─ [CL] Lớp trong danh sách chờ có hiện không, ghi nhận [P2]
```

**Ước tính:** checklist 90 + nhánh design 9 = **99** (P0 10 · P1 26 · P2 49 · P3 14)

**Chỗ hở / câu hỏi:** Cá nhân ghi «Đang học 2 · Đã đăng ký 1» còn màn này «3 khóa học đang tham gia»: lớp chưa khai giảng có tính «đang tham gia» không (ghi nhận).

**Lệch design ↔ đặc tả / decisions:** Gọi «khóa học» cho danh sách lớp (D-16 tách Khóa học / Lớp). Ngày giả lệch thứ (19/12/2026 là Thứ Bảy, không phải Thứ 5) — không kỳ vọng theo mock.

### 6.20 `MB-LopHoc-Video.dc.html` — Lớp học – video bài giảng (sheet `UIDHT_`)

**Control đọc được:** Quay lại, loa, tiến độ, thông tin (hình thức, giảng viên, số bài, thời hạn học), «Tải tất cả», «Đã tải n/m bài», dòng bài (trạng thái xem, nút tải), khối «Bài kiểm tra cuối khóa» + nút khóa.

**Checklist control áp dụng (trọn mục):**
- §1 Giao diện chung = **19**
- §22 Giao diện, responsive = **10**
- §23 Ngôn ngữ, copy, đối chiếu prototype = **7**
- §17 Màn xem chi tiết = **10**
- §12 Link = **10**
- §13.1 Nút chung = **9**
- §15.4 Trạng thái rỗng / lỗi = **6**

**Case cũ đã phủ (không sinh lại):** HLH_01, HLH_02, HLH_05, HLH_20, HLH_09.

**Nhánh case mới (riêng theo design):**

```text
Lớp video
├─ [ST] Happy: xem hết 1 bài → «Đã xem», đếm x/y và % tăng [P0]
├─ [ST] Trạng thái dòng: chưa xem / «Đang xem» / «Đã xem» [P2]
├─ [ST] Tải một bài; «Tải tất cả»; đếm «Đã tải n/m» khớp nút (STT 165) [P1][P1][P2]
├─ [EG] Tải bị ngắt / hết bộ nhớ: không đánh dấu «Đã tải xuống» [P1]
├─ [ST] Gỡ bài đã tải; đổi tài khoản trên máy không dùng được bài tải của người khác [P2][P1]
├─ [DT] Nút «Làm bài kiểm tra»: khóa khi còn 1 bài; mở khi đủ 8/8 [P0][P0]
└─ [BVA] Thời hạn học: trong ngày cuối / sau ngày cuối (Q-NEW-DD-8) [P2][P2]
```

**Ước tính:** checklist 71 + nhánh design 12 = **83** (P0 3 · P1 19 · P2 44 · P3 17)

**Chỗ hở / câu hỏi:** Q-NEW-DD-8 (thời hạn học), Q-NEW-DD-15 (màn làm bài kiểm tra chưa có). Số câu / phút làm bài: theo UI, ghi nhận.

**Lệch design ↔ đặc tả / decisions:** «Thời hạn học» không có trong danh mục.

### 6.21 `MB-BaiGiang.dc.html` — Chi tiết bài giảng (sheet `UIDHT_`)

**Control đọc được:** Quay lại, loa, khung video (phát, thời gian), «Bài n/m · phút», «Đã tải xuống để xem offline», nội dung chữ + ảnh, tài liệu (PDF, DOC kèm dung lượng), «Bài trước», «Bài tiếp».

**Checklist control áp dụng (trọn mục):**
- §1 Giao diện chung = **19**
- §22 Giao diện, responsive = **10**
- §23 Ngôn ngữ, copy, đối chiếu prototype = **7**
- §17 Màn xem chi tiết = **10**
- §12 Link = **10**
- §13.1 Nút chung = **9**

**Case cũ đã phủ (không sinh lại):** HLH_01, HLH_03 (tiếng dân tộc), HLH_20.

**Nhánh case mới (riêng theo design):**

```text
Bài giảng
├─ [ST] Happy: phát video, tạm dừng, tiếp tục; thoát ra vào lại đúng vị trí đã xem [P0][P1]
├─ [ST] Tua tới cuối không xem hết: có tính «đã học» không (D-33 Q-EL-113) [P1]
├─ [BVA] «Bài trước» ở bài 1, «Bài tiếp» ở bài cuối → khóa hoặc ẩn [P2][P2]
├─ [ST] Xoay ngang / toàn màn hình; khóa máy khi đang phát [P2][P3]
├─ [EP] Mở, tải từng loại tài liệu PDF / DOC; tên dài không vỡ; dung lượng khớp tệp [P1][P1][P3][P3]
├─ [ST] Bài đã tải: tắt mạng vẫn xem được, có mạng lại đồng bộ tiến độ (STT 165; R-03 ghi nhận) [P1]
└─ [CL] Chọn tiết kiệm dữ liệu / ngôn ngữ (STT 164, 165) có trên màn [P2]
```

**Ước tính:** checklist 65 + nhánh design 13 = **78** (P0 1 · P1 18 · P2 39 · P3 20)

**Chỗ hở / câu hỏi:** Q-NEW-DD-16.

**Lệch design ↔ đặc tả / decisions:** Không có lựa chọn tiết kiệm dữ liệu (STT 165) và ngôn ngữ dân tộc (STT 164).

### 6.22 `MB-LopHoc-TrucTiep.dc.html` — Lớp học – trực tiếp / trực tuyến (sheet `UIDHT_`)

**Control đọc được:** Quay lại, loa, tiến độ, thông tin (hình thức, địa điểm, lịch, số buổi + vắng, giáo viên), dòng buổi (Có mặt / Vắng / Buổi tới, nút tải), khối kiểm tra cuối khóa khóa.

**Checklist control áp dụng (trọn mục):**
- §1 Giao diện chung = **19**
- §22 Giao diện, responsive = **10**
- §23 Ngôn ngữ, copy, đối chiếu prototype = **7**
- §17 Màn xem chi tiết = **10**
- §12 Link = **10**
- §13.1 Nút chung = **9**
- §15.4 Trạng thái rỗng / lỗi = **6**

**Case cũ đã phủ (không sinh lại):** DD_03, HLH_21 (bài cuối chưa làm được trước buổi cuối), HLH_22.

**Nhánh case mới (riêng theo design):**

```text
Lớp trực tiếp
├─ [ST] Happy: số buổi đã học, vắng, % khớp phiếu điểm danh của mình [P0]
├─ [EP] Nhãn từng trạng thái Có mặt / Vắng / Đi muộn / Về sớm (D-19) [P1][P2]
├─ [ST] Buổi đã qua chưa điểm danh; buổi bị hủy: nhãn hiển thị [P1][P2]
├─ [ST] Biến thể trực tuyến: địa điểm, nút vào lớp, không có tải nếu không có nội dung [P1]
├─ [ST] Tải nội dung buổi; buổi chưa diễn ra không có nút tải [P2][P3]
└─ [DT] Nút kiểm tra: trước buổi cuối khóa / trong buổi cuối mở (D-33 Q-EL-114) [P1][P0]
```

**Ước tính:** checklist 71 + nhánh design 10 = **81** (P0 2 · P1 19 · P2 42 · P3 18)

**Chỗ hở / câu hỏi:** Q-NEW-DD-15 (làm bài).

**Lệch design ↔ đặc tả / decisions:** «Mở sau buổi học cuối cùng» khác D-33 Q-EL-114 «mở từ buổi cuối». Không thể hiện Đi muộn / Về sớm.

### 6.23 `MB-BuoiHoc.dc.html` — Chi tiết buổi học (sheet `UIDHT_`)

**Control đọc được:** Quay lại, loa, nhãn trạng thái điểm danh, ngày, giờ, địa điểm, giáo viên, «Tải buổi học để xem offline», nội dung, tài liệu PDF/XLS, lưới 6 ảnh buổi học.

**Checklist control áp dụng (trọn mục):**
- §1 Giao diện chung = **19**
- §22 Giao diện, responsive = **10**
- §23 Ngôn ngữ, copy, đối chiếu prototype = **7**
- §17 Màn xem chi tiết = **10**
- §12 Link = **10**
- §13.1 Nút chung = **9**
- §15.4 Trạng thái rỗng / lỗi × 2 = **12** — không tài liệu; không ảnh

**Case cũ đã phủ (không sinh lại):** HLH_04, HLH_23 (bản ghi buổi học).

**Nhánh case mới (riêng theo design):**

```text
Buổi học
├─ [ST] Happy: mở đúng buổi đã bấm, trạng thái khớp danh sách [P1]
├─ [EP] Tải từng tài liệu PDF / XLS [P1][P2]
├─ [ST] Ảnh: số đếm khớp lưới, bấm phóng to, vuốt chuyển ảnh [P2][P2][P3]
├─ [EG] Ảnh buổi học có mặt người: chỉ học viên lớp xem được (mở bằng tài khoản ngoài lớp) [P0]
├─ [CL] Có lối xem lại bản ghi nếu buổi được ghi hình (STT 164) [P2]
└─ [ST] Tải offline rồi mở khi tắt mạng (ghi nhận) [P2]
```

**Ước tính:** checklist 77 + nhánh design 9 = **86** (P0 1 · P1 19 · P2 48 · P3 18)

**Chỗ hở / câu hỏi:** Q-EL-101 (xem bản ghi đã chốt D-33). Ảnh minh chứng cho học viên xem hay không (Q-NEW-DD-17).

**Lệch design ↔ đặc tả / decisions:** STT 120 ảnh minh chứng thuộc cán bộ; design cho học viên xem.

### 6.24 `MB-LopHoc-KetQua.dc.html` — Lớp đã hoàn thành – kết quả (sheet `UIDKQ_`)

**Control đọc được:** kết quả «Đạt», xếp loại, «8/8 buổi có mặt», điểm, «Xem giấy chứng nhận»; đánh giá: 2 hàng 5 sao (radio), góp ý (textarea), «Gửi đánh giá» (khóa tới khi chọn đủ 2); thông tin lớp; kết quả bài kiểm tra; danh sách buổi «Xem đủ 8 buổi».

**Checklist control áp dụng (trọn mục):**
- §1 Giao diện chung = **19**
- §22 Giao diện, responsive = **10**
- §23 Ngôn ngữ, copy, đối chiếu prototype = **7**
- §7 Radio × 2 = **22** — hai thang sao
- §2.1 Textbox chung = **36**
- §2.10 Textarea (phần thêm) = **8**
- §17 Màn xem chi tiết = **10**
- §13.1 Nút chung = **9**
- §12 Link = **10**
- §19 XSS + SQL Injection (lane security) = **23**

**Case cũ đã phủ (không sinh lại):** HLH_06–08, HLH_15–19, TTKQ_19, TTKQ_25, TTKQ_27.

**Nhánh case mới (riêng theo design):**

```text
Kết quả + đánh giá
├─ [ST] Happy: chọn đủ 2 hàng sao → «Gửi đánh giá» → «Cảm ơn…» đúng điểm đã chọn [P0]
├─ [DT] Chỉ chọn hàng 1 / chỉ hàng 2 → nút khóa; chọn đủ → bật [P1][P1]
├─ [EP] Nhãn theo số sao 1..5 của từng hàng (hai bộ chữ trong design); chưa chọn «Chọn số sao» [P2][P2]
├─ [ST] Đổi số sao trước khi gửi; mở lại màn sau khi gửi vẫn là trạng thái đã gửi [P2][P1]
├─ [DT] Chưa đạt: nhãn kết quả, không có «Xem giấy chứng nhận» [P0]
├─ [CL] Số buổi có mặt, điểm, số câu đúng khớp dữ liệu; các con số trên màn không mâu thuẫn nhau [P1]
└─ [ST] «Xem đủ 8 buổi» mở đủ danh sách [P3]
```

**Ước tính:** checklist 154 + nhánh design 10 = **164** (P0 12 · P1 40 · P2 77 · P3 35)

**Chỗ hở / câu hỏi:** Q-NEW-DD-13, Q-EL-115 (thang theo UI).

**Lệch design ↔ đặc tả / decisions:** «Xếp loại Khá», điểm thang 10 không có trong D-33 Q-EL-114 (chỉ Đạt / Chưa đạt). Bài kiểm tra ghi «17/20 câu» trong khi các màn khác ghi 10 câu (mock).

### 6.25 `MB-ChungNhan.dc.html` — Giấy chứng nhận (sheet `UIDKQ_`)

**Control đọc được:** Quay lại, loa, hình giấy chứng nhận (chạm phóng to), câu về mã QR, «Tải giấy chứng nhận (PDF)», toast «Đã lưu vào thư mục Tải xuống». Bảng thông tin, «Lưu ảnh», «Chia sẻ» bị ẩn.

**Checklist control áp dụng (trọn mục):**
- §1 Giao diện chung = **19**
- §22 Giao diện, responsive = **10**
- §23 Ngôn ngữ, copy, đối chiếu prototype = **7**
- §17 Màn xem chi tiết = **10**
- §13.1 Nút chung = **9**

**Case cũ đã phủ (không sinh lại):** HLH_11, HLH_13, HLH_14, TTKQ_20, TTKQ_22, TTKQ_23.

**Nhánh case mới (riêng theo design):**

```text
Chứng nhận
├─ [CL] Giấy trên app có đủ: quốc hiệu, tên, ngày sinh, khóa, thời gian, số buổi, kết quả, số hiệu, ngày cấp, người ký, mã QR quét được [P0]
├─ [ST] Chạm phóng to, thu lại [P2]
├─ [ST] Tải PDF → tệp mở được, nội dung khớp màn; toast chỉ hiện khi tải xong [P1][P2]
├─ [EG] Họ tên rất dài / tên khóa dài không tràn khung [P2]
└─ [ST] Chứng nhận đã thu hồi: hiển thị «Đã thu hồi», ghi nhận còn tải được không (D-33 Q-EL-125) [P1]
```

**Ước tính:** checklist 55 + nhánh design 6 = **61** (P0 1 · P1 13 · P2 33 · P3 14)

**Chỗ hở / câu hỏi:** Design ghi «Mã QR trên giấy» nhưng không đọc được hình QR. Mẫu phôi: chấm theo mẫu hệ thống (Q-EL-128 tinh thần, ghi nhận).

**Lệch design ↔ đặc tả / decisions:** Không phát hiện ngoài xếp loại (xem 6.24).

### 6.26 `MB-LichSuHocTap.dc.html` — Lịch sử học tập (sheet `UIDKQ_`)

**Control đọc được:** Quay lại, loa, 4 ô tổng (khóa đã tham gia, khóa đạt, buổi đã học, chứng nhận), ô «Tìm khóa học đã tham gia», nhóm theo năm, dòng (tên, hình thức, Đạt / Chưa đạt / Không hoàn thành, thời gian).

**Checklist control áp dụng (trọn mục):**
- §1 Giao diện chung = **19**
- §22 Giao diện, responsive = **10**
- §23 Ngôn ngữ, copy, đối chiếu prototype = **7**
- §2.6 Ô tìm kiếm = **9**
- §12 Link = **10**
- §15.4 Trạng thái rỗng / lỗi × 2 = **12**
- §19 XSS + SQL Injection (lane security) = **23**

**Case cũ đã phủ (không sinh lại):** HLH_12, HLH_13.

**Nhánh case mới (riêng theo design):**

```text
Lịch sử
├─ [ST] Happy: nhóm theo năm mới → cũ, đúng lớp của mình [P1]
├─ [CL] 4 ô tổng khớp danh sách bên dưới [P1]
├─ [CL] «Buổi đã học» có cộng «bài» của lớp video không (Q-NEW-DD-14) [P2]
├─ [EP] Nhãn trạng thái từng loại; lớp vắt hai năm nằm nhóm năm kết thúc (D-33 Q-EL-44 năm học, ghi nhận) [P2][P2]
├─ [EP] Tìm theo tên một phần; không ra → có câu rỗng; năm không còn kết quả thì ẩn tiêu đề [P2][P3]
└─ [ST] Dòng «Chưa đạt» mở ra đúng kết quả chưa đạt, không hiện nội dung của lớp Đạt [P1]
```

**Ước tính:** checklist 90 + nhánh design 8 = **98** (P0 10 · P1 26 · P2 47 · P3 15)

**Chỗ hở / câu hỏi:** Q-NEW-DD-13, -14.

**Lệch design ↔ đặc tả / decisions:** «Không hoàn thành» ngoài bộ Đạt / Chưa đạt. Mock «59 buổi» chỉ đúng khi cộng 5 bài video; «3 chứng nhận» khác «1» ở màn Cá nhân.

### 6.27 `MB-KhaoSat.dc.html` — Làm khảo sát nhu cầu học tập (sheet `UIDKS_`)

**Control đọc được:** Quay lại, loa; màn mở đầu («4 câu», «Mỗi hộ trả lời 1 lần», hạn, «Bắt đầu»); thanh tiến độ «Câu n/4»; câu 1 chọn tối đa 3; câu 2, 3 chọn một; câu 4 textarea + «Nói thay vì gõ»; «Quay lại», «Tiếp tục» / «Gửi khảo sát»; màn cảm ơn «Làm khảo sát tiếp theo», «Về trang chủ».

**Checklist control áp dụng (trọn mục):**
- §1 Giao diện chung = **19**
- §22 Giao diện, responsive = **10**
- §23 Ngôn ngữ, copy, đối chiếu prototype = **7**
- §6.2 Nhóm checkbox = **4**
- §7 Radio × 2 = **22**
- §2.1 Textbox chung = **36**
- §2.10 Textarea (phần thêm) = **8**
- §13.1 Nút chung = **9**
- §19 XSS + SQL Injection (lane security) = **23**

**Case cũ đã phủ (không sinh lại):** DNKS_02, DNKS_03, DNKS_05, DNKS_06, TTKQ_01, TTKQ_02, HVKS_05.

**Nhánh case mới (riêng theo design):**

```text
Khảo sát
├─ [ST] Happy: Bắt đầu → 4 câu → «Gửi khảo sát» → cảm ơn → Trang chủ hiện «Đã trả lời» [P0]
├─ [BVA] Câu 1: 0 (Tiếp tục khóa) / 1 / 3 / chọn thứ 4 bị chặn, các mục khác mờ; bỏ 1 thì chọn lại được [P1][P2][P1][P1][P2]
├─ [CL] «Đã chọn n/3» cập nhật đúng [P3]
├─ [CL] Nhãn «Bắt buộc» ở câu 1–3, «Không bắt buộc» ở câu 4; gửi được khi câu 4 trống [P1]
├─ [ST] «Quay lại» giữa các câu giữ đáp án; thanh tiến độ đúng [P1][P3]
├─ [ST] Nút đầu trang Quay lại giữa chừng: mất hay giữ đáp án, có hỏi không [P2]
├─ [EG] Bấm «Gửi khảo sát» hai lần chỉ tạo một phiếu [P1]
├─ [ST] Quá hạn trả lời: không mở được / không gửi được [P1]
├─ [ST] «Nói thay vì gõ»: cho phép / từ chối micro; chữ nhận được sửa được trước khi gửi [P2][P2][P2]
├─ [ST] «Làm khảo sát tiếp theo (còn n)»: n đúng, mở phiếu kế với đáp án trống; hết phiếu thì ẩn [P2][P2]
└─ [DT] «Mỗi hộ trả lời 1 lần»: thành viên thứ hai cùng hộ (Q-NEW-DD-12) [P1]
```

**Ước tính:** checklist 138 + nhánh design 19 = **157** (P0 11 · P1 42 · P2 74 · P3 30)

**Chỗ hở / câu hỏi:** Q-NEW-DD-12, -16. Số câu và đáp án do Trung tâm tạo — case không cố định theo mock.

**Lệch design ↔ đặc tả / decisions:** «Mỗi hộ trả lời 1 lần» không có trong D-31 Q-EL-72. «Nói thay vì gõ» không thuộc STT 154 (chỉ nghe).

## 7. Khung chung và lớp AUDIT-BU-PHU

### 7.1 Khung chung app (điều hướng, nghe đọc, chữ lớn)

Nguồn: design + STT 153, 154

```text
Khung chung
├─ [ST] Thanh điều hướng giống nhau và đúng mục đang chọn ở mọi màn có thanh [P2]
├─ [ST] Back hệ thống đi đúng thứ tự màn đã mở (không theo link cố định của prototype) [P1]
├─ [EG] Loa: đang đọc mà chuyển màn / khóa máy thì dừng; không đọc mật khẩu, mã OTP [P2][P1]
├─ [CL] Màn thiếu nút loa so với STT 154 (Đổi tài khoản, Xem lại khảo sát) [P3]
└─ [CL] Chữ lớn (HVCL) áp đúng trên 27 màn, nút cuối trang không bị che [P2]
```

Ước tính: **6**

### 7.2 AUDIT-BU-PHU — phân quyền ngoài UI (chỉ chạy khi gọi tên lane security)

Nguồn: security-audit Phần 3 (luồng B)

```text
Token người dân / không token
├─ [AUTHZ] Đọc lịch, lớp của tôi, lịch sử, kết quả của người dân khác → 4xx [P0][P0]
├─ [AUTHZ] Đăng ký / hủy đăng ký hộ người khác bằng cách đổi id [P0]
├─ [AUTHZ] Đọc phiếu khảo sát đã gửi của người khác [P0]
├─ [AUTHZ] Tải bài giảng, tài liệu, ảnh buổi học của lớp không ghi danh [P0][P1]
├─ [AUTHZ] Gọi API quản trị của cán bộ bằng token dân [P0]
└─ [AUTHZ] Gọi API cá nhân không đăng nhập → 401, không trả dữ liệu [P0]
```

Ước tính: **8**

### 7.3 AUDIT-BU-PHU — phiên đăng nhập

Nguồn: security-audit Phần 2 (luồng B)

```text
Phiên
├─ [ST] Đăng xuất → token cũ bị thu hồi (lane security) [P0]
├─ [ST] Khóa tài khoản / đổi mật khẩu → phiên đang mở trên app bị đẩy ra [P0][P1]
├─ [ST] Gỡ tài khoản khỏi máy → token của tài khoản đó hết hiệu lực [P0]
└─ [ST] Hết phiên giữa lúc làm khảo sát / đăng ký → báo rõ, đăng nhập lại, không mất trắng [P1]
```

Ước tính: **5**

### 7.4 AUDIT-BU-PHU — heuristic, lỗi server

Nguồn: site-audit luồng A

```text
Heuristic
├─ [EG] Lỗi 4xx/5xx khi đăng ký, gửi khảo sát, gửi đánh giá → có thông báo tiếng Việt [P1][P1][P1]
├─ [CL] Không lộ khóa chưa dịch, tiếng Anh lẫn tiếng Việt trên 27 màn [P2]
└─ [EG] Thao tác khó hoàn tác (Hủy đăng ký, Đăng xuất, gỡ tài khoản) có xác nhận, ghi nhận [P2]
```

Ước tính: **5**

### 7.5 AUDIT-BU-PHU — responsive 1366 (390 và 360 đã nằm trong §22 từng màn)

Nguồn: responsive-audit (luồng D); spec không có ngưỡng → chỉ ghi nhận

```text
Mở ở 1366
├─ [CL] Nhóm vào app / đăng nhập (8 màn) [P3]
├─ [CL] Nhóm trang chủ, tin, lịch, lớp (6 màn) [P3]
├─ [CL] Nhóm cá nhân, học tập (9 màn) [P3]
└─ [CL] Nhóm kết quả, khảo sát (4 màn) [P3]
```

Ước tính: **4**

### 7.6 AUDIT-BU-PHU — tải lạnh và route công khai

Nguồn: fe-perf-audit (luồng D), site-audit; ngưỡng PENDING, chỉ ghi số đo

```text
Tải và route
├─ [EG] Thời gian tới nội dung: Trang chủ, Lớp học, Lịch học, Tin tức [P3][P3][P3][P3]
├─ [CL] «Xem cách bảo vệ dữ liệu», chính sách, điều khoản mở được khi chưa đăng nhập [P2]
├─ [CL] Đường dẫn không tồn tại → trang thân thiện [P2]
└─ [CL] Đường dẫn sâu tới màn cá nhân khi chưa đăng nhập → về đăng nhập [P1]
```

Ước tính: **7**

### 7.7 §19 «Khác» — chạy một lần cho cả app (lane security)

Nguồn: checklist §19, giữ trọn mục: CSV injection, phân quyền URL, IDOR, hết phiên, lộ lỗi, CSRF, sửa tham số, đổi phương thức, cookie, khóa khi sai nhiều lần, open redirect, clickjacking và headers, HTTPS/TLS, CORS/OIDC, anti-spam, lộ tệp, phạm vi môi trường. Mục không áp dụng cho app ghi Not test kèm lý do; trùng nhánh 7.2/7.3 thì đánh dấu khi sinh, không tự bỏ.

Ước tính: **17**

## 8. Bảng tổng sheet đề xuất

| Sheet | Prefix | P0 | P1 | P2 | P3 | Tổng |
|---|---|---|---|---|---|---|
| UID - Vào app, chọn đơn vị | `UIDVA_` | 2 | 40 | 93 | 33 | 168 |
| UID - Đăng nhập, mã OTP | `UIDDN_` | 38 | 122 | 197 | 83 | 440 |
| UID - Tạo tài khoản | `UIDDK_` | 15 | 109 | 220 | 93 | 437 |
| UID - Trang chủ, Tin tức | `UIDTC_` | 13 | 55 | 108 | 37 | 213 |
| UID - Lịch học | `UIDLI_` | 3 | 17 | 54 | 18 | 92 |
| UID - Lớp học, đăng ký | `UIDLP_` | 15 | 113 | 222 | 97 | 447 |
| UID - Cá nhân, tài khoản | `UIDCN_` | 22 | 88 | 166 | 71 | 347 |
| UID - Lớp của tôi, bài học | `UIDHT_` | 17 | 101 | 222 | 87 | 427 |
| UID - Kết quả, chứng nhận | `UIDKQ_` | 23 | 79 | 157 | 64 | 323 |
| UID - Khảo sát | `UIDKS_` | 11 | 55 | 107 | 45 | 218 |
| UID - Khung chung, bù phủ | `UIDKC_` | 16 | 16 | 11 | 9 | 52 |
| **Cộng** | | **175** | **795** | **1557** | **637** | **3164** |

Theo nguồn: checklist control 2805 (đã trừ 4 case cũ phủ) · nhánh design 307 · khung chung và `AUDIT-BU-PHU` 52.

Phân bổ P là ước tính theo tỉ lệ từng mục, chốt lại khi sinh case.

### Theo màn

| # | Design | Sheet | Checklist | Design | Tổng |
|---|---|---|---|---|---|
| 1 | MB-ChaoMung | UIDVA | 55 | 4 | 59 |
| 2 | MB-ChonTrungTam-CanBo | UIDVA | 97 | 12 | 109 |
| 3 | MB-DangNhap | UIDDN | 167 | 10 | 177 |
| 4 | MB-DangNhap-OTP | UIDDN | 123 | 5 | 128 |
| 5 | MB-NhapMa | UIDDN | 114 | 21 | 135 |
| 6 | MB-XacThucSDT | UIDCN | 117 | 5 | 122 |
| 7 | MB-DangKy | UIDDK | 361 | 17 | 378 |
| 8 | MB-ThanhCong | UIDDK | 55 | 4 | 59 |
| 9 | MB-TrangChu | UIDTC | 73 | 32 | 105 |
| 10 | MB-TinTuc | UIDTC | 93 | 15 | 108 |
| 11 | MB-LichHoc | UIDLI | 71 | 21 | 92 |
| 12 | MB-KhoaHoc | UIDLP | 73 | 15 | 88 |
| 13 | MB-KhoaHoc-ChiTiet | UIDLP | 77 | 8 | 85 |
| 14 | MB-DangKyKhoaHoc | UIDLP | 267 | 7 | 274 |
| 15 | MB-CaNhan | UIDCN | 62 | 11 | 73 |
| 16 | MB-CaNhan-CanBo | UIDCN | 62 | 8 | 70 |
| 17 | MB-DoiTaiKhoan | UIDCN | 72 | 10 | 82 |
| 18 | MB-KhaoSat-XemLai | UIDKS | 55 | 6 | 61 |
| 19 | MB-KhoaHocCuaToi | UIDHT | 90 | 9 | 99 |
| 20 | MB-LopHoc-Video | UIDHT | 71 | 12 | 83 |
| 21 | MB-BaiGiang | UIDHT | 65 | 13 | 78 |
| 22 | MB-LopHoc-TrucTiep | UIDHT | 71 | 10 | 81 |
| 23 | MB-BuoiHoc | UIDHT | 77 | 9 | 86 |
| 24 | MB-LopHoc-KetQua | UIDKQ | 154 | 10 | 164 |
| 25 | MB-ChungNhan | UIDKQ | 55 | 6 | 61 |
| 26 | MB-LichSuHocTap | UIDKQ | 90 | 8 | 98 |
| 27 | MB-KhaoSat | UIDKS | 138 | 19 | 157 |

### Phương án gộp — 🚪 chỉ áp dụng khi QA duyệt đích danh (R-52)

- **G1:** chạy §1, §22, §23 một lần dạng ma trận 27 màn thay vì lặp case theo màn: bớt khoảng **936** case, còn khoảng **2228**.
- **G2:** ô cùng component (số điện thoại ở 4 màn; Xã/Thôn ở 2 màn) chạy đủ bộ một nơi, nơi khác chỉ chạy phần khác (bắt buộc, điền sẵn, đích đến).
- **G3:** §19 và phần `lane security` để riêng, chỉ sinh khi QA gọi tên.

Không duyệt gộp thì sinh đủ từng nhánh.

## 9. Not covered

- **Màn chưa có design** (không sinh case giao diện; case nghiệp vụ cũ giữ nguyên): danh sách thông báo, máy quét QR (HVQR_*, DD_03), làm bài kiểm tra (HLH_06–10), thông tin cá nhân / hoàn thiện hồ sơ, cỡ chữ và hiển thị (HVCL_*), trợ giúp, chi tiết tin, yêu cầu dữ liệu cá nhân (HVDL_*), danh sách chứng nhận, đề xuất chủ đề (DNKS_01, 04), tra cứu tài liệu và tiếng dân tộc (STT 166, 167; HLC_10–13), phòng học trực tuyến (ONTG_*), đăng ký bằng quét mã QR (HVDK_01, 02).
- **Màn cán bộ** (`page-so-mb`): đợt khác.
- **Dark mode, in ấn** (§22): design app không có.
- **§3–§11 không có control tương ứng:** §4.1–4.3 (không thấy ô chọn gõ tìm được; ô Tỉnh/Xã/Thôn xếp tạm vào §3, gõ tìm được thì đổi sang §4), §8 toggle, §9 numeric, §10 upload (app dân không tải tệp lên), §11 rich text, §13.2–13.7, §16 workflow, §18 CRUD quản trị, §24 SEO.
- **§15.1–15.3:** danh sách dạng thẻ, không phân trang / cột / sắp xếp trong design.
- **SMS / Zalo OA / Tammi OA thật:** Q-EL-109. **OTP thật:** bypass D-11.
- **Mất mạng, tải tệp offline:** chỉ ghi nhận (R-03).
- **Upload trong lớp `AUDIT-BU-PHU`:** N/A, không có điểm tải lên.

## 10. Rủi ro của bản ước tính

- Số case checklist tính theo số bullet từng mục, có thể lệch khi sinh (bullet gộp nhiều biến thể phải tách, bullet không áp dụng được ghi Not test). Sau mỗi vòng review phải đếm lại (R-53).
- Case phụ thuộc câu hỏi mở sẽ ở trạng thái `[PENDING]` / Blocked cho đến khi chốt.
- Phần lớn số case đến từ checklist ô nhập; giá trị phát hiện lỗi cao nhất nằm ở nhánh design (§6) và §4.
