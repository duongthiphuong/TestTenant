# Bộ lọc «Địa bàn» — trang công khai MTTQ

## Dấu vân tay môi trường (E-02)

| | |
|---|---|
| URL đã bắn vào | `https://ubmattran-caobang.ddns.net/` (UAT) |
| Thời điểm | 2026-10-02 10:52–10:57 (UTC+7) |
| Tài khoản | không đăng nhập (trang công khai) |
| Phiên bản / commit | không đọc được từ trang công khai |
| Cách đo | Playwright headless, chỉ GET, không tạo / sửa dữ liệu |

## Kết luận ngắn

- Bộ lọc «Địa bàn» lọc theo **xã/phường của hồ sơ** (cột «Địa bàn» trong bảng). Dropdown có **56 mục**, toàn xã/phường. Không có cấp tỉnh.
- **Lọc đúng** ở 55/56 địa bàn.
- **Có một điểm lệch** ở `Phường Thục Phán` (xem dưới). Chưa kết luận là bug, chờ QA xác nhận.

## Bằng chứng

### 1. Giao diện (chọn «Xã Bảo Lâm» rồi bấm Lọc)

- Yêu cầu gửi đi: `.../api/public/dashboard/petitions?SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt DESC&AreaWardId=3a2311f2-74b1-4984-6918-fda2384ad3ad`
- Bảng trả 10 hàng (trang 1), cột «Địa bàn» của cả 10 hàng đều là «Xã Bảo Lâm».
- Bấm «Xoá bộ lọc»: dropdown về rỗng, yêu cầu mới không còn `AreaWardId`.
- Ảnh: `02-da-chon-dia-ban.png`. Số liệu: `doi-chieu.json` mục `giaoDien`.

### 2. API, lọc từng địa bàn trong 56 mục

- Tổng không lọc: **685** hồ sơ. Tổng của 56 lần lọc cộng lại: **685**. Mỗi hồ sơ rơi đúng vào một địa bàn.
- 55/56 địa bàn: mọi hồ sơ trả về đều có cột «Địa bàn» đúng bằng địa bàn đã chọn (0 hàng sai).
- Mọi tên địa bàn xuất hiện trong cột đều có trong dropdown.

### 3. Điểm lệch: `Phường Thục Phán`

- Lọc `Phường Thục Phán` trả **65** hồ sơ. Trong đó **5 hồ sơ có cột «Địa bàn» trống** (hiện «—» trên giao diện).
- 5 hồ sơ: `KN-20260924-FECB7016`, `KN-20260923-8F38996A`, `KN-20260922-0ED0B030`, `KN-20260918-2E7DFE9A`, `KN-20260817-46BDD466`.
- Bốn hồ sơ trong số đó ở lĩnh vực «Chưa phân loại»; 4/5 có địa chỉ người gửi.
- Tổng bằng 685 nghĩa là **mọi hồ sơ trống địa bàn đều lọt vào Thục Phán** khi lọc. Chưa tìm ra quy tắc nào giải thích điều này trong tài liệu dự án.
- Chi tiết: `ho-so-trong-dia-ban.json`.

## Phát hiện phụ, chưa kết luận

Khi đọc toàn bộ danh sách không lọc bằng trang 50 hồ sơ (`Sorting=ReceivedAt DESC`), **63/685 mã bị lặp giữa các trang**, tức có hồ sơ xuất hiện hai lần và có hồ sơ không xuất hiện. Có thể do nhiều hồ sơ cùng `ReceivedAt` nên thứ tự không ổn định giữa các trang. Chưa kiểm trên giao diện (10 hàng/trang), nên chưa phải kết luận về lỗi. Đề xuất TC bên dưới.

## Không đo được / còn thiếu

- Cột «Địa bàn» được điền ở bước nào (dân chọn lúc gửi hay MTTQ phân loại): tài liệu có B2 «Phân loại lĩnh vực·địa bàn·cấp», nhưng chưa xác nhận với hệ thống thật.
- Hồ sơ trống địa bàn nên rơi vào đâu khi lọc: chưa có spec → `Q-MTTQ-101`.
- Không đo kết hợp «Địa bàn» với các bộ lọc khác (Lĩnh vực, Trạng thái, Từ ngày...).

## TC đề xuất (chưa đưa vào bộ TC)

1. Lọc từng địa bàn: mọi hàng trả về có cột «Địa bàn» khớp (đã đo bằng API, 55/56 đúng).
2. Hồ sơ trống địa bàn: lọc địa bàn nào cũng **không** được thấy nó, hoặc phải có mục «Chưa xác định» (chờ Q-MTTQ-101).
3. Địa bàn × Lĩnh vực × Trạng thái: kết quả là giao của các điều kiện.
4. Địa bàn + chuyển trang: không lặp, không mất hồ sơ giữa các trang.
5. Chọn địa bàn rồi «Xoá bộ lọc»: về mặc định, danh sách đầy đủ trở lại.
6. Địa bàn không có hồ sơ nào: thông báo rỗng đúng, không lỗi.

## File trong thư mục

`_kham-pha.mjs` · `_do-doi-chieu.mjs` · `_do-ho-so-trong.mjs` (script đo, chạy lại được) · `kham-pha.json` · `doi-chieu.json` · `ho-so-trong-dia-ban.json` · `02-da-chon-dia-ban.png`.

Đã bỏ ảnh chụp bảng và dữ liệu thô có tên người gửi (D-04). Chỉ giữ số đếm và mã hồ sơ.
