# Tài liệu test case — CongDuc

> Bộ test case chính thức: `testcase_CongDuc.xlsx`. File này gộp checklist, blueprint, charter, câu hỏi và báo cáo gen test case (prototype 08–10/12, deep W1–W7, deep A–E, QR wave 1 — đã archive).

## R-97 — Lọc / search rồi rời màn, quay lại (bổ sung 2026-12-24)

Luật QA Phuong: lọc search ở A → sang B → về A thì bộ lọc của A phải reset về ban đầu (checklist 13.2, mục 20 #16).

- Sheet Excel: `R97-Loc-Reset`
- ID: `CDR97_01` … `CDR97_38` — mỗi màn danh sách quản trị có ô tìm hoặc bộ lọc
- Màn B: Tổng quan công đức
- Kỳ vọng: ô tìm trống, droplist / ngày về mặc định, danh sách chưa lọc, trang 1
- Chạy: `node projects/CongDuc/automation/run-r97-filter-reset.mjs`

## Mục lục

1. `prototype-20261208/tc_bo_sung_20261209.md`
2. `prototype-20261208/tc_prototype_20261208.md`
3. `prototype-20261208/tc_bo_sung_header_account_20261210.md`
4. `prototype-20261208/tc_bo_sung_public_20261210.md`
5. `prototype-20261208/tc_cap_nhat_20261210.md`
6. `prototype-20261208/tc_cong_thong_tin_admin_20261210.md`
7. `prototype-20261208/tc_host_20261210.md`
8. `prototype-20261208/tc_phan_quyen_chi_tiet_20261210.md`
9. `prototype-20261208/blueprint_prototype_20261208.md`
10. `prototype-20261208/charters_prototype_20261208.md`
11. `prototype-20261208/questions_prototype_20261208.md`
12. `prototype-20261208/report_prototype_20261208.md`
13. `plan-W2-W7-A-20261215.md`
14. `blueprint_deep-main-AE_20261216.md`
15. `jordan-deep-AE_20261216.md`
16. `thanh-toan-qr/ARCHIVE-NOTE-20261208.md`
17. `thanh-toan-qr/tc_QR-wave1_20261201.md`
18. `thanh-toan-qr/blueprint_QR-wave1_20261201.md`
19. `thanh-toan-qr/charters_QR-wave1_20261201.md`
20. `thanh-toan-qr/questions_QR-wave1_20261201.md`
21. `thanh-toan-qr/report_QR-wave1_20261201.md`


---

## prototype-20261208/tc_bo_sung_20261209.md

## Test cases bổ sung — CongDuc (2026-12-09)

> Bổ sung các vùng còn trống từ bộ `tc_prototype_20261208.md` (80 TC) dựa trên 26 bug manual (`defects/BUG-LIST.md`: `L-00`→`L-25`) và 3 mục mới trong `checklist_case_theo_loai_control.md` (Mục 21–23).
> **Tổng bổ sung: 30 TC** (4 nhóm: `Auth-Dang-nhap`, `Cong-khai-va-UI`, `Quan-tri-CongDuc`, `Tiep-nhan-CTV-BoSung`).

---

### Sheet `Auth-Dang-nhap` (8 TC)

#### AUTH_01 — Đăng nhập thành công bằng tài khoản hợp lệ
- Priority: P0 · Tech: EP · Coverage: Happy path
- Ref: Auth / `AD_01`
- Data: Tài khoản hợp lệ trong `account.md` (alias `host_admin_qc`)
- Steps:
  1. Mở màn Đăng nhập trên `https://congduc-qc.qchub.vn/`
  2. Nhập đúng username + password → bấm Đăng nhập
- Expected: Đăng nhập thành công, chuyển vào trang quản trị/tiếp nhận tương ứng; không lỗi console/HTTP 5xx

#### AUTH_02 — [Mobile] Tiêu đề «Đăng nhập quản trị» không bị che khuất
- Priority: P1 · Tech: CL · Coverage: Responsive / Visual (`L-00`, ADO #9096)
- Ref: Checklist Mục 21 & 22
- Data: Viewport mobile (iPhone 16 / 390x844)
- Steps:
  1. Mở trang Đăng nhập trên viewport mobile
  2. Quan sát tiêu đề «Đăng nhập quản trị» và vùng header/banner phía trên
- Expected: Tiêu đề hiển thị đầy đủ, không bị overlap/che khuất bởi logo hoặc banner

#### AUTH_03 — Trường bắt buộc trên màn Đăng nhập có dấu `*`
- Priority: P2 · Tech: CL · Coverage: UI display (`L-01`, ADO #9100)
- Ref: Checklist Mục 21
- Data: Màn Đăng nhập
- Steps:
  1. Mở màn Đăng nhập
  2. Quan sát nhãn các trường bắt buộc (Tên đăng nhập, Mật khẩu)
- Expected: Mọi trường bắt buộc đều có dấu `*` rõ ràng

#### AUTH_04 — Validation message tiếng Việt khi bỏ trống / nhập sai định dạng
- Priority: P1 · Tech: CL · Coverage: Negative / I18N (`L-02`, ADO #9101)
- Ref: Checklist Mục 21 & 23
- Data: UI tiếng Việt; để trống username/password
- Steps:
  1. Để trống các trường bắt buộc trên màn Đăng nhập
  2. Bấm Đăng nhập
- Expected: Hiển thị thông báo validation bằng tiếng Việt (không lẫn tiếng Anh)

#### AUTH_05 — Nhập sai username/password — thông báo lỗi hiển thị đầy đủ, đúng ngữ cảnh
- Priority: P0 · Tech: EP · Coverage: Negative (`L-03`, ADO #9102)
- Ref: Checklist Mục 21
- Data: Username/password sai
- Steps:
  1. Nhập sai username hoặc password → bấm Đăng nhập
  2. Quan sát vị trí và nội dung thông báo lỗi
- Expected: Thông báo lỗi hiển thị đầy đủ (không bị che), nội dung tiếng Việt tự nhiên phù hợp sai thông tin đăng nhập (không dùng câu dịch thô «Cố gắng đăng nhập không hợp lệ.»)

#### AUTH_06 — Label và placeholder trường đăng nhập thống nhất thuật ngữ
- Priority: P2 · Tech: CL · Coverage: UI Copy (`L-04`, ADO #9103)
- Ref: Checklist Mục 21 & 23
- Data: Màn Đăng nhập
- Steps:
  1. Đối chiếu nhãn (label) và placeholder của ô tài khoản
- Expected: Label và placeholder dùng cùng thuật ngữ thống nhất

#### AUTH_07 — Username có khoảng trắng đầu/cuối được trim trước khi xác thực
- Priority: P1 · Tech: BVA / CL · Coverage: Input handling (`L-05`, ADO #9104)
- Ref: Checklist Mục 21
- Data: `" " + <username hợp lệ> + " "` + password đúng
- Steps:
  1. Nhập username hợp lệ có thêm khoảng trắng đầu và cuối
  2. Nhập password đúng → bấm Đăng nhập
- Expected: Hệ thống tự trim khoảng trắng đầu/cuối và đăng nhập thành công

#### AUTH_08 — Đăng xuất thoát hoàn toàn phiên đăng nhập
- Priority: P0 · Tech: ST · Coverage: Auth / Session (`L-24`, ADO #9132)
- Ref: Checklist Mục 21 & 19
- Data: Đã đăng nhập `host_admin_qc`
- Steps:
  1. Bấm nút Đăng xuất
  2. Quan sát chuyển hướng; thử bấm Back hoặc mở lại URL `/Admin/...`
- Expected: Đăng xuất thành công, thoát phiên đăng nhập; không còn truy cập được trang quản trị khi chưa đăng nhập lại

---

### Sheet `Cong-khai-va-UI` (8 TC)

#### UI_01 — Đơn vị tiền tệ thống nhất `VNĐ` trên toàn bộ màn hình
- Priority: P2 · Tech: CL · Coverage: Format / Copy (`L-06`, ADO #9105)
- Ref: Checklist Mục 23
- Data: Trang chủ, Phát tâm công đức, Bảng vàng, Công khai thu–chi, Quản trị
- Steps:
  1. Mở lần lượt các màn hình có hiển thị số tiền
- Expected: Đơn vị tiền tệ hiển thị thống nhất là `VNĐ` (không dùng `đ`)

#### UI_02 — [Trang chủ] Nhãn «Địa chỉ» khớp spec/product
- Priority: P2 · Tech: CL · Coverage: UI Copy (`L-07`, ADO #9106)
- Ref: Checklist Mục 23
- Data: Trang chủ
- Steps:
  1. Mở Trang chủ → quan sát khối thông tin địa điểm
- Expected: Nhãn hiển thị là «Địa chỉ» (không để «Đơn vị quản lý»)

#### UI_03 — [Trang chủ] Ảnh nội dung có hiển thị nguồn ảnh
- Priority: P2 · Tech: CL · Coverage: UI display (`L-08`, ADO #9107)
- Ref: Checklist Mục 23
- Data: Trang chủ
- Steps:
  1. Mở Trang chủ → kiểm tra chú thích dưới các ảnh
- Expected: Các ảnh có hiển thị nguồn ảnh theo yêu cầu

#### UI_04 — [Phát tâm công đức] Placeholder «Tên tổ chức / doanh nghiệp» đúng copy
- Priority: P2 · Tech: CL · Coverage: UI Copy (`L-09`, ADO #9108)
- Ref: Checklist Mục 23
- Data: Form Phát tâm công đức → chọn Tổ chức / Doanh nghiệp
- Steps:
  1. Chọn danh nghĩa Tổ chức / Doanh nghiệp
  2. Quan sát placeholder ô «Tên tổ chức / doanh nghiệp»
- Expected: Placeholder hiển thị «VD: Công ty TNHH...» (không phải «VD: Công ty / tổ chức ABC»)

#### UI_05 — [Phát tâm công đức] Chọn «Ẩn danh» hiển thị alert Bảng vàng
- Priority: P1 · Tech: ST · Coverage: Business rule (`L-10`, ADO #9109)
- Ref: Checklist Mục 23
- Data: Form Phát tâm công đức → chọn Ẩn danh
- Steps:
  1. Mở form Phát tâm công đức
  2. Chọn danh nghĩa «Ẩn danh»
- Expected: Hiển thị alert: «Bảng vàng sẽ hiển thị “Phát tâm ẩn danh”. Không cần ghi họ tên.»

#### UI_06 — [Bia lưu danh] Bộ lọc thời gian lọc theo Tháng
- Priority: P1 · Tech: EP · Coverage: Filter (`L-11`, ADO #9110)
- Ref: Checklist Mục 23
- Data: Trang Bia lưu danh công đức
- Steps:
  1. Mở trang Bia lưu danh công đức
  2. Mở bộ lọc thời gian
- Expected: Bộ lọc thời gian cho phép lọc theo Tháng (vd `T12/2026`), không lọc theo kỳ/quý

#### UI_07 — [Công khai thu – chi] Có bộ lọc theo Kỳ
- Priority: P1 · Tech: EP · Coverage: Filter (`L-12`, ADO #9111)
- Ref: Checklist Mục 23
- Data: Trang Công khai thu – chi
- Steps:
  1. Mở trang Công khai thu – chi
  2. Quan sát vùng bộ lọc
- Expected: Có bộ lọc theo Kỳ và lọc ra đúng dữ liệu của kỳ được chọn

#### UI_08 — [Công khai thu – chi] Hiển thị đúng «Số tiền đã chi» từ phiếu chi đã duyệt/đã chốt
- Priority: P0 · Tech: DT · Coverage: Cross-module / Calculation (`L-18`, ADO #9117)
- Ref: Checklist Mục 23
- Data: Có ít nhất 1 phiếu chi ở trạng thái Đã duyệt / Đã chốt (tạo mới `QA-AUTOTEST` hoặc đối chiếu phiếu đã chốt)
- Steps:
  1. Ghi nhận tổng số tiền các phiếu chi đã duyệt/đã chốt trong Quản trị
  2. Mở trang Công khai thu – chi → kiểm tra mục «Số tiền đã chi»
- Expected: «Số tiền đã chi» hiển thị đúng tổng số tiền các phiếu chi đã duyệt/đã chốt (không bị trống/0)

---

### Sheet `Quan-tri-CongDuc` (10 TC)

#### QT_01 — [Quản lí công đức] Trạng thái «Chờ thanh toán» hiển thị đầy đủ, không bị che
- Priority: P1 · Tech: CL · Coverage: Visual (`L-13`, ADO #9112)
- Ref: Checklist Mục 22
- Data: Quản trị → Quản lí công đức (có bản ghi trạng thái Chờ thanh toán)
- Steps:
  1. Mở Quản trị → Quản lí công đức
  2. Quan sát cột/badge trạng thái «Chờ thanh toán»
- Expected: Nội dung «Chờ thanh toán» hiển thị đầy đủ, không bị cắt hoặc che khuất bởi phần tử khác

#### QT_02 — [Quản lí công đức] Vùng lọc và tìm kiếm hiển thị đúng, thao tác bình thường
- Priority: P1 · Tech: CL · Coverage: Visual / Filter (`L-14`, ADO #9113)
- Ref: Checklist Mục 22
- Data: Quản trị → Quản lí công đức
- Steps:
  1. Mở vùng lọc và ô tìm kiếm trên màn Quản lí công đức
  2. Nhập từ khóa / chọn bộ lọc → thực hiện tìm kiếm
- Expected: Vùng lọc/tìm kiếm không vỡ/lỗi UI và trả kết quả đúng

#### QT_03 — [Bảng vàng công đức] Toggle hiển thị hoạt động thành công, không lỗi 500
- Priority: P0 · Tech: EP · Coverage: CRUD / API (`L-15`, ADO #9114)
- Ref: Checklist Mục 18
- Data: Quản trị → Bảng vàng công đức
- Steps:
  1. Mở Quản trị → Bảng vàng công đức
  2. Click toggle bật/tắt hiển thị của 1 bản ghi `QA-AUTOTEST`
  3. Kiểm tra HTTP response và trạng thái sau khi F5
- Expected: API trả 2xx (không báo lỗi 500), trạng thái toggle được lưu đúng sau khi tải lại trang

#### QT_04 — [Lập phiếu chi] Dark mode — chữ «Nội dung chi» đọc được rõ ràng
- Priority: P1 · Tech: CL · Coverage: Theme / Dark mode (`L-16`, ADO #9115)
- Ref: Checklist Mục 22
- Data: Bật Dark mode → Quản trị → Lập phiếu chi
- Steps:
  1. Chuyển giao diện sang Dark mode
  2. Mở màn Lập phiếu chi → nhập chữ vào trường «Nội dung chi»
- Expected: Chữ nhập vào có độ tương phản rõ, đọc được bình thường trên nền tối

#### QT_05 — [Phiếu chi] Phiếu đã duyệt / đã chốt chỉ cho Xem, không mở popup Sửa và disable nút Lưu
- Priority: P0 · Tech: ST · Coverage: Workflow (`L-17`, ADO #9116)
- Ref: Checklist Mục 16 & 17
- Data: Phiếu chi ở trạng thái Đã duyệt / Đã chốt
- Steps:
  1. Mở chi tiết phiếu chi đã duyệt / đã chốt
  2. Quan sát tiêu đề popup, trạng thái các trường nhập và các nút hành động
- Expected: Chỉ hiển thị chế độ Xem; tất cả trường đều disabled/read-only; không có nút «Lưu & gửi duyệt» hoặc sửa được dữ liệu

#### QT_06 — [Quản trị] Toàn bộ trường bắt buộc trên các form Thêm/Lập/Tạo có dấu `*`
- Priority: P1 · Tech: CL · Coverage: UI consistency (`L-19`, ADO #9119)
- Ref: Checklist Mục 21 & 23
- Data: Form Lập biên bản đối soát két («Số tiền đếm trong két»), Thêm loại hiện vật («Tên loại hiện vật»), và các form Thêm/Lập/Tạo khác trong Quản trị CongDuc
- Steps:
  1. Mở từng form Thêm/Lập/Tạo trong Quản trị CongDuc
  2. Để trống và bấm Lưu để xác định các trường bắt buộc
  3. Đối chiếu nhãn các trường bắt buộc đó có dấu `*` hay chưa
- Expected: 100% trường bắt buộc trên mọi form Quản trị đều có dấu `*` trên nhãn

#### QT_07 — [Điểm tiếp nhận] Tên trạng thái điểm hiển thị đúng «Đang hoạt động» / «Ngừng hoạt động»
- Priority: P2 · Tech: CL · Coverage: UI Copy (`L-21`, ADO #9129)
- Ref: Checklist Mục 23
- Data: Quản trị → Điểm tiếp nhận → Tạo / Sửa điểm tiếp nhận
- Steps:
  1. Mở popup tạo điểm tiếp nhận
  2. Kiểm tra danh sách lựa chọn trạng thái
- Expected: Hiển thị «Đang hoạt động» và «Ngừng hoạt động» (không dùng «Đang dùng», «Tạm ẩn»)

#### QT_08 — [Điểm tiếp nhận] Trường mã điểm tự động không hiện con trỏ nhập khi click
- Priority: P2 · Tech: CL · Coverage: Control behavior (`L-22`, ADO #9130)
- Ref: Checklist Mục 22
- Data: Quản trị → Điểm tiếp nhận → Popup tạo điểm
- Steps:
  1. Mở popup tạo điểm tiếp nhận
  2. Click vào trường mã điểm tự động
- Expected: Không hiện con trỏ chuột nhập liệu (caret), trường ở trạng thái chỉ đọc/disabled chuẩn

#### QT_09 — [Điểm tiếp nhận] Popup tạo điểm không thừa trường «Thứ tự» và «Biểu tượng»
- Priority: P2 · Tech: CL · Coverage: UI spec (`L-23`, ADO #9131)
- Ref: Checklist Mục 23
- Data: Quản trị → Điểm tiếp nhận → Popup tạo điểm
- Steps:
  1. Mở popup tạo điểm tiếp nhận
  2. Rà soát toàn bộ các trường hiển thị trên form
- Expected: Không hiển thị 2 trường thừa «Thứ tự» và «Biểu tượng»

#### QT_10 — [Quản trị] Smoke điều hướng toàn bộ menu con CÔNG ĐỨC không lỗi 4xx/5xx
- Priority: P0 · Tech: EP · Coverage: Smoke
- Ref: Admin
- Data: Đăng nhập `host_admin_qc`
- Steps:
  1. Lần lượt mở tất cả menu con trong nhóm CÔNG ĐỨC (Dashboard, Quản lí công đức, Bảng vàng, Thu, Chi, Đối soát két, Điểm tiếp nhận, Loại hiện vật, Kho hiện vật, Quỹ, Kỳ tài chính, Tài khoản nhận, Cấu hình QR)
- Expected: Mọi trang mở thành công (HTTP 200), không trắng trang, không lỗi console/500

---

### Sheet `Tiep-nhan-CTV-BoSung` (4 TC)

#### TN_CTV_28 — [Chọn điểm] Hiển thị đúng 3 trạng thái điểm tiếp nhận
- Priority: P1 · Tech: CL · Coverage: Business rule / Copy (`L-20`, ADO #9128)
- Ref: Checklist Mục 23
- Data: Màn CTV chọn điểm tiếp nhận
- Steps:
  1. Mở màn CTV chọn điểm tiếp nhận
  2. Quan sát badge trạng thái trên các thẻ điểm và bộ lọc trạng thái
- Expected: Hiển thị đúng 3 trạng thái: «Đang có người trực», «Chưa có người trực», «Tạm đóng» (không hiển thị «Đang mở»)

#### TN_CTV_29 — [Tạo phiếu CTV] Validate định dạng SĐT và Email khi nhập sai
- Priority: P0 · Tech: EP / CL · Coverage: Input validation (`L-25`, ADO #9133)
- Ref: Checklist Mục 2.3 & 2.4
- Data: SĐT `abc123`, `09123` (quá ngắn), `091234567890123` (quá dài); Email `abc@`, `khong-phai-email`
- Steps:
  1. Vào form tạo phiếu công đức của CTV
  2. Nhập SĐT và Email sai định dạng → bấm Tạo phiếu
- Expected: Chặn submit và hiển thị thông báo lỗi tiếng Việt rõ ràng tại từng trường

#### TN_CTV_30 — [Tạo phiếu CTV] Validate độ dài & bộ đếm ký tự trường «Nội dung phát nguyện»
- Priority: P0 · Tech: BVA / CL · Coverage: Input validation (`L-25`, ADO #9133)
- Ref: Checklist Mục 22
- Data: Chuỗi vượt quá giới hạn ký tự (vd 300–500 ký tự)
- Steps:
  1. Mở form tạo phiếu công đức của CTV
  2. Quan sát giới hạn ký tự và bộ đếm ký tự dưới trường «Nội dung phát nguyện»
  3. Nhập nội dung dài vượt giới hạn → bấm Tạo phiếu
- Expected: Hiển thị rõ giới hạn số ký tự và bộ đếm ký tự phía dưới; chặn hoặc cảnh báo rõ khi vượt giới hạn, không báo lỗi chung chung không tạo được phiếu

#### TN_CTV_31 — [Tạo phiếu CTV] Nhập tối đa độ dài hợp lệ các trường — phiếu in không bị tràn khung
- Priority: P0 · Tech: BVA / CL · Coverage: Print layout (`L-25`, ADO #9133)
- Ref: Checklist Mục 22
- Data: Họ tên, Địa chỉ, Tên tổ chức, SĐT, Email, Nội dung phát nguyện nhập ở mức dài hợp lệ (`QA-AUTOTEST ...`)
- Steps:
  1. Nhập dữ liệu dài hợp lệ vào tất cả các trường trên form tạo phiếu CTV
  2. Tạo phiếu và Xem trước / In phiếu ở các hình thức (Tiền mặt, Chuyển khoản, Hiện vật)
- Expected: Tạo và in phiếu thành công ở mọi hình thức; nội dung hiển thị gọn trong khung phiếu in, không bị tràn viền


---

## prototype-20261208/tc_prototype_20261208.md

## Test cases — Prototype CongDuc 2026-12-08


### Sheet `Cong-thong-tin` (16 TC)


#### UC-01 Cổng thông tin › [EP] Shell / nav / hero

#### CT_01 — Mở trang chủ — brand, nav, CTA Công đức ngay
- Priority: P0 · Tech: EP · Coverage: Happy path
- Ref: UC-01
- Data: URL tenant denkycung/
- Steps:
  1. Mở trang chủ tenant
  2. Quan sát header/nav/hero
- Expected: Thấy logo/tên Đền Kỳ Cùng; nav đủ mục prototype; có CTA «Công đức ngay»

#### CT_02 — Hero ảnh / slider toàn cảnh hiện
- Priority: P1 · Tech: EP · Coverage: UI display
- Ref: UC-01
- Data: Desktop
- Steps:
  1. Ở trang chủ
  2. Quan sát vùng hero
- Expected: Có ảnh/slider toàn cảnh; không vỡ layout

#### CT_03 — Thông tin giờ mở cửa / vé / lễ hội
- Priority: P1 · Tech: EP · Coverage: UI display
- Ref: UC-01
- Data: Giờ 6:00–18:00; vé Miễn phí; lễ hội Rằm tháng Giêng
- Steps:
  1. Đọc khối thông tin nhanh trên trang chủ
- Expected: Hiển thị đúng các nhãn theo prototype (giờ, vé miễn phí, lễ hội)

#### CT_04 — Lối tắt 5 chức năng
- Priority: P0 · Tech: EP · Coverage: Navigation
- Ref: UC-01
- Data: Công đức / Bảng vàng / Tra cứu / Thu chi / Bản đồ
- Steps:
  1. Click lần lượt từng lối tắt
- Expected: Mỗi lối tắt dẫn đúng khu vực/trang tương ứng; không 404

#### CT_05 — Mobile — lối tắt + khám phá
- Priority: P1 · Tech: EP · Coverage: Responsive
- Ref: UC-01
- Data: Viewport mobile
- Steps:
  1. Mở trang chủ mobile
  2. Vuốt/accordion khám phá
- Expected: Lối tắt và khối khám phá dùng được; không che CTA chính


#### UC-01 Cổng thông tin › [EP] Khám phá di tích

#### CT_06 — Chọn điểm nổi bật 01–04 đổi nội dung
- Priority: P1 · Tech: EP · Coverage: Interaction
- Ref: UC-01
- Data: 4 điểm theo prototype
- Steps:
  1. Chọn lần lượt điểm 01→04
- Expected: Nội dung/tiêu đề đổi theo điểm; có điều hướng ← → nếu desktop

#### CT_07 — Đọc bài chi tiết từ điểm nổi bật
- Priority: P2 · Tech: EP · Coverage: Navigation
- Ref: UC-01
- Data: Điểm đang chọn
- Steps:
  1. Bấm «Đọc bài chi tiết»
- Expected: Mở bài/chi tiết liên quan hoặc thông báo rõ nếu chưa gắn

#### CT_08 — Xem ảnh liên quan điểm nổi bật
- Priority: P2 · Tech: EP · Coverage: UI display
- Ref: UC-01
- Data: Điểm 01
- Steps:
  1. Bấm xem ảnh liên quan (nếu có)
- Expected: Ảnh mở/xem được; không lỗi JS


#### UC-01 Cổng thông tin › [EP][CL] Form Phát tâm công đức

#### CT_09 — Happy — Cá nhân + preset 500.000 + tạo QR
- Priority: P0 · Tech: EP · Coverage: Happy path
- Ref: UC-01
- Data: Tạo mới QA-AUTOTEST; danh nghĩa Cá nhân; tên QA-AUTOTEST Nguyen Van A; amount 500000; lời nguyện tùy chọn
- Steps:
  1. Mở form Phát tâm công đức
  2. Chọn Cá nhân/Gia đình
  3. Nhập họ tên
  4. Chọn preset 500.000
  5. Bấm Tạo mã QR công đức
- Expected: Hiện QR/VietQR; khối NH·STK·chủ TK·nội dung CD [mã] [tên]; không lỗi

#### CT_10 — Tổ chức / Doanh nghiệp — tên tổ chức
- Priority: P0 · Tech: EP · Coverage: Happy path
- Ref: UC-01
- Data: Danh nghĩa Tổ chức; tên QA-AUTOTEST Cong ty XYZ; amount 100000
- Steps:
  1. Chọn Tổ chức/Doanh nghiệp
  2. Nhập tên tổ chức
  3. Chọn 100.000
  4. Tạo mã QR
- Expected: Field đúng ngữ tổ chức; tạo QR thành công

#### CT_11 — Ẩn danh — tạo QR (PENDING bắt buộc tên)
- Priority: P0 · Tech: EP · Coverage: Business rule
- Ref: UC-01
- Data: Danh nghĩa Ẩn danh; amount 200000; [PENDING Q-P06]
- Steps:
  1. Chọn Ẩn danh
  2. Quan sát field tên
  3. Nhập đủ tiền
  4. Tạo QR
- Expected: Theo UI: cho phép tạo hoặc báo đúng field bắt buộc — ghi nhận hành vi; không bịa expected ẩn field

#### CT_12 — Preset 100k / 1tr / 2tr chọn được
- Priority: P1 · Tech: EP · Coverage: Input validation
- Ref: UC-01
- Data: Lần lượt 100000, 1000000, 2000000
- Steps:
  1. Click từng preset
  2. Quan sát ô số tiền
- Expected: Ô số tiền nhận đúng giá trị preset

#### CT_13 — Số tiền trống — không tạo QR
- Priority: P0 · Tech: EP · Coverage: Negative
- Ref: UC-01
- Data: Tên hợp lệ; để trống/xóa amount
- Steps:
  1. Điền tên
  2. Để trống số tiền
  3. Bấm Tạo mã QR
- Expected: Không tạo QR; có thông báo lỗi tiếng Việt

#### CT_14 — Họ tên trống (không ẩn danh) — lỗi
- Priority: P0 · Tech: EP · Coverage: Negative
- Ref: UC-01
- Data: Cá nhân; tên trống; amount 100000
- Steps:
  1. Để trống họ tên
  2. Chọn tiền
  3. Tạo QR
- Expected: Không tạo QR; báo bắt buộc họ tên

#### CT_15 — Checkbox hiển thị Bảng vàng on/off
- Priority: P1 · Tech: EP · Coverage: Business rule
- Ref: UC-01
- Data: Hai lần tạo: bật / tắt bảng vàng
- Steps:
  1. Bật bảng vàng + tạo QR (ghi nhận)
  2. Tắt + tạo QR khác
- Expected: Cả hai luồng tạo được; trạng thái checkbox phản ánh đúng lựa chọn lúc submit

#### CT_16 — XSS name/note không thực thi
- Priority: P1 · Tech: EG · Coverage: Security
- Ref: UC-01
- Data: name=`<script>alert(1)</script>`; note tương tự; amount 100000
- Steps:
  1. Nhập payload
  2. Tạo QR / xem lại
- Expected: Không chạy script; dữ liệu được escape/hiển thị an toàn


### Sheet `Tra-cuu-CD` (7 TC)


#### UC-02 Tra cứu công đức › [EP] Có kết quả

#### TCU_01 — Tra theo tên — có kết quả + mã CD + SĐT mask
- Priority: P0 · Tech: EP · Coverage: Happy path
- Ref: UC-02
- Data: Từ khóa mẫu theo UI: Hoàng Văn Bình (hoặc fixture QA sau khi có dữ liệu)
- Steps:
  1. Mở Tra cứu công đức
  2. Nhập tên
  3. Tra cứu
- Expected: Thấy danh sách khoản; có mã CD-…; SĐT (nếu có) được mask

#### TCU_02 — Đóng kết quả tra cứu
- Priority: P2 · Tech: EP · Coverage: UI display
- Ref: UC-02
- Data: Đang mở overlay kết quả
- Steps:
  1. Bấm Đóng
- Expected: Đóng lớp kết quả; về trạng thái trước đó


#### UC-02 Tra cứu công đức › [EP] Không kết quả

#### TCU_03 — Mã không tồn tại — empty state
- Priority: P0 · Tech: EP · Coverage: Negative
- Ref: UC-02
- Data: CD-261201-0099 (không có)
- Steps:
  1. Tra cứu bằng mã
  2. Xem kết quả
- Expected: Thấy empty state «Chưa tìm thấy…» + gợi ý kiểm tra lại

#### TCU_04 — Empty state — không assert số ngày bịa
- Priority: P1 · Tech: EP · Coverage: Business rule
- Ref: UC-02
- Data: Mã không có; [PENDING Q-P07]
- Steps:
  1. Quan sát câu đối soát trong empty state
- Expected: Có message hướng dẫn; không FAIL vì số ngày placeholder chưa chốt


#### UC-02 Tra cứu công đức › [EP] Theo SĐT / mã

#### TCU_05 — Tra theo SĐT (nếu UI hỗ trợ)
- Priority: P1 · Tech: EP · Coverage: Happy path
- Ref: UC-02
- Data: SĐT đã dùng khi công đức (mask/fixture)
- Steps:
  1. Nhập SĐT
  2. Tra cứu
- Expected: Trả kết quả khớp hoặc empty hợp lệ; không lỗi server

#### TCU_06 — Tra theo mã CD đầy đủ
- Priority: P0 · Tech: EP · Coverage: Happy path
- Ref: UC-02
- Data: Mã CD từ phiếu đã tạo trong case khác cùng RUN
- Steps:
  1. Nhập đúng mã
  2. Tra cứu
- Expected: Tìm thấy đúng khoản tương ứng mã


#### UC-02 Tra cứu công đức › [EG] Thăm dò

#### TCU_07 — Ô tra cứu XSS / chuỗi dài
- Priority: P1 · Tech: EG · Coverage: Security
- Ref: UC-02
- Data: `<script>alert(1)</script>`; chuỗi 65 ký tự
- Steps:
  1. Nhập từng payload
  2. Tra cứu
- Expected: Không thực thi JS; hệ thống không treo; thông báo/empty hợp lệ


### Sheet `Tin-tuc` (11 TC)


#### UC-03 Tin tức › [EP] Danh sách

#### TN_01 — Mở Tin tức — list + category + sắp xếp
- Priority: P0 · Tech: EP · Coverage: Happy path
- Ref: UC-03
- Data: Nav Tin tức
- Steps:
  1. Vào Tin tức
- Expected: Thấy danh sách bài; chip category; control sắp xếp

#### TN_02 — Lọc category đại diện
- Priority: P1 · Tech: EP · Coverage: Filtering
- Ref: UC-03
- Data: Lễ hội; Bảo tồn
- Steps:
  1. Chọn Lễ hội
  2. Chọn Bảo tồn
- Expected: List đổi theo category; số đếm (nếu có) nhất quán UI

#### TN_03 — Sắp xếp Mới nhất / Xem nhiều / Cũ nhất
- Priority: P1 · Tech: EP · Coverage: Sorting
- Ref: UC-03
- Data: Cùng category Tất cả
- Steps:
  1. Đổi lần lượt 3 kiểu sắp xếp
- Expected: Thứ tự bài thay đổi tương ứng lựa chọn

#### TN_04 — Phân trang danh sách
- Priority: P2 · Tech: EP · Coverage: Pagination
- Ref: UC-03
- Data: List > 1 trang
- Steps:
  1. Chuyển trang / xem thêm
- Expected: Tải đúng trang; không trùng lỗi; meta «Hiển thị…» đúng hướng


#### UC-03 Tin tức › [ST] Chi tiết

#### TN_05 — Mở bài lễ hội — meta + chương trình
- Priority: P0 · Tech: ST · Coverage: Happy path
- Ref: UC-03
- Data: Bài «Khai mạc Lễ hội…» hoặc tương đương
- Steps:
  1. Mở chi tiết bài lễ hội
- Expected: Thấy tiêu đề, meta đăng, sapo; khối chương trình nếu là lễ hội

#### TN_06 — Sao chép liên kết
- Priority: P2 · Tech: EP · Coverage: Interaction
- Ref: UC-03
- Data: Chi tiết bài
- Steps:
  1. Bấm Sao chép liên kết
  2. Dán clipboard
- Expected: Clipboard chứa URL bài; có phản hồi UI nếu có

#### TN_07 — Bài trước / Bài sau
- Priority: P2 · Tech: EP · Coverage: Navigation
- Ref: UC-03
- Data: Chi tiết giữa chuỗi
- Steps:
  1. Bấm Bài trước
  2. Bấm Bài sau
- Expected: Điều hướng đúng bài kề; không 404

#### TN_08 — Mobile — đọc chi tiết
- Priority: P1 · Tech: EP · Coverage: Responsive
- Ref: UC-03
- Data: Viewport mobile
- Steps:
  1. Mở chi tiết trên mobile
- Expected: Nội dung đọc được; không tràn ngang nghiêm trọng


#### UC-03 Tin tức › [CL] Bình luận

#### TN_09 — Gửi bình luận đủ field bắt buộc
- Priority: P1 · Tech: CL · Coverage: Happy path
- Ref: UC-03
- Data: Nội dung QA-AUTOTEST comment; email test@example.com; captcha đúng UI
- Steps:
  1. Điền đủ *
  2. Gửi bình luận
- Expected: Gửi thành công hoặc vào trạng thái chờ duyệt theo UI; không lỗi JS

#### TN_10 — Thiếu field bắt buộc — lỗi
- Priority: P1 · Tech: CL · Coverage: Negative
- Ref: UC-03
- Data: Để trống Nội dung hoặc Email hoặc captcha
- Steps:
  1. Submit thiếu từng field
- Expected: Không gửi; báo lỗi field còn thiếu

#### TN_11 — Email sai format — lỗi
- Priority: P2 · Tech: CL · Coverage: Input validation
- Ref: UC-03
- Data: Email=abc@@
- Steps:
  1. Nhập email sai
  2. Gửi
- Expected: Báo email không hợp lệ


### Sheet `Tiep-nhan-CTV` (27 TC)


#### UC-04 Tiếp nhận CTV › [EP] Chọn điểm

#### TN_CTV_01 — Mở màn chọn điểm — filter + card
- Priority: P0 · Tech: EP · Coverage: Happy path
- Ref: UC-04
- Data: Role CTV; entry tiếp nhận Q-P05
- Steps:
  1. Mở Tiếp nhận công đức
- Expected: Thấy filter (Tất cả/Đang trực/…); danh sách card điểm

#### TN_CTV_02 — Filter Đang có người trực
- Priority: P1 · Tech: EP · Coverage: Filtering
- Ref: UC-04
- Data: Có ≥1 điểm đang trực
- Steps:
  1. Chọn filter Đang có người trực
- Expected: Chỉ còn điểm đúng trạng thái (theo đếm UI)

#### TN_CTV_03 — Chọn Chính điện — Bắt đầu tiếp nhận
- Priority: P0 · Tech: EP · Coverage: Happy path
- Ref: UC-04
- Data: Điểm Chính điện
- Steps:
  1. Chọn card Chính điện
  2. Xác nhận ĐIỂM ĐÃ CHỌN
  3. Bắt đầu tiếp nhận
- Expected: Vào form tạo phiếu; header hiện điểm + Đổi

#### TN_CTV_04 — Đổi điểm sau khi vào form
- Priority: P1 · Tech: EP · Coverage: Interaction
- Ref: UC-04
- Data: Đang ở form; điểm Chính điện
- Steps:
  1. Bấm Đổi
  2. Chọn điểm khác khả dụng
  3. Quay lại form
- Expected: Điểm trên header đổi đúng

#### TN_CTV_05 — Điểm Tạm đóng — PENDING hành vi
- Priority: P1 · Tech: EP · Coverage: Business rule
- Ref: UC-04
- Data: Điểm Tạm đóng; [PENDING Q-P03]
- Steps:
  1. Thử chọn / Bắt đầu trên điểm tạm đóng
- Expected: Ghi nhận: chặn hoặc cho phép theo UI; không bịa expected


#### UC-04 Tiếp nhận CTV › [EP][DT] Người × hình thức

#### TN_CTV_06 — Cá nhân + Tiền mặt + tiền khách/trả lại
- Priority: P0 · Tech: DT · Coverage: Happy path
- Ref: UC-04
- Data: Tạo mới QA-AUTOTEST; amount 200000; khách đưa 500000
- Steps:
  1. Cá nhân
  2. Tiền mặt
  3. Preset/nhập 200000
  4. Nhập tiền khách đưa 500000
  5. Xem tiền trả lại
  6. Tạo phiếu & in
- Expected: Tiền trả lại = 300000; tạo phiếu thành công

#### TN_CTV_07 — Cá nhân + Chuyển khoản — CTA mã QR
- Priority: P0 · Tech: DT · Coverage: Happy path
- Ref: UC-04
- Data: amount 500000; tên QA-AUTOTEST
- Steps:
  1. Chọn CK
  2. Nhập tiền
  3. Tạo phiếu & mã QR
- Expected: CTV vào trạng thái chờ; màn khách hiện QR (UC-05)

#### TN_CTV_08 — Tổ chức + Tiền mặt
- Priority: P0 · Tech: DT · Coverage: Happy path
- Ref: UC-04
- Data: Tên tổ chức QA-AUTOTEST Org; amount 100000
- Steps:
  1. Tổ chức
  2. Tiền mặt
  3. Tạo phiếu
- Expected: Field tên tổ chức; phiếu tạo thành công

#### TN_CTV_09 — Ẩn danh + Chuyển khoản
- Priority: P0 · Tech: DT · Coverage: Business rule
- Ref: UC-04
- Data: Ẩn danh; amount 100000
- Steps:
  1. Ẩn danh
  2. CK
  3. Tạo mã QR
- Expected: Cho phép tạo theo UI; không lộ tên trên màn khách nếu ẩn danh

#### TN_CTV_10 — Hiện vật — phân loại chuẩn 1 dòng
- Priority: P0 · Tech: DT · Coverage: Happy path
- Ref: UC-04
- Data: Phân loại Gạo tẻ·kg; SL=10; giá trị 500000; tình trạng Mới; [Q-P08 lệch D-08]
- Steps:
  1. Hiện vật
  2. Điền 1 dòng chuẩn
  3. Tạo phiếu
- Expected: Tạo phiếu OK; tổng giá trị phản ánh dòng

#### TN_CTV_11 — Hiện vật — Khác + tên + đơn vị
- Priority: P1 · Tech: DT · Coverage: Happy path
- Ref: UC-04
- Data: Phân loại Khác; tên hiện vật QA-AUTOTEST; đơn vị chiếc; SL=1; GT 1000000
- Steps:
  1. Chọn Khác
  2. Điền tên/đơn vị/SL/GT
  3. Tạo
- Expected: Lưu đúng tên hiện vật Khác

#### TN_CTV_12 — Hiện vật — thêm ≥2 dòng + tổng
- Priority: P1 · Tech: DT · Coverage: Calculation
- Ref: UC-04
- Data: 2 hiện vật; tổng UI mẫu 6.000.000
- Steps:
  1. Thêm hiện vật thứ 2
  2. Điền đủ
  3. Xem tổng giá trị ước tính
- Expected: Tổng = tổng các dòng; tạo phiếu được

#### TN_CTV_13 — Thiếu họ tên (không ẩn danh) — lỗi
- Priority: P0 · Tech: EP · Coverage: Negative
- Ref: UC-04
- Data: Cá nhân; tên trống; tiền mặt 100000
- Steps:
  1. Để trống họ tên
  2. Tạo phiếu
- Expected: Không tạo; báo bắt buộc họ tên

#### TN_CTV_14 — Thiếu số tiền mặt/CK — lỗi
- Priority: P0 · Tech: EP · Coverage: Negative
- Ref: UC-04
- Data: Có tên; để trống số tiền
- Steps:
  1. Chọn mặt hoặc CK
  2. Không nhập tiền
  3. Tạo
- Expected: Không tạo; báo lỗi số tiền


#### UC-04 Tiếp nhận CTV › [ST] Voice tự điền

#### TN_CTV_15 — Nói câu mẫu — tự điền N thông tin
- Priority: P0 · Tech: ST · Coverage: Happy path
- Ref: UC-04
- Data: Mic OK; câu mẫu prototype về Nguyễn Văn An / 500k / CK / tu bổ
- Steps:
  1. Bấm Nói để tự điền
  2. Nói câu mẫu
  3. Kiểm tra field
- Expected: Banner «Đã tự điền N thông tin»; field khớp nội dung nói (cho phép sửa tay)

#### TN_CTV_16 — Nói lại — ghi đè field
- Priority: P1 · Tech: ST · Coverage: State transition
- Ref: UC-04
- Data: Đã tự điền lần 1; nói nội dung khác
- Steps:
  1. Bấm Nói lại
  2. Nói nội dung mới
- Expected: Field cập nhật theo lần nói mới

#### TN_CTV_17 — Lỗi mic/STT — vẫn nhập tay được
- Priority: P1 · Tech: EG · Coverage: Error handling
- Ref: UC-04
- Data: Chặn mic hoặc giả lập lỗi
- Steps:
  1. Thử voice khi không có mic
  2. Nhập tay form
- Expected: Có báo lỗi rõ; form thủ công vẫn tạo phiếu được


#### UC-04 Tiếp nhận CTV › [CL] Control form

#### TN_CTV_18 — Preset tiền 100k…2tr trên form CTV
- Priority: P1 · Tech: CL · Coverage: Input validation
- Ref: UC-04
- Data: Các preset prototype
- Steps:
  1. Click lần lượt preset
- Expected: Ô số tiền nhận đúng giá trị

#### TN_CTV_19 — Tiền trả lại = khách đưa − số tiền
- Priority: P0 · Tech: CL · Coverage: Calculation
- Ref: UC-04
- Data: Số tiền 200000; khách đưa 500000
- Steps:
  1. Nhập hai giá trị
  2. Đọc Tiền trả lại
- Expected: Hiển thị 300.000 VND

#### TN_CTV_20 — Hủy — không tạo phiếu
- Priority: P1 · Tech: EP · Coverage: Negative
- Ref: UC-04
- Data: Form đã nhập dở
- Steps:
  1. Bấm Hủy
- Expected: Không phát sinh phiếu mới; thoát/reset theo UI

#### TN_CTV_21 — Xem trước phiếu
- Priority: P2 · Tech: EP · Coverage: UI display
- Ref: UC-04
- Data: Form hợp lệ
- Steps:
  1. Bấm Xem trước
- Expected: Hiện preview đúng dữ liệu đã nhập


#### UC-04 Tiếp nhận CTV › [EG] Double-submit

#### TN_CTV_22 — Double-submit Tạo phiếu — một mã
- Priority: P1 · Tech: EG · Coverage: Concurrency
- Ref: UC-04
- Data: Form hợp lệ tiền mặt
- Steps:
  1. Double-click nhanh Tạo phiếu
- Expected: Chỉ một mã phiếu được tạo


#### UC-04 Tiếp nhận CTV › [ST] Sau tạo

#### TN_CTV_23 — Tiền mặt/Hiện vật — màn thành công + In/Xem/Mới
- Priority: P0 · Tech: ST · Coverage: Happy path
- Ref: UC-04
- Data: Sau tạo tiền mặt; [In: Q-P10/D-09]
- Steps:
  1. Hoàn tất tạo tiền mặt
  2. Thử Xem phiếu / In / Tạo mới
- Expected: Màn thành công hiện mã phiếu; Xem/Mới chạy; In: OK hoặc BLOCKED thiếu phôi

#### TN_CTV_24 — CK — chờ thanh toán + QR khách
- Priority: P0 · Tech: ST · Coverage: State transition
- Ref: UC-04
- Data: Phiếu CK 500000
- Steps:
  1. Tạo CK
  2. Quan sát CTV chờ + màn khách
- Expected: CTV: đang chờ; khách: QR + số tiền; countdown hiện (ngưỡng Q-P09)

#### TN_CTV_25 — Xác nhận đã nhận tiền thủ công
- Priority: P0 · Tech: ST · Coverage: Happy path
- Ref: UC-04
- Data: Đang chờ CK
- Steps:
  1. Bấm Xác nhận đã nhận tiền
- Expected: Chuyển thành công trên CTV + khách

#### TN_CTV_26 — Hủy phiếu khi đang chờ CK
- Priority: P0 · Tech: ST · Coverage: Negative
- Ref: UC-04
- Data: Tạo mới QA-AUTOTEST; phiếu CK đang chờ; màn khách đang hiện QR
- Steps:
  1. Trên CTV màn chờ: bấm Hủy phiếu
  2. Xác nhận nếu có dialog
  3. Quan sát CTV + màn khách
- Expected: Phiếu bị hủy/không còn chờ thanh toán; màn khách về chờ (không còn QR cũ); không ghi nhận công đức thành công

#### TN_CTV_27 — Tạo lại mã QR khi đang chờ CK
- Priority: P0 · Tech: ST · Coverage: State transition
- Ref: UC-04
- Data: Tạo mới QA-AUTOTEST; phiếu CK đang chờ; ghi nhận mã/QR cũ (ảnh hoặc nội dung CK)
- Steps:
  1. Trên CTV màn chờ: bấm Tạo lại mã QR
  2. So QR/nội dung/countdown mới với bản cũ
  3. Quan sát màn khách
- Expected: Sinh mã QR mới (khác bản cũ hoặc refresh countdown); màn khách cập nhật QR mới; phiếu vẫn ở trạng thái chờ; thanh toán theo QR mới vẫn khớp được


### Sheet `Man-hinh-khach` (6 TC)


#### UC-05 Màn khách › [ST] Chờ → QR → Thành công

#### KH_01 — Chờ khi chưa có phiếu CK
- Priority: P0 · Tech: ST · Coverage: UI display
- Ref: UC-05
- Data: CTV chưa tạo CK
- Steps:
  1. Quan sát màn khách
- Expected: Màn chờ: mời phát tâm; «Đang chờ phiếu công đức»

#### KH_02 — Có phiếu CK — QR + countdown
- Priority: P0 · Tech: ST · Coverage: State transition
- Ref: UC-05
- Data: CTV vừa tạo CK
- Steps:
  1. Xem màn khách
- Expected: Hiện PHIẾU + mã; QR; số tiền; countdown hiệu lực

#### KH_03 — Sau thanh toán — CÔNG ĐỨC THÀNH CÔNG
- Priority: P0 · Tech: ST · Coverage: Happy path
- Ref: UC-05
- Data: Thanh toán qua mock auto-pay hoặc xác nhận tay
- Steps:
  1. Hoàn tất tiền
  2. Xem màn khách
- Expected: Màn thành công: cảm ơn, số phiếu, số tiền, thông tin người

#### KH_04 — Auto về chờ sau 15 giây
- Priority: P1 · Tech: ST · Coverage: State transition
- Ref: UC-05
- Data: Đang màn thành công
- Steps:
  1. Đợi countdown 15s
- Expected: Tự về trang chờ


#### UC-05 Màn khách › [EP] Nội dung QR

#### KH_05 — Nội dung CK có mã phiếu + tên
- Priority: P0 · Tech: EP · Coverage: Output conformance
- Ref: UC-05
- Data: Phiếu CK có tên
- Steps:
  1. Đọc nội dung chuyển khoản trên màn
- Expected: Có mã phiếu/dạng CD… và tên người (trừ ẩn danh)

#### KH_06 — Cảnh báo không sửa số tiền
- Priority: P1 · Tech: EP · Coverage: UI display
- Ref: UC-05
- Data: Màn QR
- Steps:
  1. Đọc hướng dẫn
- Expected: Có nhắc số tiền/nội dung đã điền sẵn — không chỉnh sửa


### Sheet `Mock-VTB` (10 TC)


#### UC-06 Mock VietinBank › [EP] Login / Client

#### MK_01 — Login vtb_sim_admin thành công
- Priority: P0 · Tech: EP · Coverage: Happy path
- Ref: UC-06
- Data: alias vtb_sim_admin
- Steps:
  1. Mở mock
  2. Đăng nhập đúng
- Expected: Vào Home mock

#### MK_02 — Sai mật khẩu — không vào
- Priority: P1 · Tech: EP · Coverage: Negative
- Ref: UC-06
- Data: Password sai
- Steps:
  1. Login sai
- Expected: Không vào được; có báo lỗi

#### MK_03 — Chọn đúng client môi trường UAT (nếu đa client)
- Priority: P0 · Tech: EP · Coverage: Configuration
- Ref: UC-06
- Data: Sandbox đa client
- Steps:
  1. Chọn client tương ứng UAT/tenant
  2. Thao tác Pay/Balance
- Expected: Giao dịch gắn đúng client; không nhầm Công Đức QC khi đang UAT


#### UC-06 Mock VietinBank › [ST] Auto-pay / Pay / Balance

#### MK_04 — Auto-pay ~3s sau QR công đức
- Priority: P0 · Tech: ST · Coverage: Happy path
- Ref: UC-06
- Data: Auto-pay bật (D-05); vừa tạo QR
- Steps:
  1. Tạo QR trên app
  2. Chờ ≥3s + buffer
  3. Xem mock + app
- Expected: Mock gửi thanh toán; app/CTV/khách cập nhật thành công

#### MK_05 — Tắt auto-pay + Pay tay
- Priority: P1 · Tech: ST · Coverage: Alternate path
- Ref: UC-06
- Data: Tắt auto-pay trên Settings
- Steps:
  1. Tạo QR
  2. Pay thủ công trên mock
  3. Bật lại auto-pay sau case
- Expected: Chỉ thanh toán khi Pay tay; app cập nhật

#### MK_06 — Balance CK khớp hóa đơn
- Priority: P1 · Tech: ST · Coverage: Happy path
- Ref: UC-06
- Data: STK nhận đúng; số tiền đúng; [Q-CONGDUC-14]
- Steps:
  1. Gửi biến động Balance khớp
- Expected: Khớp DirectTransfer; app ghi nhận

#### MK_07 — Balance unmatched
- Priority: P1 · Tech: ST · Coverage: Negative
- Ref: UC-06
- Data: Sai STK hoặc sai nội dung
- Steps:
  1. Gửi Balance không khớp
- Expected: Vào Unmatched; không ghi nhận sai phiếu

#### MK_08 — Trả Settings mock về mặc định
- Priority: P0 · Tech: EP · Coverage: Configuration
- Ref: UC-06
- Data: Sau case đổi Settings
- Steps:
  1. Bật lại auto-pay ~3s
  2. Xóa kịch bản lỗi
- Expected: Mock về mặc định đợt test (D-05)


#### UC-06 Mock VietinBank › [EG] Lỗi

#### MK_09 — Kịch bản notify lỗi — không ghi nhận sai
- Priority: P2 · Tech: EG · Coverage: Error handling
- Ref: UC-06
- Data: Settings lỗi chữ ký/HTTP nếu còn control
- Steps:
  1. Bật kịch bản lỗi
  2. Tạo QR
  3. Quan sát app
- Expected: App không đánh dấu thành công sai; có trạng thái chờ/lỗi rõ

#### MK_10 — Settings thiếu control — Not test
- Priority: P2 · Tech: EG · Coverage: Environment
- Ref: UC-06
- Data: Build mock thiếu UI Settings
- Steps:
  1. Kiểm tra có control kịch bản không
- Expected: Nếu thiếu: Not test (không Failed) — học wave1


### Sheet `Admin-smoke` (3 TC)


#### UC-07 Admin › [EP] Smoke

#### AD_01 — Login host_admin
- Priority: P1 · Tech: EP · Coverage: Happy path
- Ref: UC-07
- Data: alias host_admin
- Steps:
  1. Mở /Admin
  2. Login
- Expected: Vào được khu admin tenant

#### AD_02 — Menu CÔNG ĐỨC mở được
- Priority: P1 · Tech: EP · Coverage: Smoke
- Ref: UC-07
- Data: Đã login
- Steps:
  1. Mở menu CÔNG ĐỨC / Merit CongDuc
- Expected: Dashboard/list mở được (smoke)

#### AD_03 — Quản trị sâu theo prototype — Not test
- Priority: P3 · Tech: EP · Coverage: Out of scope
- Ref: UC-07
- Data: Artifact Quản trị 0 artboard
- Steps:
  1. Đối chiếu prototype
- Expected: Not test chi tiết CMS Quản trị tới khi có artboard/spec


---

## prototype-20261208/tc_bo_sung_header_account_20261210.md

## Test cases bổ sung — Header Admin, Ngôn ngữ, Dark mode, Hồ sơ & Đổi mật khẩu (2026-12-10)

> Bổ sung 10 TC còn thiếu cho thanh header Quản trị (`Ngôn ngữ`, `Dark/Light mode`, `Xem trang`) và cụm menu tài khoản (`Hồ sơ`, `Đổi mật khẩu`).

---

### Sheet `Auth-Dang-nhap` (bổ sung 8 TC: `AUTH_09` → `AUTH_16`)

#### AUTH_09 — [Header Admin · Hồ sơ] Mở trang Hồ sơ cá nhân từ menu tài khoản hiển thị đúng thông tin
- Priority: P1 · Tech: EP · Coverage: Happy path
- Ref: Header Admin `#navbarDropdown` → Hồ sơ
- Data: Đã đăng nhập tài khoản `host_admin` (hoặc tài khoản test `qa_autotest_user`)
- Steps:
  1. Bấm biểu tượng tài khoản góc phải thanh header Admin → chọn **Hồ sơ** (Profile)
  2. Kiểm tra thông tin tên đăng nhập, email và vai trò hiển thị
- Expected: Trang Hồ sơ mở HTTP 200, hiển thị đúng thông tin tài khoản đang đăng nhập, không lỗi 500/JS

#### AUTH_10 — [Header Admin · Hồ sơ] Cập nhật thông tin Hồ sơ cá nhân (nếu cho phép sửa) và giữ nguyên sau F5
- Priority: P2 · Tech: EP · Coverage: Functional
- Ref: Header Admin → Hồ sơ
- Data: Tài khoản test `qa_autotest_user` (không đổi thông tin `host_admin` dùng chung)
- Steps:
  1. Đăng nhập tài khoản test → mở **Hồ sơ**
  2. Cập nhật trường thông tin cho phép sửa (hoặc kiểm tra chế độ chỉ đọc) → bấm Lưu → F5
- Expected: Lưu thành công và giữ nguyên giá trị sau F5 (nếu chỉ đọc thì các trường disable rõ ràng)

#### AUTH_11 — [Header Admin · Đổi mật khẩu] Đổi mật khẩu thành công bằng tài khoản test và đăng nhập lại bằng mật khẩu mới
- Priority: P0 · Tech: EP · Coverage: Happy path (`R-38`)
- Ref: Header Admin `#navbarDropdown` → Đổi mật khẩu
- Data: Tài khoản test `qa_autotest_user` (tuyệt đối không đổi mật khẩu `host_admin` dùng chung; xóa/đổi lại sau test)
- Steps:
  1. Đăng nhập `qa_autotest_user` → bấm menu tài khoản → chọn **Đổi mật khẩu**
  2. Nhập đúng mật khẩu hiện tại, mật khẩu mới hợp lệ và xác nhận mật khẩu mới → bấm Lưu
  3. Đăng xuất và đăng nhập lại bằng mật khẩu mới
- Expected: Đổi mật khẩu thành công, đăng nhập được bằng mật khẩu mới; mật khẩu cũ không còn dùng được

#### AUTH_12 — [Header Admin · Đổi mật khẩu] Nhập sai mật khẩu hiện tại → chặn đổi và báo lỗi tiếng Việt
- Priority: P0 · Tech: EP · Coverage: Negative
- Ref: Header Admin → Đổi mật khẩu · Checklist Mục 21
- Data: Mật khẩu hiện tại sai + mật khẩu mới hợp lệ
- Steps:
  1. Mở **Đổi mật khẩu**, nhập sai mật khẩu hiện tại → nhập mật khẩu mới & xác nhận → bấm Lưu
- Expected: Chặn đổi mật khẩu, hiển thị thông báo lỗi tiếng Việt rõ ràng

#### AUTH_13 — [Header Admin · Đổi mật khẩu] Mật khẩu mới và Xác nhận mật khẩu không khớp → báo lỗi
- Priority: P1 · Tech: EP · Coverage: Validation
- Ref: Header Admin → Đổi mật khẩu · Checklist Mục 2.9
- Data: Mật khẩu mới `QaTest@1234`, Xác nhận `QaTest@5678`
- Steps:
  1. Nhập mật khẩu mới khác với ô xác nhận mật khẩu → bấm Lưu
- Expected: Chặn gửi và báo lỗi tiếng Việt «Mật khẩu xác nhận không khớp»

#### AUTH_14 — [Header Admin · Đổi mật khẩu] Mật khẩu mới không đạt chính sách độ mạnh / bỏ trống → báo lỗi rõ ràng
- Priority: P1 · Tech: BVA · Coverage: Validation / Security
- Ref: Header Admin → Đổi mật khẩu · Checklist Mục 2.9
- Data: Rỗng, `123`, `aaaaaa`
- Steps:
  1. Thử bỏ trống hoặc nhập mật khẩu mới quá ngắn / thiếu độ phức tạp → bấm Lưu
- Expected: Chặn lưu và hiển thị rõ yêu cầu chính sách mật khẩu bằng tiếng Việt

#### AUTH_15 — [Header Admin · Ngôn ngữ] Chuyển đổi ngôn ngữ giao diện trên thanh header Admin
- Priority: P1 · Tech: ST · Coverage: I18N
- Ref: Header Admin → dropdown Ngôn ngữ (`Tiếng Việt` / ngôn ngữ khác)
- Data: Dropdown chọn ngôn ngữ trên thanh header Admin
- Steps:
  1. Bấm dropdown chọn ngôn ngữ trên thanh header Admin
  2. Chuyển sang ngôn ngữ khác (nếu hệ thống bật nhiều ngôn ngữ), kiểm tra giao diện cập nhật rồi chuyển lại `Tiếng Việt`
- Expected: Giao diện chuyển đổi ngôn ngữ không lỗi 500/JS và giữ nguyên lựa chọn sau khi chuyển trang

#### AUTH_16 — [Header Admin · Xem trang] Bấm nút «Xem trang» điều hướng đúng về trang chủ Public `denkycung`
- Priority: P2 · Tech: EP · Coverage: Navigation
- Ref: Header Admin → nút `Xem trang`
- Data: Đang ở bất kỳ màn hình Admin nào của `denkycung`
- Steps:
  1. Bấm nút **Xem trang** trên thanh header Admin
- Expected: Mở đúng trang chủ công khai `https://congduclangson.ddns.net/denkycung/` (HTTP 200)

---

### Sheet `Cong-khai-va-UI` (bổ sung 2 TC: `UI_15` → `UI_16`)

#### UI_15 — [Dark mode / Light mode] Chuyển đổi giao diện Sáng / Tối / Tự động trên Admin giữ trạng thái sau F5 và đảm bảo tương phản
- Priority: P1 · Tech: ST / CL · Coverage: Theme / Visual (`L-16`, Checklist Mục 22)
- Ref: Header Admin → nút chuyển Theme (Light / Dark / Auto)
- Data: Các màn Dashboard, Quản lý công đức, Lập phiếu thu/chi, Tin tức
- Steps:
  1. Bấm nút chuyển chế độ Sáng / Tối (Dark mode) trên thanh header Admin
  2. Nhấn F5 kiểm tra trạng thái Dark mode được giữ nguyên
  3. Mở lần lượt Dashboard, Quản lý công đức, Lập phiếu chi (kiểm tra ô nhập chữ, bảng, modal, nút) rồi chuyển lại Light mode
- Expected: Chuyển đổi mượt không lỗi JS, giữ trạng thái sau F5; toàn bộ chữ, ô nhập liệu và bảng đọc rõ tương phản trên nền tối

#### UI_16 — [Ngôn ngữ Public] Kiểm tra hiển thị nhất quán Tiếng Việt trên toàn bộ trang Công khai (không lẫn tiếng Anh / key chưa dịch)
- Priority: P1 · Tech: CL · Coverage: I18N (`L-02`, `L-63`, Checklist Mục 23)
- Ref: `/`, `/cong-duc`, `/bang-vang`, `/cong-khai-thu-chi`, `/tin-tuc`, `/di-tich`, `/ban-do`, `/lien-he`, `/Login`
- Data: Các trang Public trên `denkycung`
- Steps:
  1. Mở lần lượt các trang công khai và màn `/Login`
  2. Rà soát tiêu đề, nút bấm, nhãn bộ lọc, thông báo validation và phân trang
- Expected: 100% hiển thị Tiếng Việt có dấu nhất quán (không hiện «Log in», «A value is required…», hoặc key chưa dịch)


---

## prototype-20261208/tc_bo_sung_public_20261210.md

## Test cases bổ sung — Toàn bộ trang Công khai, Điều hướng & Luồng Bình luận (2026-12-10)

> Bổ sung **16 TC chi tiết (`UI_17` → `UI_32`)** sau khi quét trực tiếp 11 trang Công khai trên `https://congduclangson.ddns.net/denkycung/` (`Docs/scan-public-deep-20261210.json`).

---

### Sheet `Cong-khai-va-UI` (bổ sung 16 TC: `UI_17` → `UI_32`)

#### UI_17 — [Điều hướng Header & Footer] Toàn bộ link menu trên header và footer điều hướng đúng trang đích (HTTP 200)
- Priority: P0 · Tech: EP · Coverage: Navigation
- Ref: Header & Footer Public `/denkycung/`
- Data: Các mục: `Trang chủ`, `Giới thiệu` (`#dt-mo-ta`), `Tin tức`, `Lễ hội` (`/tin-tuc/le-hoi`), `Thư viện` (`#dt-thu-vien`), `Bản đồ di tích`, `Bảng vàng công đức`, `Công khai thu chi`, `Liên hệ`, `Công đức ngay`, `Đăng nhập quản trị`
- Steps:
  1. Mở `https://congduclangson.ddns.net/denkycung/`
  2. Lần lượt bấm từng link trên thanh Header và Footer
- Expected: Mọi link đều mở đúng trang đích (HTTP 200) hoặc cuộn mượt đúng anchor `#dt-mo-ta` / `#dt-thu-vien`, không link hỏng 404

#### UI_18 — [Trang chủ · Giới thiệu & Thư viện] Bấm «Giới thiệu» và «Thư viện» cuộn đúng khối và bấm slider `‹` / `›` hoạt động mượt
- Priority: P1 · Tech: EP · Coverage: Functional / UI
- Ref: `/denkycung/#dt-mo-ta`, `/denkycung/#dt-thu-vien`
- Data: Nút chuyển slide `‹`, `›` và 4 mục Khám phá di tích trên Trang chủ
- Steps:
  1. Bấm menu `Giới thiệu` → xác nhận cuộn tới khối Giới thiệu di tích
  2. Bấm menu `Thư viện` → xác nhận cuộn tới khối Thư viện ảnh
  3. Bấm nút `‹` và `›` chuyển slide ảnh và bấm chuyển đổi 4 mục Khám phá di tích
- Expected: Cuộn đúng vị trí, slider và tab khám phá chuyển đổi mượt, ảnh hiển thị đầy đủ không vỡ

#### UI_19 — [Trang Lễ hội] Mở `/tin-tuc/le-hoi`, kiểm tra danh sách bài lễ hội, khối «Đọc nhiều» và «Tin lễ hội»
- Priority: P1 · Tech: EP · Coverage: Happy path
- Ref: `/denkycung/tin-tuc/le-hoi`
- Data: Trang `/tin-tuc/le-hoi`
- Steps:
  1. Bấm menu `Lễ hội` trên header để mở `/tin-tuc/le-hoi`
  2. Kiểm tra danh sách bài viết lễ hội, ô lọc/sắp xếp, khối `Đọc nhiều` và `Tin lễ hội` ở cột phải
  3. Bấm mở chi tiết 1 bài viết từ danh sách
- Expected: Trang mở HTTP 200, hiển thị đúng bài thuộc chuyên mục Lễ hội, mở chi tiết bài viết thành công

#### UI_20 — [Chi tiết bài viết · Nút thao tác] Bấm «In bài» và «Sao chép liên kết» hoạt động đúng
- Priority: P1 · Tech: EP · Coverage: Functional / Print
- Ref: `/denkycung/tin-tuc/chi-tiet/...`
- Data: Một bài viết bất kỳ trên `/tin-tuc`
- Steps:
  1. Mở chi tiết 1 bài viết
  2. Bấm nút `Sao chép liên kết` → dán ra thanh địa chỉ kiểm tra mở đúng bài viết
  3. Bấm nút `In bài` → kiểm tra hộp thoại in / bản xem trước in
- Expected: Sao chép đúng URL bài viết; nút `In bài` mở chế độ in gọn gàng, tiếng Việt không lỗi font

#### UI_21 — [Chi tiết bài viết · Cột phải] Bấm bài trong «Tin mới nhất» và CTA «Công đức ngay» điều hướng đúng
- Priority: P2 · Tech: EP · Coverage: Navigation
- Ref: `/denkycung/tin-tuc/chi-tiet/...`
- Data: Cột phải chi tiết bài viết
- Steps:
  1. Bấm vào 1 bài viết trong khối `Tin mới nhất`
  2. Bấm nút `Công đức ngay` trong khối `Chung tay gìn giữ di tích`
- Expected: Mở đúng bài viết mới nhất và điều hướng đúng sang `/cong-duc`

#### UI_22 — [Bình luận · CAPTCHA] Bấm nút làm mới mã CAPTCHA (`↻`) đổi sang mã hình ảnh mới
- Priority: P1 · Tech: ST · Coverage: Functional
- Ref: `/denkycung/tin-tuc/chi-tiet/...`
- Data: Nút `↻` cạnh ô `Nhập mã` trong khung Bình luận
- Steps:
  1. Mở chi tiết bài viết → kéo xuống khu vực Bình luận
  2. Ghi nhận ảnh CAPTCHA hiện tại → bấm nút `↻`
- Expected: Ảnh CAPTCHA đổi sang mã mới ngay lập tức, không reload toàn trang

#### UI_23 — [Bình luận · E2E Chờ duyệt] Gửi bình luận hợp lệ → báo đã gửi chờ duyệt và CHƯA hiển thị công khai trước khi duyệt
- Priority: P0 · Tech: ST · Coverage: Workflow (`R-38`)
- Ref: `/denkycung/tin-tuc/chi-tiet/...`
- Data: Nội dung `QA-AUTOTEST Binh luan cho duyet`, email `qa-autotest@example.invalid`, mã CAPTCHA đúng (xóa sau test)
- Steps:
  1. Nhập nội dung bình luận, email hợp lệ và đúng mã CAPTCHA → bấm `Gửi bình luận`
  2. F5 tải lại trang chi tiết bài viết (khi chưa duyệt trong Admin)
- Expected: Hiển thị thông báo gửi bình luận thành công (chờ duyệt); khi F5 trước khi duyệt thì bình luận chưa hiển thị công khai và bộ đếm `Bình luận (N)` chưa tăng

#### UI_24 — [Bình luận · E2E Duyệt & Xem lại] Admin duyệt bình luận → mở lại bài viết hiển thị đúng bình luận và tăng bộ đếm `Bình luận (N)`
- Priority: P0 · Tech: ST · Coverage: Cross-module (`L-57`, ADO #9145)
- Ref: `/Admin/.../CommentAdmin/Index` → `/tin-tuc/chi-tiet/...`
- Data: Bình luận `QA-AUTOTEST Binh luan cho duyet` vừa gửi ở `UI_23` (xóa sau test)
- Steps:
  1. Đăng nhập Admin → mở Bình luận → tìm và bấm **Duyệt** bình luận `QA-AUTOTEST`
  2. Quay lại trang chi tiết bài viết công khai (F5)
  3. Kiểm tra trang mở bình thường (không 500), nội dung bình luận hiển thị đầy đủ và số lượng `Bình luận (N)` tăng thêm 1
- Expected: Bài viết mở HTTP 200, hiển thị đúng nội dung bình luận đã duyệt và tăng bộ đếm chính xác

#### UI_25 — [Bình luận · Từ chối / Xóa] Admin từ chối hoặc xóa bình luận → biến mất khỏi bài viết công khai
- Priority: P1 · Tech: ST · Coverage: Cross-module
- Ref: `/Admin/.../CommentAdmin/Index` → `/tin-tuc/chi-tiet/...`
- Data: Bình luận `QA-AUTOTEST` đã duyệt ở `UI_24`
- Steps:
  1. Trong Admin → Bình luận, thực hiện Từ chối hoặc Xóa bình luận `QA-AUTOTEST`
  2. F5 lại trang chi tiết bài viết công khai
- Expected: Bình luận không còn hiển thị trên bài viết và bộ đếm `Bình luận (N)` giảm tương ứng

#### UI_26 — [Bình luận · Email bị chặn] Gửi bình luận bằng email đang nằm trong danh sách «Email bị chặn» bị từ chối
- Priority: P1 · Tech: DT · Coverage: Security / Cross-module
- Ref: `/Admin/.../BlockedEmailAdmin/Index` → `/tin-tuc/chi-tiet/...`
- Data: Email `qa-autotest-block@example.invalid` đã thêm vào Email bị chặn (gỡ sau test)
- Steps:
  1. Thêm `qa-autotest-block@example.invalid` vào Email bị chặn trong Admin
  2. Mở bài viết công khai, nhập bình luận bằng email đó + CAPTCHA đúng → bấm `Gửi bình luận`
  3. Gỡ email khỏi danh sách chặn sau khi test
- Expected: Hệ thống từ chối gửi bình luận và báo thông báo phù hợp bằng tiếng Việt

#### UI_27 — [Công khai thu – chi] Đổi bộ lọc kỳ / thời gian và đối chiếu số liệu tổng thu, tổng chi, số dư
- Priority: P0 · Tech: EP · Coverage: Filter / Calculation
- Ref: `/denkycung/cong-khai-thu-chi`
- Data: Dropdown bộ lọc trên `/cong-khai-thu-chi`
- Steps:
  1. Mở `/cong-khai-thu-chi`
  2. Đổi lựa chọn trong bộ lọc kỳ/thời gian
  3. Đối chiếu Tổng thu, Tổng chi, Số dư và bảng chi tiết hiển thị
- Expected: Số liệu cập nhật theo kỳ được chọn; Số dư = Tồn đầu kỳ + Tổng thu − Tổng chi (hoặc hiển thị thông báo rõ nếu kỳ chưa chốt)

#### UI_28 — [Bia lưu danh · Tra cứu] Nhập từ khóa bấm «Tra cứu» và kiểm tra kết quả / phân trang
- Priority: P0 · Tech: EP · Coverage: Search / Pagination
- Ref: `/denkycung/bang-vang`
- Data: Tên/mã có thật trên Bảng vàng và chuỗi không tồn tại `QA-KHONG-CO-999`
- Steps:
  1. Mở `/bang-vang`, nhập tên có thật → bấm `Tra cứu`
  2. Kiểm tra danh sách kết quả và chuyển trang (nếu có nhiều trang)
  3. Nhập `QA-KHONG-CO-999` → bấm `Tra cứu`
- Expected: Tìm đúng bản ghi công đức; chuyển trang mượt; không có kết quả hiển thị empty state tiếng Việt rõ ràng

#### UI_29 — [Danh bạ di tích] Tìm kiếm trên `/di-tich` bằng từ khóa hợp lệ và không có kết quả
- Priority: P1 · Tech: EP · Coverage: Search
- Ref: `/denkycung/di-tich`
- Data: Từ khóa `"Kỳ Cùng"` và `"QA-KHONG-CO-999"`
- Steps:
  1. Mở `/di-tich`, nhập `"Kỳ Cùng"` → bấm `Tìm kiếm`
  2. Nhập `"QA-KHONG-CO-999"` → bấm `Tìm kiếm`
- Expected: Trả đúng kết quả khớp (hoặc empty state rõ ràng), không lỗi JS/500

#### UI_30 — [Bản đồ di tích] Mở `/ban-do`, kiểm tra hiển thị bản đồ và nút điều hướng không lỗi JS
- Priority: P1 · Tech: EP · Coverage: Functional / UI
- Ref: `/denkycung/ban-do`
- Data: Trang `/ban-do`
- Steps:
  1. Mở `/ban-do`
  2. Quan sát khung bản đồ, thao tác phóng to/thu nhỏ hoặc bấm điểm di tích (nếu có) và kiểm tra Console trình duyệt
- Expected: Trang mở HTTP 200, bản đồ tải ổn định, không lỗi JS/console nghiêm trọng

#### UI_31 — [Tìm kiếm chung] Tìm kiếm từ khóa trên `/tim-kiem` và bấm mở trực tiếp bài viết từ kết quả
- Priority: P0 · Tech: EP · Coverage: Search / Navigation
- Ref: `/denkycung/tim-kiem`
- Data: Từ khóa `"Đền Kỳ Cùng"` hoặc `"lễ hội"`
- Steps:
  1. Mở `/tim-kiem`, nhập từ khóa → bấm `Tìm kiếm`
  2. Bấm vào 1 bài viết trong danh sách kết quả trả về
- Expected: Hiển thị danh sách kết quả liên quan; bấm vào mở đúng trang chi tiết bài viết (HTTP 200)

#### UI_32 — [Trang Liên hệ] Kiểm tra hiển thị đầy đủ thông tin liên hệ và khối «Kênh kết nối»
- Priority: P2 · Tech: EP · Coverage: Display / UI
- Ref: `/denkycung/lien-he`
- Data: Trang `/lien-he`
- Steps:
  1. Mở `/lien-he`
  2. Kiểm tra địa chỉ, giờ mở cửa, SĐT, email, bản đồ và các link mạng xã hội trong khối «Kênh kết nối»
- Expected: Thông tin hiển thị đầy đủ, rõ ràng, khớp cấu hình từ `/Admin/ThongTinCong`, các link ngoài mở hợp lệ


---

## prototype-20261208/tc_cap_nhat_20261210.md

## Test cases cập nhật toàn bộ dự án — CongDuc (`denkycung`, 2026-12-10)

> Cập nhật gia tăng (`K-06`) dựa trên kết quả quét trực tiếp toàn bộ hệ thống `https://congduclangson.ddns.net/denkycung` (Public + CTV + 71 menu Admin, 31 màn hình nghiệp vụ chính) và đối chiếu `defects/BUG-LIST.md` (`L-26`→`L-64`), `legal_refs/TT-04-2023-TT-BTC.md`, và lớp bù phủ `AUDIT-BU-PHU`.
> **Giữ nguyên 110 TC hiện có** trong `testcase_CongDuc.xlsx` cùng lịch sử `Report`. **Bổ sung mới: 123 TC** → tổng **233 TC** hoạt động.

---

### Sheet `Quan-tri-CongDuc` (bổ sung 18 TC: `QT_11` → `QT_28`)

#### QT_11 — [Tổng quan công đức] Hiển thị đầy đủ 4 biểu đồ và số liệu tổng hợp
- Priority: P0 · Tech: EP · Coverage: Happy path
- Ref: `/Admin/Merit/CongDuc/Dashboard`
- Data: Tài khoản `host_admin` trên `denkycung`
- Steps:
  1. Mở `/Admin/Merit/CongDuc/Dashboard`
  2. Quan sát các khối thống kê và 4 biểu đồ (Công đức 6 tháng gần nhất, Tỷ trọng theo hình thức, Phân bổ theo mục đích công đức, Kênh tiếp nhận công đức)
- Expected: Trang mở HTTP 200, hiển thị đủ 4 biểu đồ và số liệu, không lỗi console/JS

#### QT_12 — [Tổng quan công đức] Chuyển đổi bộ lọc hình thức và tiêu chí hiển thị biểu đồ
- Priority: P1 · Tech: ST · Coverage: Filter / Chart
- Ref: `/Admin/Merit/CongDuc/Dashboard`
- Data: Nút chuyển `Tiền mặt` / `Chuyển khoản` / `Hiện vật` và `Theo giá trị` / `Theo lượt`
- Steps:
  1. Trên Dashboard, lần lượt bấm chuyển đổi `Tiền mặt`, `Chuyển khoản`, `Hiện vật`
  2. Chuyển đổi giữa `Theo giá trị` và `Theo lượt`
- Expected: Biểu đồ và số liệu cập nhật tương ứng theo lựa chọn, không trắng biểu đồ hay lỗi JS

#### QT_13 — [Tổng quan công đức] Các nút điều hướng nhanh mở đúng màn hình đích
- Priority: P1 · Tech: EP · Coverage: Navigation
- Ref: `/Admin/Merit/CongDuc/Dashboard`
- Data: Các nút `Quản lý công đức`, `Mở wizard tiếp nhận`, `+ Ghi nhận công đức`, `Xem hòm công đức`
- Steps:
  1. Lần lượt bấm từng nút điều hướng nhanh trên Dashboard
- Expected: Điều hướng đúng tới `/Admin/Merit/CongDuc/CongDuc`, `/tiep-nhan-cong-duc`, `/Admin/Merit/CongDuc/CongDuc/Edit`, `/Admin/Merit/CongDuc/HomCongDuc` (đều HTTP 200)

#### QT_14 — [Quản lý công đức] Ghi nhận công đức mới (tiền mặt / chuyển khoản / hiện vật)
- Priority: P0 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Merit/CongDuc/CongDuc/Edit`
- Data: Người công đức `QA-AUTOTEST Nguyen Van A`, số tiền `100000`, hình thức Tiền mặt (cleanup sau test)
- Steps:
  1. Mở `/Admin/Merit/CongDuc/CongDuc` → bấm `Ghi nhận công đức`
  2. Nhập đầy đủ thông tin hợp lệ với tiền tố `QA-AUTOTEST` → bấm Lưu
  3. Quay lại danh sách tìm `QA-AUTOTEST Nguyen Van A`
- Expected: Lưu thành công, bản ghi mới xuất hiện trên danh sách với đúng thông tin và số tiền; tổng công đức được cập nhật

#### QT_15 — [Quản lý công đức] Xem chi tiết và Sửa bản ghi công đức vừa tạo
- Priority: P0 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Merit/CongDuc/CongDuc/View`, `/Edit`
- Data: Bản ghi `QA-AUTOTEST` mới tạo ở `QT_14`; sửa ghi chú thành `QA-AUTOTEST da sua`
- Steps:
  1. Bấm `Xem` trên bản ghi `QA-AUTOTEST` → kiểm tra toàn bộ trường hiển thị
  2. Bấm `Sửa`, cập nhật ghi chú → Lưu → F5 tải lại trang
- Expected: Màn Xem hiển thị đúng dữ liệu; sau khi Sửa & F5, thông tin mới được lưu bền vững

#### QT_16 — [Quản lý công đức] Tìm kiếm theo tên, mã phiếu, mã giao dịch và lọc khoảng ngày hợp lệ
- Priority: P0 · Tech: EP · Coverage: Search / Filter
- Ref: `/Admin/Merit/CongDuc/CongDuc`
- Data: Từ khóa `QA-AUTOTEST`; khoảng ngày hợp lệ `fromDate <= toDate`
- Steps:
  1. Nhập từ khóa vào ô tìm kiếm (`Tên, mã phiếu, mã giao dịch…`) → bấm `Lọc`
  2. Chọn khoảng `fromDate` – `toDate` hợp lệ → bấm `Lọc`
- Expected: Danh sách trả đúng các bản ghi khớp từ khóa và nằm trong khoảng ngày đã chọn

#### QT_17 — [Quản lý công đức] Bộ lọc ngày chặn chọn `fromDate > toDate`
- Priority: P1 · Tech: BVA / CL · Coverage: Validation (`L-52`, ADO #9139)
- Ref: Checklist Mục 4 (Date picker)
- Data: `fromDate = 2026-12-31`, `toDate = 2026-11-29`
- Steps:
  1. Mở `/Admin/Merit/CongDuc/CongDuc`
  2. Chọn Từ ngày `31/12/2026`, Đến ngày `29/11/2026` → bấm `Lọc`
- Expected: Không cho phép chọn `fromDate > toDate` (ràng buộc min/max) hoặc báo lỗi validate tiếng Việt rõ ràng và chặn gửi lọc

#### QT_18 — [Quản lý công đức] Lọc ngày biên `toDate=9999-12-31` không gây lỗi HTTP 500
- Priority: P0 · Tech: BVA / EG · Coverage: Edge case (`L-60`)
- Ref: Checklist Mục 4
- Data: URL `/Admin/Merit/CongDuc/CongDuc?toDate=9999-12-31` và `?fromDate=0001-01-01&toDate=9999-12-31`
- Steps:
  1. Truy cập `/Admin/Merit/CongDuc/CongDuc?toDate=9999-12-31`
  2. Truy cập `/Admin/Merit/CongDuc/CongDuc?fromDate=0001-01-01&toDate=9999-12-31`
- Expected: Hệ thống xử lý an toàn (lọc hợp lệ hoặc báo lỗi validate), tuyệt đối không trả HTTP 500

#### QT_19 — [Quản lý công đức] Trường «Ngày nhận» hiển thị đúng múi giờ Việt Nam (UTC+7), không hiển thị giây/mili giây
- Priority: P1 · Tech: CL · Coverage: Format / Timezone (`L-53`, ADO #9140)
- Ref: `/Admin/Merit/CongDuc/CongDuc/Edit`
- Data: Mở form `+ Ghi nhận công đức`, kiểm tra giá trị mặc định `#ReceivedAt`
- Steps:
  1. Mở form `+ Ghi nhận công đức`
  2. Đối chiếu giá trị trường «Ngày nhận» với đồng hồ giờ Việt Nam (UTC+7) hiện tại
- Expected: Hiển thị đúng giờ Việt Nam UTC+7, định dạng tới giờ:phút, không chênh 7 tiếng và không lộ giây/mili giây

#### QT_20 — [Quản lý công đức] Click biểu tượng sao (★/☆) cột Bảng vàng cập nhật tại chỗ, không reload toàn trang
- Priority: P1 · Tech: ST · Coverage: UX / AJAX (`L-58`, ADO #9146)
- Ref: `/Admin/Merit/CongDuc/CongDuc`
- Data: Bản ghi `QA-AUTOTEST` trong danh sách Quản lý công đức
- Steps:
  1. Mở `/Admin/Merit/CongDuc/CongDuc`, cuộn xuống giữa trang
  2. Bấm biểu tượng `★` hoặc `☆` ở cột Bảng vàng của bản ghi `QA-AUTOTEST`
- Expected: Trạng thái sao đổi tại chỗ bằng AJAX/fetch, giữ nguyên vị trí cuộn và bộ lọc, không reload toàn trang

#### QT_21 — [Quản lý công đức & 6 màn danh sách] Cụm «Hiển thị số dòng / trang» đặt tại khu vực phân trang dưới bảng
- Priority: P2 · Tech: CL · Coverage: UI Layout (`L-54`, ADO #9141)
- Ref: Checklist Mục 15 (Lưới)
- Data: 7 màn: `CongDuc`, `BangVang`, `Thu`, `Chi`, `TaiKhoan`, `HienVat`, `DiemTiepNhan`
- Steps:
  1. Mở lần lượt 7 màn danh sách trên
  2. Quan sát vị trí dropdown chọn `pageSize` (số dòng/trang)
- Expected: Dropdown chọn số dòng/trang đặt ở khu vực phân trang phía dưới bảng, không đặt lẫn vào thanh bộ lọc phía trên

#### QT_22 — [Hòm công đức] Mở trang và hiển thị đúng danh sách / thông tin hòm công đức
- Priority: P1 · Tech: EP · Coverage: Happy path
- Ref: `/Admin/Merit/CongDuc/HomCongDuc`
- Data: Tài khoản `host_admin`
- Steps:
  1. Mở `/Admin/Merit/CongDuc/HomCongDuc`
  2. Kiểm tra danh sách hòm công đức, số liệu và nút quay lại `Tổng quan công đức`
- Expected: Trang mở HTTP 200, hiển thị đúng thông tin hòm công đức (hoặc empty state rõ ràng), nút điều hướng hoạt động bình thường

#### QT_23 — [Bảng vàng công đức] Tạo bản ghi vinh danh mới (`QA-AUTOTEST`) và tìm kiếm theo tên / địa phương
- Priority: P0 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Merit/CongDuc/BangVang/Create`
- Data: Tên `QA-AUTOTEST Gia Dinh A`, địa phương `Lạng Sơn`, số tiền `500000` (cleanup sau test)
- Steps:
  1. Mở `/Admin/Merit/CongDuc/BangVang` → bấm `Bản ghi vinh danh`
  2. Nhập đầy đủ thông tin hợp lệ → Lưu
  3. Quay lại danh sách, nhập `QA-AUTOTEST` vào ô tìm kiếm → bấm `Tìm`
- Expected: Tạo thành công, tìm kiếm trả đúng bản ghi vừa tạo; dữ liệu hiển thị đồng bộ ngoài `/bang-vang` nếu bật hiển thị

#### QT_24 — [Bảng vàng công đức] Thay đổi và bấm «Lưu thứ hạng» giữ nguyên thứ tự sau khi F5
- Priority: P1 · Tech: ST · Coverage: Functional
- Ref: `/Admin/Merit/CongDuc/BangVang`
- Data: Thứ tự xếp hạng bản ghi trên Bảng vàng
- Steps:
  1. Thay đổi thứ tự xếp hạng một bản ghi → bấm `Lưu thứ hạng`
  2. Nhấn F5 tải lại trang và kiểm tra thứ tự ngoài `/bang-vang`
- Expected: Hệ thống lưu thành công (HTTP 2xx), thứ tự mới được giữ nguyên sau F5

#### QT_25 — [Bảng vàng công đức] Tìm kiếm không có kết quả hiển thị empty state an toàn
- Priority: P2 · Tech: EP · Coverage: Negative
- Ref: `/Admin/Merit/CongDuc/BangVang`
- Data: Chuỗi `QA-KHONG-TON-TAI-999999`
- Steps:
  1. Nhập từ khóa không tồn tại vào ô tìm kiếm trên Bảng vàng → bấm `Tìm`
- Expected: Hiển thị trạng thái trống rõ ràng bằng tiếng Việt, không lỗi JS/500

#### QT_26 — [Ghi nhận công đức] Bỏ trống các trường bắt buộc → chặn lưu và báo lỗi tiếng Việt
- Priority: P0 · Tech: CL · Coverage: Validation
- Ref: `/Admin/Merit/CongDuc/CongDuc/Edit` · Checklist Mục 21 & 23
- Data: Để trống tất cả trường bắt buộc
- Steps:
  1. Mở `/Admin/Merit/CongDuc/CongDuc/Edit`
  2. Không nhập dữ liệu bắt buộc → bấm Lưu
- Expected: Chặn lưu, hiển thị thông báo lỗi tiếng Việt tại từng trường bắt buộc; các trường bắt buộc có dấu `*`

#### QT_27 — [Ghi nhận công đức] Nhập số tiền `<= 0` hoặc ký tự chữ → chặn lưu
- Priority: P0 · Tech: BVA · Coverage: Validation
- Ref: `/Admin/Merit/CongDuc/CongDuc/Edit` · Checklist Mục 2.6
- Data: Số tiền `0`, `-50000`, `abc`
- Steps:
  1. Mở form Ghi nhận công đức, chọn hình thức Tiền mặt
  2. Nhập lần lượt `0`, `-50000`, `abc` vào ô số tiền → bấm Lưu
- Expected: Không cho lưu số tiền không hợp lệ, hiển thị thông báo lỗi rõ ràng bằng tiếng Việt

#### QT_28 — [Ghi nhận công đức] Dữ liệu thăm dò XSS `<script>` trong tên/ghi chú không thực thi mã độc
- Priority: P1 · Tech: EG · Coverage: Security (`K-02`)
- Ref: Checklist Mục 19
- Data: Tên `<script>alert(1)</script> QA-AUTOTEST` (cleanup sau test)
- Steps:
  1. Nhập chuỗi chứa thẻ `<script>` vào trường tên/ghi chú trên form Ghi nhận công đức → Lưu
  2. Mở danh sách Quản lý công đức và màn Xem chi tiết
- Expected: Chuỗi được encode/lọc an toàn, tuyệt đối không bật hộp thoại alert hoặc thực thi JS

---

### Sheet `Quan-tri-Thu-Chi-Quy` (28 TC: `TCQ_01` → `TCQ_28`)

#### TCQ_01 — [Tổng quan thu chi] Hiển thị đủ biểu đồ và số liệu tổng hợp theo tháng
- Priority: P0 · Tech: EP · Coverage: Happy path
- Ref: `/Admin/Merit/CongDuc/ThuChi`
- Data: Tài khoản `host_admin`
- Steps:
  1. Mở `/Admin/Merit/CongDuc/ThuChi`
  2. Quan sát 4 khối biểu đồ (Thu–chi 6 tháng gần nhất, Thu–chi theo quỹ, Cơ cấu nguồn thu, Cơ cấu chi theo hạng mục)
- Expected: Trang mở HTTP 200, hiển thị đủ biểu đồ và số liệu nhất quán với Quản lý thu / Quản lý chi

#### TCQ_02 — [Tổng quan thu chi] Đổi bộ lọc tháng và nút điều hướng nhanh
- Priority: P1 · Tech: ST · Coverage: Filter / Navigation
- Ref: `/Admin/Merit/CongDuc/ThuChi`
- Data: Dropdown `month` (chọn tháng khác), nút `Quản lý thu`, `Quản lý chi`
- Steps:
  1. Chọn một tháng khác trong dropdown `month`
  2. Bấm nút `Quản lý thu` và `Quản lý chi`
- Expected: Số liệu cập nhật theo tháng được chọn; nút nhanh điều hướng đúng màn hình

#### TCQ_03 — [Quản lý thu] Lập phiếu thu mới (`QA-AUTOTEST`) và kiểm tra tăng số dư quỹ tương ứng
- Priority: P0 · Tech: EP · Coverage: CRUD / Cross-module (`R-38`, D-08)
- Ref: `/Admin/Merit/CongDuc/Thu/Edit` · `Docs/NOTES-GEN-RUN.md`
- Data: Nội dung `QA-AUTOTEST Phieu thu`, quỹ `Quỹ tiền mặt`, số tiền `200000` (cleanup sau test)
- Steps:
  1. Ghi nhận số dư hiện tại của `Quỹ tiền mặt` tại `/Admin/Merit/CongDuc/Quy`
  2. Mở `/Admin/Merit/CongDuc/Thu` → bấm `Lập phiếu thu` → nhập dữ liệu hợp lệ → Lưu
  3. Kiểm tra lại danh sách Quản lý thu và số dư `Quỹ tiền mặt`
- Expected: Phiếu thu tạo thành công; số dư `Quỹ tiền mặt` tăng đúng `200.000`

#### TCQ_04 — [Quản lý thu] Sửa và Xóa phiếu thu ở trạng thái chưa khóa
- Priority: P0 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Merit/CongDuc/Thu`
- Data: Phiếu thu `QA-AUTOTEST` chưa khóa
- Steps:
  1. Mở `Sửa` phiếu thu `QA-AUTOTEST`, đổi nội dung → Lưu
  2. Bấm `Xóa` phiếu thu đó và xác nhận
- Expected: Cập nhật thành công; sau khi xóa bản ghi biến mất khỏi danh sách và số dư quỹ hoàn lại đúng

#### TCQ_05 — [Quản lý thu] Khóa và Mở khóa phiếu thu hoạt động đúng vòng đời
- Priority: P0 · Tech: ST · Coverage: Workflow
- Ref: `/Admin/Merit/CongDuc/Thu`
- Data: Phiếu thu `QA-AUTOTEST` mới tạo
- Steps:
  1. Bấm `Khóa` trên phiếu thu `QA-AUTOTEST` → quan sát trạng thái và các nút hành động
  2. Bấm `Mở khóa` → quan sát lại
- Expected: Khi đã khóa, nút `Sửa`/`Xóa` bị ẩn hoặc vô hiệu hóa và chuyển thành `Xem`/`Mở khóa`; sau khi mở khóa có thể sửa/xóa lại bình thường

#### TCQ_06 — [Quản lý thu] Xem phiếu thu đã khóa — mọi trường và tùy chọn số tiền phải disable
- Priority: P0 · Tech: ST / CL · Coverage: Workflow (`L-50`, ADO #9136)
- Ref: Checklist Mục 16 & 17
- Data: Phiếu thu ở trạng thái đã khóa
- Steps:
  1. Mở `Xem` một phiếu thu đã khóa
  2. Thử click chọn/thay đổi các mức số tiền và nhập vào các ô trường
- Expected: Chế độ chỉ xem; toàn bộ trường nhập và tùy chọn chọn số tiền đều disabled/read-only, không cho click thay đổi

#### TCQ_07 — [Quản lý thu] Lọc theo quỹ, từ khóa, khoảng ngày hợp lệ và chặn `fromDate > toDate`
- Priority: P1 · Tech: EP / BVA · Coverage: Filter (`L-52`, ADO #9139)
- Ref: `/Admin/Merit/CongDuc/Thu`
- Data: `fundId`, từ khóa `QA-AUTOTEST`; bộ ngày lỗi `fromDate=2026-12-31`, `toDate=2026-11-29`
- Steps:
  1. Lọc theo từng quỹ, từ khóa và khoảng ngày hợp lệ
  2. Chọn `fromDate=31/12/2026` > `toDate=29/11/2026` → bấm `Lọc`
- Expected: Lọc hợp lệ trả đúng dữ liệu; trường hợp `fromDate > toDate` bị chặn hoặc báo lỗi validate tiếng Việt

#### TCQ_08 — [Quản lý thu] Xuất Excel danh sách phiếu thu tải file hợp lệ
- Priority: P1 · Tech: EP · Coverage: Export
- Ref: `/Admin/Merit/CongDuc/Thu/ExportExcel` · Checklist Mục 13.3
- Data: Bộ lọc hiện tại trên Quản lý thu
- Steps:
  1. Bấm nút `Xuất Excel` trên màn Quản lý thu
  2. Kiểm tra file `.xlsx` tải về
- Expected: Trả HTTP 200, tải được file `.xlsx` mở bình thường, cột và số liệu khớp với danh sách đang lọc, tiếng Việt không lỗi font

#### TCQ_09 — [Quản lý thu] Khối «Khớp giao dịch ngân hàng» hiển thị và xử lý khớp giao dịch
- Priority: P1 · Tech: EP · Coverage: Cross-module
- Ref: `/Admin/Merit/CongDuc/Thu`
- Data: Giao dịch chuyển khoản ngân hàng trên môi trường UAT
- Steps:
  1. Mở mục «Khớp giao dịch ngân hàng» trên màn Quản lý thu
  2. Quan sát danh sách giao dịch chưa khớp / đã khớp và thử thao tác khớp (nếu có giao dịch `QA-AUTOTEST`)
- Expected: Hiển thị rõ trạng thái khớp giao dịch ngân hàng, không lỗi 500/JS

#### TCQ_10 — [Quản lý chi] Lập phiếu chi mới (`QA-AUTOTEST`) và validate trường bắt buộc / số tiền
- Priority: P0 · Tech: EP / CL · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Merit/CongDuc/Chi/Edit`
- Data: Nội dung `QA-AUTOTEST Phieu chi`, số tiền `50000`, quỹ `Quỹ tiền mặt` (cleanup sau test)
- Steps:
  1. Mở `/Admin/Merit/CongDuc/Chi` → bấm `Lập phiếu chi`
  2. Thử để trống trường bắt buộc hoặc nhập số tiền `<= 0` → bấm Lưu
  3. Nhập đầy đủ thông tin hợp lệ → bấm Lưu
- Expected: Chặn lưu khi thiếu trường/số tiền sai; lưu thành công với dữ liệu hợp lệ và xuất hiện trên danh sách

#### TCQ_11 — [Quản lý chi] Nhập «Nội dung chi» và «Diễn giải chi tiết» dài vượt giới hạn — validate rõ, không lỗi 500
- Priority: P0 · Tech: BVA / CL · Coverage: Validation (`L-51`, ADO #9137)
- Ref: `/Admin/Merit/CongDuc/Chi/Edit` · Checklist Mục 22
- Data: Chuỗi 500–1000 ký tự cho Nội dung chi và Diễn giải chi tiết (`QA-AUTOTEST ...`)
- Steps:
  1. Mở form Lập phiếu chi
  2. Nhập chuỗi dài (500–1000 ký tự) vào Nội dung chi và Diễn giải chi tiết → bấm `Lưu & gửi duyệt`
- Expected: Có giới hạn ký tự và bộ đếm ký tự rõ ràng; chặn/báo lỗi validate thân thiện, tuyệt đối không trả HTTP 500

#### TCQ_12 — [Quản lý chi] Duyệt phiếu chi — trừ số dư quỹ và đồng bộ lên Công khai thu – chi
- Priority: P0 · Tech: ST / DT · Coverage: Workflow / Cross-module (`L-18`)
- Ref: `/Admin/Merit/CongDuc/Chi`
- Data: Phiếu chi `QA-AUTOTEST` ở trạng thái chờ duyệt
- Steps:
  1. Ghi nhận số dư quỹ trước khi duyệt
  2. Bấm `Duyệt` trên phiếu chi `QA-AUTOTEST`
  3. Kiểm tra lại trạng thái phiếu, số dư quỹ và số liệu trên `/cong-khai-thu-chi`
- Expected: Phiếu chuyển trạng thái Đã duyệt, số dư quỹ giảm đúng số tiền chi, không lỗi 500

#### TCQ_13 — [Quản lý chi] Mở khóa và Xóa phiếu chi chưa duyệt
- Priority: P1 · Tech: ST · Coverage: Workflow / CRUD
- Ref: `/Admin/Merit/CongDuc/Chi`
- Data: Phiếu chi `QA-AUTOTEST`
- Steps:
  1. Với phiếu chi đang khóa, thử bấm `Mở khóa`
  2. Với phiếu chi nháp/chưa duyệt `QA-AUTOTEST`, bấm `Xóa` và xác nhận
- Expected: Mở khóa chuyển trạng thái đúng quy định; Xóa xóa sạch bản ghi khỏi danh sách

#### TCQ_14 — [Quản lý chi] Lọc theo quỹ, từ khóa, ngày hợp lệ và chặn `fromDate > toDate`
- Priority: P1 · Tech: EP / BVA · Coverage: Filter (`L-52`, ADO #9139)
- Ref: `/Admin/Merit/CongDuc/Chi`
- Data: `fundId`, từ khóa `QA-AUTOTEST`; ngày lỗi `fromDate=2026-12-31`, `toDate=2026-11-29`
- Steps:
  1. Lọc theo quỹ/từ khóa/ngày hợp lệ
  2. Chọn `fromDate > toDate` → bấm `Lọc`
- Expected: Lọc hợp lệ trả đúng bản ghi; `fromDate > toDate` bị chặn hoặc báo lỗi validate tiếng Việt

#### TCQ_15 — [Quản lý chi] Xuất Excel danh sách phiếu chi tải file hợp lệ
- Priority: P1 · Tech: EP · Coverage: Export
- Ref: `/Admin/Merit/CongDuc/Chi/ExportExcel` · Checklist Mục 13.3
- Data: Danh sách Quản lý chi
- Steps:
  1. Bấm `Xuất Excel` trên màn Quản lý chi
- Expected: Tải được file `.xlsx` hợp lệ, đầy đủ cột và số liệu khớp bộ lọc, không lỗi font tiếng Việt

#### TCQ_16 — [Quỹ] Hiển thị đúng 2 quỹ (Quỹ tiền mặt & Quỹ tiền gửi) và xuất Excel danh sách quỹ
- Priority: P0 · Tech: EP · Coverage: Business rule (`D-08`)
- Ref: `/Admin/Merit/CongDuc/Quy`
- Data: Màn `/Admin/Merit/CongDuc/Quy`
- Steps:
  1. Mở `/Admin/Merit/CongDuc/Quy`
  2. Kiểm tra danh sách quỹ hiển thị và bấm `Xuất Excel`
- Expected: Chỉ hiển thị 2 quỹ `Quỹ tiền mặt` và `Quỹ tiền gửi` (khớp D-08); file Excel xuất ra hợp lệ

#### TCQ_17 — [Quỹ] Xem Sổ quỹ (Tiền mặt và Tiền gửi) hiển thị đúng lịch sử biến động số dư
- Priority: P0 · Tech: EP · Coverage: Calculation
- Ref: `/Admin/Merit/CongDuc/Quy/Detail/...`
- Data: Quỹ tiền mặt và Quỹ tiền gửi
- Steps:
  1. Bấm `Sổ quỹ` trên `Quỹ tiền mặt` và `Quỹ tiền gửi`
  2. Đối chiếu phát sinh Thu/Chi với số dư cuối kỳ
- Expected: Hiển thị đầy đủ bút toán phát sinh theo thời gian; số dư cuối = đầu kỳ + tổng thu − tổng chi

#### TCQ_18 — [Quỹ] Nộp tiền mặt vào ngân hàng (TT 04 Điều 9.2) — giảm Quỹ tiền mặt, tăng Quỹ tiền gửi
- Priority: P0 · Tech: DT · Coverage: Legal / Calculation (`TT-04-2023-TT-BTC` Điều 9.2, D-08)
- Ref: `/Admin/Merit/CongDuc/Quy/Detail/...?op=deposit` · `Docs/NOTES-GEN-RUN.md`
- Data: Số tiền nộp `50000`, ghi chú `QA-AUTOTEST Nop NH` (hoàn tác / điều chỉnh lại sau test)
- Steps:
  1. Ghi nhận số dư `Quỹ tiền mặt` (A) và `Quỹ tiền gửi` (B)
  2. Trên `Quỹ tiền mặt`, bấm `Nộp vào NH` → nhập `50000` + ghi chú → Lưu
  3. Kiểm tra lại số dư 2 quỹ và bút toán trong Sổ quỹ
- Expected: `Quỹ tiền mặt` giảm đúng `50.000` (= A − 50.000), `Quỹ tiền gửi` tăng đúng `50.000` (= B + 50.000); tổng tiền toàn đơn vị không đổi

#### TCQ_19 — [Quỹ] Ghi lãi ngân hàng trên Quỹ tiền gửi tăng đúng số dư tiền gửi
- Priority: P1 · Tech: EP · Coverage: Calculation
- Ref: `/Admin/Merit/CongDuc/Quy/Detail/...?op=interest`
- Data: Số tiền lãi `10000`, ghi chú `QA-AUTOTEST Lai NH`
- Steps:
  1. Ghi nhận số dư `Quỹ tiền gửi`
  2. Bấm `Ghi lãi NH` → nhập số tiền lãi và ghi chú → Lưu
- Expected: Lưu thành công, `Quỹ tiền gửi` tăng đúng `10.000`, bút toán ghi nhận trong Sổ quỹ tiền gửi

#### TCQ_20 — [Quỹ] Điều chỉnh số dư quỹ có ghi nhận lý do và cập nhật Sổ quỹ
- Priority: P1 · Tech: EP · Coverage: Functional
- Ref: `/Admin/Merit/CongDuc/Quy/Detail/...?op=adjust`
- Data: Điều chỉnh +`10000` rồi −`10000`, lý do `QA-AUTOTEST Dieu chinh`
- Steps:
  1. Bấm `Điều chỉnh` trên quỹ → thử bỏ trống lý do → Lưu
  2. Nhập đầy đủ số tiền và lý do `QA-AUTOTEST Dieu chinh` → Lưu
- Expected: Bắt buộc có lý do điều chỉnh; sau khi lưu số dư và Sổ quỹ cập nhật đúng (trả lại số dư ban đầu sau test)

#### TCQ_21 — [Quỹ] Mở «Quản lý STK» trên Quỹ tiền gửi hiển thị đúng thông tin tài khoản
- Priority: P1 · Tech: EP · Coverage: Functional
- Ref: `/Admin/Merit/CongDuc/Quy/Edit/...`
- Data: Quỹ tiền gửi Đền Kỳ Cùng
- Steps:
  1. Trên thẻ `Quỹ tiền gửi`, bấm `Quản lý STK`
  2. Kiểm tra thông tin ngân hàng, số tài khoản, tên chủ tài khoản
- Expected: Trang mở HTTP 200, hiển thị đúng thông tin STK hiện tại (không sửa phá cấu hình UAT)

#### TCQ_22 — [Tài khoản nhận] Hiển thị đầy đủ danh sách tài khoản nhận công đức và phân trang
- Priority: P1 · Tech: EP · Coverage: Happy path
- Ref: `/Admin/Merit/CongDuc/TaiKhoan`
- Data: Màn `/Admin/Merit/CongDuc/TaiKhoan`
- Steps:
  1. Mở `/Admin/Merit/CongDuc/TaiKhoan`
  2. Kiểm tra danh sách tài khoản/quỹ hiển thị và nút phân trang `‹` `›`
- Expected: Hiển thị đúng thông tin tài khoản nhận công đức của Đền Kỳ Cùng, không lỗi 500/JS

#### TCQ_23 — [Đối soát két] Lập biên bản đối soát két hợp lệ và ghi vào lịch sử
- Priority: P0 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Merit/CongDuc/Quy/DoiSoatKet`
- Data: Số tiền đếm bằng số dư sổ sách hiện tại, người chứng kiến `QA-AUTOTEST Chung kien`, ghi chú `QA-AUTOTEST Doi soat`
- Steps:
  1. Mở `/Admin/Merit/CongDuc/Quy/DoiSoatKet`
  2. Nhập số tiền đếm trong két, họ tên người chứng kiến, ghi chú → bấm `Ghi nhận đối soát`
  3. Kiểm tra bảng «Lịch sử gần đây»
- Expected: Ghi nhận thành công, biên bản mới xuất hiện ở đầu bảng «Lịch sử gần đây» với chênh lệch tính đúng (= thực đếm − sổ sách)

#### TCQ_24 — [Đối soát két] Validate trường «Số tiền đếm trong két» khi bỏ trống, âm hoặc nhập chữ
- Priority: P1 · Tech: BVA / CL · Coverage: Validation (`L-19`)
- Ref: `/Admin/Merit/CongDuc/Quy/DoiSoatKet` · Checklist Mục 2.6
- Data: Rỗng, `-1000`, `abc`
- Steps:
  1. Trên màn Đối soát két, thử bỏ trống hoặc nhập `-1000`, `abc` vào «Số tiền đếm trong két» → bấm `Ghi nhận đối soát`
- Expected: Chặn gửi và báo lỗi validate tiếng Việt rõ ràng; nhãn trường bắt buộc có dấu `*`

#### TCQ_25 — [Báo cáo tài chính] Lọc theo kỳ tài chính cập nhật đúng số dư và 4 biểu đồ
- Priority: P0 · Tech: EP · Coverage: Reporting
- Ref: `/Admin/Merit/CongDuc/BaoCao`
- Data: Dropdown `periodFilter` (chọn ít nhất 2 kỳ khác nhau)
- Steps:
  1. Mở `/Admin/Merit/CongDuc/BaoCao`
  2. Đổi giá trị trong `periodFilter` và quan sát khối Luân chuyển số dư, Diễn biến số dư cuối kỳ, Diễn biến thu–chi theo tháng, Cơ cấu thu
- Expected: Toàn bộ số liệu và biểu đồ cập nhật khớp theo kỳ được chọn, không lỗi JS/500

#### TCQ_26 — [Báo cáo tài chính] Xuất báo cáo PDF theo đúng kỳ đang lọc
- Priority: P0 · Tech: EP · Coverage: Export / Print
- Ref: `/Admin/Merit/CongDuc/BaoCao/Print` · Checklist Mục 22
- Data: Kỳ hiện tại trên `periodFilter`
- Steps:
  1. Bấm nút `Xuất báo cáo PDF` trên màn Báo cáo tài chính
  2. Kiểm tra bản in/PDF mở ra
- Expected: Trả HTTP 200, hiển thị/tải bản PDF đầy đủ tiêu đề, số liệu khớp màn hình, tiếng Việt có dấu không vỡ khung

#### TCQ_27 — [Kỳ tài chính] Đóng kỳ tài chính — cập nhật trạng thái kỳ và đồng bộ Công khai thu – chi
- Priority: P0 · Tech: ST · Coverage: Workflow / Cross-module (`L-33`)
- Ref: `/Admin/Merit/CongDuc/KyTaiChinh`
- Data: Một kỳ tài chính đang mở (trả về trạng thái ban đầu bằng Mở lại sau khi test)
- Steps:
  1. Mở `/Admin/Merit/CongDuc/KyTaiChinh`, kiểm tra danh sách các kỳ
  2. Thực hiện `Đóng kỳ` trên một kỳ đang mở (có hộp thoại xác nhận)
  3. Mở `/cong-khai-thu-chi` đối chiếu kỳ đã chốt
- Expected: Kỳ chuyển trạng thái Đã đóng; số liệu kỳ đã chốt hiển thị khớp trên trang Công khai thu – chi

#### TCQ_28 — [Kỳ tài chính] Mở lại kỳ tài chính đã đóng
- Priority: P1 · Tech: ST · Coverage: Workflow
- Ref: `/Admin/Merit/CongDuc/KyTaiChinh`
- Data: Kỳ tài chính vừa đóng ở `TCQ_27`
- Steps:
  1. Trên `/Admin/Merit/CongDuc/KyTaiChinh`, bấm `Mở lại` trên kỳ đã đóng
  2. F5 tải lại trang kiểm tra trạng thái
- Expected: Kỳ chuyển lại trạng thái Đang mở bền vững sau F5, cho phép ghi nhận/chỉnh sửa giao dịch thuộc kỳ

---

### Sheet `Quan-tri-Hien-Vat-Kho` (18 TC: `HVK_01` → `HVK_18`)

#### HVK_01 — [Tổng quan hiện vật] Hiển thị biểu đồ nhập – xuất và tồn kho theo kho
- Priority: P0 · Tech: EP · Coverage: Happy path
- Ref: `/Admin/Merit/CongDuc/HienVat/TongQuan`
- Data: Tài khoản `host_admin`
- Steps:
  1. Mở `/Admin/Merit/CongDuc/HienVat/TongQuan`
  2. Quan sát biểu đồ Nhập – xuất 6 tháng gần nhất, Nhập – xuất theo kho, và danh sách kho
- Expected: Trang mở HTTP 200, hiển thị đầy đủ biểu đồ và số liệu tồn kho, không lỗi console/JS

#### HVK_02 — [Tổng quan hiện vật] Đổi bộ lọc tháng và nút điều hướng sang Loại hiện vật / Kho hiện vật
- Priority: P1 · Tech: ST · Coverage: Filter / Navigation
- Ref: `/Admin/Merit/CongDuc/HienVat/TongQuan`
- Data: Dropdown `month`, nút `Loại hiện vật`, `Kho hiện vật`
- Steps:
  1. Đổi tháng trong dropdown `month`
  2. Bấm nút `Loại hiện vật` và `Kho hiện vật`
- Expected: Biểu đồ cập nhật theo tháng; nút nhanh mở đúng màn đích

#### HVK_03 — [Loại hiện vật] Thêm loại hiện vật mới (`QA-AUTOTEST`) thành công
- Priority: P0 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Merit/CongDuc/HienVat/Edit`
- Data: Tên loại `QA-AUTOTEST Den tho`, đơn vị tính `Cái`, nhóm hiện vật (cleanup sau test)
- Steps:
  1. Mở `/Admin/Merit/CongDuc/HienVat` → bấm `+ Thêm loại hiện vật`
  2. Nhập đầy đủ thông tin hợp lệ → bấm Lưu
  3. Tìm kiếm `QA-AUTOTEST Den tho` trên danh sách
- Expected: Tạo mới thành công, hiển thị trên danh sách Loại hiện vật

#### HVK_04 — [Loại hiện vật] Validate bỏ trống trường bắt buộc và kiểm tra dấu `*`
- Priority: P1 · Tech: CL · Coverage: Validation (`L-19`, ADO #9119)
- Ref: `/Admin/Merit/CongDuc/HienVat/Edit` · Checklist Mục 21
- Data: Bỏ trống «Tên loại hiện vật» và các trường bắt buộc
- Steps:
  1. Mở form `+ Thêm loại hiện vật`
  2. Quan sát dấu `*` trên nhãn trường bắt buộc, để trống rồi bấm Lưu
- Expected: Các trường bắt buộc có đủ dấu `*`; hệ thống chặn lưu và báo lỗi tiếng Việt rõ ràng

#### HVK_05 — [Loại hiện vật] Tìm kiếm theo tên / mã loại hiện vật và Sửa thông tin
- Priority: P1 · Tech: EP · Coverage: Search / CRUD
- Ref: `/Admin/Merit/CongDuc/HienVat`
- Data: Loại hiện vật `QA-AUTOTEST Den tho`
- Steps:
  1. Nhập `QA-AUTOTEST` vào ô tìm kiếm → kiểm tra kết quả
  2. Bấm `Sửa`, cập nhật tên/mô tả → Lưu → F5
- Expected: Tìm đúng bản ghi; thông tin sửa được lưu bền vững sau F5

#### HVK_06 — [Loại hiện vật] Xem «Sổ chi tiết» của loại hiện vật
- Priority: P1 · Tech: EP · Coverage: Reporting
- Ref: `/Admin/Merit/CongDuc/HienVat/Detail/...`
- Data: Một loại hiện vật đã có phát sinh nhập/xuất
- Steps:
  1. Bấm `Sổ chi tiết` trên một dòng loại hiện vật
- Expected: Trang mở HTTP 200, hiển thị lịch sử nhập – xuất – tồn chi tiết của loại hiện vật đó

#### HVK_07 — [Loại hiện vật] Xóa loại hiện vật chưa phát sinh (và chặn xóa loại đang có tồn kho)
- Priority: P1 · Tech: DT · Coverage: Business rule / CRUD
- Ref: `/Admin/Merit/CongDuc/HienVat`
- Data: Loại `QA-AUTOTEST` mới tạo (chưa phát sinh) và 1 loại đang có tồn kho
- Steps:
  1. Bấm `Xóa` trên loại `QA-AUTOTEST` chưa phát sinh → xác nhận
  2. Thử bấm `Xóa` trên loại hiện vật đang có tồn kho (nếu nút Xóa hiển thị)
- Expected: Xóa thành công loại chưa phát sinh; loại đang có tồn kho bị chặn xóa kèm thông báo rõ lý do (không lỗi 500)

#### HVK_08 — [Chờ nhập từ công đức] Hiện vật ghi nhận từ công đức hiển thị trong danh sách chờ nhập
- Priority: P0 · Tech: DT · Coverage: Cross-module (`R-38`)
- Ref: `/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc`
- Data: Phiếu công đức hình thức Hiện vật (`QA-AUTOTEST`) mới tạo từ CTV hoặc Admin
- Steps:
  1. Tạo 1 phiếu công đức hình thức Hiện vật (`QA-AUTOTEST`, số lượng `2`)
  2. Mở `/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc`
- Expected: Khoản hiện vật công đức `QA-AUTOTEST` xuất hiện trong danh sách «Chờ nhập từ công đức» với đúng số lượng `2`

#### HVK_09 — [Chờ nhập từ công đức] Thực hiện «Nhập kho» cập nhật tồn kho và gỡ khỏi danh sách chờ
- Priority: P0 · Tech: ST · Coverage: Workflow / Calculation
- Ref: `/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc`
- Data: Dòng hiện vật `QA-AUTOTEST` từ `HVK_08`, chọn kho nhận hợp lệ
- Steps:
  1. Ghi nhận tồn hiện tại của loại hiện vật đó trong kho nhận
  2. Trên `ChoNhapCongDuc`, bấm `Nhập kho` → chọn kho → Xác nhận
  3. Kiểm tra lại danh sách chờ và tồn kho
- Expected: Dòng rời khỏi danh sách chờ nhập; tồn kho trong kho nhận tăng đúng `2`

#### HVK_10 — [Chờ nhập từ công đức] Nút «← Loại hiện vật» điều hướng đúng trang
- Priority: P2 · Tech: EP · Coverage: Navigation
- Ref: `/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc`
- Data: Màn `ChoNhapCongDuc`
- Steps:
  1. Bấm nút `← Loại hiện vật`
- Expected: Chuyển về đúng `/Admin/Merit/CongDuc/HienVat` (HTTP 200)

#### HVK_11 — [Kho hiện vật] Thêm kho mới (`QA-AUTOTEST`), Sửa và Xem tồn kho
- Priority: P0 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Merit/CongDuc/Kho/Edit`, `/Kho/Stock/...`
- Data: Tên kho `QA-AUTOTEST Kho phu` (cleanup sau test)
- Steps:
  1. Mở `/Admin/Merit/CongDuc/Kho` → bấm `Thêm kho` → nhập thông tin hợp lệ → Lưu
  2. Bấm `Sửa` đổi mô tả → Lưu
  3. Bấm `Xem kho` trên kho vừa tạo
- Expected: Tạo và sửa kho thành công; trang `Xem kho` mở HTTP 200 hiển thị tồn kho rỗng ban đầu

#### HVK_12 — [Kho hiện vật] Xóa kho rỗng (và chặn xóa kho đang còn tồn hiện vật)
- Priority: P1 · Tech: DT · Coverage: Business rule / CRUD
- Ref: `/Admin/Merit/CongDuc/Kho`
- Data: Kho `QA-AUTOTEST Kho phu` (rỗng) và 1 kho đang có tồn
- Steps:
  1. Bấm `Xóa` trên kho rỗng `QA-AUTOTEST Kho phu` → xác nhận
  2. Thử xóa kho đang còn tồn hiện vật (nếu có nút Xóa)
- Expected: Kho rỗng xóa thành công; kho đang có tồn không bị xóa mất dữ liệu và có thông báo rõ

#### HVK_13 — [Kho hiện vật] Thao tác «Nhập kho» tăng đúng số lượng tồn
- Priority: P0 · Tech: EP · Coverage: Calculation (`R-38`)
- Ref: `/Admin/Merit/CongDuc/Kho`
- Data: Loại hiện vật `QA-AUTOTEST`, số lượng nhập `5`, ghi chú `QA-AUTOTEST Nhap kho`
- Steps:
  1. Mở `/Admin/Merit/CongDuc/Kho` → bấm `Nhập kho`
  2. Chọn kho, loại hiện vật, nhập số lượng `5` → Lưu
  3. Mở `Xem kho` đối chiếu tồn
- Expected: Nhập kho thành công, số lượng tồn của loại hiện vật trong kho tăng đúng `5`

#### HVK_14 — [Kho hiện vật] Thao tác «Xuất kho» hợp lệ giảm đúng số lượng tồn
- Priority: P0 · Tech: EP · Coverage: Calculation
- Ref: `/Admin/Merit/CongDuc/Kho`
- Data: Xuất `2` từ tồn `5` vừa nhập ở `HVK_13`, lý do `QA-AUTOTEST Xuat kho`
- Steps:
  1. Bấm `Xuất kho` → chọn kho và loại hiện vật `QA-AUTOTEST`
  2. Nhập số lượng `2` và lý do → Lưu
  3. Kiểm tra lại tồn kho
- Expected: Xuất kho thành công, tồn kho giảm từ `5` còn `3`

#### HVK_15 — [Kho hiện vật] Chặn «Xuất kho» vượt quá số lượng tồn hiện tại
- Priority: P0 · Tech: BVA · Coverage: Business rule / Negative
- Ref: `/Admin/Merit/CongDuc/Kho`
- Data: Số lượng xuất = tồn hiện tại + `1` (vd `999999`) hoặc `<= 0`
- Steps:
  1. Bấm `Xuất kho`, chọn loại hiện vật đang tồn `3`
  2. Nhập số lượng `10` (vượt tồn) → bấm Lưu
- Expected: Hệ thống chặn xuất âm kho, báo lỗi rõ ràng bằng tiếng Việt, tồn kho giữ nguyên `3`

#### HVK_16 — [Kho hiện vật] Thao tác «Điều chuyển» giữa 2 kho — giảm kho nguồn, tăng kho đích
- Priority: P0 · Tech: DT · Coverage: Calculation
- Ref: `/Admin/Merit/CongDuc/Kho`
- Data: Điều chuyển `1` hiện vật từ Kho A sang Kho B (`QA-AUTOTEST`)
- Steps:
  1. Ghi nhận tồn hiện vật tại Kho A và Kho B
  2. Bấm `Điều chuyển` → chọn Kho nguồn A, Kho đích B, số lượng `1` → Lưu
  3. Kiểm tra lại tồn cả 2 kho
- Expected: Kho A giảm `1`, Kho B tăng `1`; tổng tồn toàn hệ thống không đổi

#### HVK_17 — [Kho hiện vật] Chặn «Điều chuyển» khi Kho nguồn trùng Kho đích
- Priority: P1 · Tech: BVA · Coverage: Negative
- Ref: `/Admin/Merit/CongDuc/Kho`
- Data: Kho nguồn = Kho đích
- Steps:
  1. Mở `Điều chuyển`, chọn cùng một kho cho cả nguồn và đích → bấm Lưu
- Expected: Chặn điều chuyển trùng kho và hiển thị thông báo lỗi tiếng Việt

#### HVK_18 — [Kho hiện vật] Thao tác «Kiểm kê» kho ghi nhận số lượng thực tế và chênh lệch
- Priority: P1 · Tech: EP · Coverage: Functional
- Ref: `/Admin/Merit/CongDuc/Kho`
- Data: Kiểm kê kho `QA-AUTOTEST` với số lượng thực tế khớp/lệch
- Steps:
  1. Bấm `Kiểm kê` trên màn Kho hiện vật
  2. Chọn kho, nhập số lượng kiểm kê thực tế và ghi chú `QA-AUTOTEST Kiem ke` → Lưu
- Expected: Lưu biên bản kiểm kê thành công, hiển thị chênh lệch đúng, không lỗi 500

---

### Sheet `Cau-hinh-Va-Van-Hanh` (18 TC: `CHVH_01` → `CHVH_18`)

#### CHVH_01 — [Điểm tiếp nhận] Thêm, Sửa, Xóa điểm tiếp nhận (`QA-AUTOTEST`) đồng bộ ra màn CTV
- Priority: P0 · Tech: EP · Coverage: CRUD / Cross-module (`R-38`)
- Ref: `/Admin/Merit/CongDuc/DiemTiepNhan/Edit`
- Data: Tên điểm `QA-AUTOTEST Ban 99`, trạng thái đang hoạt động (xóa cleanup sau test)
- Steps:
  1. Mở `/Admin/Merit/CongDuc/DiemTiepNhan` → bấm `+ Thêm điểm` → nhập tên `QA-AUTOTEST Ban 99` → Lưu
  2. Mở `/tiep-nhan-cong-duc` kiểm tra điểm mới xuất hiện
  3. Quay lại Admin `Sửa` tên rồi `Xóa` điểm `QA-AUTOTEST Ban 99`
- Expected: Tạo/Sửa/Xóa hoạt động trọn vẹn và đồng bộ ngay sang màn chọn điểm CTV

#### CHVH_02 — [Điểm tiếp nhận] Bấm «Mở kiosk» mở đúng màn hình khách của điểm tương ứng
- Priority: P0 · Tech: EP · Coverage: Cross-module
- Ref: `/Admin/Merit/CongDuc/DiemTiepNhan`
- Data: Điểm tiếp nhận đang hoạt động trên `denkycung`
- Steps:
  1. Trên màn Điểm tiếp nhận, bấm `Mở kiosk` của một điểm
- Expected: Mở đúng URL `/tiep-nhan-cong-duc?mode=kiosk&pointId=<id>` (HTTP 200), hiển thị đúng tên điểm tiếp nhận

#### CHVH_03 — [Điểm tiếp nhận] Bấm «Sao chép liên kết» copy đúng URL kiosk vào clipboard
- Priority: P1 · Tech: EP · Coverage: UX / Functional
- Ref: `/Admin/Merit/CongDuc/DiemTiepNhan`
- Data: Điểm tiếp nhận bất kỳ
- Steps:
  1. Bấm `Sao chép liên kết` trên 1 dòng điểm tiếp nhận
  2. Dán nội dung clipboard ra thanh địa chỉ trình duyệt và truy cập
- Expected: Có thông báo đã sao chép; URL dán ra mở đúng màn kiosk của điểm đó

#### CHVH_04 — [Điểm tiếp nhận] Validate bỏ trống tên điểm khi tạo mới
- Priority: P1 · Tech: CL · Coverage: Validation
- Ref: `/Admin/Merit/CongDuc/DiemTiepNhan/Edit`
- Data: Để trống trường Tên điểm
- Steps:
  1. Mở `+ Thêm điểm`, để trống Tên điểm → bấm Lưu
- Expected: Chặn lưu và hiển thị thông báo lỗi tiếng Việt; nhãn Tên điểm có dấu `*`

#### CHVH_05 — [Cấu hình QR/Thanh toán] Bấm «Đồng bộ từ Penny» tải danh sách tài khoản nhận
- Priority: P0 · Tech: EP · Coverage: Integration
- Ref: `/Admin/Merit/CongDuc/QrConfig`
- Data: Kết nối Penny sandbox trên UAT `denkycung`
- Steps:
  1. Mở `/Admin/Merit/CongDuc/QrConfig`
  2. Bấm `Đồng bộ từ Penny` → quan sát thông báo và bảng Tài khoản nhận
- Expected: Đồng bộ thành công (HTTP 2xx), hiển thị danh sách tài khoản nhận từ Penny, không lỗi 500

#### CHVH_06 — [Cấu hình QR/Thanh toán] Chọn tài khoản & mẫu QR → «Xem QR tĩnh» hiển thị ảnh QR hợp lệ
- Priority: P0 · Tech: EP · Coverage: Functional
- Ref: `/Admin/Merit/CongDuc/QrConfig`
- Data: `static-account`, `static-template` (thử ít nhất 2 mẫu trong 4 mẫu có sẵn)
- Steps:
  1. Chọn tài khoản ở `static-account` và mẫu ở `static-template`
  2. Bấm `Xem QR tĩnh`
- Expected: Hiển thị ảnh mã QR tĩnh rõ nét (không ảnh vỡ), kèm đúng thông tin tài khoản nhận

#### CHVH_07 — [Cấu hình QR/Thanh toán] Bấm «Tạo QR với key» sinh QR thành công
- Priority: P1 · Tech: EP · Coverage: Functional
- Ref: `/Admin/Merit/CongDuc/QrConfig`
- Data: Tài khoản nhận đã chọn
- Steps:
  1. Chọn tài khoản nhận và mẫu → bấm `Tạo QR với key`
- Expected: Hệ thống sinh QR với key thành công, hiển thị mã QR mới, không lỗi 500

#### CHVH_08 — [Cấu hình QR/Thanh toán] Bấm «Lưu vào tài khoản» lưu cấu hình QR bền vững sau F5
- Priority: P1 · Tech: ST · Coverage: Functional
- Ref: `/Admin/Merit/CongDuc/QrConfig`
- Data: Cấu hình QR hiện tại của tài khoản
- Steps:
  1. Bấm `Lưu vào tài khoản` → quan sát thông báo thành công
  2. F5 tải lại trang kiểm tra cấu hình
- Expected: Lưu thành công và giữ nguyên sau F5 (không phá cấu hình gốc của UAT)

#### CHVH_09 — [Âm thanh đọc số tiền] Lưu cấu hình âm lượng / tự phát / prefix-suffix và giữ nguyên sau F5
- Priority: P1 · Tech: ST · Coverage: Functional
- Ref: `/Admin/Merit/CongDuc/MoneyAudio`
- Data: Ghi lại cấu hình gốc → đổi âm lượng (vd `80`) → Lưu → F5 → trả lại cấu hình gốc
- Steps:
  1. Mở `/Admin/Merit/CongDuc/MoneyAudio`
  2. Thay đổi trạng thái `AutoPlayOnDonation` hoặc `Âm lượng (%)` → bấm `Lưu cấu hình`
  3. F5 kiểm tra lại giá trị rồi khôi phục cấu hình ban đầu
- Expected: Thông báo lưu thành công; giá trị mới được giữ nguyên sau F5

#### CHVH_10 — [Âm thanh đọc số tiền] Nhập số tiền bấm «Nghe thử» và «Dừng»
- Priority: P1 · Tech: EP · Coverage: Functional
- Ref: `/Admin/Merit/CongDuc/MoneyAudio`
- Data: Số tiền `500000`
- Steps:
  1. Nhập `500000` vào ô Số tiền khu vực Nghe thử → bấm `Nghe thử`
  2. Khi đang phát, bấm `Dừng`
- Expected: Audio phát đọc đúng số tiền (không lỗi 404 file âm thanh / console error); bấm `Dừng` ngừng phát ngay

#### CHVH_11 — [Âm thanh đọc số tiền] Validate âm lượng biên (`< 0`, `> 100`, chữ)
- Priority: P2 · Tech: BVA · Coverage: Validation
- Ref: `/Admin/Merit/CongDuc/MoneyAudio` · Checklist Mục 8 (Numeric)
- Data: `-1`, `101`, `abc`
- Steps:
  1. Nhập lần lượt `-1`, `101`, `abc` vào ô `Âm lượng (%)` → bấm `Lưu cấu hình`
- Expected: Chặn lưu giá trị ngoài biên `[0..100]` và báo lỗi rõ ràng bằng tiếng Việt

#### CHVH_12 — [Xóa dữ liệu tài chính] Chọn tất cả / từng loại dữ liệu và «Xem số lượng sẽ xóa» (chỉ đọc)
- Priority: P0 · Tech: EP · Coverage: Functional
- Ref: `/Admin/Merit/CongDuc/XoaDuLieu`
- Data: Checkbox `cd-purge-kinds-all` và các checkbox `kind`
- Steps:
  1. Mở `/Admin/Merit/CongDuc/XoaDuLieu`
  2. Tick chọn 1 loại dữ liệu → bấm `Xem số lượng sẽ xóa`
  3. Tick `Chọn tất cả` → bấm `Xem số lượng sẽ xóa`
- Expected: Hiển thị chính xác số lượng bản ghi dự kiến bị ảnh hưởng cho từng loại, **không** thực hiện xóa dữ liệu

#### CHVH_13 — [Xóa dữ liệu tài chính] Bấm «Xóa dữ liệu đã chọn» khi chưa tick loại nào → chặn và nhắc chọn
- Priority: P1 · Tech: EP · Coverage: Negative
- Ref: `/Admin/Merit/CongDuc/XoaDuLieu`
- Data: Không tick checkbox nào
- Steps:
  1. Bỏ chọn toàn bộ checkbox loại dữ liệu
  2. Bấm `Xóa dữ liệu đã chọn`
- Expected: Chặn thao tác và báo yêu cầu chọn ít nhất 1 loại dữ liệu cần xóa

#### CHVH_14 — [Xóa dữ liệu tài chính] Thao tác không hoàn tác bắt buộc có hộp thoại xác nhận (Hủy → không xóa)
- Priority: P0 · Tech: ST · Coverage: AUDIT-BU-PHU (`site-audit` Luồng A)
- Ref: `/Admin/Merit/CongDuc/XoaDuLieu`
- Data: Chọn 1 loại dữ liệu → bấm `Xóa dữ liệu đã chọn` → chọn **Hủy**
- Steps:
  1. Chọn 1 loại dữ liệu → bấm `Xóa dữ liệu đã chọn`
  2. Quan sát cảnh báo xác nhận, sau đó bấm **Hủy / Đóng**
  3. Kiểm tra lại số lượng bản ghi
- Expected: Bắt buộc hiện cảnh báo xác nhận rõ mức độ không hoàn tác; khi bấm Hủy không có bản ghi nào bị xóa

#### CHVH_15 — [Sự kiện thanh toán] Mở `/Admin/PaymentEvents` và lọc theo từ khóa / loại sự kiện / trạng thái CAP
- Priority: P0 · Tech: EP · Coverage: Search / Filter
- Ref: `/Admin/PaymentEvents`
- Data: Từ khóa giao dịch, dropdown `Loại sự kiện`, `Trạng thái CAP`
- Steps:
  1. Mở `/Admin/PaymentEvents`
  2. Lần lượt lọc theo từ khóa, Loại sự kiện, Trạng thái CAP → bấm `Lọc`
- Expected: Bảng hiển thị đúng các sự kiện thanh toán Penny/CAP khớp tiêu chí lọc, không lỗi 500

#### CHVH_16 — [Sự kiện thanh toán] Lọc theo `Từ ngày` – `Đến ngày` và kiểm tra `fromDate > toDate`
- Priority: P1 · Tech: BVA · Coverage: Filter
- Ref: `/Admin/PaymentEvents`
- Data: Khoảng ngày hợp lệ và `fromDate=2026-12-31`, `toDate=2026-11-29`
- Steps:
  1. Lọc theo khoảng ngày hợp lệ → kiểm tra kết quả
  2. Nhập `fromDate > toDate` → bấm `Lọc`
- Expected: Lọc hợp lệ đúng ngày; `fromDate > toDate` được chặn hoặc báo lỗi validate rõ ràng

#### CHVH_17 — [Sự kiện thanh toán] Bấm «Xóa lọc» đặt lại toàn bộ bộ lọc về mặc định
- Priority: P2 · Tech: ST · Coverage: Filter
- Ref: `/Admin/PaymentEvents`
- Data: Đang áp dụng nhiều bộ lọc trên `/Admin/PaymentEvents`
- Steps:
  1. Áp dụng từ khóa + ngày + trạng thái CAP → bấm `Lọc`
  2. Bấm `Xóa lọc`
- Expected: Toàn bộ ô lọc trở về rỗng/mặc định và tải lại danh sách đầy đủ

#### CHVH_18 — [Sự kiện thanh toán] Bấm nút «JSON» mở modal xem đầy đủ payload sự kiện
- Priority: P1 · Tech: EP · Coverage: Functional
- Ref: `/Admin/PaymentEvents`
- Data: Một dòng sự kiện thanh toán có sẵn trên bảng
- Steps:
  1. Bấm nút `JSON` trên 1 dòng sự kiện
  2. Quan sát nội dung modal và bấm Đóng
- Expected: Modal hiển thị payload JSON hợp lệ, đọc rõ, đóng modal bình thường

---

### Sheet `Quan-tri-Noi-Dung-CMS` (20 TC: `CMS_01` → `CMS_20`)

#### CMS_01 — [Tin tức Admin] Lọc theo Tiêu đề, Chuyên mục, Trạng thái biên tập, Hiển thị và Sắp xếp
- Priority: P0 · Tech: EP · Coverage: Search / Filter
- Ref: `/Admin/TinTuc`
- Data: Các bộ lọc trên `/Admin/TinTuc`
- Steps:
  1. Mở `/Admin/TinTuc`
  2. Lần lượt thử lọc theo Tiêu đề, Chuyên mục, Trạng thái biên tập, Hiển thị, Sắp xếp → bấm `Tải lại`
- Expected: Danh sách lọc chính xác theo từng tiêu chí, không lỗi JS/500

#### CMS_02 — [Tin tức Admin] Xuất Excel danh sách tin tức tải file hợp lệ
- Priority: P1 · Tech: EP · Coverage: Export
- Ref: `/Admin/TinTuc` · Checklist Mục 13.3
- Data: Danh sách tin tức hiện tại
- Steps:
  1. Bấm `Xuất Excel` trên `/Admin/TinTuc`
- Expected: Tải file `.xlsx` mở được, dữ liệu và tiếng Việt có dấu hiển thị chính xác

#### CMS_03 — [Tin tức Admin] Tạo mới Tin tức — validate bỏ trống bằng tiếng Việt và dấu `*` khớp trường bắt buộc
- Priority: P0 · Tech: CL · Coverage: Validation / I18N (`L-56`, ADO #9144)
- Ref: `/Admin/TinTuc/Tao` · Checklist Mục 21 & 23
- Data: Form `/Admin/TinTuc/Tao` để trống tất cả trường
- Steps:
  1. Mở `/Admin/TinTuc/Tao`
  2. Không nhập gì → bấm Tạo tin
  3. Đối chiếu thông báo lỗi và dấu `*` trên nhãn các trường (Tiêu đề, Nội dung, Chuyên mục, Liên kết cố định)
- Expected: 100% thông báo lỗi bằng tiếng Việt (không hiện «A value is required for…»); trường bắt buộc có `*`, trường không bắt buộc không đánh `*` sai

#### CMS_04 — [Tin tức Admin] Tạo, Sửa, Xóa bài viết `QA-AUTOTEST` và đồng bộ ra `/tin-tuc`
- Priority: P0 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/TinTuc/Tao`
- Data: Tiêu đề `QA-AUTOTEST Tin le hoi`, chuyên mục hợp lệ, nội dung mẫu (xóa cleanup sau test)
- Steps:
  1. Tạo mới bài viết `QA-AUTOTEST Tin le hoi` và phát hành
  2. Mở `/tin-tuc` xác nhận bài viết hiển thị và mở chi tiết HTTP 200
  3. Quay lại Admin sửa tiêu đề rồi xóa bài viết `QA-AUTOTEST`
- Expected: Vòng đời Tạo–Hiển thị–Sửa–Xóa hoạt động trọn vẹn, không lỗi 500

#### CMS_05 — [Tin tức Public] Sắp xếp «Mới nhất» đúng thứ tự ngày đăng và widget «Tin lễ hội» hiển thị đúng tháng (`MM`)
- Priority: P1 · Tech: EP / CL · Coverage: Functional (`L-28`, `L-29`)
- Ref: `/tin-tuc`
- Data: Trang `/tin-tuc` trang 1 & trang 2
- Steps:
  1. Mở `/tin-tuc` (mặc định «Mới nhất»), đối chiếu ngày đăng các bài trang 1 và trang 2
  2. Quan sát nhãn tháng (vd `THG 12`) trên khối «Tin lễ hội» cột phải
- Expected: Bài viết giảm dần nghiêm ngặt theo ngày đăng từ trang 1 sang trang 2; widget hiển thị đúng tháng `THG 01`..`THG 12` (không hiện `THG 47`, `THG 30`)

#### CMS_06 — [Bình luận Admin] Lọc danh sách bình luận theo từ khóa, trạng thái và sắp xếp
- Priority: P1 · Tech: EP · Coverage: Search / Filter
- Ref: `/Admin/Portal.Core.Modules.Comment/CommentAdmin/Index`
- Data: Bộ lọc `search`, `status`, `sort`, `pageSize`
- Steps:
  1. Mở trang Bình luận trong Admin
  2. Lọc theo từng trạng thái (Chờ duyệt / Đã duyệt / …) và từ khóa → bấm `Lọc`
- Expected: Hiển thị đúng danh sách bình luận theo bộ lọc, không lỗi 500

#### CMS_07 — [Bình luận] Duyệt bình luận → mở xem bài viết công khai trả HTTP 200 kèm bình luận (không lỗi 500)
- Priority: P0 · Tech: ST · Coverage: Cross-module (`L-57`, ADO #9145)
- Ref: `/Admin/Portal.Core.Modules.Comment/CommentAdmin/Index`
- Data: Bình luận `QA-AUTOTEST` gửi từ trang chi tiết bài viết (xóa bình luận sau test)
- Steps:
  1. Gửi 1 bình luận `QA-AUTOTEST` trên một bài viết công khai
  2. Vào Admin → Bình luận → bấm Duyệt bình luận đó
  3. Mở lại trang chi tiết bài viết công khai
- Expected: Bài viết mở bình thường (HTTP 200), hiển thị nội dung bình luận đã duyệt, tuyệt đối không lỗi HTTP 500

#### CMS_08 — [Bình luận Public] Nhập sai mã CAPTCHA — thông báo lỗi hiển thị màu đỏ đúng trạng thái lỗi
- Priority: P2 · Tech: CL · Coverage: Visual (`L-55`, ADO #9143)
- Ref: Checklist Mục 22
- Data: Nội dung bình luận hợp lệ + email hợp lệ + mã CAPTCHA sai
- Steps:
  1. Mở chi tiết bài tin tức → nhập bình luận và nhập sai mã CAPTCHA → Gửi
  2. Quan sát màu sắc thông báo lỗi và ô nhập CAPTCHA
- Expected: Thông báo lỗi sai CAPTCHA hiển thị rõ ràng bằng màu đỏ theo chuẩn trạng thái lỗi

#### CMS_09 — [Email bị chặn] Thêm, tìm kiếm và gỡ email bị chặn (`QA-AUTOTEST`)
- Priority: P1 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Portal.Core.Modules.Comment/BlockedEmailAdmin/Index`
- Data: Email thăm dò `qa-autotest-block@example.invalid` (xóa sau test)
- Steps:
  1. Mở Email bị chặn → bấm `Chặn email` → thêm `qa-autotest-block@example.invalid` → Lưu
  2. Tìm kiếm email vừa chặn trên danh sách
  3. Gỡ chặn / xóa email đó sau khi kiểm tra
- Expected: Thêm, tìm kiếm và gỡ email bị chặn hoạt động chính xác

#### CMS_10 — [Giới thiệu trang chủ] Cập nhật thông tin giới thiệu và đồng bộ ra trang chủ Public
- Priority: P1 · Tech: EP · Coverage: Cross-module
- Ref: `/Admin/TrangChu/GioiThieu`
- Data: Ghi lại giá trị gốc trường «Chú thích ảnh» hoặc «Giờ mở cửa» → sửa nhẹ → Lưu → kiểm tra → trả về giá trị gốc
- Steps:
  1. Mở `/Admin/TrangChu/GioiThieu`
  2. Cập nhật một trường không ảnh hưởng bố cục → bấm `Lưu giới thiệu`
  3. Bấm `Xem trang chủ ↗` kiểm tra hiển thị ngoài `/` rồi khôi phục giá trị gốc
- Expected: Lưu thành công và nội dung mới phản ánh đúng ra trang chủ Public

#### CMS_11 — [Thông tin cổng thông tin] Cập nhật và đồng bộ SĐT, Email, Địa chỉ ra trang Liên hệ & Header
- Priority: P1 · Tech: EP · Coverage: Cross-module (`L-34`)
- Ref: `/Admin/ThongTinCong`
- Data: Ghi lại giá trị gốc Hotline/Email/Address → kiểm tra lưu và đối chiếu `/lien-he`
- Steps:
  1. Mở `/Admin/ThongTinCong`, kiểm tra các trường Hotline, Email, Address, WorkingHours, GoogleMapsEmbedUrl, MXH
  2. Bấm `Lưu thông tin` → mở `/lien-he` đối chiếu
- Expected: Lưu thành công không lỗi 500; thông tin hiển thị đồng bộ trên `/lien-he` và header

#### CMS_12 — [Thông tin cổng thông tin] Validate định dạng Email và Hotline không hợp lệ
- Priority: P2 · Tech: EP / CL · Coverage: Validation
- Ref: `/Admin/ThongTinCong` · Checklist Mục 2.3 & 2.4
- Data: Email `khong-phai-email`, Hotline `abcxyz`
- Steps:
  1. Nhập `khong-phai-email` vào trường `Email` và `abcxyz` vào trường `Hotline` → bấm `Lưu thông tin`
- Expected: Chặn lưu và báo lỗi định dạng tiếng Việt rõ ràng (không lưu dữ liệu rác)

#### CMS_13 — [Thông tin cổng thông tin] Mở «Thư viện phương tiện» và thao tác «Thêm đối tác»
- Priority: P2 · Tech: EP · Coverage: Functional
- Ref: `/Admin/ThongTinCong`
- Data: Nút `Mở thư viện phương tiện ↗` và `Thêm đối tác`
- Steps:
  1. Bấm `Mở thư viện phương tiện ↗` kiểm tra mở `/Admin/Media` (HTTP 200)
  2. Bấm `Thêm đối tác` kiểm tra thêm dòng nhập đối tác mới (không lưu rác)
- Expected: Thư viện phương tiện mở bình thường; nút Thêm đối tác hiển thị đúng form nhập

#### CMS_14 — [Văn bản / Tư liệu] Lọc danh sách theo tiêu đề, trạng thái, hiển thị và sắp xếp
- Priority: P1 · Tech: EP · Coverage: Search / Filter
- Ref: `/Admin/VanBan`
- Data: Bộ lọc `title`, `status`, `visibility`, `sort`
- Steps:
  1. Mở `/Admin/VanBan`
  2. Lần lượt chọn các bộ lọc và bấm `Lọc`
- Expected: Danh sách lọc đúng tiêu chí, không lỗi 500/JS

#### CMS_15 — [Văn bản / Tư liệu] Xuất Excel danh sách văn bản pháp quy
- Priority: P2 · Tech: EP · Coverage: Export
- Ref: `/Admin/VanBan` · Checklist Mục 13.3
- Data: Danh sách trên `/Admin/VanBan`
- Steps:
  1. Bấm `Xuất Excel` trên `/Admin/VanBan`
- Expected: Tải được file `.xlsx` hợp lệ, không lỗi font

#### CMS_16 — [Hỏi đáp] Lọc danh sách hỏi đáp theo tiêu đề, người phụ trách, trạng thái và sắp xếp
- Priority: P1 · Tech: EP · Coverage: Search / Filter
- Ref: `/Admin/HoiDap`
- Data: Bộ lọc `title`, `assignedName`, `status`, `sort`
- Steps:
  1. Mở `/Admin/HoiDap`
  2. Lọc theo từng tiêu chí và bấm `Lọc`
- Expected: Danh sách lọc chính xác, không lỗi 500/JS

#### CMS_17 — [Hỏi đáp] Xuất Excel danh sách hỏi đáp
- Priority: P2 · Tech: EP · Coverage: Export
- Ref: `/Admin/HoiDap` · Checklist Mục 13.3
- Data: Danh sách trên `/Admin/HoiDap`
- Steps:
  1. Bấm `Xuất Excel` trên `/Admin/HoiDap`
- Expected: Tải được file `.xlsx` hợp lệ, mở bình thường

#### CMS_18 — [Upload / Media] Chặn upload tệp nguy hiểm (`.exe`, `.html`, `.svg`) hoặc sai nội dung
- Priority: P0 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 4)
- Ref: `/Admin/Media`, `/Admin/TinTuc/Tao` · Checklist Mục 9
- Data: Tệp thăm dò `test.exe`, `test.html`, `test.svg`, hoặc file `.jpg` chứa nội dung HTML (cleanup nếu lỡ tải lên)
- Steps:
  1. Mở điểm upload ảnh/tệp trong `/Admin/Media` hoặc `/Admin/TinTuc/Tao`
  2. Thử upload lần lượt tệp `.exe`, `.html`, `.svg` và tệp giả mạo đuôi `.jpg`
- Expected: Hệ thống từ chối upload các định dạng không an toàn, báo lỗi rõ ràng; không cho thực thi mã từ URL tĩnh

#### CMS_19 — [Bảo mật CMS] Chuỗi XSS `<script>` trong tiêu đề tin tức / bình luận không thực thi khi hiển thị
- Priority: P1 · Tech: EG · Coverage: AUDIT-BU-PHU (`K-02`)
- Ref: Checklist Mục 19
- Data: `<script>alert('xss')</script> QA-AUTOTEST`
- Steps:
  1. Thử nhập payload XSS vào ô tìm kiếm / bình luận / tiêu đề bài nháp `QA-AUTOTEST`
  2. Xem lại trên Admin và Public
- Expected: Payload bị escape/sanitize hoàn toàn, không chạy script

#### CMS_20 — [Ngôn ngữ & UX] Rà soát các màn Quản trị Nội dung không lộ key chưa dịch / lẫn tiếng Anh
- Priority: P2 · Tech: CL · Coverage: AUDIT-BU-PHU (`site-audit` Luồng A)
- Ref: Checklist Mục 23
- Data: Các màn `/Admin/TinTuc`, `CommentAdmin`, `VanBan`, `HoiDap`, `TrangChu/GioiThieu`, `ThongTinCong`
- Steps:
  1. Mở lần lượt 6 màn quản trị nội dung với giao diện tiếng Việt
  2. Rà soát nhãn nút, thông báo, cột bảng, tiêu đề
- Expected: Toàn bộ giao diện hiển thị tiếng Việt nhất quán, không lộ key tài nguyên hay chuỗi tiếng Anh lẫn lộn

---

### Sheet `Cong-khai-va-UI` (bổ sung 6 TC: `UI_09` → `UI_14`)

#### UI_09 — [Tìm kiếm chung] Tìm kiếm `/tim-kiem` trả về đúng kết quả khớp với `/tin-tuc`
- Priority: P0 · Tech: EP · Coverage: Search (`L-26`)
- Ref: `/tim-kiem`, `/tin-tuc`
- Data: Từ khóa có thật trong bài viết trên `denkycung` (vd `"Kỳ Cùng"`, `"lễ hội"`)
- Steps:
  1. Bấm biểu tượng tìm kiếm trên header (hoặc mở `/tim-kiem`), nhập từ khóa có trong bài viết → Enter
  2. Đối chiếu số kết quả với ô tìm kiếm trong `/tin-tuc`
- Expected: Trả về đầy đủ các bài viết/di tích chứa từ khóa (không hiện «Không tìm thấy nội dung phù hợp» khi dữ liệu có thật)

#### UI_10 — [Danh bạ & Bản đồ di tích] Mở `/di-tich` và `/ban-do` hiển thị dữ liệu di tích hợp lệ
- Priority: P1 · Tech: EP · Coverage: Functional (`L-32`)
- Ref: `/di-tich`, `/ban-do`
- Data: Trang `/di-tich` và `/ban-do` trên `denkycung`
- Steps:
  1. Mở `/di-tich` → kiểm tra danh sách và ô tìm kiếm
  2. Mở `/ban-do` và khối Bản đồ cuối trang chủ `/`
- Expected: Hiển thị thông tin di tích Đền Kỳ Cùng và vị trí trên bản đồ (hoặc ẩn menu nếu chưa kích hoạt dữ liệu)

#### UI_11 — [Liên hệ & Header] Trang `/lien-he` hiển thị SĐT, Email; link header dùng đúng `tel:` / `mailto:`
- Priority: P2 · Tech: CL · Coverage: UI / Functional (`L-34`)
- Ref: `/lien-he`
- Data: Thanh top-bar và trang `/lien-he`
- Steps:
  1. Kiểm tra thuộc tính `href` của link Số điện thoại / Email trên header
  2. Mở `/lien-he` kiểm tra thông tin SĐT, Email, kênh kết nối
- Expected: Link header dẫn đúng `tel:`/`mailto:`; trang Liên hệ có đầy đủ thông tin thật (không để trống «Đang cập nhật» khi đã cấu hình ở Admin)

#### UI_12 — [Trang lỗi 404] Truy cập URL không tồn tại hiển thị trang 404 thân thiện theo theme
- Priority: P1 · Tech: EP · Coverage: AUDIT-BU-PHU (`L-36`, `site-audit`)
- Ref: `/trang-khong-ton-tai-qa`
- Data: URL `https://congduclangson.ddns.net/denkycung/trang-khong-ton-tai-qa`
- Steps:
  1. Truy cập URL không tồn tại trên desktop và mobile
- Expected: Trả HTTP 404 kèm giao diện thân thiện theo theme, có nút quay về Trang chủ (không trả trang trắng 0 byte)

#### UI_13 — [Công đức trực tuyến] Validate client & server cho SĐT, Email, Số tiền, độ dài tên và CAPTCHA trên `/cong-duc`
- Priority: P0 · Tech: EP / BVA · Coverage: Validation / Security (`L-30`)
- Ref: `/cong-duc` · Checklist Mục 2.3, 2.4, 2.6
- Data: SĐT `abc`, Email `khong-phai-email`, Số tiền `99999999999999`, Tên 600 ký tự chứa `<b>test</b>`
- Steps:
  1. Mở `/cong-duc`
  2. Nhập lần lượt dữ liệu sai định dạng/quá biên trên → bấm «Tạo mã QR công đức»
- Expected: Chặn gửi ngay phía client và server, báo lỗi tiếng Việt rõ ràng tại từng trường; có cơ chế chống spam/captcha cho form công khai

#### UI_14 — [Công đức trực tuyến] Không lặp tiêu đề và đồng nhất bộ mức tiền gợi ý giữa Trang chủ và `/cong-duc`
- Priority: P2 · Tech: CL · Coverage: UI consistency (`L-45`)
- Ref: `/`, `/cong-duc` · Checklist Mục 23
- Data: Khối Phát tâm công đức trên `/` và trang `/cong-duc`
- Steps:
  1. Đối chiếu số lượng tiêu đề «Công đức trực tuyến» trên `/cong-duc`
  2. Đối chiếu các nút mức tiền gợi ý giữa `/` và `/cong-duc`
- Expected: Chỉ hiển thị 1 tiêu đề duy nhất; bộ mức tiền gợi ý đồng nhất giữa trang chủ và `/cong-duc`

---

### Sheet `Tiep-nhan-CTV` (bổ sung 1 TC: `TN_CTV_32`)

#### TN_CTV_32 — [Chọn điểm tiếp nhận] «Phiên làm việc của bạn» hiển thị đúng múi giờ Việt Nam (UTC+7)
- Priority: P1 · Tech: CL · Coverage: Timezone (`L-49`, ADO #9135)
- Ref: `/tiep-nhan-cong-duc`
- Data: Tài khoản `host_admin` đăng nhập mở `/tiep-nhan-cong-duc`
- Steps:
  1. Mở `/tiep-nhan-cong-duc`
  2. Quan sát thời gian hiển thị tại mục «Phiên làm việc của bạn» và đối chiếu với đồng hồ Việt Nam (UTC+7)
- Expected: Thời gian phiên làm việc hiển thị đúng giờ Việt Nam (UTC+7), không bị lệch 7 tiếng so với thực tế

---

### Sheet `Phan-quyen-Va-Audit` (14 TC: `PQA_01` → `PQA_14`)

#### PQA_01 — [Người dùng] Mở `/Admin/Users/Index`, tìm kiếm và lọc theo vai trò / trạng thái
- Priority: P0 · Tech: EP · Coverage: Search / Filter
- Ref: `/Admin/Users/Index`
- Data: Bộ lọc `Tìm kiếm`, `Options.SelectedRole`, `Options.Filter`, `Options.Order`
- Steps:
  1. Mở `/Admin/Users/Index`
  2. Tìm kiếm theo tên tài khoản và lọc theo từng vai trò (`Administrator`, `QuanLyCongDuc`, `KeToan`, `CongTacVien`…)
- Expected: Danh sách người dùng lọc chính xác theo tiêu chí, không lỗi 500

#### PQA_02 — [Người dùng] Tạo mới, Sửa và Xóa tài khoản test (`QA-AUTOTEST`)
- Priority: P0 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Users/Create`
- Data: Username `qa_autotest_user`, email `qa-autotest@example.invalid`, gán 1 vai trò (xóa sạch sau test)
- Steps:
  1. Bấm `Thêm người dùng` → nhập thông tin hợp lệ + gán vai trò `CongTacVien` → Lưu
  2. Tìm lại tài khoản vừa tạo, sửa vai trò → Lưu
  3. Xóa tài khoản `qa_autotest_user` để dọn dữ liệu
- Expected: Tạo, cập nhật và xóa tài khoản thành công; sau khi xóa không còn tìm thấy trên danh sách

#### PQA_03 — [Vai trò] Hiển thị đầy đủ các vai trò nghiệp vụ và xem chi tiết quyền từng vai trò
- Priority: P1 · Tech: EP · Coverage: Happy path
- Ref: `/Admin/Roles/Index`
- Data: 8 vai trò nghiệp vụ quan sát được (`Administrator`, `QuanLyCongDuc`, `KeToan`, `CongTacVien`, `GiamSatTinh`, `QuanLyBanVe`, `KeToanBanVe`, `NhanVienBanVe`)
- Steps:
  1. Mở `/Admin/Roles/Index`
  2. Kiểm tra danh sách vai trò và mở `Sửa` xem bảng quyền của `QuanLyCongDuc`, `KeToan`, `CongTacVien`, `GiamSatTinh`
- Expected: Hiển thị đủ danh sách vai trò, mở màn cấu hình quyền HTTP 200 không lỗi

#### PQA_04 — [Vai trò] Clone vai trò (`QA-AUTOTEST`) và xóa vai trò vừa clone
- Priority: P2 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Roles/Clone/...`
- Data: Clone vai trò `CongTacVien` thành `QA-AUTOTEST-Role` (xóa sau test)
- Steps:
  1. Bấm `Clone` trên vai trò `CongTacVien`, đặt tên `QA-AUTOTEST-Role` → Lưu
  2. Kiểm tra vai trò mới xuất hiện → bấm `Xóa` để dọn dữ liệu
- Expected: Clone và xóa vai trò thành công, không ảnh hưởng vai trò gốc

#### PQA_05 — [Phân quyền ngoài UI] Chưa đăng nhập truy cập trực tiếp các route `/Admin/Merit/CongDuc/*` bị chặn
- Priority: P0 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: `/Admin/Merit/CongDuc/CongDuc`, `/Thu`, `/Chi`, `/XoaDuLieu`, `/Admin/PaymentEvents`
- Data: Trình duyệt ẩn danh (chưa đăng nhập, không cookie)
- Steps:
  1. Mở trực tiếp các URL Admin trên bằng cửa sổ ẩn danh hoặc gọi HTTP GET không cookie
- Expected: Chuyển hướng về trang `/Login` (302) hoặc trả 401/403; tuyệt đối không trả 200 kèm dữ liệu quản trị

#### PQA_06 — [Phân quyền ngoài UI] Role `CongTacVien` không truy cập được màn quản trị nhạy cảm (`XoaDuLieu`, `KyTaiChinh`, `Users`)
- Priority: P0 · Tech: DT · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3 · `[PENDING Q-CONGDUC-04]`)
- Ref: `/Admin/Merit/CongDuc/XoaDuLieu`, `/KyTaiChinh`, `/Admin/Users/Index`
- Data: Tài khoản role `CongTacVien` (chờ chốt ma trận quyền Q-CONGDUC-04; có thể tạo tạm `qa_autotest_ctv` rồi xóa)
- Steps:
  1. Đăng nhập tài khoản role `CongTacVien`
  2. Truy cập trực tiếp URL `/Admin/Merit/CongDuc/XoaDuLieu`, `/KyTaiChinh`, `/Admin/Users/Index`
- Expected: Bị từ chối truy cập (HTTP 403 / Access Denied), không thực hiện được thao tác xóa dữ liệu hay quản trị user

#### PQA_07 — [Phân quyền ngoài UI] Role `GiamSatTinh` chỉ xem báo cáo, không sửa/xóa phiếu Thu–Chi
- Priority: P1 · Tech: DT · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3 · `[PENDING Q-CONGDUC-04]`)
- Ref: `/Admin/Merit/CongDuc/BaoCao`, `/Thu`, `/Chi`
- Data: Tài khoản role `GiamSatTinh` (chờ chốt ma trận quyền Q-CONGDUC-04)
- Steps:
  1. Đăng nhập role `GiamSatTinh`
  2. Mở Báo cáo tài chính và thử truy cập/gọi POST sửa hoặc xóa trên `/Thu`, `/Chi`
- Expected: Xem được báo cáo theo quyền giám sát; mọi thao tác ghi/xóa bị trả 403

#### PQA_08 — [Vòng đời session] Đăng xuất / đổi mật khẩu / khóa tài khoản thu hồi phiên cũ ngay lập tức
- Priority: P0 · Tech: ST · Coverage: AUDIT-BU-PHU (`security-audit` Phần 2, `L-24`)
- Ref: `/Login`, `/Admin/Users/Index`
- Data: Tài khoản `qa_autotest_user` đăng nhập trên 2 tab/trình duyệt
- Steps:
  1. Đăng nhập `qa_autotest_user` ở 2 phiên, lưu cookie phiên 1
  2. Đăng xuất (hoặc admin khóa tài khoản) → dùng lại cookie phiên 1 gọi `/Admin/Merit/CongDuc/Dashboard`
- Expected: Phiên cũ bị từ chối ngay (302 Login hoặc 401), không còn truy cập được dữ liệu

#### PQA_09 — [Responsive iPad 1024px] Bảng danh sách 6 màn Quản trị không cắt nút thao tác, không đè tiêu đề cột
- Priority: P1 · Tech: CL · Coverage: AUDIT-BU-PHU (`responsive-audit`, `L-59`, `L-61`, `L-64`)
- Ref: `Thu`, `Chi`, `DiemTiepNhan`, `BangVang`, `HienVat`, `ContentItems`
- Data: Viewport iPad Pro 13 dọc (`1024×1366`)
- Steps:
  1. Mở lần lượt 6 màn trên ở viewport `1024×1366`
  2. Kiểm tra các nút cuối dòng (`Xóa`, `Duyệt`, `Mở khóa`, `Sao chép liên kết`), tiêu đề cột và badge metadata
- Expected: Toàn bộ nút hiển thị đầy đủ và bấm được (hoặc bảng có cuộn ngang trong khung); tiêu đề cột và badge không đè/cắt chữ

#### PQA_10 — [Responsive Tablet 800px] Thanh menu chính Public không bị xuống 2 dòng lệch bố cục
- Priority: P2 · Tech: CL · Coverage: AUDIT-BU-PHU (`responsive-audit`, `L-37`)
- Ref: Trang chủ `/` và các trang Public
- Data: Viewport Tablet dọc (`800×1280`)
- Steps:
  1. Mở trang chủ `/` ở kích thước `800×1280`
  2. Quan sát thanh điều hướng trên cùng
- Expected: Menu nằm gọn 1 dòng hoặc tự chuyển sang nút hamburger gọn gàng, không rớt 2 dòng căn lệch

#### PQA_11 — [Responsive Mobile 360px] Header Admin hiển thị và bấm được nút tài khoản (Đăng xuất); tap target ≥ 24px
- Priority: P0 · Tech: CL · Coverage: AUDIT-BU-PHU (`responsive-audit`, `L-38`, `L-62`)
- Ref: `/Admin/Merit/CongDuc/Dashboard` và trang Public
- Data: Viewport Android `360×740` và iPhone `390×844`
- Steps:
  1. Mở `/Admin/Merit/CongDuc/Dashboard` ở `360×740` → quan sát góc phải thanh header trên cùng
  2. Kiểm tra khả năng bấm nút tài khoản để đăng xuất và kích thước vùng chạm các link chính trên mobile
- Expected: Nút tài khoản hiển thị đầy đủ trong màn hình `360px` và bấm đăng xuất được; vùng chạm các link đạt tối thiểu ≥ 24px

#### PQA_12 — [Hạ tầng / HTTPS] Truy cập `http://` tự chuyển hướng 301/308 sang `https://`, không trả 502
- Priority: P0 · Tech: EP · Coverage: AUDIT-BU-PHU (`security-audit`, `L-27`)
- Ref: `http://congduclangson.ddns.net/denkycung/`
- Data: Request HTTP (không có `s`) tới domain dự án
- Steps:
  1. Gửi yêu cầu `GET http://congduclangson.ddns.net/denkycung/`
- Expected: Trả HTTP 301/308 chuyển hướng sang `https://congduclangson.ddns.net/denkycung/`, không trả 502 Bad Gateway

#### PQA_13 — [Bảo mật HTTP] Security headers đầy đủ (chống clickjacking iframe) và cookie có cờ `Secure`
- Priority: P1 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit`, `L-31`, `L-41`, `L-42`)
- Ref: `/`, `/cong-duc`, `/Login`
- Data: Response headers và thử nhúng `/` hoặc `/cong-duc` vào `<iframe>` khác nguồn
- Steps:
  1. Kiểm tra HTTP response headers của `/`, `/cong-duc`, `/Login`
  2. Kiểm tra cờ `Set-Cookie` (`Secure; HttpOnly; SameSite`) và thử nhúng vào `<iframe>` từ origin khác
- Expected: Có `Content-Security-Policy` (`frame-ancestors`), `X-Frame-Options`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`; cookie antiforgery/session có cờ `Secure`; trình duyệt chặn nhúng iframe

#### PQA_14 — [Hiệu năng tải lạnh] Ghi nhận TTFB và thời gian tải trang chính (Public & Admin Dashboard)
- Priority: P2 · Tech: EP · Coverage: AUDIT-BU-PHU (`fe-perf-audit`, `L-40` · `[PENDING Q&A ngưỡng]`)
- Ref: `/`, `/cong-duc`, `/bang-vang`, `/Admin/Merit/CongDuc/Dashboard`
- Data: Trình duyệt xóa cache (tải lạnh), đo 3 lần lấy trung vị
- Steps:
  1. Mở lần lượt `/`, `/cong-duc`, `/bang-vang`, `/Admin/Merit/CongDuc/Dashboard` ở trạng thái không cache
  2. Ghi nhận TTFB, thời gian tải hoàn tất (load), tổng dung lượng tải và kích thước ảnh lớn nhất
- Expected: Ghi nhận số liệu thực đo (OBSERVATION — không tự đặt ngưỡng PASS/FAIL khi spec chưa chốt SLA)


---

## prototype-20261208/tc_cong_thong_tin_admin_20261210.md

## Test cases bổ sung — Tab «Cổng thông tin» trong Quản trị (`denkycung`, 2026-12-10)

> Bổ sung toàn bộ các chức năng trong tab **Cổng thông tin** (`button.merit-domain__btn`) trên `https://congduclangson.ddns.net/denkycung/Admin` chưa có testcase ở đợt trước.
> **Giữ nguyên 233 TC hiện có** trong `testcase_CongDuc.xlsx`. **Thêm mới: 46 TC** (2 sheet: `CTT-BienTap-NhuanBut` 24 TC, `CTT-HeThong-CaiDat` 22 TC) → tổng **279 TC hoạt động**.

---

### Sheet `CTT-BienTap-NhuanBut` (24 TC: `CTT_01` → `CTT_24`)

#### CTT_01 — [NỘI DUNG · Các mục Nội dung] Mở danh sách, lọc theo loại nội dung, trạng thái và từ khóa
- Priority: P0 · Tech: EP · Coverage: Search / Filter
- Ref: `/Admin/Contents/ContentItems`
- Data: Bộ lọc loại nội dung, trạng thái (Đã phát hành / Bản nháp / Tất cả), từ khóa tìm kiếm
- Steps:
  1. Trong Quản trị, chuyển sang tab **Cổng thông tin** → mở **NỘI DUNG → Các mục Nội dung**
  2. Lọc theo loại nội dung, trạng thái và nhập từ khóa tìm kiếm
- Expected: Trang mở HTTP 200, hiển thị đúng danh sách mục nội dung khớp bộ lọc, không lỗi 500/JS

#### CTT_02 — [NỘI DUNG · Các mục Nội dung] Tạo mới, Sửa, Phát hành và Xóa mục nội dung (`QA-AUTOTEST`)
- Priority: P0 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Contents/ContentItems`
- Data: Tiêu đề `QA-AUTOTEST Noi dung` (xóa sạch sau test)
- Steps:
  1. Bấm nút Tạo mới một loại nội dung → nhập `QA-AUTOTEST Noi dung` → Lưu nháp / Phát hành
  2. Mở Sửa đổi tiêu đề → Lưu
  3. Xóa mục nội dung `QA-AUTOTEST` để dọn dữ liệu
- Expected: Tạo, Sửa, Phát hành và Xóa thành công; sau khi xóa không còn trên danh sách

#### CTT_03 — [NỘI DUNG · Menu] Xem danh sách Menu và kiểm tra đồng bộ thanh điều hướng Public
- Priority: P0 · Tech: EP · Coverage: Cross-module
- Ref: `/Admin/Contents/ContentItems/Menu`
- Data: Menu chính của Cổng Đền Kỳ Cùng
- Steps:
  1. Mở **NỘI DUNG → Menu**
  2. Mở xem/sửa cấu trúc Menu hiện tại và đối chiếu các mục hiển thị trên thanh điều hướng trang chủ `/`
- Expected: Trang mở HTTP 200, cấu trúc các mục Menu khớp với thanh điều hướng ngoài Public

#### CTT_04 — [NỘI DUNG · Menu] Thêm mục menu tạm (`QA-AUTOTEST`), lưu và xóa hoàn nguyên
- Priority: P1 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Contents/ContentItems/Menu`
- Data: Mục menu `QA-AUTOTEST Menu` trỏ tới `/denkycung/` (xóa ngay sau khi kiểm tra)
- Steps:
  1. Mở sửa Menu chính → thêm mục `QA-AUTOTEST Menu` → Lưu/Phát hành
  2. Mở trang chủ `/` kiểm tra mục mới xuất hiện
  3. Quay lại Admin xóa mục `QA-AUTOTEST Menu` và Lưu lại
- Expected: Thêm và gỡ mục menu phản ánh chính xác ra Public, không vỡ layout menu

#### CTT_05 — [QUẢN LÝ NỘI DUNG · Quảng cáo] Mở danh sách, tạo mới, sửa và xóa Quảng cáo (`QA-AUTOTEST`)
- Priority: P1 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Contents/ContentItems/Advertisement`
- Data: Tên quảng cáo `QA-AUTOTEST Banner` (xóa sau test)
- Steps:
  1. Mở **QUẢN LÝ NỘI DUNG → Quảng cáo**
  2. Tạo mới quảng cáo `QA-AUTOTEST Banner` → Lưu nháp
  3. Sửa thông tin rồi Xóa bản ghi `QA-AUTOTEST`
- Expected: Trang mở HTTP 200; Tạo/Sửa/Xóa hoạt động trọn vẹn, không lỗi 500

#### CTT_06 — [QUẢN LÝ NỘI DUNG · Chiến dịch] Mở danh sách, tạo mới, sửa và xóa Chiến dịch (`QA-AUTOTEST`)
- Priority: P1 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Contents/ContentItems/AdvertisingCampaign`
- Data: Tên chiến dịch `QA-AUTOTEST Chien dich` (xóa sau test)
- Steps:
  1. Mở **QUẢN LÝ NỘI DUNG → Chiến dịch**
  2. Tạo mới chiến dịch `QA-AUTOTEST Chien dich` → Lưu nháp
  3. Sửa thông tin rồi Xóa bản ghi `QA-AUTOTEST`
- Expected: Trang mở HTTP 200; Tạo/Sửa/Xóa hoạt động trọn vẹn, không lỗi 500

#### CTT_07 — [CÔNG CỤ NỘI DUNG · Quy trình biên tập] Mở màn cấu hình Quy trình biên tập
- Priority: P0 · Tech: EP · Coverage: Happy path
- Ref: `/Admin/BienTap/QuyTrinh`
- Data: Tài khoản `host_admin`
- Steps:
  1. Mở **CÔNG CỤ NỘI DUNG → Quy trình biên tập** (`/Admin/BienTap/QuyTrinh`)
  2. Quan sát các bước/trạng thái biên tập và cấu hình vai trò duyệt
- Expected: Trang mở HTTP 200, hiển thị rõ các bước quy trình biên tập, không lỗi JS/500

#### CTT_08 — [CÔNG CỤ NỘI DUNG · Quy trình biên tập] Tạo mới / chỉnh sửa bước quy trình biên tập (`QA-AUTOTEST`) và dọn sau test
- Priority: P1 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/BienTap/QuyTrinh`
- Data: Quy trình/bước `QA-AUTOTEST Quy trinh` (xóa hoặc hoàn nguyên sau test)
- Steps:
  1. Thử thêm mới hoặc chỉnh sửa quy trình biên tập `QA-AUTOTEST` → Lưu
  2. Validate trường hợp bỏ trống tên quy trình
  3. Xóa/hoàn nguyên dữ liệu test
- Expected: Chặn lưu khi thiếu trường bắt buộc; lưu và xóa/hoàn nguyên thành công

#### CTT_09 — [CÔNG CỤ NỘI DUNG · Danh sách biên tập] Mở danh sách, lọc theo trạng thái biên tập và từ khóa
- Priority: P0 · Tech: EP · Coverage: Search / Filter
- Ref: `/Admin/BienTap/DanhSach`
- Data: Bộ lọc trạng thái biên tập, chuyên mục, từ khóa
- Steps:
  1. Mở **CÔNG CỤ NỘI DUNG → Danh sách biên tập** (`/Admin/BienTap/DanhSach`)
  2. Thử lọc theo từng trạng thái biên tập và từ khóa → bấm Lọc
- Expected: Hiển thị đúng danh sách bài chờ biên tập / đã duyệt / trả lại khớp bộ lọc, không lỗi 500

#### CTT_10 — [CÔNG CỤ NỘI DUNG · Danh sách biên tập] Chuyển trạng thái bài viết (Gửi duyệt / Duyệt / Trả lại) trên bài `QA-AUTOTEST`
- Priority: P0 · Tech: ST · Coverage: Workflow (`R-38`)
- Ref: `/Admin/BienTap/DanhSach`
- Data: Bài viết nháp `QA-AUTOTEST Bai bien tap` (xóa sau test)
- Steps:
  1. Tạo bài viết nháp `QA-AUTOTEST Bai bien tap` ở `/Admin/TinTuc/Tao`
  2. Mở `/Admin/BienTap/DanhSach`, thực hiện chuyển trạng thái (Gửi duyệt → Duyệt hoặc Trả lại)
  3. Xác nhận trạng thái bài cập nhật đúng rồi xóa bài test
- Expected: Luồng chuyển trạng thái biên tập hoạt động đúng quy định, lịch sử/trạng thái đồng bộ sang `/Admin/TinTuc`

#### CTT_11 — [NHUẬN BÚT · Nhuận bút bài viết] Mở danh sách và lọc nhuận bút theo bài viết / thời gian / trạng thái
- Priority: P0 · Tech: EP · Coverage: Search / Filter
- Ref: `/Admin/NhuanBut/BaiViet`
- Data: Bộ lọc trên màn `/Admin/NhuanBut/BaiViet`
- Steps:
  1. Mở **CÔNG CỤ NỘI DUNG → Nhuận bút bài viết**
  2. Thử lọc theo từ khóa, khoảng thời gian, trạng thái thanh toán/chấm nhuận bút
- Expected: Trang mở HTTP 200, lọc đúng danh sách nhuận bút bài viết, không lỗi 500

#### CTT_12 — [NHUẬN BÚT · Nhuận bút bài viết] Chấm / cập nhật nhuận bút và kiểm tra tính toán tổng tiền
- Priority: P1 · Tech: DT · Coverage: Calculation
- Ref: `/Admin/NhuanBut/BaiViet`
- Data: Bài viết test `QA-AUTOTEST` + đơn giá nhuận bút hiện có
- Steps:
  1. Chọn bài viết test `QA-AUTOTEST`, chấm/cập nhật mức nhuận bút theo đơn giá
  2. Kiểm tra tổng tiền nhuận bút hiển thị (và nút Xuất Excel nếu có)
- Expected: Tính đúng tổng tiền nhuận bút, lưu bền vững sau F5, không lỗi định dạng tiền tệ

#### CTT_13 — [NHUẬN BÚT · Cộng tác viên] Mở danh sách, tìm kiếm và Thêm/Sửa/Xóa Cộng tác viên (`QA-AUTOTEST`)
- Priority: P0 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/NhuanBut/CongTacVien`
- Data: Họ tên `QA-AUTOTEST CTV 01`, SĐT/Email hợp lệ (xóa sau test)
- Steps:
  1. Mở **CÔNG CỤ NỘI DUNG → Cộng tác viên** (`/Admin/NhuanBut/CongTacVien`)
  2. Thêm mới CTV `QA-AUTOTEST CTV 01` → tìm kiếm → Sửa → Xóa
- Expected: CRUD Cộng tác viên hoạt động đầy đủ, không lỗi 500

#### CTT_14 — [NHUẬN BÚT · Cộng tác viên] Validate bỏ trống trường bắt buộc và sai định dạng Email / SĐT
- Priority: P1 · Tech: CL · Coverage: Validation
- Ref: `/Admin/NhuanBut/CongTacVien` · Checklist Mục 2.3 & 2.4
- Data: Bỏ trống họ tên; SĐT `abc`, Email `khong-phai-email`
- Steps:
  1. Mở form thêm Cộng tác viên → bỏ trống trường bắt buộc hoặc nhập sai SĐT/Email → Lưu
- Expected: Chặn lưu và báo lỗi tiếng Việt rõ ràng tại từng trường

#### CTT_15 — [NHUẬN BÚT · Đơn giá nhuận bút] Mở danh sách và Thêm/Sửa/Xóa Đơn giá (`QA-AUTOTEST`)
- Priority: P0 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/NhuanBut/DonGia`
- Data: Tên đơn giá `QA-AUTOTEST Don gia`, mức tiền `100000` (xóa sau test)
- Steps:
  1. Mở **CÔNG CỤ NỘI DUNG → Đơn giá nhuận bút** (`/Admin/NhuanBut/DonGia`)
  2. Thêm mới `QA-AUTOTEST Don gia` → Sửa mức tiền → Xóa
- Expected: Tạo, sửa, xóa đơn giá thành công; hiển thị đúng định dạng số tiền

#### CTT_16 — [NHUẬN BÚT · Đơn giá nhuận bút] Validate mức đơn giá `<= 0` hoặc nhập chữ
- Priority: P1 · Tech: BVA · Coverage: Validation
- Ref: `/Admin/NhuanBut/DonGia` · Checklist Mục 2.6
- Data: Giá trị `0`, `-10000`, `abc`
- Steps:
  1. Mở form thêm/sửa Đơn giá nhuận bút → nhập `0`, `-10000`, `abc` → bấm Lưu
- Expected: Chặn lưu giá trị không hợp lệ, hiển thị thông báo lỗi tiếng Việt

#### CTT_17 — [NHUẬN BÚT · Vai trò nhuận bút] Mở danh sách và Thêm/Sửa/Xóa Vai trò nhuận bút (`QA-AUTOTEST`)
- Priority: P1 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/NhuanBut/VaiTro`
- Data: Tên vai trò `QA-AUTOTEST Bien tap vien` (xóa sau test)
- Steps:
  1. Mở **CÔNG CỤ NỘI DUNG → Vai trò nhuận bút** (`/Admin/NhuanBut/VaiTro`)
  2. Thêm mới vai trò `QA-AUTOTEST Bien tap vien` → Sửa → Xóa
- Expected: Tạo, sửa, xóa vai trò nhuận bút thành công, không lỗi 500

#### CTT_18 — [NHUẬN BÚT · Vai trò nhuận bút] Validate bỏ trống tên vai trò hoặc trùng tên
- Priority: P2 · Tech: CL · Coverage: Validation
- Ref: `/Admin/NhuanBut/VaiTro`
- Data: Tên rỗng và tên trùng vai trò đã có
- Steps:
  1. Thử lưu vai trò nhuận bút khi để trống tên hoặc nhập trùng tên đã tồn tại
- Expected: Chặn lưu và báo lỗi rõ ràng bằng tiếng Việt

#### CTT_19 — [ĐỒNG BỘ · Đồng bộ nội dung] Mở màn Đồng bộ nội dung và lọc danh sách
- Priority: P1 · Tech: EP · Coverage: Happy path / Filter
- Ref: `/Admin/DongBo/NoiDung`
- Data: Bộ lọc trên `/Admin/DongBo/NoiDung`
- Steps:
  1. Mở **CÔNG CỤ NỘI DUNG → Đồng bộ nội dung** (`/Admin/DongBo/NoiDung`)
  2. Kiểm tra danh sách nguồn/bài đồng bộ và thử các bộ lọc hiển thị
- Expected: Trang mở HTTP 200, hiển thị danh sách hoặc trạng thái đồng bộ rõ ràng, không lỗi 500

#### CTT_20 — [ĐỒNG BỘ · Đồng bộ nội dung] Kiểm tra thao tác đồng bộ / xem chi tiết bản ghi đồng bộ
- Priority: P1 · Tech: EP · Coverage: Functional
- Ref: `/Admin/DongBo/NoiDung`
- Data: Bản ghi/cấu hình đồng bộ hiện có trên UAT
- Steps:
  1. Quan sát trạng thái đồng bộ gần nhất và mở xem chi tiết 1 bản ghi (nếu có)
  2. Kiểm tra không phát sinh lỗi 500 hoặc nhân bản trùng lặp nội dung
- Expected: Xem chi tiết / thao tác hoạt động ổn định, không lỗi server

#### CTT_21 — [ĐƠN VỊ · Nội dung đơn vị cấp dưới] Mở màn và lọc nội dung theo đơn vị / trạng thái / từ khóa
- Priority: P1 · Tech: EP · Coverage: Search / Filter
- Ref: `/Admin/DonVi/NoiDung`
- Data: Bộ lọc đơn vị cấp dưới, trạng thái, từ khóa
- Steps:
  1. Mở **CÔNG CỤ NỘI DUNG → Nội dung đơn vị cấp dưới** (`/Admin/DonVi/NoiDung`)
  2. Lọc theo đơn vị cấp dưới, trạng thái và từ khóa
- Expected: Trang mở HTTP 200, trả đúng danh sách nội dung (hoặc empty state rõ ràng nếu tenant con không có cấp dưới), không lỗi 500

#### CTT_22 — [ĐƠN VỊ · Nội dung đơn vị cấp dưới] Xem chi tiết / thao tác duyệt hoặc lấy bài từ đơn vị cấp dưới (nếu có dữ liệu)
- Priority: P2 · Tech: EP · Coverage: Functional
- Ref: `/Admin/DonVi/NoiDung`
- Data: Bản ghi nội dung từ đơn vị cấp dưới (nếu có)
- Steps:
  1. Mở xem chi tiết 1 bài viết từ danh sách đơn vị cấp dưới
  2. Kiểm tra các nút thao tác (Xem / Duyệt / Sao chép…) hiển thị đúng quyền
- Expected: Mở xem chi tiết thành công, không lỗi 404/500

#### CTT_23 — [Cổng thông tin · Responsive] Kiểm tra hiển thị 1366px và 1024px các màn Biên tập & Nhuận bút
- Priority: P2 · Tech: CL · Coverage: AUDIT-BU-PHU (`responsive-audit`)
- Ref: `BienTap/DanhSach`, `NhuanBut/BaiViet`, `NhuanBut/CongTacVien`, `Contents/ContentItems`
- Data: Viewport Desktop `1366×900` và iPad `1024×1366`
- Steps:
  1. Mở lần lượt các màn danh sách trên ở `1366×900` và `1024×1366`
  2. Kiểm tra tràn bảng ngang, cắt nút thao tác hoặc đè chữ
- Expected: Bảng và các nút thao tác hiển thị đầy đủ, bấm được, không vỡ bố cục

#### CTT_24 — [Cổng thông tin · Phân quyền] Chưa đăng nhập truy cập trực tiếp các URL Biên tập / Nhuận bút / Đồng bộ bị chặn
- Priority: P0 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: `/Admin/BienTap/DanhSach`, `/Admin/NhuanBut/BaiViet`, `/Admin/DongBo/NoiDung`, `/Admin/DonVi/NoiDung`
- Data: Trình duyệt ẩn danh (không cookie)
- Steps:
  1. Truy cập trực tiếp các URL trên khi chưa đăng nhập
- Expected: Chuyển hướng về `/Login` (302) hoặc trả 401/403, không lộ dữ liệu quản trị

---

### Sheet `CTT-HeThong-CaiDat` (22 TC: `HTCD_01` → `HTCD_22`)

#### HTCD_01 — [THIẾT KẾ · Chủ đề] Mở `/Admin/Themes` hiển thị đúng chủ đề đang kích hoạt
- Priority: P1 · Tech: EP · Coverage: Smoke / Display
- Ref: `/Admin/Themes`
- Data: Tài khoản `host_admin` (chỉ xem, không đổi theme làm hỏng UI UAT)
- Steps:
  1. Trong tab **Cổng thông tin**, mở **THIẾT KẾ → Chủ đề** (`/Admin/Themes`)
  2. Kiểm tra danh sách chủ đề và trạng thái chủ đề đang dùng cho Public & Admin
- Expected: Trang mở HTTP 200, hiển thị rõ chủ đề hiện tại, không lỗi 500

#### HTCD_02 — [THIẾT KẾ · Tiện ích] Mở `/Admin/Layers` hiển thị danh sách vùng (zones) và widget
- Priority: P1 · Tech: EP · Coverage: Smoke / Display
- Ref: `/Admin/Layers`
- Data: Màn `/Admin/Layers`
- Steps:
  1. Mở **THIẾT KẾ → Tiện ích** (`/Admin/Layers`)
  2. Kiểm tra danh sách lớp (layers) và các widget theo từng khu vực
- Expected: Trang mở HTTP 200, hiển thị đầy đủ các lớp và widget, không lỗi JS/500

#### HTCD_03 — [THIẾT KẾ · Loại Nội dung & Phần Nội dung] Mở danh sách `ContentTypes` và `ListParts`
- Priority: P1 · Tech: EP · Coverage: Smoke / Display
- Ref: `/Admin/ContentTypes/List`, `/Admin/ContentTypes/ListParts`
- Data: Màn Loại Nội dung & Phần Nội dung (chỉ đọc, không xóa schema hệ thống)
- Steps:
  1. Mở **THIẾT KẾ → Loại Nội dung** → thử lọc/tìm kiếm theo tên loại (vd `NewsArticle`, `Menu`)
  2. Mở **THIẾT KẾ → Phần Nội dung** → thử tìm kiếm theo tên phần
- Expected: Cả 2 trang mở HTTP 200, tìm kiếm hoạt động đúng, không lỗi 500

#### HTCD_04 — [MEDIA · Library] Mở Thư viện phương tiện, tạo thư mục, upload ảnh hợp lệ (`QA-AUTOTEST`) và xóa dọn
- Priority: P0 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Media`
- Data: Thư mục `QA-AUTOTEST-Media`, ảnh `.png`/`.jpg` dung lượng nhỏ (xóa sạch sau test)
- Steps:
  1. Mở **MEDIA → Library** (`/Admin/Media`)
  2. Tạo thư mục `QA-AUTOTEST-Media`, tải lên 1 ảnh hợp lệ, tìm kiếm ảnh vừa tải
  3. Xóa ảnh và thư mục `QA-AUTOTEST-Media` để dọn dữ liệu
- Expected: Tạo thư mục, upload ảnh (xem được thumbnail), tìm kiếm và xóa sạch đều thành công

#### HTCD_05 — [MEDIA · Profiles] Mở `/Admin/MediaProfiles` hiển thị cấu hình kích thước ảnh
- Priority: P2 · Tech: EP · Coverage: Smoke / Display
- Ref: `/Admin/MediaProfiles`
- Data: Màn `/Admin/MediaProfiles`
- Steps:
  1. Mở **MEDIA → Profiles** (`/Admin/MediaProfiles`)
- Expected: Trang mở HTTP 200, hiển thị danh sách Media Profiles, không lỗi 500

#### HTCD_06 — [TÌM KIẾM · Indexes] Mở `/Admin/indexing` kiểm tra trạng thái chỉ mục tìm kiếm
- Priority: P0 · Tech: EP · Coverage: Diagnostic (`L-26`)
- Ref: `/Admin/indexing`
- Data: Chỉ mục tìm kiếm Lucene/Search trên `denkycung`
- Steps:
  1. Mở **TÌM KIẾM → Indexes** (`/Admin/indexing`)
  2. Kiểm tra danh sách chỉ mục tìm kiếm đang cấu hình và số lượng tài liệu đã lập chỉ mục (đối chiếu nguyên nhân `/tim-kiem` trống ở L-26)
- Expected: Trang mở HTTP 200, hiển thị rõ danh sách chỉ mục và thao tác quản trị (Rebuild/Reset chỉ mục)

#### HTCD_07 — [TÌM KIẾM · All Queries] Mở `/Admin/Queries/Index` hiển thị danh sách truy vấn
- Priority: P1 · Tech: EP · Coverage: Smoke / Display
- Ref: `/Admin/Queries/Index`
- Data: Màn `/Admin/Queries/Index`
- Steps:
  1. Mở **TÌM KIẾM → All Queries** (`/Admin/Queries/Index`)
  2. Thử tìm kiếm theo tên truy vấn (nếu có)
- Expected: Trang mở HTTP 200, không lỗi 500/JS

#### HTCD_08 — [TÌM KIẾM · Run Lucene Query] Chạy thử truy vấn Lucene hợp lệ và xử lý cú pháp sai
- Priority: P1 · Tech: EP / EG · Coverage: Functional / Negative
- Ref: `/Admin/Lucene/query`
- Data: Truy vấn hợp lệ `{"query":{"match_all":{}}}` và chuỗi JSON lỗi `{invalid`
- Steps:
  1. Mở **TÌM KIẾM → Run Lucene Query** (`/Admin/Lucene/query`)
  2. Chạy truy vấn `match_all` → kiểm tra kết quả trả về
  3. Nhập JSON sai cú pháp → bấm Chạy
- Expected: Truy vấn hợp lệ trả kết quả JSON rõ ràng; cú pháp sai báo lỗi thân thiện, không sập 500

#### HTCD_09 — [TÌM KIẾM · Thực hiện truy vấn SQL] Chạy truy vấn `SELECT` chỉ đọc và kiểm tra chặn cú pháp lỗi
- Priority: P1 · Tech: EP / EG · Coverage: Functional / Security
- Ref: `/Admin/Queries/Sql/Query`
- Data: Truy vấn chỉ đọc `SELECT 1 AS TestVal` và cú pháp SQL sai `SELECT FROM` (tuyệt đối không chạy DELETE/UPDATE/DROP)
- Steps:
  1. Mở **TÌM KIẾM → Thực hiện truy vấn SQL** (`/Admin/Queries/Sql/Query`)
  2. Chạy `SELECT 1 AS TestVal` → kiểm tra kết quả
  3. Nhập `SELECT FROM` → bấm Chạy
- Expected: Câu `SELECT` chỉ đọc chạy thành công; cú pháp sai báo lỗi rõ ràng, không trả HTTP 500

#### HTCD_10 — [ACCESS CONTROL · OpenId Applications & Scopes] Mở `/Admin/OpenId/Application` và `/Admin/OpenId/Scope`
- Priority: P1 · Tech: EP · Coverage: Smoke / Security
- Ref: `/Admin/OpenId/Application`, `/Admin/OpenId/Scope`
- Data: Danh sách OpenId Applications & Scopes (chỉ xem, không sửa cấu hình thật)
- Steps:
  1. Mở **ACCESS CONTROL → Applications** (`/Admin/OpenId/Application`)
  2. Mở **ACCESS CONTROL → Scopes** (`/Admin/OpenId/Scope`)
- Expected: Cả 2 trang mở HTTP 200, hiển thị đúng danh sách ứng dụng/scope OIDC, không lộ client secret dạng plain text trên danh sách

#### HTCD_11 — [TOOLS · Lịch sử hoạt động] Mở `/Admin/AuditTrail`, lọc theo ngày/người dùng/sự kiện và kiểm tra ghi nhận thao tác
- Priority: P0 · Tech: EP · Coverage: Audit / Logging
- Ref: `/Admin/AuditTrail`
- Data: Bộ lọc thời gian, loại sự kiện, tên người dùng `admin`
- Steps:
  1. Mở **TOOLS → Lịch sử hoạt động** (`/Admin/AuditTrail`)
  2. Lọc theo người dùng và khoảng thời gian → bấm Lọc
  3. Mở xem chi tiết một dòng lịch sử hoạt động
- Expected: Trang mở HTTP 200, ghi nhận đầy đủ các thao tác quản trị (tạo/sửa/xóa/đăng nhập) với thời gian chính xác

#### HTCD_12 — [TOOLS · Tác vụ Chạy nền] Mở `/Admin/BackgroundTasks` kiểm tra danh sách tác vụ nền
- Priority: P1 · Tech: EP · Coverage: Smoke / Display
- Ref: `/Admin/BackgroundTasks`
- Data: Màn `/Admin/BackgroundTasks` (chỉ xem, không tắt tác vụ hệ thống)
- Steps:
  1. Mở **TOOLS → Tác vụ Chạy nền** (`/Admin/BackgroundTasks`)
  2. Kiểm tra danh sách tác vụ, lịch chạy (cron) và trạng thái Bật/Tắt
- Expected: Trang mở HTTP 200, hiển thị rõ danh sách tác vụ nền, không lỗi 500

#### HTCD_13 — [TOOLS · Tính năng & Công thức] Mở `/Admin/Features` và `/Admin/Recipes`
- Priority: P1 · Tech: EP · Coverage: Smoke / Display
- Ref: `/Admin/Features`, `/Admin/Recipes`
- Data: Tìm kiếm tính năng `Merit` / `Payment` trên `/Admin/Features` (tuyệt đối không bấm Tắt/Chạy công thức)
- Steps:
  1. Mở **TOOLS → Tính năng** (`/Admin/Features`) → nhập `Merit` vào ô tìm kiếm
  2. Mở **TOOLS → Công thức** (`/Admin/Recipes`)
- Expected: Cả 2 trang mở HTTP 200; tìm kiếm tính năng lọc đúng các module `Merit.*`, `Portal.Payment` đang bật

#### HTCD_14 — [CÀI ĐẶT · Tổng quát] Mở `/Admin/Settings/general` kiểm tra tên trang, múi giờ (UTC+7) và lưu cấu hình
- Priority: P0 · Tech: EP · Coverage: Configuration (`L-49`, `L-53`)
- Ref: `/Admin/Settings/general`
- Data: Cấu hình chung của tenant `denkycung` (kiểm tra múi giờ `Asia/Ho_Chi_Minh` / UTC+7)
- Steps:
  1. Mở **CÀI ĐẶT → Tổng quát** (`/Admin/Settings/general`)
  2. Kiểm tra Tên trang, Múi giờ mặc định, kích thước trang mặc định
  3. Bấm Lưu (giữ nguyên giá trị hiện tại) kiểm tra không lỗi 500
- Expected: Trang mở HTTP 200, múi giờ đúng Việt Nam (UTC+7), lưu cấu hình thành công

#### HTCD_15 — [CÀI ĐẶT · Ngôn ngữ] Mở `/Admin/Settings/localization` kiểm tra ngôn ngữ mặc định Tiếng Việt (`vi-VN`)
- Priority: P1 · Tech: EP · Coverage: I18N
- Ref: `/Admin/Settings/localization`
- Data: Cấu hình ngôn ngữ tenant `denkycung`
- Steps:
  1. Mở **CÀI ĐẶT → Ngôn ngữ** (`/Admin/Settings/localization`)
  2. Kiểm tra ngôn ngữ mặc định và danh sách ngôn ngữ được hỗ trợ
- Expected: Trang mở HTTP 200, ngôn ngữ mặc định là Tiếng Việt (`vi` / `vi-VN`)

#### HTCD_16 — [CÀI ĐẶT · Người dùng đăng nhập] Mở `/Admin/Settings/userLogin` kiểm tra cấu hình đăng nhập & khóa tài khoản
- Priority: P1 · Tech: EP · Coverage: Security / Config
- Ref: `/Admin/Settings/userLogin`
- Data: Màn `/Admin/Settings/userLogin`
- Steps:
  1. Mở **CÀI ĐẶT → Người dùng đăng nhập** (`/Admin/Settings/userLogin`)
  2. Kiểm tra các tùy chọn bảo mật đăng nhập (cho phép đổi mật khẩu, khóa khi sai nhiều lần…)
- Expected: Trang mở HTTP 200, hiển thị đầy đủ cấu hình đăng nhập, không lỗi 500

#### HTCD_17 — [CÀI ĐẶT · reCaptcha] Mở `/Admin/Settings/recaptcha` kiểm tra cấu hình chống spam
- Priority: P1 · Tech: EP · Coverage: Security (`L-30`)
- Ref: `/Admin/Settings/recaptcha`
- Data: Màn `/Admin/Settings/recaptcha`
- Steps:
  1. Mở **CÀI ĐẶT → reCaptcha** (`/Admin/Settings/recaptcha`)
  2. Kiểm tra trạng thái cấu hình Site Key / Secret Key (đối chiếu với form `/cong-duc` ở L-30)
- Expected: Trang mở HTTP 200, Secret Key được ẩn/mask an toàn, không lỗi 500

#### HTCD_18 — [CÀI ĐẶT · Nội dung trang chủ] Mở `/Admin/Settings/HomepageContent` và kiểm tra đồng bộ ra Public
- Priority: P1 · Tech: EP · Coverage: Cross-module (`L-35`)
- Ref: `/Admin/Settings/HomepageContent`
- Data: Cấu hình nội dung trang chủ trên `denkycung`
- Steps:
  1. Mở **CÀI ĐẶT → Nội dung trang chủ** (`/Admin/Settings/HomepageContent`)
  2. Kiểm tra các trường nội dung/ảnh hero và đối chiếu với trang chủ `/`
- Expected: Trang mở HTTP 200, nội dung cấu hình khớp với hiển thị trên trang chủ `/`

#### HTCD_19 — [CÀI ĐẶT · Site Search] Mở `/Admin/Settings/search` kiểm tra cấu hình tìm kiếm toàn trang
- Priority: P1 · Tech: EP · Coverage: Diagnostic (`L-26`)
- Ref: `/Admin/Settings/search`
- Data: Cấu hình chỉ mục tìm kiếm mặc định
- Steps:
  1. Mở **CÀI ĐẶT → Site Search** (`/Admin/Settings/search`)
  2. Kiểm tra chỉ mục tìm kiếm mặc định đang chọn và các trường tìm kiếm
- Expected: Trang mở HTTP 200, cấu hình chỉ mục tìm kiếm hợp lệ (đối chiếu L-26 `/tim-kiem`)

#### HTCD_20 — [CÀI ĐẶT · Quản trị & Khu vực & Media Options] Smoke mở các màn cài đặt giao diện & lưu trữ
- Priority: P2 · Tech: EP · Coverage: Smoke
- Ref: `/Admin/Settings/admin`, `/Admin/Settings/zones`, `/Admin/Media/Options`, `/Admin/Settings/AuditTrail`
- Data: 4 màn cài đặt trong nhóm CÀI ĐẶT
- Steps:
  1. Lần lượt mở `Quản trị`, `Khu vực`, `Options` (Media), `Lịch sử hoạt động` (Settings)
- Expected: Tất cả 4 trang mở HTTP 200, không lỗi console/500

#### HTCD_21 — [CÀI ĐẶT · Debugging & OpenId Server/Token] Kiểm tra cấu hình bảo mật nâng cao (chỉ đọc)
- Priority: P1 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit`, `L-47`)
- Ref: `/Admin/Settings/debugging`, `/Admin/OpenId/ServerConfiguration`, `/Admin/OpenId/ValidationConfiguration`
- Data: 3 màn cấu hình nâng cao (chỉ kiểm tra, không thay đổi)
- Steps:
  1. Mở `Debugging`, `Authorization Server`, `Token Validation`
  2. Kiểm tra không bật chế độ lộ stack trace lỗi trên môi trường công khai và kiểm tra cấu hình PKCE/OIDC
- Expected: Cả 3 trang mở HTTP 200; cấu hình an toàn theo khuyến nghị bảo mật (đối chiếu L-47)

#### HTCD_22 — [Cổng thông tin · Phân quyền hệ thống] Chưa đăng nhập truy cập trực tiếp các màn Thiết kế / Tools / Cài đặt bị chặn
- Priority: P0 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: `/Admin/Themes`, `/Admin/AuditTrail`, `/Admin/Features`, `/Admin/Settings/general`, `/Admin/Queries/Sql/Query`
- Data: Trình duyệt ẩn danh (không cookie)
- Steps:
  1. Truy cập trực tiếp 5 URL trên khi chưa đăng nhập
- Expected: Tất cả đều chuyển hướng về `/Login` (302) hoặc trả 401/403, tuyệt đối không trả HTTP 200


---

## prototype-20261208/tc_host_20261210.md

## Test cases bổ sung — Site cha (Host) `https://congduclangson.ddns.net/` & `/admin` (2026-12-10)

> Bổ sung **34 TC** cho Site cha (Host) gồm 3 sheet mới:
> - `Host-Landing-Public` (8 TC: `HL_01` → `HL_08`) — Landing page giới thiệu nền tảng (tĩnh)
> - `Host-QuanTri-Tenant` (14 TC: `HT_01` → `HT_14`) — Quản trị Host, phân cấp Tenant, Thông báo hệ thống & Cài đặt nền tảng
> - `Host-ThietBi-IoT` (12 TC: `HIOT_01` → `HIOT_12`) — Quản lý Thiết bị IoT (Inventory, Firmware, Danh mục lệnh, Cấu hình STT/TTS) bao gồm cả UI/CRUD và E2E thiết bị/simulator.

---

### Sheet `Host-Landing-Public` (8 TC: `HL_01` → `HL_08`)

#### HL_01 — [Landing · Hiển thị tổng thể] Mở `https://congduclangson.ddns.net/` tải HTTP 200, đủ 6 mục chính, không lỗi ảnh/JS
- Priority: P0 · Tech: EP · Coverage: Smoke / UI
- Ref: `https://congduclangson.ddns.net/`
- Data: Trình duyệt Desktop `1440×900`
- Steps:
  1. Mở `https://congduclangson.ddns.net/`
  2. Kiểm tra tiêu đề trang («Hệ thống Di tích số»), H1 và đủ 6 khối nội dung (Tính năng, Mô hình 3 cấp, Quy trình 4 bước, Sổ vàng minh họa, Đối tượng phù hợp, Liên hệ tư vấn)
  3. Kiểm tra Console/Network không có lỗi JS và không có ảnh hỏng
- Expected: Trang mở HTTP 200, hiển thị đầy đủ 6 khối nội dung và ảnh nền `heritage-gate.webp`, không lỗi console/404 tài nguyên

#### HL_02 — [Landing · Điều hướng Anchor & Nút cuộn đầu trang] Các link Header/Footer cuộn mượt đúng section và nút `↑` hoạt động
- Priority: P1 · Tech: EP · Coverage: Navigation
- Ref: Header & Footer `/`
- Data: Anchor `#gioi-thieu`, `#tinh-nang`, `#mo-hinh`, `#quy-trinh`, `#lien-he`, `#top`
- Steps:
  1. Lần lượt bấm các mục trên Header (`Giới thiệu`, `Tính năng`, `Mô hình`, `Triển khai`, `Liên hệ tư vấn`) và các nút CTA (`Đăng ký tư vấn`, `Xem demo trực tiếp`)
  2. Cuộn xuống cuối trang, bấm các link trên Footer và bấm nút `↑`
- Expected: Trang cuộn mượt tới đúng section tương ứng; nút `↑` đưa màn hình về đầu trang

#### HL_03 — [Landing · CTA Liên hệ] Nút gọi điện (`tel:0974797999`) và nhắn Zalo (`https://zalo.me/0974797999`) đúng đích
- Priority: P0 · Tech: EP · Coverage: Functional
- Ref: Hero, Khối Liên hệ & Footer `/`
- Data: SĐT `0974 797 999`, Zalo `https://zalo.me/0974797999`
- Steps:
  1. Kiểm tra thuộc tính `href` và thao tác bấm trên các nút `Gọi 0974 797 999`, `Gọi ngay`
  2. Bấm `Nhắn Zalo` và `Zalo hỗ trợ`
- Expected: Link gọi đúng định dạng `tel:0974797999`; link Zalo mở đúng `https://zalo.me/0974797999` ở tab mới/ứng dụng Zalo

#### HL_04 — [Landing · Bộ đếm số liệu Hero] Các số liệu thống kê hiển thị đúng giá trị sau khi load/cuộn (không đứng ở `0`)
- Priority: P1 · Tech: ST · Coverage: UI / Animation
- Ref: Khối thống kê Hero `/`
- Data: 4 chỉ số (Tiếp nhận công đức mọi lúc, Cấp quản lý, Giao dịch có biên nhận điện tử, Sổ sách thủ công)
- Steps:
  1. Mở `https://congduclangson.ddns.net/` và cuộn qua khối số liệu thống kê ở phần giới thiệu
  2. Quan sát giá trị hiển thị của 4 chỉ số
- Expected: Hiệu ứng đếm số (nếu có) chạy mượt tới giá trị mục tiêu, không bị kẹt ở số `0`

#### HL_05 — [Landing · Sổ vàng minh họa] Khối «Mỗi tấm lòng thành đều được ghi nhận» hiển thị đủ danh sách mẫu và đơn vị `VNĐ`
- Priority: P2 · Tech: EP · Coverage: Content / UI
- Ref: Khối Sổ vàng minh họa `/`
- Data: Danh sách minh họa tĩnh trên landing page
- Steps:
  1. Cuộn tới khối «Mỗi tấm lòng thành đều được ghi nhận»
  2. Kiểm tra định dạng tên người công đức, số tiền và đơn vị tiền tệ
- Expected: Hiển thị rõ ràng, căn chỉnh đẹp, định dạng số theo chuẩn Việt Nam và đơn vị `VNĐ`

#### HL_06 — [Landing · Responsive Mobile & Tablet] Hiển thị gọn gàng trên `360×740`, `390×844`, `800×1280`, `1024×1366`
- Priority: P1 · Tech: EP · Coverage: Responsive
- Ref: `https://congduclangson.ddns.net/`
- Data: Viewport `360×740`, `390×844`, `800×1280`, `1024×1366`
- Steps:
  1. Mở `/` lần lượt trên các kích thước màn hình mobile và tablet
  2. Kiểm tra thanh cuộn ngang, menu thu gọn, kích thước chữ và vùng chạm các nút CTA
- Expected: Không tràn ngang (`scrollWidth <= innerWidth`), bố cục co giãn hợp lý, nút gọi/Zalo dễ bấm

#### HL_07 — [Landing · Trang 404 Host] Truy cập đường dẫn không tồn tại trả về HTTP 404 thân thiện, không lộ stacktrace
- Priority: P2 · Tech: EG · Coverage: Error handling
- Ref: `https://congduclangson.ddns.net/khong-ton-tai-qa`
- Data: URL `/khong-ton-tai-qa`
- Steps:
  1. Truy cập `https://congduclangson.ddns.net/khong-ton-tai-qa`
- Expected: Trả HTTP 404, không lộ thông tin hệ thống/stacktrace (khuyến nghị có giao diện 404 thân thiện)

#### HL_08 — [Landing · Bảo mật & SEO cơ bản] Kiểm tra HTTPS, Security Headers và thẻ `<title>` / `<h1>`
- Priority: P2 · Tech: CL · Coverage: Security / SEO
- Ref: `https://congduclangson.ddns.net/`
- Data: Response headers và HTML DOM của `/`
- Steps:
  1. Kiểm tra response headers (HSTS, CSP, X-Frame-Options, X-Content-Type-Options)
  2. Kiểm tra `<title>` và thẻ `<h1>` duy nhất trên trang
- Expected: Chạy qua HTTPS hợp lệ, có đủ security headers theo cấu hình Host, có `<title>` và `<h1>` rõ ràng

---

### Sheet `Host-QuanTri-Tenant` (14 TC: `HT_01` → `HT_14`)

#### HT_01 — [Host Admin · Đăng nhập & Header] Đăng nhập `/admin` bằng `host_admin`, đổi theme Sáng/Tối/Auto, Xem trang web và Đăng xuất
- Priority: P0 · Tech: EP · Coverage: Auth / Header
- Ref: `https://congduclangson.ddns.net/admin`
- Data: Tài khoản `host_admin`
- Steps:
  1. Truy cập `/admin` → chuyển hướng `/Login?ReturnUrl=%2Fadmin` → đăng nhập `host_admin`
  2. Chuyển đổi chế độ Sáng / Tối / Auto trên header
  3. Bấm `Xem trang web` kiểm tra mở `/` → quay lại bấm `Đăng xuất`
- Expected: Đăng nhập thành công vào Dashboard Host; đổi theme mượt; Đăng xuất thoát phiên hoàn toàn

#### HT_02 — [Host Admin · Dropdown Tài khoản] Kiểm tra tên nhãn và liên kết 2 mục Cài đặt tài khoản & Đổi mật khẩu
- Priority: P2 · Tech: CL · Coverage: UI / Copywriting
- Ref: Header Host `/admin`
- Data: Dropdown tài khoản góc trên phải (`/Admin/Users/Edit` và `/Admin/Users/EditPassword/...`)
- Steps:
  1. Mở dropdown tài khoản `admin` góc trên phải
  2. Kiểm tra tên hiển thị và đích điều hướng của từng mục
- Expected: Hai mục phải phân biệt rõ nhãn («Cài đặt tài khoản» và «Đổi mật khẩu» — hiện đang trùng tên «Cài đặt tài khoản» cần theo dõi fix) và mở đúng trang đích HTTP 200

#### HT_03 — [Sơ đồ phân cấp · TenantRegistry] Mở `/Admin/TenantRegistry`, kiểm tra cây phân cấp Hệ thống → Cụm → Di tích
- Priority: P0 · Tech: EP · Coverage: Happy path
- Ref: `/Admin/TenantRegistry`
- Data: Dữ liệu phân cấp hiện có trên UAT
- Steps:
  1. Mở menu **Sơ đồ phân cấp** (`/Admin/TenantRegistry`)
  2. Quan sát cây phân cấp, bấm mở rộng/thu gọn nhánh `Con` và kiểm tra các nút `Thêm người thuê`, `Nhóm người thuê`, `Loại đơn vị`
- Expected: Trang mở HTTP 200, hiển thị đúng cấu trúc phân cấp cha–con giữa Cụm và Di tích, không lỗi JS

#### HT_04 — [Nhóm tenant · Organizations] Xem danh sách, Tạo mới và Chỉnh sửa Nhóm tenant (`QA-AUTOTEST`)
- Priority: P0 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/TenantRegistry/Organizations`
- Data: Tên nhóm `QA-AUTOTEST Nhom cum` (dọn sau test)
- Steps:
  1. Mở **Nhóm tenant** (`/Admin/TenantRegistry/Organizations`)
  2. Bấm `Thêm mới` → thử lưu trống để kiểm tra validate → nhập `QA-AUTOTEST Nhom cum` → Lưu
  3. Bấm `Chỉnh sửa` cập nhật thông tin → Lưu → xóa/dọn bản ghi test
- Expected: Validate trường bắt buộc hoạt động; Tạo, Sửa và dọn Nhóm tenant thành công

#### HT_05 — [Loại tenant · Types] Xem danh sách, Tạo mới Loại đơn vị và kiểm tra nút «Nhập loại Lạng Sơn / Hà Nội»
- Priority: P1 · Tech: EP · Coverage: CRUD / Import
- Ref: `/Admin/TenantRegistry/Types`
- Data: Loại đơn vị `QA-AUTOTEST Loai di tich` (dọn sau test)
- Steps:
  1. Mở **Loại tenant** (`/Admin/TenantRegistry/Types`)
  2. Kiểm tra danh sách loại hiện có và sự hiện diện của nút `Nhập loại Lạng Sơn`, `Nhập loại Hà Nội`
  3. Bấm `Thêm mới` → tạo `QA-AUTOTEST Loai di tich` → Lưu → sửa/xóa dọn dữ liệu test
- Expected: Trang mở HTTP 200; thêm mới/sửa/xóa loại đơn vị thành công, không lỗi 500

#### HT_06 — [Đơn vị · Tenants] Mở `/Admin/Tenants`, lọc theo Category/trạng thái và kiểm tra tenant `denkycung`
- Priority: P0 · Tech: EP · Coverage: Search / Filter
- Ref: `/Admin/Tenants`
- Data: Bộ lọc `Category`, ô tìm kiếm `denkycung`
- Steps:
  1. Mở **Đơn vị** (`/Admin/Tenants`)
  2. Tìm kiếm `denkycung` và thử lọc theo `Category`
- Expected: Hiển thị đúng danh sách các đơn vị/tenant và trạng thái hoạt động (`Running`), không lỗi 500

#### HT_07 — [Đơn vị · Add Tenant] Mở form `Add Tenant`, kiểm tra validate trường bắt buộc (không tạo tenant rác)
- Priority: P1 · Tech: BVA / EP · Coverage: Validation
- Ref: `/Admin/Tenants` → `Add Tenant`
- Data: Để trống các trường bắt buộc hoặc nhập UrlPrefix không hợp lệ
- Steps:
  1. Bấm nút `Add Tenant`
  2. Để trống các trường bắt buộc → bấm Lưu để kiểm tra thông báo lỗi validate
  3. Hủy bỏ (không lưu tenant rác lên UAT)
- Expected: Chặn lưu và báo lỗi validate rõ ràng cho các trường bắt buộc (Tên, UrlPrefix, Recipe...)

#### HT_08 — [Thông báo hệ thống] Mở `/Admin/ThongBaoHeThong`, Tạo mới, Sửa và Xóa thông báo (`QA-AUTOTEST`)
- Priority: P0 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/ThongBaoHeThong`
- Data: Tiêu đề `QA-AUTOTEST Thong bao he thong` (xóa sau test)
- Steps:
  1. Mở **Thông báo hệ thống** (`/Admin/ThongBaoHeThong`)
  2. Bấm `Tạo thông báo` → kiểm tra validate khi bỏ trống → nhập dữ liệu `QA-AUTOTEST` → Lưu
  3. Kiểm tra hiển thị trên danh sách → Sửa → Xóa bản ghi `QA-AUTOTEST`
- Expected: Tạo, Sửa, Xóa thông báo hệ thống thành công, không lỗi 500

#### HT_09 — [Host · Người dùng & Vai trò] Mở `/Admin/Users/Index` và `/Admin/Roles/Index`, kiểm tra tìm kiếm và xem chi tiết
- Priority: P0 · Tech: EP · Coverage: Search / RBAC
- Ref: `/Admin/Users/Index`, `/Admin/Roles/Index`
- Data: Từ khóa `admin`, bộ lọc `Role`
- Steps:
  1. Mở **Người dùng** (`/Admin/Users/Index`) → tìm `admin` và lọc theo `Role`
  2. Mở **Vai trò** (`/Admin/Roles/Index`) → bấm `Edit` 1 vai trò để xem ma trận quyền Host (không sửa quyền `Administrator`)
- Expected: Cả 2 trang mở HTTP 200, tìm kiếm và hiển thị danh sách quyền chính xác

#### HT_10 — [Tính năng · Features] Mở `/Admin/Features`, tìm kiếm và lọc theo `Visibility` / `Status`
- Priority: P1 · Tech: EP · Coverage: Search / Filter
- Ref: `/Admin/Features`
- Data: Bộ lọc `Visibility`, `Status` và từ khóa tìm kiếm
- Steps:
  1. Mở **Tính năng** (`/Admin/Features`)
  2. Tìm kiếm theo từ khóa và lọc theo `Visibility` / `Status` (không bật/tắt bừa tính năng lõi)
- Expected: Danh sách tính năng lọc chính xác, không lỗi JS/500

#### HT_11 — [Công thức · Recipes] Mở `/Admin/Recipes`, kiểm tra danh sách công thức hệ thống
- Priority: P2 · Tech: EP · Coverage: Smoke
- Ref: `/Admin/Recipes`
- Data: Danh sách Recipe cấp Host
- Steps:
  1. Mở **Công thức** (`/Admin/Recipes`)
  2. Kiểm tra danh sách công thức hiển thị đầy đủ tên, mô tả và nút `Run` (chỉ kiểm tra hiển thị, không bấm Run)
- Expected: Trang mở HTTP 200, hiển thị đầy đủ danh sách recipe

#### HT_12 — [Tiêu đề bảo mật · SecurityHeaders] Mở `/Admin/Settings/SecurityHeaders`, kiểm tra danh sách cấu hình và modal sửa
- Priority: P1 · Tech: EP · Coverage: Security Config
- Ref: `/Admin/Settings/SecurityHeaders`
- Data: Danh sách 44 mục cấu hình Security Headers
- Steps:
  1. Mở **Tiêu đề bảo mật** (`/Admin/Settings/SecurityHeaders`)
  2. Bấm `Chỉnh sửa Settings` mở modal → kiểm tra các trường cấu hình → bấm `Đóng` (không làm hỏng cấu hình UAT)
- Expected: Trang mở HTTP 200, hiển thị đủ danh sách cấu hình, modal mở/đóng mượt không lỗi JS

#### HT_13 — [Đăng nhập người dùng · UserLogin] Mở `/Admin/Settings/userLogin`, kiểm tra chính sách đăng nhập Host
- Priority: P1 · Tech: EP · Coverage: Security Config
- Ref: `/Admin/Settings/userLogin`
- Data: Cấu hình đăng nhập người dùng cấp Host
- Steps:
  1. Mở **Đăng nhập người dùng** (`/Admin/Settings/userLogin`)
  2. Bấm `Chỉnh sửa Settings` kiểm tra các tùy chọn đăng nhập → bấm `Đóng`
- Expected: Trang mở HTTP 200, hiển thị đúng cấu hình hiện tại

#### HT_14 — [Cài đặt chung & Đa ngôn ngữ Host] Mở các màn Settings (`/general`, `/admin`, `/localization`, `/debugging`) và kiểm tra nhất quán ngôn ngữ menu
- Priority: P2 · Tech: CL · Coverage: Localization / Config
- Ref: `/Admin/Settings/general`, `/Admin/Settings/admin`, `/Admin/Settings/localization`, `/Admin/Settings/debugging`
- Data: Giao diện Tiếng Việt trên Host `/admin`
- Steps:
  1. Lần lượt mở các màn cài đặt chung, quản trị, ngôn ngữ, debugging
  2. Kiểm tra các mục menu trái có bị lẫn tiếng Anh không (`Inventory`, `Library`, `Profiles`, `Options`, `Debugging`)
- Expected: Các trang cài đặt mở HTTP 200 không lỗi; ghi nhận các nhãn menu còn tiếng Anh để thống nhất Việt hóa

---

### Sheet `Host-ThietBi-IoT` (12 TC: `HIOT_01` → `HIOT_12`)

#### HIOT_01 — [Thiết bị · Inventory] Mở `/Admin/Devices`, kiểm tra 4 thẻ trạng thái và danh sách thiết bị
- Priority: P0 · Tech: EP · Coverage: Smoke / Dashboard
- Ref: `/Admin/Devices`
- Data: 4 thẻ trạng thái: `Tổng thiết bị`, `Trực tuyến` (≤ 6 phút), `Chậm nhịp` (6–15 phút), `Mất kết nối` (> 15 phút hoặc chưa từng)
- Steps:
  1. Mở **Inventory** (`/Admin/Devices`)
  2. Kiểm tra số liệu tổng của 3 trạng thái (`Trực tuyến` + `Chậm nhịp` + `Mất kết nối`) khớp với `Tổng thiết bị`
  3. Kiểm tra bảng danh sách thiết bị hiển thị đầy đủ thông tin
- Expected: Trang mở HTTP 200, số liệu 4 thẻ nhất quán, bảng danh sách thiết bị tải đầy đủ không lỗi JS

#### HIOT_02 — [Thiết bị · Inventory] Lọc theo trạng thái kết nối, tìm kiếm thiết bị và xem chi tiết
- Priority: P0 · Tech: EP · Coverage: Search / Filter
- Ref: `/Admin/Devices`
- Data: Bộ lọc thẻ trạng thái (`Trực tuyến`, `Chậm nhịp`, `Mất kết nối`) và ô tìm kiếm
- Steps:
  1. Lần lượt bấm từng thẻ trạng thái để lọc danh sách thiết bị
  2. Tìm kiếm theo mã/tên thiết bị và mở xem chi tiết 1 thiết bị
- Expected: Danh sách lọc chính xác theo trạng thái và từ khóa; màn chi tiết hiển thị đầy đủ thông số thiết bị

#### HIOT_03 — [Thiết bị · E2E Heartbeat] Thiết bị thật / simulator gửi tín hiệu heartbeat → trạng thái chuyển «Trực tuyến»
- Priority: P0 · Tech: ST · Coverage: E2E IoT
- Ref: `/Admin/Devices` + Thiết bị thật / Simulator
- Data: 1 thiết bị thật hoặc simulator đã đăng ký trên UAT
- Steps:
  1. Khởi động thiết bị / simulator để gửi tín hiệu heartbeat về server Host
  2. Tải lại `/Admin/Devices` và tìm thiết bị đó
- Expected: Trạng thái thiết bị chuyển sang **Trực tuyến** (tín hiệu trong 6 phút), thời gian cập nhật cuối khớp giờ Việt Nam (UTC+7), bộ đếm thẻ `Trực tuyến` tăng 1

#### HIOT_04 — [Thiết bị · E2E Mất kết nối] Ngắt tín hiệu thiết bị > 6 phút và > 15 phút → chuyển «Chậm nhịp» rồi «Mất kết nối»
- Priority: P1 · Tech: ST / BVA · Coverage: E2E IoT
- Ref: `/Admin/Devices` + Thiết bị thật / Simulator
- Data: Thiết bị đang `Trực tuyến` ở `HIOT_03`
- Steps:
  1. Ngắt mạng/dừng heartbeat của thiết bị trong khoảng 7–14 phút → kiểm tra `/Admin/Devices`
  2. Tiếp tục giữ ngắt kết nối quá 15 phút → kiểm tra lại `/Admin/Devices`
- Expected: Từ 6–15 phút chuyển sang **Chậm nhịp**; quá 15 phút chuyển sang **Mất kết nối**, bộ đếm các thẻ cập nhật tương ứng

#### HIOT_05 — [Phần mềm thiết bị · Firmware] Mở `/Admin/Devices/Firmware` và xem chi tiết bản phát hành
- Priority: P0 · Tech: EP · Coverage: Happy path
- Ref: `/Admin/Devices/Firmware`
- Data: Bản phát hành hiện có (vd `KM-1 1.2.3`)
- Steps:
  1. Mở **Phần mềm thiết bị** (`/Admin/Devices/Firmware`)
  2. Bấm `Xem bản phát hành` trên bản ghi hiện có
- Expected: Trang mở HTTP 200, hiển thị đầy đủ thông tin dòng thiết bị, phiên bản, checksum/file và ghi chú phát hành

#### HIOT_06 — [Phần mềm thiết bị · Firmware CRUD] Thêm mới, Sửa và Xóa bản phát hành (`QA-AUTOTEST`)
- Priority: P0 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Devices/Firmware`
- Data: Phiên bản `QA-AUTOTEST 0.0.1` (xóa sau test)
- Steps:
  1. Bấm `Thêm bản phát hành` → thử lưu trống kiểm tra validate
  2. Nhập đầy đủ thông tin hợp lệ `QA-AUTOTEST 0.0.1` → Lưu
  3. Bấm `Chỉnh sửa` cập nhật ghi chú → Lưu → bấm `Xóa bản phát hành` để dọn dữ liệu test
- Expected: Validate trường bắt buộc hoạt động; Thêm, Sửa, Xóa bản phát hành thành công không lỗi 500

#### HIOT_07 — [Firmware · E2E OTA] Đẩy bản cập nhật Firmware tới thiết bị thật / simulator và xác nhận đồng bộ phiên bản
- Priority: P0 · Tech: ST · Coverage: E2E IoT
- Ref: `/Admin/Devices/Firmware` → `/Admin/Devices`
- Data: Thiết bị test đang `Trực tuyến` và gói firmware hợp lệ
- Steps:
  1. Gán/đẩy bản phát hành firmware mục tiêu cho thiết bị test
  2. Theo dõi thiết bị tải gói firmware, cài đặt và gửi heartbeat báo phiên bản mới
  3. Kiểm tra lại phiên bản firmware hiển thị trên `/Admin/Devices`
- Expected: Thiết bị cập nhật thành công và số phiên bản mới đồng bộ chính xác lên Inventory

#### HIOT_08 — [Danh mục lệnh · Commands] Mở `/Admin/Devices/Commands` và xem chi tiết lệnh (vd `reboot`)
- Priority: P0 · Tech: EP · Coverage: Happy path
- Ref: `/Admin/Devices/Commands`
- Data: Lệnh hệ thống `reboot` trong danh sách 5 lệnh mặc định
- Steps:
  1. Mở **Danh mục lệnh** (`/Admin/Devices/Commands`)
  2. Bấm `Xem lệnh reboot` kiểm tra cấu trúc tham số/mô tả lệnh
- Expected: Trang mở HTTP 200, hiển thị đầy đủ danh mục lệnh và chi tiết lệnh `reboot`

#### HIOT_09 — [Danh mục lệnh · Commands CRUD] Thêm mới lệnh (`QA-AUTOTEST`), validate và dọn sau test
- Priority: P1 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Devices/Commands`
- Data: Mã lệnh `qa_autotest_ping` (xóa sau test)
- Steps:
  1. Bấm `Thêm lệnh` → thử lưu trống kiểm tra validate
  2. Nhập mã lệnh `qa_autotest_ping` và thông tin hợp lệ → Lưu
  3. Kiểm tra lệnh xuất hiện trong danh sách → xóa/dọn sau test
- Expected: Validate trường bắt buộc hoạt động; tạo và dọn lệnh test thành công

#### HIOT_10 — [Danh mục lệnh · E2E Xếp lệnh thực thi] Bấm «Xếp lệnh thực thi» (vd `reboot`) và xác nhận thiết bị thực thi
- Priority: P0 · Tech: ST · Coverage: E2E IoT
- Ref: `/Admin/Devices/Commands` + Thiết bị thật / Simulator
- Data: Thiết bị test đang `Trực tuyến`, lệnh `reboot` (hoặc lệnh kiểm tra an toàn)
- Steps:
  1. Bấm `Xếp lệnh thực thi` (hoặc `Xếp lệnh reboot`) → chọn thiết bị test → xác nhận xếp hàng lệnh
  2. Theo dõi thiết bị nhận lệnh từ hàng đợi, thực thi và phản hồi kết quả
- Expected: Lệnh được đẩy xuống thiết bị thành công, trạng thái lệnh chuyển từ Chờ xử lý sang Hoàn thành (hoặc ghi nhận lỗi rõ ràng nếu thiết bị offline)

#### HIOT_11 — [Cấu hình STT/TTS · SpeechQueue] Mở `/Admin/Devices/SpeechQueue`, kiểm tra cấu hình và bật/tắt «Lưu audio khi xử lý»
- Priority: P0 · Tech: EP · Coverage: Config
- Ref: `/Admin/Devices/SpeechQueue`
- Data: Nút `Chỉnh sửa cấu hình STT/TTS`, trạng thái `Lưu audio khi xử lý`
- Steps:
  1. Mở **Cấu hình STT/TTS** (`/Admin/Devices/SpeechQueue`)
  2. Quan sát trạng thái hiện tại (`Lưu audio khi xử lý Đang bật`) và danh sách hàng đợi
  3. Bấm `Chỉnh sửa cấu hình STT/TTS`, kiểm tra các tham số giọng đọc/engine → Lưu (giữ nguyên cấu hình gốc)
- Expected: Trang mở HTTP 200, mở và lưu cấu hình STT/TTS thành công không lỗi 500

#### HIOT_12 — [STT/TTS · E2E Giọng nói] Giao dịch công đức từ thiết bị đếm tiền / Kiosk đồng bộ hàng đợi STT/TTS và lưu audio
- Priority: P0 · Tech: ST · Coverage: E2E IoT
- Ref: `/Admin/Devices/SpeechQueue` + Thiết bị đếm tiền / Kiosk
- Data: Giao dịch công đức test từ thiết bị / simulator khi `Lưu audio khi xử lý` đang bật
- Steps:
  1. Thực hiện 1 giao dịch tiếp nhận công đức từ thiết bị đếm tiền / Kiosk kết nối với hệ thống
  2. Kiểm tra thiết bị phát âm thanh đọc số tiền chính xác
  3. Kiểm tra trên `/Admin/Devices/SpeechQueue` có bản ghi xử lý và tệp audio được lưu tương ứng
- Expected: Thiết bị đọc đúng số tiền tiếng Việt; hàng đợi `/Admin/Devices/SpeechQueue` ghi nhận đầy đủ trạng thái xử lý và tệp audio


---

## prototype-20261208/tc_phan_quyen_chi_tiet_20261210.md

## Test cases phân quyền chi tiết theo ma trận role thật (`denkycung`, 2026-12-10)

> Bổ sung **22 TC phân quyền chi tiết** (`PQA_15` → `PQA_36`) dựa trên ma trận quyền thật quét từ `/Admin/Roles/Edit/*` (`Docs/role-matrix-denkycung-20261210.json`) và 11 tài khoản đã seed trong `account.md`.

---

### Sheet `Phan-quyen-Va-Audit` (bổ sung 22 TC: `PQA_15` → `PQA_36`)

#### PQA_15 — [Role QuanLyCongDuc] Được truy cập đúng các chức năng Công đức, Bảng vàng, Điểm tiếp nhận, Quỹ, QR, Báo cáo và Duyệt chi
- Priority: P0 · Tech: DT · Coverage: AuthZ / Positive
- Ref: `role-matrix` (`QuanLyCongDuc`: 11 quyền trực tiếp)
- Data: Tài khoản `qa_role_qlcongduc` (role `QuanLyCongDuc`)
- Steps:
  1. Đăng nhập `qa_role_qlcongduc` vào `/denkycung/Admin`
  2. Kiểm tra menu hiển thị và truy cập lần lượt: `CongDuc`, `BangVang`, `DiemTiepNhan`, `Quy`, `TaiKhoan`, `QrConfig`, `BaoCao`, nút Duyệt trên `Chi` và nút Khóa bản ghi
- Expected: Tất cả các màn/chức năng thuộc quyền mở HTTP 200 và hiển thị nút thao tác đúng quyền `QuanLyCongDuc`

#### PQA_16 — [Role QuanLyCongDuc] Bị chặn (403) khi truy cập Hiện vật, Kho, Đối soát két, Đóng kỳ, Mở khóa, Người dùng và Xóa dữ liệu
- Priority: P0 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: `role-matrix` (`QuanLyCongDuc` không có `ManageHienVat`, `ManageWarehouses`, `ManageReconcile`, `CloseFinancialPeriod`, `UnlockRecords`, `ManageUsers`)
- Data: Tài khoản `qa_role_qlcongduc`
- Steps:
  1. Đăng nhập `qa_role_qlcongduc`
  2. Truy cập trực tiếp URL `/Admin/Merit/CongDuc/HienVat`, `/Kho`, `/Quy/DoiSoatKet`, `/KyTaiChinh`, `/XoaDuLieu`, `/Admin/Users/Index`
- Expected: Tất cả các URL ngoài quyền đều bị từ chối (HTTP 403 / Access Denied), không ẩn/lộ nút Mở khóa hoặc Đóng kỳ

#### PQA_17 — [Role KeToan] Được truy cập Quản lý công đức, Thu, Chi, Quỹ, Tài khoản nhận, Đối soát két, Đóng kỳ và Báo cáo
- Priority: P0 · Tech: DT · Coverage: AuthZ / Positive
- Ref: `role-matrix` (`KeToan`: 10 quyền trực tiếp)
- Data: Tài khoản `qa_role_ketoan` (role `KeToan`)
- Steps:
  1. Đăng nhập `qa_role_ketoan` vào `/denkycung/Admin`
  2. Truy cập lần lượt `CongDuc`, `Thu`, `Chi`, `Quy`, `TaiKhoan`, `Quy/DoiSoatKet`, `KyTaiChinh`, `BaoCao`
- Expected: Tất cả các màn kế toán mở HTTP 200; được lập phiếu thu/chi, khóa phiếu, lập đối soát két và đóng kỳ tài chính

#### PQA_18 — [Role KeToan] Bị chặn (403) duyệt phiếu chi (`ApproveChi`), mở khóa (`UnlockRecords`), Cấu hình QR, Điểm tiếp nhận, Hiện vật và Người dùng
- Priority: P0 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: `role-matrix` (`KeToan` tách biệt quyền lập chi vs duyệt chi)
- Data: Tài khoản `qa_role_ketoan`
- Steps:
  1. Đăng nhập `qa_role_ketoan`, mở `/Admin/Merit/CongDuc/Chi` kiểm tra không có nút `Duyệt` và `Mở khóa`
  2. Truy cập trực tiếp `/Admin/Merit/CongDuc/QrConfig`, `/DiemTiepNhan`, `/BangVang`, `/HienVat`, `/Kho`, `/XoaDuLieu`, `/Admin/Users/Index`
- Expected: Không thể duyệt chi hay mở khóa phiếu đã khóa; mọi URL ngoài quyền trả 403 / Access Denied

#### PQA_19 — [Role CongTacVien] Chỉ được tiếp nhận công đức (`/tiep-nhan-cong-duc`)
- Priority: P0 · Tech: DT · Coverage: AuthZ / Positive
- Ref: `role-matrix` (`CongTacVien`: `AccessAdminPanel`, `ReceiveCongDuc`)
- Data: Tài khoản `qa_role_ctv` (role `CongTacVien`)
- Steps:
  1. Đăng nhập `qa_role_ctv`
  2. Mở `/denkycung/tiep-nhan-cong-duc`, chọn điểm tiếp nhận và mở form tạo phiếu công đức
- Expected: Mở màn chọn điểm và form tiếp nhận công đức HTTP 200, thao tác tiếp nhận bình thường

#### PQA_20 — [Role CongTacVien] Bị chặn (403) toàn bộ màn Thu–Chi, Quỹ, Hiện vật, Kho, Báo cáo, Cấu hình QR, Kỳ tài chính, Người dùng
- Priority: P0 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: `role-matrix` (`CongTacVien`)
- Data: Tài khoản `qa_role_ctv`
- Steps:
  1. Đăng nhập `qa_role_ctv`
  2. Truy cập trực tiếp `/Admin/Merit/CongDuc/Thu`, `/Chi`, `/Quy`, `/HienVat`, `/Kho`, `/BaoCao`, `/KyTaiChinh`, `/QrConfig`, `/XoaDuLieu`, `/Admin/Users/Index`
- Expected: Toàn bộ các URL ngoài quyền trả 403 / Access Denied, không lộ số liệu tài chính hoặc quản trị

#### PQA_21 — [Role GiamSatTinh] Được xem Báo cáo tài chính (`/Admin/Merit/CongDuc/BaoCao`)
- Priority: P0 · Tech: DT · Coverage: AuthZ / Positive
- Ref: `role-matrix` (`GiamSatTinh`: `AccessAdminPanel`, `ManageReports`)
- Data: Tài khoản `qa_role_giamsattinh` (role `GiamSatTinh`)
- Steps:
  1. Đăng nhập `qa_role_giamsattinh`
  2. Mở `/Admin/Merit/CongDuc/BaoCao`, lọc theo kỳ và xuất PDF báo cáo
- Expected: Xem và xuất báo cáo tài chính HTTP 200 bình thường

#### PQA_22 — [Role GiamSatTinh] Bị chặn (403) mọi màn tạo/sửa/xóa/duyệt Công đức, Thu–Chi, Quỹ, Hiện vật, Cấu hình, Người dùng
- Priority: P0 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: `role-matrix` (`GiamSatTinh`)
- Data: Tài khoản `qa_role_giamsattinh`
- Steps:
  1. Đăng nhập `qa_role_giamsattinh`
  2. Truy cập trực tiếp `/Admin/Merit/CongDuc/CongDuc/Edit`, `/Thu/Edit`, `/Chi/Edit`, `/Quy`, `/HienVat`, `/Kho`, `/QrConfig`, `/KyTaiChinh`, `/XoaDuLieu`, `/Admin/Users/Index`
- Expected: Mọi URL tạo/sửa/cấu hình trả 403 / Access Denied, đảm bảo vai trò giám sát chỉ đọc báo cáo

#### PQA_23 — [Role QuanLyHienVat] Được truy cập toàn bộ nhóm Hiện vật, Kho hiện vật và Báo cáo
- Priority: P0 · Tech: DT · Coverage: AuthZ / Positive
- Ref: `role-matrix` (`QuanLyHienVat`: `ManageHienVat`, `ManageWarehouses`, `PostWarehouseVoucher`, `ManageReports`)
- Data: Tài khoản `qa_role_qlhienvat` (role `QuanLyHienVat`)
- Steps:
  1. Đăng nhập `qa_role_qlhienvat`
  2. Truy cập lần lượt `/Admin/Merit/CongDuc/HienVat/TongQuan`, `/HienVat`, `/HienVat/ChoNhapCongDuc`, `/Kho`, `/BaoCao`
- Expected: Tất cả 5 màn mở HTTP 200; hiển thị đầy đủ nút Thêm loại hiện vật, Nhập/Xuất/Điều chuyển/Kiểm kê kho

#### PQA_24 — [Role QuanLyHienVat] Bị chặn (403) khi truy cập Thu–Chi, Quỹ, Tài khoản nhận, Đối soát két, Kỳ tài chính, Cấu hình QR, Người dùng
- Priority: P0 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: `role-matrix` (`QuanLyHienVat`)
- Data: Tài khoản `qa_role_qlhienvat`
- Steps:
  1. Đăng nhập `qa_role_qlhienvat`
  2. Truy cập trực tiếp `/Admin/Merit/CongDuc/Thu`, `/Chi`, `/Quy`, `/TaiKhoan`, `/Quy/DoiSoatKet`, `/KyTaiChinh`, `/QrConfig`, `/BangVang`, `/Admin/Users/Index`
- Expected: Toàn bộ các URL ngoài quyền Hiện vật/Kho/Báo cáo đều trả 403 / Access Denied

#### PQA_25 — [Role QuanTri] Được truy cập đầy đủ nghiệp vụ Merit, Mở khóa bản ghi, Duyệt chi, Người dùng, Vai trò và Lịch sử hoạt động
- Priority: P0 · Tech: DT · Coverage: AuthZ / Positive
- Ref: `role-matrix` (`QuanTri`: 45 quyền trực tiếp)
- Data: Tài khoản `qa_role_quantri` (role `QuanTri`)
- Steps:
  1. Đăng nhập `qa_role_quantri`
  2. Kiểm tra truy cập các nhóm Công đức, Thu–Chi (có nút `Duyệt` & `Mở khóa`), Hiện vật, Kho, Kỳ tài chính, Người dùng (`/Admin/Users/Index`), Vai trò (`/Admin/Roles/Index`), Lịch sử hoạt động (`/Admin/AuditTrail`)
- Expected: Mở HTTP 200 và có đầy đủ quyền quản trị đơn vị theo đúng danh sách quyền `QuanTri`

#### PQA_26 — [Role QuanTri] Bị chặn (403) các chức năng hạ tầng chỉ dành cho `Administrator` (Features, Recipes, SQL Query)
- Priority: P1 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: `role-matrix` (`QuanTri` không phải `Administrator`)
- Data: Tài khoản `qa_role_quantri`
- Steps:
  1. Đăng nhập `qa_role_quantri`
  2. Truy cập trực tiếp `/Admin/Features`, `/Admin/Recipes`, `/Admin/Queries/Sql/Query`, `/Admin/Settings/debugging`
- Expected: Bị từ chối truy cập (403 / Access Denied), không cho bật/tắt module hệ thống hay chạy SQL trực tiếp

#### PQA_27 — [Role QuanLyBanVe] Đăng nhập được Admin nhưng bị chặn (403) toàn bộ chức năng Công đức, Thu–Chi, Hiện vật, Người dùng
- Priority: P1 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: `role-matrix` (`QuanLyBanVe`: chỉ `AccessAdminPanel` trên `denkycung`)
- Data: Tài khoản `qa_role_qlbanve` (role `QuanLyBanVe`)
- Steps:
  1. Đăng nhập `qa_role_qlbanve`
  2. Thử truy cập `/Admin/Merit/CongDuc/CongDuc`, `/Thu`, `/Chi`, `/HienVat`, `/Kho`, `/BaoCao`, `/Admin/Users/Index`
- Expected: Mọi màn thuộc phân hệ Công đức và Quản trị người dùng đều trả 403 / Access Denied

#### PQA_28 — [Role KeToanBanVe] Bị chặn (403) toàn bộ phân hệ Công đức, Thu–Chi công đức và Quản trị hệ thống
- Priority: P1 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: `role-matrix` (`KeToanBanVe`)
- Data: Tài khoản `qa_role_ketoanbanve` (role `KeToanBanVe`)
- Steps:
  1. Đăng nhập `qa_role_ketoanbanve`
  2. Thử truy cập `/Admin/Merit/CongDuc/Thu`, `/Chi`, `/Quy`, `/BaoCao`, `/KyTaiChinh`, `/Admin/Users/Index`
- Expected: Toàn bộ trả 403 / Access Denied, không truy cập chéo sang dữ liệu tài chính công đức

#### PQA_29 — [Role NhanVienBanVe] Bị chặn (403) toàn bộ phân hệ Công đức và Quản trị hệ thống
- Priority: P1 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: `role-matrix` (`NhanVienBanVe`)
- Data: Tài khoản `qa_role_nvbanve` (role `NhanVienBanVe`)
- Steps:
  1. Đăng nhập `qa_role_nvbanve`
  2. Thử truy cập `/Admin/Merit/CongDuc/CongDuc`, `/Thu`, `/Chi`, `/tiep-nhan-cong-duc`, `/Admin/Users/Index`
- Expected: Toàn bộ các màn Công đức và Quản trị trả 403 / Access Denied

#### PQA_30 — [Role SoatVe] Bị chặn (403) toàn bộ phân hệ Công đức và Quản trị hệ thống
- Priority: P1 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: `role-matrix` (`SoatVe`)
- Data: Tài khoản `qa_role_soatve` (role `SoatVe`)
- Steps:
  1. Đăng nhập `qa_role_soatve`
  2. Thử truy cập `/Admin/Merit/CongDuc/CongDuc`, `/Thu`, `/Chi`, `/BaoCao`, `/Admin/Users/Index`
- Expected: Toàn bộ trả 403 / Access Denied

#### PQA_31 — [Role NoRole] Tài khoản không gán vai trò bị chặn (403) hoàn toàn khỏi `/Admin` và mọi route quản trị
- Priority: P0 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: `qa_role_norole` (không có `AccessAdminPanel`)
- Data: Tài khoản `qa_role_norole`
- Steps:
  1. Đăng nhập `qa_role_norole`
  2. Truy cập `/denkycung/Admin`, `/Admin/Merit/CongDuc/Dashboard`, `/tiep-nhan-cong-duc`, `/Admin/Users/Index`
- Expected: Đăng nhập xong không vào được trang quản trị; mọi route `/Admin/*` trả HTTP 403 / Access Denied

#### PQA_32 — [Phân quyền API / POST] Gọi trực tiếp endpoint ghi/xóa/duyệt bằng cookie của role không có quyền bị trả 403
- Priority: P0 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: POST `/Admin/Merit/CongDuc/Chi/Approve`, `/Thu/Delete`, `/KyTaiChinh/Close`, `/XoaDuLieu`
- Data: Cookie của `qa_role_ctv` hoặc `qa_role_giamsattinh` hoặc `qa_role_ketoan` (với ApproveChi)
- Steps:
  1. Lấy cookie phiên đăng nhập của role không có quyền tương ứng
  2. Gửi trực tiếp request POST tới các endpoint duyệt chi / xóa phiếu / đóng kỳ / xóa dữ liệu
- Expected: Server kiểm tra quyền ở backend và trả 403 (không trả 200, không thay đổi dữ liệu trong DB)

#### PQA_33 — [Phân quyền · Ẩn menu theo vai trò] Thanh sidebar Admin chỉ hiển thị đúng các menu thuộc quyền của từng role
- Priority: P1 · Tech: CL · Coverage: AuthZ / UI
- Ref: Sidebar Admin `denkycung`
- Data: So sánh sidebar khi đăng nhập bằng `qa_role_ctv`, `qa_role_giamsattinh`, `qa_role_qlhienvat`, `qa_role_ketoan`, `qa_role_qlcongduc`
- Steps:
  1. Lần lượt đăng nhập 5 tài khoản trên vào `/denkycung/Admin`
  2. Rà soát danh sách menu hiển thị trên sidebar
- Expected: Mỗi role chỉ nhìn thấy các menu thuộc phạm vi quyền của mình (không hiển thị menu cấm bấm vào rồi mới báo 403)

#### PQA_34 — [Phân quyền · Chuyển đổi role] Thay đổi vai trò của user đang đăng nhập có hiệu lực đúng quyền mới
- Priority: P1 · Tech: ST · Coverage: AuthZ / Lifecycle
- Ref: `/Admin/Users/Index`
- Data: Tài khoản `qa_role_norole` (tạm gán `GiamSatTinh` rồi gỡ lại về không role sau test)
- Steps:
  1. Admin gán role `GiamSatTinh` cho `qa_role_norole` → đăng nhập lại kiểm tra mở được `/Admin/Merit/CongDuc/BaoCao`
  2. Admin gỡ role `GiamSatTinh` khỏi `qa_role_norole` → kiểm tra lại truy cập `/BaoCao`
- Expected: Khi gán role thì vào được đúng quyền; khi gỡ role thì bị chặn 403 trở lại

#### PQA_35 — [Phân quyền · Vô hiệu hóa tài khoản] Khóa (Vô hiệu hóa) user trên `/Admin/Users/Index` chặn đăng nhập ngay lập tức
- Priority: P0 · Tech: ST · Coverage: AuthZ / Security
- Ref: `/Admin/Users/Index`
- Data: Tài khoản `qa_role_norole` (kích hoạt lại sau test)
- Steps:
  1. Admin chọn **Vô hiệu hóa** cho `qa_role_norole`
  2. Thử đăng nhập bằng `qa_role_norole` ở trình duyệt khác
  3. Admin chọn **Kích hoạt** lại `qa_role_norole` sau khi kiểm tra
- Expected: Tài khoản bị vô hiệu hóa không thể đăng nhập và hiển thị thông báo tiếng Việt rõ ràng; sau khi kích hoạt lại thì đăng nhập bình thường

#### PQA_36 — [Phân quyền · Xuất dữ liệu] Role không có quyền Thu/Chi bị chặn tải trực tiếp URL `/Thu/ExportExcel`, `/Chi/ExportExcel`, `/BaoCao/Print`
- Priority: P0 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: `/Admin/Merit/CongDuc/Thu/ExportExcel`, `/Chi/ExportExcel`, `/BaoCao/Print`
- Data: Cookie của `qa_role_ctv` và `qa_role_norole`
- Steps:
  1. Đăng nhập `qa_role_ctv` (không có quyền Thu/Chi/Báo cáo)
  2. Truy cập trực tiếp URL `/Admin/Merit/CongDuc/Thu/ExportExcel`, `/Chi/ExportExcel`, `/BaoCao/Print`
- Expected: Bị từ chối 403 / Access Denied, không tải được file Excel hay PDF tài chính


---

## prototype-20261208/blueprint_prototype_20261208.md

## Blueprint — CongDuc Prototype UI (gen lại toàn bộ)

Ngày: 2026-12-08 · mode **manual** · Spec: `Docs/inventory-prototype-20261208.md`  
Env: UAT + mock (D-14) · Tenant: `denkycung`  
**Duyệt thực thi:** lệnh Implement plan + complete all todos (2026-12-08).

```
FEATURE: Prototype Đền Kỳ Cùng (Cổng thông tin + Tiếp nhận CTV)     ~95 TC + 4 charter
│
├─ UC-01  Cổng thông tin — Trang chủ ............................. ~18 TC
│  ├─ [EP]  Shell / nav / hero .................................... 5
│  │   ├─ Mở trang chủ thấy brand + nav + CTA Công đức ngay      CT_01  P0
│  │   ├─ Hero slider / ảnh toàn cảnh hiện                       CT_02  P1
│  │   ├─ Info giờ 6:00–18:00 · vé miễn phí · lễ hội            CT_03  P1
│  │   ├─ Lối tắt 5 mục (công đức/bảng vàng/tra cứu/thu chi/bản đồ) CT_04  P0
│  │   └─ Mobile: layout lối tắt + accordion khám phá            CT_05  P1
│  ├─ [EP]  Khám phá di tích 4 điểm ............................... 3
│  │   ├─ Chọn điểm 01–04 đổi nội dung                           CT_06  P1
│  │   ├─ Đọc bài chi tiết (nếu có link)                         CT_07  P2
│  │   └─ Xem ảnh liên quan                                      CT_08  P2
│  ├─ [EP][CL] Form Phát tâm công đức online ...................... 8
│  │   ├─ Happy Cá nhân + preset 500k + tạo QR                   CT_09  P0
│  │   ├─ Tổ chức / Doanh nghiệp — field tên tổ chức             CT_10  P0
│  │   ├─ Ẩn danh — không bắt buộc tên? ⚠ Q-P06                  CT_11  P0  [PENDING]
│  │   ├─ Preset 100k / 200k / 1tr / 2tr đại diện                CT_12  P1
│  │   ├─ Số tiền trống → không tạo QR + báo lỗi                 CT_13  P0
│  │   ├─ Họ tên trống (không ẩn danh) → lỗi                     CT_14  P0
│  │   ├─ Checkbox Bảng vàng on/off                              CT_15  P1
│  │   └─ XSS name/note `<script>` không thực thi                CT_16  P1
│  ├─ [BVA] amount — chỉ preset đã thấy; min/max API ⚠ Q-P01 ..... —
│  └─ [ET]  Charter ET-CT · trang chủ · 25'
│
├─ UC-02  Tra cứu công đức ........................................ ~8 TC
│  ├─ [EP]  Có kết quả theo tên ................................... 2
│  │   ├─ Tra «Hoàng Văn Bình» → list ≥1 · mã CD-… · SĐT mask   TC_01  P0
│  │   └─ Đóng kết quả                                            TC_02  P2
│  ├─ [EP]  Không kết quả ......................................... 2
│  │   ├─ Mã không tồn tại → empty state + gợi ý                 TC_03  P0
│  │   └─ Message đối soát không hiện số ngày bịa (placeholder)  TC_04  P1  [PENDING Q-P07]
│  ├─ [EP]  Tra theo SĐT / mã ..................................... 2
│  │   ├─ Theo SĐT (nếu UI cho)                                   TC_05  P1
│  │   └─ Theo mã CD-…                                            TC_06  P0
│  ├─ [EG]  Chuỗi thăm dò / XSS ô tra cứu ......................... 1
│  │   └─ `<script>` / 65 ký tự — không lỗi JS                   TC_07  P1
│  └─ [ET]  Charter ET-TCU · tra cứu · 15'
│
├─ UC-03  Tin tức ................................................. ~12 TC
│  ├─ [EP]  Danh sách ............................................. 4
│  │   ├─ Mở Tin tức thấy list + category + sắp xếp              TN_01  P0
│  │   ├─ Lọc từng nhóm category đại diện                        TN_02  P1
│  │   ├─ Đổi sắp xếp Mới nhất / Xem nhiều / Cũ nhất             TN_03  P1
│  │   └─ Phân trang / Xem thêm                                  TN_04  P2
│  ├─ [ST]  Chi tiết bài .......................................... 4
│  │   ├─ Mở bài lễ hội — chương trình + meta                    TN_05  P0
│  │   ├─ Sao chép liên kết                                      TN_06  P2
│  │   ├─ Bài trước / Bài sau                                    TN_07  P2
│  │   └─ Mobile chi tiết đọc được                               TN_08  P1
│  ├─ [CL]  Bình luận ............................................. 3
│  │   ├─ Gửi đủ Nội dung* + Email* + captcha*                   TN_09  P1
│  │   ├─ Thiếu bắt buộc → lỗi                                   TN_10  P1
│  │   └─ Email sai format → lỗi                                 TN_11  P2
│  └─ [ET]  Charter ET-TN · tin tức · 20'
│
├─ UC-04  Tiếp nhận CTV — điểm + phiếu ............................ ~28 TC
│  ├─ [EP]  Chọn điểm tiếp nhận ................................... 5
│  │   ├─ Mở màn chọn điểm — filter + card                       TN_CTV_01 P0
│  │   ├─ Filter Đang có người trực                              TN_CTV_02 P1
│  │   ├─ Chọn Chính điện → ĐIỂM ĐÃ CHỌN + Bắt đầu               TN_CTV_03 P0
│  │   ├─ Đổi điểm sau khi vào form                              TN_CTV_04 P1
│  │   └─ Điểm Tạm đóng — không bắt đầu được? ⚠ Q-P03            TN_CTV_05 P1  [PENDING]
│  ├─ [EP][DT] Người công đức × hình thức ........................ 9
│  │   ├─ Cá nhân + Tiền mặt + preset + tiền khách/trả lại       TN_CTV_06 P0
│  │   ├─ Cá nhân + Chuyển khoản → CTA mã QR                     TN_CTV_07 P0
│  │   ├─ Tổ chức + Tiền mặt                                     TN_CTV_08 P0
│  │   ├─ Ẩn danh + CK                                           TN_CTV_09 P0
│  │   ├─ Hiện vật 1 dòng phân loại chuẩn                        TN_CTV_10 P0
│  │   ├─ Hiện vật «Khác» + tên + đơn vị                         TN_CTV_11 P1
│  │   ├─ Thêm ≥2 hiện vật — tổng giá trị                        TN_CTV_12 P1
│  │   ├─ Thiếu họ tên (không ẩn danh) → lỗi                     TN_CTV_13 P0
│  │   └─ Thiếu số tiền (mặt/CK) → lỗi                           TN_CTV_14 P0
│  ├─ [ST]  Voice «Nói để tự điền» ................................ 3
│  │   ├─ Nói câu mẫu → tự điền + banner N thông tin             TN_CTV_15 P0
│  │   ├─ Nói lại — ghi đè field                                 TN_CTV_16 P1
│  │   └─ Không mic / lỗi STT — báo rõ, form thủ công được       TN_CTV_17 P1
│  ├─ [CL]  Control form .......................................... 4
│  │   ├─ Preset tiền 100k…2tr                                   TN_CTV_18 P1
│  │   ├─ Tiền trả lại = khách đưa − số tiền (mặt)               TN_CTV_19 P0
│  │   ├─ Hủy — không tạo phiếu                                  TN_CTV_20 P1
│  │   └─ Xem trước — hiện preview                               TN_CTV_21 P2
│  ├─ [EG]  Double-submit Tạo phiếu ............................... 1
│  │   └─ Không tạo 2 mã phiếu                                   TN_CTV_22 P1
│  ├─ [ST]  Sau tạo — thành công / chờ CK ......................... 5
│  │   ├─ Tiền mặt/Hiện vật → màn thành công + In/Xem/Mới        TN_CTV_23 P0
│  │   ├─ CK → màn chờ + đồng bộ màn khách QR                    TN_CTV_24 P0
│  │   ├─ Xác nhận đã nhận tiền (thủ công) → thành công          TN_CTV_25 P0
│  │   ├─ Hủy phiếu khi đang chờ CK                              TN_CTV_26 P0
│  │   └─ Tạo lại mã QR khi đang chờ CK                          TN_CTV_27 P0
│  └─ [ET]  Charter ET-CTV · tiếp nhận · 30'
│
├─ UC-05  Màn hình khách quầy .................................... ~8 TC
│  ├─ [ST]  Chờ → QR → Thành công ................................. 4
│  │   ├─ Chờ khi chưa có phiếu CK                               KH_01  P0
│  │   ├─ Có phiếu CK → QR + số tiền + countdown                 KH_02  P0
│  │   ├─ Thanh toán xong → CÔNG ĐỨC THÀNH CÔNG                  KH_03  P0
│  │   └─ Auto về chờ sau 15s                                    KH_04  P1
│  ├─ [EP]  Nội dung QR ........................................... 2
│  │   ├─ Nội dung CK có mã phiếu + tên                          KH_05  P0
│  │   └─ Cảnh báo không sửa số tiền                             KH_06  P1
│  └─ [ET]  Charter ET-KH · màn khách · 15'
│
├─ UC-06  Mock VietinBank (dụng cụ) .............................. ~12 TC
│  ├─ [EP]  Login / Client ........................................ 3
│  │   ├─ Login vtb_sim_admin OK                                 MK_01  P0
│  │   ├─ Sai MK → không vào                                     MK_02  P1
│  │   └─ (Nếu đa client) chọn đúng client UAT                   MK_03  P0
│  ├─ [ST]  Auto-pay / Pay tay / Balance .......................... 5
│  │   ├─ Auto-pay ~3s sau QR công đức                           MK_04  P0
│  │   ├─ Tắt auto-pay + Pay tay                                 MK_05  P1
│  │   ├─ Balance CK khớp                                        MK_06  P1
│  │   ├─ Balance unmatched                                      MK_07  P1
│  │   └─ Trả Settings về mặc định sau case                      MK_08  P0
│  ├─ [EG]  Kịch bản lỗi (nếu Settings còn) ....................... 2
│  │   ├─ Notify lỗi / chữ ký — app không ghi nhận sai           MK_09  P2
│  │   └─ Control Settings thiếu → Not test                      MK_10  P2
│  └─ [ET]  (gộp charter thanh toán)
│
├─ UC-07  Admin / Quản trị smoke ................................. ~3 TC
│  ├─ [EP]  Prototype 0 artboard — chỉ smoke UAT Admin ............ 3
│  │   ├─ Login host_admin                                       AD_01  P1
│  │   ├─ Menu CÔNG ĐỨC mở được                                  AD_02  P1
│  │   └─ Chi tiết CMS Quản trị prototype → Not test             AD_03  P3  [PENDING]
│
└─ NGOÀI SCOPE đợt này
   ├─ Mua vé online / quầy bán vé (không có trong prototype) — archive sheet Mua-ve-QR
   ├─ % phân bổ TT-04 Điều 13 — chưa loại chủ thể
   ├─ In phôi layout — D-09 BLOCKED tới có file
   └─ Đồng Đăng QR happy path — D-12
```

### Đề xuất gộp / bỏ (QA đã ủy quyền chạy pipeline)

| # | Đề xuất | Lý do |
|---|---|---|
| A | Giữ đủ preset tiền trong CT_12 / TN_CTV_18 (không gộp 1 case) | Học wave1 Jordan: tách preset |
| B | Hiện vật: 3 case tối thiểu (chuẩn / Khác / multi) | Prototype có UI đầy đủ; lệch D-08 ghi questions |
| C | Voice: 3 case | Có checklist nhận diện giọng nói riêng |
| D | Archive sheet `Mua-ve-QR` + `Cong-duc-QR` cũ → không xóa Report | Phạm vi C theo prototype |
| E | BVA amount min/max: không bịa — chỉ case trống + preset | Q-P01 |

### Chỗ hở

Xem `questions_prototype_20261208.md` (Q-P01…Q-P07 + pending cũ liên quan).


---

## prototype-20261208/charters_prototype_20261208.md

## Exploratory Charters — Prototype CongDuc 2026-12-08

### ET-CT · Cổng thông tin trang chủ · 25'
**Charter:** Khám phá trang chủ desktop + mobile: nav, hero, lối tắt, form công đức, bảng vàng teaser.  
**Areas:** brand, CTA, form QR, responsive.  
**Not:** CMS biên tập, phân quyền admin sâu.

### ET-TCU · Tra cứu công đức · 15'
**Charter:** Thử nhiều từ khóa (tên đầy đủ, một phần, mã, SĐT, khoảng trắng, unicode).  
**Areas:** empty/result, mask SĐT, đóng overlay.

### ET-TN · Tin tức · 20'
**Charter:** Lọc category, sắp xếp, mở chi tiết lễ hội vs bảo tồn, bình luận, chia sẻ.  
**Areas:** pagination, comment validation.

### ET-CTV · Tiếp nhận CTV · 30'
**Charter:** Chọn điểm → tạo phiếu đủ 3 hình thức + voice + hủy/xem trước; CK chờ + xác nhận tay.  
**Areas:** tiền trả lại, hiện vật multi, double-submit.

### ET-KH · Màn khách · 15'
**Charter:** Đồng bộ trạng thái với CTV: chờ ↔ QR ↔ thành công ↔ auto 15s.  
**Areas:** countdown, nội dung CK, không sửa tiền.


---

## prototype-20261208/questions_prototype_20261208.md

## Questions — Prototype CongDuc 2026-12-08

| ID | Câu hỏi | Ảnh hưởng case | Ai trả lời |
|---|---|---|---|
| Q-P01 | Min/max số tiền công đức online & quầy (API/UI) — prototype chỉ hiện preset từ 100k; UAT cũ `minAmount=10000`? | BVA amount; CT_13 | Dev / QA đo |
| Q-P02 | Entry URL tra cứu công đức trên UAT? | TC_01… | Dev / QA |
| Q-P03 | Điểm tiếp nhận «Tạm đóng» — CTV có chọn / Bắt đầu được không? | TN_CTV_05 | PO / Dev |
| Q-P04 | Form «Phát tâm công đức» trên trang chủ map URL nào UAT (`#dt-cong-duc` hay path mới)? | CT_09… | Dev |
| Q-P05 | Path UAT màn CTV tablet / màn khách (`/tiep-nhan-cong-duc`?) | TN_CTV_* · KH_* | Dev |
| Q-P06 | Ẩn danh online: có bắt buộc họ tên không? Field nào ẩn? | CT_11 | PO / Dev |
| Q-P07 | Số ngày đối soát trong empty state tra cứu? | TC_04 | PO |
| Q-P08 | Hiện vật có ghi sổ / vào báo cáo thu chi thế nào vs D-08 (chỉ mặt+CK)? | TN_CTV_10… | PO / Dev |
| Q-P09 | Countdown QR hết hạn — bao nhiêu giây mặc định? (UI mẫu 09:42) | KH_02 · TN_CTV_24 | Dev |
| Q-P10 | In phiếu: máy in / PDF / phôi D-09? | TN_CTV_23 | PO |

Liên quan pending cũ: Q-CONGDUC-13 (nhãn trạng thái), Q-18 (tra cứu URL), Q-20 (hiện vật), Q-04 (role CTV).


---

## prototype-20261208/report_prototype_20261208.md

## Report 12 mục — CongDuc Prototype gen 2026-12-08

### 1. Requirement Analysis
Prototype artifact Đền Kỳ Cùng: Cổng thông tin (11 artboards), Tiếp nhận công đức (11), Quản trị (0). Bổ sung mock VTB + admin smoke UAT.

### 2. Business Rules
D-05 auto-pay ~3s · D-06 mock · D-08 mặt+CK (UI thêm Hiện vật → ghi lệch) · D-09 phôi · D-12 Đồng Đăng · D-13 TT-04 · D-14 env.

### 3. Scope & Risk
Trong: portal, tra cứu, tin tức, CTV tablet, màn khách, mock. Ngoài: mua vé (archive), CMS Quản trị sâu, % Điều 13.

### 4. Techniques
EP, BVA (hạn chế — thiếu min/max), DT, ST, EG, CL, ET charters.

### 5. Scenarios
Happy / negative / state / security probe / responsive / calculation (tiền trả lại, tổng hiện vật).

### 6. Test Data
Prefix `QA-AUTOTEST`; preset tiền theo UI; voice câu mẫu prototype; không bịa min API.

### 7. Cross-module
CTV CK ↔ màn khách ↔ mock auto-pay/Pay tay/Balance.

### 8. Generated suite
**80 TC** · sheets: Cong-thong-tin 16 · Tra-cuu-CD 7 · Tin-tuc 11 · Tiep-nhan-CTV 27 · Man-hinh-khach 6 · Mock-VTB 10 · Admin-smoke 3.

### 9. Coverage Matrix
| UC | EP | DT | ST | CL | EG | Notes |
|---|---|---|---|---|---|---|
| UC-01 | ✓ | — | — | ✓ | ✓ | BVA amount PENDING Q-P01 |
| UC-02 | ✓ | — | — | — | ✓ | |
| UC-03 | ✓ | — | ✓ | ✓ | — | |
| UC-04 | ✓ | ✓ | ✓ | ✓ | ✓ | |
| UC-05 | ✓ | — | ✓ | — | — | |
| UC-06 | ✓ | — | ✓ | — | ✓ | |
| UC-07 | ✓ | — | — | — | — | smoke |

### 10. Gap Analysis
URL entry CTV/tra cứu/form portal chưa chốt · min/max tiền · điểm Tạm đóng · số ngày đối soát · countdown QR · in phôi · Hiện vật vs D-08 · Quản trị 0 artboard.

### 11. Pending Clarifications
`questions_prototype_20261208.md` Q-P01…Q-P10.

### 12. Final Test Suite Summary
Workbook `testcase_CongDuc.xlsx` cập nhật (**80 TC**); wave1 QR bán vé/công đức online cũ → `ARCHIVE_*`; Report trống lịch sử giữ nguyên. Jordan #2 đã vá TN_CTV_26/27.

---

### Jordan review (/10)

**Điểm: 8.2 / 10** — phủ đúng prototype; PENDING rõ; học wave1 (tách preset, Settings Not test).

| # | Mức | Phát hiện | Đề xuất |
|---|---|---|---|
| 1 | Major | CT_11 / TN_CTV_05 expected còn mở | Giữ PENDING tới PO trả lời — OK |
| 2 | Major | Chưa có case riêng «Tạo lại mã QR» / «Hủy phiếu» trên màn chờ CTV | **Đã sửa** — TN_CTV_26 / TN_CTV_27 |
| 3 | Minor | Tin tức category chỉ 2 đại diện | Đủ P1; ET-TN phủ thêm |
| 4 | Minor | Mobile form công đức field gộp «Họ tên / Tổ chức» khác desktop | Đã có CT_05; có thể thêm CL mobile khi đo UAT |
| 5 | Critical | Không | — |

**QA chọn sửa:** không có phản hồi chọn mục trong phiên gen — **xuất nguyên**; mục #2 để free-test.

### Learnings áp dụng proactive
- Tách preset tiền (không gộp 1 case invalid).
- Settings mock thiếu control → Not test.
- Không bịa BVA min/max.
- Archive sheet cũ, không xóa Report.


---

## plan-W2-W7-A-20261215.md

## CongDuc — Plan chi tiết Tester A · W2→W7

> Vai **A** · Cùng độ sâu template W1 · Ngày 2026-12-15  
> **Cổng K-05:** chưa có «Duyệt Wn-A, gen» → không gen bổ sung / không Jordan sâu wave đó.  
> Batch «bộ chuẩn tối thiểu» 2026-12-15 = nền; plan này chỉ ra **gap còn thiếu** để đủ độ sâu W1.  
> Prefix dữ liệu: `QA-AUTOTEST-A-` · File: `testcase_CongDuc.xlsx`

---

### Tổng quan gap theo wave

| Wave | Màn A | Case hiện có (ước) | Việc | Ước case **mới** (gap sâu) |
|---|---|---:|---|---:|
| **W2** | Quy · Đối soát két · Công khai thu–chi | 11+7+~8 | Gap ST D-08, tách TCQ_23/24, BVA có số, H2 | **14–22** |
| **W3** | Điểm TN · Chờ nhập · Âm thanh | 10+6+6 | Gap CRUD tách, H3, voice/config, tách BVA CHVH_11 | **12–20** |
| **W4** | Cong-khai còn lại · Tin · CTT tin/VB/BL/Email | mỏng–vừa | Gap theo control từng màn public/CMS | **18–28** |
| **W5** | Nội dung/Menu/QC/Chiến dịch/Biên tập/Hỏi đáp | vừa | Gap workflow biên tập, CRUD đủ EP/EG | **16–24** |
| **W6** | Themes…SQL | mỏng | Gap đúng control (không chỉ AUTHZ) | **20–30** |
| **W7** | Settings/Recipes/Audit/Features… | mỏng | Gap settings từng trang + rollback | **16–24** |
| | | | **Tổng gap sâu ước** | **~96–148** |

W1-A: đã plan+gen+Jordan đủ sâu — **không nằm trong file này**.

---

## WAVE 2 — Thu – chi & quỹ (P0/P1)

Mục tiêu: luồng «TM CTV → két → nộp mặt → CK» (D-08) + công khai. Bàn giao **H2** → B (`DT-Quan-ly-thu`).

#### 2.1 `DT-Quy`

**Màn:** Quỹ | **Path:** `/denkycung/Admin/Merit/CongDuc/Quy`  
**Case hiện có:** TCQ_16…21, TCQ_25…27; **lẫn** TCQ_23/24 (Đối soát két — sai sheet).

**Control UI (quan sát/crawl):** 2 quỹ (tiền mặt / tiền gửi) · Sổ quỹ · Nộp TM→NH · Ghi lãi · Điều chỉnh số dư + lý do · Quản lý STK · Xuất Excel.

**Nhóm case / gap sâu:**

| Nhóm | Có | Thiếu (đề xuất gen) | Ước |
|---|---|---|---:|
| Happy / EP | TCQ_16,17,18,19,21 | Xuất Excel sau lọc (nếu có); mở đúng quỹ mặc định | 1–2 |
| ST D-08 | TCQ_18,26 | Nộp một phần số dư; nộp = toàn bộ; hủy giữa chừng (nếu UI) | 2–3 |
| EG validate | TCQ_25 | Điều chỉnh số dư: lý do trống; lãi âm/chữ (một invalid/TC) | 2–3 |
| BVA | — | **⚠0** không có min/max số dư/nộp trong D-* → không gen BVA số | 0 |
| AUTHZ / Quyền | TCQ_27 | Role thủ quỹ vs admin [PENDING Q-04] | 0–1 |
| Cleanup / sheet | — | **Chuyển/đánh dấu** TCQ_23/24 → `[ĐÃ GỘP→DSK_*]` giống CTT_03–06 | (sửa) |
| Pháp lý TT04 | TCQ_18 | Chỉ assert điều đã trích `legal_refs` — không bịa % | — |

**Câu hỏi chặn:** Q-04 role · số dư min khi nộp · TCQ_23/24 giữ hay gộp.  
**Ước case mới: 5–9** (+ sửa gộp TCQ_23/24).

---

#### 2.2 `DT-Doi-soat-ket`

**Path:** `/…/Quy/DoiSoatKet`  
**Hiện có:** DT_01, DSK_02…07 (+ TCQ_23/24 trùng nội dung trên sheet Quỹ).

**Control UI:** số tiền đếm trong két · (có thể) số dư sổ · lý do/ghi chú · Lưu biên bản · lịch sử · lệch thừa/thiếu.

**Nhóm case / gap:**

| Nhóm | Có | Thiếu | Ước |
|---|---|---|---:|
| Happy | DSK_02 | Biên bản khớp đúng số sổ; biên bản lệch thừa; lệch thiếu (3 EP/ST) | 2–3 |
| Validate | DSK_03,04,05 | Tách «gộp trống+âm+chữ» nếu còn ở TCQ_24; thập phân / leading zero | 1–2 |
| ST | DSK_06 | Sau đối soát → không cho sửa biên bản cũ (nếu UI khóa) | 1 |
| BVA | — | ⚠0 thiếu ngưỡng trần → không gen | 0 |
| GRID/lịch sử | — | Phân trang lịch sử (nếu có) | 0–1 |
| AUTHZ | DSK_07 | — | 0 |

**Câu hỏi chặn:** có cho lưu khi lệch không; có workflow duyệt biên bản không.  
**Ước case mới: 4–7**.

---

#### 2.3 Public `/cong-khai-thu-chi` (`Cong-khai-va-UI`)

**Hiện có:** UI_07,08,27,53,54,55.

**Control UI:** bộ lọc kỳ/thời gian · tổng thu · tổng chi · số dư · (bảng chi tiết nếu có) · responsive.

**Nhóm case / gap:**

| Nhóm | Có | Thiếu | Ước |
|---|---|---|---:|
| Smoke/EP | UI_53,07 | Empty kỳ không dữ liệu; kỳ đang mở vs đã chốt | 1–2 |
| Đối chiếu | UI_08,27,55 | Đối chiếu từng dòng public ↔ Admin Thu/Chi (mẫu 1 phiếu QA-AUTOTEST-A) | 1–2 |
| Responsive | — | 390 / 768 không tràn | 1 |
| XSS/injection | — | Query filter thăm dò (nếu filter trên URL) | 0–1 |
| Perf OBS | — | Đo thời gian tải — không chấm SLA | 0–1 OBS |

**Câu hỏi chặn:** công thức số dư public; độ trễ cache (UI_55).  
**Ước case mới: 3–6**.

**W2 tổng ước gen mới: 12–22** · H2 sẵn sàng khi TCQ_26 + thu CTV chạy được.

Ô duyệt W2: [ ] **Duyệt W2-A, gen** · [ ] Sửa: ___

---

## WAVE 3 — Hiện vật / điểm TN / âm thanh (P1)

Bàn giao **H3** → B (`DT-Kho-hien-vat`).

#### 3.1 `DT-Diem-tiep-nhan`

**Path:** `/…/DiemTiepNhan`  
**Hiện có:** QT_07…09, CHVH_01…04, DTN_08…10.

**Control UI:** tên điểm · mã tự động · trạng thái Đang/Ngừng · Thêm/Sửa/Xóa · Mở kiosk · Sao chép link · (không Thứ tự/Icon — QT_09).

**Gap sâu:**

| Nhóm | Thiếu | Ước |
|---|---|---:|
| ST | Tách CHVH_01 thành Tạo / Sửa / Xóa 3 case (R-38 mỗi case tạo mới) | 2–3 |
| EP trạng thái | Ngừng hoạt động → CTV không chọn được (khớp TN_CTV_05/Q-P03) | 1 |
| EG | Tên chỉ khoảng trắng; XSS tên thăm dò | 1–2 |
| BVA | ⚠0 độ dài tên — thiếu số → PENDING | 0–1 PENDING |
| Kiosk | pointId sau Sửa tên vẫn đúng (KH_12 liên quan) | 1 |

**Câu hỏi chặn:** Q-P03 · max length tên.  
**Ước: 5–8**.

---

#### 3.2 `DT-Cho-nhap-tu-cong-duc`

**Path:** `/…/HienVat/ChoNhapCongDuc`  
**Hiện có:** DT_02, CNCD_02…06.

**Control UI:** lưới chờ · lọc/tìm · chọn dòng · Nhập kho/Xác nhận (nhãn PENDING) · SL/loại hiện vật.

**Gap sâu:**

| Nhóm | Thiếu | Ước |
|---|---|---:|
| ST H3 | Nhập một phần SL (nếu UI cho); từ chối/hủy chờ | 1–2 |
| EG | Xác nhận khi không chọn dòng; double-submit nhập kho | 1–2 |
| DT | Hiện vật loại chuẩn × Khác | 1 |
| Đối chiếu | Sau nhập → B kho (case A chỉ cung cấp data + ghi H3) | 1 OBS |
| Q-20 | Ghi sổ hiện vật không qua NH — PENDING expected | PENDING |

**Ước: 4–7**.

---

#### 3.3 `DT-Am-thanh-doc-so-tien`

**Path:** `/…/MoneyAudio`  
**Hiện có:** CHVH_09…11, MA_12…14.

**Control UI:** âm lượng · tự phát · prefix/suffix · số tiền thử · Nghe thử / Dừng · Lưu.

**Gap sâu:**

| Nhóm | Thiếu | Ước |
|---|---|---:|
| BVA | Tách CHVH_11: `<0` / `>100` / chữ = **3 TC** (một invalid/TC); chỉ giữ nếu UI thật sự 0–100 | 2 |
| EP | Prefix/suffix rỗng vs có giá trị; tự phát ON/OFF | 2 |
| EG | Số tiền rất dài / chữ khi Nghe thử | 1 |
| ST | F5 sau Lưu từng control (đã có gộp CHVH_09 — tách nếu cần) | 0–1 |

**Câu hỏi chặn:** range volume có đúng 0–100 trên UI không (CHVH_11 đang BVA).  
**Ước: 4–6**.

**W3 tổng ước: 13–21**.

Ô duyệt W3: [ ] **Duyệt W3-A, gen** · [ ] Sửa: ___

---

## WAVE 4 — Public & nội dung hiển thị (P1)

#### 4.1 `Cong-khai-va-UI` (phần còn lại, trừ CD/thu-chi đã W1–W2)

**Hiện có:** UI_01…55 (nhiều trang public).  
**Gap theo nhóm trang còn mỏng:** Liên hệ sâu · Bản đồ tương tác · Di tích search biên · Footer/legal · 404 biến thể · a11y còn lại.

| Nhóm | Thiếu | Ước |
|---|---|---:|
| EP | `/lien-he` form gửi (nếu có) 1 happy + 1 invalid | 0–2 |
| EP | Bản đồ: marker click / popup (nếu có) | 1 |
| EG | `/tim-kiem` XSS query thăm dò | 1 |
| CL | Tablet 800 nav wrap (đã audit trước — case hồi quy) | 1 |
| — | Không gen lại case PASS đã có | 0 |

**Ước: 3–6** (tránh trùng UI đã có).

#### 4.2 `Tin-tuc` (public)

**Hiện có:** TN_01…17.  
**Gap:** lọc chuyên mục · share · bài hết hạn/ẩn không lộ · 390 responsive chi tiết.

**Ước: 3–5**.

#### 4.3 `CTT-Tin-tuc`

**Hiện có:** CMS_* + CMS_21/22.  
**Gap:** Happy xuất bản QA-AUTOTEST-A → hiện Public · Gỡ xuất bản · Lịch/hẹn giờ nếu có · Upload ảnh đại diện · 1 invalid/body · double-submit.

**Ước: 5–8**.

#### 4.4 `CTT-Van-ban-Tu-lieu`

**Hiện có:** CMS_14/15 + VB_03…07 (CRUD pack).  
**Gap:** Upload file đúng/sai đuôi (EG, không bịa MAX_SIZE) · xem trước · phân loại văn bản.

**Ước: 3–5**.

#### 4.5 `CTT-Binh-luan`

**Hiện có:** CMS_06…08,19 + BL_05/06.  
**Gap:** Duyệt hàng loạt (nếu có) · trả lời bình luận · sort · XSS nội dung khi duyệt.

**Ước: 3–5**.

#### 4.6 `CTT-Email-bi-chan`

**Hiện có:** CMS_09, EMAIL_02/03 — **mỏng**.  
**Gap:** Happy thêm email hợp lệ QA-AUTOTEST-A · trùng email · gỡ · tìm kiếm · ảnh hưởng gửi BL (UI_26 liên quan).

**Ước: 4–6**.

**W4 tổng ước: 21–35**.

Ô duyệt W4: [ ] **Duyệt W4-A, gen** · [ ] Sửa: ___

---

## WAVE 5 — CTT biên tập (P2)

| Màn | Hiện có | Gap sâu (tóm tắt) | Ước |
|---|---|---|---:|
| `CTT-Cac-muc-Noi-dung` | CTT_01–02,07; 03–06 ĐÃ GỘP | Lọc loại×trạng thái DT; xuất bản/nháp; XSS title | 3–5 |
| `CTT-Menu` | PT_03, MENU_02–06 | Đồng bộ Public (sau CTT_03); menu con/thứ tự nếu UI; không phá nav thật | 3–5 |
| `CTT-Quang-cao` | PT_05, ADV_* | Thời gian hiệu lực; tắt/bật; hiện Public | 3–5 |
| `CTT-Chien-dich` | PT_06, CAMP_* | Gắn QC vào chiến dịch; trạng thái chiến dịch | 2–4 |
| `CTT-Quy-trinh-bien-tap` | CTT_07/08, QTBT_* | ST chuyển bước quy trình; ✗ nhảy bước | 3–5 |
| `CTT-Danh-sach-bien-tap` | CTT_09/10, DSBT_* | Nhận việc / trả bài; lọc người xử lý | 2–4 |
| `CTT-Hoi-dap` | CMS_16/17, HD_* | Thứ tự FAQ; ẩn hiện Public | 2–3 |

**Câu hỏi chặn:** Q-05 vòng đời CMS · Q-04 role biên tập.  
**W5 tổng ước: 18–31**.  
**H4** (nhuận bút): A cung cấp bài đã duyệt từ `CTT-Tin-tuc` / quy trình — B chủ trì.

Ô duyệt W5: [ ] **Duyệt W5-A, gen** · [ ] Sửa: ___

---

## WAVE 6 — Thiết kế / media / search (P2–P3)

Nguyên tắc: **không** dừng ở AUTHZ + 1 settings; mỗi màn đủ Happy · 1 invalid · rollback · (query: SELECT only).

| Màn | Gap sâu | Ước |
|---|---|---:|
| `CTT-Chu-de` | Đổi theme preview · kích hoạt · hoàn tác (siết THEME_*) | 2–3 |
| `CTT-Tien-ich` | Thêm/ẩn layer · thứ tự · không chỉ LAYER_02 | 3–4 |
| `CTT-Loai-Noi-dung` | Xem chi tiết type · không xóa type hệ thống | 2–3 |
| `CTT-Phan-Noi-dung` | Tương tự parts | 2–3 |
| `CTT-Thu-vien` | Sai MIME · file 0 byte · (MAX_SIZE ⚠0) · thư mục | 3–5 |
| `CTT-Ho-so` / `CTT-Tuy-chon` | Đổi 1 option media + rollback | 2+2 |
| `CTT-Indexes` | Xem index · CẤM rebuild trừ lead | 1–2 |
| `CTT-All-Queries` | Mở query lưu sẵn · Run | 2 |
| `CTT-Run-Lucene-Query` | Query hợp lệ / sai cú pháp | 2–3 |
| `CTT-Thuc-hien-truy-van-SQL` | SELECT only (đã siết) · câu từ chối ghi | 1–2 |

**W6 tổng ước: 22–34**.

Ô duyệt W6: [ ] **Duyệt W6-A, gen** · [ ] Sửa: ___

---

## WAVE 7 — Settings & Host (P3) — chỉ sheet A

| Màn | Gap sâu | Ước |
|---|---|---:|
| `CTT-Tong-quat` | Từng nhóm field: site name / title — đổi+rollback; không đụng URL production | 3–4 |
| `CTT-Go-loi` | Bật debug tạm · rollback · không để bật sau case | 2 |
| `CTT-Ngon-ngu` | Thêm/đặt mặc định ngôn ngữ (nếu cho) · rollback | 2–3 |
| `CTT-Khu-vuc` | Zones list · không xóa zone hệ thống | 2 |
| `CTT-Noi-dung-trang-chu` | Đổi block trang chủ + đối chiếu Public + rollback | 2–3 |
| `CTT-Site-Search` | Cấu hình search + thử Public /tim-kiem | 2 |
| `CTT-Cong-thuc` | Chạy recipe **chỉ** nếu có recipe QA/an toàn; không thì Not test | 1–2 |
| `CTT-LS-hoat-dong` | Lọc theo ngày/user · xuất (nếu có) | 2–3 |
| `CTT-Tac-vu-Chay-nen` | Xem status · CẤM Start/Stop lung tung | 1–2 |
| `CTT-Tinh-nang` | CHỈ ĐỌC (đã siết FEAT_02) — thêm case ghi nhận feature Payment/CongDuc ON | 1 |

**W7 tổng ước: 18–27**.  
Host Landing/Tenant/IoT: **B** hoặc ngoài scope D-04.

Ô duyệt W7: [ ] **Duyệt W7-A, gen** · [ ] Sửa: ___

---

### Quy trình bắt buộc (cùng W1)

```
Plan wave N (file này) → «Duyệt WN-A, gen»
  → Gen đúng gap đã duyệt (không gen ngoài list)
  → Jordan đầy đủ (#1…#N Critical/Major/Minor)
  → QA chọn sửa → Morgan sửa → learnings
  → (Run UAT khi bạn gọi — không tự chạy)
```

**Không** gen W3 khi W2 chưa duyệt (trừ bạn nói gối đầu có chủ đích từng wave).

### Câu hỏi chung còn mở

Q-04 · Q-05 · Q-13 · Q-20 · Q-P03 · ngưỡng length/MAX_SIZE · cache công khai thu–chi · gộp TCQ_23/24.

---

*Hết plan. Chờ duyệt bắt đầu từ W2-A.*


---

## blueprint_deep-main-AE_20261216.md

## Blueprint — Đi sâu màn chức năng chính CongDuc (Batch A–E)

> **Duyệt scope:** QA Phuong «tất cả» 2026-12-16  
> **Mode:** gen-testcase manual · Excel `testcase_CongDuc.xlsx`  
> **Env gen/run:** UAT `denkycung` + mock VTB (D-14) · Prefix data `QA-AUTOTEST-D-`  
> **Không gen:** CTT Navigation/Workflows/Deployment (URL 404 đã log L-116…L-120)

### Mục tiêu độ sâu

Mỗi case mới phải có: bước đánh số rõ · expected quan sát được · data mới `QA-AUTOTEST-D-` · P0–P3 · technique · coverage.  
Ưu tiên: happy tách bước, validate từng field (1 invalid/TC), ST trạng thái, filter/export, confirm hủy, responsive 1366/390 (OBS), AUDIT-BU-PHU khi có quyền.

### Batch A — Lõi công đức

| Sheet | ID mới | Nhóm gap |
|---|---|---|
| `DT-Quan-ly-cong-duc` | QT_54… | Lọc/ngày, ẩn danh+sao, khóa/duyệt, export, CRUD sửa, double-submit, confirm xóa |
| `Tiep-nhan-CTV` | TN_CTV_45… | TM/CK/HV tách, min tiền, trim, hủy form, in phiếu, điểm đóng |
| `Man-hinh-khach` | KH_14… | Đồng bộ CTV, hết hạn QR, sai số, quay lại chờ, refresh |
| `Tra-cuu-CD` | TCU_16… | Theo mã/SĐT/họ tên, XSS/SQL thăm dò, empty, phân trang |

### Batch B — Thu–chi & quỹ

| Sheet | ID mới | Nhóm gap |
|---|---|---|
| `DT-Quan-ly-thu` | TCQ_75… | Tạo thu TM/CK, duyệt/khóa, lọc khoảng ngày đảo, export sau lọc |
| `DT-Quan-ly-chi` | TCQ_82… | Phiếu chi + lý do, chứng từ (nếu có), từ chối/hủy, không sửa sau chốt |
| `DT-Quy` | TCQ_89… | Nộp một phần/toàn bộ (bổ sung nếu thiếu), lãi, điều chỉnh, sổ |
| `DT-Doi-soat-ket` | DSK_15… | Khớp / thừa / thiếu, không sửa biên bản cũ |
| `DT-Hom-cong-duc` | HOM_01… | Mở/đóng hòm, kiểm đếm, lệch |

### Batch C — QR & thanh toán

| Sheet | ID mới | Nhóm gap |
|---|---|---|
| `DT-Cau-hinh-QR-Thanh-toan` | CHVH_25… | Bật/tắt Penny, STK, validate trống, rollback cấu hình |
| `Mock-VTB` | MK_23… | Auto-pay on/off, notify sai chữ ký, trùng transId, Balance CK, cleanup Settings |
| `ARCHIVE_Cong-duc-QR` | CD_33… | Public form → QR → mock pay → trạng thái app (deep ST) |

### Batch D — Hiện vật & điểm TN

| Sheet | ID mới | Nhóm gap |
|---|---|---|
| `DT-Diem-tiep-nhan` | DTN_19… | CRUD, trạng thái Đang dùng/Tạm ẩn, trùng mã |
| `DT-Cho-nhap-tu-cong-duc` | CNCD_14… | Nhập kho từ CD, từ chối, thiếu loại HV |
| `DT-Kho-hien-vat` | HVK_36… | Xuất/nhập, tồn, lọc |
| `DT-Loai-hien-vat` | LHV_01… | CRUD loại, trùng tên, xóa đang dùng |

### Batch E — Báo cáo / kỳ / STK / bảng vàng

| Sheet | ID mới | Nhóm gap |
|---|---|---|
| `DT-Bang-vang-cong-duc` | QT_68… | Filter tháng, ẩn danh, toggle sao, xuất |
| `DT-Bao-cao-tai-chinh` | BCR_01… | Kỳ, xuất, empty state |
| `DT-Ky-tai-chinh` | KTC_01… | Mở/đóng kỳ, không sửa sau khóa |
| `DT-Tai-khoan-nhan` | TKN_01… | CRUD STK, mặc định nhận, validate số TK |

### Câu hỏi / PENDING (không bịa)

- Ngưỡng min/max tiền, % TT-04 → chỉ khi UI/legal_refs có số; không thì Not test / PENDING.
- Role thủ quỹ vs admin → PENDING Q-04 nếu case AUTHZ.

### Cổng

Scope A–E đã chọn «tất cả». Script: `gen-deep-main-AE-20261216.mjs` → ghi Excel.

### Kết quả gen 2026-12-16

**+102 case** (0 skip). Prefix data `QA-AUTOTEST-D-`.  
Chi tiết số case/sheet: xem output script / tóm tắt chat.


---

## jordan-deep-AE_20261216.md

## Jordan review — Deep A–E (2026-12-16)

QA «có» = sửa Jordan + chạy P0 smoke.

### Điểm đã vá (#1–#8)

| # | Mục | Sửa |
|---|-----|-----|
| 1 | TCQ_90 hai invalid chữ+âm | Tách **TCQ_90** (chữ) + **TCQ_93** (âm) |
| 2 | TN_CTV_47 BVA thiếu biên | Đổi **EG+ASSUMPTION**; thêm **TN_CTV_53** (min) + **TN_CTV_54** (min+1) |
| 3 | HOM_02 thiếu snapshot quỹ | Snapshot + CLEANUP_FAILED |
| 4 | TCQ_89 biến động quỹ | Snapshot + cleanup bắt buộc |
| 5 | TCQ_84 / DSK_16–17 / KH_15 lưỡng khả | OBS / BLOCKED SPEC rõ |
| 6 | CD_34 hai invalid | Tách **CD_34** (thiếu tên) + **CD_37** (tiền < min) |
| 7 | TCQ_77 hai field | Tách **TCQ_77** (thiếu tiền) + **TCQ_94** (thiếu diễn giải) |
| 8 | DSK_15 | Ghi chú QA + không spam biên bản |

### P0 smoke UAT (lượt 2 — ổn định hơn về cuối)

`results/run-deep-p0-smoke-2026-12-16/` · **26** case · **PASS 19 · FAIL 7 · BLOCKED 0**

FAIL đáng chú ý:
- `/tim-kiem` và một số request QL công đức/thu/public **HTTP 500** hoặc network (UAT không ổn định giữa phiên)
- Tra cứu: path entry vẫn **Q-CONGDUC-18** (chưa chốt URL tra cứu CD)

Lượt 1 (trước khi UAT 500): PASS cao hơn trên admin (QrConfig, BCTC, Bảng vàng, Thu/Chi/Quy/Điểm TN…).


---

## thanh-toan-qr/ARCHIVE-NOTE-20261208.md

# Wave1 QR archived 2026-12-08

Bộ TC QR wave1 giữ trong folder này để đối chiếu. Workbook sheets Cong-duc-QR / Mua-ve-QR đã chuyển ARCHIVE_* trong testcase_CongDuc.xlsx. Gen mới: prototype-20261208/.


---

## thanh-toan-qr/tc_QR-wave1_20261201.md

## Test cases QR Wave 1 — CongDuc

Sinh: 2026-12-01 · 70 TC · workbook `testcase_CongDuc.xlsx`


### Sheet `Cong-duc-QR` (32)


#### UC-01 Công đức online › [EP] Mở form / hasUnit

- **CD_01** · P0 · [EP] · Mở #dt-cong-duc thấy khối Công đức trực tuyến (form hoặc thông báo chưa cấu hình)
- **CD_02** · P0 · [EP] · Khi hasUnit=false — không tạo được QR và hiện đúng unavailableMessage
- **CD_03** · P0 · [EP] · Khi hasUnit=true — form cho phép nhập và tới bước tạo QR

#### UC-01 Công đức online › [EP] Số tiền + preset

- **CD_04** · P1 · [EP] · Chọn preset 50.000 đ — ô Số tiền nhận đúng 50000
- **CD_27** · P2 · [EP] · Chọn preset 100.000 đ — ô Số tiền nhận đúng 100000
- **CD_28** · P2 · [EP] · Chọn preset 200.000 đ — ô Số tiền nhận đúng 200000
- **CD_29** · P2 · [EP] · Chọn preset 500.000 đ — ô Số tiền nhận đúng 500000
- **CD_30** · P1 · [EP] · Chọn preset 1.000.000 đ — ô Số tiền nhận đúng 1000000
- **CD_05** · P0 · [EP] · Nhập tay số tiền đúng min 10.000 đ — được chấp nhận ở bước số tiền
- **CD_06** · P1 · [EP] · Nhập tay 25.000 đ (không nằm preset) — được chấp nhận
- **CD_07** · P0 · [EP] · Để trống Số tiền — không tạo được QR
- **CD_08** · P1 · [EP] · Nhập chữ «abc» vào Số tiền — từ chối, không tạo QR
- **CD_31** · P1 · [EP] · Nhập số âm «-1000» vào Số tiền — từ chối, không tạo QR

#### UC-01 Công đức online › [BVA] amount min=10000

- **CD_09** · P0 · [BVA] · Số tiền 9.999 đ (min−1) — bị từ chối
- **CD_10** · P0 · [BVA] · Số tiền đúng 10.000 đ (min) — hợp lệ
- **CD_11** · P1 · [BVA] · Số tiền 10.001 đ (min+1) — hợp lệ

#### UC-01 Công đức online › [EP] Họ tên / địa chỉ / mục đích / lời nguyện

- **CD_12** · P0 · [EP] · Happy path công đức — đủ field + mục đích TamBao + tạo QR
- **CD_13** · P2 · [EP] · Mỗi mã mục đích (TuBo…LeHoi) tạo được QR với amount hợp lệ
- **CD_32** · P2 · [EP] · Mở form — quan sát giá trị mặc định của Mục đích (có/không chọn sẵn)
- **CD_14** · P0 · [EP] · Họ tên để trống — hệ xử lý theo rule bắt buộc (PENDING Q2)
- **CD_15** · P1 · [EP] · Lời nguyện để trống — vẫn tạo được QR (label tùy chọn)
- **CD_16** · P2 · [EP] · Nhập Địa chỉ hợp lệ «Lạng Sơn» — lưu/đi kèm giao dịch
- **CD_17** · P1 · [EP] · Họ tên chứa `<script>alert(1)</script>` — lưu/hiện text, không thực thi

#### UC-01 Công đức online › [DT] Ẩn danh × bảng vàng

- **CD_18** · P1 · [DT] · anonymous=off · board=on — tên đủ điều kiện hiện bảng vàng theo UI
- **CD_19** · P1 · [DT] · anonymous=on · board=off — công đức ẩn danh, không bật bảng vàng
- **CD_20** · P2 · [DT] · anonymous=on · board=on cùng lúc — hành vi bảng vàng (PENDING Q3)

#### UC-01 Công đức online › [ST] Luồng QR công đức

- **CD_21** · P0 · [ST] · Sau tạo QR — hiện mã QR và trạng thái chờ thanh toán
- **CD_22** · P0 · [ST] · Auto-pay mock ~3s sau tạo QR — giao dịch công đức chuyển sang đã thanh toán / có phiếu
- **CD_23** · P2 · [ST] · Hết uiTimeoutSeconds=300 chưa thanh toán — UI xử lý (PENDING Q4)
- **CD_24** · P1 · [ST] · Tắt auto-pay — Pay thủ công trên mock theo hóa đơn → app cập nhật

#### UC-01 Công đức online › [EG] Đoán lỗi

- **CD_25** · P1 · [EG] · Double-click nút tạo QR — không sinh hai hóa đơn thanh toán
- **CD_26** · P1 · [EG] · Create API lỗi / mất mạng lúc tạo QR — báo tiếng Việt, không treo UI

### Sheet `Mua-ve-QR` (19)


#### UC-02 Mua vé online QR › [EP] Hiển thị loại vé

- **MV_01** · P0 · [EP] · Trang mua vé hiện 2 loại: Người lớn 30.000 đ và Trẻ em 15.000 đ
- **MV_02** · P2 · [EP] · Mỗi loại vé hiện meta «Trong ngày» và «1 lượt»
- **MV_03** · P0 · [EP] · Tổng 0 vé — nút «Thanh toán bằng QR» disabled

#### UC-02 Mua vé online QR › [EP] Số lượng / maxTickets=10

- **MV_04** · P0 · [EP] · Chọn 1 vé Người lớn — tổng 30.000 đ và enable nút thanh toán
- **MV_05** · P0 · [EP] · Chọn 1 vé Trẻ em — tổng 15.000 đ
- **MV_06** · P0 · [EP] · 1 Người lớn + 1 Trẻ em — tổng 45.000 đ · count 2

#### UC-02 Mua vé online QR › [BVA] maxTickets=10

- **MV_07** · P0 · [BVA] · Tổng đúng 10 vé — nút thanh toán vẫn enable
- **MV_08** · P0 · [BVA] · Cố tăng vượt 10 vé — UI không cho qty tổng > 10
- **MV_09** · P1 · [BVA] · Giảm − về 0 — nút thanh toán disabled lại

#### UC-02 Mua vé online QR › [CL] Ô qty readonly

- **MV_10** · P2 · [CL] · Ô số lượng là readonly — không gõ tay được số

#### UC-02 Mua vé online QR › [BVA] maxTickets=10

- **MV_11** · P2 · [EP] · Giới hạn là tổng mọi loại = 10 — không phải max riêng từng loại

#### UC-02 Mua vé online QR › [ST] Tạo QR → poll → kết quả

- **MV_12** · P0 · [ST] · Happy tạo QR mua vé — hiện ảnh QR + số tiền + nội dung CK
- **MV_13** · P0 · [ST] · Auto-pay mock ~3s — poll paid và redirect /mua-ve/ket-qua/{intentId}
- **MV_14** · P0 · [ST] · Trang kết quả sau thanh toán — hiện vé điện tử / QR vé
- **MV_15** · P1 · [ST] · Tắt auto-pay — Pay tay trên mock → vẫn chuyển paid / ket-qua
- **MV_16** · P1 · [ST] · Không thanh toán — status chờ, không redirect ket-qua

#### UC-02 Mua vé online QR › [EG] Lỗi create

- **MV_17** · P1 · [EG] · Create trả lỗi — hiện bv-status--err với message từ server hoặc «Không tạo được QR.»
- **MV_18** · P1 · [EG] · Double-click Thanh toán bằng QR — chỉ một intent thanh toán
- **MV_19** · P2 · [EG] · Mất mạng lúc bấm Thanh toán — hiện «Lỗi kết nối…»

### Sheet `Mock-VTB` (15)


#### UC-03 Mock VietinBank › [EP] Login / Home

- **MK_01** · P0 · [EP] · Đăng nhập mock thành công với vtb_sim_admin
- **MK_02** · P1 · [EP] · Đăng nhập mock thất bại khi mật khẩu sai
- **MK_03** · P0 · [EP] · Sau khi app tạo QR — Home mock có yêu cầu tạo QR gần đây

#### UC-03 Mock VietinBank › [ST] Auto-pay / Pay tay

- **MK_04** · P0 · [ST] · Settings mặc định đợt: tự động thanh toán khi tạo QR ~3s đang BẬT
- **MK_05** · P0 · [ST] · Tắt auto-pay — QR mới không tự paid trong ~10s
- **MK_06** · P0 · [ST] · Pay thủ công theo hóa đơn — notify thành công trên Transactions
- **MK_07** · P0 · [ST] · Sau case đổi Settings — trả auto-pay về ON ~3s trước khi kết thúc

#### UC-03 Mock VietinBank › [EG] Kịch bản lỗi Settings

- **MK_08** · P2 · [EG] · Kịch bản không gửi notify — app không nhận paid tức thì
- **MK_09** · P2 · [EG] · Notify chữ ký sai — Penny/app không chấp nhận thanh toán hợp lệ
- **MK_10** · P2 · [EG] · Chênh lệch số tiền so với hóa đơn — không khớp happy path
- **MK_11** · P2 · [EG] · Trùng transId khác nội dung — hệ xử lý theo mock (không crash)
- **MK_12** · P2 · [EG] · HTTP 500 / timeout phía notify — nếu có control Settings

#### UC-03 Mock VietinBank › [EP] Balance CK trực tiếp

- **MK_13** · P1 · [EP] · Balance — gửi biến động đúng STK map → DirectTransfer (PENDING Q-14)
- **MK_14** · P1 · [EP] · Balance — STK/số tiền không khớp hóa đơn → Unmatched
- **MK_15** · P1 · [EP] · Không bịa STK — case Balance BLOCKED đến khi Q-14 có số

### Sheet `Admin-smoke` (4)


#### UC-04 Admin smoke › [EP] Login / menu

- **AD_01** · P0 · [EP] · Đăng nhập Admin đền thành công với host_admin
- **AD_02** · P1 · [EP] · Menu CÔNG ĐỨC mở được (Dashboard/danh sách)
- **AD_03** · P1 · [EP] · Menu BÁN VÉ mở được

#### UC-04 Admin smoke › [EG] Login sai

- **AD_04** · P2 · [EG] · Đăng nhập Admin thất bại khi mật khẩu sai


---

## thanh-toan-qr/blueprint_QR-wave1_20261201.md

## Blueprint — Thanh toán QR Wave 1 (CongDuc UAT)

Ngày: 2026-12-01 · mode **manual** · prefix **`CD` / `MV` / `MK` / `AD`**  
Spec: `Docs/inventory-qr-wave1.md` · Env: UAT + mock (D-14) · Tenant: `denkycung`  
**Đã duyệt:** QA gõ `ok` 2026-12-01 · kèm đề xuất A–E.  
**Jordan:** QA chọn `tất cả` 2026-12-01 → đã sửa #1–#6 · workbook **70 TC**.

```
FEATURE: Thanh toán QR (bán vé + công đức + mock)     dự kiến ~78 TC + 3 charter
│
├─ UC-01  Công đức online — form + tạo QR ......................... ~28 TC
│  ├─ [EP]  Mở form / hasUnit ..................................... 3
│  │   ├─ Mở #dt-cong-duc thấy form hoặc unavailableMessage     CD_01  P0
│  │   ├─ hasUnit=false → không tạo được QR + đúng message      CD_02  P0  [BLOCKED tới seed]
│  │   └─ hasUnit=true (sau seed) → hiện form tạo QR            CD_03  P0
│  ├─ [EP]  Số tiền + preset ...................................... 5
│  │   ├─ Preset 50k / 100k / 200k / 500k / 1tr chọn được       CD_04  P1
│  │   ├─ Nhập tay = 10000 (min) → hợp lệ                       CD_05  P0
│  │   ├─ Nhập tay = 25000 (không preset) → hợp lệ              CD_06  P1
│  │   ├─ Để trống amount → không tạo QR + báo lỗi              CD_07  P0
│  │   └─ Số âm / chữ / ký tự lạ → từ chối                      CD_08  P1
│  ├─ [BVA] amount min=10000 ...................................... 4
│  │   ├─ 9999 → lỗi                                            CD_09  P0
│  │   ├─ 10000 → OK                                            CD_10  P0
│  │   ├─ 10001 → OK                                            CD_11  P1
│  │   └─ max amount ⚠0 — thiếu MAX_VALUE (Q1)                  —
│  ├─ [EP]  Họ tên / địa chỉ / mục đích / lời nguyện ............. 6
│  │   ├─ Happy: đủ field hợp lệ + mục đích TamBao              CD_12  P0
│  │   ├─ Mỗi purpose còn lại (TuBo…LeHoi) 1 case đại diện      CD_13  P2  (5 mục → 1 DT gộp hoặc 5 case — xem đề xuất)
│  │   ├─ name trống (nếu bắt buộc) → lỗi ⚠ Q2                  CD_14  P0  [PENDING Q2]
│  │   ├─ note tùy chọn: để trống vẫn tạo được (khi hasUnit)    CD_15  P1
│  │   ├─ place hợp lệ                                          CD_16  P2
│  │   └─ XSS thăm dò name/note `<script>` → không thực thi     CD_17  P1
│  ├─ [DT]  Ẩn danh × bảng vàng ................................... 3
│  │   ├─ anonymous off · board on                              CD_18  P1
│  │   ├─ anonymous on · board off                              CD_19  P1
│  │   └─ cả hai on (⚠ hành vi board khi ẩn danh — Q3)          CD_20  P2  [PENDING Q3]
│  ├─ [ST]  Luồng QR công đức (khi hasUnit=true) .................. 4
│  │   ├─ Tạo QR → hiện mã + chờ                                CD_21  P0
│  │   ├─ Auto-pay mock ~3s → status đổi / có phiếu             CD_22  P0  [PENDING Q-13 nhãn]
│  │   ├─ Timeout UI 300s chưa thanh toán → hành vi ⚠ Q4        CD_23  P2  [PENDING Q4]
│  │   └─ Pay tay trên mock (tắt auto-pay) → app cập nhật       CD_24  P1
│  ├─ [EG]  Đoán lỗi .............................................. 2
│  │   ├─ Double-submit nút tạo QR → không 2 HĐ                 CD_25  P1
│  │   └─ Create API lỗi / mạng → báo tiếng Việt, không treo    CD_26  P1
│  ├─ [CL]  Checklist control (xem ma trận + đề xuất gộp) ........ ✓/⚠
│  └─ [ET]  Charter ET-CD · form công đức · 25'
│
├─ UC-02  Mua vé online QR ........................................ ~24 TC
│  ├─ [EP]  Hiển thị loại vé ...................................... 3
│  │   ├─ Thấy 2 loại: Người lớn 30k · Trẻ em 15k               MV_01  P0
│  │   ├─ Validity «Trong ngày» · uses «1 lượt»                 MV_02  P2
│  │   └─ Nút Thanh toán disabled khi tổng = 0                  MV_03  P0
│  ├─ [EP][BVA] Số lượng / maxTickets=10 .......................... 8
│  │   ├─ + Người lớn 1 → total 30.000 · enable nút             MV_04  P0
│  │   ├─ + Trẻ em 1 → total 15.000                             MV_05  P0
│  │   ├─ 1 NL + 1 TE → total 45.000 · count 2                  MV_06  P0
│  │   ├─ Tổng = 10 → vẫn enable                                MV_07  P0
│  │   ├─ Cố + vượt 10 → qty không vượt (cap)                   MV_08  P0
│  │   ├─ − về 0 → disable nút                                  MV_09  P1
│  │   ├─ Ô qty readonly (không gõ tay)                         MV_10  P2
│  │   └─ Max riêng từng loại? không — chỉ tổng 10 (đo JS)      MV_11  P2
│  ├─ [ST]  Tạo QR → poll → kết quả ............................... 5
│  │   ├─ Happy: chọn vé → tạo QR → hiện ảnh QR + amount        MV_12  P0
│  │   ├─ Auto-pay 3s → paid → redirect ket-qua/{id}            MV_13  P0
│  │   ├─ Trang kết quả hiện vé điện tử / QR vé                 MV_14  P0  [PENDING Q-13 chi tiết]
│  │   ├─ Tắt auto-pay + Pay tay mock → vẫn paid                MV_15  P1
│  │   └─ Không thanh toán: status vẫn chờ, không redirect      MV_16  P1
│  ├─ [EG]  Lỗi create ............................................ 3
│  │   ├─ Create trả lỗi → bv-status--err + message             MV_17  P1
│  │   ├─ Double-click Thanh toán → 1 intent                    MV_18  P1
│  │   └─ Lỗi mạng → «Lỗi kết nối…»                             MV_19  P2
│  ├─ [CL]  Numeric + button .................................... ✓
│  └─ [ET]  Charter ET-MV · mua vé QR · 20'
│
├─ UC-03  Mock VietinBank (dụng cụ thanh toán) .................... ~18 TC
│  ├─ [EP]  Login / Home .......................................... 3
│  │   ├─ Login vtb_sim_admin OK                                MK_01  P0
│  │   ├─ Sai MK → không vào                                    MK_02  P1
│  │   └─ Home thấy log «Yêu cầu tạo QR» sau create app         MK_03  P0
│  ├─ [ST]  Auto-pay / Pay tay .................................... 4
│  │   ├─ Settings: auto-pay ON (~3s) — mặc định đợt            MK_04  P0
│  │   ├─ Tắt auto-pay → QR không tự paid                       MK_05  P0
│  │   ├─ Pay thủ công theo HĐ → notify OK                      MK_06  P0
│  │   └─ Trả lại auto-pay ON sau case (cleanup)                MK_07  P0
│  ├─ [EG]  Kịch bản lỗi (Settings) — chỉ case Dev đã mô tả ...... 5
│  │   ├─ Không gửi notify                                      MK_08  P2
│  │   ├─ Notify chữ ký sai                                     MK_09  P2
│  │   ├─ Chênh lệch số tiền                                    MK_10  P2
│  │   ├─ Trùng transId khác nội dung                           MK_11  P2
│  │   └─ HTTP 500 / timeout (nếu có trên UI Settings)          MK_12  P2  [PENDING nếu không thấy control]
│  ├─ [EP]  Balance — CK trực tiếp không HĐ ....................... 3
│  │   ├─ Gửi biến động đúng STK map → DirectTransfer           MK_13  P1  [PENDING Q-14 STK]
│  │   ├─ STK / số tiền không khớp → Unmatched                  MK_14  P1  [PENDING Q-14]
│  │   └─ Không bịa STK — BLOCKED tới Q-14                      MK_15  P1
│  ├─ [CL]  — (admin tool, không full checklist form app)         –
│  └─ [ET]  Charter ET-MK · mock Settings/Pay/Balance · 25'
│
├─ UC-04  Admin smoke ............................................. ~5 TC
│  ├─ [EP]  Login host_admin → Admin đền                        AD_01  P0
│  ├─ [EP]  Menu CÔNG ĐỨC mở được                               AD_02  P1
│  ├─ [EP]  Menu BÁN VÉ mở được                                 AD_03  P1
│  ├─ [EG]  Sai mật khẩu                                        AD_04  P2
│  └─ [AUTHZ] Ma trận role sâu → ⚠0 (Q-04) — ngoài wave         –
│
└─ ⚠ CHỖ HỞ — cần quyết trước / trong lúc gen
   ├─ Q1  MAX_VALUE số tiền công đức? → ảnh hưởng BVA max (~2 TC)
   ├─ Q2  name / place / purpose bắt buộc? thông báo lỗi? → CD_14 + CL textbox
   ├─ Q3  anonymous + board cùng bật → hành vi bảng vàng?
   ├─ Q4  Hết uiTimeoutSeconds=300 chưa thanh toán → UI làm gì?
   ├─ Q5  (Q-CONGDUC-13) Nhãn trạng thái success/fail trên app?
   ├─ Q6  (Q-CONGDUC-14) STK / VAC cho Balance CK trực tiếp?
   ├─ Q7  Seed lại hasUnit=true cho denkycung khi nào? → CD_02 hàng loạt BLOCKED
   └─ ○  /ban-ve quầy (login) · in phôi · Đồng Đăng · CMS — ngoài wave 1
```

### BẢNG HAPPY PATH

| UC | Đầu vào hợp lệ | Vai trò | Lớp dữ liệu | Vòng đời | Case |
|---|---|---|---|---|---|
| UC-01 Công đức | amount≥10k + field hợp lệ + purpose | public + mock | bản ghi mới `QA-AUTOTEST` | tạo QR → (auto)pay → phiếu/status | CD_12 + CD_21 + CD_22 |
| UC-02 Mua vé | ≥1 vé, tổng ≤10 | public + mock | intent mới | tạo QR → paid → ket-qua | MV_04/06 + MV_12 + MV_13 |
| UC-03 Mock | login đúng; auto-pay ON | vtb_sim_admin | — | nhận QR → auto notify | MK_01 + MK_03 + MK_04 |
| UC-04 Admin | host_admin đúng | host_admin | — | vào menu | AD_01–03 |

> Happy path công đức **phụ thuộc Q7 (seed STK)**. Chưa seed → CD_22 BLOCKED; vẫn gen case + ghi tiền đề.

### MA TRẬN PHỦ

| UC | EP | BVA | DT | ST | EG | CL | ET |
|---|---|---|---|---|---|---|---|
| UC-01 Công đức | 14 | 4 (+⚠0 max) | 3 | 4 | 2 | ✓* | 1 |
| UC-02 Mua vé | 6 | 8 | – | 5 | 3 | ✓ | 1 |
| UC-03 Mock | 6 | – | – | 4 | 5 | – | 1 |
| UC-04 Admin | 3 | – | – | – | 1 | – | – |

\*CL công đức: xem đề xuất gộp dưới — **chưa full 2.1×3 textbox** nếu QA không duyệt.

### MA TRẬN CONTROL (tóm tắt)

| Control | Mặc định | Hợp lệ | Biến thể | Không hợp lệ | Biên |
|---|---|---|---|---|---|
| amount (CD) | trống | 10k, preset | 25k tay | trống, chữ, âm | 9999 / 10000 / 10001 · max ⚠ |
| name | trống | họ tên VT | — | trống? XSS | min/max ⚠ Q2 |
| place | trống | địa chỉ | — | — | max ⚠ |
| purpose | ⚠ mặc định? | mỗi mã | — | không chọn? | — |
| note | trống | text | emoji | XSS | max ⚠ |
| anonymous | off? | on/off | — | — | — |
| board | off? | on/off | +anonymous | — | — |
| submit CD | enable | 1 lần | double | khi hasUnit false | — |
| qty vé ± | 0 | 1..10 tổng | mix NL+TE | >10 blocked by UI | 0 / 10 |
| nút mua vé | disabled@0 | enable 1–10 | — | — | — |
| mock auto-pay | ON ~3s | ON/OFF | Pay tay | kịch bản lỗi | — |
| Balance STK | — | ⚠ Q6 | — | unmatched | — |

**Tổng ước:** mặc định / hợp lệ / không hợp lệ ≈ **12 / 35 / 20** (+ charter 3). Số lệch nếu QA duyệt gộp purpose / hoãn CL đầy đủ.

---

### ĐỀ XUẤT GỘP / HOÃN (cần QA chọn khi `ok`)

| # | Đề xuất | Lý do |
|---|---|---|
| A | **Hoãn full checklist 2.1** cho name/place/note (giữ EP + XSS + 1 happy) | Thiếu MIN/MAX → hàng loạt ⚠ HỎI QA; wave tập trung QR |
| B | **Gộp 5 purpose** còn lại thành 1 case «mỗi purpose tạo được QR» (loop) hoặc 5 case P2 | Giảm phình số |
| C | **Không gen** case pháp lý % TT 04 / nhiều quỹ | Docs/NOTES-GEN-RUN + D-08 |
| D | **Mock lỗi** chỉ 4 nhánh README đã liệt kê; không bịa thêm Settings | K-01 |
| E | Sheet workbook: `Cong-duc-QR` · `Mua-ve-QR` · `Mock-VTB` · `Admin-smoke` | 1 file `testcase_CongDuc.xlsx` |

---

### Tiền đề chạy (sau khi gen)

1. Dev seed STK/Penny `denkycung` → `hasUnit:true` (Q7).
2. Mock auto-pay ~3s; credential `account.md`.
3. Cleanup `QA-AUTOTEST*` + trả Settings mock về mặc định.
4. Dấu vân tay URL: CongDuc UAT + mock (không product trừ CCU).


---

## thanh-toan-qr/charters_QR-wave1_20261201.md

## Charters ET — QR Wave 1 CongDuc

Ngày: 2026-12-01 · kèm blueprint đã `ok`

### ET-CD — Soi form công đức online

- **Khám phá:** `#dt-cong-duc`, preset amount, ẩn danh / bảng vàng, trạng thái sau QR, link phiếu
- **Bằng:** Chrome, DevTools Network (create/status), mock VTB song song
- **Để phát hiện:** field ẩn/hiện lệch inventory, message hasUnit, poll status, lệch nhãn Q-13
- **Timebox:** 25 phút
- **Không đụng:** Đổi Settings mock để quên cleanup; Đồng Đăng; CMS host

### ET-MV — Soi mua vé QR

- **Khám phá:** `/mua-ve` qty ±, cap 10, create QR, poll 3s, trang `ket-qua`
- **Bằng:** trình duyệt + mock auto-pay ON/OFF
- **Để phát hiện:** sai tổng tiền, double intent, redirect sớm/muộn, nội dung vé điện tử
- **Timebox:** 20 phút
- **Không đụng:** `/ban-ve` quầy sâu; vé xe

### ET-MK — Soi mock VietinBank

- **Khám phá:** Home log QR, Settings auto-pay, Pay, Transactions, Balance
- **Bằng:** `vtb_sim_admin`
- **Để phát hiện:** control kịch bản lỗi thật có/không (MK_08–12), STK Balance (Q-14)
- **Timebox:** 25 phút
- **Không đụng:** Để auto-pay OFF sau session


---

## thanh-toan-qr/questions_QR-wave1_20261201.md

## Questions — QR Wave 1 (từ blueprint 2026-12-01)

| # | Câu hỏi | Ảnh hưởng | Ai |
|---|---|---|---|
| Q1 | MAX số tiền công đức? | BVA max amount | Dev / BA |
| Q2 | `name` / `place` / `purpose` bắt buộc? Thông báo lỗi? | CD_14 + CL textbox | Dev / probe |
| Q3 | Bật «ẩn danh» + «bảng vàng» cùng lúc → hành vi? | CD_20 | Dev |
| Q4 | Hết 300s chưa thanh toán → UI làm gì? | CD_23 | Dev |
| Q5 | Q-CONGDUC-13 — nhãn trạng thái sau pay success/fail? | Expected ST | QA probe / Dev |
| Q6 | Q-CONGDUC-14 — STK/VAC cho Balance CK trực tiếp? | MK_13–15 | Dev (Minh) |
| Q7 | Khi nào seed `hasUnit=true` Kỳ Cùng? | Happy path công đức | Dev |


---

## thanh-toan-qr/report_QR-wave1_20261201.md

## Báo cáo Test Design — QR Wave 1 CongDuc

Ngày: 2026-12-01 · mode manual · QA duyệt blueprint `ok` (+ A–E)

1. **Requirement Analysis** — Thanh toán QR gắn bán vé + công đức (D-04); UAT+mock gen/run (D-14); inventory từ HTML JSON UAT.
2. **Business Rules** — minAmount 10000; maxTickets 10; auto-pay ~3s; hasUnit chặn công đức khi chưa seed; không NH thật (D-06).
3. **Scope & Risk** — Trong: public công đức, mua vé, mock, admin smoke. Ngoài: Đồng Đăng, phôi, CMS, role sâu, CCU product.
4. **Techniques** — EP, BVA (amount/qty), DT (ẩn danh×board), ST (QR→pay), EG, CL nhẹ (qty readonly).
5. **Scenarios** — Happy + biên + âm + security XSS thăm dò + state + mock lỗi đã liệt kê.
6. **Test Data** — QA-AUTOTEST*; preset/amount cụ thể; alias account.md; STK Balance PENDING Q-14.
7. **Cross-module** — App CongDuc ↔ mock VTB (bắt buộc dấu vân tay 2 URL).
8. **Generated suite** — 64 TC · 4 sheet · 3 charter · file `testcase_CongDuc.xlsx`.
9. **Coverage Matrix** — Xem blueprint; A: hoãn full 2.1 textbox; B: gộp purpose CD_13.
10. **Gap Analysis** — Q1 max amount; Q2 required fields; Q3 anon+board; Q4 timeout; Q-13 nhãn; Q-14 STK; Q7 seed hasUnit.
11. **Pending Clarifications** — `questions_QR-wave1_20261201.md`.
12. **Final Summary** — Có thể chạy partial ngay (mua vé + mock + admin). Happy công đức BLOCKED đến seed STK.
