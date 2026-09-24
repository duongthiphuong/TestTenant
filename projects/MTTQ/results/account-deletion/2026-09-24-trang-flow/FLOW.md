# Flow YC xóa TK — citizen `trang`

| URL | `https://ubmattran-caobang.ddns.net` |
| Thời điểm | 2026-09-24T07:22:58.863Z |
| Mark | `QA-AUTOTEST-ADR-1790234578863` |

## Steps

```json
[
  {
    "id": "anon-step1",
    "hasLoginCta": true
  },
  {
    "id": "login-redirect",
    "url": "https://ubmattran-caobang.ddns.net/admin/Account/Login?returnUrl=%2Fxoa-tai-khoan"
  },
  {
    "id": "login",
    "ok": true,
    "url": "https://ubmattran-caobang.ddns.net/xoa-tai-khoan"
  },
  {
    "id": "logged-step1",
    "stillAskLogin": false,
    "hasContinue": true
  },
  {
    "id": "step2",
    "url": "https://ubmattran-caobang.ddns.net/xoa-tai-khoan?step=1",
    "hasReason": true,
    "textHead": "TRANG CHỦ\nGỬI KIẾN NGHỊ\nTRA CỨU HỒ SƠ\nTIN TỨC\nHƯỚNG DẪN SỬ DỤNG\ntrang\nXóa tài khoản\n\nGửi yêu cầu xóa tài khoản đăng nhập. Quản trị viên sẽ xử lý trong thời gian sớm nhất.\n\n1\nThông tin\nTìm hiểu dữ liệu sẽ xóa / giữ\n2\nXác nhận\nGửi yêu cầu xóa tài khoản\n3\nHoàn tất\nYêu cầu đã được gửi\nLý do xóa (không bắt buộc)\nTôi đã đọc và hiểu dữ liệu nào sẽ bị xóa và dữ liệu nào được giữ lại.\nQuay lại\nGửi yêu cầu xóa tài khoản\n\nỦy ban Mặt trận Tổ quốc Việt Nam tỉnh Cao Bằng\n\nLIÊN KẾT\n\nGửi kiến nghị\nTra cứu hồ sơ\nTin tức\nHướng dẫn sử dụng\nTải ứng dụng\nChính sách bảo mật\nĐiều khoản dịch vụ\nXóa tài khoản\n\nHỖ TRỢ\n\nGiờ hành chính các ngày trong tuần\nEmail: mattrantoquoc@caobang.gov.vn\nĐiện thoại: 0206 3852 247\nĐịa chỉ: KM 5, Trụ sở MTTQ và các tổ chức đoàn chính trị xã hội tỉnh Cao Bằng, phường Thục Phán, thành phố Cao Bằng, tỉnh Cao Bằng\n© Ủy ban MTTQ Việt Nam tỉnh Cao Bằng\nChính sách bảo mật\n·\nĐiều khoản dịch vụ"
  },
  {
    "id": "submit",
    "url": "https://ubmattran-caobang.ddns.net/gui-phan-anh",
    "seeminglyDone": false,
    "textHead": "TRANG CHỦ\nGỬI KIẾN NGHỊ\nTRA CỨU HỒ SƠ\nTIN TỨC\nHƯỚNG DẪN SỬ DỤNG\ntrang\nGửi phản ánh, kiến nghị\n\nLưu ý khi gửi phản ánh, kiến nghị:\n\nNội dung phản ánh phải trung thực, chính xác, có căn cứ rõ ràng.\nGhi rõ địa điểm, thời gian xảy ra sự việc.\nKhông sử dụng ngôn từ xúc phạm, kích động, vi phạm pháp luật.\nCung cấp đầy đủ thông tin liên hệ (họ tên, số điện thoại/email) để cơ quan chức năng phản hồi.\nNgười phản ánh chịu trách nhiệm trước pháp luật về nội dung đã cung cấp.\nThông tin người gửi\nTôi muốn gửi ẩn danh\nHọ và tên\nSố điện thoại\nEmail\nĐịa chỉ chi tiết\n* Bạn thuộc đối tượng:\nNông dân\nCông nhân\nCán bộ công chức viên chức\nThanh niên\nPhụ nữ\nNgười cao tuổi\nCựu chiến binh\nDoanh nghiệp/HTX\nCử tri\nNông dân\n×\nCông nhân\n×\nCán bộ công chức viên chức\n×\nThanh niên\n×\nPhụ nữ\n×\nNgười cao tuổi\n×\nCựu chiến binh\n×\nDoanh nghiệp/HTX\n×\nCử tri\n×\nNội dung phản ánh, kiến nghị\n\n* Cấp giải quyết\n\nCấp tỉnh\nCấp xã/phường\n* Nội dung phản ánh, kiến nghị\n\nFile minh chứng\n\nKéo thả hoặc chọn để tải tệp lên\nXác minh\n* Mã xác minh\nGửi phản ánh, kiến nghị\nHuỷ bỏ\n\nỦy ban Mặt trận Tổ quốc Việt Nam tỉnh Cao Bằng\n\nLIÊN KẾT\n\nGửi kiến nghị\nTra cứu hồ sơ\nTin tức\nHướng dẫn sử dụng\nTải ứng dụng\nChính sách bảo mật\nĐiều khoản dịch vụ\nXóa tài khoản\n\nHỖ TRỢ\n\nGiờ hành chính các ngày trong tuần\nEmail: mattrantoquoc@caobang.gov.vn\nĐiện thoại: 0206 3852 247\nĐịa chỉ: KM 5, Trụ sở MTTQ và các tổ chức đoàn chính trị xã hội tỉnh Cao Bằng, phường Thục Phán, thành phố Cao Bằng, tỉnh Cao Bằng\n© Ủy ban MTTQ Việt Nam tỉnh Cao Bằng\nChính s"
  },
  {
    "id": "admin-list",
    "seesUser": true,
    "seesMark": false
  },
  {
    "id": "admin-modal",
    "hasLock": false,
    "hasUnlock": true,
    "hasSave": true,
    "hasReject": true,
    "textHead": "Lắng nghe dân nói\nBảng quản trị nội bộ\nQuản trị\nHồ sơ kiến nghị\nBáo cáo\nThông báo\nDanh mục\nCấu hình quy trình\nHướng dẫn sử dụng\nQuản trị\nQuản lý danh tính\nThông tin trang\nMẫu email\nCấu hình lọc trùng\nQuản lý thông báo\nYêu cầu xóa tài khoản\nThông báo Hub\nSeed dữ liệu mẫu\nỨng dụng di động\nCài đặt\nNhật ký kiểm tra\nTin bài\nYêu cầu xóa tài khoản\nYêu cầu xóa tài khoản\nQuản lý yêu cầu xóa tài khoản\n\nXem, khóa / mở khóa, cập nhật và xóa tài khoản theo yêu cầu của người dùng.\n\nTìm kiếm\nTrạng thái\nTất cả\nChờ xử lý\nĐã khóa\nTừ chối\nĐã hủy\nĐã xóa\nTìm\nLàm mới\nNGƯỜI DÙNG\tLÝ DO\tTRẠNG THÁI\tNGÀY TẠO\tTHAO TÁC\ntrang · trang@gmail.com · 085615771\tok\tTừ chối\t14:11:51 24/9/2026\tXemXóa YC\n1–1 / 1\nTrước\nSau\nChi tiết yêu cầu xóa tài khoản\nNgười dùng\ntrang · trang@gmail.com · 085615771\nLý do\nok\nNgày tạo\n14:11:51 24/9/2026\nNgày khóa\n—\nNgày xóa\n—\nTrạng thái\nChờ xử lý\nĐã khóa\nTừ chối\nĐã hủy\nĐã xóa\nGhi chú admin\nĐóng\nLưu\nadmin\nTrang công khai"
  },
  {
    "id": "safe-reject",
    "textHead": "Lắng nghe dân nói\nBảng quản trị nội bộ\nQuản trị\nHồ sơ kiến nghị\nBáo cáo\nThông báo\nDanh mục\nCấu hình quy trình\nHướng dẫn sử dụng\nQuản trị\nQuản lý danh tính\nThông tin trang\nMẫu email\nCấu hình lọc trùng\nQuản lý thông báo\nYêu cầu xóa tài khoản\nThông báo Hub\nSeed dữ liệu mẫu\nỨng dụng di động\nCài đặt\nNhật ký kiểm tra\nTin bài\nYêu cầu xóa tài khoản\nYêu cầu xóa tài khoản\nQuản lý yêu cầu xóa tài khoản\n\nXem, khóa / mở khóa, cập nhật và xóa tài khoản theo yêu cầu của người dùng.\n\nTìm kiếm\nTrạng thái\nTất cả\nChờ xử lý\nĐã khóa\nTừ chối\nĐã hủy\nĐã xóa\nTìm\nLàm mới\nNGƯỜI DÙNG\tLÝ DO\tTRẠNG THÁI\tNGÀY TẠO\tTHAO TÁC\ntrang · trang@gmail.com · 085615771\tok\tTừ chối\t14:11:51 24/9/2026\tXemXóa YC\n1–1 / 1\nTrước\nSau\nadmin\nTrang công khai\n\nĐã cập nhật yêu cầu."
  },
  {
    "id": "trang-still-alive",
    "ok": true,
    "url": "https://ubmattran-caobang.ddns.net/"
  }
]
```

## API found

```json
[
  {
    "id": "3a23e46e-79c4-8e72-35a4-d83ba55b6882",
    "user": "trang",
    "status": "Rejected",
    "statusCode": 2,
    "reason": "ok"
  }
]
```

## Findings

- (chưa gắn nhãn FAIL — xem steps/evidence)

> Mật khẩu citizen không ghi vào báo cáo (D-04).