# Ma trận — Excel «Yêu cầu chỉnh sửa Lắng nghe dân nói» vs Web + App (2026-09-09)

- **Web:** `https://ubmattran-caobang.ddns.net` (admin `admin` chỉ đọc menu/form)
- **App:** `caobang.langnghedannoi` **v1.0.2** (lastUpdate 2026-09-03) · MuMu
- **Không** submit KN thật · **không** tạo tài khoản dân

Ký hiệu: **CÓ** = thấy UI đúng yêu cầu mới · **MỘT PHẦN** = có khung/chức năng cũ liên quan · **CHƯA** = chưa thấy · **N/A** = không áp kênh

| # | Yêu cầu Excel | Web | App | Ghi chú bằng chứng |
|---|---|---|---|---|
| 1 | Mobile app (tin tức, dashboard, gửi KN, HS cá nhân, DS KN) | N/A | **MỘT PHẦN** | Có 4 tab: Trang chủ · Gửi KN · Tra cứu · Tin tức. **Chưa** HS cá nhân / DS KN đã gửi (theo dõi bằng mã). Upload còn «giao diện mẫu». `app-01…06` |
| 2 | ĐK/ĐN + OTP SMS khi ĐK | **CHƯA** | **CHƯA** | Web Register: «**Hệ thống hiện không cho phép tự đăng ký**» · không form OTP. App login = **nhân sự** được cấp TK, không ĐK dân. `web-04_admin_Account_Register` · `app-07-login` |
| 3 | Sửa TT cá nhân; đổi SĐT → OTP | **CHƯA** | **CHƯA** | Chưa có tài khoản dân để vào profile |
| 4 | Chỉ gửi khi đã ĐK; autofill họ tên/SĐT/địa chỉ | **CHƯA** | **CHƯA** | Web+App vẫn gửi **không cần login** · còn **ẩn danh** · còn **CAPTCHA**. `web-02` · `app-02` · `app-04` |
| 5 | Trường «Bạn thuộc đối tượng» (bắt buộc, multi) | **CHƯA** | **CHƯA** | Không có trên form gửi |
| 6 | Không hiện đối tượng trên Dashboard | **N/A** | **N/A** | Phụ thuộc #5 — chưa có field |
| 7 | Danh mục «đối tượng» + seed | **CHƯA** | N/A | Admin có menu **Danh mục** nhưng không thấy «đối tượng» trên tổng quan; URL Categories thử → 404 |
| 8 | Cảnh báo quy định trên form gửi | **CHƯA** | **CHƯA** | Không có khối «Lưu ý khi gửi…» |
| 9 | Báo cáo: hoàn thành / chưa / đạt / chậm tiến độ | **MỘT PHẦN** | N/A | Có module **Báo cáo** (báo cáo đến/đi — kiểu cũ). Dashboard có Chờ/Đang/Quá hạn/Hoàn thành tháng — **không** đúng 4 nhãn tiến độ Excel |
| 10 | Đang xử lý → thấy đơn vị đang xử lý | **MỘT PHẦN** | **CHƯA** | List HS / thẻ quá hạn có tên đơn vị (vd HĐND tỉnh). Chưa đo chi tiết HS + chưa có trên app tra cứu (không chạy mã thật) |
| 11 | Luồng đánh giá Đạt/Không đạt ngành dọc | **CHƯA** (UI) | N/A | Không thấy menu/nhãn «đánh giá Đạt/Không đạt» trên sidebar admin |
| 12 | Hồ sơ mẫu đủ nhánh + ảnh | **CHƯA** | N/A | Chưa kiểm data mẫu mới |
| 13 | Quy trình xã → xã | **CHƯA** (UI) | N/A | Chưa thấy nhãn/luồng chuyển xã–xã trên menu |
| 14 | Bước Ban DC GS&PBXH trước MTTQ | **CHƯA** | N/A | Sidebar không có queue/vai Ban DC · biên soạn |
| 15 | Chi tiết: hiện video/ảnh vs file khác | **CHƯA** | **CHƯA** | Chưa mở HS chi tiết để đo |
| 16 | Xóa KN cũ + KN mới có ảnh minh họa | **CHƯA** | **CHƯA** | Việc nội dung — chưa đối chiếu «KNCT mới» |

## Luồng cũ vẫn sống (ngược Excel #4 / Figma D-06)

| Dấu hiệu | Web | App |
|---|---|---|
| Gửi ẩn danh | Có | Có |
| CAPTCHA / Mã xác minh | Có | Có |
| Không cần đăng nhập | Có (form mở) | Có (phụ đề ghi rõ) |
| Tra cứu bằng mã `KN-…` | Có | Có |

## Đã có sẵn (baseline — không tính là xong Excel mới)

- **Web công khai:** Trang chủ · Gửi KN · Tra cứu · Tin tức · Hướng dẫn · Đăng nhập (nội bộ).
- **Web admin:** Tổng quan · Hồ sơ kiến nghị · Báo cáo · Thông báo · Danh mục · Cấu hình quy trình · Tin bài · nút «Xử lý ngay» trên HS quá hạn.
- **App:** Shell cổng thông tin + form gửi + tra cứu + tin tức + login nhân sự (APK chưa cập nhật từ 03/09).

## Kết luận một câu

**Gần như chưa làm các chức năng mới trong Excel** trên cả web và app; đang chạy **luồng cũ**. App mới có **khung màn** gần Excel #1 nhưng hành vi vẫn cũ (ẩn danh / CAPTCHA / không login / upload mẫu).

> **2026-09-09 · Dev:** tạm chưa làm — QA **để lại**, không gen TC / không recheck cho đến khi Dev báo có bản (`pending/README.md`).

Evidence: `results/20260909-feature-matrix/evidence/` · JSON: `web-probe.json` · `app-probe.json`.
