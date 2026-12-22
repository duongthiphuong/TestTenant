# Test chấm công: ca "Buổi sáng" (Học sinh)

## Cấu hình
- Ca: 07:00:00 - 12:00:00
- Bắt đầu tính muộn: 07:15:00
- Trước 11:30:00 là về sớm
- Múi giờ: GMT+7

## Giả định (cần BA/dev xác nhận)
1. Khoảng ca tính cả 07:00:00 và 12:00:00; ngoài khoảng này là "Ngoài ca".
2. Đúng 07:15:00 là "Muộn"; đúng 11:30:00 không phải "Về sớm".
3. Mỗi lượt được xác định rõ là vào hay ra và có trạng thái riêng.
4. "Chưa có" nghĩa là không có lượt chấm, không phải một trạng thái của hệ thống.
5. Không có ca khác bao trùm các mốc "Ngoài ca".

## Hướng dẫn cho AI
- Trước mỗi ca test, xóa dữ liệu chấm công của học sinh test hoặc dùng học sinh khác.
- Giả lập đúng thời gian đến từng giây, chấm theo thứ tự vào rồi ra.
- Ghi kết quả thực tế và đánh PASS/FAIL. Không sửa kết quả mong đợi để khớp với hệ thống.
- Nếu không giả lập được hoặc hệ thống không phân biệt vào/ra, ghi BLOCKED và nêu lý do.


## 1. Mốc biên chấm vào

| ID | Thời gian chấm | Mong đợi | Thực tế | PASS/FAIL |
|---|---|---|---|---|
| V01 | 00:00:00 | Ngoài ca |  |  |
| V02 | 06:00:00 | Ngoài ca |  |  |
| V03 | 06:59:59 | Ngoài ca |  |  |
| V04 | 07:00:00 | Đúng giờ |  |  |
| V05 | 07:00:01 | Đúng giờ |  |  |
| V06 | 07:14:59 | Đúng giờ |  |  |
| V07 | 07:15:00 | Muộn |  |  |
| V08 | 07:15:01 | Muộn |  |  |
| V09 | 09:00:00 | Muộn |  |  |
| V10 | 12:00:00 | Muộn |  |  |
| V11 | 12:00:01 | Ngoài ca |  |  |
| V12 | 23:59:59 | Ngoài ca |  |  |

## 2. Mốc biên chấm ra (đã chấm vào 07:00:00)

| ID | Thời gian chấm | Mong đợi | Thực tế | PASS/FAIL |
|---|---|---|---|---|
| R01 | 07:05:00 | Về sớm |  |  |
| R02 | 09:00:00 | Về sớm |  |  |
| R03 | 11:29:59 | Về sớm |  |  |
| R04 | 11:30:00 | Đúng giờ |  |  |
| R05 | 11:30:01 | Đúng giờ |  |  |
| R06 | 12:00:00 | Đúng giờ |  |  |
| R07 | 12:00:01 | Ngoài ca |  |  |

## 3. Ma trận vào - ra

| ID | Chấm vào | Chấm ra | Trạng thái vào | Trạng thái ra | Thực tế | PASS/FAIL |
|---|---|---|---|---|---|---|
| M01 | 06:30 | 06:50 | Ngoài ca | Ngoài ca |  |  |
| M02 | 06:50 | 07:05 | Ngoài ca | Về sớm |  |  |
| M03 | 06:50 | 09:00 | Ngoài ca | Về sớm |  |  |
| M04 | 06:50 | 11:45 | Ngoài ca | Đúng giờ |  |  |
| M05 | 06:50 | 12:30 | Ngoài ca | Ngoài ca |  |  |
| M06 | 07:05 | 07:10 | Đúng giờ | Về sớm |  |  |
| M07 | 07:05 | 09:00 | Đúng giờ | Về sớm |  |  |
| M08 | 07:05 | 11:45 | Đúng giờ | Đúng giờ |  |  |
| M09 | 07:05 | 12:30 | Đúng giờ | Ngoài ca |  |  |
| M10 | 09:00 | 10:00 | Muộn | Về sớm |  |  |
| M11 | 09:00 | 11:45 | Muộn | Đúng giờ |  |  |
| M12 | 09:00 | 12:30 | Muộn | Ngoài ca |  |  |
| M13 | 11:35 | 11:50 | Muộn | Đúng giờ |  |  |
| M14 | 11:45 | 12:30 | Muộn | Ngoài ca |  |  |
| M15 | 12:10 | 12:30 | Ngoài ca | Ngoài ca |  |  |

## 4. Quên chấm

| ID | Chấm vào | Chấm ra | Trạng thái vào | Trạng thái ra | Thực tế | PASS/FAIL |
|---|---|---|---|---|---|---|
| Q01 | 06:50 | Không chấm | Ngoài ca | Chưa có |  |  |
| Q02 | 07:05 | Không chấm | Đúng giờ | Chưa có |  |  |
| Q03 | 09:00 | Không chấm | Muộn | Chưa có |  |  |
| Q04 | 11:45 | Không chấm | Muộn | Chưa có |  |  |
| Q05 | 12:30 | Không chấm | Ngoài ca | Chưa có |  |  |
| Q06 | Không chấm | 06:50 | Chưa có | Ngoài ca |  |  |
| Q07 | Không chấm | 07:05 | Chưa có | Về sớm |  |  |
| Q08 | Không chấm | 09:00 | Chưa có | Về sớm |  |  |
| Q09 | Không chấm | 11:45 | Chưa có | Đúng giờ |  |  |
| Q10 | Không chấm | 12:30 | Chưa có | Ngoài ca |  |  |
| Q11 | Không chấm | Không chấm | Chưa có | Chưa có |  |  |

## 5. Tích "Không có giờ muộn" (chỉ xét chấm vào)

| ID | Thời gian chấm | Mong đợi | Thực tế | PASS/FAIL |
|---|---|---|---|---|
| K01 | 06:59:59 | Ngoài ca |  |  |
| K02 | 07:00:00 | Đúng giờ |  |  |
| K03 | 07:15:00 | Đúng giờ |  |  |
| K04 | 07:15:01 | Đúng giờ |  |  |
| K05 | 09:00:00 | Đúng giờ |  |  |
| K06 | 12:00:00 | Đúng giờ |  |  |
| K07 | 12:00:01 | Ngoài ca |  |  |

## 6. Trường hợp đặc biệt (quy tắc chưa rõ, cần xác nhận)

| ID | Thao tác | Mong đợi (đề xuất) | Thực tế | PASS/FAIL |
|---|---|---|---|---|
| S01 | Chấm 07:00:00 và 07:00:05 | Lượt sau bị coi là trùng, không tính về sớm |  |  |
| S02 | Chấm 07:00, 09:00, 11:45 | Giờ ra là 11:45, Đúng giờ |  |  |
| S03 | Chấm 07:00, 11:45, 12:30 | Lượt 12:30 không ghi đè giờ ra 11:45 |  |  |
| S04 | Chấm 06:50, 07:20 | 06:50 Ngoài ca, 07:20 Muộn |  |  |
| S05 | Giáo viên chấm 07:20 | Không áp dụng ca của học sinh |  |  |
