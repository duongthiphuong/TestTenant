# Verify Ready For Test — HKG / eCabinet · assign Phuong · 2026-10-30

## Dấu vân tay môi trường

| Mục | Giá trị |
|---|---|
| Query ADO | `Bug Meeting` · `b269171b-e078-47e3-b9ab-4e60b8f93113` |
| Lọc | State = Ready For Test · AssignedTo = Phuong |
| URL | `https://hopkhonggiay.ddns.net` (stag) |
| Commit kho | `baade66` |
| Bundle FE | `assets/app-p79UlQF6.js` |
| Cổng ENV | **ĐẠT** · 11/11 role · canary dọn 0 · `results/ENV-GATE-CURRENT.md` |
| Tài khoản (alias) | `admin_A` · `chu_tri` · `thu_ky` · `thanh_vien` · `ho_tro` · `nguoi_uy_quyen` · `nguoi_duyet_tl` · … |
| Ghi chú data | Đơn vị `00003.00001.00003` / «Phòng Công nghệ thông tin» **không còn** trên stag; seed/wave dùng mã thay (`00020` / `00001` / `00002`) |

## Tổng kết nhanh

| ADO | BUG-LIST | Case | Kết luận |
|---|---|---|---|
| [#8313](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8313) | L-07 | `HKG_N6` | **VERIFIED** PASS 3/3 — chờ regression |
| [#8314](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8314) | L-04 | `HKG_MC_14` / `HKG_DHP_08` | **VERIFIED** PASS 3/3 — chờ regression |
| [#8315](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8315) | L-05 | `HKG_UQ_06` (D-46) | **VERIFIED** PASS 3/3 — chờ regression |
| [#8319](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8319) | L-10 | `HKG_UQ_32` | **VERIFIED** PASS 3/3 — chờ regression |
| [#8349](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8349) | L-30 | `HKG_PLQ_94` | **VERIFIED** PASS 3/3 — chờ regression |
| [#8356](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8356) | L-32 | `HKG_LH_12` | **VERIFIED** PASS 3/3 (+ lần 4) — chờ regression |
| [#8384](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8384) | L-51 | `HKG_UQ_87` | **VERIFIED** PASS 3/3 — chờ regression |
| [#8392](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8392) | L-57 | `HKG_DHP_79/87/93` | **REOPEN → To Do** (ADO rev 9) — comment recheck; 79+93 FAIL |
| [#8320](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8320) | L-11 | `HKG_DBP_53` | **VERIFIED** PASS 3/3 (regrade ảnh Diễn biến) — chờ regression |
| [#7985](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/7985) | L-03 | `HKG_REG_220` | **VERIFIED** PASS 3/3 — chờ regression |
| [#7981](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/7981) | L-01 | `HKG-ADMIN-DOC-APPROVE` | **CLOSED** — QA manual PASS 30/10; đã kéo task ADO; xoá L-01 khỏi BUG-LIST |
| [#8006](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8006) | L-135 | toast Quản trị | **CLOSED** — QA manual PASS 30/10; đã kéo task ADO; xoá L-135 khỏi BUG-LIST |

> #7981 / #8006: automation FAIL 3/3 ban đầu; **QA Phượng manual PASS** rồi kéo task trên board — sổ gốc đã xoá mục (`H-04`).  
> Mục VERIFIED còn lại (#8313…#8384, #8320, #7985): chưa xoá BUG-LIST / chưa đóng nếu còn trên board — chờ chọn regression nếu cần (`H-03`).  
> #8392 đã **To Do** (ADO rev 9).

---

## Chi tiết VERIFIED

### #8313 / L-07 — `HKG_N6` · PASS 3/3

Đơn vị đo: `QA-AUTOTEST Đơn vị test HKG` (`00001`) — thay Phòng CNTT đã mất.  
Mỗi lần: popup «Thêm người quản lý» → `availableUsers` HTTP **200** (items 9/9).  
Evidence: `n6-2026-10-30T04-28-11/`

### #8314 / L-04 — IDOR · PASS 3/3

Witness: `admin_A` + `thanh_vien` đọc `meeting-config` **200**.  
Outsider (`nguoi_uy_quyen`, `nguoi_duyet_tl`, `khach_moi`): **403**, không JSON phiên.  
Evidence: `idor-2026-10-30T04-33-32/` · đối chứng UI `HKG_DHP_08` PASS trong wave3-p0 cùng ngày.

### #8315 / L-05 — `HKG_UQ_06` theo D-46 · PASS 3/3

Assertion cũ `khongCoChinhMinh` trong `run-wave3-uq.js` **lệch D-46** (FAIL giả).  
Đo đúng D-46: hiện chính mình + chữ đỏ «Không thể ủy quyền cho chính mình» + không checkbox.  
Evidence: `uq06-2026-10-30T04-37-06/`

### #8319 / L-10 — `HKG_UQ_32` · PASS 3/3

Từ chối + lý do → trạng thái vắng / không còn trên lịch người nhận.  
Evidence: `wave3-uq-rerun-2026-10-30T04-39-45/`, `…04-41-40/`, `…04-42-52/`

### #8349 / L-30 — `HKG_PLQ_94` · PASS 3/3

Double-click Hoàn thành: 1 phiếu · POST 1 · không 5xx.  
Evidence: `plq94-2026-10-30T04-39-44/`  
Ghi chú: chứng nhân `PLQ_08` FAIL vì thiếu nút «Xóa» trên toolbar (lệch UI khác scope).

### #8356 / L-32 — `HKG_LH_12` · PASS 3/3

Số sự kiện lịch `chu_tri` = 1 khi cùng người ở 2 vai.  
Evidence: `w7-lh2-2026-10-30T04-27-12/`, `…04-29-10/`, `…04-29-35/` (+ `…05-09-18/`)

### #8384 / L-51 — `HKG_UQ_87` · PASS 3/3

`POST /api/meeting/{id}/delegate` → **200**; `meetingAttendeeDelegates` = 1; có «Người thay mặt».  
Evidence: `uq87-2026-10-30T04-44-25/`

---

## VERIFIED thêm (lượt chiều 30/10)

### #8320 / L-11 — PASS 3/3 (regrade ảnh)

UI hiện tại: đăng ký nằm trên feed **Diễn biến** (không còn panel «Danh sách đăng ký phát biểu»).  
Metric L-11 = số dòng cùng một đăng ký trên feed trước/sau Duyệt.  
Mỗi lần: trước = **1** «Đăng ký phát biểu»; sau = **1** «Bắt đầu phát biểu» — **không lặp ≥2 dòng**.  
Evidence: `8320-2026-10-30T07-52-55/`.

### #7985 / L-03 — PASS 3/3

Expect giữ nguyên: sau tick sơ đồ + Xác nhận hết «Chưa có sơ đồ…»; «Chọn tất cả» enable.  
Actual (3/3): `none=false`; `Chọn tất cả enabled=true`; trước có «Chưa có sơ đồ», sau có danh sách xếp chỗ.  
Seed phòng theo `createRoom` wave 6 (ảnh PNG).  
Evidence: `7985-2026-10-30T08-09-17/` (lần 1) + `7985-2026-10-30T08-11-14/` (lần 2–3).

---

## REOPEN / To Do

### #8392 / L-57 — REOPEN → ADO **To Do** (rev 9)

| Case | Kết quả | Actual |
|---|---|---|
| `HKG_DHP_81` (chứng nhân) | PASS | Tổng 6 → 6 khi Hủy |
| `HKG_DHP_79` | **FAIL** | toast thêm OK · Tổng 6→7 · lịch true · **hàng thiếu «Chưa điểm danh»** |
| `HKG_DHP_87` | PASS 1 lần | Tổng 7→9 |
| `HKG_DHP_93` | **FAIL** | không chọn lại được người vừa xóa · hàng trống · lịch vẫn còn |

Comment recheck đã ghi trên ADO; state **To Do**. Evidence: `wave3-dh-team-rerun-2026-10-30T04-45-53/`.

### #7981 / L-01 — CLOSED (QA manual)

Automation 30/10: FAIL 3/3 (panel counters 0, không toast) — evidence `7981-2026-10-30T08-33-57/`.  
**QA Phượng manual PASS cùng ngày** → kéo task ADO → **xoá L-01** khỏi `BUG-LIST.md`.

### #8006 / L-135 — CLOSED (QA manual)

Automation 30/10: FAIL 3/3 (không toast duyệt/từ chối) — evidence `8006-2026-10-30T08-33-59/`.  
**QA Phượng manual PASS cùng ngày** → kéo task ADO → **xoá L-135** khỏi `BUG-LIST.md`.

---

## ĐỀ XUẤT SCOPE REGRESSION (chỉ mục VERIFIED)

```
========================================
ĐỀ XUẤT SCOPE REGRESSION — batch RFT Phuong 2026-10-30
========================================
Đã VERIFIED: #8313 #8314 #8315 #8319 #8349 #8356 #8384 #8320 #7985

VÒNG 1 (~40–60 phút)
  HKG_N6 cùng endpoint availableUsers với đơn vị khác (00002/00003)  ← #8313
  HKG_DHP_08 (đã PASS cùng ngày) + 1 case happy meeting-config insider ← #8314
  HKG_UQ_02 / HKG_UQ_03 (danh sách ủy quyền)                         ← #8315
  HKG_UQ_33 / HKG_UQ_34 (từ chối trống / Hủy)                        ← #8319
  HKG_PLQ_95 (Hủy không tạo) · HKG_PLQ_12 (double Lưu nếu có)       ← #8349
  HKG_LH_26 (điều hướng lịch giữ sự kiện)                            ← #8356
  HKG_UQ_41 nhánh cảnh báo bận (recheck-uq41-d40)                    ← #8384 sau khi lưu OK
  1 case happy Diễn biến đăng ký→Duyệt (đếm dòng feed)               ← #8320
  1 case happy chọn sơ đồ + Chọn tất cả                              ← #7985

VÒNG 2 (~30 phút)
  HKG_UQ_30 / UQ_43 (nút Từ chối sau Đồng ý — L-09 liên quan)
  1 happy tạo phiếu PLQ + 1 happy ủy quyền lưu-rồi-hủy

VÒNG 3 (~20 phút)
  Happy path tạo phiên → Công bố → mở màn chờ → ủy quyền → lịch cá nhân
========================================
```

**QA chọn:** `vòng 1` / `vòng 1+2` / `tất cả` / `chỉ #<ado>` / `bỏ qua regression`.

**Ngoài regression:**  
1) Đổi state ADO #7981 / #8006 về To Do (kèm comment actual mới)?  
2) Sửa assertion `HKG_UQ_06` trong `run-wave3-uq.js` theo D-46?
