> TÀI LIỆU LỊCH SỬ: các số còn mở bên dưới thuộc mốc 09–13/10, không phải hiện trạng. Các câu QA50 và vế số lượng đã chốt đến D-72. Tra [sổ hiện tại](../results/closeout-current-20261020/REPORT.md); không hỏi lại các câu đã đóng dựa trên bảng cũ.

# Xếp hạng câu hỏi chờ confirm — HKG · 2026-10-09

> Nguồn sổ gốc: `pending/README.md` (232 câu). **Bản xếp hạng ban đầu (2026-10-09); 155 câu đã đóng ngày 2026-10-12, xem §1** — đóng câu làm đủ 3 việc K-03 (lấp ⚠ README, ghi `decisions.md`, xóa khỏi `pending/`).
> "P0 / P1 / Tổng TC" = số test case trong `testcase_HKG.xlsx` đang nhắc mã câu hỏi (đếm thật trên 2.939 TC), không phải số Blocked thật. Sắp xếp: nhiều TC P0 → nhiều TC tổng.
> **Giới hạn:** các agent kiểm không mở được file docx/xlsx spec gốc, chỉ dựa vào phần trích trong câu hỏi, `decisions.md`, README, IMPACT và báo cáo khảo sát; câu dựa vào spec gốc cần người có file đối chiếu lại.

> **Cập nhật 2026-10-12:** 155 câu đã đóng: D-31 (quy chuẩn chung, 69), D-32 (QA trả lời Tầng A, 4), D-33 (thực hành phổ biến tra OWASP/ABP, 82).
> **Cập nhật 2026-10-13 (D-36):** 73 câu còn mở ở trên đã đóng bằng quy chuẩn R-26…R-40 (spec gốc + test report cũ + thực hành phổ biến). Chỉ còn mở **4 câu: Q-HKG-01 · 10 · 108 · 182**. Các bảng §3–§5 là lịch sử xếp hạng, dòng «🔴/🟡» không còn hiệu lực.
> Câu còn mở chỉ là luồng / quyền / vai trò của dự án; dòng đã đóng trong §3–§4 ghi «✅ Đã đóng» và chỉ còn giá trị lịch sử.

## 1. Tóm tắt

| Tình trạng | Số câu |
|---|---:|
| ✅ Đã đóng bằng quy chuẩn chung — D-31 | 69 |
| ✅ Đã đóng theo QA trả lời Tầng A — D-32 | 4 |
| ✅ Đã đóng bằng thực hành phổ biến (OWASP, ABP) — D-33 | 82 |
| 🔴 Còn mở — chỉ là luồng / quyền / vai trò của dự án | 77 |
| **Tổng ban đầu** | **232** |

Các bảng xếp hạng §3–§5 đã gỡ (D-36); §6 giữ danh sách câu đã đóng. Danh sách còn mở lấy từ `pending/README.md`.

## 2. Đề xuất đóng

> Toàn bộ đã đóng (D-31 R-16) — xem §6.

## 3–5. Các bảng xếp hạng Tầng A/B/C — đã gỡ (2026-10-13)

> 77 câu còn mở lúc đó đều đã đóng ở D-36 (R-26…R-40), trừ 4 câu còn mở trong `pending/README.md`. Bảng gốc xem `git log -p -- projects/HKG/pending/XEP-HANG-UU-TIEN_20261009.md` (bản trước lượt này chưa commit, bản sao nằm ở scratchpad phiên 2026-10-13).

## 6. Đã đóng — để QA rà lại (155 câu)

> Tra `decisions.md` theo cột «Quyết định» (D-31 R-xx / D-32 / D-33 R-xx) để xem quy chuẩn áp dụng. Muốn mở lại câu nào thì báo mã, tôi chuyển về `pending/`.

