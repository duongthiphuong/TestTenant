# P0 UI-only HKG — tiến độ 2026-11-19

## Dấu vân tay
- URL UI: `https://imeeting.ddns.net` · API: `https://hopkhonggiay.ddns.net`
- Commit: `060ded4` · Tài khoản: `admin_A` (quan_ly login FAIL — fallback admin Công bố D-25)
- Phạm vi: **P0 trước** · thao tác case bằng UI · dọn/fixture catalog UI (`seed-gate-catalog`)
- Tổng P0 unique trong Excel: **184**

## Đã chạy

### Wave 1a — Loại phiên họp (`p0-lph-2026-11-19T08-01-10`)
| ID | Status |
|---|---|
| HKG_LPH_55 | PASS |
| HKG_LPH_119 | PASS |
| HKG_LPH_130 | PASS |
| HKG_LPH_133 | PASS |
| HKG_LPH_142 | PASS |
**5/5 PASS** · cleanup inline

### Wave 1b — Phòng họp + Khách mời (`p0-ph-km-2026-11-19T08-03-02`)
| ID | Status |
|---|---|
| HKG_PH_45 · 108 · 116 · 120 · 122 | PASS |
| HKG_KM_46 · 122 · 123 · 131 · 127 | PASS |
**10/10 PASS** · sweeper còn 0

### Wave 2 — Phiên họp (`run-w2-p0.js`) — **CHƯA ĐẠT**
- Form tạo phiên đổi sang trang `/admin/meetings/new` (đã vá selector MODAL/title/time).
- Fixture U247_KEEP loại/phòng: đã seed UI (`seed-gate-catalog`).
- `HKG_DSP_07` PASS (ẩn danh).
- Tạo nháp UI: vẫn BLOCKED/FAIL — `pick` Địa điểm/Loại không ổn định («Địa điểm không được để trống»); một số `fill` timeout.
- Cần sửa tiếp `pick()` / openAndFill trên UI mới trước khi chạy nốt VDP/TSP P0.

## Tổng tạm
| Nhóm | Đã đo | PASS | FAIL | BLOCKED/INV |
|---|---:|---:|---:|---:|
| LPH (runner) | 5 | 5 | 0 | 0 |
| PH+KM (runner) | 10 | 10 | 0 | 0 |
| W2 DSP | 1 | 1 | 0 | 0 |
| W2 tạo phiên | vài lượt | 0 | ≥1 | ≥2 |
| **Còn lại / 184 P0** | | | | ~168 chưa runner UI ổn |

## Chặn
1. `quan_ly` không login imeeting → cần auth-restore.
2. Wave 2+ form phiên UI mới — tool chưa ổn.
3. Wave 3/4 runners mặc định seed API — chưa chạy (đúng yêu cầu UI-only).

## Việc đề xuất tiếp
- A) Sửa `pick`/form W2 rồi chạy nốt P0 phiên họp  
- B) Chạy tiếp P0 CRUD còn lại (LPH/PH/KM thiếu trong runner)  
- C) Khôi phục `quan_ly` trước
