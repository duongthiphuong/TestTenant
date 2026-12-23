# BLUEPRINT — Test case giao diện theo design (Web) · ELearning · 23/12/2026

> **Cổng 2 — chờ QA duyệt. Chưa sinh test case.** Nguồn: `docs/ui-prototype-claude-20261223/` (19 file `.dc.html` + `text/`), `decisions.md`, 701 case trong `testcases/*/tc-data/w*.mjs` (đếm bằng máy; yêu cầu ghi 694). Ảnh hệ thật `results/probe-ui-20261223/` chỉ tham khảo.

## Cần duyệt

1. Phương án số lượng: **A — giữ đủ checklist theo từng màn/control: 2425 case** (mặc định nếu chỉ trả lời «ok», R-52) hoặc **B — 1912 case** khi đồng ý đích danh:
   - **G1**: §1 và §22 chạy đủ một lần cho mỗi loại khung (quản trị, công khai Trung tâm, đăng nhập/đăng ký, cổng Sở) thay vì 17 lần; §23 vẫn theo từng màn. Giảm 377.
   - **G2**: nhiều droplist cùng loại trên một màn: một ô chạy đủ §3, ô còn lại 3 case (mặc định, danh sách giá trị, kết quả). Giảm 136.
2. Câu Q-NEW-DW-22: design có được dùng để chấm Pass/Fail không. Chưa chốt thì lá về số đo/nhãn ghi «Spec mismatch», không Failed.

## Quy ước

- Số checklist = số gạch đầu dòng lá của mục, đếm bằng máy; giữ toàn bộ. Case không áp dụng được trên bản giao → `Not test` kèm lý do, không xóa. Ngưỡng doc/design không có (`[MIN]`, `[MAX]`, cỡ trang…) → ghi số đo, không tự đặt (K-01, D-31); không tạo câu hỏi mới cho chi tiết này (R-86).
- Lá checklist trùng hành vi với case cũ thì khi sinh sẽ trỏ ID cũ, không viết lại; số dưới đây **chưa trừ** nên là trần trên.
- Nhãn lá: `[PENDING Q-NEW-DW-n]` ghi nhận, chưa chấm; `[ASSUMPTION]` không dùng một mình để Failed.
- Mục không áp dụng: §2.2, 2.5, 2.7, 2.9, 2.11 (không có ô mã/URL/số/slug/mật khẩu), §4.1/4.3/4.5 (chưa thấy combobox tìm/nhập mới), §7 radio, §8 toggle (Chữ lớn/Tương phản là nút bật tắt, viết thành lá riêng), §9, §10 (không có ô upload trên 19 design), §11, §13.2 (không có nút Tìm kiếm cho lưới), §13.3, 13.4, 13.6, §18 CRUD (design không vẽ form thêm/sửa; chức năng đã do case cũ phủ).

## Bảng tổng sheet đề xuất

| Sheet | Prefix | Case design | Case checklist | Tổng (A) | P0 | P1 | P2 | P3 |
|---|---|---|---|---|---|---|---|---|
| UI-QT Khung quản trị | UIK_ | 25 | 38 | 63 | 0 | 22 | 32 | 9 |
| UI-TT Danh sách lớp | UIL_ | 23 | 189 | 212 | 3 | 6 | 165 | 38 |
| UI-QT Tài khoản đơn vị | UIA_ | 11 | 204 | 215 | 1 | 35 | 142 | 37 |
| UI-NT AdminCenter | UIAC_ | 9 | 157 | 166 | 1 | 2 | 127 | 36 |
| UI-TT Chi tiết lớp | UICL_ | 28 | 92 | 120 | 2 | 34 | 46 | 38 |
| UI-TT Chi tiết học viên | UIHV_ | 12 | 97 | 109 | 3 | 2 | 68 | 36 |
| UI-CK Khung công khai | UIPK_ | 11 | 27 | 38 | 0 | 0 | 24 | 14 |
| UI-CK Đăng nhập, đăng ký | UIDN_ | 22 | 499 | 521 | 4 | 284 | 123 | 110 |
| UI-CK Đăng ký lớp | UIDK_ | 13 | 311 | 324 | 1 | 32 | 219 | 72 |
| UI-CK Trang chủ | UITC_ | 11 | 61 | 72 | 0 | 0 | 32 | 40 |
| UI-CK Khóa học | UIKH_ | 20 | 252 | 272 | 1 | 12 | 150 | 109 |
| UI-CK Tin tức | UITT_ | 11 | 129 | 140 | 0 | 2 | 62 | 76 |
| UI-CK Cổng Sở | UISO_ | 14 | 69 | 83 | 0 | 1 | 36 | 46 |
| UI Bảo mật, bù phủ | UIBP_ | 12 | 78 | 90 | 81 | 2 | 5 | 2 |
| **Tổng** | | **222** | **2203** | **2425** | **97** | **434** | **1231** | **663** |

Phân bố P theo checklist là ước tính theo control; chốt từng case lúc sinh. Happy path của từng màn đứng đầu sheet (R-23).

## Sheet «UI-QT Khung quản trị» · prefix `UIK_`

### Main.dc.html — Đặc tả khung quản trị dùng chung (App shell)

**Control đọc được:** Navbar (tên hệ thống, tên cổng, Chuyển cổng, Tìm kiếm Ctrl K, Phạm vi dữ liệu ▾, Trợ giúp, Thông báo, Tài khoản ▾); Sidebar (nhóm menu, Thu gọn menu); Breadcrumbs; tiêu đề + mô tả; hành động chính; Alert; KPI; thanh công cụ; phân trang. Số đo ghi trên design: navbar 64px sticky, sidebar 264/72px, item 40px, nội dung tối đa 1280px, lề 32, gutter 24; breakpoint ≥1024 / 768–1023 / <768; phím tắt Ctrl K, Ctrl B, G rồi H, ?.

| Control | Mục checklist (số case) | Lần | Case |
|---|---|---|---|
| Ô Tìm kiếm Ctrl K | §2.6 (9) | 1 | 9 |
| Bộ chọn phạm vi ▾ | §3 (20) | 1 | 20 |
| Nút navbar (Chuyển cổng, Trợ giúp, Thông báo, Tài khoản) | §13.1 (9) | 1 | 9 |

**Case cũ đã phủ:** TTTI_06 (tìm toàn hệ thống theo từ khóa), UBTI_09–11 (tìm kiếm cán bộ xã), TTHS_05 · QTDV_12/13 (phạm vi qua URL). Chưa case nào đo khung / phím tắt / breakpoint.

**Nhánh case mới:**

```
Main
├─ Desktop ≥1024px
│  ├─ [P2] Sidebar mở 264px, nhóm menu có nhãn; navbar 64px sticky khi cuộn
│  ├─ [P3] Vùng nội dung tối đa 1280px, lề 32, gutter 24, khoảng cách nhóm 24 / section 32 (đo, ghi số)
│  └─ [P2] Mẫu trang nghiệp vụ đúng thứ tự: tiêu đề → Alert → KPI → bảng → phân trang
├─ Tablet 768–1023px
│  ├─ [P2] Sidebar thu gọn 72px chỉ icon + tooltip
│  ├─ [P2] Ô tìm kiếm thu thành nút và mở được
│  └─ [P2] Bảng cuộn ngang trong khung, trang không cuộn ngang
├─ Mobile <768px
│  ├─ [P2] Header 56px, menu mở dạng drawer, đóng được
│  ├─ [P3] KPI xếp 2 cột, lề 16
│  └─ [P2] Hành động chính full-width ở đáy, không che nội dung cuối
├─ Ranh giới breakpoint
│  ├─ [P3] 1023 ↔ 1024px
│  └─ [P3] 767 ↔ 768px
├─ Phím tắt
│  ├─ [P2] Ctrl K mở tìm chức năng, hồ sơ
│  ├─ [P3] Ctrl B thu gọn / mở menu
│  ├─ [P3] G rồi H về trang chủ
│  ├─ [P3] ? mở danh sách phím tắt
│  └─ [P2] Đang gõ trong ô nhập thì G, H, ? không kích hoạt phím tắt [ASSUMPTION]
├─ Menu và điều hướng
│  ├─ [P2] Thu gọn menu giữ trạng thái sau F5 [PENDING Q-NEW-DW-1]
│  ├─ [P1] Nhóm menu hiện theo vai trò (Tổ chức lớp · Số liệu và chỉ số · Nội dung)
│  ├─ [P2] Mục đang chọn nổi bật, breadcrumb khớp đường dẫn, bấm cấp cha về đúng trang
│  ├─ [P2] Huy hiệu số trên menu (Lớp học, Điểm danh, Khóa số liệu) khớp số bản ghi đang chờ
│  ├─ [P2] Liên kết «Bỏ qua tới nội dung chính» nhận focus đầu tiên và nhảy tới nội dung
│  ├─ [P1] Chuyển cổng chỉ liệt kê cổng tài khoản có quyền
│  └─ [P3] Menu tài khoản có «Cài đặt hiển thị»
└─ Biến thể theo cổng
   ├─ [P3] AdminCenter navbar nền primary-900, hai cổng còn lại nền surface
   └─ [P2] AdminCenter không có bộ chọn phạm vi; hai cổng còn lại có
```

