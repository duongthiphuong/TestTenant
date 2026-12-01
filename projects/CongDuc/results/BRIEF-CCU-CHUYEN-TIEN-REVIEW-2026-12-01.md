# Brief review — CCU chuyển tiền Công Đức (product-QC)

**Mục đích file:** đưa AI/người khác review bối cảnh + 3 kịch bản nghiệp vụ và chỗ CCU đang đo / còn hổng.  
**Nhãn kết quả đo:** OBSERVATION (spec không ghi SLA CCU — không tự chấm ngưỡng).  
**Ngày brief:** 2026-12-01 · QA Phuong.

---

## 1. Bối cảnh hệ thống

| Hạng mục | Giá trị |
|---|---|
| Product (web Công Đức) | `https://congduc-qc.qchub.vn` |
| env ghi báo cáo | `product-qc` (**không** coi là `prod`) |
| Sandbox NH giả lập | `https://vietinbank-simulator.ddns.me` |
| Client sandbox bắt buộc | **Công Đức QC** (sandbox đã đa client — chọn sai client = đo nhầm hệ) |
| Penny (quan sát trên sandbox) | `https://penny.qchub.vn` |
| Alias tài khoản (chỉ dùng alias trong báo cáo) | product: `host_admin_qc` · sandbox: `vtb_sim_admin` |
| STK nhận quan sát (Balance / QR) | `116002680669` |
| Prefix dữ liệu test | `QA-AUTOTEST-PAY-CCU` |
| Phạm vi | **Chuyển khoản online** gắn công đức. **Không** gồm tiền mặt / ghi nhận tại quầy trong brief này. |
| Tooling | `projects/CongDuc/automation/ccu-payment/` |

**Nguyên tắc nghiệp vụ (đã quan sát + decisions D-14):**

- UAT/QC **không** nối ngân hàng thật — mọi «đã thanh toán / tiền về» phải hiểu qua **sandbox + Penny + (nếu có) cập nhật trên product**.
- Trên web Công Đức, khách **không** «bấm chuyển tiền NH» trong CMS: web **tạo hóa đơn/QR**; tiền đi qua NH/sandbox rồi notify về Penny/app.
- Fingerprint báo cáo bắt buộc: **product URL + sandbox URL + tên Client**.

---

## 2. Ba kịch bản nghiệp vụ (đã chốt hiểu đúng)

Bỏ tiền mặt. Ba nhánh CK online:

### Kịch bản 1 — Tạo QR chuyển khoản

```text
Web Công Đức (#dt-cong-duc / API)
  → POST /cong-duc-online/create
  → nhận intentId/billId + QR (+ expireAt)
  → đây là LẬP LỆNH THU, chưa khẳng định đã có tiền
```

- **Mục tiêu đo CCU:** nhiều người/luồng **cùng lúc tạo QR**.
- **Không được gọi** kết quả này là «đã chuyển tiền xong».

### Kịch bản 2 — CK thẳng tài khoản (không dùng QR vừa tạo)

```text
Người gửi CK vào STK nhận (không quét / không dán đúng custCode hóa đơn)
  → sandbox Balance «Gửi biến động số dư»
  → Penny DirectTransfer nếu khớp ngữ cảnh nhận
  → hoặc Unmatched nếu không khớp
  → (kỳ vọng đủ) app/admin Công Đức phản ánh thu
```

- **Mục tiêu nghiệp vụ:** tiền vào hệ **không đi qua QR hóa đơn vừa tạo**.
- **«Tiền đã về TK» trên QC** = notify/xử lý phía Penny (± app), **không** phải số dư NH thật.

### Kịch bản 3 — Thanh toán đúng QR/hóa đơn vừa tạo

```text
(1) Tạo QR như kịch bản 1
  → (2) Sandbox Pay: vấn tin custCode (1100) → Thanh toán
       (hoặc auto-pay nếu bật trên client)
  → notify 1200 → Penny
  → (kỳ vọng) Penny 00 + app cập nhật đã thanh toán cho bill đó
```

- **Mục tiêu:** happy path «tạo lệnh rồi trả đúng lệnh đó».
- Kịch bản 1 + 3 thường là **một hành trình**; tách ra để đo CCU từng đoạn.

