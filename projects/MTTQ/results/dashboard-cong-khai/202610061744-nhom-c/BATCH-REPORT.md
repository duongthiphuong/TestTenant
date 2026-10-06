> ⚠ **INVALIDATED (E-04)** — lượt này có lỗi dụng cụ đo: PUB01_071 chấm theo quy tắc «tên đơn vị có chữ tỉnh» (sai với Sở Nội vụ, Sở Xây dựng); PUB01_247 bấm nút không tồn tại trong Bộ lọc; bằng chứng ngày (PUB01_195) không nhập được giá trị; PUB01_270 chỉ kiểm cắt chữ chiều ngang. Không trích số từ lượt này. Lượt thay thế: `202610061747-nhom-c/`.

# Báo cáo đo lại — MTTQ PUB-01 nhóm C (202610061744)


## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net/ (HTTP 200, tiêu đề «L&#x1EAF;ng nghe d&#xE2;n n&#xF3;i»)
- Phiên bản hệ thống: trang công khai không hiện số phiên bản
- Commit kho kiểm thử: 1e263cb (runner `run-pub01-nhom-c.mjs` mới, chưa commit lúc chạy)
- Thời điểm: 2026-10-06T10:44:10.455Z → 2026-10-06T10:45:31.408Z
- Tài khoản: không đăng nhập (khách công khai) · Chromium headless · lane ui, chỉ đọc

## Vì sao đo lại
- Lượt `2026-10-06-chay-lai-full` đọc dòng danh sách bằng `closest("article, .cv-petition-card, li")`; danh sách nay là bảng 7 cột nên chỉ đọc được ô chứa link «Xem chi tiết» → nội dung dòng rỗng (`mau=`). Runner mới đọc từng ô của `tr`, chờ bảng có dòng (bảng chỉ tải khi cuộn tới), và đối chiếu với chính response `/api/public/dashboard/petitions`.

## Cổng
- Dụng cụ đo: self-test 5/5. Vệ sinh dữ liệu thu được: SẠCH.
- Dữ liệu: không tạo bản ghi, không có QA-AUTOTEST cần dọn. Cột «Thông tin người gửi» được làm mờ trước khi chụp.

## Số liệu
- 12 case · Failed 3 · Passed 7 · Blocked 2

