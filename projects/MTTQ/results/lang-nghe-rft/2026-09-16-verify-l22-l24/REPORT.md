# Verify L-22 · L-23 · L-24 — 2026-09-16-verify-l22-l24

| | |
|---|---|
| URL | `https://ubmattran-caobang.ddns.net` |
| Batch 1 (L-22/L-24 + chứng nhân) | 2026-09-16T09:57:32.761Z · mark `QA-AUTOTEST-VERIFY-1789552652761` |
| Batch 2 (L-23 sau Ban→MTTQ) | 2026-09-16T10:07:07.843Z · HS `KN-20260916-60766D01` |
| Chứng nhân | LN_242 → **PASS** (Ban + MTTQ vào admin được) |
| Cleanup | OK (6 HS batch 1) |

## Kết luận từng bug

| Bug | Overall | Chi tiết |
|---|---|---|
| **L-22** | **VERIFIED** | LN_241 · LN_246 — PASS 3/3 |
| **L-24** | **VERIFIED** | LN_240 · LN_245 · LN_246 — PASS 3/3 |
| **L-23** | **PARTIAL** | LN_233 **PASS** · LN_234 **PASS** (yếu) · LN_235 **FAIL** |

## L-22 / L-24 — VERIFIED (batch 1)

### LN_242 chứng nhân → PASS
Ban + MTTQ đều vào admin được (2 queue / 2 vai).

### LN_245 → VERIFIED (3/3)
Ban mở được HS CreateManual cấp xã Đình Phong; holding = Ban DC Xã Đình Phong.

### LN_240 → VERIFIED (3/3)
Ban có nút **Tiếp nhận** / **Gửi MTTQ phân loại**; bước hiện tại = Ban tiếp nhận.

### LN_246 → VERIFIED (3/3)
Ban detail=200 api≥1 · MTTQ detail=**404** api=0 (HS còn ở Ban).

### LN_241 → VERIFIED (3/3)
MTTQ **không** mở được HS đang ở Ban (404) — không phân loại khi chưa qua Ban.

## L-23 — PARTIAL (batch 2 · `L23-final.json`)

Điều kiện đo: Ban **Gửi MTTQ phân loại** trước, rồi từng vai mở HS và bấm **Chuyển xử lý chính**.

| Case | Vai | Kết quả | Bằng chứng ngắn |
|---|---|---|---|
| LN_233 | MTTQ xã | **PASS** | Modal «Chuyển xử lý chính» · Đơn vị chính = MTTQ xã/phường khác (vd Phường Thục Phán, Xã Hòa An…) · ~55 option |
| LN_234 | HĐND | **PASS** (yếu) | Có nút + danh sách đơn vị; option nhìn thấy chủ yếu MTTQ xã khác — chưa chứng minh HĐND↔HĐND cùng loại chặt |
| LN_235 | UBND | **FAIL** | Option trong modal là **HĐND** xã khác (Hòa An, Nam Tuấn…) — **chưa** UBND↔UBND cùng loại |

→ MTTQ nhánh STT 14 đã có chức năng. UBND (và HĐND nếu BA yêu cầu cùng loại) **còn mở** → giữ **L-23** trên sổ.

## Đề xuất scope regression (chờ QA duyệt — H-03)

```
========================================
ĐỀ XUẤT SCOPE REGRESSION — L-22 / L-24 (VERIFIED) + L-23 (PARTIAL)
========================================
Đã VERIFIED: L-22 (LN_241, LN_246) · L-24 (LN_240, LN_245, LN_246) — PASS 3/3
Còn mở:      L-23 nhánh UBND (LN_235)

VÒNG 1 — cùng STT 14/15 (~15–20 phút)
  LN_239  Dân gửi → vào hàng Ban          ← cạnh L-24
  LN_242  Ban vs MTTQ 2 queue             ← chứng nhân đã PASS, regression giữ
  LN_236  Chuyển khác loại bị chặn        ← cạnh L-23
  LN_233  MTTQ chuyển xã↔xã (smoke)       ← đã PASS verify, khóa regression

VÒNG 2 — chuyển đơn vị / hạn (~15 phút)
  LN_198  Chuyển đơn vị 3 màn khớp
  LN_209  Hạn xử lý sau chuyển            ← L-19 còn mở trên sổ

VÒNG 3 — E2E cấp
  E2E Ban xã + Ban tỉnh (nếu có TC dân tỉnh)
========================================
```

QA chọn: `vòng 1` / `vòng 1+2` / `tất cả` / `bỏ qua` — **chưa chạy regression**.
