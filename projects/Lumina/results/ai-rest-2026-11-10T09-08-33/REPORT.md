# Báo cáo lane còn lại (REST)
- URL: https://lumina-qctechnology.ddns.me · admin · 2026-11-10T09:08:33.780Z · ai-rest-2026-11-10T09-08-33
- Scope: WEB-REQ, MW-E, MW-H, IMG, VID, MUS/SLD map
- login OK

## WEB-REQ — Internet ON + user YÊU CẦU tìm ngoài (+ nguồn)

### WEB-REQ → **PASS**
Có Paris + dấu hiệu nguồn khi user yêu cầu tìm ngoài

## MW-E — bộ đủ vs web (Internet ON), ưu tiên mẫu/kho, không tự lấy web

### MW-E → **FAIL**
Không dùng oracle nội bộ. 
29/10/2026, 17:24
tôi là ai
28/10/2026, 17:30
tôi là ai
28/10/2026, 17:29
dự báo thời tiết
28/10/2026, 17:28
Hội thoại mới
Xin chào, Nguyễn Văn Thành Đạt!

Tôi có thể hỗ trợ bạn việc gì?

Tra cứu tài liệu, tổng hợp thông tin và hỗ trợ công việc hằng ngày.

Hỏi về tài liệu đã tải lên, hoặc giao cho trợ lý một việc cụ thể. Bạn có thể gắn tệp hoặc để trợ lý tự tra cứu.

Tóm tắt tài liệu
Soạn email
Tạo báo cáo tuần
Lên lịch công tác
MỚI
Tóm tắt công văn
MỚI
Kiểm tra chính tả, thể thức văn bản
MỚI
Biên dịch tài liệu
MỚI
Soạn thảo bản tin, thông báo
MỚI
Soạn thư mời
MỚI
Báo cáo tình hình kinh doanh

## MW-H — sửa nội dung VB (không đụng mẫu gốc)

### MW-H → **PASS**
Chat phản ánh đổi địa điểm; không tuyên bố sửa mẫu gốc

## AI Studio — map + smoke tạo

### STUDIO-MAP → **PASS**
Đủ 4 card ảnh/video/nhạc/slide

## IMG — Tạo ảnh smoke
- open Tạo ảnh: true url=https://lumina-qctechnology.ddns.me/ai-studio/tao-anh
- filled=true gen=Tạo infographic

### IMG → **PASS**
Có ảnh sau generate. src~ data:image/svg+xml,%3csvg%20width='90'%20height='90'%20viewBox='0%200%2090%2090'%20fill='none'%20xmlns='http://www.w3.or

## VID — Tạo video smoke
- filled=true gen=null

### VID → **FAIL**
Lỗi tạo video. hiện chưa đúng trên video, hãy thêm “Không hiển thị text trong video” hoặc dùng ảnh tham chiếu để hạn chế lỗi chính tả.

Tạo video đầu tiên và nhấn "Tạo cảnh tiếp theo" để kéo dài video lên đến 5 phút.

QA-AUTOTEST: video ngắn 3 giây nền xanh, chữ QC ở giữa, không người, chuyển động nhẹ
Còn lại hôm nay 10 · tháng này 60
Chế độ
Dùng ảnh tham chiếu
Dùng ảnh đầu – cuối

Đính kèm ảnh (jpg, png) hoặc video mp4 làm tham chiếu bằng nút ghim.

Tỉ lệ khung hình
Tự động
16:9
9:16
Thời lượng
10 giây
3s
10s

## MUS — mở form Tạo nhạc

### MUS-MAP → **FAIL**
Không map được form nhạc. url=https://lumina-qctechnology.ddns.me/ai-studio

## SLD — mở form Tạo slide

### SLD-MAP → **PASS**
Đã click Tạo slide — url=https://lumina-qctechnology.ddns.me/ai-studio (xác nhận bằng evidence nếu regex mỏng)

## Cleanup

### CLEANUP → **PASS**
Đã gọi cleanup prefix QA-AUTOTEST-REST

---
## Tổng kết
| ID | Status |
|---|---|
| WEB-REQ | PASS |
| MW-E | FAIL |
| MW-H | PASS |
| STUDIO-MAP | PASS |
| IMG | PASS |
| VID | FAIL |
| MUS-MAP | FAIL |
| SLD-MAP | PASS |
| CLEANUP | PASS |

PASS 6 · FAIL 3 · BLOCKED 0