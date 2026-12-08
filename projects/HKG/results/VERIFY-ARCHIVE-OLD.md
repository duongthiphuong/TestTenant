# ARCHIVE — verify-rft cũ (gộp)

## verify-rft-20261125

### PROGRESS.md

# Verify Ready For Test — 25–26/11/2026

**Query:** AssignedTo Phuong · Ready For Test → hệ `imeeting.ddns.net`  
**Cho phép security:** có

---

## Bảng kết luận (cập nhật 26/11)

| ADO | Case | Kết luận | Ghi chú ngắn |
|---|---|---|---|
| #8373 | PLB_39 ×3 | **VERIFIED*** | «Xem chi tiết» có |
| #8517 | DBP_61 ×3 | **VERIFIED*** | Đếm đăng ký 4→3 |
| #8348 | PLQ_86 ×3 | **VERIFIED*** | 3 loại khôi phục đủ |
| #8424 | early-email ×3 | **VERIFIED*** | Collapse Cấu hình nâng cao |
| #8353 | TLC_18 ×2 | **VERIFIED*** | UI «+» nhóm · Đóng hỏi bỏ thay đổi |
| #8449 | DSP_35 ×3 | **VERIFIED*** | Gửi duyệt → list **Chờ duyệt** |
| #8350 | GME_77 ×3 | **VERIFIED*** | Upload → Xem → tải DOCX đúng tên + nội dung |
| #8534 | GCN_118 ×3 | **VERIFIED*** | Gửi ghi chú → panel hiện ngay |
| #8522 | MP_83/84 | **VERIFIED*** | HTTP **403** (xác nhận lại 26/11) |
| #8524 | TVT_103/104 | **VERIFIED*** | HTTP **403** · leak=false (xác nhận lại 26/11) |
| #8523 | PLQ/PLB/PLP | **REOPEN một phần** | PASS 403: PLQ_117/118, PLB_*, PLP_59/60 · **FAIL 200:** PLP_62, PLP_63 (26/11) |
| #8362 | PH_95 | **REOPEN** | Ảnh 0 byte vẫn không thông báo |
| #8009 | L-136 tạo mới giấy mời | **BLOCKED** | Khác đường upload GME_77 — cần case editor (Xuất PDF / tên / View) |
| #4969 · #7998 · #7999 | app | **BLOCKED** | Không case web / không thiết bị |

\*Chưa xoá BUG-LIST / đóng ADO — chờ QA duyệt regression (`H-03`).

---

## Hướng gỡ BLOCKED (26/11)

| Bug | Nguyên nhân BLOCKED | Cách xử lý |
|---|---|---|
| #8350 | Selector `eye` bấm nhầm tab «Xem trước»; upload chưa Xác nhận | `_recheck-gme77.cjs`: Xem trên **dòng** giấy mời; chờ File chờ + Xác nhận |
| #8534 | URL phòng `/join`; dock `form`; không còn «Gửi ghi chú» | `_recheck-gcn118.cjs` + sửa `joinRoom`/`openNotes` trong `run-w4-gcn-b.js` |
| #8449 | thiếu chứng nhân | `_recheck-dsp35.cjs` đủ ×3 |
| #8534 seed GCN | cổng «Thêm chủ đề» / canary CĐ-TV | `ONLY` ghi chú bỏ seed tài liệu |

---

## Evidence mới (26/11)

| Case | Kết quả | Thư mục |
|---|---|---|
| GME_77 ×3 | PASS | `results/recheck-gme77-2026-11-26T02-5*` |
| DSP_35 ×2–3 | PASS | `results/recheck-dsp35-*` (26/11) |
| GCN_118 ×3 | PASS | `results/recheck-gcn118-2026-11-26T03-1*` |

---

## Đề xuất regression (VERIFIED*) — chờ QA chọn

Trả lời dạng `#8350 vòng 1` / `#8449+#8534 vòng 1` / `bỏ qua` / `đóng ADO`.

### #8350
V1: GME_77 · V2: upload PDF/PPT cùng đường · V3: xem/tải từ danh sách không qua sửa phiên

### #8449
V1: DSP_35 · DSP_34 · V2: Làm mới sau Công bố

### #8534
V1: gửi ghi chú khi Đang diễn ra · V2: F5 panel còn · V3: thanh_vien gửi / xem

