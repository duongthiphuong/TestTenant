# Skill hdsd-kich-ban: luật viết kịch bản quay HDSD
Luật nào cũng có dấu hiệu đạt/không đạt. Báo xong chỉ khi bảng tự kiểm (mục 10) đạt toàn bộ.

## 1. Thứ tự làm việc (bắt buộc)
1. Đọc skill này, learnings, YEU-CAU dự án, kịch bản hiện tại. Nêu lại 5–8 luật sẽ tuân thủ.
2. Kiểm kê form/màn hình thật (mục 2). Không viết theo trí nhớ.
3. Viết (mục 3–8). 4. Tự kiểm (mục 10). 5. Render phần đã sửa, kiểm khung hình (mục 11).
Khi feedback QA là về chất lượng toàn clip ("nông", "nhanh"): được viết lại toàn bộ độ sâu, không chỉ vá 1–2 câu.

## 2. Kiểm kê trước khi viết
Lập bảng mọi trường theo thứ tự trái→phải, trên→dưới:
| # | Nhãn đúng trên UI | Loại | Bắt buộc | Điều kiện hiện/ẩn | Các lựa chọn | Mặc định | Giá trị dùng khi quay | Ảnh hưởng ở bước sau |
Trường có trong bảng mới được có trong kịch bản, và ngược lại. Với form thêm thủ công phải gồm: Ẩn danh (và hệ quả với trường bắt buộc), cấp xử lý (tỉnh và xã/phường), địa bàn, đơn vị xử lý chính, đơn vị phối hợp, đối tượng, đính kèm, nút Lưu/Hủy. Nghĩa nghiệp vụ lấy từ tài liệu/form thật, không bịa.

## 3. Định dạng file: 2 cột tách biệt
- THOẠI: lời nguyên văn TTS đọc. Câu đầy đủ chủ-vị. CẤM: "…" cụt, "·", "→", chỉ dẫn thao tác (mở list, chọn, giữ, rê, đóng), meta ("trái sang phải", "clip này không demo", "mở xem rồi đóng").
- THAO TÁC: chỉ dẫn cho script quay (Point, click, gõ, chọn, giữ). Không đọc thành tiếng.
Chỉ dẫn nằm trong cột thoại = lỗi.

## 4. Khối chuẩn cho MỖI trường form (không gộp 1 dòng)
1. Chuột tới ô trước, giữ im ngắn. Chuột đi tới đâu mới giới thiệu đó.
2. Thoại: tên đầy đủ, dùng để làm gì, bắt buộc hay không. Bắt buộc thì nói kỹ: bỏ trống hệ thống phản ứng thế nào.
3. Thao tác thật (click thấy rõ, gõ chậm từng ký tự, chọn) có thoại phủ lên.
4. **Dropdown / chọn list / multi-select (chip):** nêu giá trị đã chọn («Đang chọn Tỉnh», «Ô đang hiển thị Nông dân») + ảnh hưởng bước sau nếu cần. **Hình phải cho thấy nhãn đã chọn** (chip/ô) giữa khung đủ lâu — không chỉ click rồi phóng sang ô khác (QA 2026-12-03).
5. **Gõ bàn phím (text/textarea):** chỉ nói **một lần khi đang gõ** («Đang nhập Nguyễn Văn Thành»). **Cấm** đọc lại chuỗi vừa gõ («Giá trị trên ô là…», nhắc lại họ tên/SĐT/email/địa chỉ/nội dung). Để hình tự hiện (QA 2026-12-03).
6. Giữ hình đủ nhìn giá trị; vùng đang nói gần giữa màn.
Ví dụ SAI (ô gõ): "Đang nhập Nguyễn Văn Thành. Giá trị trên ô là Nguyễn Văn Thành."
Ví dụ ĐÚNG (ô gõ): "… Đang nhập Nguyễn Văn Thành."
Ví dụ ĐÚNG (dropdown): "Đang chọn Tỉnh. Ô Cấp xử lý đang hiển thị Tỉnh."
Trường đặc thù:
- Ẩn danh: quay cả hai trạng thái (bật/tắt), nói rõ khác biệt bắt buộc.
- Đơn vị phối hợp: mở list, rê vài dòng, chọn/để trống theo kịch bản.
- Địa chỉ, điện thoại, email, nội dung, đề xuất: gõ chậm; **không** đọc lại.
- **Kết quả trả lời:** khi tình trạng demo là **Mới tiếp nhận**, **không** giới thiệu / trỏ ô Nội dung kết quả hay Đính kèm kết quả lúc tạo mới — chưa có kết quả; nhập ở bước kết quả sau lưu (QA 2026-12-03).
- **Ô bỏ trống lúc tạo:** **cấm** nói «Đang để trống…», «để trống lúc tạo mới» — hình đã trống; chỉ nói mục đích / khi nào dùng / hệ thống gán sau (QA 2026-12-03).
- **Hồ sơ/file trùng:** **cấm** hiện modal trùng hoặc thao tác xóa/thu hồi trên hình. Dọn bằng API trước khi quay; nếu vẫn trùng thì ForceCreate **ẩn** (không rê chuột vào modal) (QA 2026-12-03).
- **Thoại cho khách, không meta quay:** **cấm** nói «chỉ giới thiệu nút», «không xác nhận», «hướng dẫn này…», «mở rồi hủy / không lưu thay đổi», «để thấy sự khác biệt», «đang kéo xuống…», «theo nút trên màn», «nếu có…». Thao tác phụ (mở sửa rồi Hủy, chỉ trỏ nút Hủy tiếp nhận) làm **im lặng** trên hình; thoại chỉ nói **chức năng / mục đích** (QA 2026-12-03).

