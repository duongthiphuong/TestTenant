# Verify RFT · Priority 3 · Assigned Phuong — 2026-12-08

**Query:** [IMeeting - ListBug](https://dev.azure.com/bpn25106/eCabinet/_queries/query/97f0f09e-3aec-43d0-a839-7dc484fc1b95/)  
**Filter:** Assigned Phuong · Ready For Test · **Priority 3** → **29 bug**  
**Hệ:** `https://imeeting.ddns.net` · env-gate 08/12 **ĐẠT** (roles 11/11)  
**Snapshot:** `QUERY-SNAPSHOT.json` · `INVENTORY.json`

| ADO | L | Case gốc | Runner gợi ý | Verdict | Ghi chú |
|---|---|---|---|---|---|
| #8364 | L-40 | HKG_DSP_52 | run-w2-dsp-rest.js | **VERIFIED** | witness DSP search PASS · gốc PASS 3/3 · VERIFY-BATCH/#8364 |
| #8389 | L-54 | HKG_KM_24 | run-w1-p2-km.js | **VERIFIED** | witness KM_23 PASS · gốc PASS 3/3 · VERIFY-BATCH/#8389 |
| #8443 | L-77 | HKG_PH_132 | run-u247-catalog.cjs | **VERIFIED** | probe lean (u247 gate cũ) · PASS 3/3 · VERIFY-BATCH/#8443 |
| #8458 | L-80 | HKG_TVT_41 | run-wave6-tvt-p2.js | **REOPEN** | witness TVT_02 PASS · gốc FAIL (tệp còn ở TM-A) · VERIFY-BATCH/#8458 |
| #8459 | L-81 | HKG_TVT_86 | run-wave6-tvt-p2.js | **REOPEN** | vs BUG-LIST: vẫn không toast/status · VERIFY-BATCH/#8459 |
| #8485 | L-95 | HKG_MC_56 | run-wave3-mc-p1.js | **REOPEN** | chuông admin không lý do vắng · VERIFY-BATCH/#8485 |
| #8495 | L-101 | HKG_DHP_28 | run-wave3-dh-timer.js | **BLOCKED** | witness DHP_20 FAIL; nội dung vẫn [2] · VERIFY-BATCH/#8495 |
| #8503 | L-109 | HKG_QTP_10 | run-w4-qtp-a.js | **REOPEN** | sau Hủy còn Duyệt/Từ chối · VERIFY-BATCH/#8503 |
| #8728 | L-163 | HKG_LT_8728 | probe LT (custom) | **VERIFIED** | picker cb=0 ×3 · VERIFY-BATCH/#8728 |
| #8825 | L-150 | HKG_NTG_43 / NTG_14 | run-d105-dv-ntg-rest.js | **VERIFIED** | Mã disabled=true ×3 · VERIFY-BATCH/#8825 |
| #8869 | L-173 | HKG_LT_8869 | probe LT (custom) | **BLOCKED** | TOOL không mở panel Ghi chú · VERIFY-BATCH/#8869 |
| #8874 | L-176 | HKG_LT_8874 | probe LT (custom) | **VERIFIED** | đóng chưa sửa asks=0 ×3 · VERIFY-BATCH/#8874 |
| #8881 | L-181 | HKG_LT_8881 | probe LT (custom) | **VERIFIED** | hasDelete=false ×3 · VERIFY-BATCH/#8881 |
| #8920 | L-183 | HKG_TLC_103 | run-full-tl-d102.cjs | **REOPEN** | Shared documents ≠ Tài liệu chung · VERIFY-BATCH/#8920 |
| #8923 | L-184 | HKG_PH_137 | probe-confirm-ph137-dsp.js | **VERIFIED** | conflict toast + lng=10 · PASS 3/3 · VERIFY-BATCH/#8923 |
| #8932 | L-186 | HKG_TLC_115 | run-full-tl-d102.cjs | **REOPEN** | file còn dưới Shared documents; FAIL cascade tên · VERIFY-BATCH/#8932 |
| #8933 | L-187 | HKG_PLP_26 | run-w5-plp.js | **VERIFIED** | gắn Phiên họp ×3 · VERIFY-BATCH/#8933 |
| #8937 | L-191 | HKG_DBP_79 | run-security-lane-rest.js | **VERIFIED** | DELETE event thật → 403 ×3 · VERIFY-BATCH/#8937 |
| #8953 | L-202 | HKG_GME_18 | probe-d108.js | **VERIFIED** | witness GME_14 PASS · gốc PASS 3/3 · VERIFY-BATCH/#8953 |
| #8955 | L-204 | HKG_TLP_148 | run-full-tl-d102.cjs | **BLOCKED** | TOOL ×2 không thấy «Thêm tài liệu» · VERIFY-BATCH/#8955 |
| #8956 | L-205 | HKG_GCN_119 | run-full-tl-d102.cjs | **VERIFIED** | PASS 3/3 · chờ QA regression · VERIFY-BATCH/#8956 |
| #9004 | L-209 | HKG_TLT_130 | run-full-tl-d102.cjs | **REOPEN** | Mat vẫn còn sau xóa · VERIFY-BATCH/#9004 |
| #9005 | L-210 | HKG_TLT_131 | run-full-tl-d102.cjs | **REOPEN** | toast chặn trùng tên · VERIFY-BATCH/#9005 |
| #9006 | L-211 | HKG_TLT_134 | run-full-tl-d102.cjs | **REOPEN** | file thư viện không vào Mat · VERIFY-BATCH/#9006 |
| #9008 | L-213 | HKG_GME_147 | probe-d116-gme.js | **BLOCKED** | witness GME_141 PASS; gốc FEATURE×2 không thấy Sao chép · VERIFY-BATCH/#9008 |
| #9013 | L-215 | HKG_GME_127 | run-wave6-gme-p2b.js | **REOPEN** | witness GME_141 PASS; gốc FAIL bỏ định dạng=false · VERIFY-BATCH/#9013 |
| #9014 | L-216 | HKG_GME_116 | probe-d112-115.js | **REOPEN** | witness GME_112 PASS; gốc FAIL lỗi«không» · VERIFY-BATCH/#9014 |
| #9015 | L-217 | HKG_GME_123 | probe-d112-115.js | **REOPEN** | witness GME_112 PASS; gốc FAIL X→còn · VERIFY-BATCH/#9015 |
| #9017 | L-219 | HKG_GME_41 | probe-d110-111.js | **INVALIDATED** | witness GME_21 PASS; gốc TOOL×2 Table · VERIFY-BATCH/#9017 |

## Tổng kết 08/12/2026

| Verdict | Count | IDs |
|---|---|---|
| **VERIFIED** | 12 | #8364 #8389 #8443 #8728 #8825 #8874 #8881 #8923 #8933 #8937 #8953 #8956 |
| **REOPEN** | 12 | #8458 #8459 #8485 #8503 #8920 #8932 #9004 #9005 #9006 #9013 #9014 #9015 |
| **BLOCKED** | 4 | #8495 #8869 #8955 #9008 |
| **INVALIDATED** | 1 | #9017 |

**Ghi chú:** không đóng ADO · không xoá BUG-LIST (VERIFIED chờ QA chọn regression) · artifacts `VERIFY-<id>.md|.json` trong thư mục này.

## Luật verify-bug

Witness → case gốc → ×3 nếu PASS · không đóng ADO · không regression (chờ QA) · ghi vào `VERIFY-BATCH.md|.json` (gộp theo batch, không tách file từng ADO)

## Batch B — 2026-12-08 Devon

| ADO | Verdict | Evidence |
|---|---|---|
| #8495 | BLOCKED | `VERIFY-BATCH` (#8495) · `wave3-dh-timer-2026-12-08T02-49-51` |
| #8503 | REOPEN | `VERIFY-BATCH` (#8503) · `probe-qtp10-2026-12-08T03-03-19` |
| #8825 | VERIFIED | `VERIFY-BATCH` (#8825) · `probe-ntg43-2026-12-08T02-58-*` |
| #8933 | VERIFIED | `VERIFY-BATCH` (#8933) · `w5-plp-2026-12-08T02-51-42`…`02-58-25` |
| #8937 | VERIFIED | `VERIFY-BATCH` (#8937) · `probe-dbp79-2026-12-08T02-54-45`…`03-03-25` |
| #8728 | VERIFIED | `VERIFY-BATCH` (#8728) · remount + `probe-8728-x3-2026-12-08T03-23-53` |
| #8869 | BLOCKED | `VERIFY-BATCH` (#8869) · không mở Ghi chú |
| #8874 | VERIFIED | `VERIFY-BATCH` (#8874) · probe-lt-p3 + x3 |
| #8881 | VERIFIED | `VERIFY-BATCH` (#8881) · probe-lt-p3 + x3 |

## Batch C (Tài liệu D-102) — 2026-12-08 Devon

Witness: `HKG_TLC_117`+`HKG_TLT_118` PASS · `full-tl-d102-2026-12-08T02-49-42`  
Gốc batch: `full-tl-d102-2026-12-08T02-53-31` · GCN ×3: `03-05-13` · `03-08-31`

| ADO | Verdict | Evidence |
|---|---|---|
| #8920 | REOPEN | `VERIFY-BATCH` (#8920) · Shared documents |
| #8932 | REOPEN | `VERIFY-BATCH` (#8932) · file còn; cascade tên |
| #8955 | BLOCKED | `VERIFY-BATCH` (#8955) · TOOL ×2 |
| #8956 | VERIFIED | `VERIFY-BATCH` (#8956) · PASS 3/3 |
| #9004 | REOPEN | `VERIFY-BATCH` (#9004) |
| #9005 | REOPEN | `VERIFY-BATCH` (#9005) |
| #9006 | REOPEN | `VERIFY-BATCH` (#9006) |

## Batch D (Giấy mời/Email) — 2026-12-08 Devon

| ADO | Verdict | Evidence |
|---|---|---|
| #8953 | VERIFIED | `VERIFY-BATCH` (#8953) · `probe-d108-retry-2026-12-08T02-48-47`…`02-51-12` |
| #9017 | INVALIDATED | `VERIFY-BATCH` (#9017) · `probe-d110-111-2026-12-08T02-53-00`…`02-57-54` |
| #9014 | REOPEN | `VERIFY-BATCH` (#9014) · `probe-d112-115-2026-12-08T03-00-24` |
| #9015 | REOPEN | `VERIFY-BATCH` (#9015) · cùng run 03-00-24 |
| #9013 | REOPEN | `VERIFY-BATCH` (#9013) · `w6-gme-p2b-2026-12-08T03-03-30` |
| #9008 | BLOCKED | `VERIFY-BATCH` (#9008) · `probe-d116-gme-2026-12-08T03-04-34` · `03-08-26` |
