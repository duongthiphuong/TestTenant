# Blueprint — LN Excel RFT (đã duyệt + sửa Jordan · QA `tất cả` 2026-09-15)

**Spec trích:** `docs/RFT-EXCEL-2026-09-15.md`  
**Prefix:** `LN_171`…`LN_214` · `tc-data/bo-sung-rft.js`  
**Excel xuất:** `testcase_lang-nghe_20260915.xlsx` (gồm cả LN_01…170)

## Chốt cổng → `decisions.md` D-RFT-84…90

| Mã | Chốt |
|---|---|
| D-RFT-84 | Chỉ Web |
| D-RFT-85 | Dashboard **dân** không hiện đối tượng |
| D-RFT-86 | Gồm field «Bạn thuộc đối tượng» (STT 5) |
| D-RFT-87 | CRUD chưa chốt → seed+form cứng; CRUD quan sát |
| D-RFT-88 | Cảnh báo chỉ hiển thị, không tick |
| D-RFT-89 | Đơn vị XL: list + chi tiết nội bộ + tra cứu (+ LN_81 dân) |
| D-RFT-90 | Chưa rule media → spam/probe, không BVA bịa |

## Cây (44 TC RFT + 2 charter)

```
├─ UC-00  Field đối tượng (STT 5) .......... 5+2  LN_171…175 · 205 BVA · 211 dẫn chiếu
├─ UC-01  Dashboard dân (STT 6) ............ 3+1  LN_176…178 · 214 đo nội bộ + ET-RFT-01
├─ UC-02  Danh mục + seed (STT 7) .......... 4+1  LN_179…182 + LN_183 [GATE-CLEANUP]
├─ UC-03  Cảnh báo (STT 9) ................. 3+1  LN_184…186 · 212 CL
├─ UC-04  Báo cáo 4 TT (STT 10) ............ 6    LN_187…192
├─ UC-05  Đơn vị đang XL (STT 11) .......... 6+4  LN_193…198 · 208…210 ST✗ · 213 EG
└─ UC-06  Media (STT 16) ................... 6+2  LN_199…204 · 206–207 DT + ET-RFT-02
```

### DT UC-06

R1 ảnh · R2 video · R3 ảnh+video · R4 khác · R5 ảnh+khác · **R6 video+PDF (206)** · **R8 không tệp (207)**  
(R7 cả ba: gộp quan sát vào spam LN_204 / ET-RFT-02)

## Trạng thái build (probe 2026-09-09)

UC-00/01/02/03 = có thể CHƯA → **cố ý gen**; dự kiến BLOCKED tới khi Dev báo.  
UC-04 MỘT PHẦN · UC-05 MỘT PHẦN.

## Đã cân nhắc

- LN_211 = mốc ID / Not test (double submit đã có LN_68/165) — không đo lại.
- Sửa LN_82 bộ cũ: vẫn ngoài phạm vi.
