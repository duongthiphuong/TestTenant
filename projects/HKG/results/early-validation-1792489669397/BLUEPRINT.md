# Blueprint bổ sung — validation sớm

Trạng thái: CHỜ QA DUYỆT — K-05. Không sửa TC/workbook trước duyệt.

Nguồn: yêu cầu QA 20/10/2026; chỉ báo lỗi trống khi Lưu/Hoàn thành. Không tự đặt ngưỡng số.

Phạm vi đề xuất:

```
Validation sớm
├─ Phiếu trong phiên + phiếu độc lập
│  ├─ Mở mới, chưa submit → chưa báo đỏ
│  ├─ Chọn thời gian / thời điểm kết thúc độc lập từ form mới
│  ├─ Đổi chế độ / đồng bộ thành phần / loại biểu quyết
│  ├─ Hủy, X, mở lại → không tạo bản ghi, không giữ lỗi
│  └─ Lưu/Hoàn thành khi trống → báo thiếu, không tạo bản ghi
└─ Mẫu phiếu, phiên, loại phiên, phòng, khách
   ├─ Mở mới / đổi lựa chọn / chuyển tab → chưa báo trống
   ├─ Hủy, X, mở lại → không tạo bản ghi
   └─ Lưu trống → báo đúng trường bắt buộc theo spec
```

Kỹ thuật: DT (submit × trường rỗng × thao tác), ST (chưa submit → submit → sửa → mở lại), EG, CROSS. Ưu tiên P2. Case lưu hợp lệ tham chiếu TC happy path hiện có sau đối chiếu; không regenerate. Case tạo mới bắt buộc cleanup + đọc lại.

Không mở rộng sang giới hạn độ dài, pháp lý, security/perf hoặc thay đổi nghiệp vụ khác. Trước gen sẽ đối chiếu ID đã có, chỉ bổ sung phần thiếu và review Jordan theo skill.
