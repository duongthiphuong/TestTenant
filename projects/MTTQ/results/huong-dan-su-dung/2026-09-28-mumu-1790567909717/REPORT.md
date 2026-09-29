# REPORT — Hướng dẫn sử dụng trên app MuMu

| URL hệ | `https://ubmattran-caobang.ddns.net` |
| App | `caobang.langnghedannoi` |
| Thời điểm | 2026-09-28T04:00:05.419Z |
| Tài khoản | `QA-AUTOTEST-hd-mumu-1790567909717` |
| Tóm tắt | PASS 3 · FAIL 1 · BLOCKED 1 |

| ID | Status | Ghi chú |
|---|---|---|
| APP_01 | **PASS** | App 1.0.2 không có mục «Hướng dẫn sử dụng». Trang chủ có «Tra cứu mã hồ sơ» và «Gửi kiến nghị». |
| APP_02 | **PASS** | Khách mở Gửi kiến nghị thì bị chặn: «Bạn chưa đăng nhập. Đăng nhập để gửi phản ánh, kiến nghị tới cơ quan chức năng.» |
| APP_03 | **BLOCKED** | Khách mở được «Tra cứu hồ sơ» và bấm Tra cứu. Máy chủ trả «Không kết nối được máy chủ. Kiểm tra CitizenVoice đang chạy.» — chưa đo được câu «không tìm thấy». |
| APP_04 | **PASS** | Sau ĐN: ô Ẩn danh, cấp tỉnh/xã, SĐT không dấu bắt buộc, thêm «Bạn thuộc đối tượng» bắt buộc. Bước 2 có nội dung và «Chọn tệp minh chứng (0/5)». Chưa tới bước 3 nên chưa thấy mã xác minh. |
| APP_05 | **FAIL** | Thấy giới hạn 5 tệp qua nhãn «(0/5)». Không thấy chữ 200MB trên bước này. |
