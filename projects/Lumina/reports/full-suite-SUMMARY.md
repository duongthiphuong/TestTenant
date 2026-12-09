# Lumina Full-Suite Reports Summary (Merged 199 files)

---
## LESSONS.md

# Bài học — Lumina OCR 2026-08-13

## L1 — Tạo dataset tự sinh trợ lý
Mỗi `POST /api/v1/datasets` sinh thêm chat `Trợ lý AI <tên bộ>`. Runner lại tạo `QA-AUTOTEST-OCR-auto-<slug>` → mỗi nhóm 2 trợ lý. Lần sau: tìm trợ lý hệ thống theo tên dataset rồi tái sử dụng.

## L2 — DONE nhưng 0 chunk (BLR-20)
Ảnh mờ cực đại: `run=DONE`, `progress=1`, `chunk_count=0`. Đúng anti-pattern ING-009. Nên có case riêng cho ngưỡng gãy nhóm mờ, không gộp với «OCR ổn».

## L3 — 5 file nhẹ nhất theo byte
`pickLightFiles` sort theo size → hay trúng mẫu khó (IMG-20, BLR-20). README: STT 01 dễ → 20 khó. Muốn đo năng lực điển hình thì lấy 01–05; muốn ngưỡng gãy thì lấy cuối thang.

## L4 — PRT không phải OCR
PDF có lớp text. PRT-03 CER 0%; PRT-09/13/14/04 lệch nhiều → nghi bóc tách/chunk, sửa tầng này trước khi đổ lỗi OCR.

## L5 — Bảng
5/5 TBL CER > 50%. Ưu tiên bug bóc tách bảng hơn OCR chữ.

## L6 — Dataset OCR-IMG xóa rồi vẫn còn trợ lý
`DELETE /api/v1/datasets {ids}` không xóa chat auto. Phải `DELETE /api/v1/chats/{id}` (đã dọn 2 chat IMG trong sweeper).


---
## SO-SANH.md

# IMG-01 — IMG-01.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 72.18% | 27,82% | r1-ui-chunks.png |
| L2 (reload) | PASS | 72.18% | 27,82% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~72,18%. CER 27,82%. KHÔNG ĐẠT. [ui 1234c, cuộn 827px]
- L2: Khớp ~72,18%. CER 27,82%. KHÔNG ĐẠT. [ui 1234c, cuộn 827px]


---
## SO-SANH.md

# IMG-02 — IMG-02.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 90.46% | 9,54% | r1-ui-chunks.png |
| L2 (reload) | PASS | 90.46% | 9,54% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~90,46%. CER 9,54%. TẠM ĐƯỢC. [ui 1134c, cuộn 786px]
- L2: Khớp ~90,46%. CER 9,54%. TẠM ĐƯỢC. [ui 1134c, cuộn 786px]


---
## SO-SANH.md

# IMG-03 — IMG-03.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 68.07% | 31,93% | r1-ui-chunks.png |
| L2 (reload) | PASS | 68.07% | 31,93% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~68,07%. CER 31,93%. KHÔNG ĐẠT. [ui 838c, cuộn 827px]
- L2: Khớp ~68,07%. CER 31,93%. KHÔNG ĐẠT. [ui 838c, cuộn 827px]


---
## SO-SANH.md

# IMG-04 — IMG-04.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 34.49% | 65,51% | r1-ui-chunks.png |
| L2 (reload) | PASS | 34.49% | 65,51% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~34,49%. CER 65,51%. KHÔNG ĐẠT. [ui 662c, cuộn 827px]
- L2: Khớp ~34,49%. CER 65,51%. KHÔNG ĐẠT. [ui 662c, cuộn 827px]


---
## SO-SANH.md

# IMG-05 — IMG-05.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 89.28% | 10,72% | r1-ui-chunks.png |
| L2 (reload) | PASS | 89.28% | 10,72% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~89,28%. CER 10,72%. TẠM ĐƯỢC. [ui 1283c, cuộn 672px]
- L2: Khớp ~89,28%. CER 10,72%. TẠM ĐƯỢC. [ui 1283c, cuộn 672px]


---
## SO-SANH.md

# IMG-06 — IMG-06.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 84.16% | 15,84% | r1-ui-chunks.png |
| L2 (reload) | PASS | 84.16% | 15,84% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~84,16%. CER 15,84%. KHÔNG ĐẠT. [ui 1058c, cuộn 764px]
- L2: Khớp ~84,16%. CER 15,84%. KHÔNG ĐẠT. [ui 1058c, cuộn 764px]


---
## SO-SANH.md

# IMG-07 — IMG-07.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 87.5% | 12,50% | r1-ui-chunks.png |
| L2 (reload) | PASS | 87.5% | 12,50% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~87,5%. CER 12,50%. TẠM ĐƯỢC. [ui 970c, cuộn 895px]
- L2: Khớp ~87,5%. CER 12,50%. TẠM ĐƯỢC. [ui 970c, cuộn 895px]


---
## SO-SANH.md

# IMG-08 — IMG-08.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 89.66% | 10,34% | r1-ui-chunks.png |
| L2 (reload) | PASS | 89.66% | 10,34% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~89,66%. CER 10,34%. TẠM ĐƯỢC. [ui 1140c, cuộn 1063px]
- L2: Khớp ~89,66%. CER 10,34%. TẠM ĐƯỢC. [ui 1140c, cuộn 1063px]


---
## SO-SANH.md

# IMG-09 — IMG-09.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 51.32% | 48,68% | r1-ui-chunks.png |
| L2 (reload) | PASS | 51.32% | 48,68% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~51,32%. CER 48,68%. KHÔNG ĐẠT. [ui 902c, cuộn 827px]
- L2: Khớp ~51,32%. CER 48,68%. KHÔNG ĐẠT. [ui 902c, cuộn 827px]


---
## SO-SANH.md

# IMG-10 — IMG-10.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 68.71% | 31,29% | r1-ui-chunks.png |
| L2 (reload) | PASS | 68.71% | 31,29% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~68,71%. CER 31,29%. KHÔNG ĐẠT. [ui 1106c, cuộn 827px]
- L2: Khớp ~68,71%. CER 31,29%. KHÔNG ĐẠT. [ui 1106c, cuộn 827px]


---
## SO-SANH.md

# IMG-11 — IMG-11.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 92.63% | 7,37% | r1-ui-chunks.png |
| L2 (reload) | PASS | 92.63% | 7,37% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~92,63%. CER 7,37%. TẠM ĐƯỢC. [ui 1085c, cuộn 695px]
- L2: Khớp ~92,63%. CER 7,37%. TẠM ĐƯỢC. [ui 1085c, cuộn 695px]


---
## SO-SANH.md

# IMG-12 — IMG-12.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 90.35% | 9,65% | r1-ui-chunks.png |
| L2 (reload) | PASS | 90.35% | 9,65% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~90,35%. CER 9,65%. TẠM ĐƯỢC. [ui 1110c, cuộn 763px]
- L2: Khớp ~90,35%. CER 9,65%. TẠM ĐƯỢC. [ui 1110c, cuộn 763px]


---
## SO-SANH.md

# IMG-13 — IMG-13.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 68.34% | 31,66% | r1-ui-chunks.png |
| L2 (reload) | PASS | 68.34% | 31,66% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~68,34%. CER 31,66%. KHÔNG ĐẠT. [ui 833c, cuộn 827px]
- L2: Khớp ~68,34%. CER 31,66%. KHÔNG ĐẠT. [ui 833c, cuộn 827px]


---
## SO-SANH.md

# IMG-14 — IMG-14.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 33.99% | 66,01% | r1-ui-chunks.png |
| L2 (reload) | PASS | 34.24% | 65,76% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.25
- L1: Khớp ~33,99%. CER 66,01%. KHÔNG ĐẠT. [ui 664c, cuộn 827px]
- L2: Khớp ~34,24%. CER 65,76%. KHÔNG ĐẠT. [ui 664c, cuộn 827px]


---
## SO-SANH.md

# IMG-15 — IMG-15.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 87.15% | 12,85% | r1-ui-chunks.png |
| L2 (reload) | PASS | 87.15% | 12,85% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~87,15%. CER 12,85%. TẠM ĐƯỢC. [ui 1235c, cuộn 695px]
- L2: Khớp ~87,15%. CER 12,85%. TẠM ĐƯỢC. [ui 1235c, cuộn 695px]


---
## SO-SANH.md

# IMG-16 — IMG-16.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 83.82% | 16,18% | r1-ui-chunks.png |
| L2 (reload) | PASS | 83.82% | 16,18% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~83,82%. CER 16,18%. KHÔNG ĐẠT. [ui 1056c, cuộn 741px]
- L2: Khớp ~83,82%. CER 16,18%. KHÔNG ĐẠT. [ui 1056c, cuộn 741px]


---
## SO-SANH.md

# IMG-17 — IMG-17.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 87.07% | 12,93% | r1-ui-chunks.png |
| L2 (reload) | PASS | 87.07% | 12,93% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~87,07%. CER 12,93%. TẠM ĐƯỢC. [ui 1064c, cuộn 1004px]
- L2: Khớp ~87,07%. CER 12,93%. TẠM ĐƯỢC. [ui 1064c, cuộn 1004px]


---
## SO-SANH.md

# IMG-18 — IMG-18.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 91.45% | 8,55% | r1-ui-chunks.png |
| L2 (reload) | PASS | 91.45% | 8,55% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~91,45%. CER 8,55%. TẠM ĐƯỢC. [ui 1025c, cuộn 954px]
- L2: Khớp ~91,45%. CER 8,55%. TẠM ĐƯỢC. [ui 1025c, cuộn 954px]


---
## SO-SANH.md

# IMG-19 — IMG-19.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 52.05% | 47,95% | r1-ui-chunks.png |
| L2 (reload) | PASS | 52.05% | 47,95% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~52,05%. CER 47,95%. KHÔNG ĐẠT. [ui 915c, cuộn 827px]
- L2: Khớp ~52,05%. CER 47,95%. KHÔNG ĐẠT. [ui 915c, cuộn 827px]


---
## SO-SANH.md

# IMG-20 — IMG-20.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 68.2% | 31,80% | r1-ui-chunks.png |
| L2 (reload) | PASS | 68.2% | 31,80% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~68,2%. CER 31,80%. KHÔNG ĐẠT. [ui 1104c, cuộn 827px]
- L2: Khớp ~68,2%. CER 31,80%. KHÔNG ĐẠT. [ui 1104c, cuộn 827px]


---
## BAO-CAO.md

# Nhóm Ảnh scan (`anh`)

| File | L1 | Khớp L1 | CER L1 | L2 | Khớp L2 | CER L2 | Δ khớp | Reload |
|---|---|---:|---:|---|---:|---:|---:|---|
| [IMG-01](01-IMG-01/SO-SANH.md) | PASS | 72.18% | 27,82% | PASS | 72.18% | 27,82% | 0.00 | xu-ly-lai+modal |


---
## SO-SANH.md

# TBL-01 — TBL-01.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 88.6% | 11,40% | r1-ui-chunks.png |
| L2 (reload) | PASS | 88.6% | 11,40% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~88,6%. CER 11,40%. TẠM ĐƯỢC. [ui 1044c, cuộn 1015px]
- L2: Khớp ~88,6%. CER 11,40%. TẠM ĐƯỢC. [ui 1044c, cuộn 1015px]


---
## SO-SANH.md

# TBL-02 — TBL-02.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 81% | 19,00% | r1-ui-chunks.png |
| L2 (reload) | PASS | 81% | 19,00% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~81%. CER 19,00%. KHÔNG ĐẠT. [ui 782c, cuộn 797px]
- L2: Khớp ~81%. CER 19,00%. KHÔNG ĐẠT. [ui 782c, cuộn 797px]


---
## SO-SANH.md

# TBL-03 — TBL-03.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 86.9% | 13,10% | r1-ui-chunks.png |
| L2 (reload) | PASS | 86.9% | 13,10% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~86,9%. CER 13,10%. TẠM ĐƯỢC. [ui 1130c, cuộn 870px]
- L2: Khớp ~86,9%. CER 13,10%. TẠM ĐƯỢC. [ui 1130c, cuộn 870px]


---
## SO-SANH.md

# TBL-04 — TBL-04.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 84.14% | 15,86% | r1-ui-chunks.png |
| L2 (reload) | PASS | 84.14% | 15,86% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~84,14%. CER 15,86%. KHÔNG ĐẠT. [ui 1281c, cuộn 1196px]
- L2: Khớp ~84,14%. CER 15,86%. KHÔNG ĐẠT. [ui 1281c, cuộn 1196px]


---
## SO-SANH.md

# TBL-05 — TBL-05.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 90.51% | 9,49% | r1-ui-chunks.png |
| L2 (reload) | PASS | 90.51% | 9,49% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~90,51%. CER 9,49%. TẠM ĐƯỢC. [ui 1309c, cuộn 1287px]
- L2: Khớp ~90,51%. CER 9,49%. TẠM ĐƯỢC. [ui 1309c, cuộn 1287px]


