# Báo cáo chạy tiếp hoàn thành đơn vị phối hợp

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- Phiên bản: không đọc được commit trên UAT trong lượt này
- Thời điểm: 2026-12-11T06:49:19.414Z
- Tài khoản: admin, các tài khoản QA-AUTOTEST-PH- gắn đúng đơn vị, và tài khoản xã còn đăng nhập được

## Phạm vi
- Chạy case đại diện UC-01 đến UC-04, UC-06, UC-07, và mỗi case UC-05 một lần với Sở Văn hoá, tiến độ 50.
- Không nở DATA_UC05. Ma trận đầy đủ UC-05 giữ Not test vì chưa có dòng đồng ý số hồ sơ, tốc độ, khung giờ và cách dọn.

## Tổng hợp
- Số dòng kết quả: 46
- PASS: 19
- FAIL: 0
- BLOCKED: 7
- OBSERVATION: 20
- NOT_TEST: 0

## Ghi chú
- Tài khoản QA-AT của luồng tỉnh từ chối mật khẩu dùng chung. Lượt này tạo tài khoản QA-AUTOTEST-PH- gắn đúng đơn vị, không đổi mật khẩu tài khoản cũ.
- Dừng vì ba lần liên tiếp không dựng được hồ sơ.

## Kết quả
| Mã | Trạng thái | Hồ sơ | Ghi chú |
|---|---|---|---|
| INT04_0000026 | PASS | KN-20261211-85B42E3D | không 404; thẻ Hoàn thành; tiến độ 50; Theo dõi có mã hồ sơ |
| INT04_0000027 | PASS | KN-20261211-8E75813E | không 404; thẻ Hoàn thành; tiến độ 100; Theo dõi có mã hồ sơ |
| INT04_0000028 | PASS | KN-20261211-2D8F602A | không 404; thẻ Hoàn thành; tiến độ 50; Theo dõi có mã hồ sơ |
| INT04_0000029 | PASS | KN-20261211-1040B4FE | không 404; thẻ Hoàn thành; tiến độ 50; Theo dõi có mã hồ sơ |
| INT04_0000030:Ban dân chủ MTTQ tỉnh Cao Bằng | PASS | KN-20261211-EBD7B004 | không 404; thẻ Hoàn thành; tiến độ 100; Theo dõi có mã hồ sơ |
| INT04_0000030:Ban Quản lý Khu kinh tế tỉnh Cao Bằng | PASS | KN-20261211-4B1DCD93 | không 404; thẻ Hoàn thành; tiến độ 100; Theo dõi có mã hồ sơ |
| INT04_0000030:Bộ Chỉ huy Quân sự tỉnh | BLOCKED |  | Không tạo tài khoản đúng vai trò xử lý cho Bộ Chỉ huy Quân sự tỉnh; tài khoản đang gắn đơn vị này chỉ có vai trò xem hoặc chưa quan sát được vai trò xử lý |
| INT04_0000030:Công an tỉnh | BLOCKED |  | Không tạo tài khoản đúng vai trò xử lý cho Công an tỉnh; tài khoản đang gắn đơn vị này chỉ có vai trò xem hoặc chưa quan sát được vai trò xử lý |
| INT04_0000030:HĐND tỉnh Cao Bằng | PASS | KN-20261211-B546EC2A | không 404; thẻ Hoàn thành; tiến độ 100; Theo dõi có mã hồ sơ |
| INT04_0000030:Sở Văn hoá, Thể thao và Du lịch | PASS | KN-20261211-D01F2DC7 | không 404; thẻ Hoàn thành; tiến độ 100; Theo dõi có mã hồ sơ |
| INT04_0000030:Thanh tra tỉnh | PASS | KN-20261211-2E7BFE15 | không 404; thẻ Hoàn thành; tiến độ 100; Theo dõi có mã hồ sơ |
| INT04_0000030:Thi hành án dân sự tỉnh | BLOCKED |  | Không tạo tài khoản đúng vai trò xử lý cho Thi hành án dân sự tỉnh; tài khoản đang gắn đơn vị này chỉ có vai trò xem hoặc chưa quan sát được vai trò xử lý |
| INT04_0000030:UBND tỉnh Cao Bằng | PASS | KN-20261211-6A6A0F4F | không 404; thẻ Hoàn thành; tiến độ 100; Theo dõi có mã hồ sơ |
| INT04_0000030:UBND Xã Đình Phong | PASS | KN-20261211-A92974D9 | không 404; thẻ Hoàn thành; tiến độ 100; Theo dõi có mã hồ sơ |
| INT04_0000030:Ủy ban MTTQ Việt Nam tỉnh Cao Bằng | PASS | KN-20261211-491AD371 | không 404; thẻ Hoàn thành; tiến độ 100; Theo dõi có mã hồ sơ |
| INT04_0000030:Ủy ban MTTQ Việt Nam Xã Đình Phong | PASS | KN-20261211-A9E3336C | không 404; thẻ Hoàn thành; tiến độ 100; Theo dõi có mã hồ sơ |
| INT04_0000030:Văn phòng UBND tỉnh | PASS | KN-20261211-03EB2B8D | không 404; thẻ Hoàn thành; tiến độ 100; Theo dõi có mã hồ sơ |
| INT04_0000030:HĐND Phường Thục Phán | PASS | KN-20261211-14F0A646 | không 404; thẻ Hoàn thành; tiến độ 100; Theo dõi có mã hồ sơ |
| INT04_0000030:HĐND Xã Đình Phong | PASS | KN-20261211-041C7775 | không 404; thẻ Hoàn thành; tiến độ 100; Theo dõi có mã hồ sơ |
| INT04_0000030:UBND Phường Thục Phán | PASS | KN-20261211-C76AE9BB | không 404; thẻ Hoàn thành; tiến độ 100; Theo dõi có mã hồ sơ |
| INT04_0000030:Ủy ban MTTQ Việt Nam Phường Thục Phán | PASS | KN-20261211-C36B8C57 | không 404; thẻ Hoàn thành; tiến độ 100; Theo dõi có mã hồ sơ |
| INT04_0000031 | PASS | KN-20261211-70A304AD | không 404; thẻ Hoàn thành; tiến độ 100; Theo dõi có mã hồ sơ |
| INT04_0000032 | BLOCKED |  | Không tạo được tài khoản cho Ban dân chủ MTTQ Xã Đình Phong: HTTP 500 Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn! |
| INT04_0000033:0 | OBSERVATION | KN-20261211-3B5B9F70 | 404=false; complete=; nút sau=; Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Hướng dẫn sử dụng Chi tiết hồ sơ Chi tiết hồ sơ Danh sách KN-20261211-3B5B9F70 Công khai |
| INT04_0000033:1 | OBSERVATION | KN-20261211-E5429D4C | 404=false; complete=; nút sau=; Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Hướng dẫn sử dụng Chi tiết hồ sơ Chi tiết hồ sơ Danh sách KN-20261211-E5429D4C Công khai |
| INT04_0000033:2 | OBSERVATION | KN-20261211-5B3C10D8 | 404=false; complete=; nút sau=; Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Hướng dẫn sử dụng Chi tiết hồ sơ Chi tiết hồ sơ Danh sách KN-20261211-5B3C10D8 Công khai |
| INT04_0000033:3 | OBSERVATION | KN-20261211-F0041E4D | 404=false; complete=; nút sau=; Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Hướng dẫn sử dụng Chi tiết hồ sơ Chi tiết hồ sơ Danh sách KN-20261211-F0041E4D Công khai |
| INT04_0000033:4 | OBSERVATION | KN-20261211-CB558136 | 404=false; complete=; nút sau=; Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Hướng dẫn sử dụng Chi tiết hồ sơ Chi tiết hồ sơ Danh sách KN-20261211-CB558136 Công khai |
| INT04_0000033:5 | OBSERVATION | KN-20261211-28020A60 | 404=false; complete=; nút sau=; Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Hướng dẫn sử dụng Chi tiết hồ sơ Chi tiết hồ sơ Danh sách KN-20261211-28020A60 Công khai |
| INT04_0000033:6 | OBSERVATION | KN-20261211-D62B7CB8 | 404=false; complete=; nút sau=; Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Hướng dẫn sử dụng Chi tiết hồ sơ Chi tiết hồ sơ Danh sách KN-20261211-D62B7CB8 Công khai |
| INT04_0000033:7 | OBSERVATION | KN-20261211-98076AFC | 404=false; complete=; nút sau=; Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Hướng dẫn sử dụng Chi tiết hồ sơ Chi tiết hồ sơ Danh sách KN-20261211-98076AFC Công khai |
| INT04_0000033:8 | OBSERVATION | KN-20261211-336C280A | 404=false; complete=; nút sau=; Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Hướng dẫn sử dụng Chi tiết hồ sơ Chi tiết hồ sơ Danh sách KN-20261211-336C280A Công khai |
| INT04_0000033:9 | OBSERVATION | KN-20261211-C4DC62F8 | 404=false; complete=; nút sau=; Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Hướng dẫn sử dụng Chi tiết hồ sơ Chi tiết hồ sơ Danh sách KN-20261211-C4DC62F8 Công khai |
| INT04_0000033:10 | OBSERVATION | KN-20261211-DF69C40C | 404=false; complete=; nút sau=; Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Hướng dẫn sử dụng Chi tiết hồ sơ Chi tiết hồ sơ Danh sách KN-20261211-DF69C40C Công khai |
| INT04_0000033:11 | OBSERVATION | KN-20261211-983EBED0 | 404=false; complete=; nút sau=; Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Hướng dẫn sử dụng Chi tiết hồ sơ Chi tiết hồ sơ Danh sách KN-20261211-983EBED0 Công khai |
| INT04_0000033:12 | OBSERVATION | KN-20261211-0D346E8B | 404=false; complete=; nút sau=; Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Hướng dẫn sử dụng Chi tiết hồ sơ Chi tiết hồ sơ Danh sách KN-20261211-0D346E8B Công khai |
| INT04_0000033:13 | OBSERVATION | KN-20261211-15988300 | 404=false; complete=; nút sau=; Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Hướng dẫn sử dụng Chi tiết hồ sơ Chi tiết hồ sơ Danh sách KN-20261211-15988300 Công khai |
| INT04_0000033:14 | OBSERVATION | KN-20261211-647F5315 | 404=false; complete=; nút sau=; Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Hướng dẫn sử dụng Chi tiết hồ sơ Chi tiết hồ sơ Danh sách KN-20261211-647F5315 Công khai |
| INT04_0000033:15 | OBSERVATION | KN-20261211-69638A3F | 404=false; complete=; nút sau=; Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Hướng dẫn sử dụng Chi tiết hồ sơ Chi tiết hồ sơ Danh sách KN-20261211-69638A3F Công khai |
| INT04_0000033:16 | OBSERVATION | KN-20261211-0C04B3EE | 404=false; complete=; nút sau=; Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Hướng dẫn sử dụng Chi tiết hồ sơ Chi tiết hồ sơ Danh sách KN-20261211-0C04B3EE Công khai |
| INT04_0000033:17 | OBSERVATION | KN-20261211-2FE8AEE3 | 404=false; complete=; nút sau=; Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Hướng dẫn sử dụng Chi tiết hồ sơ Chi tiết hồ sơ Danh sách KN-20261211-2FE8AEE3 Công khai |
| INT04_0000033:18 | OBSERVATION | KN-20261211-6B7E4DB4 | 404=false; complete=; nút sau=; Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Hướng dẫn sử dụng Chi tiết hồ sơ Chi tiết hồ sơ Danh sách KN-20261211-6B7E4DB4 Công khai |
| INT04_0000033:19 | OBSERVATION | KN-20261211-2CC83CAC | 404=false; complete=; nút sau=; Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Hướng dẫn sử dụng Chi tiết hồ sơ Chi tiết hồ sơ Danh sách KN-20261211-2CC83CAC Công khai |
| INT04_0000033:20 | BLOCKED |  | tạo hồ sơ thất bại HTTP 502 https://ubmattran-caobang.ddns.net/admin/Petitions/CreateManual |
| INT04_0000033:21 | BLOCKED |  | tạo hồ sơ thất bại HTTP 502 https://ubmattran-caobang.ddns.net/admin/Petitions/CreateManual |
| INT04_0000033:22 | BLOCKED |  | tạo hồ sơ thất bại HTTP 502 https://ubmattran-caobang.ddns.net/admin/Petitions/CreateManual |

## Dọn tài khoản tạo trong lượt
```json
[
  {
    "user": "QA-AUTOTEST-PH-hdnd-phuong-thuc-phan",
    "unit": "HĐND Phường Thục Phán",
    "delHttp": 502,
    "getHttp": 502,
    "gone": false
  },
  {
    "user": "QA-AUTOTEST-PH-ubnd-phuong-thuc-phan",
    "unit": "UBND Phường Thục Phán",
    "delHttp": 502,
    "getHttp": 502,
    "gone": false
  }
]
```