**Ước tính màn:** 25 case design + 38 case checklist = **63**.

## Sheet «UI-TT Danh sách lớp» · prefix `UIL_`

### CongNghiepVu.dc.html — Cổng nghiệp vụ Trung tâm – Lớp học

**Control đọc được:** «Xuất Excel», «Thêm lớp học»; Alert «2 lớp đã kết thúc nhưng chưa khóa số liệu» + «Rà soát ngay»; 4 KPI (LỚP ĐANG MỞ, BUỔI CHỜ ĐIỂM DANH, LƯỢT NGƯỜI HỌC, MỨC TĂNG LƯỢT HỌC); ô «Tìm theo tên, mã lớp…»; lọc Năm học / Tất cả hình thức / Tất cả trạng thái / Bộ lọc khác; chip «Chương trình: Tất cả», «Điểm học: 3 điểm», «Xóa tất cả»; thanh «Đã chọn 2 lớp · Khóa số liệu · Bỏ chọn»; lưới 7 cột + checkbox; Sửa, ···; phân trang «Hiển thị 1–6 trên 36 lớp».

| Control | Mục checklist (số case) | Lần | Case |
|---|---|---|---|
| Cả màn (bố cục, bàn phím; responsive; đối chiếu nhãn với design) | §1 (19) + §22 (10) + §23 (7) | 1 | 36 |
| Ô tìm theo tên, mã lớp | §2.6 (9) | 1 | 9 |
| Lọc Năm học, Hình thức, Trạng thái | §3 (20) | 3 | 60 |
| Checkbox chọn dòng / tất cả | §6.3 (12) | 1 | 12 |
| Lưới + phân trang | §15.1 (12) + §15.2 (14) + §15.3 (6) + §15.4 (6) | 1 | 38 |
| Nút Xuất Excel | §13.5 (15) | 1 | 15 |
| Nút Thêm lớp học, Sửa, ··· | §13.1 (9) | 1 | 9 |
| Liên kết «Rà soát ngay», tên lớp | §12 (10) | 1 | 10 |

**Case cũ đã phủ:** LH_01–LH_20 (tạo/sửa/trạng thái lớp), LH_06–LH_10 (bắt buộc), KSL_01–KSL_05 (quyền khóa), KSL_10, CSTL_01. Chưa phủ: KPI, Alert, chip lọc, chọn nhiều, phân trang trên màn này.

**Nhánh case mới:**

```
CongNghiepVu
├─ KPI
│  ├─ [P1] LỚP ĐANG MỞ = số lớp Đã công bố + Đang học (D-32)
│  ├─ [P1] BUỔI CHỜ ĐIỂM DANH khớp số buổi chưa có kết quả trong 7 ngày qua
│  ├─ [P1] LƯỢT NGƯỜI HỌC: tổng, «Đã khóa», «chờ xác nhận» cộng khớp [PENDING Q-NEW-DW-2]
│  ├─ [P1] MỨC TĂNG LƯỢT HỌC hiện «Đạt»/chưa đạt theo ngưỡng nhóm xã cấu hình (D-21)
│  ├─ [P2] Thiếu dân số / số năm trước → hiện «-» (D-21)
│  └─ [P2] Dòng «Kết hợp/trực tuyến %» khớp chỉ số 6
├─ Alert
│  ├─ [P2] Số lớp trong alert khớp số lớp «Chờ khóa số liệu»
│  ├─ [P2] Không còn lớp chờ khóa → alert ẩn
│  └─ [P2] «Rà soát ngay» mở đúng danh sách lớp chờ khóa
├─ Lọc và chip
│  ├─ [P2] Chip phản ánh bộ lọc đang áp dụng
│  ├─ [P2] Bỏ từng chip → lưới cập nhật, KPI không đổi [ASSUMPTION]
│  ├─ [P2] «Xóa tất cả» về mặc định
│  └─ [P3] «Bộ lọc khác» mở được; nội dung chép lại [PENDING Q-NEW-DW-3]
├─ Chọn nhiều
│  ├─ [P1] Thanh «Đã chọn n lớp» đếm đúng, «Bỏ chọn» xóa hết
│  ├─ [P0] Khóa hàng loạt 2 lớp Chờ khóa: có xác nhận, cả hai thành Đã khóa [PENDING Q-NEW-DW-4]
│  ├─ [P0] Chọn lẫn lớp Đang học và Chờ khóa → không khóa lớp Đang học
│  ├─ [P1] Lớp có «Cần kiểm tra» trong lô → đòi lý do (D-20)
│  └─ [P0] Vai không được khóa (cán bộ) không có nút khóa hàng loạt (D-33)
└─ Hiển thị dòng
   ├─ [P2] Dòng 2 của cột Lớp học: «mã · chương trình»
   ├─ [P2] Cột Buổi đã học «x/y»; lớp chưa học «0/y»
   ├─ [P2] Nhãn trạng thái chữ + màu đúng vòng đời [PENDING Q-NEW-DW-5]
   ├─ [P2] Lớp Trực tuyến hiện «Trực tuyến» ở cột Điểm học tập
   └─ [P3] Dòng «Hiển thị 1–n trên N lớp» đúng
```

**Ước tính màn:** 23 case design + 189 case checklist = **212**.

## Sheet «UI-QT Tài khoản đơn vị» · prefix `UIA_`

### CongQuanTriDonVi.dc.html — Cổng quản trị đơn vị – Tài khoản

**Control đọc được:** «Nhập từ Excel», «Thêm tài khoản»; Alert «Cập nhật quyền có hiệu lực ở lần đăng nhập kế tiếp» + «Xem nhật ký»; KPI TÀI KHOẢN / ĐANG HOẠT ĐỘNG / CHỜ KÍCH HOẠT / TẠM KHÓA; ô «Tìm theo họ tên, tài khoản…»; lọc đơn vị / vai trò / trạng thái / Bộ lọc khác; chip «Cấp: Xã và Trung tâm»; lưới Cán bộ, Đơn vị, Vai trò, Điện thoại (che), Đăng nhập gần nhất, Trạng thái, Thao tác; phân trang.

| Control | Mục checklist (số case) | Lần | Case |
|---|---|---|---|
| Cả màn (bố cục, bàn phím; responsive; đối chiếu nhãn với design) | §1 (19) + §22 (10) + §23 (7) | 1 | 36 |
| Ô tìm họ tên, tài khoản | §2.6 (9) | 1 | 9 |
| Lọc Đơn vị, Vai trò, Trạng thái | §3 (20) | 3 | 60 |
| Checkbox chọn dòng / tất cả | §6.3 (12) | 1 | 12 |
| Lưới + phân trang | §15.1 (12) + §15.2 (14) + §15.3 (6) + §15.4 (6) | 1 | 38 |
| Nút Nhập từ Excel | §13.7 (30) | 1 | 30 |
| Nút Thêm tài khoản, Sửa, ··· | §13.1 (9) | 1 | 9 |
| Liên kết «Xem nhật ký», «Xem lý do», «Cần gửi lại lời mời» | §12 (10) | 1 | 10 |

**Case cũ đã phủ:** UBTI_01–UBTI_08, QTDV_08–QTDV_14 (tạo/sửa/khóa/phân quyền), QTDL_01–03 (nhật ký). Chưa phủ: KPI, lọc, lời mời, che SĐT, nhập Excel tài khoản.

**Nhánh case mới:**

```
CongQuanTriDonVi
├─ KPI
│  ├─ [P2] TÀI KHOẢN và «trên n đơn vị» khớp lưới không lọc
│  ├─ [P2] Hoạt động + Chờ kích hoạt + Tạm khóa = Tổng
│  ├─ [P3] Tỷ lệ % đang hoạt động đúng
│  └─ [P2] «Xem lý do» tài khoản tạm khóa hiện lý do [PENDING Q-NEW-DW-6]
├─ Trạng thái và lời mời
│  ├─ [P1] Tài khoản mới hiện «Chờ kích hoạt», đăng nhập gần nhất «—» [PENDING Q-NEW-DW-6]
│  ├─ [P1] Gửi lại lời mời cho tài khoản chờ kích hoạt [PENDING Q-NEW-DW-6]
│  └─ [P1] Đổi vai trò → phiên đang mở giữ quyền cũ, đăng nhập lại có quyền mới [PENDING Q-NEW-DW-7]
├─ Dữ liệu cá nhân
│  └─ [P1] Điện thoại trên lưới dạng che «0912 *** 678», response không trả số đầy đủ
└─ Phạm vi
   ├─ [P1] Phạm vi «Toàn tỉnh · n xã» đổi → lưới, KPI theo phạm vi
   ├─ [P0] Quản trị xã chỉ thấy tài khoản trong phạm vi được giao trên màn này
   └─ [P2] Chip «Cấp: Xã và Trung tâm» bỏ được → hiện thêm cấp tỉnh, thôn
```

