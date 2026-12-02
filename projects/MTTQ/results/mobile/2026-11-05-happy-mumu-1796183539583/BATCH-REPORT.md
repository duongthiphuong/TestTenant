# Báo cáo — MTTQ App MuMu happy path (wave)

## Dấu vân tay môi trường
- URL đã bắn vào: `https://ubmattran-caobang.ddns.net` (đối chiếu dự kiến `https://ubmattran-caobang.ddns.net`)
- App: `caobang.mttq.langnghedannoi` · versionName **1.0.4** · versionCode **9379** · lastUpdate 2026-11-23 10:32:04
- Máy: MuMu `127.0.0.1:16384`
- Tài khoản: alias `dan_A` (không ghi username/email/SĐT thật vào cột này ngoài alias)
- Thời điểm: 2026-12-02T03:52:19.583Z → 2026-12-02T03:53:22.295Z
- Run ID: `2026-11-05-happy-mumu-1796183539583`
- Phạm vi: phía dân theo D-RFT-84 — **không** đo quản trị
- Cổng dụng cụ đo: xem `selftest.txt` · Mutations: tắt gửi

## Tiến độ
- PASS 0 · FAIL 1 · BLOCKED 0 · tổng 1

## Theo wave
- **MW1**: PASS 0 · FAIL 1 · BLOCKED 0 — MW1_01=FAIL

## Chi tiết
| ID | Wave | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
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