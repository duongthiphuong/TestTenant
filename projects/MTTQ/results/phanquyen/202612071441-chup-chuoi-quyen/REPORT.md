# Chụp chuỗi quyền chi tiết — 202612071441

- URL: https://ubmattran-caobang.ddns.net
- HS: **KN-20261207-A9E2539C** (đã soft-delete=true)
- Tạo bởi: MTTQ tỉnh · Primary trống → kỳ vọng vào Ban

## 1-Sau tạo (B1 Ban)

Holder: **Ban dân chủ MTTQ tỉnh Cao Bằng** · step `B1`

| Role | User | Detail | P | F | API actions | UI note | Ảnh |
|---|---|---|---|---|---|---|---|
| BAN_TINH | QA-AUTOTEST-ban-tinh | true (200) | true | false | B1_B2:Gửi MTTQ phân loại; CANCEL:Hủy tiếp nhận | Mở được chi tiết | shots/10-BAN_TINH.png |
| MTTQ_TINH | QA-AT-mttq-tinh | true (200) | true | false | — | Mở được chi tiết | shots/11-MTTQ_TINH.png |
| HDND_TINH | QA-AT-hdnd-tinh | false (404) | false | false | — | API detail HTTP 404 | shots/12-HDND_TINH.png |
| UBND_TINH | QA-AT-ubnd-tinh | false (404) | false | false | — | API detail HTTP 404 | shots/13-UBND_TINH.png |
| SO | QA-AT-songanh | false (404) | false | false | — | API detail HTTP 404 | shots/14-SO.png |

### BAN_TINH — QA-AUTOTEST-ban-tinh
- Detail OK: true · Processing=true · Following=false
- Actions: B1_B2:Gửi MTTQ phân loại · CANCEL:Hủy tiếp nhận
- Nút UI: Danh sách · Phân loại hồ sơ · Chỉnh sửa hồ sơ · Thêm file đính kèm · Tiếp nhận · Giao hạn · Xem · Tiếp nhận · Xóa · Giao đơn vị phối hợp · Lịch sử xử lý chi tiết · Tiếp nhận hồ sơ tại cấp tỉnh Ban dân chủ MTTQ tỉnh Cao Bằng Bước hiện tại Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn 15:00:00 7/12/2026 · QA-AT-mttq-tinh

![BAN_TINH](shots/10-BAN_TINH.png)

### MTTQ_TINH — QA-AT-mttq-tinh
- Detail OK: true · Processing=true · Following=false
- Actions: —
- Nút UI: Danh sách · Xem · Tiếp nhận · Lịch sử xử lý chi tiết · Tiếp nhận hồ sơ tại cấp tỉnh Ban dân chủ MTTQ tỉnh Cao Bằng Bước hiện tại Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn 15:00:00 7/12/2026 · QA-AT-mttq-tinh · 99+

![MTTQ_TINH](shots/11-MTTQ_TINH.png)

### HDND_TINH — QA-AT-hdnd-tinh
- Detail OK: false · Processing=false · Following=false
- Actions: —

![HDND_TINH](shots/12-HDND_TINH.png)

### UBND_TINH — QA-AT-ubnd-tinh
- Detail OK: false · Processing=false · Following=false
- Actions: —

![UBND_TINH](shots/13-UBND_TINH.png)

### SO — QA-AT-songanh
- Detail OK: false · Processing=false · Following=false
- Actions: —

![SO](shots/14-SO.png)

## 2-Sau Ban→MTTQ (B2)

Holder: **Ủy ban MTTQ Việt Nam tỉnh Cao Bằng** · step `B2`

