# Báo cáo CCU payment Công Đức — product-QC · 2026-12-07

**Nhãn:** OBSERVATION — không chấm SLA / không PASS-FAIL tải.  
**Ngưỡng dừng tìm trần:** errorRate ≥ **1%**.  
**Cửa sổ tải đã duyệt:** 15:30–23:59+07 ngày 2026-12-07.  
**Tooling:** `projects/CongDuc/automation/ccu-payment` (+ `find-ccu-ceiling.cjs`).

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

## 2. Nghiệp vụ các kịch bản (hiểu nhanh)

Ngoài đời: hệ tạo QR/hóa đơn → người **tự chuyển** bằng app ngân hàng → NH/Penny báo về → hệ tự cập nhật đã thanh toán.  
Trên QC **không có NH thật** → sandbox giả NH (Pay / auto-pay).

| ID | Đo gì | Giải thích ngắn |
|---|---|---|
| `01` | Nhiều người cùng **tạo QR** | Chỉ lập phiếu + trả ảnh QR |
| `02` | **CK thẳng** STK (Balance) | Không qua QR; assert L1 Transactions + L2 Penny (L3 product chưa auto) |
| `02b` | CK thẳng **cố ý không khớp** | Kỳ vọng Unmatched |
| `03` | Tạo QR rồi **Pay đúng bill** | Giả «người ngoài đã trả» trên sandbox |
| `03b` | **Pay 2 lần cùng 1 bill** | Xem có thu trùng không (idempotent) — VU thấp, không ramp |
| Smoke A1–A4 | Chức năng tối thiểu trước/độc lập CCU | Tạo QR, Pay tay, auto-pay, CK thẳng |

`01` và `03` là **một hành trình** tách đoạn để đo CCU từng khâu.

---

## 3. Trần quan sát (errorRate ≥ 1% thì dừng)

| Scenario | Trần OK (&lt;1%) | Gãy tại VU | Ghi chú chính |
|---|---:|---:|---|
| `01-qr-cong-duc` | **≥ 600** | chưa (user dừng) | 0% lỗi; đủ `qrImageBase64` |
| `02-ck-truc-tiep` | **1** | **2** | Lỗi: `Balance submit không về Transactions` |
| `02b-ck-unmatched` | **1** | **2** | Cùng họ lỗi Balance→Tx; đã sửa marker `sandboxTxId` |
| `03-qr-roi-thanh-toan` | **1** | **2** | `FAIL_TOOL`: không thấy nút Thanh toán (UI sandbox đồng thời) |
| `03b-double-pay` | không ramp | — | Assert đếm Transactions: round1 =1 OK; round2 =**2 dòng (thu trùng)** |
| Smoke A1–A4 | — | — | A1–A3 OK · A4 UNVERIFIED · restore auto-pay OK |

---

## 4. Chi tiết theo kịch bản

### 4.1 `01` — Tạo QR bàn tiếp nhận

- Smoke / ramp 10→80: **0% lỗi**, đủ ảnh QR.
- Ceiling tiếp: 100→300 rồi 320→600, rounds=2: **mọi bậc 0% lỗi**.
- Latency tăng theo VU (median khoảng 0,7–2,7s ở bậc cao) nhưng vẫn OK + có QR.
- User dừng ở ~600 — **chưa tìm được điểm gãy 1%**.

### 4.2 `02` — CK thẳng (ceilingMode = L1+L2)

- L3 product thu **chưa auto** → không đếm vào errorRate CCU.
- VU=1: 2/2 OK. VU=2: ~25% lỗi → dừng.
- Lỗi điển hình: `Balance submit không về Transactions`.

### 4.3 `02b` — CK Unmatched

- Sửa marker L1/L2 dùng `sandboxTxId` (trước đó L1 miss → fail oan).
- VU=1: 2/2 OK (Unmatched). VU=2: 50% lỗi Balance→Tx → dừng.

### 4.4 `03` — QR rồi thanh toán

- VU=1: ổn. VU=2: ~50% `FAIL_TOOL` «không thấy nút Thanh toán».
- **Không** kết luận tạo QR hỏng (`01` vẫn chịu tải cao).
- Quan sát thủ công: nút **Thanh toán** nằm dưới kết quả vấn tin (cạnh ô Nội dung); dễ bị che/cuộn; bill đã auto-pay thì hết form Pay.
- Trần `03 = 1` là trần đoạn **Pay qua UI sandbox** dưới đồng thời (nghi tool/UI race), chưa đủ bằng chứng bug product.

### 4.5 `03b` — Double-pay

- Nghĩa: cùng 1 hóa đơn / 1 `custCode`, Pay **hai lần** — kỳ vọng Transactions chỉ **1 dòng**.
- Không ramp: script chỉ VU0 làm việc.
- Đã bổ sung `countTransactionRowsByMarker` (đếm `<tr>` chứa custCode trên sandbox Transactions).
- Chạy lại 2026-12-07 (VU=1 · 2 rounds · auto-pay tắt + restore):
  - Round 1: **OK** — `txRowCount=1`
  - Round 2: **FAIL_SYSTEM** — `Thu trùng: Transactions có 2 dòng cho cùng custCode` (`9PNA002CGL070021333`)
- Gộp: 1/2 OK · errorRate 50% — **quan sát được thu trùng** sau Pay×2 (OBSERVATION, chưa log bug).

### 4.6 Smoke chức năng A1–A4

| Case | outcome |
|---|---|
| A1 Tạo lệnh (auto-pay tắt) | OK |
| A2 Pay tay đúng bill | OK |
| A3 Happy auto-pay | OK |
| A4 CK thẳng Balance | UNVERIFIED |
| Restore auto-pay | OK |

---

## 5. Cleanup / inventory

- Không có API xóa bill/QR product → để hết hạn UI (~15 phút) / dò sandbox theo prefix.
- Prefix: `QA-AUTOTEST-PAY-CCU`.
- Auto-pay: các phiên có tắt đều **restore** sau run (smoke / 03b).
- Không commit `account.md` / secret.

---

## 6. Kết luận OBSERVATION

| Luồng | Trần / trạng thái quan sát |
|---|---|
| Tạo QR (`01`) | **≥ 600 VU** dưới ngưỡng 1% lỗi (chưa gãy; user dừng) |
| QR→Pay (`03`) | **1 VU**; ≥2 gãy (Pay UI sandbox) |
| CK thẳng (`02` / `02b`) | **1 VU**; ≥2 gãy (Balance→Transactions) |
| Double-pay (`03b`) | Có assert đếm dòng: 1/2 round OK, 1/2 **thu trùng 2 dòng** |
| Smoke A1–A4 | A1–A3 OK; A4 còn UNVERIFIED |

So với đợt 04/12 (bàn tiếp nhận thiếu QR sớm từ VU10): phiên **07/12** tạo QR ổn định hơn rõ.  
Đoạn Pay/CK qua UI sandbox vẫn yếu từ **VU ≥ 2**.

**Không** gán đạt/không đạt SLA.  
**Không** log bug Azure DevOps từ báo cáo này (cổng QA — `H-02`).

---

## 7. Lưu trữ

- **Chỉ giữ báo cáo này** (`BAO-CAO-CCU-PAY-2026-12-07.md`).
- Các thư mục `ccu-pay-*` / `ccu-ceiling-*` / probe UI ngày 2026-12-07 đã dọn sau khi gom số liệu vào đây.
