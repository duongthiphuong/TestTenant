# Tổng hợp CCU payment Cong Đức — product-QC · 2026-12-01

**Nhãn:** OBSERVATION — không chấm SLA.  
**Phạm vi:** chuyển khoản online (tạo QR / QR→Pay). **Không** tiền mặt/quầy.

## Dấu vân tay

| Hạng mục | Giá trị |
|---|---|
| Product | `https://congduc-qc.qchub.vn` · env `product-qc` |
| Sandbox | `https://vietinbank-simulator.ddns.me` · Client **Công Đức QC** |
| Penny | `https://penny.qchub.vn` |
| Alias | `host_admin_qc` / `vtb_sim_admin` |
| Prefix | `QA-AUTOTEST-PAY-CCU` |
| Tooling | `projects/CongDuc/automation/ccu-payment` |

Lượt INVALIDATED (không trích số): `ccu-pay-02-ck-truc-tiep-2026-12-01T08-57-19`.

---

## 1. Smoke (VU=3 × 3 rounds) — kiểm tool

| Scenario | byOutcome (gộp) | RESULT |
|---|---|---|
| 01 tạo QR | OK×9 | `…T10-08-25` |
| 02 CK thẳng | UNVERIFIED + FAIL_SYSTEM | `…T10-09-06` |
| 02b Unmatched | FAIL_SYSTEM×9 | `…T10-09-36` |
| 03 QR→Pay | (smoke cũ còn L3 UNVERIFIED) | `…T10-10-58` |

---

## 2. Ramp tìm mức trần

Profile: bậc **10 → 20 → 30 → 50 → 80** · 3 rounds · rest 60s. Host generator CPU peak ~100%.

### 2.1 Scenario 01 — chỉ tạo QR

Chi tiết: `ccu-pay-01-qr-cong-duc-2026-12-01T10-27-23/`

| VU | n | OK | errorRate | median | HTTP 502 |
|---:|---:|---:|---:|---:|---:|
| 10 | 30 | 23 | 23.3% | 2439ms | 6 |
| 20 | 60 | 50 | 16.7% | 770ms | 5 |
| 30 | 90 | 67 | 25.6% | 958ms | 18 |
| 50 | 150 | 129 | 14.0% | 1505ms | 14 |
| 80 | 240 | 180 | 25.0% | 3852ms | 43 |

**Trần quan sát 01:** khoảng **VU 50–80** (trễ + 502 tăng rõ; round giữa có median ~10s).

### 2.2 Scenario 03 — QR→Pay (không bắt chứng minh tiền vào)

Thành công = create QR + Pay OK (bỏ Penny/L3). Chi tiết: `ccu-pay-03-qr-roi-thanh-toan-2026-12-01T11-06-58/`  
Browser tối đa 10 context — VU>10 xếp hàng worker.

| VU | n | OK | errorRate | median | Lỗi chính |
|---:|---:|---:|---:|---:|---|
| 10 | 30 | 15 | 50% | 18515ms | Nửa Pay OK; nửa không resolve custCode / 502 |
| 20 | 60 | 0 | 100% | 20206ms | Create 200 nhưng **thiếu QR** → không Pay |
| 30…80 | … | 0 | 100% | ~20s | như VU20 |

**Trần quan sát 03:** khoảng **VU 10 → 20** (từ 20 trở lên 0% OK). Gãy sớm hơn 01 vì cần QR đủ để Pay.

---

## 3. Kết luận ngắn

| Luồng | Trần quan sát (OBSERVATION) |
|---|---|
| 01 tạo QR | **50–80** |
| 03 QR→Pay | **10–20** |

Không gán đạt/fail — không SLA trong spec. Không log bug trong báo cáo này (`H-02`).  
Cleanup: QR hết hạn UI ~15 phút; không commit secret.
