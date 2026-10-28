# HKG — QA chốt D-94 và đo lại

URL https://hopkhonggiay.ddns.net · tenant imeeting · commit runner 32ffb85 · alias admin_A/chu_tri · 27/10/2026; fingerprint thời điểm/bundle tại từng nguồn.

Đã sửa gia tăng 29 case; không regenerate workbook. Các chốt có askAgain=false trong ../QA-DECISIONS.json và được giữ qua bộ đồng bộ.

| Case | Kết quả | Nguồn |
|---|---|---|
| HKG_DHP_75 | PASS | [Bằng chứng](../../results/d94-remeasure-2026-10-27T11-29-02-514Z/BATCH-REPORT.md) |
| HKG_DHP_76 | PASS | [Bằng chứng](../../results/d94-remeasure-2026-10-27T11-29-02-514Z/BATCH-REPORT.md) |
| HKG_DHP_84 | RECORDED | [Bằng chứng](../../results/d94-remeasure-2026-10-27T11-38-09-119Z/BATCH-REPORT.md) |

DHP_75/76 dùng hai tập thành phần khác nhau đã verify readback. DHP_84 mặc định chọn Phiên, có Phiên/ND1/ND2; đây là kết quả đọc thực tế, không tự log bug theo mặc định trống của case cũ.

## Toàn vẹn và dọn dẹp
Self-test 29/29 trước mỗi lượt; retries=0. Mỗi case tạo phiên riêng, xóa và đọc lại 0. Lượt selector đọc nhầm dropdown người được INVALIDATED và không nhập sổ. Các lượt BLOCKED dụng cụ được giữ làm lịch sử. Không tạo ticket.

## Việc đã chốt
Phát biểu chỉ gửi; không Sửa/Thu hồi/Hủy sau gửi. Nội dung rỗng không gửi. Sau kết thúc điểm danh không điểm danh hộ. Cho duyệt thêm/chỉ định người tiếp theo khi đang phát biểu. Chỉ định không có ô nội dung. Lịch mặc định Tuần, F5 về mặc định, theo múi giờ máy; qua đêm đủ hai ngày, nhiều ngày thành dải. Chi tiết decisions.md D-94.