**Ước tính màn:** 11 case design + 204 case checklist = **215**.

## Sheet «UI-NT AdminCenter» · prefix `UIAC_`

### AdminCenter.dc.html — Cổng vận hành nền tảng – Nhánh tỉnh

**Control đọc được:** «NỘI BỘ», «Thử nghiệm · staging»; «Xuất báo cáo», «Cấp nhánh tỉnh»; Alert lỗi «tenant Trung tâm khởi tạo lỗi… bước 4/5» + «Xem chi tiết»; KPI NHÁNH TỈNH / TENANT SẴN SÀNG / CHỜ GIAO QUYỀN / SỰ CỐ MỞ; tìm «tên tỉnh, mã nhánh»; lọc giai đoạn / tình trạng; chip «Môi trường: Thử nghiệm»; lưới Nhánh tỉnh, Mã nhánh, Tenant sẵn sàng, Quản trị viên tỉnh, Giai đoạn, Cập nhật, Tình trạng.

| Control | Mục checklist (số case) | Lần | Case |
|---|---|---|---|
| Cả màn (bố cục, bàn phím; responsive; đối chiếu nhãn với design) | §1 (19) + §22 (10) + §23 (7) | 1 | 36 |
| Ô tìm tên tỉnh, mã nhánh | §2.6 (9) | 1 | 9 |
| Lọc Giai đoạn, Tình trạng | §3 (20) | 2 | 40 |
| Lưới + phân trang | §15.1 (12) + §15.2 (14) + §15.3 (6) + §15.4 (6) | 1 | 38 |
| Nút Xuất báo cáo | §13.5 (15) | 1 | 15 |
| Nút Cấp nhánh tỉnh, Bộ lọc khác | §13.1 (9) | 1 | 9 |
| Liên kết «Xem chi tiết» | §12 (10) | 1 | 10 |

**Case cũ đã phủ:** Không có (0 case cũ cho nhánh tỉnh / tenant). Toàn bộ Blocked đến khi có domain + tài khoản vận hành (Q-EL-01, D-13 chỉ có 4 domain) — Q-NEW-DW-8.

**Nhánh case mới:**

```
AdminCenter
├─ KPI và cảnh báo
│  ├─ [P2] Số nhánh, số đang triển khai, số bản nháp khớp lưới
│  ├─ [P1] TENANT SẴN SÀNG = tổng x/5 các nhánh trên mẫu số 5 × số tỉnh
│  ├─ [P2] CHỜ GIAO QUYỀN khớp số nhánh chưa giao quyền [PENDING Q-NEW-DW-8]
│  ├─ [P1] Nhánh khởi tạo lỗi → Alert nêu tỉnh và bước lỗi; hết lỗi alert ẩn
│  └─ [P2] Thông báo lỗi không lộ chuỗi kết nối, stack trace
├─ Trạng thái nhánh
│  ├─ [P2] Bản nháp / Đang khởi tạo / Hoạt động / Lỗi cấu hình đúng nhãn
│  ├─ [P2] «Chưa giao quyền · Mời lúc …» và «Đã nhận quyền …» đúng theo lời mời
│  └─ [P2] Giai đoạn GĐ0 / GĐ1 / Chưa triển khai hiển thị đúng
└─ Truy cập
   └─ [P0] Tài khoản không thuộc đội vận hành mở URL AdminCenter → bị chặn
```

**Ước tính màn:** 9 case design + 157 case checklist = **166**.

## Sheet «UI-TT Chi tiết lớp» · prefix `UICL_`

### ChiTietDacTa.dc.html — Đặc tả sub-layout màn xem chi tiết (quy tắc chung, chấm trên màn chi tiết lớp)

**Control đọc được:** 7 vùng: Quay lại · Breadcrumbs · ‹ 2/36 › / header tên + badge + meta + hành động ··· / Alert / dải tóm tắt 3–5 số / tabs (URL ?tab=) / cột chính section / cột phụ 320–360px. Trạng thái: Xem, Đã khóa số liệu, Đang sửa section, Giới hạn quyền xem, Tablet/Mobile (<1280 / <768).

Mục checklist: không lặp riêng (áp qua màn dùng quy tắc này).

**Case cũ đã phủ:** Không có.

**Nhánh case mới:**

```
ChiTietDacTa
├─ Điều hướng bản ghi
│  ├─ [P2] ‹ › chuyển bản ghi theo thứ tự và bộ lọc của danh sách, đếm «n/N» đúng
│  ├─ [P2] Bản ghi đầu khóa ‹, bản ghi cuối khóa ›
│  └─ [P2] «Quay lại» / «Danh sách lớp» giữ bộ lọc, trang đang đứng [ASSUMPTION]
├─ Tabs
│  ├─ [P2] Mỗi tab có URL riêng, mở lại / F5 đúng tab
│  ├─ [P3] ?tab= không tồn tại → về «Thông tin chung», không trang trắng
│  └─ [P3] Back trình duyệt về tab trước
├─ Sửa tại chỗ
│  ├─ [P1] Nút «Sửa» chỉ đổi section đó thành form, section khác giữ chế độ xem
│  ├─ [P1] «Lưu thay đổi» lưu đúng section, «Hủy» khôi phục giá trị
│  ├─ [P1] Rời trang / đổi tab khi chưa lưu → hỏi xác nhận
│  └─ [P2] Trường trống hiện «—», không ẩn
├─ Hành động
│  ├─ [P2] Chỉ một nút Primary là bước nghiệp vụ tiếp theo
│  └─ [P1] Hành động phá hủy nằm trong ··· và có modal xác nhận
└─ Đáp ứng
   ├─ [P2] <1280px cột phụ xuống dưới cột chính
   └─ [P2] <768px tabs cuộn ngang, hành động chính ở thanh đáy
```

**Ước tính màn:** 14 case design + 0 case checklist = **14**.

### ChiTietLopHoc.dc.html — Chi tiết lớp học

**Control đọc được:** Badge «Chờ khóa số liệu», «Kết hợp»; «Sửa thông tin», «Khóa số liệu», ···; Alert «Còn 1 buổi chưa có kết quả điểm danh» + «Xem buổi thiếu»; HỌC VIÊN / BUỔI ĐÃ HỌC / CHUYÊN CẦN / LƯỢT DỰ KIẾN; tabs Thông tin chung, Học viên, Buổi học, Điểm danh, Minh chứng, Lịch sử thay đổi; Thông tin lớp, Giáo viên và phụ trách, Tính lượt người học, Tiến trình lớp, Hoạt động gần đây, Lối tắt (Điểm danh buổi gần nhất, Xuất danh sách học viên, Xem trên trang công khai).

| Control | Mục checklist (số case) | Lần | Case |
|---|---|---|---|
| Cả màn (bố cục, bàn phím; responsive; đối chiếu nhãn với design) | §1 (19) + §22 (10) + §23 (7) | 1 | 36 |
| Màn xem chi tiết | §17 (10) | 1 | 10 |
| Nút Sửa thông tin, Khóa số liệu, ··· | §13.1 (9) | 1 | 9 |
| Modal xác nhận (khóa, phá hủy) | §14 (12) | 1 | 12 |
| Tiến trình lớp theo vai trò | §16 (15) | 1 | 15 |
| Liên kết alert, lối tắt | §12 (10) | 1 | 10 |

**Case cũ đã phủ:** LH_04, LH_05, LH_17–LH_19 (sửa, kết thúc, vòng đời), KSL_01–KSL_11 (khóa, sửa sau khóa), DD_* (điểm danh).

**Nhánh case mới:**

```
ChiTietLopHoc
├─ Header + Alert
│  ├─ [P2] Badge trạng thái và hình thức cạnh tên; dòng meta mã · chương trình · «Cập nhật … bởi …»
│  ├─ [P1] Alert buổi thiếu đếm đúng; «Xem buổi thiếu» tới đúng buổi
│  └─ [P1] Còn buổi thiếu vẫn khóa được (D-20), không bị nút chặn
├─ Dải tóm tắt
│  ├─ [P2] HỌC VIÊN và «sĩ số tối đa» khớp tab Học viên
│  ├─ [P2] BUỔI ĐÃ HỌC «x/y» và số buổi chờ điểm danh
│  ├─ [P2] CHUYÊN CẦN % khớp điểm danh (Muộn, Về sớm tính tham dự — D-32 Q-EL-126)
│  └─ [P0] LƯỢT DỰ KIẾN = số học viên có mặt ≥1 buổi (D-17)
├─ Khối nội dung
│  ├─ [P2] Huy hiệu số trên tab khớp số bản ghi
│  ├─ [P2] Tiến trình 6 mốc đúng ngày, mốc chưa tới hiện chờ
│  ├─ [P2] «Hoạt động gần đây» ghi đúng người, việc, giờ
│  ├─ [P2] «Xuất danh sách học viên» tải tệp khớp tab Học viên
│  └─ [P2] «Xem trên trang công khai» — lớp đã kết thúc không còn trên portal (D-24) [PENDING Q-NEW-DW-9]
└─ Đã khóa số liệu
   ├─ [P1] Badge «Đã khóa», Alert ghi ai khóa, khi nào
   └─ [P0] Nút Sửa: ẩn (design) hay còn và đòi lý do (D-20) [PENDING Q-NEW-DW-10]
```