| Role | User | Detail | P | F | API actions | UI note | Ảnh |
|---|---|---|---|---|---|---|---|
| BAN_TINH | QA-AUTOTEST-ban-tinh | true (200) | true | false | B2_B1_BACK:Quay lại Ban dân chủ; B2_B3:Chuyển HĐND tỉnh; B2_B7M:Trả kết quả; CANCEL:Hủy ti | Mở được chi tiết | shots/20-BAN_TINH.png |
| MTTQ_TINH | QA-AT-mttq-tinh | true (200) | true | false | B2_B1_BACK:Quay lại Ban dân chủ; B2_B3:Chuyển HĐND tỉnh; B2_B7M:Trả kết quả; CANCEL:Hủy ti | Mở được chi tiết | shots/21-MTTQ_TINH.png |
| HDND_TINH | QA-AT-hdnd-tinh | false (404) | false | false | — | API detail HTTP 404 | shots/22-HDND_TINH.png |
| UBND_TINH | QA-AT-ubnd-tinh | false (404) | false | false | — | API detail HTTP 404 | shots/23-UBND_TINH.png |
| SO | QA-AT-songanh | false (404) | false | false | — | API detail HTTP 404 | shots/24-SO.png |

### BAN_TINH — QA-AUTOTEST-ban-tinh
- Detail OK: true · Processing=true · Following=false
- Actions: B2_B1_BACK:Quay lại Ban dân chủ · B2_B3:Chuyển HĐND tỉnh · B2_B7M:Trả kết quả · CANCEL:Hủy tiếp nhận
- Nút UI: Danh sách · Phân loại hồ sơ · Thêm file đính kèm · Tiếp nhận · Giao đơn vị phối hợp · Lịch sử xử lý chi tiết · Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh — chuyển MTTQ tỉnh Ban dân chủ MTTQ tỉnh Cao Bằng → Ủy ban MTTQ Việt Nam tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:41:46 7/12/2026 · QA-AUTOTEST-ban-tinh · Tiếp nhận hồ sơ tại cấp tỉnh Ban dân chủ MTTQ tỉnh Cao Bằng 15:00:00 7/12/2026 · QA-AT-mttq-tinh · Phân loại tại MTTQ tỉnh Bước hiện tại · 99+ · Hủy tiếp nhận · Quay lại Ban dân chủ

![BAN_TINH](shots/20-BAN_TINH.png)

### MTTQ_TINH — QA-AT-mttq-tinh
- Detail OK: true · Processing=true · Following=false
- Actions: B2_B1_BACK:Quay lại Ban dân chủ · B2_B3:Chuyển HĐND tỉnh · B2_B7M:Trả kết quả · CANCEL:Hủy tiếp nhận
- Nút UI: Danh sách · Phân loại hồ sơ · Thêm file đính kèm · Tiếp nhận · Giao đơn vị phối hợp · Lịch sử xử lý chi tiết · Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh — chuyển MTTQ tỉnh Ban dân chủ MTTQ tỉnh Cao Bằng → Ủy ban MTTQ Việt Nam tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:41:46 7/12/2026 · QA-AUTOTEST-ban-tinh · Tiếp nhận hồ sơ tại cấp tỉnh Ban dân chủ MTTQ tỉnh Cao Bằng 15:00:00 7/12/2026 · QA-AT-mttq-tinh · Phân loại tại MTTQ tỉnh Bước hiện tại · 99+ · Hủy tiếp nhận · Quay lại Ban dân chủ

![MTTQ_TINH](shots/21-MTTQ_TINH.png)

### HDND_TINH — QA-AT-hdnd-tinh
- Detail OK: false · Processing=false · Following=false
- Actions: —

![HDND_TINH](shots/22-HDND_TINH.png)

### UBND_TINH — QA-AT-ubnd-tinh
- Detail OK: false · Processing=false · Following=false
- Actions: —

![UBND_TINH](shots/23-UBND_TINH.png)

### SO — QA-AT-songanh
- Detail OK: false · Processing=false · Following=false
- Actions: —

![SO](shots/24-SO.png)

## 3-Sau MTTQ→HĐND (B3)

Holder: **HĐND tỉnh Cao Bằng** · step `B3`