---
## SO-SANH.md

# TBL-06 — TBL-06.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 49.92% | 50,08% | r1-ui-chunks.png |
| L2 (reload) | PASS | 49.92% | 50,08% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~49,92%. CER 50,08%. KHÔNG ĐẠT. [ui 889c, cuộn 827px]
- L2: Khớp ~49,92%. CER 50,08%. KHÔNG ĐẠT. [ui 889c, cuộn 827px]


---
## SO-SANH.md

# TBL-07 — TBL-07.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 83.83% | 16,17% | r1-ui-chunks.png |
| L2 (reload) | PASS | 83.83% | 16,17% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~83,83%. CER 16,17%. KHÔNG ĐẠT. [ui 1050c, cuộn 764px]
- L2: Khớp ~83,83%. CER 16,17%. KHÔNG ĐẠT. [ui 1050c, cuộn 764px]


---
## SO-SANH.md

# TBL-08 — TBL-08.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 89.21% | 10,79% | r1-ui-chunks.png |
| L2 (reload) | PASS | 89.21% | 10,79% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~89,21%. CER 10,79%. TẠM ĐƯỢC. [ui 1053c, cuộn 949px]
- L2: Khớp ~89,21%. CER 10,79%. TẠM ĐƯỢC. [ui 1053c, cuộn 949px]


---
## SO-SANH.md

# TBL-09 — TBL-09.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 93.33% | 6,67% | r1-ui-chunks.png |
| L2 (reload) | PASS | 93.33% | 6,67% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~93,33%. CER 6,67%. TẠM ĐƯỢC. [ui 1175c, cuộn 1086px]
- L2: Khớp ~93,33%. CER 6,67%. TẠM ĐƯỢC. [ui 1175c, cuộn 1086px]


---
## SO-SANH.md

# TBL-10 — TBL-10.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 51.33% | 48,67% | r1-ui-chunks.png |
| L2 (reload) | PASS | 51.33% | 48,67% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~51,33%. CER 48,67%. KHÔNG ĐẠT. [ui 899c, cuộn 827px]
- L2: Khớp ~51,33%. CER 48,67%. KHÔNG ĐẠT. [ui 899c, cuộn 827px]


---
## SO-SANH.md

# TBL-11 — TBL-11.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 84.04% | 15,96% | r1-ui-chunks.png |
| L2 (reload) | PASS | 84.04% | 15,96% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~84,04%. CER 15,96%. KHÔNG ĐẠT. [ui 1083c, cuộn 795px]
- L2: Khớp ~84,04%. CER 15,96%. KHÔNG ĐẠT. [ui 1083c, cuộn 795px]


---
## SO-SANH.md

# TBL-12 — TBL-12.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 88.78% | 11,22% | r1-ui-chunks.png |
| L2 (reload) | PASS | 88.68% | 11,32% | r2-ui-chunks.png |

- Δ khớp L2−L1: -0.10
- L1: Khớp ~88,78%. CER 11,22%. TẠM ĐƯỢC. [ui 1072c, cuộn 767px]
- L2: Khớp ~88,68%. CER 11,32%. TẠM ĐƯỢC. [ui 1072c, cuộn 767px]


---
## SO-SANH.md

# TBL-13 — TBL-13.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 93.03% | 6,97% | r1-ui-chunks.png |
| L2 (reload) | PASS | 93.22% | 6,78% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.19
- L1: Khớp ~93,03%. CER 6,97%. TẠM ĐƯỢC. [ui 1157c, cuộn 1086px]
- L2: Khớp ~93,22%. CER 6,78%. TẠM ĐƯỢC. [ui 1158c, cuộn 1086px]


---
## SO-SANH.md

# TBL-14 — TBL-14.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 83.71% | 16,29% | r1-ui-chunks.png |
| L2 (reload) | PASS | 83.71% | 16,29% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~83,71%. CER 16,29%. KHÔNG ĐẠT. [ui 756c, cuộn 713px]
- L2: Khớp ~83,71%. CER 16,29%. KHÔNG ĐẠT. [ui 756c, cuộn 713px]


---
## SO-SANH.md

# TBL-15 — TBL-15.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 83.68% | 16,32% | r1-ui-chunks.png |
| L2 (reload) | PASS | 83.68% | 16,32% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~83,68%. CER 16,32%. KHÔNG ĐẠT. [ui 1069c, cuộn 741px]
- L2: Khớp ~83,68%. CER 16,32%. KHÔNG ĐẠT. [ui 1069c, cuộn 741px]


---
## SO-SANH.md

# TBL-16 — TBL-16.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 88.97% | 11,03% | r1-ui-chunks.png |
| L2 (reload) | PASS | 88.88% | 11,12% | r2-ui-chunks.png |

- Δ khớp L2−L1: -0.09
- L1: Khớp ~88,97%. CER 11,03%. TẠM ĐƯỢC. [ui 1127c, cuộn 1058px]
- L2: Khớp ~88,88%. CER 11,12%. TẠM ĐƯỢC. [ui 1127c, cuộn 1058px]


---
## SO-SANH.md

# TBL-17 — TBL-17.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 90.03% | 9,97% | r1-ui-chunks.png |
| L2 (reload) | PASS | 90.3% | 9,70% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.27
- L1: Khớp ~90,03%. CER 9,97%. TẠM ĐƯỢC. [ui 1243c, cuộn 1058px]
- L2: Khớp ~90,3%. CER 9,70%. TẠM ĐƯỢC. [ui 1243c, cuộn 1058px]


---
## SO-SANH.md

# TBL-18 — TBL-18.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 55.08% | 44,92% | r1-ui-chunks.png |
| L2 (reload) | PASS | 55.08% | 44,92% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~55,08%. CER 44,92%. KHÔNG ĐẠT. [ui 871c, cuộn 827px]
- L2: Khớp ~55,08%. CER 44,92%. KHÔNG ĐẠT. [ui 871c, cuộn 827px]


---
## SO-SANH.md

# TBL-19 — TBL-19.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 83.67% | 16,33% | r1-ui-chunks.png |
| L2 (reload) | PASS | 83.67% | 16,33% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~83,67%. CER 16,33%. KHÔNG ĐẠT. [ui 1071c, cuộn 764px]
- L2: Khớp ~83,67%. CER 16,33%. KHÔNG ĐẠT. [ui 1071c, cuộn 764px]


---
## SO-SANH.md

# TBL-20 — TBL-20.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 89.5% | 10,50% | r1-ui-chunks.png |
| L2 (reload) | PASS | 89.5% | 10,50% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~89,5%. CER 10,50%. TẠM ĐƯỢC. [ui 1336c, cuộn 1154px]
- L2: Khớp ~89,5%. CER 10,50%. TẠM ĐƯỢC. [ui 1336c, cuộn 1154px]


---
## BAO-CAO.md

# Nhóm Bảng (`bang`)

| File | L1 | Khớp L1 | CER L1 | L2 | Khớp L2 | CER L2 | Δ khớp | Reload |
|---|---|---:|---:|---|---:|---:|---:|---|
| [TBL-01](01-TBL-01/SO-SANH.md) | PASS | 88.6% | 11,40% | PASS | 88.6% | 11,40% | 0.00 | xu-ly-lai+modal |
| [TBL-02](02-TBL-02/SO-SANH.md) | PASS | 81% | 19,00% | PASS | 81% | 19,00% | 0.00 | xu-ly-lai+modal |
| [TBL-03](03-TBL-03/SO-SANH.md) | PASS | 86.9% | 13,10% | PASS | 86.9% | 13,10% | 0.00 | xu-ly-lai+modal |
| [TBL-04](04-TBL-04/SO-SANH.md) | PASS | 84.14% | 15,86% | PASS | 84.14% | 15,86% | 0.00 | xu-ly-lai+modal |
| [TBL-05](05-TBL-05/SO-SANH.md) | PASS | 90.51% | 9,49% | PASS | 90.51% | 9,49% | 0.00 | xu-ly-lai+modal |
| [TBL-06](06-TBL-06/SO-SANH.md) | PASS | 49.92% | 50,08% | PASS | 49.92% | 50,08% | 0.00 | xu-ly-lai+modal |
| [TBL-07](07-TBL-07/SO-SANH.md) | PASS | 83.83% | 16,17% | PASS | 83.83% | 16,17% | 0.00 | xu-ly-lai+modal |
| [TBL-08](08-TBL-08/SO-SANH.md) | PASS | 89.21% | 10,79% | PASS | 89.21% | 10,79% | 0.00 | xu-ly-lai+modal |
| [TBL-09](09-TBL-09/SO-SANH.md) | PASS | 93.33% | 6,67% | PASS | 93.33% | 6,67% | 0.00 | xu-ly-lai+modal |
| [TBL-10](10-TBL-10/SO-SANH.md) | PASS | 51.33% | 48,67% | PASS | 51.33% | 48,67% | 0.00 | xu-ly-lai+modal |
| [TBL-11](11-TBL-11/SO-SANH.md) | PASS | 84.04% | 15,96% | PASS | 84.04% | 15,96% | 0.00 | xu-ly-lai+modal |
| [TBL-12](12-TBL-12/SO-SANH.md) | PASS | 88.78% | 11,22% | PASS | 88.68% | 11,32% | -0.10 | xu-ly-lai+modal |
| [TBL-13](13-TBL-13/SO-SANH.md) | PASS | 93.03% | 6,97% | PASS | 93.22% | 6,78% | 0.19 | xu-ly-lai+modal |
| [TBL-14](14-TBL-14/SO-SANH.md) | PASS | 83.71% | 16,29% | PASS | 83.71% | 16,29% | 0.00 | xu-ly-lai+modal |
| [TBL-15](15-TBL-15/SO-SANH.md) | PASS | 83.68% | 16,32% | PASS | 83.68% | 16,32% | 0.00 | xu-ly-lai+modal |
| [TBL-16](16-TBL-16/SO-SANH.md) | PASS | 88.97% | 11,03% | PASS | 88.88% | 11,12% | -0.09 | xu-ly-lai+modal |
| [TBL-17](17-TBL-17/SO-SANH.md) | PASS | 90.03% | 9,97% | PASS | 90.3% | 9,70% | 0.27 | xu-ly-lai+modal |
| [TBL-18](18-TBL-18/SO-SANH.md) | PASS | 55.08% | 44,92% | PASS | 55.08% | 44,92% | 0.00 | xu-ly-lai+modal |
| [TBL-19](19-TBL-19/SO-SANH.md) | PASS | 83.67% | 16,33% | PASS | 83.67% | 16,33% | 0.00 | xu-ly-lai+modal |
| [TBL-20](20-TBL-20/SO-SANH.md) | PASS | 89.5% | 10,50% | PASS | 89.5% | 10,50% | 0.00 | xu-ly-lai+modal |


---
## SO-SANH.md

# PRT-01 — PRT-01.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 92.26% | 7,74% | r1-ui-chunks.png |
| L2 (reload) | PASS | 92.26% | 7,74% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~92,26%. CER 7,74%. TẠM ĐƯỢC. [ui 1014c, cuộn 733px]
- L2: Khớp ~92,26%. CER 7,74%. TẠM ĐƯỢC. [ui 1014c, cuộn 733px]


---
## SO-SANH.md

# PRT-02 — PRT-02.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 91.74% | 8,26% | r1-ui-chunks.png |
| L2 (reload) | PASS | 91.74% | 8,26% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~91,74%. CER 8,26%. TẠM ĐƯỢC. [ui 1124c, cuộn 846px]
- L2: Khớp ~91,74%. CER 8,26%. TẠM ĐƯỢC. [ui 1124c, cuộn 846px]


---
## SO-SANH.md

# PRT-03 — PRT-03.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 0% | 131,50% | r1-ui-chunks.png |
| L2 (reload) | PASS | 0% | 131,50% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~0%. CER 131,50%. KHÔNG ĐẠT. [ui 1433c, cuộn 827px]
- L2: Khớp ~0%. CER 131,50%. KHÔNG ĐẠT. [ui 1433c, cuộn 827px]


---
## SO-SANH.md

# PRT-04 — PRT-04.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 0% | 182,31% | r1-ui-chunks.png |
| L2 (reload) | PASS | 0% | 182,31% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~0%. CER 182,31%. KHÔNG ĐẠT. [ui 1101c, cuộn 827px]
- L2: Khớp ~0%. CER 182,31%. KHÔNG ĐẠT. [ui 1101c, cuộn 827px]


---
## SO-SANH.md

# PRT-05 — PRT-05.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 84.13% | 15,87% | r1-ui-chunks.png |
| L2 (reload) | PASS | 84.13% | 15,87% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~84,13%. CER 15,87%. KHÔNG ĐẠT. [ui 1296c, cuộn 778px]
- L2: Khớp ~84,13%. CER 15,87%. KHÔNG ĐẠT. [ui 1296c, cuộn 778px]


