# Dữ liệu môi trường

> Tách từ `MTTQ/testcase/CASE-LIST-pub-int-rpt.md` ngày 2026-08-17 (mục §0.2) để gom theo phân hệ, đúng khuôn
> `tongquan/` và `phanquyen/`. File gốc nay chỉ còn bản đồ con trỏ.

> ⚠ **Đây là chỗ cập nhật DUY NHẤT.** Mọi phân hệ trỏ về đây, đừng chép số liệu sang file khác.

---

## 0.2 DỮ LIỆU MÔI TRƯỜNG (snapshot 2026-08-06 — cập nhật 1 chỗ duy nhất tại đây)

| Tham số | Giá trị snapshot | Cách lấy lại |
|---|---|---|
| `{URL}` | `https://ubmattran-caobang.ddns.net/` | cố định |
| `{TK_ADMIN}` | `admin` / `${MTTQ_ADMIN_PASSWORD}` | cố định |
| `{tongHoSo}` | 638 | thẻ "Tổng kiến nghị" trang chủ |
| `{soTrangNoiBo}` | 65 | cuối bảng `/admin/Home` |
| `{hoSoQuaHan}` | 633 | thẻ "Quá hạn xử lý" |
| `{linhVucLon}` | "QUY HOẠCH, ĐẦU TƯ KẾT CẤU HẠ TẦNG…" (215 hồ sơ) | dropdown "Lĩnh vực" |
| `{soDonVi}` | >150 | dropdown "Đơn vị xử lý" |
| `{hoSoThat_anDanh}` | `KN-20260806-28235FF0` | hồ sơ thật, **chỉ đọc, KHÔNG mutate** |
| `{maHoSo_B1}`…`{maHoSo_B8}` | do fixture sinh | xem §0.3 |
| `{maTraCuu_Bx}` | do fixture sinh | cấp khi tạo hồ sơ |

> Mọi số liệu snapshot chỉ dùng cho case dạng "hợp lý/khớp tương đối". Case khẳng định tuyệt đối phải
> đọc lại giá trị hiện thời trong chính bước `VERIFY:`.