## Kết quả
- **PUB01_071** Failed: hien=«Tỉnh ⨯» · tham số=SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&HandlingLevel=TINH · tổng=295 · trang1 UI=10 dòng khớp API=true · dòng không thuộc mục=2 (vd KN-20260918-2E7DFE9A:Sở Nội vụ, KN-20261006-8C910EAA:Sở Xây dựng) · đối chiếu theo tên đơn vị xử lý có chữ «tỉnh» (API không trả trường cấp) · ảnh evidence/PUB01_071/PUB01_071__sau-loc.png
- **PUB01_095** Passed: hien=«Giáo dục – Đào tạo ⨯» · tham số=SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&CategoryId=3a2311f2-e77f-38f8-4efd-799c42fcd148 · tổng=28 · trang1 UI=10 dòng khớp API=true · dòng không thuộc mục=0 · đối chiếu trường categoryName của API · ảnh evidence/PUB01_095/PUB01_095__sau-loc.png
- **PUB01_119** Passed: hien=«Đã công khai kết quả ⨯» · tham số=SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&Status=PUBLISHED · tổng=5 · trang1 UI=5 dòng khớp API=true · dòng không thuộc mục=0 · đối chiếu trường statusLabel của API · ảnh evidence/PUB01_119/PUB01_119__sau-loc.png
- **PUB01_143** Blocked: hien=«Ban Quản lý Khu kinh tế tỉnh Cao Bằng ⨯» · tham số=SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&AssignedOrganizationUnitId=3a2311f2-78b9-bb77-64b2-a920eec68b73 · tổng=0 · trang1 UI=0 dòng khớp API=true · dòng không thuộc mục=0 · đối chiếu trường assignedOrganizationUnitName của API · quét toàn bộ 655/655 hồ sơ công khai: 0 hồ sơ có assignedOrganizationUnitName=«Ban Quản lý Khu kinh tế tỉnh Cao Bằng» → Data Issue: không có hồ sơ của mục này để đối chiếu, danh sách rỗng là đúng · ảnh evidence/PUB01_143/PUB01_143__sau-loc.png
- **PUB01_167** Passed: hien=«Xã Bảo Lâm ⨯» · tham số=SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&AreaWardId=3a2311f2-74b1-4984-6918-fda2384ad3ad · tổng=19 · trang1 UI=10 dòng khớp API=true · dòng không thuộc mục=0 · đối chiếu trường areaWardName của API · ảnh evidence/PUB01_167/PUB01_167__sau-loc.png
- **PUB01_228** Passed: nút Lọc · tham số=SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&CategoryId=3a2311f2-e77f-38f8-4efd-799c42fcd148&AreaWardId=3a2311f2-74b1-4984-6918-fda2384ad3ad · tổng=2 · UI 2 dòng, lệch=0 · API lệch=0 · mẫu: KN-20260921-9A085578|Giáo dục – Đào tạo|Xã Bảo Lâm ; KN-20260921-E1151BAA|Giáo dục – Đào tạo|Xã Bảo Lâm · ảnh evidence/PUB01_228/PUB01_228__sau-loc.png
- **PUB01_247** Blocked: Lỗi thao tác: Cannot read properties of null (reading 'url')
- **PUB01_038** Failed: chọn «Năm 2025» → hiện «Năm 2025» · request khi chọn: /api/public/dashboard/summary?year=2025 · khối thống kê đổi=true · bấm Lọc gọi /api/public/dashboard/petitions?SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC (không có tham số năm/tháng=true) · danh sách đổi=false · ảnh evidence/PUB01_038/PUB01_038__sau-chon-va-loc.png
- **PUB01_054** Failed: chọn «Tháng 9» → hiện «Tháng 9» · request khi chọn: /api/public/dashboard/summary?year=2026&month=9 · khối thống kê đổi=false · bấm Lọc gọi /api/public/dashboard/petitions?SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC (không có tham số năm/tháng=true) · danh sách đổi=false · ảnh evidence/PUB01_054/PUB01_054__sau-chon-va-loc.png
- **PUB01_260** Passed: màn=10 dòng · API /api/public/dashboard/petitions?SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC trả 10 mục (tổng 655) · mã + địa bàn + trạng thái khớp từng dòng=true · mã đầu KN-20261002-5297548D/KN-20261002-5297548D · ảnh evidence/PUB01_260/PUB01_260__danh-sach.png
- **PUB01_298** Passed: mã KN-20261002-5297548D · url trước F5=/ho-so/KN-20261002-5297548D sau=/ho-so/KN-20261002-5297548D · trang có mã sau F5=true · bắt đăng nhập=false · ảnh evidence/PUB01_298/PUB01_298__sau-f5.png
- **PUB01_299** Passed: mã KN-20261002-5297548D · dán /ho-so/KN-20261002-5297548D vào phiên mới (không cookie) → /ho-so/KN-20261002-5297548D · có mã=true · bị chuyển đăng nhập=false · ảnh evidence/PUB01_299/PUB01_299__tab-moi.png

## Bằng chứng cho bug QA đã chốt (không chấm lại)
- PUB01_195 / PUB01_212: ô ngày type=text · Từ=2026-01-31 Đến=2026-01-01 · bấm Lọc gọi /api/public/dashboard/petitions?SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC → HTTP 200, tổng 655 hồ sơ · câu «Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu»=false · thông báo lỗi thấy trên màn=«không có» · ảnh evidence/PUB01_195/PUB01_195__tu-lon-hon-den.png
- PUB01_121 / PUB01_259: droplist Trạng thái 7 mục: Tất cả · Phân loại / chuyển xử lý · Đang xử lý · Chờ gửi đánh giá · Đang đánh giá · Đã xử lý, chờ công khai · Đã công khai kết quả · form-options.statuses: Phân loại / chuyển xử lý=CLASSIFIED_MTTQ,CLASSIFIED_HDND · Đang xử lý=ASSIGNED_UBND,IN_PROGRESS,CENTRAL_FOLLOWING · Chờ gửi đánh giá=AWAITING_EVALUATION · Đang đánh giá=WAITING_EVALUATION · Đã xử lý, chờ công khai=PUBLIC_DONE · Đã công khai kết quả=PUBLISHED · trang 1 lưới có nhãn: Tiếp nhận · Đã công khai kết quả · Đã xử lý, chờ công khai · Đang xử lý · toàn bộ 655/655 hồ sơ công khai theo nhãn: Tiếp nhận (NEW) 1 · Đã công khai kết quả (PUBLISHED) 5 · Đã xử lý, chờ công khai (PUBLIC_DONE) 37 · Đang xử lý (IN_PROGRESS) 5 · Đang xử lý (ASSIGNED_UBND) 294 · Phân loại / chuyển xử lý (CLASSIFIED_MTTQ) 312 · Đang đánh giá (WAITING_EVALUATION) 1 · ảnh evidence/PUB01_121/PUB01_121__droplist-trang-thai-va-luoi.png
- PUB01_270: phần tử bị cắt chữ: 0 () · cuộn ngang=false · tooltip khi hover=false · ảnh evidence/PUB01_270/PUB01_270__chu-bi-cat.png
