# HKG Not-test runnable — cập nhật 2026-12-03 (handler D-102 rest)

- Not test trừ Nhắn tin: **210**
- Security còn Not-test (blob): **6**
- Chức năng còn lại: **204**
- Có handler → chia lô: **67**
- Chưa handler / log-tay: **137**
- full-tl CASES keys: **72**

## Lô D-102 rest (50 case mới gắn handler)
- **B01** · `run-full-tl-d102.cjs` (12, argv-ids): HKG_TLC_123, HKG_TLC_127, HKG_TLC_128, HKG_TLC_129, HKG_TLC_130, HKG_TLC_131, HKG_TLC_132, HKG_TLC_133, HKG_TLC_134, HKG_TLC_135, HKG_TLC_136, HKG_TLC_137
- **B02** · `run-full-tl-d102.cjs` (12, argv-ids): HKG_TLT_117, HKG_TLT_118, HKG_TLT_121, HKG_TLT_123, HKG_TLT_124, HKG_TLT_125, HKG_TLT_127, HKG_TLT_129, HKG_TLT_130, HKG_TLT_131, HKG_TLT_132, HKG_TLT_133
- **B03** · `run-full-tl-d102.cjs` (12, argv-ids): HKG_TLT_134, HKG_TLP_145, HKG_TLP_146, HKG_TLP_147, HKG_TLP_148, HKG_TLP_149, HKG_TLP_150, HKG_TLP_151, HKG_TLP_152, HKG_TLP_153, HKG_TLP_154, HKG_TLP_155
- **B04** · `run-full-tl-d102.cjs` (13, argv-ids): HKG_TLP_156, HKG_TLP_157, HKG_TLP_158, HKG_TLP_159, HKG_TLP_160, HKG_TLP_161, HKG_GCN_119, HKG_GCN_120, HKG_GCN_121, HKG_GCN_122, HKG_GCN_123, HKG_GCN_124, HKG_GCN_125
- **B07** · `run-w2-tsp-rest.js` (1, argv-ids): HKG_TSP_164

## Lô PLP còn Not-test
- **B05** · `run-w5-plp.js` (12): HKG_PLP_20, HKG_PLP_22, HKG_PLP_23, HKG_PLP_27, HKG_PLP_28, HKG_PLP_29, HKG_PLP_30, HKG_PLP_31, HKG_PLP_33, HKG_PLP_51, HKG_PLP_54, HKG_PLP_55
- **B06** · `run-w5-plp.js` (5): HKG_PLP_57, HKG_PLP_58, HKG_PLP_61, HKG_PLP_64, HKG_PLP_65

## Lệnh chạy
```
node --use-system-ca projects/HKG/run-full-tl-d102.cjs TLC_123,TLC_127,TLC_128,TLC_129,TLC_130,TLC_131,TLC_132,TLC_133,TLC_134,TLC_135,TLC_136,TLC_137
node --use-system-ca projects/HKG/run-full-tl-d102.cjs TLT_117,TLT_118,TLT_121,TLT_123,TLT_124,TLT_125,TLT_127,TLT_129,TLT_130,TLT_131,TLT_132,TLT_133
node --use-system-ca projects/HKG/run-full-tl-d102.cjs TLT_134,TLP_145,TLP_146,TLP_147,TLP_148,TLP_149,TLP_150,TLP_151,TLP_152,TLP_153,TLP_154,TLP_155
node --use-system-ca projects/HKG/run-full-tl-d102.cjs TLP_156,TLP_157,TLP_158,TLP_159,TLP_160,TLP_161,GCN_119,GCN_120,GCN_121,GCN_122,GCN_123,GCN_124,GCN_125
node --use-system-ca projects/HKG/run-w2-tsp-rest.js HKG_TSP_164
```

## Chưa chạy được tự động (rút gọn)
- HKG_LT_8726 · Loại phiên họp — Log-tay / ADO linked — không có runner tự động
- HKG_KM_153 · Khách mời — Chưa có handler trong runner hiện có
- HKG_KM_154 · Khách mời — Chưa có handler trong runner hiện có
- HKG_LT_8454 · Phiên họp - Danh sách — Log-tay / ADO linked — không có runner tự động
- HKG_LT_80031 · Phiên họp - Danh sách — Log-tay / ADO linked — không có runner tự động
- HKG_LT_80032 · Phiên họp - Danh sách — Log-tay / ADO linked — không có runner tự động
- HKG_LT_8881 · Phiên họp - Danh sách — Log-tay / ADO linked — không có runner tự động
- HKG_TSP_165 · Phiên họp - Tạo sửa — Chưa có handler trong runner hiện có
- HKG_TSP_166 · Phiên họp - Tạo sửa — Chưa có handler trong runner hiện có
- HKG_TSP_167 · Phiên họp - Tạo sửa — Chưa có handler trong runner hiện có
- HKG_TSP_168 · Phiên họp - Tạo sửa — Chưa có handler trong runner hiện có
- HKG_TSP_169 · Phiên họp - Tạo sửa — Chưa có handler trong runner hiện có
- HKG_TSP_170 · Phiên họp - Tạo sửa — Chưa có handler trong runner hiện có
- HKG_LT_7988 · Phiên họp - Tạo sửa — Log-tay / ADO linked — không có runner tự động
- HKG_LT_8514 · Phiên họp - Tạo sửa — Log-tay / ADO linked — không có runner tự động
- HKG_LT_8728 · Phiên họp - Tạo sửa — Log-tay / ADO linked — không có runner tự động
- HKG_LT_8853 · Phiên họp - Tạo sửa — Log-tay / ADO linked — không có runner tự động
- HKG_LT_80036 · Phiên họp - Vòng đời — Log-tay / ADO linked — không có runner tự động
- HKG_LT_8001 · Màn chờ — Log-tay / ADO linked — không có runner tự động
- HKG_UQ_87 · Ủy quyền — Chưa có handler trong runner hiện có
- HKG_UQ_88 · Ủy quyền — Chưa có handler trong runner hiện có
- HKG_UQ_89 · Ủy quyền — Chưa có handler trong runner hiện có
- HKG_UQ_90 · Ủy quyền — Chưa có handler trong runner hiện có
- HKG_UQ_91 · Ủy quyền — Chưa có handler trong runner hiện có
- HKG_UQ_92 · Ủy quyền — Chưa có handler trong runner hiện có
- … còn 112 dòng trong BATCHES.json