---
## SO-SANH.md

# PRT-06 — PRT-06.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 77.96% | 22,04% | r1-ui-chunks.png |
| L2 (reload) | PASS | 77.96% | 22,04% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~77,96%. CER 22,04%. KHÔNG ĐẠT. [ui 1109c, cuộn 870px]
- L2: Khớp ~77,96%. CER 22,04%. KHÔNG ĐẠT. [ui 1109c, cuộn 870px]


---
## SO-SANH.md

# PRT-07 — PRT-07.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 86.34% | 13,66% | r1-ui-chunks.png |
| L2 (reload) | PASS | 86.34% | 13,66% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~86,34%. CER 13,66%. TẠM ĐƯỢC. [ui 1290c, cuộn 1242px]
- L2: Khớp ~86,34%. CER 13,66%. TẠM ĐƯỢC. [ui 1290c, cuộn 1242px]


---
## SO-SANH.md

# PRT-08 — PRT-08.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 93.72% | 6,28% | r1-ui-chunks.png |
| L2 (reload) | PASS | 93.72% | 6,28% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~93,72%. CER 6,28%. TẠM ĐƯỢC. [ui 1266c, cuộn 1255px]
- L2: Khớp ~93,72%. CER 6,28%. TẠM ĐƯỢC. [ui 1266c, cuộn 1255px]


---
## SO-SANH.md

# PRT-09 — PRT-09.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 0% | 153,02% | r1-ui-chunks.png |
| L2 (reload) | PASS | 0% | 153,02% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~0%. CER 153,02%. KHÔNG ĐẠT. [ui 1551c, cuộn 827px]
- L2: Khớp ~0%. CER 153,02%. KHÔNG ĐẠT. [ui 1551c, cuộn 827px]


---
## SO-SANH.md

# PRT-10 — PRT-10.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 0% | 137,85% | r1-ui-chunks.png |
| L2 (reload) | PASS | 0% | 137,85% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~0%. CER 137,85%. KHÔNG ĐẠT. [ui 2017c, cuộn 827px]
- L2: Khớp ~0%. CER 137,85%. KHÔNG ĐẠT. [ui 2017c, cuộn 827px]


---
## SO-SANH.md

# PRT-11 — PRT-11.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 92.37% | 7,63% | r1-ui-chunks.png |
| L2 (reload) | PASS | 92.37% | 7,63% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~92,37%. CER 7,63%. TẠM ĐƯỢC. [ui 1002c, cuộn 733px]
- L2: Khớp ~92,37%. CER 7,63%. TẠM ĐƯỢC. [ui 1002c, cuộn 733px]


---
## SO-SANH.md

# PRT-12 — PRT-12.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 91.97% | 8,03% | r1-ui-chunks.png |
| L2 (reload) | PASS | 91.97% | 8,03% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~91,97%. CER 8,03%. TẠM ĐƯỢC. [ui 1155c, cuộn 846px]
- L2: Khớp ~91,97%. CER 8,03%. TẠM ĐƯỢC. [ui 1155c, cuộn 846px]


---
## SO-SANH.md

# PRT-13 — PRT-13.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 0% | 150,15% | r1-ui-chunks.png |
| L2 (reload) | PASS | 0% | 150,15% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~0%. CER 150,15%. KHÔNG ĐẠT. [ui 1616c, cuộn 827px]
- L2: Khớp ~0%. CER 150,15%. KHÔNG ĐẠT. [ui 1616c, cuộn 827px]


---
## SO-SANH.md

# PRT-14 — PRT-14.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 0% | 180,45% | r1-ui-chunks.png |
| L2 (reload) | PASS | 0% | 180,45% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~0%. CER 180,45%. KHÔNG ĐẠT. [ui 1119c, cuộn 827px]
- L2: Khớp ~0%. CER 180,45%. KHÔNG ĐẠT. [ui 1119c, cuộn 827px]


---
## SO-SANH.md

# PRT-15 — PRT-15.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 40.34% | 59,66% | r1-ui-chunks.png |
| L2 (reload) | PASS | 40.34% | 59,66% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~40,34%. CER 59,66%. KHÔNG ĐẠT. [ui 1639c, cuộn 915px]
- L2: Khớp ~40,34%. CER 59,66%. KHÔNG ĐẠT. [ui 1639c, cuộn 915px]


---
## SO-SANH.md

# PRT-16 — PRT-16.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 57.66% | 42,34% | r1-ui-chunks.png |
| L2 (reload) | PASS | 57.66% | 42,34% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~57,66%. CER 42,34%. KHÔNG ĐẠT. [ui 1327c, cuộn 961px]
- L2: Khớp ~57,66%. CER 42,34%. KHÔNG ĐẠT. [ui 1327c, cuộn 961px]


---
## SO-SANH.md

# PRT-17 — PRT-17.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 79.13% | 20,87% | r1-ui-chunks.png |
| L2 (reload) | PASS | 79.13% | 20,87% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~79,13%. CER 20,87%. KHÔNG ĐẠT. [ui 1012c, cuộn 787px]
- L2: Khớp ~79,13%. CER 20,87%. KHÔNG ĐẠT. [ui 1012c, cuộn 787px]


---
## SO-SANH.md

# PRT-18 — PRT-18.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 90.2% | 9,80% | r1-ui-chunks.png |
| L2 (reload) | PASS | 90.2% | 9,80% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~90,2%. CER 9,80%. TẠM ĐƯỢC. [ui 1202c, cuộn 1155px]
- L2: Khớp ~90,2%. CER 9,80%. TẠM ĐƯỢC. [ui 1202c, cuộn 1155px]


---
## SO-SANH.md

# PRT-19 — PRT-19.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 81.71% | 18,29% | r1-ui-chunks.png |
| L2 (reload) | PASS | 81.71% | 18,29% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~81,71%. CER 18,29%. KHÔNG ĐẠT. [ui 715c, cuộn 742px]
- L2: Khớp ~81,71%. CER 18,29%. KHÔNG ĐẠT. [ui 715c, cuộn 742px]


---
## SO-SANH.md

# PRT-20 — PRT-20.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 83.35% | 16,65% | r1-ui-chunks.png |
| L2 (reload) | PASS | 83.35% | 16,65% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~83,35%. CER 16,65%. KHÔNG ĐẠT. [ui 1002c, cuộn 755px]
- L2: Khớp ~83,35%. CER 16,65%. KHÔNG ĐẠT. [ui 1002c, cuộn 755px]


---
## BAO-CAO.md

# Nhóm In (PDF text) (`in`)

| File | L1 | Khớp L1 | CER L1 | L2 | Khớp L2 | CER L2 | Δ khớp | Reload |
|---|---|---:|---:|---|---:|---:|---:|---|
| [PRT-01](01-PRT-01/SO-SANH.md) | PASS | 92.26% | 7,74% | PASS | 92.26% | 7,74% | 0.00 | xu-ly-lai+modal |
| [PRT-02](02-PRT-02/SO-SANH.md) | PASS | 91.74% | 8,26% | PASS | 91.74% | 8,26% | 0.00 | xu-ly-lai+modal |
| [PRT-03](03-PRT-03/SO-SANH.md) | PASS | 0% | 131,50% | PASS | 0% | 131,50% | 0.00 | xu-ly-lai+modal |
| [PRT-04](04-PRT-04/SO-SANH.md) | PASS | 0% | 182,31% | PASS | 0% | 182,31% | 0.00 | xu-ly-lai+modal |
| [PRT-05](05-PRT-05/SO-SANH.md) | PASS | 84.13% | 15,87% | PASS | 84.13% | 15,87% | 0.00 | xu-ly-lai+modal |
| [PRT-06](06-PRT-06/SO-SANH.md) | PASS | 77.96% | 22,04% | PASS | 77.96% | 22,04% | 0.00 | xu-ly-lai+modal |
| [PRT-07](07-PRT-07/SO-SANH.md) | PASS | 86.34% | 13,66% | PASS | 86.34% | 13,66% | 0.00 | xu-ly-lai+modal |
| [PRT-08](08-PRT-08/SO-SANH.md) | PASS | 93.72% | 6,28% | PASS | 93.72% | 6,28% | 0.00 | xu-ly-lai+modal |
| [PRT-09](09-PRT-09/SO-SANH.md) | PASS | 0% | 153,02% | PASS | 0% | 153,02% | 0.00 | xu-ly-lai+modal |
| [PRT-10](10-PRT-10/SO-SANH.md) | PASS | 0% | 137,85% | PASS | 0% | 137,85% | 0.00 | xu-ly-lai+modal |
| [PRT-11](11-PRT-11/SO-SANH.md) | PASS | 92.37% | 7,63% | PASS | 92.37% | 7,63% | 0.00 | xu-ly-lai+modal |
| [PRT-12](12-PRT-12/SO-SANH.md) | PASS | 91.97% | 8,03% | PASS | 91.97% | 8,03% | 0.00 | xu-ly-lai+modal |
| [PRT-13](13-PRT-13/SO-SANH.md) | PASS | 0% | 150,15% | PASS | 0% | 150,15% | 0.00 | xu-ly-lai+modal |
| [PRT-14](14-PRT-14/SO-SANH.md) | PASS | 0% | 180,45% | PASS | 0% | 180,45% | 0.00 | xu-ly-lai+modal |
| [PRT-15](15-PRT-15/SO-SANH.md) | PASS | 40.34% | 59,66% | PASS | 40.34% | 59,66% | 0.00 | xu-ly-lai+modal |
| [PRT-16](16-PRT-16/SO-SANH.md) | PASS | 57.66% | 42,34% | PASS | 57.66% | 42,34% | 0.00 | xu-ly-lai+modal |
| [PRT-17](17-PRT-17/SO-SANH.md) | PASS | 79.13% | 20,87% | PASS | 79.13% | 20,87% | 0.00 | xu-ly-lai+modal |
| [PRT-18](18-PRT-18/SO-SANH.md) | PASS | 90.2% | 9,80% | PASS | 90.2% | 9,80% | 0.00 | xu-ly-lai+modal |
| [PRT-19](19-PRT-19/SO-SANH.md) | PASS | 81.71% | 18,29% | PASS | 81.71% | 18,29% | 0.00 | xu-ly-lai+modal |
| [PRT-20](20-PRT-20/SO-SANH.md) | PASS | 83.35% | 16,65% | PASS | 83.35% | 16,65% | 0.00 | xu-ly-lai+modal |


---
## SO-SANH.md

# BLR-01 — BLR-01.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 92.65% | 7,35% | r1-ui-chunks.png |
| L2 (reload) | PASS | 92.65% | 7,35% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~92,65%. CER 7,35%. TẠM ĐƯỢC. [ui 1102c, cuộn 695px]
- L2: Khớp ~92,65%. CER 7,35%. TẠM ĐƯỢC. [ui 1102c, cuộn 695px]


---
## SO-SANH.md

# BLR-02 — BLR-02.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 90.58% | 9,42% | r1-ui-chunks.png |
| L2 (reload) | PASS | 90.58% | 9,42% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~90,58%. CER 9,42%. TẠM ĐƯỢC. [ui 1097c, cuộn 763px]
- L2: Khớp ~90,58%. CER 9,42%. TẠM ĐƯỢC. [ui 1097c, cuộn 763px]


---
## SO-SANH.md

# BLR-03 — BLR-03.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 68.55% | 31,45% | r1-ui-chunks.png |
| L2 (reload) | PASS | 68.55% | 31,45% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~68,55%. CER 31,45%. KHÔNG ĐẠT. [ui 831c, cuộn 827px]
- L2: Khớp ~68,55%. CER 31,45%. KHÔNG ĐẠT. [ui 831c, cuộn 827px]


---
## SO-SANH.md

# BLR-04 — BLR-04.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 35.05% | 64,95% | r1-ui-chunks.png |
| L2 (reload) | PASS | 35.05% | 64,95% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~35,05%. CER 64,95%. KHÔNG ĐẠT. [ui 665c, cuộn 827px]
- L2: Khớp ~35,05%. CER 64,95%. KHÔNG ĐẠT. [ui 665c, cuộn 827px]


---
## SO-SANH.md

# BLR-05 — BLR-05.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 86.96% | 13,04% | r1-ui-chunks.png |
| L2 (reload) | PASS | 86.96% | 13,04% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~86,96%. CER 13,04%. TẠM ĐƯỢC. [ui 1234c, cuộn 695px]
- L2: Khớp ~86,96%. CER 13,04%. TẠM ĐƯỢC. [ui 1234c, cuộn 695px]


---
## SO-SANH.md

