# Báo cáo CCU HKG — nâng ngưỡng 150 + nhiều phiên 10/20/30 — 2026-12-01

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).  
**Phạm vi A:** Ramp VU **80 → 100 → 120 → 150** (scenario 02, 05 mặc định 5 phiên, 01).  
**Phạm vi B:** Nhiều phiên họp song song **10 → 20 → 30**, VU cố định **80**.  
**Kết luận ngắn:** Tới **150 người đồng thời / 150 danh tính thật**, 3 kịch bản ưu tiên vẫn **0% lỗi**. Tới **30 phiên song song** (80 VU) cũng **0% lỗi**. **Chưa thấy điểm gãy** trong phạm vi đã đo — mức an toàn quan sát được tối thiểu là **≥150 CCU** và **≥30 phiên** (chưa phải trần hệ thống).

---

## 1. Dấu vân tay môi trường

| Trường | Giá trị |
|---|---|
| UI | `https://imeeting-qc.qchub.vn` |
| API origin | `https://imeeting.qchub.vn` |
| env | `product-qc` (**không** prod) |
| Admin alias | `quantri` |
| Unique identities | **150** (`qa-ccu-01`…`qa-ccu-150`) — CCU thật |
| Prefix dữ liệu | `QA-AUTOTEST-CCU` |
| Cửa sổ load đã duyệt | `2026-12-01T00:00:00+07:00` → `2026-12-01T23:59:59+07:00` |
| Công cụ | `projects/HKG/automation/ccu` |
| Thời gian đợt (UTC) | seed `09:09` → nhiều phiên 30 xong `10:18` |

Đợt 80 CCU buổi sáng: `TONG-HOP-CCU-2026-12-01.md` (giữ làm baseline).

---

## 2. Seed

| Mục | Kết quả |
|---|---|
| Thư mục | `ccu-seed-users-2026-12-01T09-09-53` |
| loginOk | **150/150** |
| Secrets | `ccu-secrets.local.json` (local, không commit) |

---

## 3. Phạm vi A — Ramp người đồng thời (tìm mức an toàn)

### 3.1 Scenario 02 — Vào phòng (`ccu-02-vao-phong-2026-12-01T09-18-44`)

| VU | p50 (ms) | p95 (ms) | ok/n | % lỗi |
|---:|---:|---:|---:|---:|
| 80 | 3081 | **3291** | 80/80 | 0% |
| 100 | 1510 | 1596 | 100/100 | 0% |
| 120 | 2046 | 2171 | 120/120 | 0% |
| 150 | 2146 | **2394** | 150/150 | 0% |

### 3.2 Scenario 05 — Nhiều phiên (mặc định 5 phiên) (`ccu-05-nhieu-phien-2026-12-01T09-29-08`)

| VU | p50 (ms) | p95 (ms) | ok/n | % lỗi |
|---:|---:|---:|---:|---:|
| 80 | 1716 | 1815 | 80/80 | 0% |
| 100 | 1456 | 1576 | 100/100 | 0% |
| 120 | 1441 | 1559 | 120/120 | 0% |
| 150 | 1454 | **1849** | 150/150 | 0% |

### 3.3 Scenario 01 — Login + lịch (`ccu-01-login-lich-2026-12-01T09-41-13`)

| VU | p50 (ms) | p95 (ms) | ok/n | % lỗi |
|---:|---:|---:|---:|---:|
| 80 | 722 | 790 | 80/80 | 0% |
| 100 | 423 | 458 | 100/100 | 0% |
| 120 | 455 | 516 | 120/120 | 0% |
| 150 | 716 | **771** | 150/150 | 0% |

### 3.4 Quan sát mức an toàn (CCU người)

- **0% lỗi** ở mọi bậc tới **150**.
- Điểm chậm nhất trong đợt: **02 vào phòng** (p95 ~2,4s ở 150; bậc 80 có p95 ~3,3s — biến thiên theo tải nền, không kèm lỗi HTTP).
- **Chưa xác định được trần** — muốn tìm điểm gãy cần ramp tiếp (vd 180 → 200 → …) sau khi seed thêm pool.

---

## 4. Phạm vi B — Nhiều phiên họp cùng lúc (VU = 80)

| Số phiên | p50 (ms) | p95 (ms) | ok/n | % lỗi | Thư mục kết quả |
|---:|---:|---:|---:|---:|---|
| 10 | 1820 | 1876 | 80/80 | 0% | `ccu-05-nhieu-phien-2026-12-01T09-50-47` |
| 20 | 1686 | 1763 | 80/80 | 0% | `ccu-05-nhieu-phien-2026-12-01T09-58-00` |
| 30 | 1820 | **1936** | 80/80 | 0% | `ccu-05-nhieu-phien-2026-12-01T10-07-16` |

Ghi chú kỹ thuật: phiên xoay 2 phòng `[TEST QC] Phòng 01/02`; mỗi VU `GET /api/meeting-config/{id}` round-robin.

### 4.1 Quan sát mức an toàn (số phiên)

- **0% lỗi** tới **30 phiên** song song với **80 người**.
- p95 ổn định ~1,8–1,9s — **chưa thấy điểm gãy** trong bậc 10/20/30.
- Muốn con số cao hơn: chạy tiếp `--meetings 40|50|…` (cùng VU=80 hoặc kết hợp VU cao hơn).

---

## 5. Cleanup / dữ liệu còn lại

- Cleanup meeting scenario: có thể còn `deleteStatus: 403` / `verifiedGone: false` (quyền xóa hạn chế trên product-qc) — giống đợt sáng.
- Pool `qa-ccu-01`…`qa-ccu-150` **cố ý giữ** (README CCU); dọn bằng `node seed-ccu-users.js --purge` khi hết đợt.
- Prefix `QA-AUTOTEST-CCU` / meeting MULTIMEET có thể còn sót nếu admin chưa thu hồi tay.

---

## 6. Phân loại kết quả (E-05 / OBSERVATION)

| Câu hỏi | Trả lời |
|---|---|
| Có đo được không? | Có — artifact RESULT.md + summary.json đủ các bậc. |
| Có lỗi HTTP tới VU=150 / 30 phiên không? | Không (0%). |
| Mức an toàn quan sát được? | **≥150 CCU** (02/05/01) và **≥30 phiên @80 VU** — chưa phải trần. |
| Có chấm đạt/không đạt SLA không? | **Không** — spec không ghi ngưỡng (`K-01`). |
| Có tạo bug ticket không? | **Không** — cổng QA (`H-02`). |

---

## 7. Khuyến nghị

1. Nếu nghiệp vụ cần **trần thật**: tiếp tục ramp VU **180 → 200** (sau seed) và/hoặc `--meetings 40 → 50`.
2. Scenario 03/04/06/07 **chưa** chạy lại ở 150 trong đợt này — chỉ ưu tiên 02/05/01 theo kế hoạch đã duyệt.
3. Khi đóng đợt đo: `node seed-ccu-users.js --purge` + rà meeting/file `QA-AUTOTEST-CCU`.
