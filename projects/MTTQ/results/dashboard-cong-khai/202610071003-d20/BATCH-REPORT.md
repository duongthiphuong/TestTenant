# Báo cáo kiểm thử — MTTQ PUB-01 sau QA trả lời 07/10 (202610071003)



## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net/ (HTTP 200, tiêu đề «L&#x1EAF;ng nghe d&#xE2;n n&#xF3;i»)
- Phiên bản hệ thống: trang công khai không hiện số phiên bản
- Commit kho kiểm thử: d364532 (runner `run-pub01-d20.mjs` mới, chưa commit lúc chạy)
- Thời điểm: 2026-10-07T03:03:32.454Z → 2026-10-07T03:04:10.763Z
- Tài khoản: trang công khai không đăng nhập; tạo/dọn hồ sơ seed bằng admin_A · Chromium headless · lane ui

## Cổng
- Dụng cụ đo: self-test 5/5. Vệ sinh dữ liệu thu được: SẠCH.
- Dữ liệu: PUB01_143 tạo hồ sơ tiền tố `QA-AUTOTEST-PUB143-202610071003` bằng import Excel (D-13 mục 4, D-25). Cột «Thông tin người gửi» làm mờ trước khi chụp.

## Kết quả
- **PUB01_263** Passed: bộ lọc Đơn vị xử lý hiện «Đơn vị xử lý ⨯» (Tất cả) · bấm Lọc gọi /api/public/dashboard/petitions?SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC → 200 · trang 1 10 dòng · đối chiếu từng dòng với trang chi tiết /ho-so/{mã} và API: lệch 0 · mẫu: KN-20261002-5297548D=«Ủy ban MTTQ Việt Nam Xã Đình Phong»; KN-20260929-3DCA6F35=«Ủy ban MTTQ Việt Nam tỉnh Cao Bằng»; KN-20260924-FECB7016=«Ủy ban MTTQ Việt Nam tỉnh Cao Bằng» · ảnh evidence/PUB01_263/PUB01_263__danh-sach-loc-tat-ca.png
- **PUB01_285** Failed: API /api/public/dashboard/petitions?SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC totalCount=655 · vùng danh sách có số 655=false · có chữ «tổng/kết quả»=true · thanh phân trang: «1 2 3 4 5» · ảnh evidence/PUB01_285/PUB01_285__phan-trang-khong-tong.png

## Dọn dẹp
- Không tạo bản ghi nào.