| Mã | Câu hỏi | Quyết định | Tầng gốc | P0/P1/Tổng TC |
|---|---|---|---|---|
| Q-HKG-16 | Build web có control «Chỉ định phát biểu» (từ diễn biến và từ sơ đồ) không? | D-33 | Tầng B | 0/3/19 |
| Q-HKG-17 | quan_ly có quyền duyệt phiên đơn vị không (README §2)? | D-31 | Tầng C | 0/0/0 |
| Q-HKG-18 | Lối vào phiên khi /scheduler từng AccessDenied: nhánh permission đã hết chưa? | D-31 | Tầng C | 0/0/0 |
| Q-HKG-19 | Ủy quyền: menu global (SM_59-61) hay chỉ trong màn chờ phiên (SM_42)? | D-31 | Tầng C | 0/0/0 |
| Q-HKG-20 | Deep link của thông báo [Mời] dẫn tới đâu (HKG_SM_72, TCH_19, TCH_23) | D-33 | Tầng B | 0/1/3 |
| Q-HKG-21 | Phạm vi i18n khi bật English: toàn trang hay chỉ thanh điều hướng (SM_78)? | D-31 | Tầng C | 0/0/0 |
| Q-HKG-42 | Bản build iMeeting hiện tại đã gồm bản sửa của L-01, L-02, L-03 (ADO 7981, 7982, 7985) chưa. | D-32 | Tầng A | 7/23/57 |
| Q-HKG-44 | Phòng họp bỏ trường «Sức chứa»? | D-31 | Tầng C | 0/0/0 |
| Q-HKG-46 | Header iMeeting không thấy chuyển ngôn ngữ EN/VI và giao diện Sáng/Tối: bỏ hay chưa làm? | D-33 | Tầng C | 0/0/0 |
| Q-HKG-47 | Mẫu phiếu bỏ trạng thái kích hoạt/vô hiệu (lưới không còn cột Trạng thái)? | D-33 | Tầng C | 0/0/0 |
| Q-HKG-48 | Phiên «Đang diễn ra» có được Hủy không (D-09 chưa nêu)? | D-33 | Tầng B | 0/0/1 |
| Q-HKG-50 | «Tạo văn bản kết luận» đã có UI: có thuộc phạm vi test không? | D-31 | Tầng C | 0/0/0 |
| Q-HKG-51 | Chấm chữ thông báo 3 màn wave 1 theo spec UI cũ hay chữ UI iMeeting (bắt buộc, toast, popup xóa, trùng tên). | D-31 | Tầng A | 9/11/26 |
| Q-HKG-55 | F5 sau khi tìm hoặc khi đang mở form: về mặc định, giữ kết quả hay đóng popup (spec LPH_17 ngược CHPH_17). | D-31 | Tầng B | 0/0/21 |
| Q-HKG-56 | «Xóa đã chọn» lẫn bản ghi đang được dùng: xóa phần được phép hay hủy cả lô | D-31 | Tầng B | 0/3/3 |
| Q-HKG-57 | Tên phòng >256 ký tự: thêm tự cắt (CHPH_53) hay sửa báo lỗi (CHPH_118)? | D-31 | Tầng B | 0/1/2 |
| Q-HKG-58 | Kinh/vĩ độ ngoài khoảng: báo lỗi theo spec hay tự kẹp biên; số chữ số thập phân | D-31 | Tầng B | 0/6/10 |
| Q-HKG-59 | Sơ đồ phòng họp: còn giới hạn 50MB, kiểm nội dung hay đuôi, ảnh cũ còn truy cập sau khi thay | D-33 | Tầng B | 0/2/8 |
| Q-HKG-60 | Quy tắc trường Khách mời: độ dài, SĐT min/max/đầu số, unique, hoa-thường, họ tên toàn số/ký tự đặc biệt | D-31 | Tầng B | 0/1/13 |
| Q-HKG-61 | Ảnh đại diện khách mời: dung lượng, kích thước, GIF/WEBP, EXIF | D-31 | Tầng B | 0/0/3 |
| Q-HKG-62 | Ngày sinh khách mời: định dạng hiển thị, có chặn ngày tương lai, nhập sai có báo lỗi không? | D-31 | Tầng B | 0/1/2 |
| Q-HKG-63 | Xóa khách mời đang có trong phiên/loại phiên: chặn hay cho xóa, thông báo gì? | D-31 | Tầng B | 0/2/2 |
| Q-HKG-64 | Khách «Không hoạt động» còn được chọn ở Loại phiên/Phiên họp không | D-31 | Tầng B | 0/2/3 |
| Q-HKG-65 | Giới hạn thật của Mô tả loại phiên ở DB/API khi spec ghi không giới hạn? | D-33 | Tầng B | 0/0/1 |
| Q-HKG-68 | Esc / click ngoài modal / X khi nhập dở: hỏi xác nhận hay đóng mất dữ liệu. | D-31 | Tầng B | 0/0/23 |
| Q-HKG-69 | Chữ toast thêm/sửa/xóa khách mời và chữ thông báo xóa một phòng họp. | D-31 | Tầng A | 6/0/6 |
| Q-HKG-70 | Có yêu cầu responsive, danh sách trình duyệt/phiên bản và chuẩn accessibility nào không. | D-31 | Tầng B | 0/0/27 |
| Q-HKG-71 | Giá trị mặc định khi thêm (Trạng thái Hoạt động, Giới tính Nam) có đúng spec không | D-33 | Tầng B | 0/3/4 |
| Q-HKG-72 | Phân trang mặc định, các mức cỡ trang và sắp xếp mặc định của các danh sách | D-31 | Tầng B | 0/1/12 |
| Q-HKG-73 | Tên của bản ghi đã xóa có tính trùng không (xóa thật hay mềm) | D-31 | Tầng B | 0/2/7 |
| Q-HKG-74 | Đang check dòng rồi bấm Làm mới thì giữ hay bỏ check | D-31 | Tầng B | 0/0/4 |
| Q-HKG-75 | «Tất cả» trên lưới: áp trang hiện tại hay mọi trang; chuyển trang có giữ check | D-31 | Tầng B | 0/0/8 |
| Q-HKG-76 | Tìm kiếm và so trùng tên có phân biệt HOA/thường và dấu (Hop vs Họp) không. | D-31 | Tầng B | 0/0/25 |
| Q-HKG-77 | Độ dài tối đa từ khóa ô tìm kiếm | D-31 | Tầng B | 0/0/6 |
| Q-HKG-78 | NBSP, zero-width có được coi là khoảng trắng khi kiểm tên/trường bắt buộc không? | D-33 | Tầng B | 0/0/2 |
| Q-HKG-79 | Phòng «Không hoạt động» có hiện ở «Địa điểm mặc định»/ô Địa điểm của phiên không? | D-31 | Tầng B | 0/1/2 |
| Q-HKG-81 | Hai người cùng sửa một bản ghi: ghi đè hay báo xung đột? | D-31 | Tầng B | 0/0/12 |
| Q-HKG-82 | Mã phòng PH<số> sinh khi mở form hay khi lưu; đóng không lưu có «tiêu» mã không? | D-33 | Tầng B | 0/0/1 |
| Q-HKG-83 | Sửa tên phòng đã gán phiên: phiên hiển thị tên mới hay tên cũ? | D-31 | Tầng B | 0/1/1 |
| Q-HKG-84 | Bật «Nhận lịch họp qua Email» khi khách không có email: chặn hay cho lưu? | D-33 | Tầng B | 0/0/1 |
| Q-HKG-85 | Tên có emoji 4 byte hoặc xuống dòng/tab: hệ thống lưu được hay báo lỗi? | D-31 | Tầng B | 0/0/21 |
| Q-HKG-86 | Lọc theo cột trên lưới Khách mời (note demo) vẫn có không, hay đã bỏ/chưa làm? | D-33 | Tầng B | 0/0/1 |
| Q-HKG-87 | Chữ thông báo màn Phiên họp (validation, toast, popup xóa): theo spec UI cũ hay UI iMeeting. | D-31 | Tầng A | 5/12/19 |
| Q-HKG-90 | Mặc định form phiên: Loại/Địa điểm, ngày giờ +4h, định dạng, cấm quá khứ, kéo ngày kết thúc, công tắc tài liệu | D-33 | Tầng B | 0/2/7 |
| Q-HKG-91 | «Gửi Email» mặc định Bật + Tiêu đề email bắt buộc -> chặn Lưu phiên: đúng thiết kế không, mặc định Bật hay Tắt | D-33 | Tầng B | 0/3/3 |
| Q-HKG-92 | Đóng/F5/Esc khi đang nhập dở form phiên: lưu nháp hay không | D-31 | Tầng B | 0/0/5 |
| Q-HKG-94 | Phạm vi danh sách /admin/meetings theo vai trò (chu_tri, quan_ly, thu_ky, thanh_vien, ho_tro) có đúng spec không. | D-32 | Tầng A | 2/8/16 |
| Q-HKG-98 | Chấm nhãn trạng thái Từ chối/Hoàn thành theo D-08 hay theo bộ lọc UI; sau Từ chối có sửa và gửi duyệt lại được không; lý do tối đa. | D-32 | Tầng A | 2/2/10 |
| Q-HKG-103 | Danh sách phiên: sắp xếp mặc định, cỡ trang, Đến trang sai, trim từ khóa, nghĩa lọc thời gian, bộ lọc Loại/Địa điểm | D-31 | Tầng B | 0/0/11 |
| Q-HKG-104 | Giới hạn độ dài Tiêu đề phiên thật của DB/API (spec «không giới hạn») | D-31 | Tầng B | 0/0/4 |
| Q-HKG-106 | Đường dọn phiên Đang diễn ra / Hoàn thành (API xóa có cho không, nếu không thì dọn bằng gì). | D-32 | Tầng A | 30/129/385 |
| Q-HKG-107 | Chữ thông báo màn chờ và phòng họp (lý do vắng trống, giờ kết thúc trống...): theo spec cũ hay UI mới. | D-31 | Tầng A | 1/8/30 |
| Q-HKG-113 | Vị trí «Chỉnh sửa thời gian», nghĩa 2 nút bàn tay, nút Kết thúc điểm danh, nút Thêm thành phần trong phòng iMeeting. | D-33 | Tầng A | 1/13/61 |
| Q-HKG-114 | Lý do từ chối phát biểu có bắt buộc (DBPH_96 bắt buộc, DBPH_47 không)? | D-33 | Tầng B | 0/0/1 |
| Q-HKG-117 | Giới hạn độ dài thật (DB/API) của lý do vắng/từ chối, diễn biến, nội dung chỉ định phát biểu | D-31 | Tầng B | 0/0/11 |
| Q-HKG-119 | Người đã «Vắng mặt» còn nút Báo vắng không; báo lại thay/ghép lý do; người tạo phiên nhận thông báo lần hai không? | D-33 | Tầng B | 0/0/1 |
| Q-HKG-124 | Cận dưới giờ kết thúc khi chỉnh phiên Đang diễn ra: giờ bắt đầu hay hiện tại; thông báo lỗi | D-33 | Tầng B | 0/0/4 |
| Q-HKG-125 | Giờ kết thúc 00:00 hôm nay: chặn hay hiểu là ngày mai; có cờ qua ngày không | D-33 | Tầng B | 0/0/3 |
| Q-HKG-126 | Phiên Đã kết thúc còn thêm thành phần trong phòng không; người được thêm có nhận thông báo/lịch không? | D-33 | Tầng B | 0/0/1 |
| Q-HKG-128 | Phiên đã kết thúc: panel Diễn biến còn xem/thêm/sửa/xóa/đăng ký phát biểu không? | D-33 | Tầng B | 0/0/1 |
| Q-HKG-129 | Danh sách đuôi tải lên chính thức cho tài liệu phiên/cá nhân/nhóm (spec mâu thuẫn) | D-33 | Tầng B | 0/3/7 |
| Q-HKG-130 | Số file tối đa mỗi lần chọn, tổng dung lượng lô, độ dài tên file khi tải lên | D-31 | Tầng B | 0/0/7 |
| Q-HKG-131 | Độ dài tối đa tên tài liệu / nhóm cá nhân: 255 hay 256, cắt hay báo lỗi | D-31 | Tầng B | 0/3/8 |
| Q-HKG-132 | Server kiểm định dạng theo nội dung hay đuôi, có quét virus, file 0 byte ở form phiên. | D-33 | Tầng A | 1/1/7 |
| Q-HKG-133 | Hạn truy cập tài liệu: ngày sớm nhất, hết hạn đầu/cuối ngày, ai còn thấy khi hết hạn | D-33 | Tầng B | 0/3/7 |
| Q-HKG-134 | Thông báo về tài liệu: kênh, chữ, thời điểm gửi, người chuẩn bị có nhận kết quả duyệt không | D-33 | Tầng B | 0/0/4 |
| Q-HKG-135 | Thẻ HTML ở tên chủ đề/nhóm/ô tìm: báo lỗi (spec) hay lưu dạng text | D-31 | Tầng B | 0/1/5 |
| Q-HKG-137 | Tải file trùng tên cùng chủ đề ở form phiên: ghi đè, thêm hậu tố «_(1)» hay báo lỗi? | D-33 | Tầng B | 0/0/2 |
| Q-HKG-138 | Xóa chủ đề đang có tài liệu: xóa hẳn hay mềm; chủ đề có tài liệu Đã duyệt ở phiên Công bố có xóa được không? | D-33 | Tầng B | 0/1/2 |
| Q-HKG-139 | Chữ đúng trên UI tab Tài liệu: «Tài liệu phiên họp/Tài liệu họp», «Tự động duyệt(+tài liệu)», «Người duyệt (tài liệu của chủ đề này)». | D-33 | Tầng B | 0/0/2 |
| Q-HKG-140 | Hai hàng TLPH R65, R66 của report khách bỏ trống kỳ vọng: kiểm điều gì? | D-33 | Tầng B | 0/0/1 |
| Q-HKG-142 | Tab Tài liệu form phiên có ô tìm theo tên tài liệu / tên nhóm không (hay chỉ tìm tên chủ đề)? | D-31 | Tầng B | 0/0/1 |
| Q-HKG-144 | Nhóm tài liệu ở form phiên: Hủy popup có toast lỗi không, nhóm rỗng lưu được không, trùng tên nhóm | D-33 | Tầng B | 0/0/4 |
| Q-HKG-145 | Chọn từ thư viện cá nhân: sao chép hay liên kết; xóa gốc thì tài liệu phiên còn không | D-33 | Tầng B | 0/1/6 |
| Q-HKG-148 | iMeeting có cấp Chủ đề và Nhóm tài liệu không (để quyết định UC Chủ đề/Nhóm có Blocked không). | D-31 | Tầng A | 1/6/17 |
| Q-HKG-149 | Duyệt/Từ chối hàng loạt: tick dòng, có «tất cả» không, duyệt theo nhóm/chủ đề, không tick thì sao | D-33 | Tầng B | 0/0/4 |
| Q-HKG-152 | Khi chuyển Tham gia → Vắng mặt, bộ đếm là Tham gia −1 / Vắng +1 hay MHQT_41 ghi (+1/−1). | D-31 | Tầng A | 1/0/1 |
| Q-HKG-153 | Lý do toàn khoảng trắng khi quản trị đổi trạng thái hộ: chặn như để trống hay lưu rỗng? | D-33 | Tầng B | 0/0/1 |
| Q-HKG-154 | «Đồng bộ thành phần» của nội dung bật ở đâu; tổng «không tính đồng bộ» (MHQT_37) nghĩa là gì? | D-33 | Tầng B | 0/0/2 |
| Q-HKG-155 | Popup Thêm/Sửa tài liệu ở panel Quản trị và ở form phiên có dùng chung một thành phần không? | D-33 | Tầng B | 0/2/2 |
| Q-HKG-156 | Nội dung ghi chú có bắt buộc không (GC_14 vs GC_26/33); nút Gửi mờ hay báo lỗi | D-33 | Tầng B | 0/1/3 |
| Q-HKG-157 | UI iMeeting có ô «Tiêu đề ghi chú» không; nếu có thì bắt buộc, dài tối đa bao nhiêu, ghi chú gắn theo phiên hay theo người dùng. | D-33 | Tầng A | 7/14/46 |
| Q-HKG-159 | Thêm nhóm tài liệu cá nhân: trong phòng tự đặt tên «Nhóm tài liệu mới», ở màn chờ có popup nhập tên - chủ ý hay lệch? | D-33 | Tầng B | 0/0/1 |
| Q-HKG-163 | Phiên Đã kết thúc: tài liệu còn xem/tải, thêm/gửi duyệt, ghi chú còn sửa không? | D-33 | Tầng B | 0/1/2 |
| Q-HKG-165 | Trong phòng họp iMeeting, Tài liệu cá nhân mở từ đâu (spec nói có icon riêng, UI quan sát không có). | D-33 | Tầng A | 3/16/42 |
| Q-HKG-166 | Ô «Lọc theo thành phần chuẩn bị» có gồm người tạo / quản trị / thư ký chưa thêm tài liệu nào không? | D-33 | Tầng B | 0/0/1 |
| Q-HKG-168 | Tiêu đề mẫu phiếu/phiếu vượt 256: dán chuỗi dài thì cắt kiểu nào (MPLYK_16 vs 37/58) | D-31 | Tầng B | 0/0/4 |
| Q-HKG-169 | Trùng tiêu đề mẫu phiếu/phiếu: so HOA/thường, cắt trắng, có dấu; phiếu có kiểm trùng không | D-33 | Tầng B | 0/1/3 |
| Q-HKG-170 | Giới hạn nội dung phiếu: số vấn đề, số phương án, độ dài, trùng chữ, bỏ trống khi biểu quyết | D-33 | Tầng B | 0/1/7 |
| Q-HKG-171 | Xóa vấn đề cuối cùng của mẫu phiếu: nút xóa có ẩn không, xóa được thì Lưu báo gì? | D-33 | Tầng B | 0/0/1 |
| Q-HKG-172 | Phiếu tạo từ mẫu là bản sao hay liên kết; sửa/xóa mẫu có ảnh hưởng phiếu đã tạo, xóa mẫu đang dùng có bị chặn? | D-33 | Tầng B | 0/0/2 |
| Q-HKG-173 | Chữ đúng các thông báo phiếu/mẫu phiếu (xóa mẫu, cập nhật, danh sách trống, xóa phiếu đang biểu quyết, popconfirm). | D-31 | Tầng A | 2/3/12 |
| Q-HKG-175 | Thời gian biểu quyết: đơn vị giờ/phút, giới hạn, phút>59, không chọn radio, thời lượng ngắn nhất | D-33 | Tầng B | 0/3/6 |
| Q-HKG-177 | Tệp đính kèm phiếu: danh sách định dạng (QLPLYK_77 vs PBQCHPH_42), 50MB tính 1024² hay 10⁶, chữ báo | D-31 | Tầng B | 0/2/3 |
| Q-HKG-183 | Ngăn kéo «Chọn từ danh sách phiếu» liệt kê phiếu nào; chọn nhiều phiếu một lần được không? | D-33 | Tầng B | 0/1/2 |
| Q-HKG-184 | Khi chưa xác nhận tham gia: ẩn nút chạy/biểu quyết hay hiện nút rồi cảnh báo (D-04 mục 3). | D-31 | Tầng A | 3/2/5 |
| Q-HKG-185 | Chạy/Kết thúc/Công bố phiếu không hỏi xác nhận, không hoàn tác: có cần hộp xác nhận, phiếu Kết thúc có mở lại không. | D-31 | Tầng A | 1/0/3 |
| Q-HKG-188 | Trình soạn giấy mời hiện nhãn tiếng Anh: Việt hóa theo BMTPH_39 hay chấp nhận nhãn thư viện và sửa spec? | D-33 | Tầng B | 0/0/2 |
| Q-HKG-189 | Đuôi file giấy mời được phép: có ppt không (spec 9 đuôi, UI thêm ppt); .xls có cần không? | D-33 | Tầng B | 0/0/2 |
| Q-HKG-191 | Tên giấy mời: độ dài tối đa, cắt khoảng trắng, trùng tên trong phiên | D-33 | Tầng B | 0/0/3 |
| Q-HKG-192 | Sửa nội dung/tên giấy mời rồi Đóng form phiên không Lưu: hiệu lực ngay hay chỉ khi Lưu phiên? | D-33 | Tầng B | 0/0/2 |
| Q-HKG-193 | BMTPH_97-99 (lưu comment / sửa ở chế độ xem toàn màn hình) có thuộc phạm vi đợt test không, lưu vào giấy mời hay tạm? | D-33 | Tầng B | 0/0/1 |
| Q-HKG-194 | Ngưỡng thời gian hiện trang đầu khi mở tệp 45-50MB (và điều kiện mạng) là bao nhiêu giây? | D-33 | Tầng B | 0/0/1 |
| Q-HKG-195 | Thứ tự Tab khối email: đúng spec «phải qua trái, dưới lên trên» hay trái-phải trên-xuống? | D-33 | Tầng B | 0/0/1 |
| Q-HKG-196 | Tiêu đề email: giới hạn server, khoảng trắng, thẻ HTML, nội dung bắt buộc | D-31 | Tầng B | 0/1/5 |
| Q-HKG-197 | Trình soạn email: cỡ mặc định 13 hay 12, giới hạn độ dài, dán từ Word giữ gì | D-33 | Tầng B | 0/0/3 |
| Q-HKG-198 | Tài liệu nêu Email/SMS nhưng form chỉ có công tắc «Gửi Email»: SMS bỏ khỏi phạm vi hay chưa làm? | D-33 | Tầng B | 0/0/1 |
| Q-HKG-199 | Nút «Quản lý phòng họp» trong popup chọn sơ đồ: sửa phòng của phiên hay thêm phòng mới? | D-33 | Tầng B | 0/2/2 |
| Q-HKG-200 | Ô Tìm kiếm theo tên trong popup sơ đồ: SĐCN-CH vs TD mâu thuẫn; đơn vị hiện 1 avatar hay từng cá nhân | D-33 | Tầng B | 0/0/3 |
| Q-HKG-201 | Phòng chưa có ảnh sơ đồ: Xác nhận/Thêm vào sơ đồ/Lưu thì chặn hay cho qua | D-33 | Tầng B | 0/0/4 |
| Q-HKG-204 | «Đồng bộ từ phiên họp» ở sơ đồ nội dung là chép một lần hay liên kết (sửa theo)? | D-33 | Tầng B | 0/0/1 |
| Q-HKG-205 | Sơ đồ có hỗ trợ kéo-thả không; avatar đặt ở đâu khi Thêm vào sơ đồ; «2 chế độ thay đổi bố cục» là gì | D-33 | Tầng B | 0/1/3 |
| Q-HKG-209 | Định dạng mặc định trình soạn văn bản kết luận: Times New Roman 13 hay Calibri 11; Xóa định dạng về cỡ nào | D-33 | Tầng B | 0/0/3 |
| Q-HKG-212 | Giới hạn tải lên Thư viện tài liệu: đuôi, kiểm nội dung, 0 byte, số tệp/tổng, lô lẫn | D-33 | Tầng B | 0/1/6 |
| Q-HKG-213 | Tên thư mục/tệp thư viện: độ dài, ký tự cấm, cắt khoảng trắng, trùng tên, đổi đuôi | D-31 | Tầng B | 0/4/13 |
| Q-HKG-214 | Xóa trong thư viện: xóa thư mục còn tệp, thùng rác/khôi phục, và ảnh hưởng tới bản chia sẻ/dùng chung? | D-33 | Tầng B | 0/2/3 |
| Q-HKG-215 | Tải nhiều tệp/thư mục: nén hay từng tệp; nhấp đúp; popup Chi tiết; cột Mô tả; nút khi chọn thư mục | D-33 | Tầng B | 0/0/5 |
| Q-HKG-216 | Thư viện văn bản: tải lên tại gốc báo gì, 2 thư mục gốc có chặn sửa/xóa không, bấm cây trái, F5/Back | D-33 | Tầng B | 0/1/5 |
| Q-HKG-217 | Ô Tìm kiếm Thư viện văn bản: phạm vi, theo tên/mô tả, ký tự đại diện, cắt khoảng trắng, nhấp đúp kết quả | D-33 | Tầng B | 0/0/4 |
| Q-HKG-219 | Thư viện có di chuyển / sao chép tệp giữa thư mục (kéo thả, Cắt/Sao chép/Dán chuột phải) không? | D-33 | Tầng B | 0/0/1 |
| Q-HKG-220 | Ngoài 5 trường BMTPH_53, «Cập nhật thông tin» có điền tiêu đề/địa điểm/thành phần vào giấy mời không; định dạng ngày giờ? | D-33 | Tầng B | 0/2/3 |
| Q-HKG-221 | Một phòng họp cấu hình bao nhiêu ảnh sơ đồ; thêm ảnh thứ hai bằng cách nào; chọn ảnh mới thay hay báo lỗi | D-33 | Tầng B | 0/2/4 |
| Q-HKG-222 | Nút «Quản lý phòng họp» trong popup chọn sơ đồ hiện theo quyền nào; chủ trì trong phòng có thấy không; cần tài khoản chỉ có quyền Phòng họp. | D-33 | Tầng B | 0/1/2 |
| Q-HKG-223 | Nhãn vai trò chuẩn là «Thư kí» hay «Thư ký»; «Cá nhân tham gia»/«Người hỗ trợ» có là tên chính thức không? | D-33 | Tầng B | 0/0/1 |
| Q-HKG-227 | Được dùng Thư viện cá nhân của admin_A/chu_tri/thanh_vien để tạo/xóa dữ liệu QA không, hay cần tài khoản riêng? | D-33 | Tầng C | 0/0/0 |
| Q-HKG-228 | Có chạy case dò đường dẫn tương đối (.., A/B) ở tên thư mục trên môi trường test dùng chung không? | D-31 | Tầng B | 0/1/2 |
| Q-HKG-229 | admin_A có được xem Thư viện cá nhân của người dùng khác không? | D-33 | Tầng B | 0/1/1 |
| Q-HKG-230 | Chữ thông báo trang đăng nhập (sai thông tin, bỏ trống, cùng một thông báo cho tên không tồn tại/sai mật khẩu, tên toàn khoảng trắng). | D-31 | Tầng A | 1/5/12 |
| Q-HKG-231 | Quên mật khẩu trên web: chữ báo lỗi, thông báo khi email không tồn tại, tài khoản test có hộp thư | D-31 | Tầng B | 0/0/4 |
| Q-HKG-232 | Sau đăng nhập từ URL bảo vệ quay về trang yêu cầu (returnUrl) hay Trang chủ; returnUrl độc hại; đã đăng nhập mở trang login | D-31 | Tầng B | 0/1/4 |
| Q-HKG-233 | Hành vi phiên đăng nhập: Ghi nhớ, nhiều phiên đồng thời, hộp xác nhận đăng xuất, đăng xuất đa tab. | D-31 | Tầng A | 1/1/4 |
| Q-HKG-234 | Web có cho tự đăng ký tài khoản không (trên hệ thống nhà nước)? | D-33 | Tầng B | 0/0/1 |
| Q-HKG-235 | Ô tên đăng nhập/mật khẩu: độ dài, cắt khoảng trắng, HOA/thường, đăng nhập bằng email, dán, autocomplete | D-31 | Tầng B | 0/0/5 |
| Q-HKG-236 | Token có bị thu hồi phía server ngay sau đăng xuất không; có xóa khỏi storage không; thời hạn sống của access token. | D-31 | Tầng A | 2/2/5 |
| Q-HKG-237 | Nội dung trang chủ /admin: định nghĩa ô thống kê, phạm vi phiên theo vai trò, đích link «Xem tất cả»/«Lối tắt», phiên đã hủy. | D-33 | Tầng A | 1/2/8 |
| Q-HKG-238 | Chuông thông báo: đếm chưa đọc hay tổng, sự kiện sinh thông báo, đã đọc, thứ tự, rỗng, realtime, hủy phiên | D-31 | Tầng B | 0/5/11 |
| Q-HKG-239 | Mục menu «Tải ứng dụng»: bấm vào làm gì, đích nào, vai trò nào thấy? | D-33 | Tầng B | 0/0/1 |
| Q-HKG-240 | Menu người dùng ở header có những mục nào; /Account/Manage trả 500 là lỗi hay route đã bỏ? | D-33 | Tầng B | 0/0/2 |
| Q-HKG-242 | Định dạng hiển thị lịch: chế độ mặc định, giờ trên ô sự kiện, nhãn thanh công cụ tiếng Việt | D-31 | Tầng B | 0/0/6 |
| Q-HKG-243 | Màu sự kiện lịch theo trạng thái tham dự (ủy quyền chưa/đã Đồng ý, ủy quyền đơn vị, lịch đơn vị) | D-31 | Tầng B | 0/0/4 |
| Q-HKG-246 | Lịch họp cá nhân chỉ đọc hay cho tạo/kéo thả/kéo giãn/Delete sự kiện? | D-31 | Tầng B | 0/1/3 |
| Q-HKG-248 | Phạm vi hội thoại Nhắn tin: theo phiên hay toàn hệ thống, ai thấy tin riêng, xóa/ẩn, phiên kết thúc thì sao. | D-31 | Tầng A | 4/13/49 |
| Q-HKG-249 | Quy tắc nhập Nhắn tin/Hỗ trợ: rỗng, độ dài, Enter, trim, đính kèm, giới hạn tần suất | D-31 | Tầng B | 0/3/11 |
| Q-HKG-251 | Thu hồi/sửa tin nhắn: ai được, hiển thị sau thu hồi, nhãn đã chỉnh sửa, dấu báo tin mới, tắt thông báo | D-31 | Tầng B | 0/2/5 |
| Q-HKG-254 | Đổi quyền/thành phần giữa chừng có hiệu lực ngay ở request kế tiếp hay chỉ sau đăng nhập lại/hết hạn token. | D-31 | Tầng A | 2/5/8 |
| Q-HKG-256 | Mã HTTP chuẩn khi gọi API tài nguyên không được phép: 401/403 hay 404, và thân lỗi không lộ chi tiết nội bộ? | D-31 | Tầng B | 0/2/3 |
| Q-HKG-258 | Tài khoản bị vô hiệu hóa / hết hạn đăng nhập: thông báo gì, có phân biệt với sai thông tin? | D-33 | Tầng C | 0/0/0 |
| Q-HKG-259 | Menu trái của quan_ly (có Lịch họp đơn vị, không có QL lịch đơn vị) có đúng thiết kế không? | D-33 | Tầng B | 0/0/1 |
| Q-HKG-260 | Một người có hai phiên «Công bố» chồng giờ: chặn, cảnh báo hay cho phép? Công bố có cảnh báo trùng lịch? | D-33 | Tầng C | 0/0/0 |
| Q-HKG-261 | meetingId trên URL /admin/scheduler có bằng id phiên trong API meeting-config không? | D-31 | Tầng C | 0/0/0 |
| Q-HKG-262 | Nhắn tin/Hỗ trợ có bắt buộc tự hiện không cần F5, độ trễ tối đa bao nhiêu? | D-31 | Tầng B | 0/1/1 |
| Q-HKG-263 | Nhóm trò chuyện: người tạo có là admin mặc định, số thành viên tối thiểu, trùng tên, ai ghim, rời nhóm cuối cùng? | D-31 | Tầng B | 0/0/1 |
| Q-HKG-264 | Người không có quyền quản trị có được đọc danh sách tra cứu Loại phiên họp, Phòng họp, Khách mời qua API; trường nào. | D-33 | Tầng A | 1/1/2 |
| Q-HKG-266 | Được dọn thông báo tài khoản QA trước batch (PA1) hay chỉ đo hiệu N1-N0 (PA2)? | D-31 | Tầng B | 0/5/8 |
| Q-HKG-267 | Nhắn tin (Trò chuyện) còn trong phạm vi nghiệm thu đợt này không; icon ẩn/hiện theo cờ nào. | D-31 | Tầng A | 4/13/48 |
