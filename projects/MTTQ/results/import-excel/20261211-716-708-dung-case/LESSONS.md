# Bài học lượt chạy lại TC_IMP_716 và TC_IMP_708

- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- Thời điểm: 2026-12-11T09:49:14.064Z
- Tài khoản: admin

Lượt trước dùng file dùng chung `HoSo_Import_Valid_3status.xlsx` và `HoSo_Import_Valid_5status.xlsx`, nên không đo đúng một dòng của case.

Lần sau, case có dữ liệu cột riêng phải sinh đúng một dòng theo dữ liệu case trước khi tải lên. Không dùng file nhiều tình trạng dùng chung cho case thiếu một cột.

## TC đề xuất

- Khi file tải lên có nhiều dòng mà case chỉ mô tả một dòng, ghi `BLOCKED` vì dữ liệu không đúng case, không ghi kết quả quan sát của file dùng chung.
- Case lĩnh vực «a - a» phải kiểm tra ô lĩnh vực trong file đã sinh trước khi chạy. Nếu ô đó không phải «a - a», không dùng kết quả để kết luận lĩnh vực.