| Role | User | Detail | P | F | API actions | UI note | Ảnh |
|---|---|---|---|---|---|---|---|
| BAN_TINH | QA-AUTOTEST-ban-tinh | true (200) | false | true | — | Mở được chi tiết | shots/30-BAN_TINH.png |
| MTTQ_TINH | QA-AT-mttq-tinh | true (200) | false | true | — | Mở được chi tiết | shots/31-MTTQ_TINH.png |
| HDND_TINH | QA-AT-hdnd-tinh | true (200) | true | false | B3_B2_BACK:Quay lại phân loại MTTQ; B3_B4:Chuyển UBND tỉnh; B3_B6:Trình Trung ương; B3_B7H | Mở được chi tiết | shots/32-HDND_TINH.png |
| UBND_TINH | QA-AT-ubnd-tinh | false (404) | false | false | — | API detail HTTP 404 | shots/33-UBND_TINH.png |
| SO | QA-AT-songanh | false (404) | false | false | — | API detail HTTP 404 | shots/34-SO.png |

### BAN_TINH — QA-AUTOTEST-ban-tinh
- Detail OK: true · Processing=false · Following=true
- Actions: —
- Nút UI: Danh sách · Lịch sử xử lý chi tiết · Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh — chuyển MTTQ tỉnh Ban dân chủ MTTQ tỉnh Cao Bằng → Ủy ban MTTQ Việt Nam tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:41:46 7/12/2026 · QA-AUTOTEST-ban-tinh · MTTQ tỉnh — chuyển HĐND tỉnh Ủy ban MTTQ Việt Nam tỉnh Cao Bằng → HĐND tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:42:19 7/12/2026 · QA-AT-mttq-tinh · Tiếp nhận hồ sơ tại cấp tỉnh Ban dân chủ MTTQ tỉnh Cao Bằng 15:00:00 7/12/2026 · QA-AT-mttq-tinh · Phân loại tại HĐND tỉnh Bước hiện tại · 99+

![BAN_TINH](shots/30-BAN_TINH.png)

### MTTQ_TINH — QA-AT-mttq-tinh
- Detail OK: true · Processing=false · Following=true
- Actions: —
- Nút UI: Danh sách · Lịch sử xử lý chi tiết · Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh — chuyển MTTQ tỉnh Ban dân chủ MTTQ tỉnh Cao Bằng → Ủy ban MTTQ Việt Nam tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:41:46 7/12/2026 · QA-AUTOTEST-ban-tinh · MTTQ tỉnh — chuyển HĐND tỉnh Ủy ban MTTQ Việt Nam tỉnh Cao Bằng → HĐND tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:42:19 7/12/2026 · QA-AT-mttq-tinh · Tiếp nhận hồ sơ tại cấp tỉnh Ban dân chủ MTTQ tỉnh Cao Bằng 15:00:00 7/12/2026 · QA-AT-mttq-tinh · Phân loại tại HĐND tỉnh Bước hiện tại · 99+

![MTTQ_TINH](shots/31-MTTQ_TINH.png)

### HDND_TINH — QA-AT-hdnd-tinh
- Detail OK: true · Processing=true · Following=false
- Actions: B3_B2_BACK:Quay lại phân loại MTTQ · B3_B4:Chuyển UBND tỉnh · B3_B6:Trình Trung ương · B3_B7H:Trả kết quả
- Nút UI: Danh sách · Phân loại hồ sơ · Thêm file đính kèm · Tiếp nhận · Giao đơn vị phối hợp · Lịch sử xử lý chi tiết · Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh — chuyển MTTQ tỉnh Ban dân chủ MTTQ tỉnh Cao Bằng → Ủy ban MTTQ Việt Nam tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:41:46 7/12/2026 · QA-AUTOTEST-ban-tinh · MTTQ tỉnh — chuyển HĐND tỉnh Ủy ban MTTQ Việt Nam tỉnh Cao Bằng → HĐND tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:42:19 7/12/2026 · QA-AT-mttq-tinh · Tiếp nhận hồ sơ tại cấp tỉnh Ban dân chủ MTTQ tỉnh Cao Bằng 15:00:00 7/12/2026 · QA-AT-mttq-tinh · Phân loại tại HĐND tỉnh Bước hiện tại · 63 · Quay lại phân loại MTTQ