**Ước tính màn:** 14 case design + 92 case checklist = **106**.

## Sheet «UI-TT Chi tiết học viên» · prefix `UIHV_`

### ChiTietHocVien.dc.html — Chi tiết hồ sơ học viên

**Control đọc được:** Badge «Đang học»; «Sửa hồ sơ», «Ghi danh vào lớp», ···; LỚP ĐÃ THAM GIA / LƯỢT NGƯỜI HỌC / BUỔI CÓ MẶT / THẺ HỌC VIÊN; tabs Thông tin chung, Lớp đã tham gia, Điểm danh, Tài liệu, Lịch sử thay đổi; Thông tin cá nhân (CCCD, SĐT che + nút «Hiện»); Địa chỉ và liên hệ; bảng lớp; Thẻ (In thẻ, Cấp lại); Dữ liệu cá nhân (Xem biên bản); Hoạt động gần đây.

| Control | Mục checklist (số case) | Lần | Case |
|---|---|---|---|
| Cả màn (bố cục, bàn phím; responsive; đối chiếu nhãn với design) | §1 (19) + §22 (10) + §23 (7) | 1 | 36 |
| Màn xem chi tiết | §17 (10) | 1 | 10 |
| Bảng lớp đã tham gia | §15.2 (14) + §15.4 (6) | 1 | 20 |
| Nút Sửa hồ sơ, Ghi danh, ···, In thẻ | §13.1 (9) | 1 | 9 |
| Modal xác nhận Cấp lại thẻ | §14 (12) | 1 | 12 |
| Liên kết «Xem tất cả», «Xem biên bản» | §12 (10) | 1 | 10 |

**Case cũ đã phủ:** HVHS_01–HVHS_20, HVTHE_01–HVTHE_07, GD_03/GD_09 (ghi danh), QTDL_08 (ghi nhận đồng ý). Chưa phủ: che/hiện CCCD–SĐT trên màn này, tổng hợp số liệu học viên.

**Nhánh case mới:**

```
ChiTietHocVien
├─ Che và hiện dữ liệu
│  ├─ [P0] CCCD, SĐT mặc định che; response trang không chứa số đầy đủ
│  ├─ [P0] BGĐ / cán bộ được giao bấm «Hiện» thấy đủ (D-33 Q-EL-11)
│  ├─ [P0] Vai khác không có nút «Hiện» hoặc bị từ chối
│  ├─ [P1] Mỗi lần xem đầy đủ được ghi nhật ký
│  └─ [P2] F5 / rời màn → che lại [ASSUMPTION]
├─ Dải tóm tắt
│  ├─ [P2] LỚP ĐÃ THAM GIA theo năm học khớp bảng
│  ├─ [P1] LƯỢT NGƯỜI HỌC «đã khóa · chờ xác nhận» khớp (2 lớp = 2 lượt, D-18)
│  ├─ [P2] BUỔI CÓ MẶT «x/y» và % đúng
│  └─ [P2] THẺ «Đã cấp» / chưa cấp đúng trạng thái
└─ Thẻ và đồng ý
   ├─ [P2] «In thẻ» mở bản in đúng mã, tên
   ├─ [P2] «Xem biên bản» hiện đúng ngày và người ghi nhận đồng ý
   └─ [P2] Hồ sơ chưa đồng ý → khối Dữ liệu cá nhân cảnh báo, không chặn (D-33 Q-EL-73)
```

**Ước tính màn:** 12 case design + 97 case checklist = **109**.

## Sheet «UI-CK Khung công khai» · prefix `UIPK_`

### (header/footer chung của CK-GioiThieu, KhoaHoc, KhoaHoc-ChiTiet, TinTuc, TinChiTiet) — Khung trang công khai Trung tâm

**Control đọc được:** Dải trên «Cổng thông tin…», «Chữ lớn», «Tương phản cao», «Đăng nhập»; logo + tên; menu Trang chủ, Khóa học, Tin tức, thông báo, Liên hệ (trang chủ có thêm «Tài liệu»); nút «Tìm kiếm trên trang»; footer LIÊN HỆ, GIỜ TIẾP NHẬN, LIÊN KẾT, câu dẫn chỉ số 4 TT 42.

| Control | Mục checklist (số case) | Lần | Case |
|---|---|---|---|
| Menu, liên kết header/footer | §12 (10) | 1 | 10 |
| Nút Chữ lớn, Tương phản cao, Tìm kiếm, Đăng nhập | §13.1 (9) | 1 | 9 |
| SEO / kỹ thuật cổng | §24.1 (5) + §24.2 (3) | 1 | 8 |

**Case cũ đã phủ:** HVCL_01–HVCL_04 (chữ lớn: bật, tắt, giữ trạng thái, 360px). Tương phản cao: 0 case.

**Nhánh case mới:**

```
Khung công khai
├─ Tương phản cao
│  ├─ [P2] Bật → đổi giao diện mọi vùng, chữ đọc được
│  ├─ [P3] Tắt → về thường
│  ├─ [P3] Giữ trạng thái khi chuyển trang, F5
│  └─ [P3] Bật đồng thời Chữ lớn không vỡ
├─ Điều hướng
│  ├─ [P2] Menu đang chọn nổi bật đúng trang
│  ├─ [P2] «Liên hệ» cuộn tới khối liên hệ từ mọi trang
│  ├─ [P2] «Tìm kiếm trên trang» mở ô tìm và cho kết quả [PENDING Q-NEW-DW-11]
│  ├─ [P2] Mobile: nút «Mở menu» mở/đóng đủ mục
│  └─ [P3] Tên đơn vị ở header, hero, footer cùng một đơn vị (D-14)
└─ Tiếp cận
   ├─ [P3] «Bỏ qua tới nội dung chính» hoạt động
   └─ [P3] prefers-reduced-motion tắt chuyển động trang chủ
```

**Ước tính màn:** 11 case design + 27 case checklist = **38**.

## Sheet «UI-CK Đăng nhập, đăng ký» · prefix `UIDN_`

### CK-DangNhap.dc.html — Đăng nhập người dân (SĐT + OTP)

**Control đọc được:** Cột giới thiệu 3 lợi ích + «Cán bộ thôn/bản/tổ có thể đăng ký giúp»; «Về trang chủ»; «Số điện thoại» tiền tố +84; «Nhận mã xác nhận»; «Tạo tài khoản».

| Control | Mục checklist (số case) | Lần | Case |
|---|---|---|---|
| Cả màn (bố cục, bàn phím; responsive; đối chiếu nhãn với design) | §1 (19) + §22 (10) + §23 (7) | 1 | 36 |
| Ô Số điện thoại (+84) | §2.1 (33) + §2.4 (13) | 1 | 46 |
| Nút Nhận mã xác nhận | §13.1 (9) | 1 | 9 |
| Đăng nhập / đăng xuất | §21 (7) | 1 | 7 |
| Liên kết | §12 (10) | 1 | 10 |

**Case cũ đã phủ:** HVTK_01, HVTK_06, HVTK_07.

**Nhánh case mới:**

```
CK-DangNhap
└─ Luồng UI
   ├─ [P1] Số hợp lệ → sang màn nhập mã, số hiện dạng che
   ├─ [P2] Nhập «09…» cùng tiền tố +84 → chuẩn hóa một số, không thành +8409 [PENDING Q-NEW-DW-12]
   ├─ [P2] Enter trong ô SĐT = «Nhận mã xác nhận»
   ├─ [P2] Bấm liên tiếp chỉ gửi một mã
   └─ [P2] «Về trang chủ», «Tạo tài khoản» đúng đích
```

**Ước tính màn:** 5 case design + 108 case checklist = **113**.

### CK-DangKy.dc.html — Đăng ký tài khoản web

**Control đọc được:** Họ và tên*, Ngày sinh* (dd/mm/yyyy), Số điện thoại* (+84), Email (không bắt buộc), Tỉnh, thành phố*, Xã, phường*, Thôn, bản, tổ dân phố*, Địa chỉ (không bắt buộc), «Đăng ký», «Đăng nhập». Không thấy ô CCCD và ô đồng ý dữ liệu.

