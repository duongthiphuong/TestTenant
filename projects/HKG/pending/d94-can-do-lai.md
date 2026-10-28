# D-94 — việc thực thi còn thiếu, không hỏi lại nghiệp vụ

- **HKG_DHP_61**: Ảnh cũ vẫn ghi Trong thời gian điểm danh; chưa chứng minh đã Kết thúc điểm danh. Không dùng log bấm được để kết luận lỗi sau kết thúc. Cần đo lại đúng tiền đề.
- **HKG_DBP_54**: Đã chốt được duyệt thêm; lượt cũ chỉ đọc số đăng ký 9, chưa chứng minh thao tác duyệt thành công. Cần đo lại.
- **HKG_DBP_68**: Đã chốt được chỉ định người tiếp theo; lượt cũ chưa dựng được người Đang phát biểu. Cần đo lại.
- **HKG_DBP_95**: Kỳ vọng mới không cho Thu hồi/Hủy sau gửi; lượt cũ chưa chạy, cần đo lại theo case đã sửa.
- **HKG_DBP_96**: Kỳ vọng mới không cho Thu hồi/Hủy khi đang phát biểu; chưa có bằng chứng theo kỳ vọng mới.
- **HKG_DBP_99**: Kỳ vọng mới cấm sửa phát biểu đã gửi; lượt cũ chưa xác minh được control của Chủ trì. Cần đo lại.
- **HKG_LH_17**: Đã chốt Year bấm ngày chuyển Day; lượt cũ không phân biệt chưa bấm được và không chuyển. Cần đo lại.
- **HKG_LH_29**: Đã chốt theo múi giờ máy; lượt cũ chỉ có số đo văn bản, thiếu artifact UI của hai múi giờ. Cần bổ sung bằng chứng.
- **HKG_LH_30**: Đã chốt qua đêm hiện cả hai ngày; bộ đếm DOM cũ 0 ở Month chưa đủ để xác nhận mất sự kiện. Cần đo đúng sự kiện.
- **HKG_LH_31**: Đã chốt phiên nhiều ngày thành dải; số khối DOM cũ chưa chứng minh dải theo ngày. Cần đo lại.

- **Điền vào:** README mục Đối soát trạng thái QA; RUN-STATUS sau khi có phép đo đúng và artifact.
