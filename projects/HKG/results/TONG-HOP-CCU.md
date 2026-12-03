# Báo cáo CCU HKG

**Môi trường:** product-qc · `https://imeeting-qc.qchub.vn`  
**Đợt đo:** 01–02/12/2026 · pool 450 user (`qa-ccu-01`…`450`)  
**Nhãn:** OBSERVATION (chưa có SLA sản phẩm; ngưỡng 3% lỗi chỉ để QA biết khi nào dừng đo)

---

## Hệ chịu được bao nhiêu người?

Mỗi dòng = một việc người dùng làm. Cột giữa = số người chạy cùng lúc vẫn ổn (≤3% lỗi).

| Việc | Ổn tới | Bắt đầu lỗi từ |
|---|---:|---:|
| Đăng nhập + mở lịch | **400** | chưa thấy (cắt đo tại 400) |
| Vào phòng họp | **280** | **290** |
| Biểu quyết | **80** | **180** (chưa khoanh chặt) |
| Mở / tải tài liệu | **210** | **240** |
| Nhiều phòng họp cùng lúc (*) | **210** | **240** |
| Phát biểu | **80** | **180** (chưa khoanh chặt) |
| Ghi chú | **270** | **300** |

(*) Dòng này đo **số người**, lúc đo đang mở sẵn **5 phòng**. Không phải kết luận «hệ chỉ có 5 phòng».

---

## Hệ chịu được bao nhiêu phòng họp cùng lúc?

Câu này đo riêng. Giữ **80 người**, tăng số phòng:

| Số phòng cùng lúc | Kết quả |
|---:|---|
| 10 | ổn (0% lỗi) |
| 20 | ổn (0% lỗi) |
| 30 | ổn (0% lỗi) |
| trên 30 | **chưa đo** — chưa biết điểm gãy |

→ Tới nay đã chứng minh ổn **ít nhất 30 phòng** @ 80 người. **5 phòng không phải trần.**

---

## Việc còn làm

1. Khoanh chặt biểu quyết và phát biểu (đo thêm 100 → 120 → 150 người).
2. Tìm điểm gãy số phòng (từ 40 trở lên, vẫn 80 người).

---

## Ghi chú kỹ thuật

- Ghi chú: API `MeetingPersonalNotes` không mở trên product-qc → đo qua `MeetingEvent`.
- Xóa phiên test trên product-qc thường bị `403`.
- Bằng chứng thô từng lần chạy: `projects/HKG/results/ccu-*/`.