| Control | Mục checklist (số case) | Lần | Case |
|---|---|---|---|
| Cả màn (bố cục, bàn phím; responsive; đối chiếu nhãn với design) | §1 (19) + §22 (10) + §23 (7) | 1 | 36 |
| Họ và tên | §2.1 (33) | 1 | 33 |
| Ngày sinh | §5 (20) | 1 | 20 |
| Số điện thoại | §2.1 (33) + §2.4 (13) | 1 | 46 |
| Email | §2.1 (33) + §2.3 (16) | 1 | 49 |
| Tỉnh, Xã, Thôn (droplist; có ô tìm thì đổi sang mục 4) | §3 (20) | 3 | 60 |
| Phụ thuộc Tỉnh → Xã → Thôn | §4.4 (7) | 1 | 7 |
| Địa chỉ | §2.1 (33) | 1 | 33 |
| Nút Đăng ký | §13.1 (9) | 1 | 9 |
| Liên kết | §12 (10) | 1 | 10 |

**Case cũ đã phủ:** HVTK_01–05, HVTK_08, HVTK_09, HVDL_01, HVDL_06, QTDL_13 (đồng ý).

**Nhánh case mới:**

```
CK-DangKy
└─ Đối chiếu design
   ├─ [P0] Có ô tự tích đồng ý xử lý dữ liệu, không tích sẵn (D-33 Q-EL-73) — design thiếu [PENDING Q-NEW-DW-13]
   ├─ [P1] CCCD từ 14 tuổi: có ô nhập hay không [PENDING Q-NEW-DW-14]
   ├─ [P3] Gợi ý «Dùng để đăng nhập và nhận lịch học», «Dùng để gợi ý lớp học gần bạn»
   └─ [P2] Xã, Thôn khóa khi chưa chọn cấp trên [ASSUMPTION]
```

**Ước tính màn:** 4 case design + 303 case checklist = **307**.

### CK-NhapMa.dc.html — Nhập mã xác nhận

**Control đọc được:** «Quay lại», «0912 *** 678», «Đổi số», 6 ô «Chữ số 1…6» (inputmode numeric, maxlength 1), «Gửi lại sau 00:45», «Xác nhận», «Không chia sẻ mã này».

| Control | Mục checklist (số case) | Lần | Case |
|---|---|---|---|
| Cả màn (bố cục, bàn phím; responsive; đối chiếu nhãn với design) | §1 (19) + §22 (10) + §23 (7) | 1 | 36 |
| 6 ô mã (tính một control) | §2.1 (33) | 1 | 33 |
| Nút Xác nhận, Gửi lại, Quay lại | §13.1 (9) | 1 | 9 |
| Liên kết «Đổi số» | §12 (10) | 1 | 10 |

**Case cũ đã phủ:** HVTK_01 (đăng nhập OTP, bypass D-11). Quy tắc OTP đã chốt D-29 Q-EL-30 nhưng chưa có case riêng cho màn này.

**Nhánh case mới:**

```
CK-NhapMa
├─ 6 ô mã
│  ├─ [P2] Gõ 1 số tự nhảy ô kế [ASSUMPTION]
│  ├─ [P2] Backspace lùi ô
│  ├─ [P1] Dán 6 số điền đủ 6 ô
│  ├─ [P2] Chữ, ký tự đặc biệt không nhận
│  ├─ [P1] Thiếu số → không xác nhận được
│  └─ [P3] Autofill mã SMS trên điện thoại
├─ OTP (D-29; môi trường bypass thì Not test)
│  ├─ [P0] Mã sai bị từ chối
│  ├─ [P0] Mã đã dùng không dùng lại được
│  ├─ [P1] Mã quá 10 phút bị từ chối
│  └─ [P0] Thử sai liên tục bị giới hạn (ghi số lần)
└─ Gửi lại
   ├─ [P2] Đang đếm ngược không bấm gửi lại được; ghi số giây
   ├─ [P2] Hết đếm ngược gửi lại được, mã cũ mất hiệu lực [ASSUMPTION]
   └─ [P2] «Đổi số» về màn nhập số, sửa được
```

**Ước tính màn:** 13 case design + 88 case checklist = **101**.

## Sheet «UI-CK Đăng ký lớp» · prefix `UIDK_`

### CK-DangKyKhoaHoc-Khach.dc.html — Popup đăng ký lớp – chưa đăng nhập

**Control đọc được:** Dialog «Đăng nhập để đăng ký lớp học», tên lớp, «Khai giảng…», nút Đóng, «Đăng nhập», «Tạo tài khoản mới».

| Control | Mục checklist (số case) | Lần | Case |
|---|---|---|---|
| Cả màn (bố cục, bàn phím; responsive; đối chiếu nhãn với design) | §1 (19) + §22 (10) + §23 (7) | 1 | 36 |
| Popup | §14 (12) | 1 | 12 |
| Đăng nhập, Tạo tài khoản mới, Đóng | §12 (10) | 1 | 10 |

**Case cũ đã phủ:** HVDK_02 (luồng quét QR khi chưa đăng nhập).

**Nhánh case mới:**

```
CK-DangKyKhoaHoc-Khach
└─ Từ trang khóa học
   ├─ [P1] «Đăng ký lớp này» khi chưa đăng nhập hiện popup đúng tên lớp, ngày khai giảng
   ├─ [P1] Đăng nhập xong quay lại phiếu của đúng lớp đã chọn
   └─ [P1] Tạo tài khoản mới xong quay lại đúng lớp [ASSUMPTION]
```

**Ước tính màn:** 3 case design + 58 case checklist = **61**.

### CK-DangKyKhoaHoc.dc.html — Phiếu đăng ký lớp – đã đăng nhập

**Control đọc được:** «Hạn đăng ký», ảnh lớp, thông tin lớp, «Còn 8 / 30 chỗ»; «Sửa hồ sơ»; Họ và tên* (điền sẵn), Số điện thoại* (chỉ đọc, «Đã xác minh»), Email, Xã*, Thôn*, Ghi chú cho Trung tâm, ô đồng ý* + «Xem cách bảo vệ dữ liệu»; «Hủy», «Gửi đăng ký»; trạng thái «Đã gửi đăng ký» với «Xem lớp học khác», «Xem đăng ký của tôi».

| Control | Mục checklist (số case) | Lần | Case |
|---|---|---|---|
| Cả màn (bố cục, bàn phím; responsive; đối chiếu nhãn với design) | §1 (19) + §22 (10) + §23 (7) | 1 | 36 |
| Họ và tên (điền sẵn) | §2.1 (33) | 1 | 33 |
| Số điện thoại chỉ đọc | §2.8 (4) | 1 | 4 |
| Email | §2.1 (33) + §2.3 (16) | 1 | 49 |
| Xã, Thôn | §3 (20) | 2 | 40 |
| Phụ thuộc Xã → Thôn | §4.4 (7) | 1 | 7 |
| Ghi chú cho Trung tâm | §2.1 (33) + §2.10 (8) | 1 | 41 |
| Ô đồng ý dữ liệu | §6.1 (12) | 1 | 12 |
| Popup phiếu | §14 (12) | 1 | 12 |
| Hủy, Gửi đăng ký, Sửa hồ sơ | §13.1 (9) | 1 | 9 |
| Liên kết | §12 (10) | 1 | 10 |

**Case cũ đã phủ:** GD_01, GD_04–GD_14 (đăng ký, sĩ số, chờ, hủy, trùng), HVDK_01–HVDK_08, HVCL_01.

**Nhánh case mới:**

```
CK-DangKyKhoaHoc
├─ Điền sẵn
│  ├─ [P1] Họ tên, SĐT, email, xã, thôn lấy đúng từ hồ sơ; hồ sơ thiếu email hiện «Hồ sơ chưa có email»
│  ├─ [P1] Sửa trên phiếu không đổi hồ sơ tài khoản
│  └─ [P2] «Sửa hồ sơ» mở đúng hồ sơ; quay lại phiếu còn dữ liệu [ASSUMPTION]
├─ Hạn và chỗ
│  ├─ [P0] Quá «Hạn đăng ký» không gửi được, kể cả mở URL trực tiếp [PENDING Q-NEW-DW-15]
│  ├─ [P2] Đúng ngày hạn vẫn gửi được [PENDING Q-NEW-DW-15]
│  └─ [P2] «Còn x/y chỗ» cập nhật sau đăng ký
└─ Sau gửi
   ├─ [P1] «Đã gửi đăng ký» hiện đúng SĐT che, câu «xác nhận trong 2 ngày làm việc» [PENDING Q-NEW-DW-16]
   ├─ [P1] «Xem đăng ký của tôi» thấy bản ghi vừa gửi
   ├─ [P2] «Xem lớp học khác» về danh mục
   └─ [P2] Back / F5 sau gửi không tạo đăng ký thứ hai
```

**Ước tính màn:** 10 case design + 253 case checklist = **263**.

