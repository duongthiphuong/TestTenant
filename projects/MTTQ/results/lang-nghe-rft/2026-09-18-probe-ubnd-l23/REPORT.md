# Đối chứng UBND L-23 — sau khi QA tay thấy UBND xã khác

| | |
|---|---|
| URL | `https://ubmattran-caobang.ddns.net` |
| Tài khoản | `QA-AT-ubnd-xa-a` |
| Nút đúng | **Chuyển xử lý chính** (không click dòng lịch sử) |
| HS đo | `KN-20260917-35F3BEB7` · holding UBND Xã Đình Phong · bước «UBND xã tiếp nhận xử lý» |
| Kết luận | **PASS 3/3** — dropdown Đơn vị chính = UBND xã/phường khác (~55), **0** option sai loại |

## Vì sao verify trước ghi FAIL

Script cũ:
1. Seed HS còn ở **MTTQ** → UBND không giữ HS đó.
2. Fallback sang HS `KN-20260917-5A8F678C` (bước Công khai) — **không có** nút «Chuyển xử lý chính».
3. Click mọi nút chứa chữ «chuyển» → mở **lịch sử bước**, không phải modal chuyển.

→ **Automation Issue**, không phải bug sản phẩm. QA tay đúng.

## Attempts

| Lần | KQ | same UBND | wrong |
|---|---|---|---|
| 1 | PASS | 55 | 0 |
| 2 | PASS | 55 | 0 |
| 3 | PASS | 55 | 0 |

Mẫu: UBND Phường Thục Phán · Nùng Trí Cao · Tân Giang · Xã Hòa An…

Bằng chứng: `evidence/02-modal.png` · `RESULT.json` · `ATTEMPTS.json`
