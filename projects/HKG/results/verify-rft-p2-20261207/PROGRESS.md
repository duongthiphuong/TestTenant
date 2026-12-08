# Verify RFT · Priority 2 · Assigned Phuong — 2026-12-07

**Query:** [IMeeting - ListBug](https://dev.azure.com/bpn25106/eCabinet/_queries/query/97f0f09e-3aec-43d0-a839-7dc484fc1b95/)  
**Filter:** Assigned Phuong · Ready For Test · **Priority 2** → **42 bug**  
**Snapshot:** `QUERY-SNAPSHOT.json` · `INVENTORY.json`

| ADO | L | Case gốc | Verdict | Ghi chú |
|---|---|---|---|---|
| #8394 | L-59 | HKG_GME_90/93 | **VERIFIED** | witness GME_141 PASS · gốc PASS 3/3 · E-02 host hop→imeeting documented · VERIFY-BATCH/#8394 |
| #8523 | L-121 | PLP_62/63 · PLQ_117 | REOPEN | witness PASS 403; gốc vẫn HTTP 200 · VERIFY-BATCH/#8523 |
| #8702 | L-142 | UI Revamp web (visual) | **VERIFIED** | witness list PASS · gaps PASS 3/3 · VERIFY-BATCH/#8702 |
| #8703 | L-143 | App MuMu | **REOPEN** | MuMu `com.qc.meeting_management_mobile` · nav 5 tab Trang chủ/Thư viện · không header Lịch · VERIFY-BATCH/#8703 |
| #8724 | L-144 | TLT_115/119 TLC_116 | **REOPEN** | tool fixed; TLT_115 PASS; TLC_116 PASS 3/3 ô chuẩn bị; **TLT_119 FAIL** Mat còn sau xóa · VERIFY-BATCH/#8724 |
| #8726 | L-162 | HKG_LT_8726 | **VERIFIED** | witness login PASS · gốc PASS 3/3 · drawer có ~101 đối tượng · VERIFY-BATCH/#8726 |
| #8765 | L-147 | HKG_UQ_BLOCK_A | **REOPEN** | tool: chu_tri survey/run (admin 403→vote 404); witness PASS; M1 voteA 403 nhưng speech 200; M2 Start/End 200 · VERIFY-BATCH/#8765 |
| #8803 | L-166 | HKG_LT_8803 | REOPEN | «Không mở được tài liệu này.» · valid_pdf_1KB · VERIFY-BATCH/#8803 |
| #8822 | L-168 | HKG_LT_8822 | **VERIFIED** | witness login+forms PASS · gốc PASS 3/3 · Thiết kế hiện GIẤY MỜI · VERIFY-BATCH/#8822 |
| #8832 | L-158 | HKG_MOI_40 | REOPEN | witness MOI_45 PASS; gốc hasOutsider=true · VERIFY-BATCH/#8832 |
| #8833 | L-159 | HKG_MOI_44 | REOPEN | witness MOI_45 PASS; calTruong/bellTruong=true · VERIFY-BATCH/#8833 |
| #8834 | L-160 | HKG_MOI_47 | REOPEN | witness MOI_45 PASS; calAfter=true afterGone=false · VERIFY-BATCH/#8834 |
| #8867 | L-172 | HKG_LT_8867 | VERIFIED | witness PASS; gốc PASS — thu_ky speech đúng tên · VERIFY-BATCH/#8867 |
| #8870 | L-174 | HKG_LT_8870 | VERIFIED | witness PASS; sau Kết thúc PB không còn +/Sửa · VERIFY-BATCH/#8870 |
| #8872 | L-175 | HKG_LT_8872 | VERIFIED | witness PASS; chu_tri run phiếu ops=thu_ky HTTP 200 · VERIFY-BATCH/#8872 |
| #8875 | L-177 | HKG_LT_8875 | VERIFIED | witness PASS; B (Đồng ý) run phiếu HTTP 200 · VERIFY-BATCH/#8875 |
| #8876 | L-178 | HKG_LT_8876 | **VERIFIED** | Draft→Active khi Công bố WAITING · probe-8876-79d · VERIFY-BATCH/#8876 |
| #8879 | L-179 | HKG_LT_8879 | **VERIFIED** | sync OFF + tree-select opts=8 outsiders=0 · VERIFY-BATCH/#8879 |
| #8880 | L-180 | HKG_LT_8880 | VERIFIED | witness PASS; A ủy B chưa Đồng ý → 1× A · VERIFY-BATCH/#8880 |
| #8931 | L-185 | HKG_DSP_85 | REOPEN | witness PLQ_117 PASS; gốc FAIL HTTP 200 leak · VERIFY-BATCH/#8931 |
| #8934 | L-188 | HKG_SDC_11 | VERIFIED | witness PASS; gốc PASS 3/3 HTTP 403 (trước 204) · VERIFY-BATCH/#8934 |
| #8935 | L-189 | HKG_DN_45 | VERIFIED | witness PASS; gốc PASS 3/3 HTTP 401 (trước 200) · VERIFY-BATCH/#8935 |
| #8936 | L-190 | HKG_TVT_106 | REOPEN | witness PASS; gốc FAIL HTTP 200 · VERIFY-BATCH/#8936 |
| #8938 | L-192 | HKG_PQ_47 | VERIFIED | PQ_47/48/49/50 PASS 3/3 HTTP 401 (trước 405) · VERIFY-BATCH/#8938 |
| #8939 | L-193 | HKG_MP_88 | VERIFIED | witness MP_87 PASS; gốc PASS 3/3 detail 403 · VERIFY-BATCH/#8939 |
| #8943 | L-194 | HKG_UQ_31 | REOPEN | witness UQ_87 PASS; gốc FAIL coNutThamGia/vaoPhong · VERIFY-BATCH/#8943 |
| #8944 | L-195 | HKG_PQ_28 | REOPEN | witness PASS; gốc FAIL after=200 leak=true · VERIFY-BATCH/#8944 |
| #8945 | L-196 | HKG_PQ_37 | VERIFIED | witness PASS; gốc PASS 3/3 roll-call 403 · VERIFY-BATCH/#8945 |
| #8946 | L-197 | HKG_PQ_62 | VERIFIED | PQ_62/63 PASS 3/3 topics=403 · VERIFY-BATCH/#8946 |
| #8947 | L-198 | HKG_UQ_88 | REOPEN | witness UQ_91 PASS; gốc FAIL dl=1 · VERIFY-BATCH/#8947 |
| #8948 | L-199 | HKG_PQ_30 | **VERIFIED** | /config Hủy → replay attend 403 ×3 · VERIFY-BATCH/#8948 |
| #8951 | L-200 | HKG_QTP_103 | REOPEN | witness QTP_101 PASS; gốc FAIL 4 dòng · VERIFY-BATCH/#8951 |
| #8952 | L-201 | HKG_PLP_57b | REOPEN | witness PLP_59 PASS; warn/nav=false · VERIFY-BATCH/#8952 |
| #8954 | L-203 | HKG_UQ_92 | REOPEN | witness UQ_91 PASS; gốc FAIL truongMoiThaoTac · VERIFY-BATCH/#8954 |
| #8957 | L-206 | HKG_TLT_118 | VERIFIED | witness TLC_117 PASS · gốc PASS 3/3 · VERIFY-BATCH/#8957 |
| #8958 | L-207 | HKG_TLT_132 | **VERIFIED** | chu_tri/thu_ky/admin PASS×3; quan_tri soft/out-of-scope · VERIFY-BATCH/#8958 |
| #9003 | L-208 | HKG_DBP_81 | REOPEN | witness DBP_61 PASS; baoReload=false (toast hết Rejected) · VERIFY-BATCH/#9003 |
| #9007 | L-212 | HKG_DHP_61 | REOPEN | witness DHP_49 PASS; vẫn điểm danh hộ · VERIFY-BATCH/#9007 |
| #9012 | L-214 | GME_126/129/132/133 | REOPEN | 126/129/133 FAIL · 132 PASS · VERIFY-BATCH/#9012 |
| #9016 | L-218 | HKG_GME_36 | REOPEN | witness GME_141 PASS · gốc FAIL — mất dòng sau Lưu · VERIFY-BATCH/#9016 |
| #9018 | L-220 | HKG_GME_92 | REOPEN | witness GME_141 PASS · gốc FAIL — không download |
| #9021 | L-221 | HKG_GME_61 | VERIFIED | witness GME_141 PASS · gốc PASS 3/3 — CHẶN 0 byte |

## Tổng kết (cập nhật 08/12 remasure tool/fixture)

| Verdict | Count | IDs |
|---|---|---|
| **VERIFIED** | 21 | #8394 #8702 #8726 #8822 #8867 #8870 #8872 #8875 #8876 #8879 #8880 #8934 #8935 #8938 #8939 #8945 #8946 #8948 #8957 #8958 #9021 |
| **REOPEN** | 21 | #8523 #8703 #8724 #8765 #8803 #8832 #8833 #8834 #8931 #8936 #8943 #8944 #8947 #8951 #8952 #8954 #9003 #9007 #9012 #9016 #9018 |
| **BLOCKED** | 0 | — |

**Remeasure BLOCKED 08/12:** #8765/#8724/#8703 → **REOPEN**; #8876/#8879/#8948/#8958 → **VERIFIED**.  
**Closeout 08/12 w2 (QA Done):** xoá L-178/179/199/207 · Excel Passed · `CLOSEOUT-VERIFIED-W2.json`  
**Closeout 07/12:** 17 VERIFIED · `CLOSEOUT-VERIFIED.json`  
**Artifacts:** `VERIFY-<id>.*` · `probe-8703-mumu.cjs` · `probe-uq-a-vote-chair.cjs`