## Sheet «UI-CK Trang chủ» · prefix `UITC_`

### CK-GioiThieu.dc.html — Trang chủ cổng Trung tâm

**Control đọc được:** Hero + «Xem khóa học đang mở», «Liên hệ Trung tâm», 3 thẻ nổi; 4 số liệu; 3 thẻ khóa học + «Xem tất cả»; 4 tài liệu (Video/PDF/Bài giảng/Âm thanh) + «Xem»; 4 tin; khối Giới thiệu + Thông tin Trung tâm; 4 điểm học + «Xem tất cả địa điểm».

| Control | Mục checklist (số case) | Lần | Case |
|---|---|---|---|
| Cả màn (bố cục, bàn phím; responsive; đối chiếu nhãn với design) | §1 (19) + §22 (10) + §23 (7) | 1 | 36 |
| Liên kết, thẻ | §12 (10) | 1 | 10 |
| Nút CTA | §13.1 (9) | 1 | 9 |
| Trạng thái rỗng từng khối | §15.4 (6) | 1 | 6 |

**Case cũ đã phủ:** HLT_01–HLT_05, HLT_07 (nội dung lên portal), HLC_01, HLC_02, HLC_06, HLC_10, HLC_13 (tài liệu), TTHS_06.

**Nhánh case mới:**

```
CK-GioiThieu
├─ Khối và liên kết
│  ├─ [P2] CTA hero cuộn/đi đúng đích
│  ├─ [P2] 3 thẻ nổi hero mở đúng lớp / tin
│  ├─ [P2] 4 số liệu khớp dữ liệu danh sách tương ứng (không chấm giá trị mẫu — D-14)
│  ├─ [P2] Khối khóa học xếp «sắp khai giảng», chỉ lớp đang mở đăng ký (D-35)
│  ├─ [P2] Khối tài liệu chỉ tài liệu công khai; meta đúng loại (phút/trang/bài)
│  ├─ [P2] Khối tin mới nhất trước
│  ├─ [P3] «Xem tất cả» của khóa học, tài liệu, tin, địa điểm tới đúng trang [PENDING Q-NEW-DW-17]
│  ├─ [P2] Điểm học lấy đúng danh mục điểm học
│  └─ [P3] Ảnh thiếu → ảnh thay thế, không vỡ thẻ
└─ Nội dung
   ├─ [P3] Không còn placeholder [Họ tên Giám đốc], [Địa chỉ Trung tâm], [Số điện thoại]
   └─ [P3] «Giờ tiếp nhận» ở khối thông tin và footer thống nhất
```

**Ước tính màn:** 11 case design + 61 case checklist = **72**.

## Sheet «UI-CK Khóa học» · prefix `UIKH_`

### CK-KhoaHoc.dc.html — Danh mục khóa học

**Control đọc được:** «Tìm khóa học» (VD: tin học văn phòng); nút «Bộ lọc» + số đang áp dụng; 4 lọc chọn nhiều Tình trạng, Chủ đề, Hình thức học, Điểm học tập (có đếm); chip bỏ lọc, «Xóa bộ lọc»; «n khóa học»; «Sắp xếp: Khai giảng sớm nhất»; thẻ khóa; phân trang «Trang sau»; khối «Chưa thấy lớp bạn cần?».

| Control | Mục checklist (số case) | Lần | Case |
|---|---|---|---|
| Cả màn (bố cục, bàn phím; responsive; đối chiếu nhãn với design) | §1 (19) + §22 (10) + §23 (7) | 1 | 36 |
| Ô Tìm khóa học | §2.6 (9) | 1 | 9 |
| 4 bộ lọc chọn nhiều | §4.2 (13) | 4 | 52 |
| Sắp xếp | §3 (20) | 1 | 20 |
| Phân trang, thứ tự, rỗng | §15.1 (12) + §15.3 (6) + §15.4 (6) | 1 | 24 |
| Thẻ, Xem chi tiết, Liên hệ | §12 (10) | 1 | 10 |

**Case cũ đã phủ:** HLC_02–HLC_05, LH_14–LH_16, HVDK_08, HLT_03.

**Nhánh case mới:**

```
CK-KhoaHoc
└─ Panel lọc (theo logic prototype)
   ├─ [P2] Nút «Bộ lọc» đóng/mở panel, số huy hiệu = số giá trị đang chọn
   ├─ [P2] Chọn ≥2 giá trị: ô hiện «giá trị đầu +n»
   ├─ [P2] Mỗi lúc chỉ một danh sách mở; bấm ngoài thì đóng
   ├─ [P2] Chip «Bỏ lọc …» gỡ đúng một giá trị
   ├─ [P1] Nhiều nhóm lọc cùng lúc = giao (AND), trong nhóm = hợp (OR) [ASSUMPTION]
   ├─ [P2] Số đếm cạnh mỗi giá trị khớp kết quả
   ├─ [P2] Trạng thái lọc mặc định khi mở trang [PENDING Q-NEW-DW-18]
   ├─ [P2] «n khóa học» khớp số thẻ toàn bộ trang
   └─ [P3] Back từ chi tiết giữ bộ lọc [ASSUMPTION]
```

**Ước tính màn:** 9 case design + 151 case checklist = **160**.

### CK-KhoaHoc-Mobile.dc.html — Danh mục khóa học – điện thoại (cùng control, khác bố cục)

**Control đọc được:** «Mở menu», «Cài đặt hiển thị: chữ lớn, tương phản cao», tìm, bộ lọc, sắp xếp, thẻ một cột.

| Control | Mục checklist (số case) | Lần | Case |
|---|---|---|---|
| Cả màn (bố cục, bàn phím; responsive; đối chiếu nhãn với design) | §1 (19) + §22 (10) + §23 (7) | 1 | 36 |

**Case cũ đã phủ:** HVCL_04 (360px chữ lớn). Control tìm/lọc/sắp xếp dùng bộ case của CK-KhoaHoc, chạy lại ở 390px là 1 lá dưới.

**Nhánh case mới:**

```
CK-KhoaHoc-Mobile
└─ Riêng mobile
   ├─ [P2] 390px: panel lọc, danh sách chọn không tràn màn, cuộn được
   ├─ [P2] «Cài đặt hiển thị» mở, bật chữ lớn / tương phản cao
   ├─ [P2] Thẻ một cột, nút vùng chạm đủ bấm
   └─ [P2] Tìm, lọc, sắp xếp ra cùng kết quả như desktop
```

**Ước tính màn:** 4 case design + 36 case checklist = **40**.

### CK-KhoaHoc-ChiTiet.dc.html — Chi tiết khóa học

**Control đọc được:** Breadcrumb; badge «Mở đăng ký», chủ đề, hình thức; Giới thiệu; Nội dung học 4 phần; Bạn cần chuẩn bị; Học phí, Thời lượng, Số lớp đang mở, Đối tượng; «Chọn lớp học»: 3 lớp (còn chỗ / «Hết chỗ» – «Đã đủ học viên») + «Đăng ký lớp này»; «Khóa học khác đang mở»; thanh tiến độ chỗ (progressbar).

| Control | Mục checklist (số case) | Lần | Case |
|---|---|---|---|
| Cả màn (bố cục, bàn phím; responsive; đối chiếu nhãn với design) | §1 (19) + §22 (10) + §23 (7) | 1 | 36 |
| Màn xem chi tiết | §17 (10) | 1 | 10 |
| Liên kết, khóa liên quan | §12 (10) | 1 | 10 |
| Đăng ký lớp này | §13.1 (9) | 1 | 9 |

**Case cũ đã phủ:** HLC_01, HLC_02, HLC_05, GD_06, GD_14.

**Nhánh case mới:**

```
CK-KhoaHoc-ChiTiet
└─ Chọn lớp
   ├─ [P1] Mỗi thẻ lớp đúng địa điểm, lịch, khai giảng, hạn đăng ký, «Còn x/y»
   ├─ [P2] Thanh tiến độ chỗ khớp số
   ├─ [P2] «Số lớp đang mở: n còn chỗ · m đã đủ» khớp thẻ
   ├─ [P0] Lớp hết chỗ: vào danh sách chờ được (D-25) hay chỉ «Đã đủ học viên» (design) [PENDING Q-NEW-DW-19]
   ├─ [P1] Lớp quá hạn đăng ký không còn nút đăng ký [PENDING Q-NEW-DW-15]
   ├─ [P2] Khóa không còn lớp mở: trạng thái rỗng
   └─ [P2] URL khóa chưa công bố / không tồn tại → trang lỗi thân thiện
```

**Ước tính màn:** 7 case design + 65 case checklist = **72**.

## Sheet «UI-CK Tin tức» · prefix `UITT_`

### CK-TinTuc.dc.html — Tin tức, thông báo

**Control đọc được:** Tabs Tất cả 24 / Thông báo 9 / Tin hoạt động 13 / Văn bản 2; bài nổi bật + «Đọc tiếp»; danh sách; phân trang «1 2 Trang sau»; cột «Cần chú ý», «Khóa học đang mở đăng ký».

