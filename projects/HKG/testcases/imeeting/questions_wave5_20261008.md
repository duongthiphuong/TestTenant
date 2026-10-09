# Câu hỏi wave 5 — Phiếu: Mẫu phiếu · Phiếu - Danh sách & form · Phiếu - Biểu quyết & kết quả · Phiếu trong phiên

> Sổ gốc là `pending/README.md` (K-03). File này là bản trích để gửi BA/PO/Dev, xếp theo số TC bị ảnh hưởng (đếm trên 356 TC wave 5). Chốt câu nào thì làm đủ 3 việc ở `pending/README.md`, không sửa ở đây.
>
> «Số TC chờ» đếm mọi case wave 5 có nhắc mã câu hỏi — gồm case PENDING ghi nhận **và** case có tiên quyết sẽ `BLOCKED` nếu câu hỏi chưa chốt.
>
> Q-HKG-167…186 lấy từ blueprint wave 5 §10 (QA duyệt 2026-10-08). Q-HKG-174 đóng ngay khi duyệt → D-28. Q-HKG-187 mở mới từ Jordan W5 #96.

## Câu mở trong wave 5

| Mã | Câu hỏi | Số TC chờ | Hỏi ai |
|---|---|---:|---|
| Q-HKG-182 | Phiếu trong phiên × trạng thái phiên: chạy phiếu khi phiên mới Công bố có được không; hủy / xóa / kết thúc phiên khi phiếu đang chạy thì phiếu ra sao | 28 | BA |
| Q-HKG-173 | Chữ đúng các thông báo phiếu / mẫu phiếu (xóa mẫu, cập nhật, danh sách trống, lỗi bắt buộc, popconfirm) | 12 | BA |
| Q-HKG-167 | Bộ quyền phiếu gán cho vai trò nào; dựng tài khoản chia quyền lẻ thế nào | 10 | BA / Dev |
| Q-HKG-178 | Thành phần phiếu: Người điều hành ↔ Người theo dõi; đồng bộ từ phiên đưa ai vào đâu; Người hỗ trợ có vào mẫu số không | 8 | BA |
| Q-HKG-170 | Giới hạn nội dung phiếu: số vấn đề, số phương án, độ dài; gửi khi bỏ trống | 7 | BA |
| Q-HKG-175 | Thời gian biểu quyết: đơn vị, «1–99999», phút > 59, thời lượng ngắn nhất | 6 | BA / Dev |
| Q-HKG-181 | Biểu quyết theo đơn vị / nhóm: ai biểu quyết, trưởng đơn vị trên iMeeting, đơn vị test riêng | 6 | BA / Dev |
| Q-HKG-184 | Chưa xác nhận tham gia: ẩn nút (build) hay hiện nút rồi cảnh báo (spec); phiếu ủy quyền ghi cho ai | 5 | BA |
| Q-HKG-168 | Tiêu đề vượt 256 ký tự: cắt ở khoảng trắng hay bỏ phần sau 256 | 4 | BA |
| Q-HKG-169 | So trùng tiêu đề mẫu phiếu / phiếu: HOA-thường, khoảng trắng, dấu | 3 | BA |
| Q-HKG-176 | Thời điểm kết thúc: định dạng, biên sát giờ hiện tại, mốc tính | 3 | BA |
| Q-HKG-177 | Tệp đính kèm phiếu: định dạng, 50MB theo 1024² hay 10⁶, chữ thông báo | 3 | BA / Dev |
| Q-HKG-179 | Sửa phiếu Đang biểu quyết: trường nào sửa được, bỏ người đã gửi, rút thời gian | 3 | BA |
| Q-HKG-180 | Nút trên dòng phiếu theo vai trò × trạng thái | 3 | BA |
| Q-HKG-185 | Chạy / Kết thúc / Công bố không hỏi xác nhận, không hoàn tác | 3 | BA / PO |
| Q-HKG-172 | Phiếu tạo từ mẫu: bản sao hay liên kết; xóa mẫu đang dùng | 2 | Dev |
| Q-HKG-183 | Ngăn kéo «Chọn từ danh sách phiếu» liệt kê phiếu nào; chọn nhiều được không | 2 | BA |
| Q-HKG-186 | Cách tính % kết quả, làm tròn; ai xem chi tiết khi công tắc Tắt | 2 | BA |
| Q-HKG-171 | Xóa vấn đề cuối cùng của mẫu / phiếu | 1 | BA |
| Q-HKG-187 | Báo vắng sau khi đã gửi phiếu: phiếu còn được tính không | 1 | BA |

## Câu đã mở từ wave trước — wave 5 dùng lại (R-29)

| Mã | Case wave 5 | Số TC |
|---|---|---:|
| Q-HKG-55 | MP_17, PLQ_33, PLQ_97, PLB_17 | 4 |
| Q-HKG-110 | PLB_68, PLB_69, PLB_70, PLB_71 | 4 |
| Q-HKG-45 | MP_04, MP_05, MP_06 | 3 |
| Q-HKG-68 | MP_52, MP_53, PLQ_96 | 3 |
| Q-HKG-85 | MP_14, MP_85, PLQ_23 | 3 |
| Q-HKG-26 | PLQ_78, PLQ_79 | 2 |
| Q-HKG-42 | PLP_51, PLP_58 (L-02: phòng họp Đang diễn ra không dựng được) | 2 |
| Q-HKG-72 | MP_09, PLQ_34 | 2 |
| Q-HKG-76 | MP_13, PLQ_123 | 2 |
| Q-HKG-81 | MP_77, PLB_76 | 2 |
| Q-HKG-108 | PLP_39, PLP_50 | 2 |
| Q-HKG-70 | MP_19 | 1 |
| Q-HKG-112 | PLP_39 | 1 |
| Q-HKG-132 | PLQ_80 | 1 |
| Q-HKG-145 | PLQ_74 | 1 |
| Q-HKG-154 | PLP_23 | 1 |

## Chặn diện rộng cần biết trước khi chạy

- **Q-HKG-182** — 23 case PLP dựng bằng «chạy phiếu khi phiên còn Công bố». Build chặn việc này thì các case đó `BLOCKED` (HKG_PLP_37 là case gốc, chạy trước).
- **L-02 (#7982)** — phòng họp Đang diễn ra không dựng được: PLP_51, PLP_58 `BLOCKED`.
- **Q-HKG-167** — không có tài khoản chia quyền lẻ: MP_04–MP_06, PLQ_01, PLQ_02, PLQ_04–PLQ_07, PLP_33 `BLOCKED`.
- **Q-HKG-181** — chưa có đơn vị `QA-AUTOTEST` riêng / trưởng đơn vị / nhóm: PLB_68–PLB_71 `BLOCKED`.
- **HKG_UQ_24** (wave 3) phải PASS vế 8–9 thì PLP_39, PLP_50 mới chạy được (người nhận ủy quyền chưa được mời).
