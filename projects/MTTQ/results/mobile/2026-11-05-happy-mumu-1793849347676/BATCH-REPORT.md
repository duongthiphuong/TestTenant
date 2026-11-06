# Báo cáo — MTTQ App MuMu happy path (wave)

## Dấu vân tay môi trường
- URL đã bắn vào: `https://ubmattran-caobang.ddns.net` (đối chiếu dự kiến `https://ubmattran-caobang.ddns.net`)
- App: `com.digitalgov.mobile` · versionName **1.0.1** · versionCode **8379** · lastUpdate 2026-09-17 16:10:45
- Máy: MuMu `127.0.0.1:16384`
- Tài khoản: alias `dan_A` (không ghi username/email/SĐT thật vào cột này ngoài alias)
- Thời điểm: 2026-11-05T03:29:07.676Z → 2026-11-05T03:31:46.098Z
- Run ID: `2026-11-05-happy-mumu-1793849347676`
- Phạm vi: phía dân theo D-RFT-84 — **không** đo quản trị
- Cổng dụng cụ đo: xem `selftest.txt` · Mutations: có gửi KN (prefix QA-AUTOTEST)

## Tiến độ
- PASS 1 · FAIL 5 · BLOCKED 3 · tổng 9

## Theo wave
- **MW0**: PASS 0 · FAIL 1 · BLOCKED 1 — MW0_01=FAIL, MW0_02=BLOCKED
- **MW1**: PASS 0 · FAIL 0 · BLOCKED 1 — MW1_01=BLOCKED
- **MW2**: PASS 1 · FAIL 2 · BLOCKED 0 — MW2_01=FAIL, MW2_02=FAIL, MW2_03=PASS
- **MW3**: PASS 0 · FAIL 1 · BLOCKED 0 — MW3_01=FAIL
- **MW4**: PASS 0 · FAIL 1 · BLOCKED 1 — MW4_01=FAIL, MW4_02=BLOCKED

## Chi tiết
| ID | Wave | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| MW0_01 | MW0 | **FAIL** | v=1.0.1/8379 {"brand":false,"login":false,"traCuu":false,"gui":false,"tin":false,"hoSo":false,"tabs":false} | evidence/mw0_01_home.png |
| MW0_02 | MW0 | **BLOCKED** | Không thấy ô nhập mã trên home | evidence/mw0_01_home.png |
| MW1_01 | MW1 | **BLOCKED** | Không thấy nút Đăng nhập (có thể đã login) | evidence/mw1_01_home.png |
| MW2_01 | MW2 | **FAIL** | Thống kê visible=false | evidence/mw2_02_stats.png |
| MW2_02 | MW2 | **FAIL** | list=false detail=true · AD admin Đang tải đơn vị… Trực tuyến Chỉ đạo từ xã Báo cáo hiện trường Danh sách đã báo cáo Báo cáo định kỳ Sổ tay thôn Hộp thư hiện trường  | evidence/mw2_04_tin_list.png |
| MW2_03 | MW2 | **PASS** | Lắng nghe dân nói Lắng nghe dân nói Đăng nhập Quay lại Tra cứu hồ sơ Nhập mã tra cứu được cấp khi gửi phản ánh, kiến nghị để xem tiến trình và kết quả công khai. TC-20990101-NOPE T | evidence/mw2_07_tracuu.png |
| MW3_01 | MW3 | **FAIL** | Hồ sơ bắt login nhưng session mất? · Lắng nghe dân nói Lắng nghe dân nói Đăng nhập Quay lại Hồ sơ cá nhân Bạn chưa đăng nhập Đăng nhập để xem và cập nhật hồ sơ cá nhân. Đăng nhập Đ | evidence/mw3_02_profile.png |
| MW4_01 | MW4 | **FAIL** | code=— successHint=false · Gửi phản ánh, kiến nghị 1 2 3 Lưu ý khi gửi phản ánh, kiến nghị: • Nội dung phản ánh phải trung thực, chính xác, có căn cứ rõ ràng. • Ghi rõ địa điểm, th | evidence/mw4_04_filled.png |
| MW4_02 | MW4 | **BLOCKED** | Không có mã để tra cứu — phụ thuộc MW4_01 |  |

## Dọn dẹp
- Petition code tạo: (không)
- Cleanup queue: 0 · SKIP_CLEANUP=false
- File: `cleanup-queue.json`

## Bài học UI / TC đề xuất
| # | Quan sát | Đề xuất |
|---|---|---|
| L1 | Package app trên MuMu là `com.digitalgov.mobile` (không còn `caobang.langnghedannoi`) | Cập nhật README §6 + runner mặc định |
| L2 | APK Downloads `CitizenVoice-beta.apk` vẫn mang package cũ `caobang.langnghedannoi` | Xác nhận bản APK đúng với store/MuMu trước khi cài đè |