# BLR-06 — BLR-06.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 81.49% | 18,51% | r1-ui-chunks.png |
| L2 (reload) | PASS | 81.49% | 18,51% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~81,49%. CER 18,51%. KHÔNG ĐẠT. [ui 1065c, cuộn 764px]
- L2: Khớp ~81,49%. CER 18,51%. KHÔNG ĐẠT. [ui 1065c, cuộn 786px]


---
## SO-SANH.md

# BLR-07 — BLR-07.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 76.81% | 23,19% | r1-ui-chunks.png |
| L2 (reload) | PASS | 76.81% | 23,19% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~76,81%. CER 23,19%. KHÔNG ĐẠT. [ui 919c, cuộn 704px]
- L2: Khớp ~76,81%. CER 23,19%. KHÔNG ĐẠT. [ui 919c, cuộn 704px]


---
## SO-SANH.md

# BLR-08 — BLR-08.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 82.67% | 17,33% | r1-ui-chunks.png |
| L2 (reload) | PASS | 82.67% | 17,33% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~82,67%. CER 17,33%. KHÔNG ĐẠT. [ui 1079c, cuộn 963px]
- L2: Khớp ~82,67%. CER 17,33%. KHÔNG ĐẠT. [ui 1079c, cuộn 963px]


---
## SO-SANH.md

# BLR-09 — BLR-09.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 28.32% | 71,68% | r1-ui-chunks.png |
| L2 (reload) | PASS | 57.61% | 42,39% | r2-ui-chunks.png |

- Δ khớp L2−L1: 29.29
- L1: Khớp ~28,32%. CER 71,68%. KHÔNG ĐẠT. [ui 885c, cuộn 827px]
- L2: Khớp ~57,61%. CER 42,39%. KHÔNG ĐẠT. [ui 695c, cuộn 818px]


---
## SO-SANH.md

# BLR-10 — BLR-10.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 37.14% | 62,86% | r1-ui-chunks.png |
| L2 (reload) | PASS | 37.14% | 62,86% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~37,14%. CER 62,86%. KHÔNG ĐẠT. [ui 1120c, cuộn 827px]
- L2: Khớp ~37,14%. CER 62,86%. KHÔNG ĐẠT. [ui 1120c, cuộn 827px]


---
## SO-SANH.md

# BLR-11 — BLR-11.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 31.96% | 68,04% | r1-ui-chunks.png |
| L2 (reload) | PASS | 31.96% | 68,04% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~31,96%. CER 68,04%. KHÔNG ĐẠT. [ui 1160c, cuộn 827px]
- L2: Khớp ~31,96%. CER 68,04%. KHÔNG ĐẠT. [ui 1160c, cuộn 827px]


---
## SO-SANH.md

# BLR-12 — BLR-12.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 53.13% | 46,88% | r1-ui-chunks.png |
| L2 (reload) | PASS | 53.13% | 46,88% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~53,13%. CER 46,88%. KHÔNG ĐẠT. [ui 1128c, cuộn 809px]
- L2: Khớp ~53,13%. CER 46,88%. KHÔNG ĐẠT. [ui 1116c, cuộn 809px]


---
## SO-SANH.md

# BLR-13 — BLR-13.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 17.99% | 82,01% | r1-ui-chunks.png |
| L2 (reload) | PASS | 17.99% | 82,01% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~17,99%. CER 82,01%. KHÔNG ĐẠT. [ui 268c, cuộn 827px]
- L2: Khớp ~17,99%. CER 82,01%. KHÔNG ĐẠT. [ui 268c, cuộn 827px]


---
## SO-SANH.md

# BLR-14 — BLR-14.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 0% | 1101,04% | r1-ui-chunks.png |
| L2 (reload) | PASS | 0% | 1101,04% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~0%. CER 1101,04%. KHÔNG ĐẠT. [ui 4294c, cuộn 827px]
- L2: Khớp ~0%. CER 1101,04%. KHÔNG ĐẠT. [ui 4294c, cuộn 827px]


---
## SO-SANH.md

# BLR-15 — BLR-15.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 12.15% | 87,85% | r1-ui-chunks.png |
| L2 (reload) | PASS | 12.15% | 87,85% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~12,15%. CER 87,85%. KHÔNG ĐẠT. [ui 268c, cuộn 827px]
- L2: Khớp ~12,15%. CER 87,85%. KHÔNG ĐẠT. [ui 268c, cuộn 827px]


---
## SO-SANH.md

# BLR-16 — BLR-16.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 15.28% | 84,72% | r1-ui-chunks.png |
| L2 (reload) | PASS | 15.28% | 84,72% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~15,28%. CER 84,72%. KHÔNG ĐẠT. [ui 354c, cuộn 827px]
- L2: Khớp ~15,28%. CER 84,72%. KHÔNG ĐẠT. [ui 354c, cuộn 827px]


---
## SO-SANH.md

# BLR-17 — BLR-17.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 17.94% | 82,06% | r1-ui-chunks.png |
| L2 (reload) | PASS | 17.94% | 82,06% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~17,94%. CER 82,06%. KHÔNG ĐẠT. [ui 1012c, cuộn 667px]
- L2: Khớp ~17,94%. CER 82,06%. KHÔNG ĐẠT. [ui 1012c, cuộn 667px]


---
## SO-SANH.md

# BLR-18 — BLR-18.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 19.15% | 80,85% | r1-ui-chunks.png |
| L2 (reload) | PASS | 19.15% | 80,85% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~19,15%. CER 80,85%. KHÔNG ĐẠT. [ui 775c, cuộn 872px]
- L2: Khớp ~19,15%. CER 80,85%. KHÔNG ĐẠT. [ui 775c, cuộn 872px]


---
## SO-SANH.md

# BLR-19 — BLR-19.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 17.65% | 82,35% | r1-ui-chunks.png |
| L2 (reload) | PASS | 17.65% | 82,35% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~17,65%. CER 82,35%. KHÔNG ĐẠT. [ui 484c, cuộn 827px]
- L2: Khớp ~17,65%. CER 82,35%. KHÔNG ĐẠT. [ui 484c, cuộn 827px]


---
## SO-SANH.md

# BLR-20 — BLR-20.jpg

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 15.45% | 84,55% | r1-ui-chunks.png |
| L2 (reload) | PASS | 15.45% | 84,55% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~15,45%. CER 84,55%. KHÔNG ĐẠT. [ui 268c, cuộn 827px]
- L2: Khớp ~15,45%. CER 84,55%. KHÔNG ĐẠT. [ui 268c, cuộn 827px]


---
## BAO-CAO.md

# Nhóm Mờ / nhiễu (`mo`)

| File | L1 | Khớp L1 | CER L1 | L2 | Khớp L2 | CER L2 | Δ khớp | Reload |
|---|---|---:|---:|---|---:|---:|---:|---|
| [BLR-01](01-BLR-01/SO-SANH.md) | PASS | 92.65% | 7,35% | PASS | 92.65% | 7,35% | 0.00 | xu-ly-lai+modal |
| [BLR-02](02-BLR-02/SO-SANH.md) | PASS | 90.58% | 9,42% | PASS | 90.58% | 9,42% | 0.00 | xu-ly-lai+modal |
| [BLR-03](03-BLR-03/SO-SANH.md) | PASS | 68.55% | 31,45% | PASS | 68.55% | 31,45% | 0.00 | xu-ly-lai+modal |
| [BLR-04](04-BLR-04/SO-SANH.md) | PASS | 35.05% | 64,95% | PASS | 35.05% | 64,95% | 0.00 | xu-ly-lai+modal |
| [BLR-05](05-BLR-05/SO-SANH.md) | PASS | 86.96% | 13,04% | PASS | 86.96% | 13,04% | 0.00 | xu-ly-lai+modal |
| [BLR-06](06-BLR-06/SO-SANH.md) | PASS | 81.49% | 18,51% | PASS | 81.49% | 18,51% | 0.00 | xu-ly-lai+modal |
| [BLR-07](07-BLR-07/SO-SANH.md) | PASS | 76.81% | 23,19% | PASS | 76.81% | 23,19% | 0.00 | xu-ly-lai+modal |
| [BLR-08](08-BLR-08/SO-SANH.md) | PASS | 82.67% | 17,33% | PASS | 82.67% | 17,33% | 0.00 | xu-ly-lai+modal |
| [BLR-09](09-BLR-09/SO-SANH.md) | PASS | 28.32% | 71,68% | PASS | 57.61% | 42,39% | 29.29 | xu-ly-lai+modal |
| [BLR-10](10-BLR-10/SO-SANH.md) | PASS | 37.14% | 62,86% | PASS | 37.14% | 62,86% | 0.00 | xu-ly-lai+modal |
| [BLR-11](11-BLR-11/SO-SANH.md) | PASS | 31.96% | 68,04% | PASS | 31.96% | 68,04% | 0.00 | xu-ly-lai+modal |
| [BLR-12](12-BLR-12/SO-SANH.md) | PASS | 53.13% | 46,88% | PASS | 53.13% | 46,88% | 0.00 | xu-ly-lai+modal |
| [BLR-13](13-BLR-13/SO-SANH.md) | PASS | 17.99% | 82,01% | PASS | 17.99% | 82,01% | 0.00 | xu-ly-lai+dialog-or-direct |
| [BLR-14](14-BLR-14/SO-SANH.md) | PASS | 0% | 1101,04% | PASS | 0% | 1101,04% | 0.00 | xu-ly-lai+modal |
| [BLR-15](15-BLR-15/SO-SANH.md) | PASS | 12.15% | 87,85% | PASS | 12.15% | 87,85% | 0.00 | xu-ly-lai+dialog-or-direct |
| [BLR-16](16-BLR-16/SO-SANH.md) | PASS | 15.28% | 84,72% | PASS | 15.28% | 84,72% | 0.00 | xu-ly-lai+modal |
| [BLR-17](17-BLR-17/SO-SANH.md) | PASS | 17.94% | 82,06% | PASS | 17.94% | 82,06% | 0.00 | xu-ly-lai+modal |
| [BLR-18](18-BLR-18/SO-SANH.md) | PASS | 19.15% | 80,85% | PASS | 19.15% | 80,85% | 0.00 | xu-ly-lai+modal |
| [BLR-19](19-BLR-19/SO-SANH.md) | PASS | 17.65% | 82,35% | PASS | 17.65% | 82,35% | 0.00 | xu-ly-lai+modal |
| [BLR-20](20-BLR-20/SO-SANH.md) | PASS | 15.45% | 84,55% | PASS | 15.45% | 84,55% | 0.00 | xu-ly-lai+dialog-or-direct |


---
## SO-SANH.md

# HWR-01 — HWR-01.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 33% | 67,00% | r1-ui-chunks.png |
| L2 (reload) | PASS | 33% | 67,00% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~33%. CER 67,00%. KHÔNG ĐẠT. [ui 666c, cuộn 827px]
- L2: Khớp ~33%. CER 67,00%. KHÔNG ĐẠT. [ui 666c, cuộn 827px]


---
## SO-SANH.md

# HWR-02 — HWR-02.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 88.84% | 11,16% | r1-ui-chunks.png |
| L2 (reload) | PASS | 88.84% | 11,16% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~88,84%. CER 11,16%. ĐẠT. [ui 1119c, cuộn 831px]
- L2: Khớp ~88,84%. CER 11,16%. ĐẠT. [ui 1119c, cuộn 831px]


---
## SO-SANH.md

# HWR-03 — HWR-03.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 66.56% | 33,44% | r1-ui-chunks.png |
| L2 (reload) | PASS | 66.56% | 33,44% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~66,56%. CER 33,44%. KHÔNG ĐẠT. [ui 834c, cuộn 827px]
- L2: Khớp ~66,56%. CER 33,44%. KHÔNG ĐẠT. [ui 834c, cuộn 827px]


---
## SO-SANH.md

# HWR-04 — HWR-04.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 29.53% | 70,47% | r1-ui-chunks.png |
| L2 (reload) | PASS | 29.53% | 70,47% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~29,53%. CER 70,47%. KHÔNG ĐẠT. [ui 642c, cuộn 827px]
- L2: Khớp ~29,53%. CER 70,47%. KHÔNG ĐẠT. [ui 642c, cuộn 827px]


---
## SO-SANH.md

# HWR-05 — HWR-05.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 87.12% | 12,88% | r1-ui-chunks.png |
| L2 (reload) | PASS | 87.21% | 12,79% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.09
- L1: Khớp ~87,12%. CER 12,88%. ĐẠT. [ui 1103c, cuộn 809px]
- L2: Khớp ~87,21%. CER 12,79%. ĐẠT. [ui 1103c, cuộn 809px]


---
## SO-SANH.md

# HWR-06 — HWR-06.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 66.72% | 33,28% | r1-ui-chunks.png |
| L2 (reload) | PASS | 66.72% | 33,28% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~66,72%. CER 33,28%. KHÔNG ĐẠT. [ui 840c, cuộn 827px]
- L2: Khớp ~66,72%. CER 33,28%. KHÔNG ĐẠT. [ui 840c, cuộn 827px]


