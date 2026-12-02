# Báo cáo CCU HKG — bản đọc chính

**Đây là file tổng hợp duy nhất cần đọc.** Các thư mục `ccu-*` / `ccu-ceiling-*` chỉ là bằng chứng thô từng lần chạy.

**Nhãn:** OBSERVATION — ngưỡng **3% lỗi** chỉ là điều kiện dừng đo QA, **không** phải SLA sản phẩm.  
**Môi trường:** `product-qc` · UI `https://imeeting-qc.qchub.vn` · API `https://imeeting.qchub.vn` · admin alias `quantri`.  
**Pool:** `qa-ccu-01`…`qa-ccu-450` (seed 02/12 loginOk 450/450).  
**Đợt đo:** 2026-12-01 → 2026-12-02.

---

## 1. Ceiling VU (bảng chính)

| Scenario | ≤3% — VU cao nhất đã đo | >3% — VU thấp nhất đã đo | Khoảng chưa khoanh |
|---|---:|---:|---|
| 01 Đăng nhập + mở lịch | **400** (0%) | chưa thấy tới 400 | >400 (QA cắt tại 400) |
| 02 Vào phòng | **280** (0%) | **290** (26,55%) | đã khép (280–290) |
| 03 Biểu quyết | **80** (0%) | **180** (11,11%) | **(80, 180)** |
| 04 Mở/tải tài liệu | **210** (0%) | **240** (17,50%) | (210, 240) |
| 05 Nhiều phiên (VU, 5 phòng) | **210** (0%) | **240** (29,58%) | (210, 240) |
| 06 Phát biểu | **80** (0%) | **180** (44,44%) | **(80, 180)** |
| 07 Ghi chú | **270** (0%) | **300** (8,67%) | (270, 300) |

### Chi tiết 01 kéo thêm (02/12 chiều)

| VU | ok/n | % lỗi | p95 |
|---:|---:|---:|---:|
| 330 | 330/330 | 0% | 2827 ms |
| 360 | 360/360 | 0% | 7307 ms |
| 390 | 390/390 | 0% | 6351 ms |
| 400 | 400/400 | 0% | 3805 ms |

### Chi tiết 02 ramp tinh (01/12)

| VU | ok/n | % lỗi | p95 |
|---:|---:|---:|---:|
| 280 | 280/280 | 0% | 17943 ms |
| 290 | 213/290 | 26,55% | 37658 ms |

---

## 2. Baseline đã đo ổn

| Phạm vi | Kết quả |
|---|---|
| VU=**80**, cả 7 scenario (01/12) | **0% lỗi** |
| Ramp VU **80→150** (01, 02, 05) | **0% lỗi** |
| Nhiều phiên **10 / 20 / 30** @ VU=80 (01/12) | **0% lỗi** (~8 / 4 / 2–3 người poll mỗi phiên) |

---

## 3. Việc còn mở

1. Ramp tinh **03** và **06** trong **100 → 120 → 150** (khoanh khoảng 80–180).
2. Ceiling **số phiên** N @ VU cố định (điểm gãy N; baseline mới tới 30 @80).

---

## 4. Ghi chú

- Scenario **05** ở §1 = ceiling **số người** với 5 phiên, không phải trục tăng số phiên.
- **07:** POST `MeetingPersonalNotes` không mở trên product-qc; đo ghi qua `MeetingEvent` type=1.
- Cleanup meeting thường `403` trên product-qc.
- Bằng chứng thô: `projects/HKG/results/ccu-*/` và `ccu-ceiling-*/` — không cần mở trừ khi đối chứng.