![HDND_TINH](shots/32-HDND_TINH.png)

### UBND_TINH — QA-AT-ubnd-tinh
- Detail OK: false · Processing=false · Following=false
- Actions: —

![UBND_TINH](shots/33-UBND_TINH.png)

### SO — QA-AT-songanh
- Detail OK: false · Processing=false · Following=false
- Actions: —

![SO](shots/34-SO.png)

## 4-Sau HĐND→UBND (B4)

Holder: **UBND tỉnh Cao Bằng** · step `B4`

| Role | User | Detail | P | F | API actions | UI note | Ảnh |
|---|---|---|---|---|---|---|---|
| BAN_TINH | QA-AUTOTEST-ban-tinh | true (200) | false | true | — | Mở được chi tiết | shots/40-BAN_TINH.png |
| MTTQ_TINH | QA-AT-mttq-tinh | true (200) | false | true | — | Mở được chi tiết | shots/41-MTTQ_TINH.png |
| HDND_TINH | QA-AT-hdnd-tinh | true (200) | false | true | — | Mở được chi tiết | shots/42-HDND_TINH.png |
| UBND_TINH | QA-AT-ubnd-tinh | true (200) | true | false | B4_B3_BACK:Quay lại phân loại HĐND; B4_B5:Giao sở/ngành; B4_B7U:Trả kết quả | Mở được chi tiết | shots/43-UBND_TINH.png |
| SO | QA-AT-songanh | false (404) | false | false | — | API detail HTTP 404 | shots/44-SO.png |

### BAN_TINH — QA-AUTOTEST-ban-tinh
- Detail OK: true · Processing=false · Following=true
- Actions: —
- Nút UI: Danh sách · Lịch sử xử lý chi tiết · Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh — chuyển MTTQ tỉnh Ban dân chủ MTTQ tỉnh Cao Bằng → Ủy ban MTTQ Việt Nam tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:41:46 7/12/2026 · QA-AUTOTEST-ban-tinh · MTTQ tỉnh — chuyển HĐND tỉnh Ủy ban MTTQ Việt Nam tỉnh Cao Bằng → HĐND tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:42:19 7/12/2026 · QA-AT-mttq-tinh · HĐND tỉnh — chuyển UBND tỉnh HĐND tỉnh Cao Bằng → UBND tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:42:52 7/12/2026 · QA-AT-hdnd-tinh · Tiếp nhận hồ sơ tại cấp tỉnh Ban dân chủ MTTQ tỉnh Cao Bằng 15:00:00 7/12/2026 · QA-AT-mttq-tinh · Tiếp nhận và giao xử lý tại UBND tỉnh Bước hiện tại · 99+

![BAN_TINH](shots/40-BAN_TINH.png)

### MTTQ_TINH — QA-AT-mttq-tinh
- Detail OK: true · Processing=false · Following=true
- Actions: —
- Nút UI: Danh sách · Lịch sử xử lý chi tiết · Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh — chuyển MTTQ tỉnh Ban dân chủ MTTQ tỉnh Cao Bằng → Ủy ban MTTQ Việt Nam tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:41:46 7/12/2026 · QA-AUTOTEST-ban-tinh · MTTQ tỉnh — chuyển HĐND tỉnh Ủy ban MTTQ Việt Nam tỉnh Cao Bằng → HĐND tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:42:19 7/12/2026 · QA-AT-mttq-tinh · HĐND tỉnh — chuyển UBND tỉnh HĐND tỉnh Cao Bằng → UBND tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:42:52 7/12/2026 · QA-AT-hdnd-tinh · Tiếp nhận hồ sơ tại cấp tỉnh Ban dân chủ MTTQ tỉnh Cao Bằng 15:00:00 7/12/2026 · QA-AT-mttq-tinh · Tiếp nhận và giao xử lý tại UBND tỉnh Bước hiện tại · 99+

