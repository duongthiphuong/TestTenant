# Đo chuỗi role / Ban / người tạo — 202612071207

- URL: https://ubmattran-caobang.ddns.net
- Thời điểm: 2026-12-07T05:07:05.587Z
- Mục đích: quan sát hành vi hiện tại để QA quyết đúng/sai (không chấm bug ở đây)

## 1. Login

| Vai | User | OK | Lý do |
|---|---|---|---|
| ADMIN | admin | true |  |
| ADMIN_SUPER | QA-AT-admin-super | true |  |
| BAN_TINH | QA-AUTOTEST-ban-tinh | true |  |
| BAN_XA | QA-AUTOTEST-ban-xa | false | status 200 → https://ubmattran-caobang.ddns.net/admin/Account/Login |
| MTTQ_TINH | QA-AT-mttq-tinh | true |  |
| MTTQ_XA | QA-AT-mttq-xa-a | true |  |
| MTTQ_XA_B | QA-AT-mttq-xa-b | false | status 200 → https://ubmattran-caobang.ddns.net/admin/Account/Login |
| HDND_TINH | QA-AT-hdnd-tinh | true |  |
| HDND_XA | QA-AT-hdnd-xa-a | true |  |
| UBND_TINH | QA-AT-ubnd-tinh | true |  |
| UBND_XA | QA-AT-ubnd-xa-a | true |  |
| SO | QA-AT-songanh | true |  |

## 2. Q-MTTQ-119 — người tạo khi HS ở B1 Ban

- HS: `KN-20261207-AF048A4D` · holder sau tạo: **Ủy ban MTTQ Việt Nam tỉnh Cao Bằng** · step: `B1`
- Người tạo: `QA-AT-mttq-tinh`

| Góc đo | Kết quả |
|---|---|
| Processing có HS | true |
| Following có HS | false |
| GET detail OK | true (HTTP 200) |
| Ban tỉnh Processing | true |
| Ban tỉnh detail OK | true |

> **Quan sát (không phải kỳ vọng):** Người tạo Processing=true · Following=false · detailOk=true · Ban Processing=true · Ban detail=true · HĐND sớm detail=false

## 3. Q-MTTQ-165 — phạm vi Ban tỉnh

- Ban tạo HS: được — 
- HS Ban tạo: `KN-20261207-F7567B98` · holder: **Ủy ban MTTQ Việt Nam tỉnh Cao Bằng** · step: `B1`
- Ban thấy HS người khác vừa tạo (đang ở Ban): Processing=true detail=true

## 4. Q-MTTQ-182 — Ban xã

- Login Ban xã: **false** status 200 → https://ubmattran-caobang.ddns.net/admin/Account/Login
> Login Ban xã FAIL — status 200 → https://ubmattran-caobang.ddns.net/admin/Account/Login

## 5. Chuỗi tỉnh — sau mỗi hop

| Vai | Detail OK | HTTP | Processing có HS | Following có HS | Actions | Holder |
|---|---|---|---|---|---|---|
| BAN_TINH | true | 200 | true | false | B2_B1_BACK:Quay lại Ban dân chủ; B2_B3:Chuyển HĐND tỉnh; B2_B7M:Trả kết quả; CANCEL:Hủy tiếp nhận | Ủy ban MTTQ Việt Nam tỉnh Cao Bằng |
| MTTQ_TINH | true | 200 | true | false | B2_B1_BACK:Quay lại Ban dân chủ; B2_B3:Chuyển HĐND tỉnh; B2_B7M:Trả kết quả; CANCEL:Hủy tiếp nhận | Ủy ban MTTQ Việt Nam tỉnh Cao Bằng |
| HDND_TINH | false | 404 | false | false |  |  |
| UBND_TINH | false | 404 | false | false |  |  |
| SO | false | 404 | false | false |  |  |
| BAN_TINH | true | 200 | false | true |  | HĐND tỉnh Cao Bằng |
| MTTQ_TINH | true | 200 | false | true |  | HĐND tỉnh Cao Bằng |
| HDND_TINH | true | 200 | true | false | B3_B2_BACK:Quay lại phân loại MTTQ; B3_B4:Chuyển UBND tỉnh; B3_B6:Trình Trung ương; B3_B7H:Trả kết quả | HĐND tỉnh Cao Bằng |
| UBND_TINH | false | 404 | false | false |  |  |
| SO | false | 404 | false | false |  |  |
| BAN_TINH | true | 200 | false | true |  | UBND tỉnh Cao Bằng |
| MTTQ_TINH | true | 200 | false | true |  | UBND tỉnh Cao Bằng |
| HDND_TINH | true | 200 | false | true |  | UBND tỉnh Cao Bằng |
| UBND_TINH | true | 200 | true | false | B4_B3_BACK:Quay lại phân loại HĐND; B4_B5:Giao sở/ngành; B4_B7U:Trả kết quả | UBND tỉnh Cao Bằng |
| SO | false | 404 | false | false |  |  |
| BAN_TINH | true | 200 | false | true |  | Sở Nông nghiệp và Môi trường |
| MTTQ_TINH | true | 200 | false | true |  | Sở Nông nghiệp và Môi trường |
| HDND_TINH | true | 200 | false | true |  | Sở Nông nghiệp và Môi trường |
| UBND_TINH | true | 200 | false | true |  | Sở Nông nghiệp và Môi trường |
| SO | true | 200 | true | false | B5_B4_BACK:Quay lại UBND giao việc; B5_B5E:Gửi đánh giá | Sở Nông nghiệp và Môi trường |

### Các hop chuyển

- Ủy ban MTTQ Việt Nam tỉnh Cao Bằng → action `B1_B2:Gửi MTTQ phân loại` → holder **Ủy ban MTTQ Việt Nam tỉnh Cao Bằng** · ok=true · 
- Ủy ban MTTQ Việt Nam tỉnh Cao Bằng → action `B2_B3:Chuyển HĐND tỉnh` → holder **HĐND tỉnh Cao Bằng** · ok=true · 
- HĐND tỉnh Cao Bằng → action `B3_B4:Chuyển UBND tỉnh` → holder **UBND tỉnh Cao Bằng** · ok=true · 
- UBND tỉnh Cao Bằng → action `B4_B5:Giao sở/ngành` → holder **Sở Nông nghiệp và Môi trường** · ok=true · 

## 6. Chuỗi xã — snapshot

| Vai | Detail OK | HTTP | Processing có HS | Following có HS | Actions | Holder |
|---|---|---|---|---|---|---|
| MTTQ_XA | true | 200 | true | false | B1_B2:Gửi MTTQ phân loại; CANCEL:Hủy tiếp nhận | Ủy ban MTTQ Việt Nam Xã Đình Phong |
| HDND_XA | false | 404 | false | false |  |  |
| UBND_XA | false | 404 | false | false |  |  |
| MTTQ_XA | true | 200 | true | false | B2_B1_BACK:Quay lại Ban dân chủ; B2_B2P:Xử lý ngay; B2_B3:Chuyển HĐND; CANCEL:Hủy tiếp nhận | Ủy ban MTTQ Việt Nam Xã Đình Phong |
| HDND_XA | false | 404 | false | false |  |  |
| UBND_XA | false | 404 | false | false |  |  |

## 7. Cleanup

- KN-20261207-AF048A4D: deleted=true · 
- KN-20261207-F7567B98: deleted=true · 
- KN-20261207-4CB63A7E: deleted=true · 

---

QA dùng bảng trên để quyết: chấp nhận hành vi / ghi bug / chốt Q-119·165·182.