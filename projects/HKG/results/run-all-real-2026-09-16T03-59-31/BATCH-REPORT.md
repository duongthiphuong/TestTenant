# Báo cáo kiểm thử — HKG

## Dấu vân tay môi trường
- URL đã bắn vào: `https://hopkhonggiay.ddns.net`
- Commit / phiên bản: `0841e3d` · Tài khoản: `admin_A`, `chu_tri`, `thu_ky`, `thanh_vien`, `quan_ly`, `ho_tro`
- Thời điểm: 2026-09-16T03:59:31Z → 2026-09-16T04:04:29Z (~5 phút)
- Run ID: `run-all-real-2026-09-16T03-59-31` · Môi trường: stag
- Tiến độ: 421/421 · PASS 294 · FAIL 56 · BLOCKED 71 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — self-test 29/29 · Vệ sinh dữ liệu: SẠCH (bucket PASS cùng note là thiết kế script, không phải đọc nhầm DOM)
- Phân tầng đã dùng: T2 (Playwright `run-all-real.js`) · T1/T3: 0
- Lane đã chạy: ui 421 · api 0 · security 0 · perf 0 · et 0

## Giới hạn của phép đo này
- Nhiều PASS là smoke bucket (mở `/meetings` / home) — **không** thay assert sâu từng bước nghiệp vụ trong phiên.
- Case trong phiên phụ thuộc **Bắt đầu phiên** vẫn NOTE BLOCKED theo L-02 (BUG-LIST còn mở) — không đo được luồng Đang diễn ra.
- Case duyệt TL quản trị NOTE BLOCKED theo L-01.
- Thiếu alias ủy quyền / khách mời / duyệt-chuẩn bị TL (Q-HKG-01) — case đó không phủ đầy đủ.
- So với lượt `run-all-real-2026-09-03T07-42-33` (PASS 288 · FAIL 52 · BLOCKED 70): lệch nhẹ, cùng pattern cascade «draft shared» — **không** nhảy vọt bất thường (`E-04`).

## FAIL (Potential Failure — chưa log ADO; gom pattern)

### P1 · Cascade «Không tạo được draft shared» — 25 case
`HKG_REG_001` · `002` · `009` · `009_1` · `011` · `014`–`018` · `023` · `030` · `039` · `043` · `055` · `064` · `136` · `137` · `157` · `170` · `172` · `173` · `185` · `200` · `201` · `247` · `255`
- Expected: tạo nháp shared để chạy lifecycle / biên
- Actual: `createDraftByCopy` thất bại (lưới nguồn trống / không copy được trong batch)
- Nghi ngờ: **Automation / Environment Issue** — cùng pattern đã triage 2026-09-04 trong `FAIL.md` (Sao chép PASS khi có fixture); không giữ làm Application Bug mới chỉ từ số batch này
- Bằng chứng: `shots/` (64 ảnh) · `LIVE.log`

### P2 · Sơ đồ chỗ ngồi timeout — 8 case
`HKG_REG_220` · `223` · `224` · `226` · `228` · `231` · `220_2` (+ liên quan)
- Actual: `locator.click` timeout 30s
- Liên quan BUG-LIST **L-03** (#7985) — Chọn sơ đồ + Xác nhận không áp dụng
- Nghi ngờ: Application Bug (đã có L-03) / Automation selector

### P3 · Mail/SMS catcher thiếu — 7 case
- Actual: không có mail/SMS catcher trong môi trường QA
- Nghi ngờ: **Environment / SPEC** (Q-HKG-22…25) — BLOCKED sẽ đúng hơn FAIL; ghi sổ câu hỏi

### P4 · Chưa có APK [Mobile] trong runner web — 6 case
`HKG_REG_048` · `076` · `128` · `180` (+…)
- Nghi ngờ: **Environment Issue** — APK từng chạy riêng trên MuMu (`apk-mumu-2026-09-04`); batch web này không gắn device

### P5 · Hủy / Sao chép / lifecycle rời — ~10 case
- Grid trống / timeout Sao chép / không thấy phiên `QA-AUTOTEST-ALL-…-life` / badge=null
- `HKG_REG_007` · `008` · `010` · `013` · `163` · `074` · …
- Nghi ngờ: Environment (lưới) hoặc Automation; REG_010 đã recheck PASS 2026-09-04 khi có fixture — đừng kết luận bug mới chỉ từ batch này

### P6 · i18n / theme — 2 case
`HKG_SM_78` · `HKG_SM_79` — element not visible
- Nghi ngờ: UI đổi / Q-HKG-21 (phạm vi i18n chưa chốt)

## BLOCKED
- **L-02** (#7982): 70 case — Bắt đầu phiên họp thất bại → không chạy luồng Đang diễn ra
- **L-01** (#7981): 1 case (`HKG_SM_91`) — Duyệt/Từ chối TL Quản trị không hiệu lực

## PASS
294 ID — chi tiết `RESULT.md` / `RESULT.json`. Nhóm chính: admin menu smoke · ủy quyền mở trên `QA_QC2` · gap/shell/missing mở `/meetings` · SM còn lại home+/meetings.

## Dọn dẹp
- Đã chạy cleanup script trong `run-all-real.js`: **có** · `CLEANUP` = PASS
- Sweeper prefix `QA-AUTOTEST-ALL-`: đã gọi
- Còn sót prefix: không phát hiện trong log CLEANUP (không verify lưới «đã xóa» bằng cờ UI — runner dùng UI search/delete)

## Bài học UI / TC đề xuất
| # | Quan sát | Case/ID đề xuất | Đã ghi CASE-LIST? |
|---|---|---|---|
| L1 | Batch web vẫn cascade fail khi lưới nguồn Sao chép trống — cần seed fixture trước `createDraftByCopy` | seed step trong `run-all-real` / TC data | chưa |
| L2 | Case mail/SMS đang FAIL thay vì BLOCKED (ENV) — nên gắn `blockedCause: ENV` | REG thông báo | chưa |
| L3 | Mobile REG trong suite web nên tách lane APK hoặc SKIP rõ | REG_048… | chưa (pending Q / D-07) |

## Đường dẫn
- Kết quả: `projects/HKG/results/run-all-real-2026-09-16T03-59-31/`
- Sổ câu hỏi sớm: `projects/HKG/results/QUESTIONS.md`
- Console: `projects/HKG/results/_run-all-real-console.log`