![MTTQ_TINH](shots/41-MTTQ_TINH.png)

### HDND_TINH — QA-AT-hdnd-tinh
- Detail OK: true · Processing=false · Following=true
- Actions: —
- Nút UI: Danh sách · Lịch sử xử lý chi tiết · Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh — chuyển MTTQ tỉnh Ban dân chủ MTTQ tỉnh Cao Bằng → Ủy ban MTTQ Việt Nam tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:41:46 7/12/2026 · QA-AUTOTEST-ban-tinh · MTTQ tỉnh — chuyển HĐND tỉnh Ủy ban MTTQ Việt Nam tỉnh Cao Bằng → HĐND tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:42:19 7/12/2026 · QA-AT-mttq-tinh · HĐND tỉnh — chuyển UBND tỉnh HĐND tỉnh Cao Bằng → UBND tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:42:52 7/12/2026 · QA-AT-hdnd-tinh · Tiếp nhận hồ sơ tại cấp tỉnh Ban dân chủ MTTQ tỉnh Cao Bằng 15:00:00 7/12/2026 · QA-AT-mttq-tinh · Tiếp nhận và giao xử lý tại UBND tỉnh Bước hiện tại · 63

![HDND_TINH](shots/42-HDND_TINH.png)

### UBND_TINH — QA-AT-ubnd-tinh
- Detail OK: true · Processing=true · Following=false
- Actions: B4_B3_BACK:Quay lại phân loại HĐND · B4_B5:Giao sở/ngành · B4_B7U:Trả kết quả
- Nút UI: Danh sách · Tiếp nhận · Giao đơn vị phối hợp · Lịch sử xử lý chi tiết · Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh — chuyển MTTQ tỉnh Ban dân chủ MTTQ tỉnh Cao Bằng → Ủy ban MTTQ Việt Nam tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:41:46 7/12/2026 · QA-AUTOTEST-ban-tinh · MTTQ tỉnh — chuyển HĐND tỉnh Ủy ban MTTQ Việt Nam tỉnh Cao Bằng → HĐND tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:42:19 7/12/2026 · QA-AT-mttq-tinh · HĐND tỉnh — chuyển UBND tỉnh HĐND tỉnh Cao Bằng → UBND tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:42:52 7/12/2026 · QA-AT-hdnd-tinh · Tiếp nhận hồ sơ tại cấp tỉnh Ban dân chủ MTTQ tỉnh Cao Bằng 15:00:00 7/12/2026 · QA-AT-mttq-tinh · Tiếp nhận và giao xử lý tại UBND tỉnh Bước hiện tại · 67 · Quay lại phân loại HĐND · Giao sở/ngành

![UBND_TINH](shots/43-UBND_TINH.png)

### SO — QA-AT-songanh
- Detail OK: false · Processing=false · Following=false
- Actions: —

![SO](shots/44-SO.png)

## 5-Sau UBND→Sở (B5)

Holder: **Sở Nông nghiệp và Môi trường** · step `B5`

| Role | User | Detail | P | F | API actions | UI note | Ảnh |
|---|---|---|---|---|---|---|---|
| BAN_TINH | QA-AUTOTEST-ban-tinh | true (200) | false | true | — | Mở được chi tiết | shots/50-BAN_TINH.png |
| MTTQ_TINH | QA-AT-mttq-tinh | true (200) | false | true | — | Mở được chi tiết | shots/51-MTTQ_TINH.png |
| HDND_TINH | QA-AT-hdnd-tinh | true (200) | false | true | — | Mở được chi tiết | shots/52-HDND_TINH.png |
| UBND_TINH | QA-AT-ubnd-tinh | true (200) | false | true | — | Mở được chi tiết | shots/53-UBND_TINH.png |
| SO | QA-AT-songanh | true (200) | true | false | B5_B4_BACK:Quay lại UBND giao việc; B5_B5E:Gửi đánh giá | Mở được chi tiết | shots/54-SO.png |

