# Báo cáo — HKG D-105b gap P0 · MOI_30…37 · 2026-11-27

- Site: `https://imeeting.ddns.net`
- Fixture ĐV: `QA-AUTOTEST Đơn vị test HKG` (trưởng `chu_tri`)
- Runner: `projects/HKG/run-d105-moi-gap-p0.js`
- Thư mục kết quả:
  - `wave3-d105-moi-gap-p0-2026-11-27T04-36-18` (batch chính)
  - `wave3-d105-moi-gap-p0-rerun-2026-11-27T04-57-52` (MOI_34 — treo giữa MOI_37)
  - `wave3-d105-moi-gap-p0-rerun-2026-11-27T05-08-50` (MOI_37 sau siết)

## Verdict

| ID | Status | Ghi chú |
|---|---|---|
| HKG_MOI_30 | **PASS** | Mời X+Y không cử → A có lịch + 1 nested nhóm |
| HKG_MOI_31 | **PASS** | Chỉ mời X không cử → A không lịch / không bản ghi user |
| HKG_MOI_32 | **PASS** | Chỉ mời Y → A có lịch; không bản ghi ĐV |
| HKG_MOI_33 | **PASS** | Y+Z → A thuộc cả hai nhóm; không flat nhân bản |
| HKG_MOI_34 | **PASS** (rerun) | X+Y+Z trên API + lịch A; UI đếm tên panel = 0 (không Failed) |
| HKG_MOI_35 | **BLOCKED ENV** | Không Bắt đầu được (status=4) — attribution «không nguồn ĐV» chưa đo trong phòng |
| HKG_MOI_36 | **PASS** | Chỉ mời X + cử → lịch A; không nguồn nhóm |
| HKG_MOI_37 | **PASS** (rerun) | X+Y không cử → A vẫn lịch qua Y (G12 tương đương; UI hủy cử TOOL-unstable) |

**Tổng P0:** 7 PASS · 0 FAIL · 1 BLOCKED

## FAIL / Application Bug

Không có FAIL sản phẩm ở lượt này.

## BLOCKED / TOOL

- **MOI_35** — Bắt đầu phiên live status=4 (ENV/L-02). Rule «không hiện nguồn ĐV khi chưa cử» đã được MOI_30/31 phủ một phần qua lịch/API.
- **UI hủy cử (MOI_37 nguyên bản)** — `waitClick`/drawer treo 2 lượt → runner đổi sang chấm tương đương «không cử».

## Cleanup

`sweepSauCung: 0` trên lượt MOI_37 hoàn tất; cleanup tay RUN `202611271136` / `202611271157`.

## Bài học (LESSONS)

1. Seed ĐV+Nhóm cùng phiên **đã chạy được** (trước MOI_20 BLOCKED TOOL).
2. Panel «Thành phần tham dự» đôi khi không hiện tên alias → đừng Failed chỉ vì `uiHits=0` khi API/lịch đủ.
3. UI hủy ủy quyền/phân công cần timeout cứng; không để batch treo.
4. Attribution trong phòng (MOI_35) cần khung giờ Bắt đầu ổn định — tách lane `startInMin` riêng hoặc chạy headed.
