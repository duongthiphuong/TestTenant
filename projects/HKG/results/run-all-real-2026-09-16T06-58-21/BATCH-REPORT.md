# Báo cáo kiểm thử — HKG (có seed)

## Dấu vân tay môi trường
- URL đã bắn vào: `https://hopkhonggiay.ddns.net`
- Commit / phiên bản: `0841e3d` (+ seed-batch-data chưa commit) · Tài khoản: `admin_A` + 5 vai trò
- Thời điểm: 2026-09-16T06:58:21Z → 2026-09-16T07:08:27Z (~10 phút, gồm seed)
- Run ID: `run-all-real-2026-09-16T06-58-21` · Môi trường: stag
- Tiến độ: PASS **325** · FAIL **27** · BLOCKED **71** · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT (self-test 29/29 trước đó) · Seed: **PASS** (2 PDF cá nhân + draft/pending/published)
- So với lượt không seed `…03-59-31`: PASS 294→325 · FAIL 56→27 · cascade «draft shared» đã hết

## Giới hạn của phép đo này
- Thư viện dùng chung root vẫn cấm upload (toast hệ thống) — seed shared có thể `blocked: true`; personal đủ để assert SM_100 có data.
- L-01/L-02 còn trong BUG-LIST → 71 BLOCKED như cũ.
- SM_100 trong lượt này vẫn ghi sớm từ vòng menu generic («Mở OK») — đã sửa code để lần sau assert file seed; evidence seed nằm ở `seed/doclib-01-personal.png`.

## Seed đã tạo
- Prefix: `QA-AUTOTEST-SEED-2026091606`
- Thư viện cá nhân: 2 PDF `…-personal-1/2.pdf`
- Phiên: KEEP-SOURCE · draft · pending (Chờ duyệt) · published (Công bố)
- Manifest: `seed/SEED-MANIFEST.json`
- Cleanup: đã dọn `QA-AUTOTEST-ALL-*` + seed prefix lần chạy; **giữ** `QA-AUTOTEST-SEED-KEEP-SOURCE`

## FAIL còn lại (27 — gom pattern)
| # | Pattern | n | Nghi ngờ |
|---|---|---|---|
| P1 | Sơ đồ chỗ ngồi timeout | 8 | L-03 / Automation |
| P2 | Không có mail/SMS catcher | 7 | ENV / Q-HKG-22…25 |
| P3 | Chưa gắn APK mobile | 6 | Environment |
| P4 | Sao chép timeout | 2 | Flaky / UI |
| P5 | i18n / theme | 2 | Q-HKG-21 / UI |
| P6 | Gửi duyệt/Công bố trên nhánh ALL-life còn Bản nháp | 2 | Automation (seed riêng đã Công bố OK) |

## BLOCKED
L-02 ×70 · L-01 ×1

## Dọn dẹp
- CLEANUP **PASS** · giữ fixture KEEP đã đăng ký README §10

## Bài học
| # | Quan sát | Hành động |
|---|---|---|
| L1 | Không PASS thư viện trống | `seed-batch-data.js` + assert seed trước batch |
| L2 | Sao chép phải ưu tiên KEEP/QA_QC2 | `createDraftByCopy` dùng nguồn ưu tiên |
| L3 | Shared root không nhận upload | vào folder con hoặc BLOCKED ENV — ghi QUESTIONS |

Đường dẫn: `projects/HKG/results/run-all-real-2026-09-16T06-58-21/`
