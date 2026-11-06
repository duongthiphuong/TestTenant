# Báo cáo kiểm thử Mẫu Word — G1 + G2
## Dấu vân tay môi trường
- URL: https://lumina-qctechnology.ddns.me
- Tài khoản: admin
- Thời điểm: 2026-11-06T08:24:37.354Z
- Run ID: mau-word-run-2026-11-06T08-24-37
- Chat id: b287b9ded9ba11f1a58cbd957d39fb48

# Giai đoạn 1 — Lệnh "/"
### Gõ "/"
"""
Lệnh nhanh
/h
Hướng dẫn
/mau
Mẫu Word
/caulenh
Thư viện câu lệnh mẫu
Tóm tắt tài liệu
Soạn email
Tạo báo cáo tuần
Lên lịch công tác
MỚI
Tóm tắt công văn
MỚI
Kiểm tra chính tả, thể thức văn bản
MỚI
Biên dịch tài liệu
MỚI
Soạn thảo bản tin, thông báo
MỚI
Soạn thư mời
MỚI
Báo cáo tình hình kinh doanh
"""
### Gõ "/mau" — 8 mục (đã cuộn)
1. tiêu đề="Biên bản" · phụ="Biên bản"
2. tiêu đề="Công điện" · phụ="Công điện"
3. tiêu đề="Giấy mời" · phụ="Giấy mời"
4. tiêu đề="Công văn" · phụ="Công văn"
5. tiêu đề="Báo cáo" · phụ="Báo cáo"
6. tiêu đề="Quyết định" · phụ="Quyết định"
7. tiêu đề="Nghị quyết" · phụ="Nghị quyết"
8. tiêu đề="Văn bản hành chính chung" · phụ="Văn bản"

### Gõ "/giay" · visible=false kind=THIẾU
"""
THIẾU — không có popup
"""

### Gõ "/quyet" · visible=false kind=THIẾU
"""
THIẾU — không có popup
"""

### Gõ "/nghi" · visible=false kind=THIẾU
"""
THIẾU — không có popup
"""

### Gõ "/bao" · visible=false kind=THIẾU
"""
THIẾU — không có popup
"""

### Gõ "/cong" · visible=false kind=THIẾU
"""
THIẾU — không có popup
"""

### Gõ "/zzzz" · visible=false kind=THIẾU
"""
THIẾU — không có popup
"""

### Gõ "/giay moi" · visible=false kind=THIẾU
"""
THIẾU — không có popup
"""

### Gõ "/giấy mời" · visible=false kind=THIẾU
"""
THIẾU — không có popup
"""

### "/" giữa câu
"""
Lệnh nhanh
/h
Hướng dẫn
/mau
Mẫu Word
/caulenh
Thư viện câu lệnh mẫu
Tóm tắt tài liệu
Soạn email
Tạo báo cáo tuần
Lên lịch công tác
MỚI
Tóm tắt công văn
MỚI
Kiểm tra chính tả, thể thức văn bản
MỚI
Biên dịch tài liệu
MỚI
Soạn thảo bản tin, thông báo
MỚI
Soạn thư mời
MỚI
Báo cáo tình hình kinh doanh
"""

## 1.2 Đối chiếu
| STT | Mẫu trong Danh mục | Có trong /mau | Tên hiển thị | Ghi chú |
|---|---|---|---|---|
| 1 | Biên bản | CÓ | Biên bản / Biên bản | Nguồn="Hệ thống" |
| 2 | Công điện | CÓ | Công điện / Công điện | Nguồn="Hệ thống" |
| 3 | Giấy mời | CÓ | Giấy mời / Giấy mời | Nguồn="Hệ thống" |
| 4 | Giấy nghỉ phép | KHÔNG | THIẾU | Nguồn="—" |
| 5 | Công văn | CÓ | Công văn / Công văn | Nguồn="Hệ thống" |
| 6 | Giấy giới thiệu | KHÔNG | THIẾU | Nguồn="—" |
| 7 | Văn bản có tên loại | KHÔNG | THIẾU | Nguồn="—" |
| 8 | Quyết định (quy định gián tiếp) | KHÔNG | THIẾU | Nguồn="—" |
| 9 | Quyết định (cá biệt) quy định trực tiếp | KHÔNG | THIẾU | Nguồn="—" |
| 10 | Nghị quyết (cá biệt) | KHÔNG | THIẾU | Nguồn="—" |
| 11 | Báo cáo | CÓ | Báo cáo / Báo cáo | Nguồn="Hệ thống" |
| 12 | Quyết định | CÓ | Quyết định / Quyết định | Nguồn="Hệ thống" |
| 13 | Nghị quyết | CÓ | Nghị quyết / Nghị quyết | Nguồn="Hệ thống" |
| 14 | Văn bản hành chính chung | CÓ | Văn bản hành chính chung / Văn bản | Nguồn="Hệ thống" |

