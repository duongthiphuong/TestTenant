# Charter exploratory — Cảnh báo nghi trùng

## CHARTER ET-01

- Khám phá: màn `/admin/Petitions/CreateManual`, chỗ hệ thống so sánh nội dung, người gửi, thời gian
- Bằng: alias `user_nhap_hoso` (lượt chạy 2026-10-02 dùng `admin_A` vì `account.md` chỉ có tài khoản này), hai hồ sơ `QA-AUTOTEST` (một bộ giống hệt, một bộ khác hẳn), DevTools
- Để phát hiện: cảnh báo xuất hiện lúc nào, chữ gì, có nêu hồ sơ cũ không, lưu có bị chặn không, có so lúc import hoặc form công khai không
- Timebox: 45 phút
- Không đụng: hồ sơ người dân thật, email thật, dữ liệu không mang tiền tố `QA-AUTOTEST`

### Session ET-01 — 2026-10-02, chưa đủ 45 phút

Đã đi qua: đăng nhập `admin_A`, mở `/admin/Petitions/CreateManual`. Form có Ngày tiếp nhận (`ReceivedAt`), Tỉnh/Thành phố, Xã/Phường, địa chỉ, cấp thụ lý, lĩnh vực, tình trạng, đối tượng, nội dung, đề xuất.
BUG:
ISSUE: script điền Syncfusion chưa đủ, ảnh còn «Trường này là bắt buộc». Lượt `202610020649` INVALIDATED.
QUESTION: Q-MTTQ-102, Q-MTTQ-103, Q-MTTQ-106
TC ĐỀ XUẤT: case điền đủ trường bắt buộc của CreateManual trước khi đo cảnh báo nghi trùng.
Charter tiếp: chạy lại sau khi form submit thật sự rời màn.

### Session ET-01 — 2026-10-02, lượt 202610020726

QA chốt chữ popup: «Phát hiện hồ sơ có thông tin gần giống. Kiểm tra trước khi tạo mới.» kèm hồ sơ trùng (D-08).
Đo được: câu đó nằm sẵn trong `#PetitionDuplicateModal`. Modal chỉ `show` khi `POST /api/app/petition-duplicate/check` trả `candidates` khác rỗng. Lượt này API trả `candidates: []`, `skipped: false`, nên bấm Lưu tạo thêm hồ sơ, không mở popup. Gọi lại API với nội dung một hồ sơ đang có cũng trả 0 ứng viên.
TC ĐỀ XUẤT: khi API check trả 0 dù hồ sơ giống đã tồn tại, ghi Failed phần popup, không coi là script bỏ lỡ hộp thoại.
