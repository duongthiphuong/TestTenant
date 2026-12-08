# Báo cáo CCU — Penny API (không simulator UI)
## Dự án Công Đức · Môi trường product-QC · Ngày 2026-12-08

| Mục | Nội dung |
|---|---|
| Scenario | `04-api-ccu-split` — full luồng API Penny |
| Luồng mỗi VU | OAuth → tạo HĐ (+**ảnh QR bắt buộc**) → vấn tin 1100 → báo có → GET **Paid** |
| Nguồn flow | `Docs/kiosk_simulator/FLOW-CCU-SPLIT.md` (Dev 2026-12-08) |
| Nhãn | **OBSERVATION** — không chấm SLA / không PASS-FAIL tải |
| Ngưỡng dừng | errorRate ≥ **1%** |
| Profile đo trần | spike (1-shot đồng thời) · rounds=1 |
| Tooling | `automation/ccu-payment` · `find-ccu-ceiling.cjs` |

> **Không** dùng kiosk simulator / sandbox UI trong scenario này — gọi thẳng Penny API cho sát case thật hơn (theo hướng Dev).

---

## 1. Dấu vân tay môi trường

| Hạng mục | Giá trị |
|---|---|
| Penny | `https://penny.qchub.vn` |
| Product (tham chiếu) | `https://congduc-qc.qchub.vn` · env `product-qc` (**không** prod) |
| OAuth | `client_id=congduc` · scope `Penny` · tenant header `X-Penny-External-Tenant=congduc_qc` |
| Kênh VietinBank | `providerId=9169` · `merchantId=9169` · `productId=900000` |
| STK nhận | `116002680669` |
| RSA (vai NH) | `.local/penny-api/keys/vtb-simulator-private.pem` |
| Prefix dữ liệu | `QA-AUTOTEST-PAY-CCU` |
| Thời điểm đo | 2026-12-08 · ~16:58–17:31 (+07) |
| Credential | chỉ trong `.local/penny-api/secrets.json` (gitignore) |

---

## 2. Luồng nghiệp vụ đã đo (1 giao dịch)

Khớp `FLOW-CCU-SPLIT.md` — đã double-check live:

| Bước | API | Kỳ vọng | Đã xác nhận |
|---:|---|---|---|
| 0 | `POST /connect/token` | access_token | ✓ |
| 1 | `POST /api/penny/v1/invoices` (`includeQrImage=true`) | Pending · VA · `qrPayload` · **`qrImageBase64`** | ✓ (PNG `iVBORw0KGgo…`) |
| 2 | `POST …/bill-inquiries` (RSA, msgType 1100) | `errorCode=00` | ✓ |
| 3 | `POST …/payment-notifications` (RSA) | `errorCode=00` | ✓ |
| 4 | `GET /api/penny/v1/invoices/{id}` | `status=Paid` | ✓ |

**OK script** = đủ 4 bước nghiệp vụ sau OAuth + có ảnh QR. Thiếu ảnh = FAIL.

Mỗi VU = **một phiên full** (tạo HĐ + thanh toán), chạy đồng thời — không tách riêng pha “chỉ tạo QR” / “chỉ thanh toán”.

---

## 3. Kết luận trần (quan sát)

| Mốc | Giá trị |
|---|---|
| Trần còn &lt; 1% lỗi | **VU = 1700** (1684/1700 · errorRate **0,94%**) |
| Điểm gãy (≥ 1%) | **VU = 1800** (1768/1800 · errorRate **1,78%**) |
| 0% lỗi liên tục (mốc nổi) | tới **VU = 1400** và **VU = 1600** (100%); **VU = 1000** = 1000/1000 |

> Từ ~VU 1500 bắt đầu lác đác `FAIL_ENV` (mạng/`fetch failed`). Tại VU 1800 CPU máy phát tải peak ~95% — độ trễ / lỗi có thể gồm nghẽn **phía generator**, không chỉ Penny.

---

## 4. Bảng số đo chính

### 4.1 Ramp tìm trần (1100 → 1800) — bằng chứng trần

Nguồn: `results/ccu-ceiling-04-api-ccu-split-2026-12-08T10-31-26/RESULT.md`

| VU | ok / n | % lỗi | median (ms) | p95 (ms) |
|---:|---:|---:|---:|---:|
| 1100 | 1100/1100 | 0,00% | 13792 | 14476 |
| 1200 | 1200/1200 | 0,00% | 16075 | 17647 |
| 1300 | 1300/1300 | 0,00% | 16066 | 17367 |
| 1400 | 1400/1400 | 0,00% | 15990 | 16961 |
| 1500 | 1496/1500 | 0,27% | 19026 | 20394 |
| 1600 | 1600/1600 | 0,00% | 22112 | 22985 |
| **1700** | **1684/1700** | **0,94%** | 22223 | 23242 |
| **1800** | **1768/1800** | **1,78%** | 22173 | 24669 |

