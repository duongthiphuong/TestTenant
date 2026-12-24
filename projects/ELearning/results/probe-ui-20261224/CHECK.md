# Check ELearning — 24/12/2026 (chỉ đọc)

Dấu vân tay môi trường (`E-02`):

| | |
|---|---|
| Thời điểm | 2026-12-24 ~10:51–10:58 (UTC+7) |
| Host nghiệp vụ Đông Kinh | `https://elearning-dongkinh.ddns.net/` · alias `admin_dongkinh` |
| Host nghiệp vụ Sở | `https://elearning-so-gddt.ddns.net/` · alias `so_admin_A` |
| Portal Đông Kinh | `https://elearning-portal-dongkinh.ddns.net/` |
| Portal Sở | `https://elearning-portal-so-gddt.ddns.net/` |
| Bundle web nghiệp vụ | `/assets/index-B5drEDsc.js` · HTML Last-Modified `Tue, 22 Dec 2026 09:56:15 GMT` |
| So với | probe 23/12 `results/probe-ui-20261223/` · discover 21/12 bundle cũ `index-BvYcaT2s.js` |

Không mutate. Không ghi mật khẩu / email.

## Kết luận ngắn

Không thấy bản dựng web mới sau 23/12. Bundle vẫn bản 22/12. Portal và landing khớp ảnh 23/12. Kho tài liệu / testcase không có file mới sau commit 23/12 tối.

Có thay đổi **quan sát được khi đi hết menu** (23/12 chỉ ghi 14 mục nhìn thấy trên viewport): sidebar Trung tâm còn các mục bên dưới, và tài khoản Đông Kinh mở được Lớp học, Lịch học, Điểm danh, Khóa số liệu, Lớp liên xã.

Design Claude hôm nay bị Cloudflare chặn, chưa đối chiếu lại artifact.

ADO: không có Requirement/Feature mới tạo từ 23/12. Một số Task chuyển Doing trong sáng 24/12 (kể cả «Kiểm thử chức năng»).

## Cổng Trung tâm — màn đã mở 24/12

Tài khoản Đông Kinh vào `/admin/elearning`. Các màn sau tải được tiêu đề, không còn câu «Không tải được…» như probe 21/12 với TK cũ:

| Màn | URL | Ghi nhận (không chấm) |
|---|---|---|
| Tổng quan hoạt động | `/admin/elearning` | 0 lớp; «Chưa xác định được năm học…» |
| Hồ sơ Trung tâm | `…/center-profile` | Thiếu minh chứng CS1/CS2/CS4; PDF tối đa 1 MB (UI) |
| Điểm học tập | `…/learning-points` | 0 điểm; chưa cấu hình ngưỡng Internet |
| Kế hoạch hoạt động | `…/plans` | Có «Kế hoạch 1 · Quý 1 / 2026 · Đã trình»; chưa có mẫu Sở |
| Chỉ tiêu theo thôn | `…/targets` | «Dữ liệu nguồn chưa được đối soát đầy đủ.» |
| Khảo sát nhu cầu | `…/surveys` | 0 đợt |
| Chương trình, chủ đề | `…/programs` | Mở được |
| Lớp học | `…/classes` | Nút «Tạo lớp»; 0 lớp; «Chưa có lớp học.» |
| Lịch học | `…/schedule` | Tuần 21–27/12/2026 |
| Đăng ký học | `…/enrollments` | Mở được |
| Dữ liệu cá nhân | `…/privacy` | Mở được |
| Sổ lớp và điểm danh | `…/books` | Mở được |
| Hồ sơ học viên | `…/learners` | Mở được |
| Hồ sơ tự đăng ký | `…/learner-registrations` | Mở được |
| Điểm danh | `…/attendance` | Mở được |
| Giấy chứng nhận | `…/certificates` | 0 giấy |
| Đơn vị phối hợp | `…/partners` | Mở được |
| Kinh phí hoạt động | `…/budget` | 0 khoản |
| Khóa số liệu | `…/data-locks` | 0 lớp chờ khóa |
| Số liệu nguồn chỉ số 3 | `…/source-data` | «Xã chưa đặt mốc chuyển sang ghi nhận trên hệ thống.» |
| Tỷ lệ lớp trực tuyến, kết hợp | `…/online-ratio` | Chưa cấu hình ngưỡng |
| Hồ sơ minh chứng | `…/evidence` | «Chưa cấu hình năm học cho xã.» |
| Báo cáo hoạt động | `…/activity-report` | Mở được |
| Tra cứu đoàn thẩm định | `…/appraisals` | 0 quyền |
| Chỉ số TT 42 | `…/indicators` | «Chưa có cấu hình năm học cho kỳ hiện tại.» |
| Giải trình hậu kiểm | `…/post-checks` | 0 yêu cầu |
| Thông báo | `…/notifications` | 0 thông báo |
| Lớp liên xã | `…/intercommune` | «Tỉnh cần ít nhất hai xã đang hoạt động…»; Xã tham gia 0/1 |
| Khóa tự học | `…/self-study` | Chưa có khóa |
| Hướng dẫn và hỗ trợ | `…/support` | Mở được |
| Kho tài liệu | `…/library` | 2 tài liệu mẫu; 1 đã số hóa; tỷ lệ 50% (không chấm — D-14) |
| Học liệu tỉnh | `…/province-materials` | Sở chưa phát hành; chưa có lớp để gắn |
| Hồ sơ thẩm định | `/admin/appraisal/mine` | «Bạn chưa có quyền tra cứu còn hiệu lực.» |

Sidebar còn nhãn «UBND xã», «Thôn», «Tìm kiếm». Lượt này bấm «Thôn» không đổi URL (vẫn Học liệu tỉnh) — chưa kết luận menu hỏng; cần bấm lại có quan sát.

## Cổng Sở — màn đã mở 24/12

Alias `so_admin_A` vào `/admin/province/overview`. Dashboard: 0/1 xã đạt, 1 xã chưa có kết quả (Đông Kinh). Các màn: Tenant cấp dưới, Báo cáo toàn tỉnh, Nhắc việc xã, Hậu kiểm, Tra cứu đoàn thẩm định, Học liệu tỉnh, Ngôn ngữ học liệu, Mẫu kế hoạch, Giảng viên dùng chung, Lớp liên xã. Nhóm «UBND xã» chưa bung trong lượt này.

## Portal (không đổi so với ảnh 23/12)

- Đông Kinh: title/H1 «Phường Đông Kinh»; dải trên vẫn «UBND xã Tân Lập» / logo «Xã Tân Lập» (D-14).
- Sở: số liệu mẫu 128 / 42 / 36.540 / 68% (D-14, không chấm).

## Việc chặn chạy case (quan sát, chưa chốt pending)

- Năm học / mốc chuyển sổ / ngưỡng CS3–CS6 chưa cấu hình trên tenant Đông Kinh.
- 0 điểm học, 0 lớp — case tạo mới vẫn chạy được nếu được mutate (D-13).
- Liên xã: hệ báo cần ít nhất hai xã.
- Q-EL-01: vẫn thiếu TK UBND xã, thôn, dân, quản trị.
- App mobile: chưa có URL bản dựng trong lượt này.

## Ảnh

Cùng thư mục: `*-landing.png`, `*-after-login.png`, `dk-sidebar.png`, `so-sidebar.png`, `dk-Lớp_học.png`, `WALK.json`, `PROBE.json`.