---
## SO-SANH.md

# HWR-07 — HWR-07.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 29.97% | 70,03% | r1-ui-chunks.png |
| L2 (reload) | PASS | 29.97% | 70,03% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~29,97%. CER 70,03%. KHÔNG ĐẠT. [ui 661c, cuộn 827px]
- L2: Khớp ~29,97%. CER 70,03%. KHÔNG ĐẠT. [ui 661c, cuộn 827px]


---
## SO-SANH.md

# HWR-08 — HWR-08.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 83.68% | 16,32% | r1-ui-chunks.png |
| L2 (reload) | PASS | 83.68% | 16,32% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~83,68%. CER 16,32%. TẠM ĐƯỢC. [ui 1158c, cuộn 877px]
- L2: Khớp ~83,68%. CER 16,32%. TẠM ĐƯỢC. [ui 1158c, cuộn 877px]


---
## SO-SANH.md

# HWR-09 — HWR-09.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 66.03% | 33,97% | r1-ui-chunks.png |
| L2 (reload) | PASS | 66.03% | 33,97% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~66,03%. CER 33,97%. KHÔNG ĐẠT. [ui 830c, cuộn 827px]
- L2: Khớp ~66,03%. CER 33,97%. KHÔNG ĐẠT. [ui 830c, cuộn 827px]


---
## SO-SANH.md

# HWR-10 — HWR-10.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 9.93% | 90,07% | r1-ui-chunks.png |
| L2 (reload) | PASS | 9.93% | 90,07% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~9,93%. CER 90,07%. KHÔNG ĐẠT. [ui 659c, cuộn 827px]
- L2: Khớp ~9,93%. CER 90,07%. KHÔNG ĐẠT. [ui 659c, cuộn 827px]


---
## SO-SANH.md

# HWR-11 — HWR-11.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 89.9% | 10,10% | r1-ui-chunks.png |
| L2 (reload) | PASS | 89.99% | 10,01% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.09
- L1: Khớp ~89,9%. CER 10,10%. ĐẠT. [ui 1119c, cuộn 786px]
- L2: Khớp ~89,99%. CER 10,01%. ĐẠT. [ui 1119c, cuộn 786px]


---
## SO-SANH.md

# HWR-12 — HWR-12.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 68.42% | 31,58% | r1-ui-chunks.png |
| L2 (reload) | PASS | 68.58% | 31,42% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.16
- L1: Khớp ~68,42%. CER 31,58%. KHÔNG ĐẠT. [ui 846c, cuộn 827px]
- L2: Khớp ~68,58%. CER 31,42%. KHÔNG ĐẠT. [ui 846c, cuộn 827px]


---
## SO-SANH.md

# HWR-13 — HWR-13.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 27.59% | 72,41% | r1-ui-chunks.png |
| L2 (reload) | PASS | 27.59% | 72,41% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~27,59%. CER 72,41%. KHÔNG ĐẠT. [ui 662c, cuộn 827px]
- L2: Khớp ~27,59%. CER 72,41%. KHÔNG ĐẠT. [ui 662c, cuộn 827px]


---
## SO-SANH.md

# HWR-14 — HWR-14.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 92.42% | 7,58% | r1-ui-chunks.png |
| L2 (reload) | PASS | 92.42% | 7,58% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~92,42%. CER 7,58%. ĐẠT. [ui 1065c, cuộn 786px]
- L2: Khớp ~92,42%. CER 7,58%. ĐẠT. [ui 1065c, cuộn 786px]


---
## SO-SANH.md

# HWR-15 — HWR-15.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 68.66% | 31,34% | r1-ui-chunks.png |
| L2 (reload) | PASS | 68.66% | 31,34% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~68,66%. CER 31,34%. KHÔNG ĐẠT. [ui 851c, cuộn 827px]
- L2: Khớp ~68,66%. CER 31,34%. KHÔNG ĐẠT. [ui 851c, cuộn 827px]


---
## SO-SANH.md

# HWR-16 — HWR-16.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 30.95% | 69,05% | r1-ui-chunks.png |
| L2 (reload) | FAIL | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: Khớp ~30,95%. CER 69,05%. KHÔNG ĐẠT. [ui 654c, cuộn 827px]
- L2: Sau reload UI chưa «Sẵn sàng» (thấy: Lỗi) — chưa mở chunks


---
## SO-SANH.md

# HWR-17 — HWR-17.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 86.49% | 13,51% | r1-ui-chunks.png |
| L2 (reload) | PASS | 86.49% | 13,51% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~86,49%. CER 13,51%. ĐẠT. [ui 1104c, cuộn 786px]
- L2: Khớp ~86,49%. CER 13,51%. ĐẠT. [ui 1104c, cuộn 786px]


---
## SO-SANH.md

# HWR-18 — HWR-18.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 64.84% | 35,16% | r1-ui-chunks.png |
| L2 (reload) | PASS | 64.84% | 35,16% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~64,84%. CER 35,16%. KHÔNG ĐẠT. [ui 840c, cuộn 827px]
- L2: Khớp ~64,84%. CER 35,16%. KHÔNG ĐẠT. [ui 840c, cuộn 827px]


---
## SO-SANH.md

# HWR-19 — HWR-19.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 28.03% | 71,97% | r1-ui-chunks.png |
| L2 (reload) | PASS | 28.28% | 71,72% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.25
- L1: Khớp ~28,03%. CER 71,97%. KHÔNG ĐẠT. [ui 657c, cuộn 827px]
- L2: Khớp ~28,28%. CER 71,72%. KHÔNG ĐẠT. [ui 657c, cuộn 827px]


---
## SO-SANH.md

# HWR-20 — HWR-20.png

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 85.98% | 14,02% | r1-ui-chunks.png |
| L2 (reload) | PASS | 85.89% | 14,11% | r2-ui-chunks.png |

- Δ khớp L2−L1: -0.09
- L1: Khớp ~85,98%. CER 14,02%. ĐẠT. [ui 1135c, cuộn 786px]
- L2: Khớp ~85,89%. CER 14,11%. ĐẠT. [ui 1134c, cuộn 786px]


---
## BAO-CAO.md

# Nhóm Viết tay (`viettay`)

| File | L1 | Khớp L1 | CER L1 | L2 | Khớp L2 | CER L2 | Δ khớp | Reload |
|---|---|---:|---:|---|---:|---:|---:|---|
| [HWR-01](01-HWR-01/SO-SANH.md) | PASS | 33% | 67,00% | PASS | 33% | 67,00% | 0.00 | xu-ly-lai+modal |
| [HWR-02](02-HWR-02/SO-SANH.md) | PASS | 88.84% | 11,16% | PASS | 88.84% | 11,16% | 0.00 | xu-ly-lai+modal |
| [HWR-03](03-HWR-03/SO-SANH.md) | PASS | 66.56% | 33,44% | PASS | 66.56% | 33,44% | 0.00 | xu-ly-lai+modal |
| [HWR-04](04-HWR-04/SO-SANH.md) | PASS | 29.53% | 70,47% | PASS | 29.53% | 70,47% | 0.00 | xu-ly-lai+modal |
| [HWR-05](05-HWR-05/SO-SANH.md) | PASS | 87.12% | 12,88% | PASS | 87.21% | 12,79% | 0.09 | xu-ly-lai+modal |
| [HWR-06](06-HWR-06/SO-SANH.md) | PASS | 66.72% | 33,28% | PASS | 66.72% | 33,28% | 0.00 | xu-ly-lai+modal |
| [HWR-07](07-HWR-07/SO-SANH.md) | PASS | 29.97% | 70,03% | PASS | 29.97% | 70,03% | 0.00 | xu-ly-lai+modal |
| [HWR-08](08-HWR-08/SO-SANH.md) | PASS | 83.68% | 16,32% | PASS | 83.68% | 16,32% | 0.00 | xu-ly-lai+modal |
| [HWR-09](09-HWR-09/SO-SANH.md) | PASS | 66.03% | 33,97% | PASS | 66.03% | 33,97% | 0.00 | xu-ly-lai+modal |
| [HWR-10](10-HWR-10/SO-SANH.md) | PASS | 9.93% | 90,07% | PASS | 9.93% | 90,07% | 0.00 | xu-ly-lai+modal |
| [HWR-11](11-HWR-11/SO-SANH.md) | PASS | 89.9% | 10,10% | PASS | 89.99% | 10,01% | 0.09 | xu-ly-lai+modal |
| [HWR-12](12-HWR-12/SO-SANH.md) | PASS | 68.42% | 31,58% | PASS | 68.58% | 31,42% | 0.16 | xu-ly-lai+modal |
| [HWR-13](13-HWR-13/SO-SANH.md) | PASS | 27.59% | 72,41% | PASS | 27.59% | 72,41% | 0.00 | xu-ly-lai+modal |
| [HWR-14](14-HWR-14/SO-SANH.md) | PASS | 92.42% | 7,58% | PASS | 92.42% | 7,58% | 0.00 | xu-ly-lai+modal |
| [HWR-15](15-HWR-15/SO-SANH.md) | PASS | 68.66% | 31,34% | PASS | 68.66% | 31,34% | 0.00 | xu-ly-lai+modal |
| [HWR-16](16-HWR-16/SO-SANH.md) | PASS | 30.95% | 69,05% | FAIL | — | — | — | xu-ly-lai+modal |
| [HWR-17](17-HWR-17/SO-SANH.md) | PASS | 86.49% | 13,51% | PASS | 86.49% | 13,51% | 0.00 | xu-ly-lai+modal |
| [HWR-18](18-HWR-18/SO-SANH.md) | PASS | 64.84% | 35,16% | PASS | 64.84% | 35,16% | 0.00 | xu-ly-lai+modal |
| [HWR-19](19-HWR-19/SO-SANH.md) | PASS | 28.03% | 71,97% | PASS | 28.28% | 71,72% | 0.25 | xu-ly-lai+modal |
| [HWR-20](20-HWR-20/SO-SANH.md) | PASS | 85.98% | 14,02% | PASS | 85.89% | 14,11% | -0.09 | xu-ly-lai+modal |


---
## SO-SANH.md

# DOCX-01 — DOCX-01.docx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 77.74% | 22,26% | r1-ui-chunks.png |
| L2 (reload) | PASS | 77.74% | 22,26% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~77,74%. CER 22,26%. KHÔNG ĐẠT. [ui 727c, cuộn 780px]
- L2: Khớp ~77,74%. CER 22,26%. KHÔNG ĐẠT. [ui 727c, cuộn 780px]


---
## SO-SANH.md

# DOCX-02 — DOCX-02.docx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 37.19% | 62,81% | r1-ui-chunks.png |
| L2 (reload) | PASS | 37.19% | 62,81% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~37,19%. CER 62,81%. KHÔNG ĐẠT. [ui 1203c, cuộn 827px]
- L2: Khớp ~37,19%. CER 62,81%. KHÔNG ĐẠT. [ui 1203c, cuộn 827px]


---
## SO-SANH.md

# DOCX-03 — DOCX-03.docx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 62.51% | 37,49% | r1-ui-chunks.png |
| L2 (reload) | PASS | 62.51% | 37,49% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~62,51%. CER 37,49%. KHÔNG ĐẠT. [ui 789c, cuộn 828px]
- L2: Khớp ~62,51%. CER 37,49%. KHÔNG ĐẠT. [ui 789c, cuộn 828px]


---
## SO-SANH.md

# DOCX-04 — DOCX-04.docx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 60.18% | 39,82% | r1-ui-chunks.png |
| L2 (reload) | PASS | 60.18% | 39,82% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~60,18%. CER 39,82%. KHÔNG ĐẠT. [ui 750c, cuộn 732px]
- L2: Khớp ~60,18%. CER 39,82%. KHÔNG ĐẠT. [ui 750c, cuộn 732px]


---
## SO-SANH.md

# DOCX-05 — DOCX-05.docx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 61.81% | 38,19% | r1-ui-chunks.png |
| L2 (reload) | PASS | 61.81% | 38,19% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~61,81%. CER 38,19%. KHÔNG ĐẠT. [ui 753c, cuộn 732px]
- L2: Khớp ~61,81%. CER 38,19%. KHÔNG ĐẠT. [ui 753c, cuộn 732px]


---
## SO-SANH.md

# DOCX-06 — DOCX-06.docx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 48.22% | 51,78% | r1-ui-chunks.png |
| L2 (reload) | FAIL | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: Khớp ~48,22%. CER 51,78%. KHÔNG ĐẠT. [ui 1125c, cuộn 827px]
- L2: Sau reload UI chưa «Sẵn sàng» (thấy: Lỗi) — chưa mở chunks


---
## SO-SANH.md