### #8348 / #8424 / #8353 / #8522 / #8524
(như bản 25/11 trong lịch sử git)

---

## Còn lại

1. **#8009** — tạo mới giấy mời (editor Syncfusion): Xuất PDF / validate tên / View / Download — chưa đo  
2. **App** #4969 / #7998 / #7999 — cần thiết bị  
3. **REOPEN** #8523 (PLP_62/63), #8362 — không đóng

---

## verify-rft-20261126

### PROGRESS.md

# Verify Ready For Test — 26/11/2026

**Query:** `Bug Meeting` (`b269171b-e078-47e3-b9ab-4e60b8f93113`) · lọc AssignedTo `phuongduongthi220602@gmail.com`  
**Hệ:** `https://imeeting.ddns.net` · bundle `app-Dl3n1zuz.js`  
**Nguồn list:** `ADO-RFT-MINE.json` (query 90 item · Phuong 5 · RFT 4)

---

## Bảng kết luận

| ADO | Case | Kết luận | Ghi chú ngắn |
|---|---|---|---|
| #8348 | PLQ_86 ×3 | **VERIFIED** | Mở Sửa đủ 3 loại + phương án |
| #8353 | TLC_18 ×3 | **VERIFIED** | Đóng → «Bỏ thay đổi chưa lưu?» |
| #8424 | EARLY_8424 ×3 | **VERIFIED** | Bật Gửi Email không báo tiêu đề sớm |
| #8362 | PH_95 | **REOPEN** | Chứng nhân PH_92 PASS · 0 byte vẫn không thông báo |
| #8392 | DHP_81 + 79/87/93 ×3 | **VERIFIED** | UI thêm đổi (+ drawer); bộ đếm UI hết — chấm theo card/hàng |
| #8216 | mid-window start ×3 | **VERIFIED** | From=now−60′ → Bắt đầu được (status 4→2) |
| #8502 | HKG_PQ_20 ×3 | **REOPEN** | ho_tro vẫn mở Ghi chú + Tài liệu (D-91) |

\*Chưa xoá BUG-LIST / đóng ADO các mục VERIFIED — chờ QA duyệt regression (`H-03`).

---

## Evidence

| Case | Kết quả | Thư mục |
|---|---|---|
| PH_92 (chứng nhân) + PH_95 | PASS / FAIL | `results/w1-p2-ph-2026-11-26T04-00-25` |
| EARLY_8424 ×3 | PASS | `results/probe-8424-email-2026-11-26T04-01-*` |
| TLC_18 ×3 | PASS | `results/recheck-tlc18-2026-11-26T04-0*` |
| PLQ_86 ×3 | PASS | `results/w5-ids-2026-11-26T04-05-26` · `…T04-06-45` · `…T04-08-07` |
| #8216 mid-window | PASS ×3 | `results/recheck-8216-2026-11-26T06-21-13` |
| #8502 PQ_20 | FAIL ×3 | `results/wave3-recheck-8502-2026-11-26T10-11-16` |

Log lệnh: `WEB-RUN-LOG.md`

---

## Đề xuất scope regression — chờ QA chọn

Trả lời dạng `#8348 vòng 1` / `#8348+#8353+#8424 vòng 1` / `bỏ qua` / `đóng ADO`.

### #8348 (PLQ khôi phục loại biểu quyết)
| Vòng | Case | Lý do | ~phút |
|---|---|---|---|
| V1 | HKG_PLQ_86 | Case gốc vừa VERIFIED | 3 |
| V2 | Phiếu 1 loại Biểu quyết / chỉ Chọn 1 / chỉ Chọn nhiều → Sửa | Cùng form Sửa, ít biến hơn | 8 |
| V3 | Tạo phiếu → Hoàn thành → danh sách còn đủ | Happy path xuyên form | 5 |

### #8353 (Đóng form tài liệu / nhóm)
| Vòng | Case | Lý do | ~phút |
|---|---|---|---|
| V1 | HKG_TLC_18 | Case gốc (UI nhóm «+») | 2 |
| V2 | Thêm chủ đề (nếu nút còn) → Đóng hỏi | Cùng tab Tài liệu | 3 |
| V3 | F5 khi đang sửa nhóm/chủ đề chưa lưu | Luồng hủy khác Đóng | 2 |

