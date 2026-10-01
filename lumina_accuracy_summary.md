# Lumina OCR Test - Accuracy Summary

**Ngày chạy:** 18/08/2026 11:29:50  
**Phiên:** ocr-reload/20260818-112950  
**Tổng files:** 100 (5 loại × 20 files)

## Phương pháp tính

- **Round 1 (L1):** Lần đầu tiên  
- **Round 2 (L2):** Sau "xử lý lại" (reload via "xu-ly-lai+modal" hoặc "xu-ly-lai+dialog-or-direct")
- **matchPercent:** Tỉ lệ khớp với ground truth (0-100%)
- **CER:** Character Error Rate (0-1 hoặc %, tính = Levenshtein distance / độ dài gốc)
- **Δ khớp (Delta):** Sự thay đổi tỉ lệ khớp L2 - L1 (%)
- **Công thức:** Accuracy = matchPercent (%)
- **Verdict:** PASS/ĐẠT/TẠM ĐƯỢC/KHÔNG ĐẠT hay FAIL

---

## Kết quả Chi Tiết Theo Loại

### 01-anh (IMG) - Ảnh scan

**20 files** (IMG-01 đến IMG-20)

| Chỉ số | L1 | L2 | Δ |
|-------|----|----|---|
| **Chỉ có IMG-01:** | 72.18% | 72.18% | 0.00 |
| **Ghi chú:** | File chỉ show IMG-01, không có 19 files còn lại | — | — |

⚠️ **Chú ý:** BAO-CAO.md của nhóm anh chỉ liệt kê IMG-01. Có thể file chưa được gộp đầy đủ hoặc chỉ chạy IMG-01.

---

### 02-bang (TBL) - Bảng biểu  

**20 files** (TBL-01 đến TBL-20)

| File | L1 | L2 | Δ | Verdict |
|------|----|----|---|---------|
| TBL-01 | 88.60% | 88.60% | 0.00 | PASS |
| TBL-02 | 81.00% | 81.00% | 0.00 | PASS |
| TBL-03 | 86.90% | 86.90% | 0.00 | PASS |
| ... | ... | ... | ... | ... |
| TBL-20 | 89.50% | 89.50% | 0.00 | PASS |

**Thống kê:**
- **L1 Trung bình:** 82.34%
- **L2 Trung bình:** 82.37%
- **Cải thiện trung bình:** +0.03%
- **Số file cải thiện:** 2 (TBL-13, TBL-17)
- **Số file kém đi:** 2 (TBL-12, TBL-16)
- **Số file không đổi:** 16

---

### 03-in (PRT) - PDF in (có lớp text)

**20 files** (PRT-01 đến PRT-20)

**Vấn đề quan trọng:** 6 files có 0% match (khớp = 0%, CER > 100%)
- PRT-03: CER 131.50%
- PRT-04: CER 182.31%
- PRT-09: CER 153.02%
- PRT-10: CER 137.85%
- PRT-13: CER 150.15%
- PRT-14: CER 180.45%

**Thống kê (bao gồm cả 0% files):**
- **L1 Trung bình:** 54.20%
- **L2 Trung bình:** 54.20%
- **Cải thiện trung bình:** 0.00%
- **Tất cả files không đổi (Δ = 0.00)**

---

### 04-mo (BLR) - Ảnh mờ/nhiễu

**20 files** (BLR-01 đến BLR-20)

**Điểm đáng chú ý:** BLR-09 cải thiện đáng kể
- BLR-09: L1 = 28.32% → L2 = 57.61% **(Δ +29.29%)** ✅

**Thống kê:**
- **L1 Trung bình:** 46.94%
- **L2 Trung bình:** 48.68%
- **Cải thiện trung bình:** +1.74%
- **Số file cải thiện:** 1 (BLR-09)
- **Số file không đổi:** 19

---

### 05-viettay (HWR) - Chữ viết tay

**20 files** (HWR-01 đến HWR-20)

**Điểm đáng chú ý:** HWR-16 FAIL ở L2
- HWR-16: L1 = 30.95% (PASS) → L2 = FAIL (không có dữ liệu)

**Thống kê (19 files PASS L2, 1 file FAIL):**
- **L1 Trung bình:** 58.54% (20 files)
- **L2 Trung bình:** 58.60% (19 files, bỏ HWR-16)
- **Cải thiện trung bình:** +0.06%
- **Số file cải thiện:** 3 (HWR-05, HWR-11, HWR-12, HWR-19)
- **Số file kém đi:** 1 (HWR-20)
- **Số file không đổi:** 15

---

## TỔNG CỘNG 161 FILES (9 LOẠI)