# DOCX-07 — DOCX-07.docx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 58.16% | 41,84% | r1-ui-chunks.png |
| L2 (reload) | PASS | 58.16% | 41,84% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~58,16%. CER 41,84%. KHÔNG ĐẠT. [ui 697c, cuộn 776px]
- L2: Khớp ~58,16%. CER 41,84%. KHÔNG ĐẠT. [ui 697c, cuộn 776px]


---
## SO-SANH.md

# DOCX-08 — DOCX-08.docx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 41.96% | 58,04% | r1-ui-chunks.png |
| L2 (reload) | FAIL | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: Khớp ~41,96%. CER 58,04%. KHÔNG ĐẠT. [ui 1121c, cuộn 827px]
- L2: Sau reload UI chưa «Sẵn sàng» (thấy: Lỗi) — chưa mở chunks


---
## SO-SANH.md

# DOCX-09 — DOCX-09.docx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 69.21% | 30,79% | r1-ui-chunks.png |
| L2 (reload) | PASS | 69.21% | 30,79% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~69,21%. CER 30,79%. KHÔNG ĐẠT. [ui 811c, cuộn 1000px]
- L2: Khớp ~69,21%. CER 30,79%. KHÔNG ĐẠT. [ui 811c, cuộn 1000px]


---
## SO-SANH.md

# DOCX-10 — DOCX-10.docx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 69.32% | 30,68% | r1-ui-chunks.png |
| L2 (reload) | PASS | 69.32% | 30,68% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~69,32%. CER 30,68%. KHÔNG ĐẠT. [ui 803c, cuộn 976px]
- L2: Khớp ~69,32%. CER 30,68%. KHÔNG ĐẠT. [ui 803c, cuộn 976px]


---
## SO-SANH.md

# DOCX-11 — DOCX-11.docx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 63.94% | 36,06% | r1-ui-chunks.png |
| L2 (reload) | PASS | 63.94% | 36,06% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~63,94%. CER 36,06%. KHÔNG ĐẠT. [ui 661c, cuộn 784px]
- L2: Khớp ~63,94%. CER 36,06%. KHÔNG ĐẠT. [ui 661c, cuộn 784px]


---
## SO-SANH.md

# DOCX-12 — DOCX-12.docx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 38.33% | 61,67% | r1-ui-chunks.png |
| L2 (reload) | PASS | 38.33% | 61,67% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~38,33%. CER 61,67%. KHÔNG ĐẠT. [ui 1036c, cuộn 827px]
- L2: Khớp ~38,33%. CER 61,67%. KHÔNG ĐẠT. [ui 1036c, cuộn 827px]


---
## SO-SANH.md

# DOCX-13 — DOCX-13.docx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 54.3% | 45,70% | r1-ui-chunks.png |
| L2 (reload) | PASS | 54.3% | 45,70% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~54,3%. CER 45,70%. KHÔNG ĐẠT. [ui 719c, cuộn 872px]
- L2: Khớp ~54,3%. CER 45,70%. KHÔNG ĐẠT. [ui 719c, cuộn 872px]


---
## SO-SANH.md

# DOCX-14 — DOCX-14.docx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 51.92% | 48,08% | r1-ui-chunks.png |
| L2 (reload) | PASS | 51.92% | 48,08% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~51,92%. CER 48,08%. KHÔNG ĐẠT. [ui 720c, cuộn 768px]
- L2: Khớp ~51,92%. CER 48,08%. KHÔNG ĐẠT. [ui 720c, cuộn 768px]


---
## SO-SANH.md

# DOCX-15 — DOCX-15.docx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 52.01% | 47,99% | r1-ui-chunks.png |
| L2 (reload) | PASS | 52.01% | 47,99% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~52,01%. CER 47,99%. KHÔNG ĐẠT. [ui 720c, cuộn 768px]
- L2: Khớp ~52,01%. CER 47,99%. KHÔNG ĐẠT. [ui 720c, cuộn 768px]


---
## SO-SANH.md

# DOCX-16 — DOCX-16.docx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 51.75% | 48,25% | r1-ui-chunks.png |
| L2 (reload) | PASS | 51.75% | 48,25% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~51,75%. CER 48,25%. KHÔNG ĐẠT. [ui 720c, cuộn 768px]
- L2: Khớp ~51,75%. CER 48,25%. KHÔNG ĐẠT. [ui 720c, cuộn 768px]


---
## SO-SANH.md

# DOCX-17 — DOCX-17.docx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 28.06% | 71,94% | r1-ui-chunks.png |
| L2 (reload) | PASS | 28.06% | 71,94% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~28,06%. CER 71,94%. KHÔNG ĐẠT. [ui 1362c, cuộn 827px]
- L2: Khớp ~28,06%. CER 71,94%. KHÔNG ĐẠT. [ui 1362c, cuộn 827px]


---
## SO-SANH.md

# DOCX-18 — DOCX-18.docx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 62.97% | 37,03% | r1-ui-chunks.png |
| L2 (reload) | PASS | 62.97% | 37,03% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~62,97%. CER 37,03%. KHÔNG ĐẠT. [ui 656c, cuộn 784px]
- L2: Khớp ~62,97%. CER 37,03%. KHÔNG ĐẠT. [ui 656c, cuộn 784px]


---
## SO-SANH.md

# DOCX-19 — DOCX-19.docx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 64.14% | 35,86% | r1-ui-chunks.png |
| L2 (reload) | PASS | 64.14% | 35,86% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~64,14%. CER 35,86%. KHÔNG ĐẠT. [ui 656c, cuộn 784px]
- L2: Khớp ~64,14%. CER 35,86%. KHÔNG ĐẠT. [ui 656c, cuộn 784px]


---
## SO-SANH.md

# DOCX-20 — DOCX-20.docx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 63.81% | 36,19% | r1-ui-chunks.png |
| L2 (reload) | PASS | 63.81% | 36,19% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~63,81%. CER 36,19%. KHÔNG ĐẠT. [ui 652c, cuộn 784px]
- L2: Khớp ~63,81%. CER 36,19%. KHÔNG ĐẠT. [ui 652c, cuộn 784px]


---
## BAO-CAO.md

# Nhóm DOCX heading (`docx`)

| File | L1 | Khớp L1 | CER L1 | L2 | Khớp L2 | CER L2 | Δ khớp | Reload |
|---|---|---:|---:|---|---:|---:|---:|---|
| [DOCX-01](01-DOCX-01/SO-SANH.md) | PASS | 77.74% | 22,26% | PASS | 77.74% | 22,26% | 0.00 | xu-ly-lai+modal |
| [DOCX-02](02-DOCX-02/SO-SANH.md) | PASS | 37.19% | 62,81% | PASS | 37.19% | 62,81% | 0.00 | xu-ly-lai+modal |
| [DOCX-03](03-DOCX-03/SO-SANH.md) | PASS | 62.51% | 37,49% | PASS | 62.51% | 37,49% | 0.00 | xu-ly-lai+modal |
| [DOCX-04](04-DOCX-04/SO-SANH.md) | PASS | 60.18% | 39,82% | PASS | 60.18% | 39,82% | 0.00 | xu-ly-lai+modal |
| [DOCX-05](05-DOCX-05/SO-SANH.md) | PASS | 61.81% | 38,19% | PASS | 61.81% | 38,19% | 0.00 | xu-ly-lai+modal |
| [DOCX-06](06-DOCX-06/SO-SANH.md) | PASS | 48.22% | 51,78% | FAIL | — | — | — | xu-ly-lai+modal |
| [DOCX-07](07-DOCX-07/SO-SANH.md) | PASS | 58.16% | 41,84% | PASS | 58.16% | 41,84% | 0.00 | xu-ly-lai+modal |
| [DOCX-08](08-DOCX-08/SO-SANH.md) | PASS | 41.96% | 58,04% | FAIL | — | — | — | xu-ly-lai+modal |
| [DOCX-09](09-DOCX-09/SO-SANH.md) | PASS | 69.21% | 30,79% | PASS | 69.21% | 30,79% | 0.00 | xu-ly-lai+modal |
| [DOCX-10](10-DOCX-10/SO-SANH.md) | PASS | 69.32% | 30,68% | PASS | 69.32% | 30,68% | 0.00 | xu-ly-lai+modal |
| [DOCX-11](11-DOCX-11/SO-SANH.md) | PASS | 63.94% | 36,06% | PASS | 63.94% | 36,06% | 0.00 | xu-ly-lai+modal |
| [DOCX-12](12-DOCX-12/SO-SANH.md) | PASS | 38.33% | 61,67% | PASS | 38.33% | 61,67% | 0.00 | xu-ly-lai+modal |
| [DOCX-13](13-DOCX-13/SO-SANH.md) | PASS | 54.3% | 45,70% | PASS | 54.3% | 45,70% | 0.00 | xu-ly-lai+modal |
| [DOCX-14](14-DOCX-14/SO-SANH.md) | PASS | 51.92% | 48,08% | PASS | 51.92% | 48,08% | 0.00 | xu-ly-lai+modal |
| [DOCX-15](15-DOCX-15/SO-SANH.md) | PASS | 52.01% | 47,99% | PASS | 52.01% | 47,99% | 0.00 | xu-ly-lai+modal |
| [DOCX-16](16-DOCX-16/SO-SANH.md) | PASS | 51.75% | 48,25% | PASS | 51.75% | 48,25% | 0.00 | xu-ly-lai+modal |
| [DOCX-17](17-DOCX-17/SO-SANH.md) | PASS | 28.06% | 71,94% | PASS | 28.06% | 71,94% | 0.00 | xu-ly-lai+modal |
| [DOCX-18](18-DOCX-18/SO-SANH.md) | PASS | 62.97% | 37,03% | PASS | 62.97% | 37,03% | 0.00 | xu-ly-lai+modal |
| [DOCX-19](19-DOCX-19/SO-SANH.md) | PASS | 64.14% | 35,86% | PASS | 64.14% | 35,86% | 0.00 | xu-ly-lai+modal |
| [DOCX-20](20-DOCX-20/SO-SANH.md) | PASS | 63.81% | 36,19% | PASS | 63.81% | 36,19% | 0.00 | xu-ly-lai+modal |


---
## SO-SANH.md

# XLS-01 — XLS-01.xlsx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 2115 ký tự (không CER) [ui 2115c, cuộn 1089px]
- L2: chunk 2115 ký tự (không CER) [ui 2115c, cuộn 1089px]


---
## SO-SANH.md

# XLS-02 — XLS-02.xlsx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 2299 ký tự (không CER) [ui 2299c, cuộn 1294px]
- L2: chunk 2299 ký tự (không CER) [ui 2299c, cuộn 1294px]


---
## SO-SANH.md

# XLS-03 — XLS-03.xlsx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 3155 ký tự (không CER) [ui 3155c, cuộn 1407px]
- L2: chunk 3155 ký tự (không CER) [ui 3155c, cuộn 1407px]


---
## SO-SANH.md

# XLS-04 — XLS-04.xlsx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 71 ký tự (không CER) [ui 71c, cuộn 712px]
- L2: chunk 3593 ký tự (không CER) [ui 3593c, cuộn 1764px]


---
## SO-SANH.md

# XLS-05 — XLS-05.xlsx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 2353 ký tự (không CER) [ui 2353c, cuộn 1203px]
- L2: chunk 2353 ký tự (không CER) [ui 2353c, cuộn 1203px]


---
## SO-SANH.md

# XLS-06 — XLS-06.xlsx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 4189 ký tự (không CER) [ui 4189c, cuộn 2029px]
- L2: chunk 4189 ký tự (không CER) [ui 4189c, cuộn 2029px]


---
## SO-SANH.md

# XLS-07 — XLS-07.xlsx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 3581 ký tự (không CER) [ui 3581c, cuộn 1673px]
- L2: chunk 3581 ký tự (không CER) [ui 3581c, cuộn 1673px]


---
## SO-SANH.md

# XLS-08 — XLS-08.xlsx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 2916 ký tự (không CER) [ui 2916c, cuộn 1362px]
- L2: chunk 2916 ký tự (không CER) [ui 2916c, cuộn 1362px]


---
## SO-SANH.md

# XLS-09 — XLS-09.xlsx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 4698 ký tự (không CER) [ui 4698c, cuộn 2143px]
- L2: chunk 4698 ký tự (không CER) [ui 4698c, cuộn 2143px]


---
## SO-SANH.md

# XLS-10 — XLS-10.xlsx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 5122 ký tự (không CER) [ui 5122c, cuộn 2340px]
- L2: chunk 5122 ký tự (không CER) [ui 5122c, cuộn 2340px]


---
## SO-SANH.md

# XLS-11 — XLS-11.xlsx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 827 ký tự (không CER) [ui 827c, cuộn 827px]
- L2: chunk 827 ký tự (không CER) [ui 827c, cuộn 827px]


---
## SO-SANH.md

# XLS-12 — XLS-12.xlsx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 978 ký tự (không CER) [ui 978c, cuộn 827px]
- L2: chunk 978 ký tự (không CER) [ui 978c, cuộn 827px]


