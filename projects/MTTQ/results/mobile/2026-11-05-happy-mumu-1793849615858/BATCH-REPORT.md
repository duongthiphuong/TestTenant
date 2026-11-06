# Báo cáo — MTTQ App MuMu happy path (wave)

## Dấu vân tay môi trường
- URL đã bắn vào: `https://ubmattran-caobang.ddns.net` (đối chiếu dự kiến `https://ubmattran-caobang.ddns.net`)
- App: `caobang.mttq.langnghedannoi` · versionName **1.0.4** · versionCode **9096** · lastUpdate 2026-11-05 10:25:34
- Máy: MuMu `127.0.0.1:16384`
- Tài khoản: alias `dan_A` (không ghi username/email/SĐT thật vào cột này ngoài alias)
- Thời điểm: 2026-11-05T03:33:35.858Z → 2026-11-05T03:39:02.648Z
- Run ID: `2026-11-05-happy-mumu-1793849615858`
- Phạm vi: phía dân theo D-RFT-84 — **không** đo quản trị
- Cổng dụng cụ đo: xem `selftest.txt` · Mutations: có gửi KN (prefix QA-AUTOTEST)

## Tiến độ
- PASS 6 · FAIL 2 · BLOCKED 1 · tổng 9

## Theo wave
- **MW0**: PASS 1 · FAIL 1 · BLOCKED 0 — MW0_01=FAIL, MW0_02=PASS
- **MW1**: PASS 1 · FAIL 0 · BLOCKED 0 — MW1_01=PASS
- **MW2**: PASS 3 · FAIL 0 · BLOCKED 0 — MW2_01=PASS, MW2_02=PASS, MW2_03=PASS
- **MW3**: PASS 1 · FAIL 0 · BLOCKED 0 — MW3_01=PASS
- **MW4**: PASS 0 · FAIL 1 · BLOCKED 1 — MW4_01=FAIL, MW4_02=BLOCKED

## Chi tiết
| ID | Wave | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| MW0_01 | MW0 | **FAIL** | v=1.0.4/9096 {"brand":true,"login":false,"traCuu":true,"gui":true,"tin":true,"hoSo":true,"tabs":true} | evidence/mw0_01_home.png |
| MW0_02 | MW0 | **PASS** | canary tra cứu mã giả · reacted=true · Lắng nghe dân nói Lắng nghe dân nói Quay lại Tra cứu hồ sơ Nhập mã tra cứu được cấp khi gửi phản ánh, kiến nghị để xem tiến trình và kết quả  | evidence/mw0_02_canary_tracuu.png |
| MW1_01 | MW1 | **PASS** | Không thấy CTA Đăng nhập — session sẵn; Hồ sơ cá nhân có field | evidence/mw1_01_already.png · evidence/mw1_01_home.png |
| MW2_01 | MW2 | **PASS** | Thống kê visible=true | evidence/mw2_02_stats.png |
| MW2_02 | MW2 | **PASS** | list=true detail=true · Quay lại Tin tức 19/08/2026 Phó Chủ tịch Thường trực Ủy ban MTTQ tỉnh Vũ Khắc Quang dự Đại hội đại biểu MTTQ xã Nam Quang lần thứ I Ngày 17/ | evidence/mw2_04_tin_list.png · evidence/mw2_05_tin_detail.png |
| MW2_03 | MW2 | **PASS** | Lắng nghe dân nói Lắng nghe dân nói Quay lại Tra cứu hồ sơ Nhập mã tra cứu được cấp khi gửi phản ánh, kiến nghị để xem tiến trình và kết quả công khai. TC-20990101-NOPE Tra cứu Tra | evidence/mw2_07_tracuu.png |
| MW3_01 | MW3 | **PASS** | hasFields=true · Lắng nghe dân nói Lắng nghe dân nói Quay lại Hồ sơ cá nhân Thông tin này sẽ được điền sẵn khi gửi kiến nghị. Đối tượng QA Autofill DanA 0900777666 Đổi số điện t | evidence/mw3_02_profile.png |
| MW4_01 | MW4 | **FAIL** | code=— successHint=false · Gửi phản ánh, kiến nghị 1 2 3 Lưu ý khi gửi phản ánh, kiến nghị: • Nội dung phản ánh phải trung thực, chính xác, có căn cứ rõ ràng. • Ghi rõ địa điểm, th | evidence/mw4_04_filled.png |
| MW4_02 | MW4 | **BLOCKED** | Không có mã để tra cứu — phụ thuộc MW4_01 |  |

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