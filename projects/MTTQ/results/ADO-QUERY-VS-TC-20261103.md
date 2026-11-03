# Đối chiếu ADO Query MTTQ ↔ Test case

Thời điểm: 2026-11-03T02:54:03.513Z
Nguồn ADO: Shared Queries / **ListBug_[Lắng nghe dân nói]** (Issue ≠ Done).
Người tạo: Phuong 12 · Trang Ly 26 · Ngô Hoài 13 = **51** bug mở.
TC: `testcase_MTTQ.xlsx`, Viettel v4, import-excel, lang-nghe, OTP-CASE-LIST, `quy-trinh` QT*, CASE-LIST.

## Tóm tắt

| Nhóm | Số |
|---|---:|
| Đã có case | 15 |
| Tương tự / cùng module | 26 |
| Chưa có | 10 |

| Người | Tổng | Đã có | Tương tự | Chưa có |
|---|---:|---:|---:|---:|
| Phuong | 12 | 1 | 7 | 4 |
| Trang Ly | 26 | 14 | 10 | 2 |
| Ngô Hoài | 13 | 0 | 9 | 4 |

## Đã có (15)

| ADO | State | Người | Title ngắn | TC / ghi chú |
|---|---|---|---|---|
| [#8196](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8196) | Ready For Test | Trang Ly | [Admin] Sửa btn Hủy tiếp nhận, Xóa hồ sơ chỉ hiển thị khi hồ sơ đang ở Bước 2(tức là đang ở bước của MTTQ tiep | `TQ01_066`, `INT03_014`, `INT03_052` — BUG-LIST L-51; có case hủy tiếp nhận / xóa HS theo bước — đã ghi nhận trùng trong sổ · L-51 |
| [#8213](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8213) | To Do | Trang Ly | [Đăng ký] Thực hiện bỏ trống số điện thoại sau đó click btn [Đăng ký] Lỗi: hiển thị message 'Số điện thoại chỉ | `DN_54`, `DN_56`, `DN_57` — BUG-LIST L-63; case đăng ký bỏ trống SĐT / message sai · L-63 |
| [#8222](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8222) | To Do | Trang Ly | [Trang công khai] Bộ lọc hồ sơ: Từ ngày lớn hơn Đến ngày không báo lỗi, danh sách rỗng | `TQ01_120`, `PUB01_001`, `PUB01_007` — BUG-LIST L-43; có case Từ ngày > Đến ngày trang công khai · L-48 |
| [#8224](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8224) | To Do | Trang Ly | [Trang công khai] Danh sách hồ sơ: nội dung dài bị cắt «…», không có tooltip xem đủ | `PUB01_270`, `PUB01_024`, `PUB01_025` — BUG-LIST L-45; có case nội dung dài cắt … / tooltip · L-45 |
| [#8227](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8227) | To Do | Trang Ly | [Trang công khai] Danh sách hồ sơ không hiện tổng số hồ sơ | `PUB01_285`, `TQ01_141`, `PUB01_285__phan` — BUG-LIST L-62; có case tổng số hồ sơ trang công khai · L-62 |
| [#8231](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8231) | To Do | Trang Ly | [Đăng nhập] Đang đăng nhập, mở lại trang đăng nhập Lỗi: vẫn hiện form đăng nhập, không chuyển vào trang quản t | `DN_75`, `ĐN_102` — BUG-LIST L-64; DN_75 Đã đăng nhập mở lại trang đăng nhập · L-64 |
| [#8240](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8240) | To Do | Trang Ly | [Admin][Cấu hình quy trình] Double-click «Xuất bản QT» trong hộp xác nhận Lỗi: hiện «Có một lỗi nội bộ…» (lần  | `QT138`, `QT140` — Có QT138/QT140 xuất bản; BUG-LIST L-42 — case double-click Xuất bản QT · L-42 |
| [#8241](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8241) | To Do | Trang Ly | [Admin][Cấu hình quy trình] Lưu nháp khi Tên bước để trống hoặc chỉ gồm khoảng trắng Lỗi: HTTP 500 «Có một lỗi | `QT16`, `QT17` — Có QT16/QT17 tên bước trống — BUG-LIST L-52 · L-52 |
| [#8242](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8242) | To Do | Trang Ly | [Admin][Cấu hình quy trình] Lưu nháp Tên bước dài 10.000 ký tự Lỗi: HTTP 500 «Có một lỗi nội bộ…», ô không giớ | `QT27` — Có QT27 tên bước dài 10.000 ký tự — BUG-LIST L-53 · L-53 |
| [#8243](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8243) | To Do | Trang Ly | [Admin][Cấu hình quy trình] Double-click «Lưu nháp» Lỗi: request thứ hai trả HTTP 500 «Có một lỗi nội bộ…» | `QT134` — Có QT134 Double-click Lưu nháp — BUG-LIST L-54 · L-54 |
| [#8244](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8244) | To Do | Trang Ly | [Admin][Cấu hình quy trình] Ô Số ngày SLA / Cảnh báo trước Lỗi: tự sửa giá trị nhập sai (2.5→2, 1e5→1, trống→1 | `QT131` — Có case SLA số ngày trong quy-trinh (QT131 khu vực) — BUG-LIST L-55; giữ gần QT* · L-55 |
| [#8247](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8247) | To Do | Trang Ly | [Admin][Cấu hình quy trình] Đổi Số ngày SLA Lỗi: không có nhật ký thay đổi (người, trước/sau, thời gian, lý do | `QT131` — Có QT131 Đổi SLA rồi tìm nhật ký — BUG-LIST L-58 · L-58 |
| [#8251](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8251) | To Do | Trang Ly | [Admin][Cấu hình quy trình] Trạng thái đang gán cho bước bị chuyển «Ngưng dùng» ở Danh mục Lỗi: ô Trạng thái h | `QT49` — Có QT49 trạng thái ngưng dùng / gán bước — BUG-LIST L-61 · L-61 |
| [#8275](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8275) | Ready For Test | Trang Ly | [ADMIN_HNDN][ADMIN_UBND] Lỗi vẫn xem được hồ sơ khi chưa đến bước | `WF06_01`, `INT02_062`, `INT02_063` — Có INT02 xem hồ sơ khi chưa đến bước (HDND/UBND) — đúng hướng bug |
| [#8583](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8583) | To Do | Phuong | Ô Từ khóa/Filter phân biệt hoa thường trên nhiều màn (catalog, hồ sơ, tổng quan, thông báo) | `PUB01_014`, `PUB01_026`, `PUB01_081` — BUG-LIST L-66; có PUB01 tìm chữ thường / filter case-insensitive · L-69 |

## Tương tự (26)

| ADO | State | Người | Title ngắn | TC / ghi chú |
|---|---|---|---|---|
| [#7873](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7873) | To Do | Phuong | Gửi mail về nhưng mở điện thoại thì dòng " Đặt lại mật khẩu"  và link tra cứu hồ sơ không phải là link | `PUB01_294`, `GK_09`, `GK_23` — Có case quên MK / email OTP; chưa thấy case assert link «Đặt lại mật khẩu» + link tra cứu trong mail mobile là hyperlink |
| [#8073](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8073) | Ready For Test | Trang Ly | Lỗi không import được hồ sơ kiến nghị hệ thống báo lỗi: 'Không có chuyển bước hợp lệ cho thao tác này' | `INT02_283`, `INT02_285`, `INT02_287` — Có bộ import-excel; chưa thấy case expect đúng message «Không có chuyển bước hợp lệ…» |
| [#8104](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8104) | To Do | Phuong | Bổ sung thêm " Gửi lại" khi vừa gửi OTP | `17` — OTP-CASE-LIST / case gửi lại OTP có thể gần; bug đòi nút «Gửi lại» ngay sau khi vừa gửi |
| [#8112](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8112) | To Do | Phuong | Lỗi không hiển thị số lần thử đăng nhập còn lại khi nhập sai mật khẩu | `DN_66`, `ĐN_67`, `ĐN_86` — Có case sai MK / khóa TK; chưa assert hiển thị «số lần thử còn lại» |
| [#8113](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8113) | To Do | Phuong | Tài khoản bị khóa trong thời gian vượt quá 30 phút sau khi nhập sai mật khẩu 5 lần | `ĐN_88`, `18` — Có case khóa sau 5 lần sai MK; bug là thời gian khóa >30 phút — chưa thấy assert đúng 30 phút |
| [#8120](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8120) | To Do | Trang Ly | [Mobile][Đổi mật khẩu] Thực hiện nhập mật khẩu hiện tại không đúng Lỗi: message chỉ báo mật khẩu không đúng | Có case đổi MK sai mật khẩu hiện tại; bug mobile message chưa đủ chi tiết |
| [#8153](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8153) | To Do | Trang Ly | [Web][Mobile] Form gửi kiến nghị không ghi giới hạn 200MB | `HD_07`, `INT02_347`, `UC-01 Tải mẫu Excel › [CL] Nhãn giới hạn file` — BUG-LIST L-33; có case form gửi/file size gần — cần case ghi rõ giới hạn 200MB trên UI · L-34 |
| [#8157](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8157) | To Do | Phuong | [Register][Mobile] Hiển thị validation "Số điện thoại là bắt buộc" khi user chưa tương tác với field Số điện t | `DN_03` — Có case SĐT bắt buộc / bỏ trống; bug là hiện validation khi chưa tương tác (premature) trên Mobile Register |
| [#8168](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8168) | Ready For Test | Ngô Hoài | - Hồ sơ kiến nghi khi import đã để là đã giải quyết và công khai, nhưng khi import lên hệ thống lại thành "Đã  | `IMP_01`, `IMP_09` — Import có case công khai/giải quyết; bug trạng thái «Đã xử lý, chờ công khai» sau import |
| [#8171](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8171) | Ready For Test | Ngô Hoài | - Trong file import, mục xã phường thụ lý chỉ để Ủy ban MTTQ xã phường... | `IMP_01` — Import có case đơn vị/xã phường; bug ràng buộc thụ lý chỉ Ủy ban MTTQ xã/phường |
| [#8175](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8175) | To Do | Phuong | Lỗi UI trạng thái dài  bị che  trong Danh sách hồ sơ kiến nghị | `PUB01_040`, `PUB01_049`, `PUB01_065` — Có case UI danh sách HS / trạng thái; bug cụ thể trạng thái dài bị che |
| [#8228](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8228) | To Do | Trang Ly | [Đăng ký] Thiếu dấu * đối với trường bắt buộc | Có case trường bắt buộc đăng ký; chưa chắc case assert dấu * |
| [#8229](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8229) | Doing | Ngô Hoài | [Mobile App] - Lỗi ảnh phần tin tức trên mobile | `TT_01`, `INT02_085`, `INT02_086` — Mobile App ảnh tin tức — không có case mobile tin tức |
| [#8237](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8237) | To Do | Trang Ly | [Admin][Tổng quan] Ô tìm kiếm gõ nội dung không dấu Lỗi: không ra hồ sơ có nội dung có dấu | `TQ01_020`, `PUB01_007`, `PUB01_083` — BUG-LIST L-49; có case tìm không dấu gần (PUB/TQ) — cần case đúng Tổng quan admin · L-49 |
| [#8238](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8238) | To Do | Trang Ly | [Admin][Hồ sơ kiến nghị] Tên dài trong ô lọc Lĩnh vực, Đơn vị xử lý Lỗi: bị cắt «…» và không có tooltip | `INT03_111`, `INT03_077`, `PUB01_050` — BUG-LIST L-50; có case tên dài/tooltip gần — module lọc Lĩnh vực/ĐVXL · L-50 |
| [#8239](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8239) | To Do | Trang Ly | [Admin][Cấu hình quy trình] Lưu nháp bỏ header antiforgery token Lỗi: server vẫn nhận (HTTP 200) và ghi dữ liệ | `DN_35`, `DN_73`, `DN_83` — BUG-LIST L-37 antiforgery — security case, không thấy trong TC nghiệp vụ chính · L-39 |
| [#8245](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8245) | To Do | Trang Ly | [Admin][Cấu hình quy trình] Lưu nháp không kiểm ràng buộc cấu hình Lỗi: lưu được bước đầu «Xử lý chính của bướ | `INT02_307`, `B1`, `QT43` — BUG-LIST L-56 ràng buộc cấu hình bước — có case quy trình gần · L-56 |
| [#8246](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8246) | To Do | Trang Ly | [Admin][Cấu hình quy trình] Rời màn cấu hình khi chưa Lưu nháp Lỗi: không cảnh báo, mất thay đổi | `INT02_062`, `INT02_063`, `INT02_064` — BUG-LIST L-57 rời màn chưa lưu nháp không cảnh báo — không thấy case · L-57 |
| [#8249](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8249) | To Do | Trang Ly | [Admin][Cấu hình quy trình] Mở URL cấu hình với mã quy trình không tồn tại Lỗi: tự quay về danh sách, không bá | `QT05`, `QT05__khong` — BUG-LIST L-59 URL QT không tồn tại — có thể thiếu case 404 · L-59 |
| [#8402](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8402) | Ready For Test | Ngô Hoài | - Thừa mục tiêu đề trong chi tiết kiến nghị | `TT_03`, `TT_08`, `INT04_012` — Thừa mục tiêu đề chi tiết kiến nghị — không thấy case |
| [#8403](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8403) | Ready For Test | Ngô Hoài | - Thêm đủ các trạng thái ở thêm thủ công như khi import | `INT02_013`, `INT02_014`, `INT02_015` — Thêm thủ công vs import đủ trạng thái — có case thêm HS/import trạng thái gần |
| [#8411](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8411) | Ready For Test | Ngô Hoài | - Khi import hồ sơ, phần lịch sử chuyển hồ sơ đang bị sai | `IMP_16`, `IMP_17`, `LN_253` — Import lịch sử chuyển HS — có IMP_* gần, chưa khớp đúng sai lịch sử |
| [#8417](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8417) | Ready For Test | Ngô Hoài | - 1 số dòng trong file import, đã để là công khai kết quả nhưng khi import lên thì không công khai kết quả | `IMP_01`, `IMP_09` — Import công khai kết quả — có case import công khai gần |
| [#8444](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8444) | Ready For Test | Ngô Hoài | - Tại thêm thủ công hồ sơ, trường đơn vị xử lý chính không để bắt buộc và thêm đơn vị hỗ trợ | `PUB01_001`, `PUB01_068`, `PUB01_092` — Thêm thủ công đơn vị XL chính bắt buộc + đơn vị hỗ trợ — case tạo HS gần |
| [#8568](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8568) | To Do | Phuong | [ Báo cáo] Lọc theo Trạng thái đang k hoạt động đúng | `BC02`, `BC03`, `HQ02` — Có case lọc báo cáo/trạng thái; bug lọc «Đã hoàn thành/đã đọc» cụ thể — sweep gần đây chưa thành TC chính thức |
| [#8578](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8578) | To Do | Ngô Hoài | - Bỏ checkbox tick "Hiển thị báo cáo đã xóa" ở báo cáo đến và báo cáo đi | Có nhắc checkbox «Hiển thị báo cáo đã xóa» trong mô tả/module báo cáo; chưa chắc case bỏ checkbox |

## Chưa có (10)

| ADO | State | Người | Title ngắn | TC / ghi chú |
|---|---|---|---|---|
| [#8096](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8096) | To Do | Phuong | [zalo OA] Lỗi Nhập đúng OTP lần 3 nhưng hệ thống vẫn yêu cầu chờ OTP lần trước hết hạn | OTP Zalo OA lần 3 vs hết hạn lần trước — OTP-CASE-LIST chỉ hết hạn chung, không phủ scenario này |
| [#8100](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8100) | To Do | Trang Ly | [Nhật ký bảo mật] Thực hiện tìm kiếm gần đúng Lỗi: không tìm được dữ liệu, phải tìm kiếm chính xác mới tìm kiế | `BM01` — Nhật ký bảo mật — tìm gần đúng: không có case phủ |
| [#8103](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8103) | To Do | Phuong | Set cho 1 ngày chỉ nhận 5 lần OTP | `17` — Giới hạn 5 OTP/ngày: không có case |
| [#8142](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8142) | To Do | Trang Ly | [Đăng nhập][UI] | Title ADO gần như trống «[Đăng nhập][UI]» — không map được scenario cụ thể trong TC |
| [#8155](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8155) | To Do | Phuong | [OTP] Countdown thời gian gửi lại mã không realtime sau khi user rời/thoát màn hình | OTP countdown không realtime khi rời màn — không có case |
| [#8156](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8156) | To Do | Phuong | [OTP] Gửi OTP trên App bằng cùng SĐT khi OTP trên Web chưa hết hạn bị chuyển sang Zalo OA | OTP App vs Web cùng SĐT chuyển Zalo OA — không có case |
| [#8173](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8173) | Ready For Test | Ngô Hoài | - Phần thao tác xem và xóa ghim riêng ở cột cuối, luôn nhìn thấy | UI cột ghim xem/xóa luôn nhìn thấy — không thấy case |
| [#8575](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8575) | To Do | Ngô Hoài | - Nhấn vào xem báo cáo đến thì mặc định đổi luôn trạng thái thành đã đọc. Có thêm nút Đánh dấu chưa đọc | Xem báo cáo đến → tự Đã đọc + nút Đánh dấu chưa đọc — không thấy case |
| [#8576](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8576) | To Do | Ngô Hoài | [Báo cáo] - Bỏ nút hoàn thành khi đọc báo cáo và bỏ trạng thái hoàn thành ở ngoài danh sách tìm kiếm | Bỏ nút/trạng thái hoàn thành báo cáo — không thấy case (đây là change request/bug UX mới) |
| [#8577](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8577) | To Do | Ngô Hoài | [Báo cáo] - Đổi từ thu hồi thành đã xóa | Đổi nhãn thu hồi → đã xóa — không thấy case |

Chi tiết JSON: `_tmp-ado-mttq-vs-tc-final.json`