### 4.2 Các mốc trước đó (cùng scenario · bắt buộc ảnh QR)

| VU | ok / n | % lỗi | median (ms) | Thư mục RESULT |
|---:|---:|---:|---:|---|
| 1 (smoke) | 1/1 | 0% | 2741 | `…T09-58-32` |
| 100 | 100/100 | 0% | 1303 | `…T10-03-44` |
| 290 | 290/290 | 0% | ~6,5–7,2s | `…T10-07-11` / `…T10-16-54` |
| 600 | 600/600 | 0% | 8641 | `…T10-22-11` |
| 1000 | 1000/1000 | 0% | 13970 | `…T10-26-21` |

(Các bậc trung gian 10→1000 cũng 0% lỗi; chi tiết trong các `ccu-ceiling-04-api-ccu-split-*` cùng ngày.)

---

## 5. Phân loại lỗi tại điểm gãy (VU = 1800)

| Mục | Giá trị |
|---|---|
| byOutcome | OK = 1768 · **FAIL_ENV = 32** · FAIL_SYSTEM = 0 |
| HTTP | `200` = 1768 · **`0` = 32** |
| Lý do mẫu | `createInvoice network: fetch failed` |
| Tầng L1/L2/L3 trên mẫu OK | 1768/1800 (các mẫu FAIL_ENV không tới vấn tin/báo có/Paid) |
| Host generator | CPU peak **95,4%** · avg 80,5% — cảnh báo nghẽn máy phát tải |

**Không ghi FAIL_SYSTEM** từ Penny ở bậc này. Lỗi quan sát được là **mất kết nối phía client** khi bắn quá nhiều `POST /invoices` đồng thời.

Bằng chứng: `results/ccu-pay-04-api-ccu-split-2026-12-08T10-30-55/RESULT.md`

---

## 6. So với đo CCU qua simulator UI (cùng ngày / trước đó)

| Cách đo | Scenario | Trần &lt;1% (quan sát) | Ghi chú |
|---|---|---:|---|
| Sandbox UI + auto-pay | `03-qr-roi-thanh-toan` | **~5** | Phụ thuộc simulator / browser |
| **Penny API thẳng** | **`04-api-ccu-split`** | **~1700** | Full OAuth→HĐ(+ảnh)→vấn tin→báo có→Paid |

Hai số **không so sánh 1:1** (khác bottleneck: UI/sandbox vs API/gateway + máy phát tải). Báo cáo này chỉ mô tả trần quan sát của **luồng API**.

---

## 7. Bằng chứng / truy vết

| File / thư mục | Nội dung |
|---|---|
| `Docs/kiosk_simulator/FLOW-CCU-SPLIT.md` | Mô tả flow Dev |
| `automation/ccu-payment/scenarios/04-api-ccu-split.js` | Scenario đo |
| `automation/ccu-payment/lib/penny-api.js` | Client OAuth + RSA + assert ảnh |
| `ccu-ceiling-04-api-ccu-split-2026-12-08T10-31-26/` | Bảng trần 1100→1800 |
| `ccu-pay-04-api-ccu-split-2026-12-08T10-30-25/` | VU=1700 (&lt;1%) |
| `ccu-pay-04-api-ccu-split-2026-12-08T10-30-55/` | VU=1800 (gãy ≥1%) |
| `ccu-pay-04-api-ccu-split-2026-12-08T10-22-11/` | VU=600 · 0% |
| `ccu-pay-04-api-ccu-split-2026-12-08T10-26-21/` | VU=1000 · 0% |

---

## 8. Tóm tắt gửi Dev / PO

> Đo CCU trên **Penny API** (`penny.qchub.vn`), tenant `congduc_qc`, full luồng:  
> **tạo hóa đơn (bắt buộc ảnh QR) → vấn tin → báo có → Paid**.  
>  
> - **0% lỗi** tới ít nhất **VU = 1400** (và mốc 1000, 1600).  
> - Trần còn &lt; 1%: **VU ≈ 1700**.  
> - Gãy ≥ 1% tại **VU = 1800** — toàn `FAIL_ENV` / `fetch failed` khi tạo HĐ; **0 FAIL_SYSTEM**; CPU máy phát tải ~95%.  
>  
> Nhãn: **OBSERVATION** — chưa gán SLA. Muốn tách riêng CCU “chỉ tạo QR” / “chỉ thanh toán” thì cần scenario bổ sung.
