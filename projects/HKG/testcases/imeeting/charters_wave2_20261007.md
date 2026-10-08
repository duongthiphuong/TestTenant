# Charter Exploratory — wave 2 (Phiên họp: Danh sách · Tạo sửa · Vòng đời)

> Lấy từ blueprint wave 2 (`blueprint_wave2_PhienHop_20261006.md`), viết theo định dạng SBTM (`techniques.md`). Dữ liệu tạo mới mang tiền tố `QA-AUTOTEST ET-W2-<mã> <RUN_ID>` (hậu tố, nếu có, đứng sau `<RUN_ID>` — R-54) và phải dọn hết khi kết thúc phiên (D-01/D-02). Phiên đã Bắt đầu thì dọn theo `SC_CHAY` trong `tc-data/_w2.js`, **chưa được chứng minh — Q-HKG-106**.

## ET-W2-DSP · Lọc + phân trang + xóa hàng loạt trên 15 phiên đủ trạng thái · 30 phút
- **Khám phá:** lưới `/admin/meetings` khi phiên đổi trạng thái, bị xóa hoặc được sao chép trong lúc đang xem, với từ khóa, bộ lọc nâng cao và phân trang đang bật
- **Bằng cách:** tạo 15 phiên `QA-AUTOTEST ET-W2-DSP <RUN_ID> NN`, dựng đủ các trạng thái (Bản nháp, Chờ duyệt, Từ chối, Công bố, Đã hủy, Đang diễn ra, Hoàn thành) → lọc theo tiền tố, sang trang 2 → ở cửa sổ khác gửi duyệt, công bố, xóa vài phiên → Làm mới, chuyển trang, đổi cỡ trang, Xóa hàng loạt
- **Để phát hiện:** trang rỗng, đếm tổng lệch, nhãn trạng thái cũ, check dòng sai sau Làm mới, Xóa hàng loạt xóa cả phiên không chọn, giờ hiển thị lệch (xem HKG_TSP_77)
- **Không đụng:** phiên không mang tiền tố QA-AUTOTEST, fixture `QA-AUTOTEST-FIX-QC`

## ET-W2-TSP · Phiên 3 nội dung + đủ 5 vai → sửa giờ, đổi phòng, sao chép · 40 phút
- **Khám phá:** form Thêm mới / Cập nhật / Sao chép khi đổi Loại phiên, thời gian và thành phần theo nhiều thứ tự, kèm nội dung phiên
- **Bằng cách:** tạo phiên có 3 nội dung và đủ 5 vai thành phần → đổi phòng → đổi giờ bắt đầu / kết thúc phiên lên xuống → xóa và chép nội dung → đổi Loại phiên có mặc định → Sao chép rồi sửa bản sao → bật/tắt Gửi Email giữa chừng
- **Để phát hiện:** nội dung vượt thời gian phiên mà vẫn lưu, nội dung bị nhân đôi, bản sao kéo theo phiếu hoặc mất thành phần, form Sao chép bị chặn Lưu vì Gửi Email, lệch giờ khi lưu
- **Không đụng:** phòng họp và loại phiên dùng chung (không sửa, không vô hiệu)

## ET-W2-VDP · Đi hết vòng đời với 2 phiên song song cùng phòng, 3 vai trò · 45 phút
- **Khám phá:** phiên đi qua nhiều vòng Gửi Duyệt → Từ chối → sửa → Gửi Duyệt → Công bố → sửa giờ → Chờ duyệt → Công bố → Bắt đầu → Kết thúc, mỗi bước do một vai khác làm (`admin_A`, `quan_ly`, `chu_tri`)
- **Bằng cách:** dựng 2 phiên cùng phòng, khung giờ sát nhau; chạy song song 2 cửa sổ hai vai; kéo dài giờ phiên này chồng lên phiên kia; sửa phiên ngay khi vai kia đang bấm chuyển trạng thái; quan sát chuông, Trang chủ và Lịch họp cá nhân của `thanh_vien` sau mỗi bước
- **Để phát hiện:** trạng thái ghi đè im lặng, thành phần thấy phiên chưa công bố hoặc mất phiên đã công bố, thông báo sai giờ, nút chuyển trạng thái hiện sai vai, phiên đã xóa «sống lại»
- **Không đụng:** phiên Đang diễn ra của người khác; không chạy khi chưa có HKG_VDP_08 PASS (`quan_ly` có quyền Duyệt nên Công bố được — D-24)

---

## Phiếu phiên (điền khi chạy)

| Charter | Ngày | Tester | Thời lượng thực tế | Đã làm | Phát hiện (bug / câu hỏi) | Dữ liệu đã dọn |
|---|---|---|---|---|---|---|
| ET-W2-DSP | | | | | | |
| ET-W2-TSP | | | | | | |
| ET-W2-VDP | | | | | | |
