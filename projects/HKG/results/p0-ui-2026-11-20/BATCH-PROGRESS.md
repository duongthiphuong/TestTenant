# P0 UI HKG — tiến độ 2026-11-20

## Dấu vân tay môi trường
- URL đã bắn vào: `https://imeeting.ddns.net`
- Commit: (lượt chạy local) · Tài khoản: `admin_A` (`quan_ly` login FAIL — fallback admin Công bố D-25)
- Thời điểm: ~15:34 → đang chạy · Self-test: ĐẠT (`run-p0-lib` 4/4 · `run-w2` 2/2+4/4)
- Cổng môi trường: ĐẠT (HTTP 200 · login admin_A · canary `/admin/meetings/types`)
- Vệ sinh dữ liệu: Wave 2 có chuỗi **INVALIDATED** (E-01b — actual trùng nhau) → **không trích số PASS/FAIL từ các case INVALIDATED**

## Đã chạy

### Wave 1a — Loại phiên họp (`p0-lph-2026-11-20T08-34-15`)
| ID | Status |
|---|---|
| HKG_LPH_55 · 119 · 130 · 133 · 142 | PASS |
**5/5 PASS** · cleanup inline

### Wave 1b — Phòng họp + Khách mời (`p0-ph-km-2026-11-20T08-35-47`)
| ID | Status |
|---|---|
| HKG_PH_45 · 108 · 116 · 120 · 122 | PASS |
| HKG_KM_46 · 122 · 123 · 131 · 127 | PASS |
**10/10 PASS** · sweeper còn 0 (sót chỉ fixture `U247_KEEP` / `GATE-TPL`)

### Wave 1 seeded (`p0-seeded-2026-11-20T08-39-59`)
| ID | Status | Ghi chú |
|---|---|---|
| HKG_PH_46 · HKG_KM_47 | PASS | |
| HKG_LPH_56 | BLOCKED DATA | Không có lựa chọn «QA-AUTOTEST Chủ trì» trong ô Chủ trì |
| HKG_LPH_135 · HKG_PH_118 | BLOCKED DATA | OData không đọc được id loại/phòng vừa tạo |
Sửa tool: `run-p0-seeded.js` dùng `L.login` (gỡ readonly). Dọn sót LPH_56 room/guest xong.

### Wave 2 — Phiên họp (`w2-p0-2026-11-20T08-45-55`) — **CHƯA ĐẠT**
| ID | Status |
|---|---|
| HKG_DSP_07 | PASS |
| HKG_TSP_08 · HKG_VDP_02 | BLOCKED TOOL (fill timeout) |
| HKG_TSP_135 | FAIL ghi nhận — **recheck 20/11 17:04: không phải bug sản phẩm** |
| HKG_VDP_01 · 08 · 14 · 29 · 54 · 58 · 09 · 37 · 43 · 38 | **INVALIDATED** (actual trùng TSP_135 — E-01b) |
| HKG_TSP_09 | BLOCKED TOOL (chưa tự động hóa tab Nội dung) |
- Cleanup lượt: sót 0
- **Recheck probe** `results/probe-location-2026-11-20T10-04-29/`: danh mục phòng **0** dòng `U247_KEEP`; `got.phong=false`; UI «Địa điểm * Chọn phòng họp» trống; toast «Địa điểm không được để trống» = validation đúng → nhãn **Data Issue** (thiếu fixture phòng), không log bug

## Tổng tạm (chỉ số đo được tin)
| Nhóm | Đã đo tin được | PASS | FAIL | BLOCKED |
|---|---:|---:|---:|---:|
| LPH | 5 | 5 | 0 | 0 |
| PH+KM | 10 | 10 | 0 | 0 |
| Seeded | 5 | 2 | 0 | 3 |
| W2 (không kể INVALIDATED) | 4 | 1 | 1 | 2 |
| **Cộng** | **24** | **18** | **1** | **5** |

## Chặn / câu hỏi
1. `quan_ly` không login được imeeting → cần auth-restore (lặp lại 19/11).
2. Wave 2 form phiên: pick Địa điểm vẫn FAIL — sửa `run-w2-lib.pick` trước khi chạy nốt VDP/TSP.
3. Seeded: thiếu user hiển thị «QA-AUTOTEST Chủ trì» / OData MeetingTypes·MeetingRooms không trả bản ghi vừa tạo.

## Wave 3 / 4 — DỪNG (circuit ACCOUNT)

`run-wave3-p0.js` dừng ngay khi seed:
- `/api/identity/users/by-username/*` → **204** với mọi alias QA (`chu_tri`…`khach_moi`); chỉ `admin` còn id.
- Seed `create-and-approve-publish` → HTTP 400 (ParticipantId thiếu).
- `quan_ly` login UI cũng FAIL (timeout `/admin`).

→ Không chạy Wave 4 / các P0 cần thành phần tham dự cho đến khi restore user QA trên tenant `imeeting`.

## Kết luận lượt
- Catalog LPH/PH/KM (admin-only): **ổn** (15 PASS + 2 PASS seeded).
- Phiên họp UI (W2): **chặn tool** pick Địa điểm + thiếu quan_ly.
- Trong phiên / màn chờ (W3+): **chặn ACCOUNT** — user QA không tồn tại trên identity API.
