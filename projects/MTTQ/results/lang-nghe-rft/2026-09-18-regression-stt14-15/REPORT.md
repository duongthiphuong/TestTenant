# Regression STT 14/15 — 2026-09-18

| | |
|---|---|
| URL | `https://ubmattran-caobang.ddns.net` |
| Thời điểm | 2026-09-18T04:40:34.319Z |
| Mark | `QA-AUTOTEST-REG-1789706433217` |
| Tổng | PASS 11 · FAIL 2 · BLOCKED 0 |
| Cleanup | 3/3 HS |

## Kết quả từng case

| ID | KQ | Ghi chú |
|---|---|---|
| LN_242 | **PASS** | Ban+MTTQ admin login. banOk=true mttqOk=true |
| LN_239 | **PASS** | HS KN-20260918-0610B8FC Ban detail404=false step=Ban dân chủ giám sát và phản biện xã hội MTTQ xã tiếp nhận holding=Ban dân chủ MTTQ Xã Đình Phong |
| LN_245 | **PASS** | Ban mở KN-20260918-0610B8FC: step=Ban dân chủ giám sát và phản biện xã hội MTTQ xã tiếp nhận holding=Ban dân chủ MTTQ Xã Đình Phong |
| LN_240 | **PASS** | Nút Ban: Tiếp nhận; Tiếp nhận hồ sơ tại cấp xã/phường Ban dân chủ MTTQ Xã Đình Phong Bước hiện tại Ban dân chủ giám sát và phản biện xã hội MTTQ xã tiếp nhận 11:40:43 18/9/2026 · admin; Xác nhận chuyển; Hủy tiếp nhận; Gử |
| LN_246 | **PASS** | Ban detail=200; MTTQ detail=404 ui404=true |
| LN_241 | **PASS** | MTTQ khi HS ở Ban: 404=true hasPhanLoai=false step=null |
| LN_233 | **PASS** | Chuyển xử lý chính: same=55 other=Ủy ban MTTQ Việt Nam Phường Thục Phán/Ủy ban MTTQ Việt Nam Phường Nùng Trí Cao/Ủy ban MTTQ Việt Nam Phường Tân Giang/Ủy ban MTTQ Việt Nam Xã Hòa An · Ban dân chủ giám sát và phản biện xã |
| LN_234 | **PASS** | Chuyển xử lý chính: same=55 other=HĐND Phường Thục Phán/HĐND Phường Nùng Trí Cao/HĐND Phường Tân Giang/HĐND Xã Hòa An · Ban dân chủ giám sát và phản biện xã hội MTTQ xã/phường — chuyển MTTQ xã/phường Ban dân chủ MTTQ Xã  |
| LN_235 | **FAIL** | Có nút chuyển nhưng không picker xã. Ban dân chủ giám sát và phản biện xã hội MTTQ xã/phường — chuyển MTTQ xã/phường Ban dân chủ MTTQ Xã Đình Phong → Ủy ban MTTQ Việt Nam Xã Đình Phong 11:57:42 17/9/2026 · admin: same=0  |
| LN_236 | **PASS** | ĐO: modal MTTQ «Chuyển xử lý chính» KHÔNG thấy HĐND/UBND xã khác trong option (chỉ MTTQ/cùng loại hoặc không picker) |
| LN_198 | **PASS** | Chuyển «Ủy ban MTTQ Việt Nam Xã Đình Phong» → «HĐND Xã Đình Phong»; listHasUnit≈false |
| LN_209 | **FAIL** | Sau chuyển: Hạn=«—» (trước=«—») empty=true |
| E2E_BAN_TINH | **PASS** | Ban tỉnh thấy KN-20260918-2541DB2B step=Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn; MTTQ tỉnh 404 (đúng khi còn Ban) |

## Đọc nhanh cho QA

- **L-22/L-24 (Ban đầu + MTTQ chặn):** xem LN_239/240/241/245/246
- **L-23 (chuyển xã↔xã):** LN_233 MTTQ · LN_234 HĐND · LN_235 UBND
- **Phát sinh?** LN_198/209 (chuyển + hạn) · E2E_BAN_TINH · LN_236 (đo khác loại)