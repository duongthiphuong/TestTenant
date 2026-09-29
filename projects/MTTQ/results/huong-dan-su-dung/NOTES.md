# Ghi chú — Hướng dẫn sử dụng (cổng công khai)

| | |
|---|---|
| URL đã đọc | `https://ubmattran-caobang.ddns.net/huong-dan` |
| Thời điểm đọc | 2026-09-28 |
| Nguồn | HTML trang công khai (HTTP 200). Menu admin `/admin` không có link tĩnh «Hướng dẫn sử dụng». |

Lead trang: gửi kiến nghị **cần tài khoản**; tra cứu hồ sơ **không bắt buộc đăng nhập**.

## Rule đo được trên trang

1. **Gửi kiến nghị** — vào menu Gửi kiến nghị, lần lượt: thông tin người gửi (họ tên, SĐT, email nếu có, địa chỉ) · chọn cấp (tỉnh, hoặc xã/phường kèm đúng xã/phường) · nội dung (chuyện gì, ở đâu, khi nào, mong muốn) · đính kèm nếu có · nhập mã xác minh · bấm «Gửi phản ánh, kiến nghị» · lưu **mã tra cứu**.
2. **Ẩn danh** — tích «Tôi muốn gửi ẩn danh»: họ tên, SĐT, email, địa chỉ **không hiện** trên trang công khai; vẫn có mã tra cứu; cán bộ có thẩm quyền vẫn dùng thông tin để xử lý.
3. **Tra cứu** — mã dạng ví dụ `KN-20260805-A7K2M9F3`. Menu Tra cứu hồ sơ → nhập mã → «Tra cứu». Nội dung trả lời và tệp kết quả chỉ hiện khi đã công bố. Không chia sẻ mã nếu không muốn người khác xem tiến trình.
4. **Trạng thái** — Tiếp nhận · Phân loại / chuyển xử lý · Đang xử lý · Đã xử lý, chờ công khai · Đã có kết quả. Mốc chi tiết: Tiếp nhận → Xử lý → Trả kết quả.
5. **Đính kèm** — ảnh, video, PDF hoặc tài liệu; **tối đa 5 tệp**; **mỗi tệp không quá 200MB**. Tệp kết quả chỉ tải khi trạng thái «Đã có kết quả».
6. **FAQ** — SĐT/email **không bắt buộc** để gửi được. Ẩn danh vẫn theo dõi bằng mã. Kết quả chưa công bố thì chỉ xem được trạng thái. Chọn nhầm cấp: liên hệ hỗ trợ (không có tự sửa trên hướng dẫn). Mã xác minh chống gửi tự động, có nút đổi mã. Dùng được trên điện thoại.
7. **Hỗ trợ** — giờ hành chính; ĐT 0206 3852 247; email mattrantoquoc@caobang.gov.vn. (Không đưa vào assert sản phẩm.)

Đối chiếu hành vi thật: `2026-09-28-run-1790567452619/REPORT.md`.

## Lệch so với trang form (đã đo)

- Hướng dẫn ghi đính kèm tối đa **5 tệp**, mỗi tệp **200MB**. Form `/gui-phan-anh` không hiện hai ngưỡng này (chỉ «Kéo thả hoặc chọn để tải tệp lên»).
- Khách vẫn thấy form gửi, nhưng bấm «Gửi phản ánh, kiến nghị» thì modal «Cần tài khoản để gửi kiến nghị».
- Form web có thêm trường bắt buộc «Bạn thuộc đối tượng» — hướng dẫn không nêu bước này.
- App MuMu `caobang.langnghedannoi` 1.0.2 (`2026-09-28-mumu-1790567909717`): không có mục Hướng dẫn. Khách không vào được form gửi. Form sau ĐN có Ẩn danh, cấp tỉnh/xã, đối tượng bắt buộc, tệp «(0/5)», không thấy 200MB. Tra cứu khách mở được nhưng CitizenVoice không kết nối được lúc đo.


