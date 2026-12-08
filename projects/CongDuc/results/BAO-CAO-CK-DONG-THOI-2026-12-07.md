# Báo cáo CK đồng thời — Công Đức product-QC · 2026-12-07

**Phạm vi:** chỉ scenario `02-ck-truc-tiep` và `02b-ck-unmatched` (CK thẳng Balance).  
**Không gồm:** tạo QR (`01`), QR→Pay (`03`), pay trùng (`03b`).  
**Nhãn:** OBSERVATION — không chấm SLA.

---

## 1. Auto-pay có bật không?

**Không.** Scenario `02` / `02b` **không gọi** bật/tắt auto-pay.

| Hạng mục | Giá trị |
|---|---|
| Luồng đo | Sandbox **Balance** → bấm «Gửi biến động số dư» → kỳ vọng về **Transactions** |
| Auto-pay | **Không dùng** (script không `enableAutopay` / `disableAutopay`) |
| Product QR / Pay UI | Không đi qua |

Auto-pay chỉ liên quan luồng QR→Pay (`03`/`03b`). Dev hỏi “có auto-pay không” với lỗi CK thẳng này → trả lời: **không liên quan**.

---

## 2. “2 người đồng thời bị lỗi” — chắc đến đâu?

### Cách đo

- Runner: `runConcurrent` — **VU worker chạy song song** (`Promise` đồng thời).
- Mỗi VU = 1 browser context sandbox riêng (`createBalanceWorkers`).
- VU=2 · rounds=2 → **4 mẫu** mỗi scenario (2 người × 2 vòng).

### Số đo (đo lại tối 07/12 · báo cáo tổng)

| Scenario | VU=1 | VU=2 | Trần quan sát |
|---|---|---|---|
| `02` CK khớp | 2/2 OK (0% lỗi) | **3/4 OK · 25% lỗi** | ổn **1**; gãy từ **2** |
| `02b` Unmatched | 2/2 OK (0% lỗi) | **3/4 OK · 25% lỗi** *(lượt chiều từng ghi 50%)* | ổn **1**; gãy từ **2** |

Lỗi ghi nhận: **`Balance submit không về Transactions`**  
(= sau khi bấm «Gửi biến động số dư», UI **không** về trang Transactions / không thấy «Đã tạo giao dịch»).

### Kết luận chắc / chưa chắc

| Câu khẳng định | Được nói không? |
|---|---|
| Auto-pay **không** tham gia phép đo này | **Được** — theo code scenario |
| 1 người (VU=1) CK ổn trong mẫu đo | **Được** — 2/2 OK |
| Khi **2 VU chạy cùng lúc**, xuất hiện lỗi submit không về Transactions | **Được** — VU=2 mới có lỗi; VU=1 không |
| “**Cả 2 người đều bị lỗi** mỗi lần chạy đồng thời” | **Không được** — tại VU=2 chỉ ~**1/4** mẫu fail (25%), tức thường **1 trong 2** luồng lỗi, không phải cả hai luôn fail |
| Đây là bug sản phẩm đã chốt / đủ log ADO | **Không** — OBSERVATION; artifact `summary.json` chi tiết đã dọn sau gom số; mẫu n nhỏ |

---

## 3. Cách nói với Dev (an toàn)

> Lỗi CK thẳng **không liên quan auto-pay**.  
> Đo trên sandbox Balance: 1 luồng ổn; **2 luồng gửi biến động số dư cùng lúc** thì khoảng **1/4** lần submit **không về được Transactions** (`Balance submit không về Transactions`).  
> Không khẳng định “cả hai người luôn fail” — chỉ khẳng định **lỗi xuất hiện khi song song ≥ 2**, trong khi đơn luồng ổn.

---

## 4. Hạn chế bằng chứng (nói thẳng)

1. Artifact raw (`ccu-pay-02-*-2026-12-07*/summary.json`) **đã dọn** theo §7 báo cáo tổng — hiện chỉ còn số tổng hợp trong `BAO-CAO-CCU-PAY-2026-12-07.md`.
2. Cỡ mẫu VU=2 nhỏ (n=4).
3. Lỗi quan sát trên **sandbox simulator UI**, chưa chứng minh end-to-end product “2 người công đức thật” cùng lúc.
4. Chưa phân loại nhãn `Application Bug` / `Environment` / `Automation` theo cổng QA (`H-02`).

Muốn chắc tay hơn trước khi Dev công nhận: chạy lại `02` VU=1 và VU=2, **giữ** `RESULT.md` + `summary.json` + ảnh/trace trước khi dọn.
