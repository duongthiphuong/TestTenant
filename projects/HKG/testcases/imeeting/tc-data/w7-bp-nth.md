## Sheet 22 · Nhắn tin & Hỗ trợ (`HKG_NTH_`)

Nguồn: sheet «Tham gia phiên họp» của `Module Họp Không Giấy.xlsx` — dòng Hỗ trợ 78–85 và Chat 116–140 (spec CHỈ có tên UC, không có quy tắc trường, không có ngưỡng; ma trận «Thao tác cho màn hình tham gia» không có dòng Nhắn tin / Hỗ trợ), khảo sát wave 4 §1.6 và wave 6 §6 (chỉ icon «message» thứ 6, «customer-service» thứ 7 trên thanh công cụ đáy — Observed KS 2026-10-08), `IMPACT-iMeeting-20261006.md` §5.1 (nút nhắn tin từng người ở panel Thành phần), checklist control (mục 2.1, 2.6, 2.10, 13.1, 19), D-19, D-30. **Cập nhật gia tăng sau khảo sát UI 2026-10-09 (K-06, QA «ok làm đi»):** Nhắn tin chưa phát triển (bấm icon «Trò chuyện» → toast «Tính năng đang phát triển», không panel) → 45 lá cần panel Nhắn tin chuyển Blocked «tính năng chưa phát triển (KS 2026-10-09)» (CHAT_CHUA_DEV); panel Hỗ trợ đã quan sát (tiêu đề, 4 tab, rỗng) nhưng chu_tri không có nút tạo yêu cầu → các lá tạo yêu cầu Blocked; ho_tro không vào được phòng Công bố → các lá dùng panel bằng ho_tro Blocked (L-02). Mỗi lá Blocked giữ ID, thứ tự và các bước cũ, thêm bước 1 kiểm chặn (panel mở được thì chạy tiếp). Thêm lá HKG_NTH_63 ghi nhận hành vi icon «Trò chuyện». Phần còn lại của panel Hỗ trợ (nút xử lý, ghi chú, đổi trạng thái, xóa) vẫn «chưa quan sát» (R-75).

Cổng 2 — QA ủy quyền (D-30): blueprint áp thẳng, đề xuất GỘP / BỎ đã áp.

### Business rule

| Mã | Nội dung | Nguồn |
|---|---|---|
| BR-01 | Thanh công cụ đáy phòng họp có icon «message» (Trò chuyện / Nhắn tin) và «customer-service» (Hỗ trợ). «customer-service» mở panel Hỗ trợ; «message» chỉ hiện toast «Tính năng đang phát triển» (lượt 1; lượt 2 icon không còn trên thanh công cụ chu_tri, thu_ky — chưa kết luận) | KS wave 4 §1.6, wave 6 §6; [Observed KS 2026-10-09] |
| BR-02 | Gửi tin: tin hiện cuối khung hội thoại kèm người gửi, giờ gửi; xem lại được sau F5 / vào lại phòng | TGPH dòng 118, 121 |
| BR-03 | Danh sách hội thoại, tìm đoạn hội thoại theo tên, tìm tin nhắn theo từ khóa, xem thông tin chi tiết hội thoại | TGPH dòng 116, 117, 120, 131 |
| BR-04 | Phạm vi hội thoại (theo phiên / toàn hệ thống), nhắn riêng ai thấy, xóa hội thoại, phiên kết thúc — chưa chốt | Q-HKG-248 (PENDING) |
| BR-05 | Nhắn riêng từng người từ panel Thành phần: chỉ hai người trong cuộc thấy | IMPACT §5.1; TGPH dòng 118; Q-HKG-248 |
| BR-06 | Quy tắc nhập: rỗng / trắng, độ dài tối đa, Enter, tệp, chống spam — spec không ghi | Q-HKG-249 (PENDING; ⊘0) |
| BR-07 | Thao tác trên tin: thu hồi, sửa, ghim, trả lời, chuyển tiếp, sao chép | TGPH dòng 123–126; Q-HKG-251 |
| BR-08 | Thông báo tin mới và bật / tắt thông báo hội thoại | TGPH dòng 132; Q-HKG-251 |
| BR-09 | Tệp đính kèm trong tin: từ máy, từ Thư viện, thêm vào Thư viện cá nhân | TGPH dòng 127–129 |
| BR-10 | Nhóm trò chuyện: tạo, sửa, thêm / xóa thành viên, quản trị viên, rời, xóa | TGPH dòng 119, 130, 133–140 |
| BR-11 | Hỗ trợ: gửi yêu cầu, xem danh sách, đổi trạng thái, ghi chú, xóa | TGPH dòng 78–85 |
| BR-12 | Vòng đời yêu cầu, ai xem ghi chú, ai xóa — chưa chốt | Q-HKG-250 (PENDING) |
| BR-13 | Quyền theo vai trò đối với hai tính năng — ma trận không có dòng | Q-HKG-247 (PENDING) |
| BR-14 | Nội dung do người dùng nhập hiển thị dạng chữ (không thực thi HTML / script); API trái quyền bị chặn 4xx | Checklist 19; mục 20 #1 |
| BR-15 | Nhắn tin chưa phát triển / có thể ẩn theo cờ: bấm icon → toast «Tính năng đang phát triển», không panel; còn trong phạm vi hay không chưa chốt | [Observed KS 2026-10-09]; Q-HKG-267 (PENDING) |
| BR-16 | Panel Hỗ trợ: tiêu đề «Hỗ trợ», bốn tab «Tất cả (0)» · «Chưa xử lý (0)» · «Đang xử lý (0)» · «Đã hoàn thành (0)», rỗng «Chưa có yêu cầu hỗ trợ»; chu_tri không có nút tạo yêu cầu; ai tạo yêu cầu chưa rõ | [Observed KS 2026-10-09]; Q-HKG-268 (PENDING) |
| BR-17 | ho_tro không vào được phòng khi phiên «Công bố» (chỉ màn chờ, thanh công cụ chỉ «logout»); chu_tri, thu_ky vào được | [Observed KS 2026-10-09]; L-02; Q-HKG-269 (PENDING) |