### BAN_TINH — QA-AUTOTEST-ban-tinh
- Detail OK: true · Processing=false · Following=true
- Actions: —
- Nút UI: Danh sách · Lịch sử xử lý chi tiết · Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh — chuyển MTTQ tỉnh Ban dân chủ MTTQ tỉnh Cao Bằng → Ủy ban MTTQ Việt Nam tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:41:46 7/12/2026 · QA-AUTOTEST-ban-tinh · MTTQ tỉnh — chuyển HĐND tỉnh Ủy ban MTTQ Việt Nam tỉnh Cao Bằng → HĐND tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:42:19 7/12/2026 · QA-AT-mttq-tinh · HĐND tỉnh — chuyển UBND tỉnh HĐND tỉnh Cao Bằng → UBND tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:42:52 7/12/2026 · QA-AT-hdnd-tinh · UBND tỉnh — chuyển Sở Nông nghiệp và Môi trường UBND tỉnh Cao Bằng → Sở Nông nghiệp và Môi trường QA-AUTOTEST chup 202612071441 14:43:24 7/12/2026 · QA-AT-ubnd-tinh · Tiếp nhận hồ sơ tại cấp tỉnh Ban dân chủ MTTQ tỉnh Cao Bằng 15:00:00 7/12/2026 · QA-AT-mttq-tinh · Sở ban ngành thẩm định, xử lý, gửi kết quả Bước hiện tại · 99+

![BAN_TINH](shots/50-BAN_TINH.png)

### MTTQ_TINH — QA-AT-mttq-tinh
- Detail OK: true · Processing=false · Following=true
- Actions: —
- Nút UI: Danh sách · Lịch sử xử lý chi tiết · Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh — chuyển MTTQ tỉnh Ban dân chủ MTTQ tỉnh Cao Bằng → Ủy ban MTTQ Việt Nam tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:41:46 7/12/2026 · QA-AUTOTEST-ban-tinh · MTTQ tỉnh — chuyển HĐND tỉnh Ủy ban MTTQ Việt Nam tỉnh Cao Bằng → HĐND tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:42:19 7/12/2026 · QA-AT-mttq-tinh · HĐND tỉnh — chuyển UBND tỉnh HĐND tỉnh Cao Bằng → UBND tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:42:52 7/12/2026 · QA-AT-hdnd-tinh · UBND tỉnh — chuyển Sở Nông nghiệp và Môi trường UBND tỉnh Cao Bằng → Sở Nông nghiệp và Môi trường QA-AUTOTEST chup 202612071441 14:43:24 7/12/2026 · QA-AT-ubnd-tinh · Tiếp nhận hồ sơ tại cấp tỉnh Ban dân chủ MTTQ tỉnh Cao Bằng 15:00:00 7/12/2026 · QA-AT-mttq-tinh · Sở ban ngành thẩm định, xử lý, gửi kết quả Bước hiện tại · 99+

![MTTQ_TINH](shots/51-MTTQ_TINH.png)

