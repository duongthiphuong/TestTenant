# Báo cáo CCU — Auto-pay đồng thời
## Dự án Công Đức · Môi trường product-QC · Ngày 2026-12-08

| Mục | Nội dung |
|---|---|
| Điều kiện đo | **Auto-pay BẬT** (Settings sandbox) |
| Scenario | `03-qr-roi-thanh-toan` — tạo QR → auto-pay settle → Transactions |
| Nhãn | OBSERVATION — không chấm SLA |
| Ngưỡng dừng | errorRate ≥ **1%** |

---

## 1. Dấu vân tay môi trường

| Hạng mục | Giá trị |
|---|---|
| Product | `https://congduc-qc.qchub.vn` (product-QC, không phải prod) |
| Entry | `/tiep-nhan-cong-duc` |
| Sandbox | `https://vietinbank-simulator.qchub.vn` · Client mặc định |
| Auto-pay | **BẬT** trước mỗi bậc VU (snapshot: trước = Tắt → sau enable = **Bật**) |
| Thời điểm đo | 2026-12-08 · 09:57–10:03 (+07) |
| Rounds / bậc | rounds=2 · VU 1 → 15, bước 1 |
| Tài khoản (alias) | `host_admin_qc` / `vtb_sim_admin` |
| Prefix dữ liệu | `QA-AUTOTEST-PAY-CCU` |

Chứng minh auto-pay đã bật (mọi bậc VU):

```text
autopay.mode = "on"
autopay.afterEnable.enabled = true · label = "Bật"
Ghi chú run: mode=auto-pay ON
```

---

## 2. Kết quả — bao nhiêu người cùng lúc?

| VU đồng thời | ok / n | Tỷ lệ lỗi | Nhận xét |
|---:|---:|---:|---|
| 1 | 2/2 | 0% | |
| 2 | 4/4 | 0% | |
| 3 | 6/6 | 0% | |
| 4 | 8/8 | 0% | |
| **5** | **10/10** | **0%** | **Trần ổn định (&lt;1%)** |
| **6** | **10/12** | **16,7%** | **Điểm gãy** — dừng đo |

**Kết luận quan sát:** với auto-pay BẬT, hệ ổn định khoảng **5 người cùng lúc**; từ **6 người** xuất hiện lỗi settle.

---

## 3. Chi tiết lỗi tại VU = 6

| Mục | Giá trị |
|---|---|
| byOutcome | OK = 10 · TIMEOUT = 2 · errorRate = 16,7% |
| Lý do | `Auto-pay: hết 30000ms chưa thấy dòng Transactions (custCode/code/donor)` |
| Intent lỗi | `cd-a2b2b02314454b188959e48349f145f7` (vu=4) |
| | `cd-3856c32e40434901bf7113593022b752` (vu=1) |

Không khẳng định “cả 6 người đều fail” — chỉ 2/12 mẫu TIMEOUT. Khẳng định đúng: **tải đồng thời ≥ 6 làm xuất hiện mất settle auto-pay**.

---

## 4. Cấu trúc gói bằng chứng

| Thư mục / file | Nội dung |
|---|---|
| `00_Huong-dan-doc.md` | Hướng dẫn đọc gói |
| `01_Bao-cao-tong-hop.md` | File này |
| `02_Bang-tran-CCU/` | Bảng trần VU 1→6 |
| `03_Bang-chung_VU05-OK/` | Chạy VU=5 · 10/10 OK · auto-pay ON |
| `04_Bang-chung_VU06-TIMEOUT/` | Chạy VU=6 · 10/12 · TIMEOUT · auto-pay ON |

Trong mỗi thư mục bằng chứng: `Ket-qua.md` (đọc được) + `Du-lieu.json` (raw).

---

## 5. Tóm tắt gửi Dev

> Đo trên product-QC với **auto-pay Settings = Bật**.  
> 1–5 người tạo QR đồng thời: auto-pay settle **0% lỗi**.  
> **6 người** cùng lúc: **16,7%** TIMEOUT — hết 30s chưa thấy dòng Transactions.  
> Trần quan sát: **5 concurrent**; điểm gãy: **6**.
