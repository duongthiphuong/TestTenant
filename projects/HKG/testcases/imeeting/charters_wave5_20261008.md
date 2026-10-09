# Charter Exploratory — wave 5 (Phiếu: Mẫu phiếu · Phiếu - Danh sách & form · Phiếu - Biểu quyết & kết quả · Phiếu trong phiên)

> Lấy từ blueprint wave 5 §12 (`blueprint_wave5_Phieu_20261008.md`), khảo sát UI 2026-10-08 (`results/survey-wave5-2026-10-08T08-13-49/BAO-CAO-KHAO-SAT.md`, gồm §1.6 bổ sung từ `RESULT.json`) và review Jordan W5 (`JORDAN-REVIEW_wave5_20261008.md`), viết theo định dạng SBTM (`techniques.md`). Dữ liệu tạo mới mang tiền tố `QA-AUTOTEST ET-W5-<mã> <RUN_ID>` (hậu tố, nếu có, đứng sau `<RUN_ID>` — R-54) và phải dọn hết khi kết thúc session (D-01/D-02): mẫu phiếu theo `DON_MP`, phiếu độc lập theo `DON_PL`, phiếu gắn phiên theo `DON_PL_PHIEN` (dọn phiếu → xóa phiên → quay lại xóa phiếu vừa về «Độc lập»), tệp đính kèm theo `DON_TEP` (có thể đã lên Thư viện cá nhân — R-74) (`tc-data/_w5.js`). Còn sót → `CLEANUP_FAILED`, báo QA.
>
> Tài khoản dùng alias (D-04). Biết trước khi chạy — **đừng tính là phát hiện mới**: toast Công bố sai chính tả «Công bố kết của của…» (chấm ở HKG_PLB_58, D-29); nút «Công bố» hiện ngay khi phiếu Đang biểu quyết ở panel (ứng viên bug, HKG_PLP_42); Chạy / Kết thúc / Công bố không có hộp xác nhận (Q-HKG-185); chưa xác nhận tham gia thì nút bị ẩn chứ không cảnh báo (Q-HKG-184); **L-02** Bắt đầu phiên không chạy. Mở F12 › Network, tick «Preserve log» **trước** thao tác (R-17); phát lại request bằng «Copy as fetch» (R-72); API xác thực bằng header `Authorization: Bearer`.

## ET-W5-MP · Form mẫu phiếu, loại vấn đề, nhân bản · 30 phút
- **Khám phá:** màn `/admin/votings`: modal «Tạo mới mẫu phiếu biểu quyết», loại vấn đề «Biểu quyết» / «Chọn 1 phương án» / «Chọn nhiều phương án», nút nhân bản / xóa vấn đề, «Thêm phương án», phân trang lưới
- **Bằng cách:** `admin_A` tạo `QA-AUTOTEST ET-W5-MP <RUN_ID>` → đổi loại vấn đề qua lại nhiều lần khi đã nhập phương án → nhân bản vấn đề rồi sửa bản gốc / bản sao → mở form phiếu ở tab khác chọn mẫu này, quay lại sửa mẫu rồi xem form phiếu → Sao chép mẫu cùng tiêu đề (toast trùng tiêu đề ở luồng Sao chép chưa có căn cứ khảo sát — ý tưởng phát sinh)
- **Để phát hiện:** phương án mất / lặp khi đổi loại, bản sao dính bản gốc, form phiếu giữ nội dung mẫu cũ, phân trang lệch tổng
- **Không đụng:** lane security, mẫu không có tiền tố `QA-AUTOTEST`