### #8424 (Gửi Email early validation)
| Vòng | Case | Lý do | ~phút |
|---|---|---|---|
| V1 | HKG_EARLY_8424 | Case gốc | 1 |
| V2 | Bật Gửi Email → điền tiêu đề → tắt lại | Cùng collapse email | 2 |
| V3 | Lưu phiên với Gửi Email bật + tiêu đề hợp lệ | Happy path gửi email | 4 |

### #8362
Không regression — **REOPEN**, chờ fix lại.

### #8392 (Thêm thành phần — danh sách/bộ đếm)
Dev/UI: form thêm theo vai trò (+ drawer); panel không còn bộ đếm Tổng.  
Đã VERIFIED: DHP_81 · 79 · 87 · 93 — PASS 3/3

| Vòng | Case | Lý do | ~phút |
|---|---|---|---|
| V1 | HKG_DHP_79 · 87 · 93 | Case gốc vừa VERIFIED | 15 |
| V2 | HKG_DHP_81 · 82 · 83 (Hủy/X/F5) · HKG_DHP_86 (ds người) | Cùng popup thêm | 12 |
| V3 | HKG_DHP_89 (xóa) · HKG_DHP_112 (thu_ky xóa) | Luồng ngược / quyền | 12 |

### #8216 (Bắt đầu khi đã trong khung giờ)
Đã VERIFIED: mid-window start ×3 — PASS 3/3

| Vòng | Case | Lý do | ~phút |
|---|---|---|---|
| V1 | HKG_RFT_8216 (From=now−60′) | Case gốc | 3 |
| V2 | HKG_DHP_102 (bắt đầu trước giờ → chặn) | Biên ngược cùng rule khung giờ | 5 |
| V3 | HKG_DHP_15 / bắt đầu sau giờ chuẩn | Happy path bắt đầu | 5 |

---

## Việc đã làm trên ADO
- #8362: comment recheck + chuyển **Ready For Test → To Do**
- #8392 / #8216: **chưa** đóng — chờ QA chọn regression / đóng ADO

---

## verify-rft-20261201

### PROGRESS.md

# Verify Ready For Test — 01/12/2026

**Query:** `97f0f09e-3aec-43d0-a839-7dc484fc1b95` · AssignedTo Phuong · Priority 2  
**Hệ:** `https://imeeting.ddns.net` (UI) · API `https://hopkhonggiay.ddns.net`

---

## Bảng kết luận

| ADO | Case gốc | Chứng nhân | Kết luận | ADO state |
|---|---|---|---|---|
| [#8523](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8523) | PLP_62 · PLP_63 | PLQ_117 · PLP_59 · PLP_60 **PASS** | **REOPEN** | → **To Do** |
| [#8765](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8765) | HKG_UQ_BLOCK_A M1+M2 | Start+vote không ủy **PASS** | **REOPEN** | → **To Do** |

Không regression — cả hai **REOPEN**.

---

## #8523 — Survey authz chưa XN tham gia

**Evidence:** `results/security-lane-2026-12-01T08-47-29`

| ID | Kết quả | Actual |
|---|---|---|
| HKG_PLQ_117 | PASS | HTTP 403 |
| HKG_PLP_59 | PASS | HTTP 403 |
| HKG_PLP_60 | PASS | HTTP 403 |
| HKG_PLP_62 | **FAIL** | HTTP **200** (chu_tri chưa XN) |
| HKG_PLP_63 | **FAIL** | HTTP **200** (thanh_vien chưa XN) |

Đối chiếu 26/11: **giống**. Fix `f6d3253be` chưa ăn nhánh chưa xác nhận tham gia.

---

## #8765 — Sau ủy quyền A vẫn thao tác

**Evidence:** `results/wave3-uq-a-vote-chair-2026-12-01T09-03-25` · log `run2-8765.log`

| Nhánh | Setup | Kết quả | Actual |
|---|---|---|---|
| WITNESS | — | PASS | Start 200/st=2 · TV vote 200 |
| M1 A=thanh_vien | delegates=1 · B Đồng ý | **FAIL** | A vote **200** · A MeetingEvent **200** (kỳ vọng 403) |
| M2 A=chu_tri | delegates=1 · B Đồng ý | **FAIL** | A Start **200**/st=2 · A End **200**/st=3 (kỳ vọng 403) |

Đối chiếu 25/11: **giống**. Fix `4ee007733` chưa ăn / chưa deploy.

---