## 5. Tìm kiếm / lọc / list
- Tìm: demo mã hồ sơ ĐẦY ĐỦ (hoặc SĐT/tên) lấy từ lưới, không dùng tiền tố chung như "KN-". Sau khi tìm: xóa từ khóa, Lọc lại về list ban đầu.
- Lọc: chỉ nói được lọc theo gì và rê vùng lọc. Không mở–đóng từng dropdown.
- List ngắn gọn; dồn độ sâu cho Thêm thủ công và luồng xử lý.

## 6. Luồng xử lý (chuyển, tiếp nhận, đánh giá/kết quả, công khai)
- Nói rõ chuyển đi đâu: đọc tên đơn vị/bước đầy đủ. Phân loại nói rõ.
- Chuyển / kết quả: chuột bấm thấy rõ, thoại đủ dài cho thao tác + chờ cập nhật (tránh im > 3s).
- **Công khai hồ sơ / kết quả** trên chi tiết là **công tắc** (`#VisibilityPublicToggle`, `#PetitionResultIsPublicToggle`) — không phải nút form-action. Scroll giữa khung, rê ≥ 0,6 s, thoại «Đang bật công tắc…». Bật hồ sơ **trước** kết quả (`D-35`). Cấm bỏ qua vì không tìm thấy «nút» (QA 2026-12-03).
- Trước khi tạo dữ liệu demo, dọn API — **cấm** hiện modal trùng / xóa trên hình.

## 7. Thuật ngữ
Đọc đầy đủ: Mặt trận Tổ quốc, Hội đồng nhân dân, Ủy ban nhân dân. Không nói tắt MTTQ/HĐND/UBND. Lấy tên theo context dự án.
- **Lĩnh vực:** đọc tên hiển thị («Chưa phân loại») — **cấm** đọc mã kiểu LV00 / «L V zero zero» (QA 2026-12-03).
- **Cấp xử lý:** mở list, **giới thiệu có Tỉnh và xã/phường** (rê dòng xã), rồi **chọn Tỉnh** — thoại khớp hình. Ô Địa bàn chỉ giới thiệu, không chọn (QA 2026-12-03 tối).
- **Đơn vị xử lý / phối hợp:** phải **mở list** + rê vài dòng trong lúc thoại «đang mở».
- **Đối tượng:** thao tác nhìn thấy — mở → rê option → click → chip; cấm chọn ẩn API-only.
- **Địa chỉ (ô gõ):** chỉ «Đang nhập địa chỉ» — **không** đọc chuỗi địa chỉ.
- **Ghi chú:** một câu ngắn «dành cho cán bộ». **Không** demo đính kèm minh họa trên P1.

## 8. Đồng bộ hình–tiếng và thời lượng
- Tốc độ đọc = số từ ÷ giây thoại của lần render TTS gần nhất; ghi số đã dùng, dùng để ước lượng từng nhịp.
- Thời gian thao tác ≈ thời lượng thoại. **Không khoảng im không thoại > 3 giây** khi có thể rút thao tác. **Pad silence phải đủ overrun** — **cấm cắt pad** khiến tiếng chạy trước hình từ giữa clip (QA 2026-12-03 tối: FAIL nếu lệch A/V từ Lưu trở đi).
- pauseAfterMs ≤ 1500 ms. Hold/chip trong phần còn của thoại.
- **Hồ sơ kiến nghị chia 2 phần** (QA 2026-12-03 tối): phần 1 = list+form+Lưu+chi tiết mã; phần 2 = chuyển/KQ/CK — **làm trọn phần 1 trước**, ghép sau.

## 9. TTS
Giọng chốt: Thùy Trang / EverAI. Hết credit/token/422: DỪNG và báo user (nạp credit hoặc đổi tài khoản + login lại). Cấm tự chuyển Google TTS hay giọng khác khi QA chưa cho phép rõ trong lượt đó.

**Tận dụng audio đã có (tiết kiệm credit) — bắt buộc:**
- Chỉ TTS đoạn **thiếu mp3**, **hash lời thoại đổi**, hoặc mp3 **không phải EverAI** (vd 24 kHz Google).
- Đoạn đã có mp3 EverAI + lời **khớp** → **reuse**, không gọi create-request.
- **Cấm** xóa hàng loạt toàn bộ `*-NN.mp3` rồi gen lại từ đầu khi chưa được QA/user yêu cầu rõ.
- Resume sau hết credit: giữ 01…N đã xong, chỉ gen từ đoạn lỗi trở đi.

## 10. Bảng tự kiểm (dán vào báo cáo; thiếu bảng = chưa xong)
| Trường | Số từ thoại | Chuột tới ô trước thoại | Nêu mục đích | Nói bắt buộc/không | Dropdown nêu giá trị / ô gõ không đọc lại | Nêu ảnh hưởng bước sau | Thoại sạch | Im > 3s |
Mọi ô phải đạt; có ô "Không" thì sửa rồi kiểm lại. Kèm tổng thời lượng ước tính cả clip và riêng phần vừa sửa, và bảng kiểm kê ở mục 2.

## 11. Kiểm sau render
Chỉ render phần đã sửa, giữ bản cũ để so sánh (v7 giữ nguyên, ra v8). Xem khung hình tại lúc bắt đầu thoại của vài trường (một trường bắt buộc, Ẩn danh, một list nhiều lựa chọn): chuột phải đã ở đúng ô. Lệch thì sửa, render lại.

## 12. Ghi learnings
Mỗi feedback QA chuyển thành MỘT luật kiểm được (có dấu hiệu đạt/không đạt, ví dụ SAI/ĐÚNG, ngày) rồi thêm vào mục trên hoặc bảng mục 10. Không chỉ ghi nhật ký "feedback lần N".