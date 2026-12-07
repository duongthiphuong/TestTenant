# Báo cáo CCU payment Công Đức — product-QC · 2026-12-07

**Nhãn:** OBSERVATION — không chấm SLA / không PASS-FAIL tải.  
**Ngưỡng dừng tìm trần:** errorRate ≥ **1%**.  
**Cửa sổ tải đã duyệt:** 15:30–23:59+07 ngày 2026-12-07.  
**Tooling:** `projects/CongDuc/automation/ccu-payment` (+ `find-ccu-ceiling.cjs`).  
**Đo lại (tối 07/12):** `02` · `02b` · `03` · `03b` · smoke — **`01` không đo lại** (giữ số buổi chiều).  
**Điều kiện Pay:** `03` / `03b` với **auto-pay BẬT**.

---

## 1. Dấu vân tay môi trường

| Hạng mục | Giá trị |
|---|---|
| Product | `https://congduc-qc.qchub.vn` · env `product-qc` (**không** prod) |
| Entry | `/tiep-nhan-cong-duc` · API `POST …/confirm-transfer` |
| Sandbox | `https://vietinbank-simulator.qchub.vn` |
| Client | **Client mặc định** · id `7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70` |
| Penny | `https://penny.qchub.vn` |
| Alias | `host_admin_qc` / `vtb_sim_admin` |
| Prefix dữ liệu | `QA-AUTOTEST-PAY-CCU` |
| STK nhận (config) | `116002680669` |

---

## 2. Nghiệp vụ + auto-pay

Ngoài đời: tạo QR → người tự CK NH → Penny/NH báo về → hệ cập nhật đã thanh toán.  
QC: sandbox giả NH.

| ID | Đo gì | Auto-pay? |
|---|---|---|
| `01` | Nhiều luồng **tạo QR** | Không liên quan |
| `02` / `02b` | CK thẳng Balance (khớp / Unmatched) | Không liên quan |
| `03` | QR → chờ thanh toán | **Phải BẬT** (mặc định script) |
| `03b` | Hai lần thanh toán cùng 1 bill | **BẬT**: lần 1 = auto-pay; lần 2 = Pay tay; đếm dòng TX = 1 |
| Smoke A1–A4 | Chức năng tối thiểu | A1–A2 tắt · A3 bật · restore |

---

## 3. Trần quan sát (đo lại · dừng ≥1%)

| Scenario | Trần OK (&lt;1%) | Gãy tại VU | Ghi chú |
|---|---:|---:|---|
| `01-qr-cong-duc` | **≥ 600** | chưa | *Không đo lại tối nay* — số buổi chiều |
| `02-ck-truc-tiep` | **1** | **2** | 25% lỗi · `Balance submit không về Transactions` |
| `02b-ck-unmatched` | **1** | **2** | 25% lỗi · cùng họ Balance→Tx |
| `03-qr-roi-thanh-toan` | **5** | **6** | Auto-pay ON · VU6 TIMEOUT 16.7% |
| `03b-double-pay` | không ramp | — | Auto-pay ON · 1/2 round **thu trùng 2 dòng** |
| Smoke A1–A4 | — | — | A1–A3 OK · A4 UNVERIFIED · restore OK |

---

## 4. Chi tiết

### 4.1 `01` — Tạo QR *(giữ số buổi chiều, không đo lại)*

- Ramp/ceiling tới VU **600**: 0% lỗi, đủ `qrImageBase64`.
- User dừng trước khi tìm điểm gãy 1%.

### 4.2 `02` — CK thẳng (L1+L2; L3 chưa auto)

- Đo lại: VU=1 → 2/2 OK; VU=2 → 3/4 OK · **25%** → dừng.
- Trần: **1**.

### 4.3 `02b` — CK Unmatched

- Đo lại: VU=1 → 2/2 OK; VU=2 → 3/4 OK · **25%** → dừng.
- Trần: **1**.

### 4.4 `03` — QR → thanh toán (**auto-pay BẬT**)

- Script mặc định bật auto-pay + restore sau run.
- Đo lại ceiling 1…15: VU1–5 **0% lỗi**; VU6 **16.7% TIMEOUT**.
- Trần: **5** · gãy **6**.
- *(Lượt Pay tay sớm trong ngày = sai điều kiện — không dùng.)*

### 4.5 `03b` — Double-pay (**auto-pay BẬT**)

- Lần 1 = auto-pay; lần 2 = Pay tay cùng `custCode`; assert `txRowCount == 1`.
- VU=1 · 2 rounds: **1 OK + 1 FAIL** (thu trùng 2 dòng TX) — `9PNA002CGL070022818`.
- Không ramp (chỉ VU0).

### 4.6 Smoke A1–A4 (đo lại)

| Case | outcome |
|---|---|
| A1 Tạo lệnh (auto-pay tắt) | OK |
| A2 Pay tay đúng bill | OK |
| A3 Happy auto-pay | OK |
| A4 CK thẳng Balance | UNVERIFIED |
| Restore auto-pay | OK |

---

## 5. Cleanup

- Prefix `QA-AUTOTEST-PAY-CCU`; bill/QR để hết hạn UI ~15 phút.
- Auto-pay restore sau các phiên có đổi Settings.
- Không commit credential.

---

## 6. Kết luận OBSERVATION

| Luồng | Kết quả |
|---|---|
| Tạo QR (`01`) | ≥ **600 VU** (chưa gãy; không đo lại tối) |
| QR→settle (`03`, auto-pay ON) | Trần **5**; gãy **6** |
| CK thẳng (`02`/`02b`) | Trần **1**; gãy **2** |
| Double-pay (`03b`, auto-pay ON) | 50% round thu trùng (2 dòng TX) |
| Smoke | A1–A3 OK; A4 UNVERIFIED |

**Không** chấm SLA. **Không** log bug ADO từ báo cáo này (`H-02`).

---

## 7. Lưu trữ

- Chỉ giữ báo cáo này: `BAO-CAO-CCU-PAY-2026-12-07.md`.
- Artifact `ccu-pay-*` / `ccu-ceiling-*` / `_remeasure-*` ngày 07/12 đã dọn sau khi gom số.
