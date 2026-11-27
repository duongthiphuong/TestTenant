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
