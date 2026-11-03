# Đối chiếu ADO MTTQ (gồm Done) ↔ Test case

Thời điểm: 2026-11-03T02:59:42.777Z
Phạm vi: **mọi** Issue `[Lắng nghe dân nói]` do Phuong / Trang Ly / Ngô Hoài tạo — **kể cả Done**.
(Lượt trước chỉ dùng Shared Query `State <> Done` → thiếu nhóm đã verify xong.)

## Tóm tắt

| Tập | Tổng | Đã có | Tương tự | Chưa có |
|---|---:|---:|---:|---:|
| Tất cả (mọi state) | 196 | 33 | 117 | 46 |
| Đang mở (≠ Done) | 51 | 15 | 26 | 10 |
| **Done** | **145** | **18** | **91** | **36** |

Done theo người tạo:

| Người | Tổng Done | Đã có | Tương tự | Chưa có |
|---|---:|---:|---:|---:|
| Ngô Hoài | 26 | 6 | 12 | 8 |
| Trang Ly | 74 | 6 | 53 | 15 |
| Phuong | 45 | 6 | 26 | 13 |

> Nhóm **Done + Chưa có / Tương tự** là đúng thứ bạn hỏi: bug đã log & đóng nhưng regression TC có thể còn thiếu.

## Done — Chưa có case (ưu tiên bổ sung regression) (36)

