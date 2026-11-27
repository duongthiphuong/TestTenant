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
