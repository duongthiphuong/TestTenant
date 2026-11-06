# Báo cáo kiểm thử — MTTQ (Playwright POM · happy / main-path theo wave)

## Dấu vân tay môi trường
- URL đã bắn vào: `https://ubmattran-caobang.ddns.net/`
- Commit / phiên bản: `14f8fe4` · Tài khoản: `admin`, `QA-AT-mttq-tinh`, `QA-AUTOTEST-ban-tinh`, `QA-AT-hdnd-tinh`, `QA-AT-ubnd-tinh`, `QA-AT-viewer-tinh`, citizen alias `trang`
- Thời điểm: 2026-11-05 ~10:26 → ~10:45 (+07)
- Run ID: `20261105102600` | Môi trường: UAT (stag trong manifest)
- Tiến độ: 31/31  ·  PASS 30 · FAIL 0 · BLOCKED 0 · SKIPPED 1 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — selftest measurement-integrity 29/29
- Cổng môi trường: ĐẠT — HTTP 200; auth setup 6/6 sau khi reset MK QA
- Phân tầng: T2 Playwright POM (suite `automation/playwright`)
- Lane: ui

## Giới hạn của phép đo này
- Chỉ **main-path / smoke** theo `WAVES.md` (W0–W9), không phủ ~1400 case Excel / negative đầy đủ.
- `A_GUI_02` (gửi kiến nghị công dân) phụ thuộc CAPTCHA → skip khi `MTTQ_CAPTCHA_MODE` mặc định.
- `A_SYS_01` ghi nhận AccessDenied/5xx từng màn phụ nhưng **không fail wave** (thiết kế hiện tại).
- Không chạy lane security / perf / full quy trình B1→công khai nhiều bước.

## Chuẩn bị trước batch
1. Self-test `shared/measurement-integrity/selftest.js` — ĐẠT.
2. Target HTTP 200.
3. Tài khoản `QA-AT-*` / `QA-AUTOTEST-ban-tinh` lệch MK → reset bằng `testcases/int-02/_reset-to-env-pass.mjs` về `MTTQ_QA_PASS` (API change-password 204 + login OK).

## Kết quả theo wave

| Wave | Phạm vi | Kết quả |
|---|---|---|
| W0 | Auth setup 6 role + `A_DN_01`, `A_DN_108` | PASS |
| W1 | `A_DC_01`, `A_GUI_01`, `A_GUI_02`, `A_TR_01`, `A_TT_01`, `A_HD_01` | PASS (skip `A_GUI_02` CAPTCHA); `A_TR_01` tạo HS CreateManual rồi tra cứu |
| W2 | `A_HS_01`, `A_HS_02`, `A_CT_01`, `A_TQ_01` | PASS |
| W3 | `A_QT_01` WorkflowConfig đọc | PASS |
| W4 | `A_PQ_01`…`A_PQ_05` | PASS |
| W5 | `A_DK_01`, `A_HUY_01`, `A_NT_01` | PASS |
| W6 | `A_BC_01` Báo cáo | PASS |
| W7 | `A_DM_01` Catalog smoke | PASS |
| W8 | `A_ND_01` Users + OU | PASS |
| W9 | `A_SYS_01` màn phụ | PASS (không fail dù có màn AccessDenied/5xx) |

Log đầy đủ: `w1.log` (lần chạy suite đầy đủ do splat PowerShell — 30 passed / 1 skipped / 9.2m).  
W0 riêng: `w0-auth-setup-retry.log`, `w0-dang-nhap.log`.

## FAIL
*(không)*

## BLOCKED
*(không)*

## SKIPPED
### A_GUI_02 — Gửi kiến nghị thành công (CAPTCHA)
- Lý do: form có CAPTCHA ảnh; `MTTQ_CAPTCHA_MODE` mặc định `skip`.
- Ảnh hưởng: tra cứu W1 dùng mã từ CreateManual (`QA-AUTOTEST-W1-TR-*`), không phải mã dân gửi.

## PASS
Auth ×6 · A_DN_01 · A_DN_108 · A_DC_01 · A_GUI_01 · A_TR_01 · A_TT_01 · A_HD_01 · A_HS_01 · A_HS_02 · A_CT_01 · A_TQ_01 · A_QT_01 · A_PQ_01…05 · A_DK_01 · A_HUY_01 · A_NT_01 · A_BC_01 · A_DM_01 · A_ND_01 · A_SYS_01

## Dọn dẹp
- Soft-delete queue: 6/6 → 204, `isDeleted=true` (`cleanup-result.json`)
- Sweeper orphan lần chạy trùng bị dừng giữa chừng: 1/1 → 204 (`cleanup-sweeper.json`)
- `cleanup-queue.json` đã xóa rỗng
- Còn sót prefix QA-AUTOTEST active sau sweeper: **0** (theo filter API)

## Bài học UI / TC đề xuất
| # | Quan sát | Case/ID đề xuất | Đã ghi CASE-LIST? |
|---|---|---|---|
| L1 | MK `QA-AT-*` lệch `account.md` / `.env` trước batch → auth fail hàng loạt | Trước mọi batch POM: chạy `_reset-to-env-pass.mjs` cho role wave | chưa |
| L2 | `A_GUI_02` vẫn BLOCKED/skip vì CAPTCHA | Giữ skip hoặc chạy interactive khi QA ngồi máy | rồi (WAVES) |
| L3 | PowerShell không dùng tên tham số `$args` khi splat path test — dễ chạy nhầm cả suite | Runner wave dùng mảng tên khác | n/a |

## Ghi chú vận hành
- Trước khi báo xong đã dọn toàn bộ HS tạo trong lượt (kể cả orphan từ lần chạy trùng bị kill).
- Suite Playwright: `projects/MTTQ/automation/playwright` · kế hoạch `WAVES.md`.
