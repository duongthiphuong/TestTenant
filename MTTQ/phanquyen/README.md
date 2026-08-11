# phanquyen/ — Kiểm phân quyền MTTQ Cao Bằng

Mọi thứ liên quan tới kiểm **ai thấy màn gì · ai thấy hồ sơ nào · ai làm được gì**, gom về một chỗ
thay vì rải rác giữa `testcase/`, `qa/engine/` và `results/caobang/`.

| File / thư mục | Là gì | Đọc khi nào |
|---|---|---|
| `nghiep-vu.md` | Quy tắc nghiệp vụ đã chốt (R-01…R-12), bảng kỳ vọng, cách dựng fixture, cách chạy, luật chấm, bảng coverage | **Đọc đầu tiên** — trước khi chạy hoặc sửa bất kỳ case PQ nào |
| `tai-khoan.json` | Danh sách tài khoản fixture đã tạo để test quyền (không chứa mật khẩu) | Khi cần biết tài khoản nào ứng với vai trò/đơn vị nào; `qa/engine/run-cases.js` đọc file này trực tiếp |
| `testcase.md` | Test case `PQ-01`…`PQ-06` | Khi viết case tự động mới hoặc chạy tay case chưa tự động hoá |
| `ket-qua/` | Báo cáo kết quả chạy (`RESULT-*.md`) và danh sách lỗi để log (`BUG-LIST-*.md`) | Khi cần bằng chứng của một đợt kiểm thử đã chạy |

Script chạy case (`node run-cases.js`) và các script dựng/dọn fixture vẫn nằm ở `../qa/engine/` —
`phanquyen/` chỉ chứa tài liệu và dữ liệu, không chứa code chạy được.
