# Regression STT 14/15 — 2026-09-18 (sau VERIFIED L-23 · scope tất cả)

| | |
|---|---|
| URL | `https://ubmattran-caobang.ddns.net` |
| Thời điểm | 2026-09-18T10:50:41.152Z |
| Mark | `QA-AUTOTEST-REG-1789728640004` |
| Tổng | PASS 12 · FAIL 1 · BLOCKED 0 |
| Cleanup | 3/3 HS |

## Kết quả từng case

| ID | KQ | Ghi chú |
|---|---|---|
| LN_242 | **PASS** | Ban+MTTQ admin login. banOk=true mttqOk=true |
| LN_239 | **PASS** | HS KN-20260918-5C72E843 Ban detail404=false step=Ban dân chủ giám sát và phản biện xã hội MTTQ xã tiếp nhận holding=Ban dân chủ MTTQ Xã Đình Phong |
| LN_245 | **PASS** | Ban mở KN-20260918-5C72E843: step=Ban dân chủ giám sát và phản biện xã hội MTTQ xã tiếp nhận holding=Ban dân chủ MTTQ Xã Đình Phong |
| LN_240 | **PASS** | Nút Ban: Tiếp nhận; Tiếp nhận hồ sơ tại cấp xã/phường Ban dân chủ MTTQ Xã Đình Phong Bước hiện tại Ban dân chủ giám sát và phản biện xã hội MTTQ xã tiếp nhận 17:50:51 18/9/2026 · admin; Xác nhận chuyển; Hủy tiếp nhận; Gử |
| LN_246 | **PASS** | Ban detail=200; MTTQ detail=404 ui404=true |
| LN_241 | **PASS** | MTTQ khi HS ở Ban: 404=true hasPhanLoai=false step=null |
| LN_233 | **PASS** | Chuyển xử lý chính: same=55 other=Ủy ban MTTQ Việt Nam Phường Thục Phán/Ủy ban MTTQ Việt Nam Phường Nùng Trí Cao/Ủy ban MTTQ Việt Nam Phường Tân Giang/Ủy ban MTTQ Việt Nam Xã Hòa An |
| LN_234 | **PASS** | Chuyển xử lý chính: same=55 other=HĐND Phường Thục Phán/HĐND Phường Nùng Trí Cao/HĐND Phường Tân Giang/HĐND Xã Hòa An |
| LN_235 | **PASS** | Chuyển xử lý chính: same=55 other=UBND Phường Thục Phán/UBND Phường Nùng Trí Cao/UBND Phường Tân Giang/UBND Xã Hòa An |
| LN_236 | **PASS** | ĐO: modal MTTQ «Chuyển xử lý chính» KHÔNG thấy HĐND/UBND xã khác trong option (chỉ MTTQ/cùng loại hoặc không picker) |
| LN_198 | **PASS** | Chuyển «Ủy ban MTTQ Việt Nam Xã Đình Phong» → «HĐND Xã Đình Phong»; listHasUnit≈false |
| LN_209 | **FAIL** | Sau chuyển: Hạn=«—» (trước=«—») empty=true |
| E2E_BAN_TINH | **PASS** | Ban tỉnh thấy KN-20260918-869D89C9 step=Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn; MTTQ tỉnh 404 (đúng khi còn Ban) |

## Đọc nhanh cho QA

- **L-23 (STT 14) đóng:** LN_233 · LN_234 · LN_235 đều **PASS** — đã gỡ khỏi `BUG-LIST.md`
- **L-22/L-24 (Ban đầu + MTTQ chặn):** LN_239/240/241/245/246 PASS
- **FAIL còn:** `LN_209` = **L-19** (mất Hạn sau chuyển) — lỗi cũ trên sổ, không phát sinh từ fix L-23
- **Probe đã sửa:** chỉ bấm đúng «Chuyển xử lý chính», không click lịch sử