

### HKG-D72-source-precedence · 20/10/2026
Kết quả cùng nhãn PASS ở snapshot cũ và workbook mới vẫn khác nguồn/thời điểm/bằng chứng. Đồng bộ không được lấy nguồn snapshot cũ chỉ vì nhãn trùng nhau. Quyết định QA chấp nhận hành vi thì RECORDED nếu chưa xác minh thực thi mới; lỗi reader thì INVALIDATED, không giữ FAIL sản phẩm; chờ triển khai phải BLOCKED dù TC cũ từng PASS theo kỳ vọng đã bị thay. Defect có mã phát sinh ngoài mẫu TC-ID phải vào sheet Bug tự phát hiện, không cộng vào 2940 case.