---
## SO-SANH.md

# XLS-13 — XLS-13.xlsx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 33 ký tự (không CER) [ui 33c, cuộn 672px]
- L2: chunk 33 ký tự (không CER) [ui 33c, cuộn 672px]


---
## SO-SANH.md

# XLS-14 — XLS-14.xlsx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 1312 ký tự (không CER) [ui 1312c, cuộn 778px]
- L2: chunk 1312 ký tự (không CER) [ui 1312c, cuộn 778px]


---
## SO-SANH.md

# XLS-15 — XLS-15.xlsx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 978 ký tự (không CER) [ui 978c, cuộn 827px]
- L2: chunk 978 ký tự (không CER) [ui 978c, cuộn 827px]


---
## SO-SANH.md

# XLS-16 — XLS-16.xlsx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 41 ký tự (không CER) [ui 41c, cuộn 672px]
- L2: chunk 41 ký tự (không CER) [ui 41c, cuộn 672px]


---
## SO-SANH.md

# XLS-17 — XLS-17.xlsx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | FAIL | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 1242 ký tự (không CER) [ui 1242c, cuộn 827px]
- L2: Sau reload UI chưa «Sẵn sàng» (thấy: Lỗi) — chưa mở chunks


---
## SO-SANH.md

# XLS-18 — XLS-18.xlsx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | FAIL | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 1139 ký tự (không CER) [ui 1139c, cuộn 827px]
- L2: Sau reload UI chưa «Sẵn sàng» (thấy: Lỗi) — chưa mở chunks


---
## SO-SANH.md

# XLS-19 — XLS-19.xlsx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 62 ký tự (không CER) [ui 62c, cuộn 672px]
- L2: chunk 62 ký tự (không CER) [ui 62c, cuộn 672px]


---
## SO-SANH.md

# XLS-20 — XLS-20.xlsx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 1313 ký tự (không CER) [ui 1313c, cuộn 778px]
- L2: chunk 1313 ký tự (không CER) [ui 1313c, cuộn 778px]


---
## BAO-CAO.md

# Nhóm Excel sheet (`excel`)