Bảng quyết định — vai trò × Nhắn tin / Hỗ trợ (chưa chốt, Q-HKG-247):

| Alias | Nhắn tin | Hỗ trợ — gửi yêu cầu | Hỗ trợ — xử lý | Lá |
|---|---|---|---|---|
| `chu_tri` | toast «đang phát triển» [Observed KS 2026-10-09] | xem panel ✓ (không có nút tạo) | chưa chốt | HKG_NTH_01, 02, 44, 63 |
| `thu_ky` | toast (lượt 1); lượt 2 không có icon — chưa kết luận | ghi nhận (có icon «customer-service») | chưa chốt | HKG_NTH_04, 63 |
| `thanh_vien` | ghi nhận (gửi 1 tin) | ghi nhận | ✗ (đề xuất) | HKG_NTH_05, 53, 58 |
| `ho_tro` | chưa vào được phòng Công bố [Observed KS 2026-10-09] | chưa vào được phòng | chưa chốt | HKG_NTH_06, 45, 49 |
| `nguoi_uy_quyen` (không thuộc phiên) | ✗ API | ✗ | ✗ | HKG_NTH_57 |

### Cây

{{TREE}}

### Ma trận kỹ thuật

{{TECH}}

### Bảng happy path

| Luồng | Lá |
|---|---|
| Vào phòng → mở panel Nhắn tin | HKG_NTH_01 |
| Vào phòng → mở panel Hỗ trợ | HKG_NTH_02 |
| chu_tri gửi tin, xem lại sau F5 | HKG_NTH_07 |
| chu_tri gửi — thu_ky nhận thời gian thực, trả lời | HKG_NTH_26 |
| chu_tri gửi yêu cầu hỗ trợ | HKG_NTH_44 |
| ho_tro thấy yêu cầu | HKG_NTH_45 |

### Ma trận control

| Control | Lá |
|---|---|
| Icon «message» / «customer-service» (thanh công cụ đáy), đóng / chuyển panel; toast «Tính năng đang phát triển» | HKG_NTH_01–03, 63 |
| Vai trò × hai panel | HKG_NTH_04–06, 53, 58 |
| Ô nhập tin nhắn (chữ, rỗng, trắng, HTML, dòng, emoji, độ dài, phím gửi) | HKG_NTH_07–19, 54 |
| Nút gửi (nhấp đúp) | HKG_NTH_18 |
| Danh sách hội thoại, ô tìm hội thoại, ô tìm tin, thông tin chi tiết | HKG_NTH_20–23 |
| Phạm vi / riêng tư hội thoại | HKG_NTH_24, 25, 56 |
| Thời gian thực, dấu báo, bật / tắt thông báo | HKG_NTH_26–28 |
| Lịch sử, phiên kết thúc | HKG_NTH_29, 30 |
| Menu thao tác trên tin (thu hồi, sửa, ghim, trả lời, chuyển tiếp, sao chép) | HKG_NTH_31–35 |
| Đính kèm tệp (máy, Thư viện, thêm vào Thư viện cá nhân) | HKG_NTH_36–38 |
| Nhóm trò chuyện (tạo, sửa, quản trị, xóa, rời) | HKG_NTH_39–43 |
| Hỗ trợ: tạo yêu cầu, ô nội dung, nhấp đúp, trạng thái, ghi chú, xóa | HKG_NTH_44–53 |
| An toàn: XSS, IDOR, API trái quyền | HKG_NTH_54–58 |

### Ranh giới với sheet khác

- Quyền vào form phiên đã phủ ở `HKG_TSP_`; vào phòng ở `HKG_MC_` / `HKG_DHP_`; «Rời phiên họp» ở `HKG_DHP_10`; icon thanh công cụ không tooltip ở `HKG_DHP_09`.
- Panel Thành phần và nút nhắn tin từng người: chỉ phủ vế mở hội thoại riêng (HKG_NTH_25); danh sách thành phần ở `HKG_TVT_`.
- Thư viện tài liệu: chỉ phủ lối vào từ tin nhắn (HKG_NTH_37, 38); thư viện ở `HKG_TLC_` / `HKG_TLP_` / `HKG_TLT_`.
- Bắt đầu / kết thúc phiên: tiền quyết (L-02), không chấm lại.

### Đề xuất GỘP / BỎ

(đã áp theo D-30)

- GỘP: xóa nhóm và xóa hội thoại thành một lá (HKG_NTH_42); sửa nhóm / thêm / xóa thành viên một lá (HKG_NTH_40); ghi chú hỗ trợ thêm / sửa / xóa một lá (HKG_NTH_51); 2.000 ký tự / 3 dòng / emoji của yêu cầu một lá (HKG_NTH_47).
- BỎ: kiểm từng trường nhập của Nhắn tin khi spec không ghi quy tắc — chỉ giữ biên thăm dò ⊘0; bỏ case đo hiệu năng tin nhắn; bỏ phần mobile (Figma) vì phạm vi web.

### Ngoài phạm vi

- Gọi video / họp trực tuyến, ghi âm, thông báo đẩy ngoài trình duyệt, email thông báo tin mới.
- Ngưỡng độ dài, tần suất, dung lượng tệp (spec không ghi — chỉ ghi nhận số đo, Q-HKG-249).
- Giao diện mobile (`docs/figma/hop-khong-giay-mobile.md`).