## ET-W5-PLQ · Form phiếu và lưới theo trạng thái · 30 phút
- **Khám phá:** màn `/admin/surveys`: form phiếu (`command=Add` / `command=Edit`), radio «Chọn thời gian biểu quyết» / «Chọn thời điểm kết thúc biểu quyết», «Mẫu phiếu», thành phần, tệp đính kèm, «Tìm kiếm nâng cao» (Người tạo, Nơi sử dụng, Thời gian tạo Từ / Đến)
- **Bằng cách:** `admin_A` tạo `QA-AUTOTEST ET-W5-PLQ <RUN_ID>` → đổi radio thời gian qua lại khi đã nhập giá trị → chọn mẫu sau khi đã nhập tay → Lưu nháp ↔ Hoàn thành nhiều vòng → F5 ở `command=Edit` → lọc «Trạng thái» chọn nhiều giá trị (khảo sát chưa quan sát — ý tưởng phát sinh); soi Network mỗi lần lưu
- **Để phát hiện:** dữ liệu mất khi đổi radio, giá trị cũ còn trong body request, nút sai theo trạng thái, request lỗi mà UI không báo, lọc chọn nhiều trả sai
- **Không đụng:** tệp > 100MB lên server dùng chung, lane security

## ET-W5-PLB · Vòng đời phiếu độc lập và kết quả · 45 phút
- **Khám phá:** Chạy → «Phiếu của tôi» → modal biểu quyết → Kết thúc / hết giờ → Công bố; modal «Kết quả phiếu biểu quyết», «Xem chi tiết», công tắc «Cho phép xem thông tin biểu quyết»
- **Bằng cách:** 2–3 người (`thanh_vien`, `thu_ky`, `ho_tro`) mở modal biểu quyết cùng lúc ở cửa sổ ẩn danh; `admin_A` Kết thúc đúng lúc một người đang bấm «Gửi phiếu»; đặt thời điểm kết thúc +5 phút (chọn sau cùng) rồi gửi sát giờ; đổi công tắc «Cho phép xem» khi đã có phiếu gửi; xem góc nhìn `thanh_vien` / `chu_tri` với phiếu Hoạt động chưa chạy (khảo sát chưa quan sát — Jordan W5 #57); theo dõi chuông thông báo
- **Để phát hiện:** kết quả lệch giữa các vai trò, phiếu gửi sau Kết thúc vẫn được tính, % sai / NaN, đồng hồ «Thời gian còn lại» âm, thiếu thông báo
- **Không đụng:** lane perf, lane security, đơn vị thật (chỉ đơn vị `QA-AUTOTEST` riêng nếu có)

## ET-W5-PLP · Phiếu trong phiên — tab Phiếu, panel Quản trị, màn chờ · 45 phút
- **Khám phá:** tab «Phiếu lấy ý kiến» và khối phiếu của nội dung trong tab «Nội dung phiên họp» ở form phiên, ngăn kéo «Chọn từ danh sách phiếu», panel Quản trị tab «Phiếu biểu quyết» (2 bảng), mục «Phiếu lấy ý kiến» ở màn chờ
- **Bằng cách:** `admin_A` dựng phiên Công bố `QA-AUTOTEST ET-W5-PLP <RUN_ID> Phiên` có ND1 → đổi thành phần phiên khi phiếu đang chạy → xác nhận / Báo vắng giữa chừng → mở song song panel `chu_tri` và màn chờ `thanh_vien`, chạy / đóng phiếu ở panel rồi xem màn chờ có tự làm mới không; thử nút biểu quyết ở màn chờ khi đã xác nhận (khảo sát chưa quan sát); toast «Đóng phiếu» ở panel (chưa khảo sát)
- **Để phát hiện:** người ngoài phiên / chưa xác nhận biểu quyết được, phiếu không cập nhật theo thành phần phiên, panel / màn chờ không làm mới, phiếu mồ côi sau khi xóa phiên
- **Không đụng:** lane security, fixture `QA-AUTOTEST-FIX-QC*`, phiên không có tiền tố `QA-AUTOTEST`

---

## Phiếu session (điền khi chạy)

| Charter | Ngày | Tester | Thời lượng thực tế | Đã làm | Phát hiện (bug / câu hỏi) | Dữ liệu đã dọn |
|---|---|---|---|---|---|---|
| ET-W5-MP | | | | | | |
| ET-W5-PLQ | | | | | | |
| ET-W5-PLB | | | | | | |
| ET-W5-PLP | | | | | | |

Mỗi charter: dọn mẫu, phiếu, phiên và tệp ngay sau session (D-01, D-02); phát hiện mới ghi thành TC đề xuất vào CASE-LIST + LESSONS.