| ADO | Người | Title | Ghi chú / TC gần |
|---|---|---|---|
| [#7733](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7733) | Ngô Hoài | [Lắng nghe dân nói] - Thông tin sau khi gửi bị sai | Không thấy TC cho: scenario |
| [#7736](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7736) | Ngô Hoài | [Lắng nghe dân nói] - Gửi form kiến nghị ẩn danh có điền tên nhưng không hiển thị tên trên hệ thống admin | Không thấy TC cho: scenario |
| [#7738](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7738) | Ngô Hoài | [Lắng nghe dân nói] - Đang xử lý, nhấn quay lại bị lỗi | Không thấy TC cho: scenario |
| [#7744](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7744) | Trang Ly | [Lắng nghe dân nói][Ad][Quản trị][Cài đặt] Truy cập màn hình Cài đặt Lỗi: hiển thị message: 'Một lỗi đã xảy ra Chi tiết  | Không thấy TC cho: scenario |
| [#7746](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7746) | Trang Ly | [Lắng nghe dân nói][Ad][Quản trị] Thực hiện click btn [Tạo hồ sơ] Lỗi 500 | Không thấy TC cho: scenario |
| [#7747](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7747) | Trang Ly | [Lắng nghe dân nói][Ad][Hồ sơ kiến nghị] Thực hiện click btn [Thêm thủ công] Lỗi 500 | Không thấy TC cho: scenario |
| [#7748](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7748) | Trang Ly | [Lắng nghe dân nói][Ad][Quản lý tài khoản] Tại quản lý tài khoản lỗi 500 | Không thấy TC cho: scenario |
| [#7749](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7749) | Ngô Hoài | [Lắng nghe dân nói][Quản trị][Thông tin trang] - Phần liên hệ thêm trường thông tin địa chỉ | Không thấy TC cho: scenario |
| [#7751](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7751) | Ngô Hoài | [Lắng nghe dân nói] - Đổi tên mục CMS và ẩn bớt chức năng | Không thấy TC cho: scenario |
| [#7770](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7770) | Ngô Hoài | [Lắng nghe dân nói] - Chọn xử lý chính đang chưa lưu đúng | Không thấy TC cho: scenario |
| [#7771](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7771) | Ngô Hoài | [Lắng nghe dân nói] - Thừa nút tạo hồ sơ | Không thấy TC cho: scenario |
| [#7796](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7796) | Phuong | [Lắng nghe dân nói] Lỗi UI hiển thị theo Dark mode | Không thấy TC cho: scenario |
| [#7830](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7830) | Trang Ly | [Lắng nghe dân nói][Hồ sơ kiến nghị][Tạo hồ sơ]Tại droplist cấp xử lý thực hiện chuyển từ cấp tỉnh -> cấp xã Lỗi: hệ thố | Không thấy TC cho: scenario |
| [#7837](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7837) | Trang Ly | [Lắng nghe dân nói][Hồ sơ kiến nghị][MTTQ_TINH] Thực hiện tạo hồ sơ kiến nghị cấp xã phường Lỗi: hiển thị lỗi 404 không  | Không thấy TC cho: scenario |
| [#7840](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7840) | Trang Ly | [Lắng nghe dân nói][Hồ sơ kiến nghị] Kiểm tra droplist Trạng thái hồ sơ Lỗi: hiển thị rất nhiều giá trị trạng thái là "1 | Không thấy TC cho: scenario |
| [#7847](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7847) | Phuong | [Lắng nghe dân nói]  Lỗi hiển thị tiếng anh | Không thấy TC cho: scenario |
| [#7848](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7848) | Trang Ly | [Lắng nghe dân nói][ADMIN_SUPER] Lỗi không có quyền hủy hồ sơ | Không thấy TC cho: scenario |
| [#7849](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7849) | Phuong | [[Lắng nghe dân nói] Lỗi hiển thị lịch sử chuyển hồ sơ | Không thấy TC cho: scenario |
| [#7850](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7850) | Phuong | [Lắng nghe dân nói] Lỗi hiển thị thiếu ở lịch sử chuyển hồ sơ | Không thấy TC cho: scenario |
| [#7851](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7851) | Trang Ly | [Lắng nghe dân nói][VIEWER] Lỗi role viewer có quyền thao tác hồ sơ | Không thấy TC cho: scenario |
| [#7862](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7862) | Trang Ly | [Lắng nghe dân nói][Hồ sơ kiến nghị] Lỗi hiển thị UX | Không thấy TC cho: scenario |
| [#7863](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7863) | Phuong | [Lắng nghe dân nói] Lỗi hiển thị giờ UTC trên lịch sử hồ sơ | Không thấy TC cho: scenario |
| [#7864](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7864) | Trang Ly | [Lắng nghe dân nói][ADMIN_SUPER][CMS] Thực hiện xóa tin bài Lỗi: hiển thị message: 'Có một lỗi nội bộ xảy ra trong quá t | Không thấy TC cho: scenario |
| [#7880](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7880) | Phuong | [Lắng nghe dân nói][Tin bài] Lỗi k đánh * ở trường Blog | Không thấy TC cho: scenario |
| [#7881](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7881) | Phuong | [Lắng nghe dân nói][Hướng dẫn sử dụng] Update HDSD | Không suy ra module từ title |
| [#8047](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8047) | Trang Ly | [Lắng nghe dân nói][Admin][Chi tiết hồ sơ kiến nghị] Chuyển đơn vị xong bị mất hạn xử lý | Không thấy TC cho: scenario |
| [#8058](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8058) | Trang Ly | [Lắng nghe dân nói][BAN_DAN_CHU] Ban chưa có hàng đợi nhận hồ sơ đầu luồng | Không thấy TC cho: scenario |
| [#8076](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8076) | Phuong | [Lắng nghe dân nói] Popup Thông báo bị đè lên menu tài khoản User | Không thấy TC cho: scenario |
| [#8087](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8087) | Ngô Hoài | [Lắng nghe dân nói] - Hình ảnh chưa hiển thị ngay ở câu trả lời | Không thấy TC cho: scenario |
| [#8090](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8090) | Trang Ly | [Lắng nghe dân nói][Gửi kiến nghị] Sửa trường số điện thoại sang readonly | Không thấy TC cho: scenario |
| [#8105](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8105) | Phuong | [Lắng nghe dân nói] Lỗi cho phép 1 SDT có thể đăng kí được nhiều account | Không thấy TC cho: scenario |
| [#8110](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8110) | Phuong | [Lắng nghe dân nói] Lẫn lộn tiếng anh trong màn Đăng kí | Không thấy TC cho: scenario |
| [#8128](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8128) | Phuong | [Lắng nghe dân nói]Login thành công từ luồng Hồ sơ cá nhân nhưng không điều hướng về màn Hồ sơ | Không thấy TC cho: scenario |
| [#8133](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8133) | Trang Ly | [Lắng nghe dân nói][Hồ sơ kiến nghị] Lỗi không gửi email kết quả cho dân | Không thấy TC cho: scenario |
| [#8181](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8181) | Phuong | [lắng nghe dân nói] Lỗi trong màn đăng kí sdt được nhập chữ cái | Không thấy TC cho: scenario |
| [#8193](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8193) | Phuong | [Lắng nghe dân nói] Trong cảnh báo hồ sơ nghi trùng  chữ "Phát hiện hồ sơ có thông tin gần giống. Kiểm tra trước khi tạo | Không thấy TC cho: scenario |

## Done — Tương tự (có TC module, chưa khớp scenario) (91)

| ADO | Người | Title | Ghi chú / TC gần |
|---|---|---|---|
| [#7735](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7735) | Ngô Hoài | [Lắng nghe dân nói] - Danh sách hồ sơ ở màn trang chủ công khai đang không hiển thị hồ sơ import trong admin | `PUB01_001`, `PUB01_002`, `PUB01_003` — Cùng module (Import, Public); chưa chắc khớp đúng scenario |
| [#7741](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7741) | Trang Ly | [Mobile][Lắng nghe dân nói][Trang công khai] Lỗi hiển thị droplist Lĩnh vực | `PUB01_001`, `PUB01_002`, `PUB01_003` — Cùng module (Public, UI/khác); chưa chắc khớp đúng scenario |
| [#7742](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7742) | Ngô Hoài | [Lắng nghe dân nói] - Lỗi khi import file | `INT02_283`, `INT02_285`, `INT02_287` — Cùng module (Import); chưa chắc khớp đúng scenario |
| [#7745](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7745) | Ngô Hoài | [Lắng nghe dân nói] - Bước MTTQ phân loại B2 chưa làm rõ được tính năng phân loại | `INT03_003`, `INT03_004`, `INT03_005` — Cùng module (); chưa chắc khớp đúng scenario |
| [#7750](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7750) | Ngô Hoài | [Lắng nghe dân nói][Trang chủ] - Tại bộ lọc hồ sơ, khi chọn đơn vị xử lý hộ sơ bị lỗi hiển thị | `PUB01_001`, `PUB01_002`, `PUB01_003` — Cùng module (Public); chưa chắc khớp đúng scenario |
| [#7781](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7781) | Phuong | [Lắng nghe dân nói] Khi chọn gửi thêm đơn vị file báo cáo thì báo lỗi | `DN_24`, `BC01`, `BC02` — Cùng module (Báo cáo); chưa chắc khớp đúng scenario |
| [#7782](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7782) | Trang Ly | [Lắng nghe dân nói][Ad] Admin thực hiện tắt công khai hồ sơ Lỗi: vẫn tra cứu được hồ sơ ngoài trang chủ | `PUB01_001`, `PUB01_002`, `PUB01_003` — Cùng module (Public); chưa chắc khớp đúng scenario |
| [#7783](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7783) | Phuong | [Lắng nghe dân nói] Lỗi UI: Lí do thu hồi báo cáo là bắt buộc thì phải đánh * | `DN_24`, `BC01`, `BC02` — Cùng module (Báo cáo); chưa chắc khớp đúng scenario |
| [#7784](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7784) | Phuong | [Lắng nghe dân nói] Lỗi upload báo cáo | `DN_24`, `BC01`, `BC02` — Cùng module (Báo cáo); chưa chắc khớp đúng scenario |
| [#7785](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7785) | Phuong | [[Lắng nghe dân nói] Lỗi hiển thị Báo cáo đến | `DN_24`, `BC01`, `BC02` — Cùng module (Báo cáo); chưa chắc khớp đúng scenario |
| [#7786](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7786) | Trang Ly | [Lắng nghe dân nói][Trang chủ] Thực hiện viết kiến nghị có file đính kèm là 0KB Lỗi: hiển thị message: 'Vui lòng chọn tệ | `PUB01_001`, `PUB01_002`, `PUB01_003` — Cùng module (Public); chưa chắc khớp đúng scenario |
| [#7795](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7795) | Phuong | [Lắng nghe dân nói] Khi hoàn tất báo cáo thiếu nút Gửi báo cáo | `DN_24`, `BC01`, `BC02` — Cùng module (Báo cáo); chưa chắc khớp đúng scenario |
| [#7799](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7799) | Trang Ly | [Lắng nghe dân nói][MTTQ_XA_PHUONG] Lỗi tài khoản MTTQ_XA_PHUONG không có quyền tại màn hồ sơ kiến nghị và báo cáo | `DN_24`, `BC01`, `BC02` — Cùng module (Báo cáo); chưa chắc khớp đúng scenario |
| [#7802](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7802) | Trang Ly | [Lắng nghe dân nói][ADMIN_HDND] Thực hiện kiểm tra phân quyền Lỗi: admin không có quyền cấu hình người dùng | `TQ01_001`, `TQ01_066`, `INT03_014` — Cùng module (Phân quyền/HS); chưa chắc khớp đúng scenario |
| [#7803](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7803) | Trang Ly | [Lắng nghe dân nói][ADMIN_UBND] Thực hiện kiểm tra phân quyền Lỗi: admin không có quyền cấu hình người dùng | `TQ01_001`, `TQ01_066`, `INT03_014` — Cùng module (Phân quyền/HS); chưa chắc khớp đúng scenario |
| [#7804](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7804) | Trang Ly | [Lắng nghe dân nói][SO_NGANH_UBND_TINH] Thực hiện kiểm tra phân quyền Lỗi: không hiển thị btn [Thêm thủ công] hồ sơ, khô | `DN_24`, `TQ01_001`, `TQ01_066` — Cùng module (Báo cáo, Phân quyền/HS); chưa chắc khớp đúng scenario |
| [#7805](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7805) | Trang Ly | [Lắng nghe dân nói][Đăng ký tài khoản] Lỗi cho phép đăng ký không cần phê duyệt từ quản trị viên | `PUB01_294`, `GK_02`, `GK_08` — Cùng module (Register); chưa chắc khớp đúng scenario |
| [#7807](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7807) | Trang Ly | [Lắng nghe dân nói] Lỗi Trang cài đặt hệ thống /admin/SettingManagement mở công khai cho mọi tài khoản | `PUB01_001`, `PUB01_002`, `PUB01_003` — Cùng module (Public); chưa chắc khớp đúng scenario |
| [#7818](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7818) | Trang Ly | [Lắng nghe dân nói] Đối với tài khoản không được gán role thực hiện đăng nhập Lỗi: sau khi đăng nhập hiển thị không có q | `PUB01_001`, `PUB01_002`, `PUB01_003` — Cùng module (Auth, Public); chưa chắc khớp đúng scenario |
| [#7819](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7819) | Trang Ly | [Lắng nghe dân nói][Đăng nhập] Lỗi không trimspace đầu cuối 2 trường tài khoản và mật khẩu | `PUB01_015`, `PUB01_016`, `PUB01_023` — Cùng module (Auth); chưa chắc khớp đúng scenario |
| [#7820](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7820) | Trang Ly | [Lắng nghe dân nói][Cấu hình quy trình] Thực hiện thêm quy trình Lỗi: hiển thị message: 'Có một lỗi nội bộ xảy ra trong  | `QT94`, `QT51`, `QT145` — Cùng module (WFCFG); chưa chắc khớp đúng scenario |
| [#7821](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7821) | Trang Ly | [Lắng nghe dân nói][Cấu hình quy trình] Super Admin thực hiện xóa quy trình Lỗi hiển thị message: 'Tài nguyên được yêu c | `QT94`, `QT51`, `QT145` — Cùng module (WFCFG); chưa chắc khớp đúng scenario |
| [#7825](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7825) | Trang Ly | [Lắng nghe dân nói][So_Nganh_UBND_TINH] Lỗi: thiếu quyền lập, gửi, thu hồi báo cáo | `DN_24`, `TQ01_001`, `TQ01_066` — Cùng module (Báo cáo, Phân quyền/HS); chưa chắc khớp đúng scenario |
| [#7831](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7831) | Ngô Hoài | [Lắng nghe dân nói] - Sở xử lý chính đang không chọn được đơn vị phối hợp | `INT03_041`, `INT03_058`, `INT03_075` — Cùng module (); chưa chắc khớp đúng scenario |
| [#7832](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7832) | Ngô Hoài | [Lắng nghe dân nói] - Hiển thị danh sách hồ sơ theo hồ sơ mới tạo gần nhất | `GK_12`, `TQ01_039`, `TQ01_055` — Cùng module (); chưa chắc khớp đúng scenario |
| [#7833](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7833) | Trang Ly | [Lắng nghe dân nói][Hồ sơ kiến nghị] Lỗi hiển thị toggle switch công khai khi hồ sơ ở trạng thái mới tiếp nhận | `PUB01_001`, `PUB01_002`, `PUB01_003` — Cùng module (Public); chưa chắc khớp đúng scenario |
| [#7834](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7834) | Ngô Hoài | [Lắng nghe dân nói] -  Tìm kiếm gần đúng ở màn công khai | `PUB01_001`, `PUB01_002`, `PUB01_003` — Cùng module (Public); chưa chắc khớp đúng scenario |
| [#7836](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7836) | Phuong | [Lắng nghe dân nói] Lỗi upload file báo cáo | `DN_24`, `BC01`, `BC02` — Cùng module (Báo cáo); chưa chắc khớp đúng scenario |
| [#7841](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7841) | Phuong | [Lắng nghe dân nói][Báo cáo] Lõi filter theo Mẫu báo cáo | `PUB01_014`, `PUB01_026`, `PUB01_081` — Cùng module (Báo cáo, UI/khác); chưa chắc khớp đúng scenario |
| [#7844](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7844) | Trang Ly | [Lắng nghe dân nói][Đăng nhập] Thực hiện bỏ trống tên đăng nhập và mật khẩu Lỗi hiển thị message tiếng Anh | `PUB01_015`, `PUB01_016`, `PUB01_023` — Cùng module (Auth); chưa chắc khớp đúng scenario |
| [#7845](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7845) | Phuong | [Lắng nghe dân nói] Lỗi UI màn đổi mật khẩu | `PUB01_015`, `PUB01_016`, `PUB01_023` — Cùng module (Auth); chưa chắc khớp đúng scenario |
| [#7852](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7852) | Trang Ly | [Lắng nghe dân nói][Hồ sơ tiếp nhận] Thực hiện click tiếp nhận hồ sơ Lỗi: hồ sơ không thay đổi trạng thái | `TQ01_068`, `INT02_311`, `INT02_312` — Cùng module (); chưa chắc khớp đúng scenario |
| [#7855](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7855) | Phuong | [Lắng nghe dân nói] Quên mật khẩu và công khai kết quả hồ sơ thì chưa gửi về email | `PUB01_001`, `PUB01_002`, `PUB01_003` — Cùng module (Auth, Public); chưa chắc khớp đúng scenario |
| [#7861](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7861) | Phuong | [Lắng nghe dân nói][Upload file] Lỗi khi upload file .txt báo cáo nhưng không có nút Xem để xem | `DN_24`, `BC01`, `BC02` — Cùng module (Báo cáo); chưa chắc khớp đúng scenario |
| [#7874](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7874) | Phuong | [Lắng nghe dân nói] [ Đổi mật khẩu] Lỗi cho phép đổi mật khẩu về mật khẩu cũ | `PUB01_015`, `PUB01_016`, `PUB01_023` — Cùng module (Auth); chưa chắc khớp đúng scenario |
| [#8031](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8031) | Ngô Hoài | [Lắng nghe dân nói] - Phần thêm kiến nghị thủ công thiếu mục tải tệp đính kèm của câu hỏi | `TC_07`, `INT02_310` — Cùng module (); chưa chắc khớp đúng scenario |
| [#8042](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8042) | Ngô Hoài | [lắng nghe dân nói] - Nội dung câu hỏi không hiển thị tệp đính kèm | `TC_07` — Cùng module (); chưa chắc khớp đúng scenario |
| [#8046](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8046) | Trang Ly | [Lắng nghe dân nói][Admin][Chi tiết hồ sơ kiến nghị] Sau Trả kết quả+ Nhập kết quả +   Hoàn thành, trạng thái vẫn Đang x | `TQ01_064`, `INT03_067`, `INT02_146` — Cùng module (); chưa chắc khớp đúng scenario |
| [#8054](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8054) | Trang Ly | [Lắng nghe dân nói][Trang chủ] Chưa đăng ký vẫn gửi được kiến nghị | `PUB01_001`, `PUB01_002`, `PUB01_003` — Cùng module (Register, Public); chưa chắc khớp đúng scenario |
| [#8055](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8055) | Trang Ly | [Lắng nghe dân nói][Trang chủ][Gửi kiến nghị] Đổi đối tượng trên tài khoản nhưng form gửi không nhận | `PUB01_001`, `PUB01_002`, `PUB01_003` — Cùng module (Public); chưa chắc khớp đúng scenario |
| [#8056](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8056) | Trang Ly | [Lắng nghe dân nói] Ban chưa duyệt mà MTTQ đã phân loại được | `INT03_003`, `INT03_004`, `INT03_005` — Cùng module (); chưa chắc khớp đúng scenario |
| [#8065](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8065) | Trang Ly | [Lắng nghe dân nói][Đăng ký] Lỗi chưa trimspace username | `PUB01_294`, `GK_02`, `GK_08` — Cùng module (Register); chưa chắc khớp đúng scenario |
| [#8066](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8066) | Trang Ly | [Lắng nghe dân nói] Thực hiện đăng nhập tài khoản của dân Lỗi: không có chức năng đăng xuất | `PUB01_015`, `PUB01_016`, `PUB01_023` — Cùng module (Auth); chưa chắc khớp đúng scenario |
| [#8067](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8067) | Trang Ly | [Lắng nghe dân nói] Lỗi sau khi đăng nhập hiển thị màn hình Từ chối truy cập | `PUB01_015`, `PUB01_016`, `PUB01_023` — Cùng module (Auth); chưa chắc khớp đúng scenario |
| [#8072](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8072) | Phuong | [Lắng nghe dân nói] Lỗi mất tiều đề bài tin tức ở mobile | `PUB01_014`, `PUB01_026`, `PUB01_081` — Cùng module (UI/khác); chưa chắc khớp đúng scenario |
| [#8078](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8078) | Trang Ly | [Lắng nghe dân nói] Lỗi UI hiển thông báo | `DN_01`, `DN_02`, `DN_09` — Cùng module (); chưa chắc khớp đúng scenario |
| [#8080](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8080) | Phuong | [Lắng nghe dân nói] Lỗi cách trình bày trong báo cáo | `DN_24`, `BC01`, `BC02` — Cùng module (Báo cáo); chưa chắc khớp đúng scenario |
| [#8081](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8081) | Trang Ly | [Lắng nghe dân nói] Báo cáo tự lập: HS chưa hoàn thành còn trong hạn vẫn hiện «Chưa hoàn thành, đạt tiến độ» | `DN_24`, `BC01`, `BC02` — Cùng module (Báo cáo); chưa chắc khớp đúng scenario |
| [#8084](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8084) | Ngô Hoài | [Lắng nghe dân nói] - Thêm mã hồ sơ trong danh sách | `PUB01_072`, `PUB01_096`, `PUB01_120` — Cùng module (); chưa chắc khớp đúng scenario |
| [#8088](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8088) | Trang Ly | [Lắng nghe dân nói][Mobile][Đăng ký] Lỗi hiển thị droplist Đối tượng | `PUB01_014`, `PUB01_026`, `PUB01_081` — Cùng module (Register, UI/khác); chưa chắc khớp đúng scenario |
| [#8092](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8092) | Trang Ly | [Lắng nghe dân nói][Mobile][Tin tức] Lỗi xem chi tiết tin tức chỉ hiển thị mỗi tiêu đề, nội dung hiển thị màn trắng | `PUB01_014`, `PUB01_026`, `PUB01_081` — Cùng module (UI/khác); chưa chắc khớp đúng scenario |
| [#8093](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8093) | Ngô Hoài | [Lắng nghe dân nói] - Khi đã giao cho sở xử lý chính và sở gửi cho UBND tỉnh đánh giá, khi đánh giá đạt vẫn phải chọn lạ | `TQ01_001`, `TQ01_066`, `INT03_014` — Cùng module (Phân quyền/HS); chưa chắc khớp đúng scenario |
| [#8097](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8097) | Trang Ly | [Lắng nghe dân nói] Super admin thiếu «Công khai hồ sơ» khi hồ sơ đang ở Ban | `PUB01_001`, `PUB01_002`, `PUB01_003` — Cùng module (Public); chưa chắc khớp đúng scenario |
| [#8098](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8098) | Trang Ly | [Lắng nghe dân nói] Tổng quan: số trên thẻ KPI khác số dòng bảng bên dưới | `TQ01_001`, `TQ01_002`, `TQ01_003` — Cùng module (Tổng quan); chưa chắc khớp đúng scenario |
| [#8099](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8099) | Trang Ly | [Lắng nghe dân nói][Nhật ký bảo mật] Thực hiện đổi mật khẩu, đổi email, đổi số điện thoại Lỗi: hệ thống không thực hiện  | `PUB01_015`, `PUB01_016`, `PUB01_023` — Cùng module (Auth); chưa chắc khớp đúng scenario |
| [#8101](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8101) | Trang Ly | [Lắng nghe dân nói] Vai trò ADMIN_SUPER thiếu quyền Hủy / Công khai / Chuyển quy trình | `QT94`, `QT51`, `QT145` — Cùng module (WFCFG, Public); chưa chắc khớp đúng scenario |
| [#8106](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8106) | Trang Ly | [Lắng nghe dân nói][Đăng nhập] Bổ sung luồng đăng nhập bằng số điện thoại | `PUB01_015`, `PUB01_016`, `PUB01_023` — Cùng module (Auth); chưa chắc khớp đúng scenario |
| [#8107](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8107) | Phuong | [Lắng nghe dân nói] Hiển thị sai thông báo “Phiên OTP đã hết hạn” khi người dùng xác nhận lại OTP đã được sử dụng | `INT02_279`, `ST05`, `1` — Cùng module (OTP/Zalo); chưa chắc khớp đúng scenario |
| [#8111](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8111) | Trang Ly | [Lắng nghe dân nói][Đăng kí ] Sửa trường email không bắt buộc | `PUB01_046`, `PUB01_062`, `PUB01_072` — Cùng module (); chưa chắc khớp đúng scenario |
| [#8114](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8114) | Trang Ly | [Lắng nghe dân nói][Mobile][Thay đổi thông tin] Lỗi đổi số điện thoại chưa xác thực OTP | `PUB01_014`, `PUB01_026`, `PUB01_081` — Cùng module (OTP/Zalo, UI/khác); chưa chắc khớp đúng scenario |
| [#8115](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8115) | Trang Ly | [Lắng nghe dân nói][Hồ sơ kiến nghị][Hồ sơ đã xóa] Thực hiện xem chi tiết hồ sơ đã xóa Lỗi: 404 | `PUB01_233`, `PUB01_252`, `PUB01_261` — Cùng module (); chưa chắc khớp đúng scenario |
| [#8117](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8117) | Trang Ly | [Lắng nghe dân nói][Trang chủ][Danh sách hồ sơ kiến nghị][UI] | `PUB01_001`, `PUB01_002`, `PUB01_003` — Cùng module (Public); chưa chắc khớp đúng scenario |
| [#8121](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8121) | Trang Ly | [Lắng nghe dân nói][Đổi mật khẩu] Lỗi không đổi được mật khẩu | `PUB01_015`, `PUB01_016`, `PUB01_023` — Cùng module (Auth); chưa chắc khớp đúng scenario |
| [#8122](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8122) | Trang Ly | [Lắng nghe dân nói][Mobile][Gửi kiến nghị] Tại droplist xã phường bổ sung chức năng tìm kiếm | `PUB01_014`, `PUB01_026`, `PUB01_081` — Cùng module (UI/khác); chưa chắc khớp đúng scenario |
| [#8123](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8123) | Phuong | [Lắng nghe dân nói][app- thiết bị thật ] Lỗi k search được trong  Tin tức | `PUB01_014`, `PUB01_026`, `PUB01_081` — Cùng module (UI/khác); chưa chắc khớp đúng scenario |
| [#8124](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8124) | Trang Ly | [Lắng nghe dân nói][Đổi mật khẩu] Lỗi không validate mật khẩu | `PUB01_015`, `PUB01_016`, `PUB01_023` — Cùng module (Auth); chưa chắc khớp đúng scenario |
| [#8125](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8125) | Phuong | [Lắng nghe dân nói] Khi ở giữa hoặc cuối trang,, click Trang chủ để load lên trên đầu nhưng k được | `PUB01_001`, `PUB01_002`, `PUB01_003` — Cùng module (Public); chưa chắc khớp đúng scenario |
| [#8126](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8126) | Phuong | [Lắng nghe dân nói]Login thành công nhưng hệ thống điều hướng vào màn Hồ sơ thay vì Trang chủ | `PUB01_001`, `PUB01_002`, `PUB01_003` — Cùng module (Public); chưa chắc khớp đúng scenario |
| [#8127](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8127) | Phuong | [Lắng nghe dân nói] : [iOS] Bàn phím OTP chỉ hiển thị keypad số, không hỗ trợ nhập OTP chứa chữ | `ST05`, `1`, `2` — Cùng module (OTP/Zalo); chưa chắc khớp đúng scenario |
| [#8129](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8129) | Phuong | [lắng nghe dân nói] [Responsive Mobile] Banner trên trang chủ bị che và không hiển thị đầy đủ | `PUB01_001`, `PUB01_002`, `PUB01_003` — Cùng module (Public, UI/khác); chưa chắc khớp đúng scenario |
| [#8131](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8131) | Trang Ly | [Lắng nghe dân nói][Yêu cầu xóa tài khoản] Lỗi không hiển thị yêu cầu xóa tài khoản | `XT01`, `Yêu cầu xóa tài khoản` — Cùng module (); chưa chắc khớp đúng scenario |
| [#8141](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8141) | Ngô Hoài | [Lắng nghe dân nói] - Khi giao cho sở xử lý, chuyển cho UBND tỉnh duyệt, UBND tỉnh đánh giá đạt rồi mà vẫn còn nút trả v | `TQ01_001`, `TQ01_066`, `INT03_014` — Cùng module (Phân quyền/HS); chưa chắc khớp đúng scenario |
| [#8154](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8154) | Phuong | [Lắng nghe dân nói] Lỗi tự động tạo Email khi đăng ký để trống trường Email | `PUB01_294`, `GK_02`, `GK_08` — Cùng module (Register); chưa chắc khớp đúng scenario |
| [#8169](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8169) | Phuong | [Lắng nghe dân nói] Bổ sung thêm đánh * ở các trường bắt buộc trong file mẫu import | `PUB01_012`, `PUB01_024`, `INT02_283` — Cùng module (Import); chưa chắc khớp đúng scenario |
| [#8182](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8182) | Trang Ly | [Lắng nghe dân nói][Hồ sơ kiến nghị] Tại trường date Khoảng thời gian thực hiện nhập dữ liệu không hợp lệ Lỗi: không val | `INT03_016`, `INT03_136`, `INT03_147` — Cùng module (); chưa chắc khớp đúng scenario |
| [#8189](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8189) | Trang Ly | [Lắng nghe dân nói][Trang công khai] Thực hiện lọc địa bàn phường Thục Phán Lỗi: hiển thị những hồ sơ địa bàn để trống | `PUB01_001`, `PUB01_002`, `PUB01_003` — Cùng module (Public); chưa chắc khớp đúng scenario |
| [#8190](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8190) | Phuong | [Lắng nghe dân nói] Xem danh sách đơn vị đã gửi của báo cáo ghi sai giờ đã xem | `PUB01_037`, `PUB01_039`, `PUB01_053` — Cùng module (Báo cáo); chưa chắc khớp đúng scenario |
| [#8191](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8191) | Phuong | [Lắng nghe dân nói] Lỗi khi thực hiện Thu hồi gửi báo cáo k đóng popup lí do thu hồi | `DN_24`, `BC01`, `BC02` — Cùng module (Báo cáo); chưa chắc khớp đúng scenario |
| [#8194](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8194) | Trang Ly | [Lắng nghe dân nói][Quản trị] Thực hiện phân quyền cho tài khoản A không có vai trò Lỗi: tài khoản A không thực hiện đượ | `GK_26`, `DN_73`, `TQ01_043` — Cùng module (); chưa chắc khớp đúng scenario |
| [#8195](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8195) | Phuong | [Lắng nghe dân nói] Sau khi tạo hồ sơ kiến nghị ở trang quản thị thì không hiển thị trong danh sách hồ sơ | `PUB01_072`, `PUB01_096`, `PUB01_120` — Cùng module (); chưa chắc khớp đúng scenario |
| [#8197](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8197) | Trang Ly | [Lắng nghe dân nói][Admin] Lỗi khi xóa hồ sơ không yêu cầu lý do xóa | `TQ01_001`, `TQ01_066`, `INT03_014` — Cùng module (Phân quyền/HS); chưa chắc khớp đúng scenario |
| [#8198](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8198) | Phuong | [Lắng nghe dân nói][Admin] Tạo hồ sơ trùng nội dung, người gửi, thời gian không hiện cảnh báo nghi trùng | `PUB01_024`, `PUB01_025`, `PUB01_026` — Cùng module (); chưa chắc khớp đúng scenario |
| [#8199](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8199) | Phuong | [Lắng nghe dân nói][Admin] Hủy tiếp nhận: để trống «Chi tiết lý do» không có thông báo lỗi của hệ thống | `DN_01`, `DN_29`, `DN_32` — Cùng module (Phân quyền/HS); chưa chắc khớp đúng scenario |
| [#8200](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8200) | Trang Ly | [Lắng nghe dân nói][Hồ sơ kiến nghị][Import] Thực hiện import dữ liệu cột công khai Dashboard là không Lỗi: sau khi impo | `PUB01_001`, `PUB01_002`, `PUB01_003` — Cùng module (Import, Public); chưa chắc khớp đúng scenario |
| [#8201](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8201) | Trang Ly | [Lắng nghe dân nói][Admin][Lĩnh vực] Thực hiện xóa lĩnh vực Lỗi: hệ thống chỉ chuyển trạng thái từ đang dùng -> ngưng dù | `INT03_006`, `DB04`, `INT02_350` — Cùng module (); chưa chắc khớp đúng scenario |
| [#8202](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8202) | Trang Ly | [Lắng nghe dân nói][Thay đổi thông tin tài khoản] Thực hiện để trống đối tượng sau đó đổi số điện thoại Lỗi: khi hiển th | `GK_29`, `GK_30`, `GK_33` — Cùng module (OTP/Zalo); chưa chắc khớp đúng scenario |
| [#8219](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8219) | Trang Ly | [Lắng nghe dân nói][Admin][Quản trị] Thực hiện kiểm tra combobox Địa bàn Lỗi: hiển thị địa bàn đã ngưng hoạt động | `PUB01_164`, `PUB01_165`, `PUB01_166` — Cùng module (); chưa chắc khớp đúng scenario |
| [#8223](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8223) | Trang Ly | [Lắng nghe dân nói][Trang công khai] Bộ lọc Trạng thái thiếu «Tiếp nhận» dù danh sách có hồ sơ trạng thái này | `PUB01_001`, `PUB01_002`, `PUB01_003` — Cùng module (Public); chưa chắc khớp đúng scenario |
| [#8233](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8233) | Trang Ly | [Lắng nghe dân nói][Đăng nhập] Nhập số điện thoại sai định dạng (thêm -, dấu cách, #, ++84) hoặc dạng +84 Lỗi: vẫn đăng  | `PUB01_015`, `PUB01_016`, `PUB01_023` — Cùng module (Auth); chưa chắc khớp đúng scenario |
| [#8236](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8236) | Trang Ly | [Lắng nghe dân nói][Admin][Tổng quan] Chọn Từ ngày lớn hơn Đến ngày ở ô Khoảng thời gian Lỗi: không báo lỗi | `PUB01_001`, `PUB01_002`, `PUB01_003` — Cùng module (Public, Tổng quan); chưa chắc khớp đúng scenario |
| [#8250](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8250) | Trang Ly | [Lắng nghe dân nói][Admin][Cấu hình quy trình] Xuất bản quy trình xong Lỗi: hệ thống tự sinh ngay bản nháp mới vX.1, màn | `QT94`, `QT51`, `QT145` — Cùng module (WFCFG); chưa chắc khớp đúng scenario |

## Done — Đã có case (mẫu tối đa 40) (18)

| ADO | Người | Title | Ghi chú / TC gần |
|---|---|---|---|
| [#7732](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7732) | Ngô Hoài | [Lắng nghe dân nói] -  Thêm thông tin ở form gửi kiến nghị | `PUB01_001`, `PUB01_040`, `PUB01_068` — Trùng chuỗi thông báo/trích dẫn trong TC |
| [#7734](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7734) | Ngô Hoài | [Lắng nghe dân nói] - Thiếu thông tin hiển thị màn Trang chủ | `PUB01_001`, `PUB01_002`, `PUB01_003` — Trùng chuỗi thông báo/trích dẫn trong TC |
| [#7740](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7740) | Ngô Hoài | [Lắng nghe dân nói] - File import 1 số trường cần chỉnh lại kiểu dữ liệu | `INT02_283`, `INT02_285`, `INT02_287` — Trùng chuỗi thông báo/trích dẫn trong TC |
| [#7787](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7787) | Phuong | [Lắng nghe dân nói] Xem " Báo cáo đi" bị mờ, không nhìn thấy gì | `DN_24`, `BC01`, `BC02` — Trùng chuỗi thông báo/trích dẫn trong TC |
| [#7797](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7797) | Ngô Hoài | [Lắng nghe dân nói] - Gửi kiến nghị cấp tỉnh, nhưng hiển thị địa bàn phường Thục Phán | `GK_01`, `GK_13`, `GK_19` — Trùng chuỗi thông báo/trích dẫn trong TC |
| [#7798](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7798) | Phuong | [Lắng nghe dân nói] Lỗi chưa update real time đánh dấu đã đọc báo cáo | `DN_24`, `BC01`, `BC02` — Trùng chuỗi thông báo/trích dẫn trong TC |
| [#7800](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7800) | Trang Ly | [Lắng nghe dân nói][Cấu hình quy trình] Lỗi hiện tại đang cho các vai trò nghiệp vụ ngoài admin được cấu hình quy trình | `QT94`, `QT51`, `QT145` — Trùng chuỗi thông báo/trích dẫn trong TC |
| [#7801](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7801) | Trang Ly | [Lắng nghe dân nói] Lỗi hiển thị hồ sơ mà đơn vị chưa từng xử lý | `INT03_005`, `INT04_001`, `INT04_018` — Trùng chuỗi thông báo/trích dẫn trong TC |
| [#7806](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7806) | Trang Ly | [Lắng nghe dân nói] Lỗi Đơn vị đã chuyển hồ sơ đi vẫn thấy toggle "Công khai hồ sơ" | `PUB01_001`, `PUB01_002`, `PUB01_003` — Trùng chuỗi thông báo/trích dẫn trong TC |
| [#7811](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7811) | Trang Ly | [Lắng nghe dân nói][Đơn vị phối hợp] Thực hiện kiểm tra phân quyền Lỗi: đơn vị phối hợp hiển thị các btn  Công khai, Hủy | `QT94`, `QT51`, `QT145` — Trùng chuỗi thông báo/trích dẫn trong TC |
| [#7842](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7842) | Phuong | [Lắng nghe dân nói][Báo cáo][PQ-01.7] Sở/ngành thiếu tab Tự lập báo cáo | `DN_24`, `BC01`, `BC02` — Trùng chuỗi thông báo/trích dẫn trong TC |
| [#7843](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7843) | Trang Ly | [Lắng nghe dân nói][Hồ sơ kiến nghị] Thực hiện lọc hồ sơ hủy tiếp nhận Lỗi: hiển thị giai đoạn hồ sơ là tiếng anh 'Cance | `TQ01_001`, `TQ01_066`, `INT03_014` — Trùng chuỗi thông báo/trích dẫn trong TC |
| [#7879](https://dev.azure.com/bpn25106/Portal/_workitems/edit/7879) | Phuong | [Lắng nghe dân nói][Báo cáo] Mẫu báo cáo trong Tự lâp báo cáo thiếu " Thủ công" | `DN_24`, `TQ01_135`, `BC01` — Trùng chuỗi thông báo/trích dẫn trong TC |
| [#8057](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8057) | Trang Ly | [Lắng nghe dân nói]  chưa có quy trình xã - xã (STT 14 trong excel Yêu cầu chỉnh sửa) | `QT94`, `QT51`, `QT145` — Trùng chuỗi thông báo/trích dẫn trong TC |
| [#8091](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8091) | Ngô Hoài | [Lắng nghe dân nói] - Tên nút đánh giá chỉ cần là đạt/không đạt | `PUB01_040`, `PUB01_046`, `PUB01_047` — Trùng chuỗi thông báo/trích dẫn trong TC |
| [#8116](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8116) | Phuong | [Lắng nghe dân nói] Lỗi bị trùng Trạng thái ở Bộ lọc hồ sơ | `PUB01_001`, `PUB01_040`, `PUB01_049` — Trùng chuỗi thông báo/trích dẫn trong TC |
| [#8172](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8172) | Phuong | [Lắng nghe dân nói] Lỗi trong file mẫu import thiếu trường " Bạn thuộc đối tượng" | `GK_03`, `INT02_283`, `INT02_285` — Trùng chuỗi thông báo/trích dẫn trong TC |
| [#8174](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8174) | Ngô Hoài | [Lắng nghe dân nói][Luồng] - Sau khi sở ban ngành gửi UBND tỉnh đánh giá đạt rồi nhưng trả về thì trạng thái vẫn là đang | `TQ01_001`, `TQ01_064`, `TQ01_066` — Trùng chuỗi thông báo/trích dẫn trong TC |
