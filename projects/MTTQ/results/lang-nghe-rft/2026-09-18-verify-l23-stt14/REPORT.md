# Verify L-23 / Excel STT 14 — 2026-09-18

| | |
|---|---|
| URL | `https://ubmattran-caobang.ddns.net` |
| Thời điểm | 2026-09-18T10:26:31.779Z |
| Mark | `QA-AUTOTEST-V14-1789727190632` |
| Excel | STT 14 · ready for test · xã↔xã cùng loại |
| Bug | **L-23** |
| Case gốc | LN_234 (HĐND) · LN_235 (UBND) |
| Chứng nhân | LN_242 → **PASS** |
| **Kết luận** | **REOPEN** — Case gốc vẫn FAIL |
| Cleanup | 1/1 HS |

## Kết quả từng case

| ID | KQ | Số lần | Ghi chú |
|---|---|---|---|
| LN_242 | **PASS** | 1 | Ban+MTTQ admin login. banOk=true mttqOk=true |
| LN_233 | **PASS** | 3 | #1:PASS Chuyển xử lý chính: same=55 other=Ủy ban MTTQ Việt Nam Phường Thục Phán/Ủy ban MTTQ Việt Nam Phường Nùng Trí Cao/Ủy ban MTTQ Việt Nam Phường Tân Giang/Ủy ban MTTQ Việt Nam Xã Hòa An · Ban dân chủ giám sát và phản biện xã hội MTTQ xã/phường — chuyển MTTQ xã/phường Ban dân  |
| LN_234 | **PASS** | 3 | #1:PASS Chuyển xử lý chính: same=55 other=HĐND Phường Thục Phán/HĐND Phường Nùng Trí Cao/HĐND Phường Tân Giang/HĐND Xã Hòa An · Ban dân chủ giám sát và phản biện xã hội MTTQ xã/phường — chuyển MTTQ xã/phường Ban dân chủ MTTQ Xã Đình Phong → Ủy ban MTTQ Việt Nam Xã Đình Phong 14:3 |
| LN_235 | **FAIL** | 1 | #1:FAIL Có nút chuyển nhưng không picker xã. Ban dân chủ giám sát và phản biện xã hội MTTQ xã/phường — chuyển MTTQ xã/phường Ban dân chủ MTTQ Xã Đình Phong → Ủy ban MTTQ Việt Nam Xã Đình Phong 11:57:42 17/9/2026 · admin: same=0 other= · MTTQ xã/phường — chuyển HĐND xã/phường Ủy b |

## Attempts chi tiết

### LN_233
- Lần 1: **PASS** — Chuyển xử lý chính: same=55 other=Ủy ban MTTQ Việt Nam Phường Thục Phán|Ủy ban MTTQ Việt Nam Phường Nùng Trí Cao|Ủy ban MTTQ Việt Nam Phường Tân Giang|Ủy ban MTTQ Việt Nam Xã Hòa An · Ban dân chủ giám sát và phản biện xã hội MTTQ xã/phường — chuyển MTTQ xã/phường Ban dân chủ MTTQ Xã Đình Phong → Ủy 
- Lần 2: **PASS** — Chuyển xử lý chính: same=55 other=Ủy ban MTTQ Việt Nam Phường Thục Phán|Ủy ban MTTQ Việt Nam Phường Nùng Trí Cao|Ủy ban MTTQ Việt Nam Phường Tân Giang|Ủy ban MTTQ Việt Nam Xã Hòa An · Ban dân chủ giám sát và phản biện xã hội MTTQ xã/phường — chuyển MTTQ xã/phường Ban dân chủ MTTQ Xã Đình Phong → Ủy 
- Lần 3: **PASS** — Chuyển xử lý chính: same=55 other=Ủy ban MTTQ Việt Nam Phường Thục Phán|Ủy ban MTTQ Việt Nam Phường Nùng Trí Cao|Ủy ban MTTQ Việt Nam Phường Tân Giang|Ủy ban MTTQ Việt Nam Xã Hòa An · Ban dân chủ giám sát và phản biện xã hội MTTQ xã/phường — chuyển MTTQ xã/phường Ban dân chủ MTTQ Xã Đình Phong → Ủy 

### LN_234
- Lần 1: **PASS** — Chuyển xử lý chính: same=55 other=HĐND Phường Thục Phán|HĐND Phường Nùng Trí Cao|HĐND Phường Tân Giang|HĐND Xã Hòa An · Ban dân chủ giám sát và phản biện xã hội MTTQ xã/phường — chuyển MTTQ xã/phường Ban dân chủ MTTQ Xã Đình Phong → Ủy ban MTTQ Việt Nam Xã Đình Phong 14:36:06 17/9/2026 · QA-AUTOTEST
- Lần 2: **PASS** — Chuyển xử lý chính: same=55 other=HĐND Phường Thục Phán|HĐND Phường Nùng Trí Cao|HĐND Phường Tân Giang|HĐND Xã Hòa An · Ban dân chủ giám sát và phản biện xã hội MTTQ xã/phường — chuyển MTTQ xã/phường Ban dân chủ MTTQ Xã Đình Phong → Ủy ban MTTQ Việt Nam Xã Đình Phong 14:36:06 17/9/2026 · QA-AUTOTEST
- Lần 3: **PASS** — Chuyển xử lý chính: same=55 other=HĐND Phường Thục Phán|HĐND Phường Nùng Trí Cao|HĐND Phường Tân Giang|HĐND Xã Hòa An · Ban dân chủ giám sát và phản biện xã hội MTTQ xã/phường — chuyển MTTQ xã/phường Ban dân chủ MTTQ Xã Đình Phong → Ủy ban MTTQ Việt Nam Xã Đình Phong 14:36:06 17/9/2026 · QA-AUTOTEST

### LN_235
- Lần 1: **FAIL** — Có nút chuyển nhưng không picker xã. Ban dân chủ giám sát và phản biện xã hội MTTQ xã/phường — chuyển MTTQ xã/phường Ban dân chủ MTTQ Xã Đình Phong → Ủy ban MTTQ Việt Nam Xã Đình Phong 11:57:42 17/9/2026 · admin: same=0 other= · MTTQ xã/phường — chuyển HĐND xã/phường Ủy ban MTTQ Việt Nam Xã Đình Pho

## REOPEN — so với lần trước

| Lần | LN_233 MTTQ | LN_234 HĐND | LN_235 UBND |
|---|---|---|---|
| 16/09 | PASS | FAIL (picker ra MTTQ) | FAIL (picker ra HĐND) |
| 18/09 sáng | PASS | PASS (HĐND↔HĐND) | FAIL (không picker) |
| **18/09 verify này** | **PASS 3/3** | **PASS 3/3** (HĐND↔HĐND) | **FAIL** |

**Đổi triệu chứng UBND:** trước (16/09) có dropdown nhưng sai loại → nay không vào được modal «Chuyển xử lý chính» với picker xã cùng loại. Ảnh `LN235-a1-*`: click trúng dòng lịch sử / HS khác (vd `KN-20260917-5A8F678C` bước Công khai), không phải modal chuyển Đơn vị chính như HĐND (`LN234-a1-Chuyển_xử_lý_chính.png` — có dropdown + option HĐND).

**HS seed verify:** `KN-20260918-44617B08` (sau Ban→MTTQ, holding = MTTQ Xã Đình Phong) · đã DELETE cleanup 204.

Giữ **L-23** trên `BUG-LIST-lang-nghe.md`. Không chạy regression (chưa VERIFIED). Không đóng bug.