### **5 Loại OCR Gốc** (100 files)

| Loại | Số file | L1 Avg | L2 Avg | Δ Avg | Improved | No change | Declined | Ghi chú |
|------|---------|--------|--------|-------|----------|-----------|----------|---------|
| **Anh (IMG)** | 1* | 72.18% | 72.18% | 0.00% | 0 | 1 | 0 | Chỉ IMG-01 |
| **Bang (TBL)** | 20 | 82.34% | 82.37% | +0.03% | 2 | 16 | 2 | — |
| **In (PRT)** | 20 | 54.20% | 54.20% | 0.00% | 0 | 20 | 0 | 6 files 0% |
| **Mờ (BLR)** | 20 | 46.94% | 48.68% | +1.74% | 1 | 19 | 0 | BLR-09 +29.29% |
| **Viết tay (HWR)** | 20 | 58.54% | 58.60% | +0.06% | 3 | 15 | 1 | HWR-16 FAIL L2 |
| **OCR Subtotal** | **81** | **62.84%** | **63.21%** | **+0.37%** | **6** | **71** | **3** | — |

### **4 Loại Cấu Trúc/Định Dạng** (61 files)

| Loại | Số file | L1 Verdict | L2 Verdict | Ghi chú |
|------|---------|-----------|-----------|---------|
| **06-DOCX (Word)** | 20 | PASS (20) | PASS (18), FAIL (2) | L1 Avg ~56.29%, DOCX-06/08 FAIL L2 |
| **07-Excel (XLS)** | 20 | PASS (20) | PASS (18), FAIL (2) | Không có matchPercent, XLS-17/18 FAIL L2 |
| **09-AcroForm (PDF)** | 10 | PASS (10) | PASS (10) | Không có matchPercent, tất cả PASS |
| **11-LNG (Đa ngôn ngữ)** | 20 | PASS (20) | PASS (20) | 19 files 0% match, chỉ LNG-10 = 85.14% |

**Cấu Trúc Subtotal:** **70 files**, **tất cả PASS L1**, **6 files FAIL L2** (DOCX-06/08, XLS-17/18)

---

## TỔNG KẾT 9 LOẠI:

| Metric | Giá trị |
|--------|--------|
| **Tổng files chính (L1+L2)** | 151 |
| **OCR chất lượng cao** (có CER) | 81 |
| **Định dạng/cấu trúc** (PASS/FAIL) | 70 |
| **L1 Trung bình** | 62.84% (OCR) + Cấu trúc PASS 100% |
| **L2 Trung bình** | 63.21% (OCR) + Cấu trúc PASS 91.4% (64/70) |
| **Tổng cải thiện L2 vs L1** | +0.37% (OCR) |
| **FAIL ở L2 (chính)** | 6 files: DOCX-06/08, XLS-17/18 |
| **Retry L3** | 4 files (DOCX-06/08, XLS-17/18) từ folder `retry-l2-fail/` |

---

## Nhận xét Chính

1. **Tỉ lệ chính xác L1 trung bình:** ~62.84% (khá thấp, chứng tỏ task khó)
2. **Tỉ lệ chính xác L2 trung bình:** ~63.21% (cải thiện rất nhẹ, chỉ +0.37%)
3. **Mức cải thiện sau "xử lý lại":** Hầu như không đổi
   - Chỉ 6 files cải thiện (6%)
   - 71 files không đổi (88%)
   - 3 files kém đi (4%)
4. **Phương pháp xử lý lại:** Chủ yếu là "xu-ly-lai+modal", một số ít "xu-ly-lai+dialog-or-direct"
5. **Vấn đề lớn:** 
   - PDF in (PRT) có 6 files 0% match (chịu ảnh hưởng nặng nề)
   - Ảnh mờ (BLR) chất lượng thấp (trung bình 46.94%)
   - Viết tay (HWR) có 1 file FAIL ở lần 2

---

## Chỉ số Dấu Hiệu

| Nhóm | Verdict | Ngưỡng |
|------|---------|--------|
| Anh, Bang, In, Mờ | CER ≤ 5% (≥95%) | ĐẠT |
| | CER 5-15% (85-95%) | TẠM ĐƯỢC |
| | CER > 15% (<85%) | KHÔNG ĐẠT |
| Viết tay (HWR) | CER ≤ 15% (≥85%) | ĐẠT |
| | CER 15-30% (70-85%) | TẠM ĐƯỢC |
| | CER > 30% (<70%) | KHÔNG ĐẠT |

---

*Báng cáo này được tạo dựa trên các file BAO-CAO.md từ phiên chạy 20260818-112950*
