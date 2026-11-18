# Charter khám phá — AI Studio · Tạo video

Ngày: 2026-11-16 · Môi trường: UAT `https://lumina-qctechnology.ddns.me` · `/ai-studio/tao-video`

## ET-AISV-01 · Free test form tạo video

| | |
|---|---|
| **Mục tiêu** | Tìm lệch UI/validation trên mode, tỉ lệ, thời lượng, prompt, upload trước khi dựa vào bộ AISV formal |
| **Timebox** | 25 phút |
| **Setup** | Admin đã login; còn quota; có sẵn JPG/PNG hợp lệ + 1 file sai định dạng |
| **Hướng khám** | Đổi mode liên tục có/không ảnh; kéo duration biên; paste prompt dài; upload sai loại; thử đũa thần/mic nếu thấy |
| **Oracles** | Không crash; một active/radio; validation có thông báo; không mất prompt ngoài dự kiến |
| **Ghi chú** | Thấy control/lỗi mới → ghi LESSONS + đề xuất TC vào CASE-LIST / Case bổ sung |

## ET-AISV-02 · Free test sau generate

| | |
|---|---|
| **Mục tiêu** | Tìm lỗi job, lịch sử, hub thumbnail, quota, retry, tạo cảnh tiếp theo |
| **Timebox** | 25 phút |
| **Setup** | Còn quota; sẵn sàng chịu trừ lượt; biết L-04 / L-11 |
| **Hướng khám** | Gửi trùng; F5 khi loading; mở lịch sử + Đã tạo gần đây; Thử lại sau fail; tạo cảnh tiếp theo nếu có; xem quota trước/sau fail |
| **Oracles** | Không duplicate job; lịch sử/hub nhất quán; thumbnail không lộ Alt prompt; quota không trừ oan nếu UI báo fail (ghi nhận) |
| **Ghi chú** | Nghi bug sản phẩm → phân loại, **không** tự log ADO (`H-02`) |
