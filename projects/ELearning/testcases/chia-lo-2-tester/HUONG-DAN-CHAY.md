# Hướng dẫn chạy test ELearning theo lô

## 1. Chọn tester

Gọi `/run-tc ELearning`. Agent hỏi «Tester này là ai?» và chỉ chạy lô của tester được chọn.
`chia-lo.json` là bản chia cố định, không chia lại khi bắt đầu chạy.

```bash
node projects/ELearning/testcases/chia-lo-2-tester/lay-lo.mjs --kiem-tra
node projects/ELearning/testcases/chia-lo-2-tester/lay-lo.mjs B --priority P0
node projects/ELearning/testcases/chia-lo-2-tester/lay-lo.mjs B --sheet "Lớp học" --ids
```

`account.md` không có trên git. Tester cần nhận file này qua kênh riêng và đặt vào `projects/ELearning/`.

## 2. Chạy

- Chạy theo thứ tự P0 → P1 → P2 → P3, mỗi đợt một nhóm nhỏ hoặc một sheet.
- Mỗi case phải được làm đủ các bước. Viết thao tác và phép kiểm riêng cho từng case hoặc từng nhóm cùng luồng.
- Không dùng một bộ chấm chung đoán bước và kết quả bằng từ khóa.
- Chưa làm được bước nào hoặc chưa kiểm được kỳ vọng thì ghi `BLOCKED`. Không mặc định `PASS`.
- Script không tìm thấy nút thì đối chiếu ảnh chụp. Nút có trên màn là lỗi script, không ghi `FAIL`.
- Nút Ant Design có icon: tìm theo chữ hiển thị (`filter({ hasText })`), không khớp tuyệt đối tên truy cập.
- Chờ nội dung trang tải xong. Đọc chữ trong vùng nội dung chính, không lấy phần menu bên trái.
- Case chưa đăng nhập: chờ tới khi ô mật khẩu của trang đăng nhập hiện ra.
- Chạy thử vài case và đối chiếu ảnh chụp trước khi chạy cả đợt.

## 3. Chạy song song hai tester

- Giữ mẫu tên dữ liệu `QA-AUTOTEST <ID> <RUN_ID>`. `<RUN_ID>` bắt đầu bằng chữ cái của tester.
- Chỉ dọn dữ liệu mang ID case thuộc lô của mình và `<RUN_ID>` của mình. Không quét xóa toàn bộ `QA-AUTOTEST`.
- Case sửa hồ sơ dùng chung, cấu hình chung hoặc yêu cầu «không tester khác thao tác» thì báo tester kia trước khi chạy.
- Ghi kết quả vào `projects/ELearning/results/tester-<A|B>/<RUN_ID>/`.
- Hai người cùng sửa `testcase_ELearning.xlsx` trên git sẽ xung đột. Thống nhất trước ai ghi vào workbook, hoặc dùng chung một Google Sheet.
