# Regression L-31 (#8116) · L-38 (#8189) — vòng 1+2 (202610061836)


## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net/ (HTTP 200, tiêu đề «L&#x1EAF;ng nghe d&#xE2;n n&#xF3;i»)
- Commit kho kiểm thử: 1e263cb · Thời điểm: 2026-10-06T11:36:39.159Z → 2026-10-06T11:41:13.966Z
- Tài khoản: không đăng nhập · Chromium headless · chỉ đọc
- Self-test: 7/7 · Vệ sinh: SẠCH · Dữ liệu gốc 655 hồ sơ (đầu lượt) / 655 (cuối lượt)

- Đếm lại cho đối chứng verify 18:17: «Phường Thục Phán» 26 hồ sơ · trống địa bàn 7 hồ sơ

## Cách đo
- Dữ liệu gốc: phân trang API không ổn định khi nhiều hồ sơ trùng ngày tiếp nhận (một lượt quét đủ 655 dòng chỉ ra ~600 mã khác nhau — lặp + sót ở ranh giới trang), nên gốc = hợp 8 lượt quét theo nhiều kiểu sắp xếp + quét riêng các ngày đông hồ sơ; chỉ chạy khi số mã khác nhau = totalCount.
- Đặt giá trị bằng API Tom Select của ô chọn (Xoá bộ lọc trước mỗi phép), bấm nút «Lọc» thật, lấy `totalCount` + trang 1 từ response của chính lần bấm. Kỳ vọng đếm độc lập trên dữ liệu gốc (toàn bộ hồ sơ công khai, không lọc). Ngày so theo phần ngày của `receivedAt`, hai đầu tính cả. Giao rỗng: kỳ vọng 0 và bảng có câu «Chưa có hồ sơ…».
- Không đo Cấp giải quyết (API không trả trường cấp) và ô tìm từ khóa.

## Kết quả
- Vòng 1 (từng giá trị Địa bàn 56 + Trạng thái 6): khớp 62/62
- Vòng 2 (tổ hợp, ngày, giao rỗng): khớp 68/68

## Phép lệch
- Không có
