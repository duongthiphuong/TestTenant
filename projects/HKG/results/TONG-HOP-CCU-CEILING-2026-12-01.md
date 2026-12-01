# Báo cáo CCU HKG — tìm điểm gãy (errorRate > 3%) — 2026-12-01

**Nhãn:** OBSERVATION — không chấm SLA sản phẩm; ngưỡng **3% lỗi** chỉ là **điều kiện dừng đo** do QA đặt cho đợt này.  
**Phạm vi:** Scenario **02-vao-phong** (điểm chậm/nặng nhất các đợt trước), pool **300** danh tính thật (`qa-ccu-01`…`qa-ccu-300`).  
**Kết luận ngắn:** Lần đo tinh — **VU=280 còn 0% lỗi**; **VU=290 vượt ngưỡng dừng** (**26,6% lỗi**, HTTP 404/500). Mức CCU quan sát còn ≤3% lỗi trong đợt này: **≤280**.

---

## 1. Dấu vân tay môi trường

| Trường | Giá trị |
|---|---|
| UI | `https://imeeting-qc.qchub.vn` |
| API origin | `https://imeeting.qchub.vn` |
| env | `product-qc` (**không** prod) |
| Admin alias | `quantri` |
| Unique identities | **300** |
| Prefix | `QA-AUTOTEST-CCU` |
| Cửa sổ load | `2026-12-01T00:00:00+07:00` → `2026-12-01T23:59:59+07:00` |
| Điều kiện dừng | `errorRate > 3%` |
| Seed | `ccu-seed-users-2026-12-01T10-25-53` · loginOk **300/300** |

---

## 2. Ramp thô 180 → 300

Thư mục: `ccu-02-vao-phong-2026-12-01T10-49-12`

| VU | ok/n | % lỗi | p95 (ms) | byStatus |
|---:|---:|---:|---:|---|
| 180 | 180/180 | **0%** | 8990 | 200×180 |
| 210 | 205/210 | **2,38%** | 28685 | 200×205 · 404×5 |
| 240 | 239/240 | **0,42%** | 25201 | 200×239 · 404×1 |
| 270 | 270/270 | **0%** | 5606 | 200×270 |
| 300 | 250/300 | **16,67%** | 30314 | 200×250 · 404×5 · **500×45** |

→ Lần đầu vượt 3% trên ramp thô: **VU=300**.

---

## 3. Ramp tinh 280 → 290 → 300 (khoanh điểm gãy)

Thư mục: `ccu-02-vao-phong-2026-12-01T11-16-16`

| VU | ok/n | % lỗi | p95 (ms) | byStatus |
|---:|---:|---:|---:|---|
| 280 | 280/280 | **0%** | 17943 | 200×280 |
| 290 | 213/290 | **26,55%** | 37658 | 200×213 · **404×57** · **500×20** |
| 300 | 283/300 | **5,67%** | 22749 | 200×283 · 404×17 |

→ **Điểm gãy quan sát (vượt >3%):** giữa **280 và 290**.  
→ Bậc đầu tiên đo được **>3%:** **VU=290**.  
→ Bậc cao nhất đo được **≤3%:** **VU=280** (0%).

---

## 4. Diễn giải (không suy diễn SLA)

| Câu hỏi | Trả lời |
|---|---|
| Có đo được không? | Có — RESULT.md + summary.json hai lượt ramp. |
| Ngưỡng 3% là SLA sản phẩm? | **Không** — chỉ điều kiện dừng đợt đo (`K-01`). |
| Mức CCU quan sát còn ≤3% lỗi (02)? | **≤280** trong các bậc đã chạy. |
| Có tạo bug ticket không? | **Không** — cổng QA (`H-02`). Lỗi 404/500 ở ≥290 là **Potential Failure**, cần QA phân loại nếu muốn log defect. |

Biến thiên p95 giữa các bậc (vài giây → >30s) và lỗi 404/500 xen kẽ cho thấy hệ bắt đầu **không ổn định** quanh vùng 210+ và **gãy rõ** từ ~290 trên kịch bản vào phòng.

---

## 5. Cleanup

- Pool `qa-ccu-01`…`qa-ccu-300` cố ý giữ (README CCU). Dọn: `node seed-ccu-users.js --purge`.
- Meeting fixture có thể cleanup 403 trên product-qc.

---

## 6. Liên kết đợt trước

| File | Nội dung |
|---|---|
| `TONG-HOP-CCU-2026-12-01.md` | Baseline 80 — 0% lỗi |
| `TONG-HOP-CCU-150-VA-NHIEU-PHIEN-2026-12-01.md` | Ramp 150 + phiên 10/20/30 — 0% lỗi |
| **File này** | Ceiling CCU scenario 02 — vượt 3% từ **VU=290** |
