# Tổng hợp CCU payment Công Đức — bàn tiếp nhận · product-QC · 2026-12-04

**Nhãn:** OBSERVATION — không chấm SLA.  
**Phạm vi:** chuyển khoản online qua **`/tiep-nhan-cong-duc`** (`POST …/confirm-transfer`). Không tiền mặt/quầy Cash.  
**Cửa sổ tải config:** mở từ 11:00+07 (chạy sớm hơn lịch 16:00 theo lệnh execute full); hết 23:59+07 cùng ngày.

## Dấu vân tay

| Hạng mục | Giá trị |
|---|---|
| Product | `https://congduc-qc.qchub.vn` · env `product-qc` |
| Entry | `/tiep-nhan-cong-duc` · API `POST /tiep-nhan-cong-duc/confirm-transfer` |
| Sandbox | `https://vietinbank-simulator.qchub.vn` |
| Client | **Client mặc định** · id `7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70` |
| Penny | `https://penny.qchub.vn` |
| STK nhận | `116002680669` |
| Alias | `host_admin_qc` / `vtb_sim_admin` |
| Prefix | `QA-AUTOTEST-PAY-CCU` |
| Tooling | `projects/CongDuc/automation/ccu-payment` (v3 reception-api) |

## 0. Smoke chức năng (A1–A4)

Chi tiết: `ccu-pay-smoke-functional-tiep-nhan-2026-12-04T04-03-16/`

| Case | outcome | Ghi chú |
|---|---|---|
| A1 Tạo lệnh (auto-pay tắt) | OK | Có intent + QR |
| A2 Pay tay đúng bill | OK | custCode correlate |
| A3 Happy auto-pay | OK | Thấy custCode trên Transactions ~5s |
| A4 CK thẳng Balance | UNVERIFIED | Balance submit OK; L1 marker / L3 product chưa đủ |
| Restore auto-pay | OK | Trả về trạng thái trước phiên |

## 1. CCU smoke

| Scenario | byOutcome (gộp) | RESULT |
|---|---|---|
| 01 confirm-transfer | OK×9 | `ccu-pay-01-qr-cong-duc-2026-12-04T04-04-02` |
| 03 QR→Pay | OK×6 · FAIL_SYSTEM×3 | `ccu-pay-03-qr-roi-thanh-toan-2026-12-04T04-19-56` |

Fail 03 smoke: `status=200 intent=true id=true **qr=false**` (không đủ ảnh QR để Pay).

## 2. Ramp tìm mức trần (OBSERVATION)

### 2.1 Scenario 01 — confirm-transfer (tạo QR bàn tiếp nhận)

Chi tiết: `ccu-pay-01-qr-cong-duc-2026-12-04T04-04-24/` · hold 180s · 3 rounds  
Host generator CPU peak **94.4%** (cảnh báo >80%).

| VU | n | OK | errorRate | median | Lỗi chính |
|---:|---:|---:|---:|---:|---|
| 10 | 30 | 13 | 56.7% | 403ms | HTTP 200 nhưng **thiếu qrImageBase64** |
| 20 | 60 | 28 | 53.3% | 578ms | như trên |
| 30 | 90 | 21 | 76.7% | ~500ms | như trên |
| 50 | 150 | 30 | 80.0% | ~600–1000ms | như trên |
| 80 | 240 | 45 | 81.3% | ~470–1085ms | như trên |

**Trần quan sát 01 (bàn tiếp nhận):** ngay từ **VU≥10** đã >50% thiếu QR; tỷ lệ OK giảm dần khi tăng VU. Smoke VU=3 vẫn 100% OK — điểm gãy xuất hiện sớm hơn luồng public `/cong-duc-online/create` (01/12).  
Mọi fail quan sát được vẫn `status=200` + có `intentId`/`id` — **lập phiếu được nhưng không trả QR** dưới đồng thời.

### 2.2 Scenario 03 — QR→Pay (ceilingMode=payOnly)

Smoke: `…T04-19-56`. Ramp (hold 60s, 2 rounds): `ccu-pay-03-qr-roi-thanh-toan-2026-12-04T04-20-49/`

| VU | n (gộp) | OK | errorRate | Ghi chú |
|---:|---:|---:|---:|---|
| 10 | 20 | 4 | 80% | Thiếu QR + một phần FAIL_TOOL resolve custCode |
| 20 | 40 | 2 | 95% | gần như không Pay được |
| 30 | 60 | 6 | 90% | |
| 50 | 100 | 5 | 95% | browser worker xếp hàng (max 10 context) |
| 80 | 160 | 3 | 98% | |

**Trần quan sát 03:** dưới **VU 10** đã gãy mạnh (phụ thuộc QR đủ từ confirm-transfer + Pay UI).

## 3. Auto-pay

- Simulator mặc định: **Bật** (~3s) trên Client mặc định.
- Smoke A1–A2: tắt → Pay tay; A3: bật; cuối phiên **restore**.
- CCU 03: `autopay=false` (Pay tay qua worker).

## 4. Cleanup

- Không API xóa bill/QR — để hết hạn UI ~15 phút.
- Prefix `QA-AUTOTEST-PAY-CCU` liệt kê trong từng RESULT cleanup inventory.
- Không commit `account.md` / secret.

## 5. Kết luận ngắn

| Luồng | Trần quan sát (OBSERVATION) |
|---|---|
| 01 confirm-transfer (bàn tiếp nhận) | **Gãy sớm từ VU 10** — thiếu QR dưới concurrency |
| 03 QR→Pay | **< 10** (phụ thuộc QR từ 01) |

So với 01/12 (public create): bàn tiếp nhận nhạy hơn với đồng thời ở khâu trả `qrImageBase64`.  
Không gán đạt/fail SLA. Không log bug trong báo cáo này (`H-02`).
