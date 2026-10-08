# Báo cáo kiểm thử — MTTQ PUB-01 sau QA trả lời 07/10 (202610071006)



## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net/ (HTTP 200, tiêu đề «L&#x1EAF;ng nghe d&#xE2;n n&#xF3;i»)
- Phiên bản hệ thống: trang công khai không hiện số phiên bản
- Commit kho kiểm thử: d364532 (runner `run-pub01-d20.mjs` mới, chưa commit lúc chạy)
- Thời điểm: 2026-10-07T03:06:01.241Z → 2026-10-07T03:06:32.004Z
- Tài khoản: trang công khai không đăng nhập; tạo/dọn hồ sơ seed bằng admin_A · Chromium headless · lane ui

## Cổng
- Dụng cụ đo: self-test 5/5. Vệ sinh dữ liệu thu được: SẠCH.
- Dữ liệu: PUB01_143 tạo hồ sơ tiền tố `QA-AUTOTEST-PUB143-202610071006` bằng import Excel (D-13 mục 4, D-25). Cột «Thông tin người gửi» làm mờ trước khi chụp.

## Kết quả
- **PUB01_143** Passed: seed KN-20261007-B0F6730C: bước «Sở ban ngành thẩm định, xử lý, gửi kết quả», đơn vị đang giữ «Ban Quản lý Khu kinh tế tỉnh Cao Bằng» · API công khai: đơn vị «Ban Quản lý Khu kinh tế tỉnh Cao Bằng», trạng thái «Đang xử lý» · chọn «Ban Quản lý Khu kinh tế tỉnh Cao Bằng ⨯» → Lọc gọi /api/public/dashboard/petitions?SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&AssignedOrganizationUnitId=3a2311f2-78b9-bb77-64b2-a920eec68b73 → 200, tổng 1 · UI 1 dòng, dòng khác đơn vị 0 · API dòng khác đơn vị 0 · hồ sơ seed có trên danh sách=true · ảnh evidence/PUB01_143/PUB01_143__sau-loc.png

## Dọn dẹp
- KN-20261007-B0F6730C: soft-delete HTTP 204 · còn ở danh sách admin (không gồm đã xoá) 0 · còn trên API công khai 0 → sạch
- Hồ sơ seed của lượt INVALIDATED `202610071004-d20/` (`KN-20261007-75225DC2`) đã dọn trong lượt đó, cùng cách đọc lại → sạch. Sweeper theo tiền tố `QA-AUTOTEST-PUB143` lượt này không thấy bản ghi sót.

## Bài học UI / TC đề xuất
| # | Quan sát | Hành động |
|---|---|---|
| L1 | Lượt `202610071004-d20` đo trang công khai khi đang đăng nhập `admin` vì trang import dùng chung context trình duyệt → INVALIDATED. | Runner tách context riêng cho admin và kiểm có link «Đăng nhập» trước khi lọc. Áp cho mọi runner vừa seed bằng admin vừa đo trang công khai. |
| L2 | Mẫu import UAT 07/10 đổi header: thêm hậu tố « *» ở cột bắt buộc, «Tình trạng import  *» có hai dấu cách, thêm cột bắt buộc «Bạn thuộc đối tượng *». Script cũ (`run-int07.mjs`, `_run-import-bo-qua-ban.mjs`) tra cột bằng tên chính xác sẽ báo «thiếu cột». | So tên cột sau khi bỏ `*` và gộp khoảng trắng. |
| L3 | Sheet DanhMuc của mẫu import ghép «Ban Quản lý Khu kinh tế tỉnh Cao Bằng» với mã `thucphan.mttq`, «Sở Nội vụ» với `sotaichinh.ubnd` — cột mã nhìn như lệch dòng. Import theo tên vẫn vào đúng đơn vị. | Chưa phải bug (import đúng). Ghi để đối chiếu nếu sau này import theo mã. |
