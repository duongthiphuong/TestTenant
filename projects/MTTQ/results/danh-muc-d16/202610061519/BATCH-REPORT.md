# Danh mục (D-16 mục 2) — lượt 202610061519


- URL: https://ubmattran-caobang.ddns.net · commit e847079 · 2026-10-06T08:19:22.838Z · tài khoản: admin_A, chưa đăng nhập
- Cổng dụng cụ đo: self-test 7/7 · vệ sinh dữ liệu: SẠCH
- Kết quả: PASS 5 · FAIL 2 · BLOCKED 0

## Kết quả

| Case | Trạng thái | Ghi chú | Bằng chứng |
|---|---|---|---|
| TQ01_042 | Passed | Danh mục Lĩnh vực: 19 mục, đang dùng 17, ngưng 2 («QA-AUTOTEST-FULL-621813», «QA-AUTOTEST QATKBFR0»). Droplist Tổng quan: 17 mục. Mục ngưng lọt vào droplist: không. Mục đang dùng thiếu trong droplist: không. | results/danh-muc-d16/202610061519/evidence/TQ01_042/TQ01_042__danh-muc.png · results/danh-muc-d16/202610061519/evidence/TQ01_042/TQ01_042__tong-quan.png · results/danh-muc-d16/202610061519/evidence/TQ01_042/TQ01_042__doi-chieu.json |
| TQ01_058 | Failed | Danh mục Địa bàn: 57 mục, đang dùng 56, ngưng 1 («QA-AUTOTEST QATKQ419»). Droplist Tổng quan: 57 mục. Mục ngưng lọt vào droplist: «QA-AUTOTEST QATKQ419». Mục đang dùng thiếu trong droplist: không. | results/danh-muc-d16/202610061519/evidence/TQ01_058/TQ01_058__danh-muc.png · results/danh-muc-d16/202610061519/evidence/TQ01_058/TQ01_058__tong-quan.png · results/danh-muc-d16/202610061519/evidence/TQ01_058/TQ01_058__doi-chieu.json |
| TQ01_074 | Passed | Danh mục Trạng thái: 12 mục, đang dùng 11, ngưng 1 («QA-AUTOTEST QATKBPJ2»). Droplist Tổng quan: 11 mục. Mục ngưng lọt vào droplist: không. Mục đang dùng thiếu trong droplist: không. | results/danh-muc-d16/202610061519/evidence/TQ01_074/TQ01_074__danh-muc.png · results/danh-muc-d16/202610061519/evidence/TQ01_074/TQ01_074__tong-quan.png · results/danh-muc-d16/202610061519/evidence/TQ01_074/TQ01_074__doi-chieu.json |
| TQ01_106 | Passed | Danh mục Cấp giải quyết: 4 mục, đang dùng 2, ngưng 2 («QA-AUTOTEST-FULL-804691», «QA-AUTOTEST QATKQ7QQ»). Droplist Tổng quan: 2 mục. Mục ngưng lọt vào droplist: không. Mục đang dùng thiếu trong droplist: không. | results/danh-muc-d16/202610061519/evidence/TQ01_106/TQ01_106__danh-muc.png · results/danh-muc-d16/202610061519/evidence/TQ01_106/TQ01_106__tong-quan.png · results/danh-muc-d16/202610061519/evidence/TQ01_106/TQ01_106__doi-chieu.json |
| PUB01_083 | Passed | Droplist không có mục chứa «Nguyễn» — theo bước 3 gõ bản không dấu của mục có dấu «Tỉnh»: gõ «Tinh». Danh sách còn 1 mục: «Tỉnh». Có «Tỉnh»=true. | results/danh-muc-d16/202610061519/evidence/PUB01_083/PUB01_083__go-khong-dau.png |
| PUB01_107 | Passed | Droplist không có mục chứa «Nguyễn» — theo bước 3 gõ bản không dấu của mục có dấu «Giáo dục – Đào tạo»: gõ «Giao duc». Danh sách còn 1 mục: «Giáo dục – Đào tạo». Có «Giáo dục – Đào tạo»=true. | results/danh-muc-d16/202610061519/evidence/PUB01_107/PUB01_107__go-khong-dau.png |
| PUB01_131 | Failed | Droplist không có mục chứa «Nguyễn» — theo bước 3 gõ bản không dấu của mục có dấu «Đã công khai kết quả»: gõ «Da cong». Danh sách còn 0 mục: trống. Có «Đã công khai kết quả»=false. | results/danh-muc-d16/202610061519/evidence/PUB01_131/PUB01_131__go-khong-dau.png |

## Phân tích FAIL (E-05)

- **TQ01_058 · nghi Application Bug.** Mục «QA-AUTOTEST QATKQ419» ở Danh mục › Xã - Phường đang «Không hoạt động» vẫn hiện trong droplist Địa bàn màn Tổng quan (57 mục droplist = toàn bộ 57 mục danh mục, gồm mục ngưng). Bốn droplist khác (Lĩnh vực, Trạng thái, Cấp giải quyết, Đơn vị xử lý) đều ẩn mục ngưng/đã xoá — chỉ Địa bàn lệch. Chưa đối chiếu droplist Địa bàn ở trang công khai.
- **PUB01_131 · nghi Application Bug.** Ô tìm của combobox bỏ được dấu thanh nhưng không quy «Đ» về «D». Đo thêm 15:22 (trang công khai, chưa đăng nhập): «cong khai» → 2 mục; «Đã cong» → 1 mục; «Da cong» → 0; «da xu ly» → 0; Địa bàn «Duc Long» → 0, «Đuc Long» → «Xã Đức Long». PUB01_083 («Tinh») và PUB01_107 («Giao duc») Passed vì mục mẫu không chứa «Đ».

## Dọn dẹp (D-01, D-02)

| Case | Mục | Kết quả |
|---|---|---|

- Quét cuối lượt: lượt này không tạo dữ liệu (7 case chỉ đọc). Dòng quét gốc báo CLEANUP_FAILED là **lỗi dụng cụ** — API `/api/identity/organization-units` bỏ qua tham số `Filter` nên trả 50 đơn vị bất kỳ; runner đã sửa sang lọc tiền tố trong code (lượt 202610061520 trở đi) → **SẠCH**
- Request ghi đã gửi (0): không
- Request ghi bị chặn ở trình duyệt (0): không
