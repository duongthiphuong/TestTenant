# Regression RFT Phuong VERIFIED — 2026-12-16

- **Env:** `https://congduclangson.ddns.net/denkycung`
- **QA chọn:** **tất cả** (vòng 1+2)
- **Scope:** #9193 #9217 #9218 #9220 #9223 #9224 #9227 #9250
- **Chạy:** `regression-verified-14.mjs` · đối chứng 2 FAIL: `recheck-2fail.mjs`

## Tổng hợp sau phân loại (`E-05`)

| ID | Vòng | Status lần 1 | Phân loại | Kết luận sản phẩm |
|---|---|---|---|---|
| REG-9193-detail-img | 1 | PASS | — | OK |
| REG-9217-col-after-quy | 1 | PASS | — | OK |
| REG-9218-default-after-reload | 1 | FAIL | **Automation Issue** | Case tự đổi Quý rồi reload — không phải đo mặc định. **Fresh load** = Quý IV / 2026 → **PASS** |
| REG-9220-pager-pagesize | 1 | PASS | — | OK |
| REG-9224-loc-click | 1 | FAIL | **Automation Issue** | Regex `/^Lọc$/` trượt chữ ` Lọc` (có space). Probe lại `/Admin/TinTuc` → **có nút Lọc** |
| REG-9223-create-ok | 1 | PASS | — | OK (không EN) |
| REG-9227-home-map | 1 | PASS | — | OK |
| REG-9250-validation-clean | 1 | BLOCKED | Data/captcha | Không chặn đóng — case gốc đã VERIFIED 3/3 |
| REG-V2-* | 2 | PASS ×4 | — | OK |

**Regression sản phẩm: sạch** (0 FAIL thật sau loại dụng cụ).

## Đóng ticket

Được phép đóng ADO (Done) các WI VERIFIED + regression sạch:

`#9193` · `#9217` · `#9218` · `#9220` · `#9223` · `#9224` · `#9227` · `#9250`

**Không đóng:** `#9216` REOPEN · BLOCKED `#9195` `#9196` `#9222` `#9238` `#9246`
