# Câu hỏi wave 3 — Người tham dự: Màn chờ · Ủy quyền · Trong phiên (Điều hành, Diễn biến)

> Sổ gốc là `pending/README.md` (K-03). File này là bản trích để gửi BA/PO/Dev, xếp theo số TC bị ảnh hưởng (đếm trên 402 TC wave 3). Chốt câu nào thì làm đủ 3 việc ở `pending/README.md`, không sửa ở đây.
>
> «Số TC chờ» đếm mọi case wave 3 có nhắc mã câu hỏi — gồm case PENDING ghi nhận (blueprint §8) **và** case có tiên quyết sẽ `BLOCKED` nếu câu hỏi chưa chốt (vd Q-HKG-108 chặn bước chọn người nhận ủy quyền). Q-HKG-106 đếm số case để lại phiên đã chạy cần dọn.
>
> Q-HKG-109, Q-HKG-110 đã được thu hẹp sau review Jordan W3 (#28, #27 → D-26). Q-HKG-118…128 mở mới 2026-10-07 từ review Jordan W3.

## Câu mở trong wave 3

| Mã | Câu hỏi | Số TC chờ | Hỏi ai |
|---|---|---:|---|
| Q-HKG-113 | UI điều hành trong phòng: vị trí «Chỉnh sửa thời gian», 2 nút bàn tay, Kết thúc điểm danh, Thêm thành phần | 61 | BA / Dev |
| Q-HKG-108 | Nguồn danh sách «cá nhân/đơn vị có thể ủy quyền» (Observed rỗng) | 59 | BA / Dev |
| Q-HKG-110 | Màn chờ của đại diện đơn vị: nút nào, ai đăng ký phát biểu thay đơn vị (đã thu hẹp theo D-26) | 33 | BA |
| Q-HKG-107 | Chữ thông báo màn chờ và phòng họp: theo spec UI cũ hay UI mới | 13 | BA |
| Q-HKG-112 | Quy tắc ủy quyền (a)–(e): đổi phản hồi khi đã ủy quyền, Lưu trống, nhiều người nhận, sửa sau Đồng ý, ủy quyền khi đã Tham gia | 9 | BA |
| Q-HKG-109 | Người nhận ủy quyền chưa được mời: kênh thông báo, phiên có ở Trang chủ không (đã thu hẹp) | 7 | BA |
| Q-HKG-117 | Giới hạn độ dài thật của lý do vắng / từ chối, nội dung diễn biến, chỉ định phát biểu | 6 | Dev |
| Q-HKG-111 | Nhãn trạng thái người tham dự ở màn chờ; người Báo vắng có vào phòng được không | 5 | BA |
| Q-HKG-116 | Gia hạn phiên trùng phòng: ai duyệt, duyệt ở đâu, quá giờ chưa duyệt thì sao | 5 | BA |
| Q-HKG-115 | Thao tác màn chờ theo trạng thái phiên (Đã hủy / Hoàn thành / Đang diễn ra) | 4 | BA |
| Q-HKG-122 | Trạng thái đơn vị đi theo người đại diện hay giữ «Chưa phản hồi» | 4 | BA |
| Q-HKG-124 | Cận dưới giờ kết thúc khi chỉnh phiên Đang diễn ra: giờ bắt đầu hay hiện tại | 4 | BA |
| Q-HKG-118 | Mời cả đơn vị lẫn cá nhân thuộc đơn vị: bộ đếm tính thế nào | 2 | BA |
| Q-HKG-121 | Người được ủy quyền ủy quyền tiếp cho người thứ 3 (CONFLICT nguồn) | 2 | BA |
| Q-HKG-127 | Thư ký sửa / xóa diễn biến của chủ trì và người khác | 2 | BA |
| Q-HKG-114 | Lý do từ chối đăng ký phát biểu có bắt buộc (DBPH_96 vs DBPH_47) | 1 | BA |
| Q-HKG-119 | Người đã Vắng mặt Báo vắng lại | 1 | BA |
| Q-HKG-120 | Mở URL màn chờ của phiên Chờ duyệt | 1 | BA |
| Q-HKG-123 | Cá nhân ủy quyền cho đơn vị cũng được mời (R7 vs «một thành phần một vai trò») | 1 | BA |
| Q-HKG-125 | Giờ kết thúc 00:00 — chặn hay hiểu là qua ngày | 1 | BA |
| Q-HKG-126 | Thêm thành phần khi phiên đã kết thúc (TPTD_92 vs D-09) | 1 | BA |
| Q-HKG-128 | Panel Diễn biến sau khi phiên kết thúc | 1 | BA |

## Câu đã mở từ trước, wave 3 dùng lại

| Mã | Câu hỏi | Số TC chờ (wave 3) | Hỏi ai |
|---|---|---:|---|
| Q-HKG-106 | Cách dọn phiên Đang diễn ra / Hoàn thành | 199 | Dev |
| Q-HKG-16 | UI «Chỉ định phát biểu» trên build web | 13 | BA |
| Q-HKG-102 | Quy tắc thời gian của Nội dung phiên họp | 7 | BA |
| Q-HKG-70 | Responsive, trình duyệt, accessibility | 6 | BA |
| Q-HKG-01 | Tài khoản test cho 10 vai trò (khách mời, đơn vị thứ hai) | 5 | BA |
| Q-HKG-101 | Trùng phòng cùng giờ và timeline phòng | 4 | BA |
| Q-HKG-95 | Bắt đầu sớm / quá giờ kết thúc | 3 | BA |
| Q-HKG-98 | Nhãn Từ chối / Hoàn thành và gửi duyệt lại sau từ chối | 3 | BA |
| Q-HKG-68 | Esc / click ngoài modal / X khi nhập dở | 2 | BA |
| Q-HKG-49 | Người duyệt tài liệu có thấy phiên trên trang chủ/lịch không? | 1 | BA |
| Q-HKG-76 | Tìm / so trùng HOA-thường và dấu | 1 | BA |
| Q-HKG-85 | Tên có emoji (4 byte) hoặc xuống dòng/tab | 1 | BA |
| Q-HKG-104 | Giới hạn độ dài Tiêu đề phiên | 1 | Dev |