| File | L1 | Khớp L1 | CER L1 | L2 | Khớp L2 | CER L2 | Δ khớp | Reload |
|---|---|---:|---:|---|---:|---:|---:|---|
| [XLS-01](01-XLS-01/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [XLS-02](02-XLS-02/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [XLS-03](03-XLS-03/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [XLS-04](04-XLS-04/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [XLS-05](05-XLS-05/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [XLS-06](06-XLS-06/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [XLS-07](07-XLS-07/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [XLS-08](08-XLS-08/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [XLS-09](09-XLS-09/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [XLS-10](10-XLS-10/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [XLS-11](11-XLS-11/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [XLS-12](12-XLS-12/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [XLS-13](13-XLS-13/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [XLS-14](14-XLS-14/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [XLS-15](15-XLS-15/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [XLS-16](16-XLS-16/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [XLS-17](17-XLS-17/SO-SANH.md) | PASS | — | — | FAIL | — | — | — | xu-ly-lai+modal |
| [XLS-18](18-XLS-18/SO-SANH.md) | PASS | — | — | FAIL | — | — | — | xu-ly-lai+modal |
| [XLS-19](19-XLS-19/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [XLS-20](20-XLS-20/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |


---
## SO-SANH.md

# FRM-01 — FRM-01.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 365 ký tự (không CER) [ui 365c, cuộn 827px]
- L2: chunk 365 ký tự (không CER) [ui 365c, cuộn 827px]


---
## SO-SANH.md

# FRM-02 — FRM-02.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 408 ký tự (không CER) [ui 408c, cuộn 827px]
- L2: chunk 408 ký tự (không CER) [ui 408c, cuộn 827px]


---
## SO-SANH.md

# FRM-03 — FRM-03.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 385 ký tự (không CER) [ui 385c, cuộn 827px]
- L2: chunk 385 ký tự (không CER) [ui 385c, cuộn 827px]


---
## SO-SANH.md

# FRM-04 — FRM-04.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 297 ký tự (không CER) [ui 297c, cuộn 827px]
- L2: chunk 297 ký tự (không CER) [ui 297c, cuộn 827px]


---
## SO-SANH.md

# FRM-05 — FRM-05.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 337 ký tự (không CER) [ui 337c, cuộn 827px]
- L2: chunk 337 ký tự (không CER) [ui 337c, cuộn 827px]


---
## SO-SANH.md

# FRM-06 — FRM-06.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 415 ký tự (không CER) [ui 415c, cuộn 827px]
- L2: chunk 415 ký tự (không CER) [ui 415c, cuộn 827px]


---
## SO-SANH.md

# FRM-07 — FRM-07.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 143 ký tự (không CER) [ui 143c, cuộn 1196px]
- L2: chunk 143 ký tự (không CER) [ui 143c, cuộn 1196px]


---
## SO-SANH.md

# FRM-08 — FRM-08.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 468 ký tự (không CER) [ui 468c, cuộn 827px]
- L2: chunk 468 ký tự (không CER) [ui 468c, cuộn 827px]


---
## SO-SANH.md

# FRM-09 — FRM-09.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 467 ký tự (không CER) [ui 467c, cuộn 827px]
- L2: chunk 467 ký tự (không CER) [ui 467c, cuộn 827px]


---
## SO-SANH.md

# FRM-10 — FRM-10.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 529 ký tự (không CER) [ui 529c, cuộn 827px]
- L2: chunk 529 ký tự (không CER) [ui 529c, cuộn 827px]


---
## SO-SANH.md

# FRM-11 — FRM-11.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 424 ký tự (không CER) [ui 424c, cuộn 827px]
- L2: chunk 424 ký tự (không CER) [ui 424c, cuộn 827px]


---
## SO-SANH.md

# FRM-12 — FRM-12.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 314 ký tự (không CER) [ui 314c, cuộn 827px]
- L2: chunk 314 ký tự (không CER) [ui 314c, cuộn 827px]


---
## SO-SANH.md

# FRM-13 — FRM-13.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 438 ký tự (không CER) [ui 438c, cuộn 827px]
- L2: chunk 438 ký tự (không CER) [ui 438c, cuộn 827px]


---
## SO-SANH.md

# FRM-14 — FRM-14.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 337 ký tự (không CER) [ui 337c, cuộn 827px]
- L2: chunk 337 ký tự (không CER) [ui 337c, cuộn 827px]


---
## SO-SANH.md

# FRM-15 — FRM-15.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 341 ký tự (không CER) [ui 341c, cuộn 827px]
- L2: chunk 341 ký tự (không CER) [ui 341c, cuộn 827px]


---
## SO-SANH.md

# FRM-16 — FRM-16.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 441 ký tự (không CER) [ui 441c, cuộn 827px]
- L2: chunk 441 ký tự (không CER) [ui 441c, cuộn 827px]


---
## SO-SANH.md

# FRM-17 — FRM-17.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 422 ký tự (không CER) [ui 422c, cuộn 827px]
- L2: chunk 422 ký tự (không CER) [ui 422c, cuộn 827px]


---
## SO-SANH.md

# FRM-18 — FRM-18.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 339 ký tự (không CER) [ui 339c, cuộn 827px]
- L2: chunk 339 ký tự (không CER) [ui 339c, cuộn 827px]


---
## SO-SANH.md

# FRM-19 — FRM-19.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 372 ký tự (không CER) [ui 372c, cuộn 827px]
- L2: chunk 372 ký tự (không CER) [ui 372c, cuộn 827px]


---
## SO-SANH.md

# FRM-20 — FRM-20.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 327 ký tự (không CER) [ui 327c, cuộn 827px]
- L2: chunk 327 ký tự (không CER) [ui 327c, cuộn 827px]


---
## BAO-CAO.md

# Nhóm AcroForm (`acroform`)

| File | L1 | Khớp L1 | CER L1 | L2 | Khớp L2 | CER L2 | Δ khớp | Reload |
|---|---|---:|---:|---|---:|---:|---:|---|
| [FRM-01](01-FRM-01/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [FRM-02](02-FRM-02/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [FRM-03](03-FRM-03/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [FRM-04](04-FRM-04/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [FRM-05](05-FRM-05/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [FRM-06](06-FRM-06/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [FRM-07](07-FRM-07/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [FRM-08](08-FRM-08/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [FRM-09](09-FRM-09/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [FRM-10](10-FRM-10/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [FRM-11](11-FRM-11/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [FRM-12](12-FRM-12/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [FRM-13](13-FRM-13/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [FRM-14](14-FRM-14/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [FRM-15](15-FRM-15/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [FRM-16](16-FRM-16/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [FRM-17](17-FRM-17/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [FRM-18](18-FRM-18/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [FRM-19](19-FRM-19/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |
| [FRM-20](20-FRM-20/SO-SANH.md) | PASS | — | — | PASS | — | — | — | xu-ly-lai+modal |


---
## SO-SANH.md

# LNG-01 — LNG-01.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 0% | 241,10% | r1-ui-chunks.png |
| L2 (reload) | PASS | 0% | 241,10% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~0%. CER 241,10%. KHÔNG ĐẠT. [ui 802c, cuộn 827px]
- L2: Khớp ~0%. CER 241,10%. KHÔNG ĐẠT. [ui 802c, cuộn 827px]


---
## SO-SANH.md

# LNG-02 — LNG-02.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 0% | 229,82% | r1-ui-chunks.png |
| L2 (reload) | PASS | 0% | 229,82% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~0%. CER 229,82%. KHÔNG ĐẠT. [ui 748c, cuộn 827px]
- L2: Khớp ~0%. CER 229,82%. KHÔNG ĐẠT. [ui 748c, cuộn 827px]


---
## SO-SANH.md

# LNG-03 — LNG-03.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 0% | 386,87% | r1-ui-chunks.png |
| L2 (reload) | PASS | 0% | 386,87% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~0%. CER 386,87%. KHÔNG ĐẠT. [ui 478c, cuộn 827px]
- L2: Khớp ~0%. CER 386,87%. KHÔNG ĐẠT. [ui 478c, cuộn 827px]


---
## SO-SANH.md

# LNG-04 — LNG-04.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 0% | 369,09% | r1-ui-chunks.png |
| L2 (reload) | PASS | 0% | 369,09% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~0%. CER 369,09%. KHÔNG ĐẠT. [ui 512c, cuộn 827px]
- L2: Khớp ~0%. CER 369,09%. KHÔNG ĐẠT. [ui 512c, cuộn 827px]


---
## SO-SANH.md

# LNG-05 — LNG-05.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 0% | 330,58% | r1-ui-chunks.png |
| L2 (reload) | PASS | 0% | 330,58% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~0%. CER 330,58%. KHÔNG ĐẠT. [ui 517c, cuộn 827px]
- L2: Khớp ~0%. CER 330,58%. KHÔNG ĐẠT. [ui 517c, cuộn 827px]


---
## SO-SANH.md

# LNG-06 — LNG-06.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 0% | 224,79% | r1-ui-chunks.png |
| L2 (reload) | PASS | 0% | 224,79% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~0%. CER 224,79%. KHÔNG ĐẠT. [ui 769c, cuộn 827px]
- L2: Khớp ~0%. CER 224,79%. KHÔNG ĐẠT. [ui 769c, cuộn 827px]


---
## SO-SANH.md

# LNG-07 — LNG-07.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 0% | 218,72% | r1-ui-chunks.png |
| L2 (reload) | PASS | 0% | 218,72% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~0%. CER 218,72%. KHÔNG ĐẠT. [ui 745c, cuộn 827px]
- L2: Khớp ~0%. CER 218,72%. KHÔNG ĐẠT. [ui 745c, cuộn 827px]


---
## SO-SANH.md

# LNG-08 — LNG-08.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 0% | 315,42% | r1-ui-chunks.png |
| L2 (reload) | PASS | 0% | 315,42% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~0%. CER 315,42%. KHÔNG ĐẠT. [ui 786c, cuộn 827px]
- L2: Khớp ~0%. CER 315,42%. KHÔNG ĐẠT. [ui 786c, cuộn 827px]


---
## SO-SANH.md

# LNG-09 — LNG-09.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 0% | 300,53% | r1-ui-chunks.png |
| L2 (reload) | PASS | 0% | 300,53% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~0%. CER 300,53%. KHÔNG ĐẠT. [ui 747c, cuộn 827px]
- L2: Khớp ~0%. CER 300,53%. KHÔNG ĐẠT. [ui 747c, cuộn 827px]


---
## SO-SANH.md

# LNG-10 — LNG-10.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 85.14% | 14,86% | r1-ui-chunks.png |
| L2 (reload) | PASS | 85.14% | 14,86% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~85,14%. CER 14,86%. TẠM ĐƯỢC. [ui 1330c, cuộn 869px]
- L2: Khớp ~85,14%. CER 14,86%. TẠM ĐƯỢC. [ui 1330c, cuộn 869px]


---
## SO-SANH.md

# LNG-11 — LNG-11.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 0% | 529,49% | r1-ui-chunks.png |
| L2 (reload) | PASS | 0% | 529,49% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~0%. CER 529,49%. KHÔNG ĐẠT. [ui 491c, cuộn 827px]
- L2: Khớp ~0%. CER 529,49%. KHÔNG ĐẠT. [ui 491c, cuộn 827px]


---
## SO-SANH.md

# LNG-12 — LNG-12.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 0% | 946,15% | r1-ui-chunks.png |
| L2 (reload) | PASS | 0% | 946,15% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~0%. CER 946,15%. KHÔNG ĐẠT. [ui 408c, cuộn 827px]
- L2: Khớp ~0%. CER 946,15%. KHÔNG ĐẠT. [ui 408c, cuộn 827px]


---
## SO-SANH.md

# LNG-13 — LNG-13.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 0% | 870,45% | r1-ui-chunks.png |
| L2 (reload) | PASS | 0% | 870,45% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~0%. CER 870,45%. KHÔNG ĐẠT. [ui 427c, cuộn 827px]
- L2: Khớp ~0%. CER 870,45%. KHÔNG ĐẠT. [ui 427c, cuộn 827px]


---
## SO-SANH.md

# LNG-14 — LNG-14.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 0% | 714,81% | r1-ui-chunks.png |
| L2 (reload) | PASS | 0% | 714,81% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~0%. CER 714,81%. KHÔNG ĐẠT. [ui 440c, cuộn 827px]
- L2: Khớp ~0%. CER 714,81%. KHÔNG ĐẠT. [ui 440c, cuộn 827px]


---
## SO-SANH.md

# LNG-15 — LNG-15.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 0% | 561,64% | r1-ui-chunks.png |
| L2 (reload) | PASS | 0% | 561,64% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~0%. CER 561,64%. KHÔNG ĐẠT. [ui 483c, cuộn 827px]
- L2: Khớp ~0%. CER 561,64%. KHÔNG ĐẠT. [ui 483c, cuộn 827px]


---
## SO-SANH.md

# LNG-16 — LNG-16.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 0% | 524,05% | r1-ui-chunks.png |
| L2 (reload) | PASS | 0% | 524,05% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~0%. CER 524,05%. KHÔNG ĐẠT. [ui 493c, cuộn 827px]
- L2: Khớp ~0%. CER 524,05%. KHÔNG ĐẠT. [ui 493c, cuộn 827px]


---
## SO-SANH.md

# LNG-17 — LNG-17.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 0% | 632,39% | r1-ui-chunks.png |
| L2 (reload) | PASS | 0% | 632,39% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~0%. CER 632,39%. KHÔNG ĐẠT. [ui 515c, cuộn 827px]
- L2: Khớp ~0%. CER 632,39%. KHÔNG ĐẠT. [ui 515c, cuộn 827px]


---
## SO-SANH.md

# LNG-18 — LNG-18.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 0% | 640,91% | r1-ui-chunks.png |
| L2 (reload) | PASS | 0% | 640,91% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~0%. CER 640,91%. KHÔNG ĐẠT. [ui 489c, cuộn 827px]
- L2: Khớp ~0%. CER 640,91%. KHÔNG ĐẠT. [ui 489c, cuộn 827px]


---
## SO-SANH.md

# LNG-19 — LNG-19.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 0% | 505,95% | r1-ui-chunks.png |
| L2 (reload) | PASS | 0% | 505,95% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~0%. CER 505,95%. KHÔNG ĐẠT. [ui 509c, cuộn 827px]
- L2: Khớp ~0%. CER 505,95%. KHÔNG ĐẠT. [ui 509c, cuộn 827px]


---
## SO-SANH.md

# LNG-20 — LNG-20.pdf

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 0% | 529,49% | r1-ui-chunks.png |
| L2 (reload) | PASS | 0% | 529,49% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~0%. CER 529,49%. KHÔNG ĐẠT. [ui 491c, cuộn 827px]
- L2: Khớp ~0%. CER 529,49%. KHÔNG ĐẠT. [ui 491c, cuộn 827px]


---
## BAO-CAO.md

# Nhóm Đa ngôn ngữ (`dangongu`)

| File | L1 | Khớp L1 | CER L1 | L2 | Khớp L2 | CER L2 | Δ khớp | Reload |
|---|---|---:|---:|---|---:|---:|---:|---|
| [LNG-01](01-LNG-01/SO-SANH.md) | PASS | 0% | 241,10% | PASS | 0% | 241,10% | 0.00 | xu-ly-lai+modal |
| [LNG-02](02-LNG-02/SO-SANH.md) | PASS | 0% | 229,82% | PASS | 0% | 229,82% | 0.00 | xu-ly-lai+modal |
| [LNG-03](03-LNG-03/SO-SANH.md) | PASS | 0% | 386,87% | PASS | 0% | 386,87% | 0.00 | xu-ly-lai+modal |
| [LNG-04](04-LNG-04/SO-SANH.md) | PASS | 0% | 369,09% | PASS | 0% | 369,09% | 0.00 | xu-ly-lai+modal |
| [LNG-05](05-LNG-05/SO-SANH.md) | PASS | 0% | 330,58% | PASS | 0% | 330,58% | 0.00 | xu-ly-lai+modal |
| [LNG-06](06-LNG-06/SO-SANH.md) | PASS | 0% | 224,79% | PASS | 0% | 224,79% | 0.00 | xu-ly-lai+modal |
| [LNG-07](07-LNG-07/SO-SANH.md) | PASS | 0% | 218,72% | PASS | 0% | 218,72% | 0.00 | xu-ly-lai+modal |
| [LNG-08](08-LNG-08/SO-SANH.md) | PASS | 0% | 315,42% | PASS | 0% | 315,42% | 0.00 | xu-ly-lai+modal |
| [LNG-09](09-LNG-09/SO-SANH.md) | PASS | 0% | 300,53% | PASS | 0% | 300,53% | 0.00 | xu-ly-lai+modal |
| [LNG-10](10-LNG-10/SO-SANH.md) | PASS | 85.14% | 14,86% | PASS | 85.14% | 14,86% | 0.00 | xu-ly-lai+modal |
| [LNG-11](11-LNG-11/SO-SANH.md) | PASS | 0% | 529,49% | PASS | 0% | 529,49% | 0.00 | xu-ly-lai+modal |
| [LNG-12](12-LNG-12/SO-SANH.md) | PASS | 0% | 946,15% | PASS | 0% | 946,15% | 0.00 | xu-ly-lai+modal |
| [LNG-13](13-LNG-13/SO-SANH.md) | PASS | 0% | 870,45% | PASS | 0% | 870,45% | 0.00 | xu-ly-lai+modal |
| [LNG-14](14-LNG-14/SO-SANH.md) | PASS | 0% | 714,81% | PASS | 0% | 714,81% | 0.00 | xu-ly-lai+modal |
| [LNG-15](15-LNG-15/SO-SANH.md) | PASS | 0% | 561,64% | PASS | 0% | 561,64% | 0.00 | xu-ly-lai+modal |
| [LNG-16](16-LNG-16/SO-SANH.md) | PASS | 0% | 524,05% | PASS | 0% | 524,05% | 0.00 | xu-ly-lai+modal |
| [LNG-17](17-LNG-17/SO-SANH.md) | PASS | 0% | 632,39% | PASS | 0% | 632,39% | 0.00 | xu-ly-lai+modal |
| [LNG-18](18-LNG-18/SO-SANH.md) | PASS | 0% | 640,91% | PASS | 0% | 640,91% | 0.00 | xu-ly-lai+modal |
| [LNG-19](19-LNG-19/SO-SANH.md) | PASS | 0% | 505,95% | PASS | 0% | 505,95% | 0.00 | xu-ly-lai+modal |
| [LNG-20](20-LNG-20/SO-SANH.md) | PASS | 0% | 529,49% | PASS | 0% | 529,49% | 0.00 | xu-ly-lai+modal |


---
## README.md

# OCR reload 20260818-112950
- Môi trường: https://lumina.qctechnology.vn
- Folder: `C:\Users\PCTEST\Downloads\TestTenant\Lumina\results\full-suite\ocr-reload\20260818-112950`

| Nhóm | Folder |
|---|---|
| Ảnh scan | [01-anh](01-anh/BAO-CAO.md) |
| Bảng | [02-bang](02-bang/BAO-CAO.md) |
| In (PDF text) | [03-in](03-in/BAO-CAO.md) |
| Mờ / nhiễu | [04-mo](04-mo/BAO-CAO.md) |
| Viết tay | [05-viettay](05-viettay/BAO-CAO.md) |
| DOCX heading | [06-docx-heading](06-docx-heading/BAO-CAO.md) |
| Excel sheet | [07-excel-sheet](07-excel-sheet/BAO-CAO.md) |
| AcroForm | [09-acroform](09-acroform/BAO-CAO.md) |
| Đa ngôn ngữ | [11-dangongu](11-dangongu/BAO-CAO.md) |


---
## SO-SANH.md

# DOCX-06 — DOCX-06.docx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 57.88% | 42,12% | r1-ui-chunks.png |
| L2 (reload) | PASS | 57.88% | 42,12% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~57,88%. CER 42,12%. KHÔNG ĐẠT. [ui 796c, cuộn 864px]
- L2: Khớp ~57,88%. CER 42,12%. KHÔNG ĐẠT. [ui 796c, cuộn 864px]


---
## SO-SANH.md

# DOCX-08 — DOCX-08.docx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | 69.74% | 30,26% | r1-ui-chunks.png |
| L2 (reload) | PASS | 69.74% | 30,26% | r2-ui-chunks.png |

- Δ khớp L2−L1: 0.00
- L1: Khớp ~69,74%. CER 30,26%. KHÔNG ĐẠT. [ui 796c, cuộn 952px]
- L2: Khớp ~69,74%. CER 30,26%. KHÔNG ĐẠT. [ui 796c, cuộn 952px]


---
## BAO-CAO.md

# Nhóm DOCX heading (`docx`)

| File | L1 | Khớp L1 | CER L1 | L2 | Khớp L2 | CER L2 | Δ khớp | Reload |
|---|---|---:|---:|---|---:|---:|---:|---|
| [DOCX-06](01-DOCX-06/SO-SANH.md) | PASS | 57.88% | 42,12% | PASS | 57.88% | 42,12% | 0.00 | xu-ly-lai+modal |
| [DOCX-08](02-DOCX-08/SO-SANH.md) | PASS | 69.74% | 30,26% | PASS | 69.74% | 30,26% | 0.00 | xu-ly-lai+modal |


---
## SO-SANH.md

# XLS-17 — XLS-17.xlsx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | PASS | — | — | r1-ui-chunks.png |
| L2 (reload) | FAIL | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: chunk 272 ký tự (không CER) [ui 272c, cuộn 827px]
- L2: Không chụp được UI Kết quả khối: Error: không vào được màn chunks: https://lumina.qctechnology.vn/thu-muc/3d543f4296c211f1a7b305d5fb5da042


---
## SO-SANH.md

# XLS-18 — XLS-18.xlsx

| Vòng | Kết quả | Khớp | CER | Evidence |
|---|---|---:|---:|---|
| L1 | FAIL | — | — | r1-ui-chunks.png |
| L2 (reload) | PASS | — | — | r2-ui-chunks.png |

- Δ khớp L2−L1: —
- L1: Không chụp được UI Kết quả khối: Error: không vào được màn chunks: https://lumina.qctechnology.vn/thu-muc/3d543f4296c211f1a7b305d5fb5da042
- L2: chunk 33 ký tự (không CER) [ui 33c, cuộn 672px]


---
## BAO-CAO.md

# Nhóm Excel sheet (`excel`)

| File | L1 | Khớp L1 | CER L1 | L2 | Khớp L2 | CER L2 | Δ khớp | Reload |
|---|---|---:|---:|---|---:|---:|---:|---|
| [XLS-17](01-XLS-17/SO-SANH.md) | PASS | — | — | FAIL | — | — | — | xu-ly-lai+dialog-or-direct |
| [XLS-18](02-XLS-18/SO-SANH.md) | FAIL | — | — | PASS | — | — | — | không thấy nút Xử lý lại tài liệu |


---
## README.md

# OCR reload 20260818-112950
- Môi trường: https://lumina.qctechnology.vn
- Folder: `C:\Users\PCTEST\Downloads\TestTenant\Lumina\results\full-suite\ocr-reload\20260818-112950\retry-l2-fail`

| Nhóm | Folder |
|---|---|
| DOCX heading | [06-docx-heading](06-docx-heading/BAO-CAO.md) |
| Excel sheet | [07-excel-sheet](07-excel-sheet/BAO-CAO.md) |


---
## QUESTIONS.md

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


