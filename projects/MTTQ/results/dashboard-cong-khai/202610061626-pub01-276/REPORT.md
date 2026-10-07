# PUB01_276 — Đang tải có chỉ báo, không bấm chồng

## Dấu vân tay môi trường
- URL: https://ubmattran-caobang.ddns.net · tiêu đề «Lắng nghe dân nói» · commit repo e847079 · 2026-10-06T09:26:53.853Z · tài khoản: chưa đăng nhập
- Self-test bộ đọc: 3/3

## Kết quả
- **Passed**: Mạng chậm giả lập (CDP latency 3000ms, 50KB/s) bật sau khi trang tải xong. Nút Lọc: 1. Bấm Lọc lần 1, sau 300ms: {"ms":353,"txt":["td.cv-table__empty: «Đang tải danh sách…»"],"spin":[],"btnDis":false,"btnAria":null,"rows":0,"url":"/"}. Bấm Lọc lần 2 (đã bấm), sau 400ms: {"ms":897,"txt":["td.cv-table__empty: «Đang tải danh sách…»"],"spin":[],"btnDis":false,"btnAria":null,"rows":0,"url":"/"}. Request sau khi bấm: GET /api/public/dashboard/petitions?SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC (xhr, +52ms) · GET /api/public/dashboard/petitions?SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC (xhr, +496ms). Tải xong: 10 mã (trước 10), trùng: không. Chỉ báo đang tải=true.
- Bằng chứng: results/dashboard-cong-khai/202610061626-pub01-276/evidence/PUB01_276__dang-tai-1.png · results/dashboard-cong-khai/202610061626-pub01-276/evidence/PUB01_276__dang-tai-2.png · results/dashboard-cong-khai/202610061626-pub01-276/evidence/PUB01_276__tai-xong.png

## Dọn dẹp
- Không tạo dữ liệu (trang công khai, chỉ đọc). Mạng giả lập đã trả về bình thường trước khi đóng trình duyệt.