---

## 3. Map sang automation hiện có

| Kịch bản | Script | Đang đo thực tế | Còn hổng so với nghiệp vụ đủ |
|---|---|---|---|
| 1 Tạo QR | `scenarios/01-qr-cong-duc.js` | N× `POST /cong-duc-online/create` → HTTP 200 + có intent/QR | Không theo dõi Pay/notify/app |
| 2 CK thẳng STK | `scenarios/02-ck-truc-tiep.js` | N× submit Balance (đúng client) → về Transactions | **Chưa bắt buộc** Penny `00` / Unmatched rõ / bản ghi thu trên product |
| 3 QR rồi thanh toán | `scenarios/03-qr-roi-thanh-toan.js` | Tạo QR → Pay inquire + Pay (khớp amount → custCode) | Nên chờ/xác nhận Penny `00`; xác nhận phía product vẫn ⚠ |

Lệnh gợi ý:

```powershell
cd projects/CongDuc/automation/ccu-payment
node selftest.cjs --live
node run.cjs --scenario 01-qr-cong-duc --run --vus 10
node run.cjs --scenario 02-ck-truc-tiep --run --vus 10
node run.cjs --scenario 03-qr-roi-thanh-toan --run --vus 10
```

---

## 4. Số đo đã có (OBSERVATION — tham khảo, không phải SLA)

Nguồn chi tiết: thư mục `results/ccu-pay-*` và `TONG-HOP-CCU-PAY-2026-12-01.md`.

| Đo | VU | ok/n | p95 (ms) | Ghi chú |
|---|---:|---:|---:|---|
| 01 tạo QR | 10 | 10/10 | ~604 | |
| 01 tạo QR | 20 | 20/20 | ~2530 | |
| 01 tạo QR | 30 | 30/30 | ~1551 | |
| 01 tạo QR | 80 | 80/80 | ~2971 | Song song 1 shot — tường nhanh |
| 02 Balance CK | 10 | 9/10 | ~871 | Lượt hợp lệ `…T08-58-44` |
| 02 Balance CK | 80 | 77/80 | ~12582 | ~4 phút (nhiều browser) |
| 02 lượt `…T08-57-19` | — | — | — | **INVALIDATED** (lỗi dụng cụ) — cấm trích số |

Scenario **03** lúc brief: đã probe Pay (Inquire→Pay→Transactions có custCode); CCU ramp/VU chưa chốt số trong tổng hợp này.

---

## 5. Câu hỏi để AI/người review

1. Với **kịch bản 2**, assert tối thiểu nên là gì để gọi là «tiền đã về» trên QC: chỉ Penny `00`, hay bắt buộc thấy trên web/admin Công Đức?
2. Với **kịch bản 3**, có bắt buộc chờ Penny `00` trước khi ghi ok, hay «Pay thành công + có giao dịch» là đủ cho CCU?
3. Có cần tách thêm nhánh **Unmatched** (CK thẳng cố ý sai/không khớp) thành kịch bản 2b không?
4. Auto-pay trên client «Công Đức QC» đang **tắt** lúc probe — CCU 3 nên **Pay tay** (như script) hay bật auto-pay rồi đo (phải trả lại cấu hình sau run)?
5. Mức VU «an toàn» chỉ báo OBSERVATION theo bảng trên — có yêu cầu thêm soak (nhiều round) thay vì 1 shot đồng thời không?

---

## 6. Việc không làm trong brief này

- Không bịa ngưỡng SLA / PASS-FAIL tải.
- Không log bug ADO từ FAIL CCU (cổng QA).
- Không commit credential (`account.md` gitignore).
- Không gộp tiền mặt / quầy vào 3 kịch bản trên.

---

## 7. Tài liệu liên quan

- `projects/CongDuc/README.md` §4.1–4.2, §6 (product-QC + client sandbox)
- `projects/CongDuc/decisions.md` **D-05, D-06, D-14**
- `projects/CongDuc/automation/ccu-payment/README.md`
- `projects/CongDuc/results/TONG-HOP-CCU-PAY-2026-12-01.md`