### HDND_TINH — QA-AT-hdnd-tinh
- Detail OK: true · Processing=false · Following=true
- Actions: —
- Nút UI: Danh sách · Lịch sử xử lý chi tiết · Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh — chuyển MTTQ tỉnh Ban dân chủ MTTQ tỉnh Cao Bằng → Ủy ban MTTQ Việt Nam tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:41:46 7/12/2026 · QA-AUTOTEST-ban-tinh · MTTQ tỉnh — chuyển HĐND tỉnh Ủy ban MTTQ Việt Nam tỉnh Cao Bằng → HĐND tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:42:19 7/12/2026 · QA-AT-mttq-tinh · HĐND tỉnh — chuyển UBND tỉnh HĐND tỉnh Cao Bằng → UBND tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:42:52 7/12/2026 · QA-AT-hdnd-tinh · UBND tỉnh — chuyển Sở Nông nghiệp và Môi trường UBND tỉnh Cao Bằng → Sở Nông nghiệp và Môi trường QA-AUTOTEST chup 202612071441 14:43:24 7/12/2026 · QA-AT-ubnd-tinh · Tiếp nhận hồ sơ tại cấp tỉnh Ban dân chủ MTTQ tỉnh Cao Bằng 15:00:00 7/12/2026 · QA-AT-mttq-tinh · Sở ban ngành thẩm định, xử lý, gửi kết quả Bước hiện tại · 63

![HDND_TINH](shots/52-HDND_TINH.png)

### UBND_TINH — QA-AT-ubnd-tinh
- Detail OK: true · Processing=false · Following=true
- Actions: —
- Nút UI: Danh sách · Lịch sử xử lý chi tiết · Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh — chuyển MTTQ tỉnh Ban dân chủ MTTQ tỉnh Cao Bằng → Ủy ban MTTQ Việt Nam tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:41:46 7/12/2026 · QA-AUTOTEST-ban-tinh · MTTQ tỉnh — chuyển HĐND tỉnh Ủy ban MTTQ Việt Nam tỉnh Cao Bằng → HĐND tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:42:19 7/12/2026 · QA-AT-mttq-tinh · HĐND tỉnh — chuyển UBND tỉnh HĐND tỉnh Cao Bằng → UBND tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:42:52 7/12/2026 · QA-AT-hdnd-tinh · UBND tỉnh — chuyển Sở Nông nghiệp và Môi trường UBND tỉnh Cao Bằng → Sở Nông nghiệp và Môi trường QA-AUTOTEST chup 202612071441 14:43:24 7/12/2026 · QA-AT-ubnd-tinh · Tiếp nhận hồ sơ tại cấp tỉnh Ban dân chủ MTTQ tỉnh Cao Bằng 15:00:00 7/12/2026 · QA-AT-mttq-tinh · Sở ban ngành thẩm định, xử lý, gửi kết quả Bước hiện tại · 67

![UBND_TINH](shots/53-UBND_TINH.png)

### SO — QA-AT-songanh
- Detail OK: true · Processing=true · Following=false
- Actions: B5_B4_BACK:Quay lại UBND giao việc · B5_B5E:Gửi đánh giá
- Nút UI: Danh sách · Nhập kết quả · Tiếp nhận · Giao đơn vị phối hợp · Lịch sử xử lý chi tiết · Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh — chuyển MTTQ tỉnh Ban dân chủ MTTQ tỉnh Cao Bằng → Ủy ban MTTQ Việt Nam tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:41:46 7/12/2026 · QA-AUTOTEST-ban-tinh · MTTQ tỉnh — chuyển HĐND tỉnh Ủy ban MTTQ Việt Nam tỉnh Cao Bằng → HĐND tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:42:19 7/12/2026 · QA-AT-mttq-tinh · HĐND tỉnh — chuyển UBND tỉnh HĐND tỉnh Cao Bằng → UBND tỉnh Cao Bằng QA-AUTOTEST chup 202612071441 14:42:52 7/12/2026 · QA-AT-hdnd-tinh · UBND tỉnh — chuyển Sở Nông nghiệp và Môi trường UBND tỉnh Cao Bằng → Sở Nông nghiệp và Môi trường QA-AUTOTEST chup 202612071441 14:43:24 7/12/2026 · QA-AT-ubnd-tinh · Tiếp nhận hồ sơ tại cấp tỉnh Ban dân chủ MTTQ tỉnh Cao Bằng 15:00:00 7/12/2026 · QA-AT-mttq-tinh · Sở ban ngành thẩm định, xử lý, gửi kết quả Bước hiện tại · 38

![SO](shots/54-SO.png)
