# Sổ câu hỏi sớm — Lumina OCR (2026-08-13)

### Q11 — Ngưỡng % ký tự đúng OCR (CER)
- Phát sinh ở: ING-006, toàn bộ nhóm CER (IMG/TBL/PRT/BLR/HWR)
- Vấn đề: Spec chưa chốt ngưỡng % ký tự đúng / CER chấp nhận được. README testdata có thang nội bộ (≤1% / ≤5% / ≤15%) nhưng đó là thang của bộ sinh, không phải SLA sản phẩm.
- Ảnh hưởng: ~25 file chấm CER trong batch nhóm + ING-006 — ghi CER/WER làm bằng chứng, **không** lấy thang nội bộ làm PASS/FAIL sản phẩm.
- Cần ai trả lời: PO / BA

### Q12 — Phạm vi bóc tách biểu đồ
- Phát sinh ở: ING-007 (không chạy trong batch OCR này)
- Vấn đề: Chỉ caption hay cả Vision?
- Ảnh hưởng: 1 case (đã lọc ra khỏi lượt OCR)
- Cần ai trả lời: Dev / PO
