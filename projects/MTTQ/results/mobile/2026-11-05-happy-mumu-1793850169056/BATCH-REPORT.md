# Báo cáo — MTTQ App MuMu happy path (wave)

## Dấu vân tay môi trường
- URL đã bắn vào: `https://ubmattran-caobang.ddns.net` (đối chiếu dự kiến `https://ubmattran-caobang.ddns.net`)
- App: `caobang.mttq.langnghedannoi` · versionName **1.0.4** · versionCode **9096** · lastUpdate 2026-11-05 10:25:34
- Máy: MuMu `127.0.0.1:16384`
- Tài khoản: alias `dan_A` (không ghi username/email/SĐT thật vào cột này ngoài alias)
- Thời điểm: 2026-11-05T03:42:49.056Z → 2026-11-05T03:44:22.468Z
- Run ID: `2026-11-05-happy-mumu-1793850169056`
- Phạm vi: phía dân theo D-RFT-84 — **không** đo quản trị
- Cổng dụng cụ đo: xem `selftest.txt` · Mutations: có gửi KN (prefix QA-AUTOTEST)

## Tiến độ
- PASS 2 · FAIL 0 · BLOCKED 0 · tổng 2

## Theo wave
- **MW4**: PASS 2 · FAIL 0 · BLOCKED 0 — MW4_01=PASS, MW4_02=PASS

## Chi tiết
| ID | Wave | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| MW4_01 | MW4 | **PASS** | code=KN-20261105-E76D44F6 captcha=K8SXS stillConfirm=false · Bỏ qua Gửi kiến nghị thành công Mã tra cứu hồ sơ của bạn: KN-20261105-E76D44F6 Cấp giải quyết: Cấp tỉnh Đơn vị xử lý: C | evidence/mw4_07_result.png · evidence/mw4_06_confirm.png · evidence/mw4_06c_captcha.png |
| MW4_02 | MW4 | **PASS** | lookup KN-20261105-E76D44F6 found=true · Lắng nghe dân nói Lắng nghe dân nói Quay lại Chi tiết hồ sơ KN-20261105-E76D44F6 Đang xử lý Hồ sơ đã được tiếp nhận và đang được xử lý. Kết | evidence/mw4_09_lookup.png |

## Dọn dẹp
- Petition code tạo: KN-20261105-E76D44F6
- Cleanup queue: 1 · SKIP_CLEANUP=false
- File: `cleanup-queue.json`

## Bài học UI / TC đề xuất
| # | Quan sát | Đề xuất |
|---|---|---|
| L1 | Package đúng trên MuMu hôm nay: `caobang.mttq.langnghedannoi` v1.0.4 (cạnh `com.digitalgov.mobile` bản cũ) | README §6 + mọi runner MuMu trỏ package mới |
| L2 | Flutter splash a11y dump trống — phải chờ home có chữ «Lắng nghe dân nói» trước khi chấm | waitHomeReady trong runner |
| L3 | MuMu còn `com.qc.vpso.ecabinet` — tap nhầm sang app khác nếu không force-stop | Force-stop trước batch |
### B? sung d?n
- Verify tay: GET petition id ? `isDeleted=true` (2026-11-05).

