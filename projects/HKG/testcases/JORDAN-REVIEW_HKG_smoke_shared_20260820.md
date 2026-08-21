# Jordan review — HKG Smoke Shared

## Đã sửa theo QA (2026-08-20) — chọn `tất cả`

| # | TC-ID | Trước | Sau |
|---|-------|-------|-----|
| 1 | HKG_SM_07 | Deep link / ID phiên | Chỉ assert phiên không hiện trên lịch user không được mời |
| 2 | HKG_SM_11 | «Thao tác quan trọng» mơ hồ | Ưu tiên thử Biểu quyết; không có thì Khởi chạy |
| 3 | HKG_SM_18 | Phụ thuộc D-04 dễ Fail oan | Pre + expected cho phép Blocked D-04 / phiếu độc lập |
| 4 | HKG_SM_24 | Thiếu 1 trạng thái → Fail cả case | Cho Blocked từng phần; Passed phần đã quan sát |
| 5 | HKG_SM_42 | Step 3 tuỳ chọn | Bắt buộc A thử vote sau khi đã ủy quyền |
| 6 | HKG_SM_02 | Expected chưa có chuỗi lỗi | Bắt buộc chép chuỗi UI vào evidence khi chạy |
| 7 | Pre dài | — | Giữ nguyên (chấp nhận smoke) |
| 8 | HKG_SM_12 | Web only | Ghi rõ Mobile = Not test trong pre |

## Bổ sung theo yêu cầu QA (không có trong Jordan lần 1)

| TC-ID | Nội dung |
|---|---|
| HKG_SM_43 | Thêm ghi chú cá nhân (Both) |
| HKG_SM_44 | Ghi chú chỉ mình thấy (Both) |
| HKG_SM_45 | Sửa + xoá ghi chú, cleanup QA-AUTOTEST (Both) |

Tổng sau sửa: **45 TC** · Excel `testcase_HKG_smoke_shared_20260820.xlsx`