| Control | Mục checklist (số case) | Lần | Case |
|---|---|---|---|
| Cả màn (bố cục, bàn phím; responsive; đối chiếu nhãn với design) | §1 (19) + §22 (10) + §23 (7) | 1 | 36 |
| Phân trang, rỗng | §15.1 (12) + §15.4 (6) | 1 | 18 |
| Liên kết bài, khóa | §12 (10) | 1 | 10 |

**Case cũ đã phủ:** HLT_07, HLT_10, HLT_11, HLC_06, HLC_07, HLC_09.

**Nhánh case mới:**

```
CK-TinTuc
└─ Tabs và cột phụ
   ├─ [P2] Số trên tab khớp số bài; Tất cả = tổng 3 loại
   ├─ [P2] Đổi tab lọc đúng loại, phân trang về trang 1
   ├─ [P3] Tab không có bài → trạng thái rỗng
   ├─ [P2] Bài nổi bật không lặp trong danh sách [ASSUMPTION]
   ├─ [P2] «Cần chú ý» chỉ hạn/khai giảng chưa qua [ASSUMPTION]
   └─ [P3] Số chỗ ở cột phụ cùng cách ghi với thẻ lớp [PENDING Q-NEW-DW-20]
```

**Ước tính màn:** 6 case design + 64 case checklist = **70**.

### CK-TinChiTiet.dc.html — Chi tiết tin

**Control đọc được:** Loại, ngày đăng, «Ban biên tập Trung tâm», tiêu đề, sapo, ảnh + chú thích, 3 mục nội dung, «Tệp đính kèm» PDF + «Tải về», «Xem khóa học liên quan», «In trang», «Tin mới khác».

| Control | Mục checklist (số case) | Lần | Case |
|---|---|---|---|
| Cả màn (bố cục, bàn phím; responsive; đối chiếu nhãn với design) | §1 (19) + §22 (10) + §23 (7) | 1 | 36 |
| Màn xem chi tiết | §17 (10) | 1 | 10 |
| Tải về, In trang, liên quan | §13.1 (9) | 1 | 9 |
| Liên kết | §12 (10) | 1 | 10 |

**Case cũ đã phủ:** HLT_07, HLT_10, HLT_11, HLC_06, HLC_09.

**Nhánh case mới:**

```
CK-TinChiTiet
└─ Đính kèm, in, lỗi
   ├─ [P1] «Tải về» đúng tệp, tên, loại, dung lượng hiển thị khớp
   ├─ [P3] Bài không có tệp / ảnh / khóa liên quan → ẩn khối
   ├─ [P3] «In trang» bản in chỉ nội dung bài
   ├─ [P2] «Tin mới khác» không gồm bài đang xem
   └─ [P1] URL bài đã gỡ / nháp → trang không tìm thấy, không lộ nội dung
```

**Ước tính màn:** 5 case design + 65 case checklist = **70**.

## Sheet «UI-CK Cổng Sở» · prefix `UISO_`

### CK-So-TrangChu.dc.html — Trang chủ cổng công khai của Sở

**Control đọc được:** Header Sở, «Đăng nhập», menu 8 mục, «Tìm kiếm»; carousel 3 tin (trước/sau, 3 chấm, tạm dừng/tiếp tục); 4 số liệu; tab tin 5 nhóm; Giới thiệu + 6 chỉ số; thẻ Trung tâm (Đạt / Đang xây dựng); khóa học theo 6 tab, nút trước (disabled)/tiếp; tài liệu + lượt; bảng văn bản 4 dòng + tải; «Cần hỗ trợ?»; footer.

| Control | Mục checklist (số case) | Lần | Case |
|---|---|---|---|
| Cả màn (bố cục, bàn phím; responsive; đối chiếu nhãn với design) | §1 (19) + §22 (10) + §23 (7) | 1 | 36 |
| Menu, liên kết | §12 (10) | 1 | 10 |
| Nút carousel, tải, tìm kiếm | §13.1 (9) | 1 | 9 |
| Trạng thái rỗng từng khối | §15.4 (6) | 1 | 6 |
| SEO / kỹ thuật cổng | §24.1 (5) + §24.2 (3) | 1 | 8 |

**Case cũ đã phủ:** Không có case cho giao diện cổng Sở (HLS_* là chức năng trong cổng cán bộ Sở; D-13 có domain portal Sở).

**Nhánh case mới:**

```
CK-So-TrangChu
├─ Carousel (theo logic prototype)
│  ├─ [P2] Trước/Sau quay vòng 3 tin
│  ├─ [P2] Bấm chấm 01–03 tới đúng tin, chấm đang chọn nổi bật
│  ├─ [P2] Tự chuyển; «Tạm dừng» dừng, «Tiếp tục» chạy lại
│  ├─ [P3] Reduced motion / Tab vào carousel
│  └─ [P2] «Đọc bài viết» đúng bài đang hiện
└─ Khối nội dung
   ├─ [P2] Tab tin lọc đúng nhóm
   ├─ [P2] Tab khóa học lọc đúng nhóm
   ├─ [P2] Nút khóa học trước disabled ở đầu, tiếp disabled ở cuối
   ├─ [P2] Thẻ Trung tâm: nhãn «Đạt Trung tâm học tập số» / «Đang xây dựng» khớp kết quả chỉ số [PENDING Q-NEW-DW-21]
   ├─ [P1] Tải văn bản đúng tệp từng dòng
   ├─ [P3] Văn bản còn placeholder [Số]/[Ngày] không được lên bản giao
   ├─ [P2] Menu neo cuộn đúng khối (Văn bản, Liên hệ…)
   ├─ [P2] Tìm kiếm trả kết quả [PENDING Q-NEW-DW-11]
   └─ [P2] Không hiện dữ liệu cá nhân học viên trên cổng Sở ngoài nội dung đã công bố
```

**Ước tính màn:** 14 case design + 69 case checklist = **83**.

## Sheet «UI Bảo mật, bù phủ» · prefix `UIBP_` · Coverage Category = AUDIT-BU-PHU

Nguồn: site-audit A/B/C/D (không từ design). §19 chỉ chạy khi gọi tên lane security (R-43).

| Phạm vi | Mục | Case |
|---|---|---|
| Mục 19 — ô nhập cổng công khai (lane security) | §19 | 39 |
| Mục 19 — ô nhập cổng quản trị (lane security) | §19 | 39 |

```
AUDIT-BU-PHU
├─ [P0] Phân quyền ngoài UI: API danh sách/chi tiết sau các màn admin bằng token sai vai → 403 (chỉ phần màn design: khóa hàng loạt, hiện CCCD/SĐT, KPI lớp, lưới tài khoản, AdminCenter)
├─ [P0] Token người dân gọi API cổng quản trị → 403
├─ [P0] Chưa đăng nhập gọi API phiếu đăng ký / «đăng ký của tôi» → 401/403
├─ [P1] Đăng xuất rồi Back ở màn chi tiết học viên không thấy dữ liệu
├─ [P1] Upload «Nhập từ Excel»: .exe / .html đổi đuôi .xlsx bị từ chối (D-29 Q-EL-104)
├─ [P2] Heuristic: lỗi 4xx/5xx khi tải lưới, KPI có hiện ra UI
├─ [P2] Heuristic: không còn key chưa dịch, không lẫn Anh–Việt ở 17 màn
├─ [P2] Route công khai gõ sai → 404 thân thiện, không key chưa dịch
├─ [P2] 1366px: 17 màn không tràn ngang, cột Thao tác không che dữ liệu
├─ [P2] 390px: 17 màn + popup không tràn ngang, popup không cắt đáy
├─ [P3] Hiệu năng tải lạnh trang chủ cổng TT, cổng Sở (ghi số đo)
└─ [P3] Hiệu năng tải lạnh danh sách lớp, tài khoản (ghi số đo)
```

Không sinh lại: vòng đời phiên khi khóa tài khoản (UBTI_04/05), tra cứu tài liệu nội bộ (HLC_12), IDOR yêu cầu dữ liệu (HVDL_07/08), phạm vi xã qua URL/request (QTDV_12/13).

## Chỗ hở và câu hỏi

Câu sẵn có chặn chạy: Q-EL-01 (tài khoản theo vai: quản trị đơn vị, vận hành, thôn, dân), Q-EL-37 (`admin_dongkinh` không tải list lớp/hồ sơ), Q-EL-109 (kênh tin, nếu kiểm nhắc lịch qua SMS), Q-EL-158 (vai Điều phối viên trong bộ lọc vai trò).