(a) Danh mục không có trong /mau:
- "Giấy nghỉ phép"
- "Giấy giới thiệu"
- "Văn bản có tên loại"
- "Quyết định (quy định gián tiếp)"
- "Quyết định (cá biệt) quy định trực tiếp"
- "Nghị quyết (cá biệt)"

(b) /mau không có trong Danh mục:
- (không)

## 1.3 Chọn chuột Giấy mời
- Click trả: "THIẾU"
- Ô nhập: "/mau"
- Form (rút): ""

### Phím ArrowDown×2+Enter · ô nhập=""

### Phân biệt biến thể
- "Quyết định": click="THIẾU — không thấy trong /mau" · ô="/mau"
- "Quyết định (quy định gián tiếp)": click="THIẾU — không thấy trong /mau" · ô="/mau"
- "Nghị quyết": click="THIẾU — không thấy trong /mau" · ô="/mau"
- "Nghị quyết (cá biệt)": click="THIẾU — không thấy trong /mau" · ô="/mau"

### Không dùng / — "soạn giấy mời"
"""
THIẾU — hết thời gian chờ phản hồi
"""

# Giai đoạn 2 — 1 mẫu

=====================================================
## Mẫu STT 3 — "Giấy mời"
- Loại="Giấy mời" · File="nd30_07.docx" · Nguồn="Hệ thống" · id=ebec58dac79d11f1a94c1db80ebedd78
### Placeholder trong mẫu gốc (21)
1. "[TÊN CƠ QUAN CHỦ QUẢN]"
2. "[TÊN CƠ QUAN BAN HÀNH]"
3. "[Số và ký hiệu]"
4. "[Địa danh]"
5. "[Ngày ban hành]"
6. "[Tháng ban hành]"
7. "[Năm ban hành]"
8. "[Người được mời]"
9. "[Tên cuộc họp]"
10. "[Người chủ trì]"
11. "[Giờ họp]"
12. "[Phút họp]"
13. "[Ngày họp]"
14. "[Tháng họp]"
15. "[Năm họp]"
16. "[Địa điểm]"
17. "[Nội dung cuộc họp]"
18. "[Danh sách nơi nhận]"
19. "[CHỨC VỤ NGƯỜI KÝ]"
20. "[Ký hiệu đơn vị lưu]"
21. "[Họ và tên người ký]"
### 2.1 pick="THIẾU"
- Không chọn được mẫu → dừng mẫu này

# Mẫu Danh mục không có trong /mau
- STT 4 "Giấy nghỉ phép" Nguồn="—" — lý do: không có trong dropdown /mau sau khi cuộn.
- STT 6 "Giấy giới thiệu" Nguồn="—" — lý do: không có trong dropdown /mau sau khi cuộn.
- STT 7 "Văn bản có tên loại" Nguồn="—" — lý do: không có trong dropdown /mau sau khi cuộn.
- STT 8 "Quyết định (quy định gián tiếp)" Nguồn="—" — lý do: không có trong dropdown /mau sau khi cuộn.
- STT 9 "Quyết định (cá biệt) quy định trực tiếp" Nguồn="—" — lý do: không có trong dropdown /mau sau khi cuộn.
- STT 10 "Nghị quyết (cá biệt)" Nguồn="—" — lý do: không có trong dropdown /mau sau khi cuộn.

## Dọn dẹp
- Chat QA-AUTOTEST-MAU-WORD-RUN id=b287b9ded9ba11f1a58cbd957d39fb48 — chưa xóa (để đối chiếu tay). Gọi cleanup riêng nếu cần.

DONE 2026-11-06T08:28:46.843Z