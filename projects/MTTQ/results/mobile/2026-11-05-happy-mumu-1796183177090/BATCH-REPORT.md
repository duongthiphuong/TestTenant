# Báo cáo — MTTQ App MuMu happy path (wave)

## Dấu vân tay môi trường
- URL đã bắn vào: `https://ubmattran-caobang.ddns.net` (đối chiếu dự kiến `https://ubmattran-caobang.ddns.net`)
- App: `caobang.mttq.langnghedannoi` · versionName **1.0.4** · versionCode **9379** · lastUpdate 2026-11-23 10:32:04
- Máy: MuMu `127.0.0.1:16384`
- Tài khoản: alias `dan_A` (không ghi username/email/SĐT thật vào cột này ngoài alias)
- Thời điểm: 2026-12-02T03:46:17.090Z → 2026-12-02T03:47:43.807Z
- Run ID: `2026-11-05-happy-mumu-1796183177090`
- Phạm vi: phía dân theo D-RFT-84 — **không** đo quản trị
- Cổng dụng cụ đo: xem `selftest.txt` · Mutations: có gửi KN (prefix QA-AUTOTEST)

## Tiến độ
- PASS 2 · FAIL 1 · BLOCKED 0 · tổng 3

## Theo wave
- **MW0**: PASS 2 · FAIL 0 · BLOCKED 0 — MW0_01=PASS, MW0_02=PASS
- **MW1**: PASS 0 · FAIL 1 · BLOCKED 0 — MW1_01=FAIL

## Chi tiết
| ID | Wave | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| MW0_01 | MW0 | **PASS** | v=1.0.4/9379 {"brand":true,"authOrGuestCta":true,"traCuu":true,"gui":true,"tin":true,"hoSo":true,"tabs":true} | evidence/mw0_01_home.png |
| MW0_02 | MW0 | **PASS** | canary tra cứu mã giả · reacted=true · Lắng nghe dân nói Lắng nghe dân nói Đăng nhập Quay lại Tra cứu hồ sơ Nhập mã tra cứu được cấp khi gửi phản ánh, kiến nghị để xem tiến trình v | evidence/mw0_02_canary_tracuu.png |
| MW1_01 | MW1 | **FAIL** | homeish=false stillForm=true err=false hasLoginCta=false loggedHint=false | evidence/mw1_04_after.png · evidence/mw1_02_login_form.png |

## Dọn dẹp
- Petition code tạo: (không)
- Cleanup queue: 0 · SKIP_CLEANUP=false
- File: `cleanup-queue.json`

## Bài học UI / TC đề xuất
| # | Quan sát | Đề xuất |
|---|---|---|
| L1 | Package đúng trên MuMu hôm nay: `caobang.mttq.langnghedannoi` v1.0.4 (cạnh `com.digitalgov.mobile` bản cũ) | README §6 + mọi runner MuMu trỏ package mới |
| L2 | Flutter splash a11y dump trống — phải chờ home có chữ «Lắng nghe dân nói» trước khi chấm | waitHomeReady trong runner |
| L3 | MuMu còn `com.qc.vpso.ecabinet` — tap nhầm sang app khác nếu không force-stop | Force-stop trước batch |