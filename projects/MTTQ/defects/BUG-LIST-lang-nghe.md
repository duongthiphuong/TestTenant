# Bug Lắng nghe dân nói — còn lỗi

**Hệ:** https://ubmattran-caobang.ddns.net (Web UAT)  
**Nguồn:** Excel chỉnh sửa = **ready for test** mà trên UAT chưa có / sai → **tính bug** (chốt QA 16/09/2026)  
**Đo gần nhất:** regression STT 14/15 `results/lang-nghe-rft/2026-09-16-regression-stt14-15/REPORT.md`  
**Chưa tạo ticket ADO.**

Đã vá thì xóa mục tương ứng khỏi file này.

---

## Bộ vừa bảo Dev fix (L-22 · L-23 · L-24) — kết luận 16/09

| Mã | Kết luận | Ghi chú ngắn |
|---|---|---|
| **L-22** | **ĐÃ FIX** — gỡ sổ | HS còn Ban → MTTQ 404, không phân loại |
| **L-24** | **ĐÃ FIX** — gỡ sổ | Ban xã + Ban tỉnh nhận HS đầu luồng |
| **L-23** | **CHƯA XONG** — còn trên sổ | MTTQ↔MTTQ OK; **HĐND/UBND** danh sách đơn vị **sai loại** |

Chi tiết bug còn sót trong bộ này → mục **L-23** ngay dưới.  
Bằng chứng: `results/lang-nghe-rft/2026-09-16-verify-l22-l24/` · `…/2026-09-16-regression-stt14-15/`

---

## L-23 — Chuyển xã ↔ xã: HĐND / UBND danh sách sai loại *(còn sót trong bộ vừa fix)*

| | |
|---|---|
| **Mức độ** | Cao |
| **Module** | Chuyển xử lý chính — picker Đơn vị chính |
| **Excel** | STT 14 (ready for test) |
| **Case FAIL** | `LN_234` (HĐND) · `LN_235` (UBND) |
| **Case đã OK** | `LN_233` (MTTQ) — nhánh MTTQ **đã fix** |
| **Lần đo** | Verify + regression 16/09 |

**Ở đâu:** Quản trị → chi tiết HS (sau Ban đã **Gửi MTTQ phân loại**) → **Chuyển xử lý chính** → dropdown **Đơn vị chính**.

**Các bước tái hiện:**
1. Tạo HS cấp xã (vd Xã Đình Phong).
2. Ban DC xã → Tiếp nhận (nếu có) → **Gửi MTTQ phân loại**.
3. Login HĐND xã hoặc UBND xã → mở HS.
4. Bấm **Chuyển xử lý chính** → mở danh sách **Đơn vị chính**.

**Mong muốn:**

| Vai đang giữ | Danh sách phải là |
|---|---|
| MTTQ xã A | MTTQ xã/phường khác |
| HĐND xã A | **HĐND** xã/phường khác |
| UBND xã A | **UBND** xã/phường khác |

**Thực tế (regression 16/09):**

| Case | Vai | Kết quả | Option thực tế |
|---|---|---|---|
| `LN_233` | MTTQ | **PASS** | MTTQ xã/phường khác (đúng) |
| `LN_234` | HĐND | **FAIL** | Hiện **Ủy ban MTTQ** xã khác — sai |
| `LN_235` | UBND | **FAIL** | Hiện **HĐND** xã khác — sai |

Ví dụ đo được:
- HĐND thấy: `Ủy ban MTTQ Việt Nam Phường Thục Phán`, `… Xã Hòa An`…
- UBND thấy: `HĐND Phường Thục Phán`, `HĐND Xã Hòa An`…

**Bằng chứng:** `results/lang-nghe-rft/2026-09-16-regression-stt14-15/REPORT.md` · `results.json` (LN_234 / LN_235)

**Cần Dev sửa tiếp:** filter danh sách Đơn vị chính theo **cùng loại** với đơn vị đang giữ (HĐND→HĐND, UBND→UBND). Nhánh MTTQ không cần sửa lại.

---

## Danh sách nhanh — bug khác còn mở (không thuộc bộ vừa bảo fix)

| Mã | Tóm tắt | Excel | Case |
|---|---|---|---|
| **L-18** | Hoàn thành rồi vẫn «đang xử lý» | STT 11 | `LN_197` |
| **L-19** | Chuyển đơn vị xong mất **Hạn xử lý** | STT 11/14 | `LN_209` · `LN_237` |
| **L-21** | Đổi đối tượng profile không lên form gửi | STT 8 | `LN_223` |

~~L-20~~ không bug — `not-a-bug.md` / D-RFT-92.

### L-18 — Hoàn thành rồi vẫn «đang xử lý»
Chi tiết HS → Trả kết quả / Hoàn thành. Sau xong vẫn nhãn «đang xử lý». HS mẫu `KN-20260915-BB38EFA5`. Chưa recheck 16/09.

### L-19 — Chuyển đơn vị xong mất hạn xử lý
Sau chuyển MTTQ→HĐND (16/09), Hạn = `—`. Case `LN_209`. Lỗi cũ, không phát sinh từ fix L-22/L-24. Ảnh: `…/2026-09-16-regression-stt14-15/evidence/LN198-after.png`.

### L-21 — Đổi đối tượng profile không lên form gửi
Profile dân đổi đối tượng → form gửi vẫn trống. Case `LN_223`.

---

## Đã gỡ trong bộ vừa fix

| Mã | Nội dung | Ngày VERIFIED |
|---|---|---|
| ~~L-22~~ | MTTQ phân loại khi HS còn ở Ban | 16/09 |
| ~~L-24~~ | Ban chưa có hàng đợi đầu luồng (xã + tỉnh) | 16/09 |
