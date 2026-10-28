# HKG — chuyển trạng thái theo chốt QA

URL nguồn: https://hopkhonggiay.ddns.net · đối soát 2026-10-27T11:53:37.929Z · phiên bản/thời điểm/tài khoản tại nguồn từng ID. Không chạy sản phẩm trong lượt này. Căn cứ: decisions.md D-79 đến D-94 và BUG-LIST hiện còn.

## Kết quả
- Đối chiếu 190 case: PASS 97, FAIL 47, BLOCKED 10, không chạy theo phạm vi QA 36. Trong đó 186 case đổi trạng thái so với đầu lượt; không phải 190 phép đo mới.
- Case QA chốt PASS manual được ghi QA_MANUAL_CONFIRMATION, tách khỏi QA_REEVALUATION trên artifact cũ. Kết quả gốc được giữ trong lịch sử.
- DHP_84 giữ RECORDED: đã đo chọn Phiên/ND1/ND2; chưa có chốt giá trị mặc định trống hay Phiên.
- DHP_61 giữ BLOCKED: ảnh cũ còn Trong thời gian điểm danh, nên tiền đề sau kết thúc chưa đạt; không chấm FAIL từ log cũ.

## Tổng hiện tại
- Catalog: 2604 (đã sửa summary.total lỗi thời).
- PASS: 1330
- FAIL: 295
- OBSERVED: 30
- BLOCKED: 441
- RECORDED: 81
- Ngoài phạm vi/phase sau theo QA: 36 (nằm trong Not test, không đếm là BLOCKED).

## Còn việc thực thi
- HKG_DHP_61: Ảnh cũ vẫn ghi Trong thời gian điểm danh; chưa chứng minh đã Kết thúc điểm danh. Không dùng log bấm được để kết luận lỗi sau kết thúc. Cần đo lại đúng tiền đề.
- HKG_DBP_54: Đã chốt được duyệt thêm; lượt cũ chỉ đọc số đăng ký 9, chưa chứng minh thao tác duyệt thành công. Cần đo lại.
- HKG_DBP_68: Đã chốt được chỉ định người tiếp theo; lượt cũ chưa dựng được người Đang phát biểu. Cần đo lại.
- HKG_DBP_95: Kỳ vọng mới không cho Thu hồi/Hủy sau gửi; lượt cũ chưa chạy, cần đo lại theo case đã sửa.
- HKG_DBP_96: Kỳ vọng mới không cho Thu hồi/Hủy khi đang phát biểu; chưa có bằng chứng theo kỳ vọng mới.
- HKG_DBP_99: Kỳ vọng mới cấm sửa phát biểu đã gửi; lượt cũ chưa xác minh được control của Chủ trì. Cần đo lại.
- HKG_LH_17: Đã chốt Year bấm ngày chuyển Day; lượt cũ không phân biệt chưa bấm được và không chuyển. Cần đo lại.
- HKG_LH_29: Đã chốt theo múi giờ máy; lượt cũ chỉ có số đo văn bản, thiếu artifact UI của hai múi giờ. Cần bổ sung bằng chứng.
- HKG_LH_30: Đã chốt qua đêm hiện cả hai ngày; bộ đếm DOM cũ 0 ở Month chưa đủ để xác nhận mất sự kiện. Cần đo đúng sự kiện.
- HKG_LH_31: Đã chốt phiên nhiều ngày thành dải; số khối DOM cũ chưa chứng minh dải theo ngày. Cần đo lại.

## Kiểm chứng
- Quy tắc áp chốt: 7/7; bộ đồng bộ: 17/17.
- Chạy đồng bộ lần nữa: trạng thái và scope không đổi; tổng summary bằng số ID, tổng các nhóm bằng catalog.
- Bộ đồng bộ xác nhận định nghĩa testcase không đổi.
- Không tạo ticket; ba Potential Failure D-94 cần xét theo bằng chứng/build hiện tại.

[Chi tiết từng chuyển trạng thái](RESOLUTIONS.json) · [Sổ hiện tại](../RUN-STATUS.json)
