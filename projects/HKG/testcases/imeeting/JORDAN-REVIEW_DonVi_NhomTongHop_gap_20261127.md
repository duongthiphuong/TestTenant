# Jordan review — Gap D-105b Mời ĐV-Nhóm (MOI_30…56) · 2026-11-27

Blueprint gia tăng: QA «gen luôn».  
**Phase 6:** QA chọn **`tất cả`** 2026-11-27 → Morgan đã sửa.

## Đã sửa

| # | TC-ID / phạm vi | Trước | Sau |
|---|---|---|---|
| 1 | MOI_30 · 35 · 37 (+ helper `DOC_NHAN`) | Đọc nhãn chỉ trên lưới → Blocked oan | Nhánh: lưới → log sau Bắt đầu → Blocked TOOL nếu cả hai trống |
| 2 | MOI_46 | Exploratory «ghi nhận» mãi | Chấm nhánh (a) D-105 MOI-BR02: B không tự vào; nhánh (b) → Failed Spec mismatch + evidence |
| 3 | MOI_40 | Thiếu đối chứng dương | Bước R-87: ≥1 TV thuộc X trước khi chấm D vắng |
| 4 | MOI_32 | Gần MOI_19 | Đổi tên + ref chéo «không ghi nguồn X khi A∈X» |
| 5 | MOI_34 | Gần MOI_29 | Tên/ref: đo **đếm dòng lưới**, không chỉ log |
| 6 | MOI_49 | Failed mơ hồ theo kênh TB | Failed chỉ khi lịch không cập nhật **và** không TB |
| 7 | MOI_52 · 56 | Blocked khi thiếu module | **Not test** phần biên bản/xuất; không Failed |
| 8 | FX / Dựng | Dựng lại mỗi case | Cho phép `MOI_FX <RUN_ID>` tái dùng cùng RUN |
| 9 | MOI_48 | Ghi nhận chặn gỡ | Siết: Blocked phần gỡ + thử hủy cử rồi gỡ |
| 10 | MOI_41…43 | Thứ tự UC | Giữ ID; ghi chú trên tên/ref |

## Coverage gap còn lại

| Mục | Trạng thái |
|---|---|
| Nhiều thiết bị cùng lúc | Ngoài scope |
| Attribution «ý kiến/kiến nghị» riêng | Dựa MOI_17/18 |

## Đếm

| Sheet | Số HKG_* |
|---|---:|
| Mời ĐV-Nhóm | **56** (29 + 27) |