| Mã tạm | Câu hỏi | Ai |
|---|---|---|
| Q-NEW-DW-1 | Trạng thái thu gọn menu có được nhớ không? | Dev |
| Q-NEW-DW-2 | KPI «Đã khóa 1.012 / chờ xác nhận 233» và alert «lượt chỉ ghi nhận chính thức sau khi khóa», «Ghi lượt chính thức: tự động sau khi khóa» trái D-17 (tính lượt ngay, không cần khóa). Giữ chữ nào? | BA |
| Q-NEW-DW-3 | «Bộ lọc khác» ở 3 lưới quản trị gồm ô nào? (design không vẽ) | BA/Design |
| Q-NEW-DW-4 | Có khóa số liệu hàng loạt không; lớp có «Cần kiểm tra» trong lô ghi lý do chung hay từng lớp? | BA |
| Q-NEW-DW-5 | Design dùng «Đang học / Chờ khóa số liệu / Đã khóa / Sắp mở»; D-32 là Nháp → Đã công bố → Đang học → Đã kết thúc → Đã khóa. «Sắp mở» = Đã công bố? Nháp hiện thế nào? | BA |
| Q-NEW-DW-6 | Luồng mời tài khoản: «Chờ kích hoạt», gửi lại lời mời, «Xem lý do» tạm khóa — có trong phạm vi không? | BA |
| Q-NEW-DW-7 | Design: đổi quyền có hiệu lực ở lần đăng nhập kế tiếp. Thu hồi quyền / khóa có cắt ngay phiên không (UBTI_05, QTDV_11)? | BA/Dev |
| Q-NEW-DW-8 | AdminCenter (nhánh tỉnh, tenant PA3) có trong phạm vi đợt này không (D-12 bám danh mục)? Domain, tài khoản? «Chờ giao quyền» đếm gì (KPI 2 nhưng lưới mẫu có nhánh nháp chưa giao)? | PO/Dev |
| Q-NEW-DW-9 | «Xem trên trang công khai» của lớp đã kết thúc/khóa mở gì, khi D-24 ẩn khỏi portal? | BA |
| Q-NEW-DW-10 | Design: lớp Đã khóa ẩn nút Sửa, có người «mở khóa»; D-20: sau khóa sửa được, bắt buộc lý do, không nói mở khóa. Theo bên nào? | BA |
| Q-NEW-DW-11 | Nút «Tìm kiếm trên trang» / «Tìm kiếm» cổng công khai mở gì, tìm trong phạm vi nào? (design chưa vẽ) | Design |
| Q-NEW-DW-12 | Ô +84 nhận cả «0912…» và «912…» không? | Dev |
| Q-NEW-DW-13 | Màn đăng ký design thiếu ô đồng ý dữ liệu, trái D-33 Q-EL-73 (HVDL_01/06). Bổ sung ở đâu? | BA/Design |
| Q-NEW-DW-14 | Đăng ký tài khoản không có ô CCCD; D-33 Q-EL-11/67 yêu cầu CCCD từ 14 tuổi và nối hồ sơ theo CCCD. Thu CCCD lúc nào? | BA |
| Q-NEW-DW-15 | «Hạn đăng ký» lớp: ai đặt, có bao gồm ngày hạn, quá hạn thì sao? (decisions chưa có) | BA |
| Q-NEW-DW-16 | Đăng ký lớp phải chờ Trung tâm gọi xác nhận (2 ngày làm việc) hay vào lớp ngay? Chỗ có bị giữ trong lúc chờ? (liên quan GD_01, GD_13, Q-EL-61) | BA |
| Q-NEW-DW-17 | Trang đích «Xem tất cả tài liệu», «Xem tất cả địa điểm» chưa có design; menu trang chủ có «Tài liệu», trang khác không. Có trang Tài liệu riêng không? | Design |
| Q-NEW-DW-18 | Prototype mở sẵn lọc «Mở đăng ký» + «Tin học» nhưng vẫn hiện thẻ chủ đề khác. Mặc định thật? «Đã đóng (13)» có hiện không (D-35 Q-EL-108)? | BA/Design |
| Q-NEW-DW-19 | Lớp hết chỗ trên design không có nút vào danh sách chờ, trái D-25/D-33 Q-EL-61. Bổ sung nút? | BA/Design |
| Q-NEW-DW-20 | Cột phụ Tin tức ghi «12/30», «8/25» là còn chỗ hay đã đăng ký (thẻ lớp ghi «Còn 8 / 30 chỗ»)? | Design |
| Q-NEW-DW-21 | Nhãn «Đạt Trung tâm học tập số» trên cổng Sở lấy từ đâu (kỳ nào, đã xác nhận hay tạm tính)? | BA |
| Q-NEW-DW-22 | Design 23/12 có phải căn cứ chấm Pass/Fail cho nhãn, số đo (64/264/1280px), breakpoint, phím tắt không, hay lệch chỉ ghi «Spec mismatch» (D-31)? | QA lead / PO |
| Q-NEW-DW-23 | Câu «Để đăng ký, bạn liên hệ Trung tâm hoặc cán bộ thôn» (danh mục) và «đăng ký trực tiếp tại Trung tâm» (tin) trái nút đăng ký online (D-22). Sửa chữ? | BA |

## Lệch design với đặc tả / decisions

| # | Design | Căn cứ đã chốt | Câu |
|---|---|---|---|
| 1 | Lượt chỉ chính thức sau khóa; có «Chương trình … Đủ điều kiện» tính lượt | D-17: tính ngay, không cần khóa, không cờ chương trình | DW-2 |
| 2 | Đăng ký tài khoản không có ô đồng ý dữ liệu | D-33 Q-EL-73 | DW-13 |
| 3 | Đăng ký tài khoản không có CCCD | D-33 Q-EL-11, Q-EL-67 | DW-14 |
| 4 | Lớp hết chỗ chỉ ghi «Đã đủ học viên», không có danh sách chờ | D-25, D-33 Q-EL-61 | DW-19 |
| 5 | Lớp đã khóa ẩn nút Sửa, có «mở khóa» | D-20: sửa được kèm lý do | DW-10 |
| 6 | Trạng thái «Sắp mở», «Chờ khóa số liệu» | D-32 (vòng đời 5 trạng thái; «Chờ khóa» = đã kết thúc chưa khóa — khớp, «Sắp mở» không có) | DW-5 |
| 7 | Chữ «liên hệ Trung tâm/cán bộ thôn để đăng ký» | D-22: dân tự đăng ký | DW-23 |
| 8 | «Gọi xác nhận trong 2 ngày làm việc» | D-22 chỉ bỏ duyệt tài khoản; duyệt đăng ký lớp chưa rõ | DW-16 |
| 9 | Danh mục lọc «Đã đóng (13)» | D-35 Q-EL-108: ẩn lớp kết thúc/khóa khỏi danh sách đăng ký | DW-18 |
| 10 | AdminCenter nhánh tỉnh | Không thấy trong 701 case; D-13 không có domain | DW-8 |

**Hệ thật (ảnh probe, chỉ ghi nhận):** menu cổng Trung tâm là «Tổng quan / Trung tâm» với 14 mục, khác nhóm «Tổ chức lớp · Số liệu và chỉ số · Nội dung»; navbar có «Tiếng Việt», chưa thấy «Chuyển cổng» và bộ chọn phạm vi; portal chưa thấy khối/menu «Tài liệu», header «Xã Tân Lập» (bug đã biết, D-14); domain nghiệp vụ có trang giới thiệu «Học tập số cho mọi thôn xóm» không nằm trong 19 design.

## Not covered

- Màn mobile `MB-*` (ngoài phạm vi blueprint này).
- Trang/khối chưa có design: form thêm/sửa lớp, tài khoản, nhánh tỉnh, hồ sơ; nội dung menu ···, «Bộ lọc khác», Trợ giúp, Thông báo, kết quả Ctrl K; các tab con (Học viên, Buổi học, Điểm danh, Minh chứng, Lịch sử, Tài liệu); trang Tài liệu, Địa điểm, Liên hệ, các trang con cổng Sở; «Xem đăng ký của tôi»; «Xem cách bảo vệ dữ liệu».
- Logic nghiệp vụ đã do 701 case cũ phủ (tạo lớp, điểm danh, khóa, ghi danh, gộp hồ sơ, chỉ số, tin bài).
- So pixel/token màu (`tokens.json`), dark mode (design không có), trình duyệt ngoài Chrome (chưa có danh sách).
- Giá trị số liệu mẫu trên design và portal (D-14, D-31).

## Review vòng 2 (tự soát, ngắn)

- Happy path: mỗi màn có lá mở màn đúng dữ liệu và hành động chính; luồng ghi dữ liệu (đăng ký, khóa) dựa case cũ GD_01, KSL_01, HVTK_01.
- Phủ mặc định/hợp lệ: nằm trong mục checklist của từng control.
- Điểm yếu: mọi lá phụ thuộc hệ thật có đúng design; AdminCenter và phần lớn màn admin hiện Blocked (Q-EL-01, Q-EL-37). Nếu cần bộ chạy được ngay, ưu tiên 12 màn công khai.
