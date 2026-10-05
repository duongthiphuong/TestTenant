# Câu hỏi chờ trả lời — Hủy hồ sơ nhập sai (INT-07)

Sinh ngày 2026-10-02 cùng bộ `INT07_01…64`. Mã gắn sổ gốc `pending/README.md` (R-29).
Mỗi câu chưa có đáp án thì case liên quan ghi nhận hành vi (`[PENDING]`) hoặc `Blocked`, không chấm Failed.

| Mã | Câu hỏi | TC bị ảnh hưởng | Cần ai trả lời |
|---|---|---|---|
| Q-MTTQ-108 | «Hủy mềm» nghĩa là gì: hồ sơ đổi trạng thái `CANCELLED` và vẫn nằm ở danh sách thường, hay chuyển vào «Xem hồ sơ đã xóa»? Sau khi hủy, «Đơn vị đang giữ» và «Giai đoạn» là gì, hồ sơ hiện ở chế độ xem nào («Đang xử lý» / «Theo dõi»)? Màn Tổng quan có đếm hồ sơ đã hủy không? (gộp câu mở ở `docs/phanquyen/nghiep-vu.md` §2.1 «hủy xong đi đâu») | 26 TC — 01–03, 06, 07, 09–17, 24–29, 32, 33, 56, 60, 62, 63 | BA / khách hàng |
| Q-MTTQ-109 | Spec ghi «Chỉ ở B1». Đây là luật nghiệp vụ cứng hay chỉ là cấu hình mặc định? Hệ thống cho bật cờ «Hủy tiếp nhận» ở bất kỳ bước nào — admin bật ở B2 thì có được hủy không? | 39 | BA / Dev |
| Q-MTTQ-110 | Hồ sơ ở B1 chưa bấm «Tiếp nhận» có được hủy không? (PQ-06.8 từng quan sát: không có nút) | trực tiếp 38; gián tiếp mọi case dựng hồ sơ B1 (đều bấm «Tiếp nhận» trước) | BA |
| Q-MTTQ-111 | Ô «Lý do hủy»: một dòng hay nhiều dòng? MIN/MAX bao nhiêu ký tự, tính ký tự hay byte, có `maxlength` không? Có cắt khoảng trắng đầu/cuối, có chuẩn hoá NFC không? Câu thông báo lỗi khi để trống? Khoảng trắng đặc biệt (NBSP, zero-width) xử lý ra sao? | 08, 11, 13, 16, 20, 23 + nhánh BVA ⚠0 (chưa sinh case) | BA / Dev |
| Q-MTTQ-112 | Log hủy ghi ở khối nào (Lịch sử chuyển hồ sơ / Lịch sử xử lý chi tiết / Lịch sử xử lý của bước / Nhật ký hệ thống SYS-02), gồm những trường gì (người thao tác, đơn vị, thời điểm, lý do)? | 21 TC — 01–03, 09–17, 24–31, 59 | BA / Dev |
| Q-MTTQ-113 | Hồ sơ đã hủy có khôi phục được không, ai được khôi phục? Còn nút nào trên hồ sơ đã hủy? Đơn vị phối hợp còn quyền gì? | 06, 37 | BA |
| Q-MTTQ-114 | Hủy áp cho mọi nguồn hồ sơ hay chỉ hồ sơ cán bộ nhập (thủ công / import)? Hồ sơ người dân gửi có hủy được không? | 04, 05 | BA / khách hàng |
| Q-MTTQ-115 | Sau khi hủy, tra cứu bằng mã (`/api/public/petitions/{mã}`, `/tra-cuu`) còn ra hồ sơ không, hiển thị trạng thái gì, có hiện lý do hủy không? | 29, 61 | BA |
| Q-MTTQ-116 | Hồ sơ đã hủy có còn tham gia so nghi trùng (INT-06) khi nhập lại hồ sơ đúng không? | 64 | BA / Dev |
| Q-MTTQ-117 | Popup hủy: [X] / Esc / click ra ngoài có đóng không? Focus mặc định đặt ở đâu? Esc khi đang nhập dở lý do thì hỏi lại hay mất dữ liệu? | 08, 54, 55 | BA |

Câu có sẵn trong sổ, bộ này cũng phụ thuộc:

| Mã | Ảnh hưởng ở INT-07 |
|---|---|
| Q-MTTQ-102 | «Vẫn tạo hồ sơ này» có lưu không — mọi case dựng hồ sơ qua CreateManual (từ hồ sơ thứ hai có thể bật popup nghi trùng); 64 |
| Q-MTTQ-97 | Hồ sơ dân gửi qua Ban DC — 05 |
| Q-MTTQ-98 | Hồ sơ import vào bước nào — 04 |
| Q-MTTQ-61 | Hệ kiểm thử riêng để chạy lane security — 24–31 |

Ghi chú lệch nguồn (không phải câu hỏi mới): xlsx ghi actor chỉ MTTQ, R-06 (khách chốt 2026-08-11) cho super admin
mọi hành động, bug L-30 đang mở. Bộ case theo R-06 (case 03).
