# Ma trận quyền thật — 13 vai trò × 63 quyền

> **⚠ ĐÃ CŨ.** Ảnh chụp mới nhất: `quyen-thuc-te-UAT-20261006.md` (+ `.xlsx`) — 16 vai trò × 155 quyền,
> đọc lại 2026-10-06. File này giữ để truy vết các case PQ viết theo số quyền 0–63.

> Tách từ §0.5 của CASE-LIST cũ (2026-08-11) để gom mọi thứ về phân
> quyền vào một chỗ. Các nhóm `PUB`/`INT`/`RPT` nay ở `../../congkhai/`, `../../hoso/`, `../../baocao/`
> và trỏ ngược về đây.
>
> Đây là **ảnh chụp hiện trạng**, không phải kỳ vọng nghiệp vụ. Kỳ vọng do khách chốt nằm ở
> `nghiep-vu.md` (`R-01`…`R-13`). Khi hai bên lệch nhau thì `nghiep-vu.md` đúng, ma trận này sai —
> đó chính là lỗi cần log (xem `L-01` trong `../ket-qua/BUG-LIST.md`).
>
> ⚠️ **Ảnh chụp này đã lệch ở ba ô.** Verify 2026-08-12: `SO_NGANH` nay **CÓ** cả 45 Lập/sinh · 46
> Gửi · 47 Thu hồi báo cáo (lỗi `L-02` đã được vá, đã xoá khỏi BUG-LIST). Bảng dưới vẫn ghi `—` vì
> nó là ảnh chụp ngày **2026-08-10** — chụp lại bằng `PQ-01.1` trước đợt tới.

## Ma trận — chụp 2026-08-10

Nguồn: `GET /AbpPermissionManagement/PermissionManagementModal?providerName=R&providerKey=<VAI_TRÒ>`,
nhóm **CitizenVoice** (63 quyền, chỉ số `Groups[1].Permissions[i]`). Đây là **đường cơ sở** mà nhóm
`PQ-01` đối chiếu — chốt lại bằng `PQ-01.1` trước mỗi đợt, vì cấu hình quyền đổi được bất cứ lúc nào.

| # | Quyền | ADMIN_SUPER | ADMIN_HDND | ADMIN_UBND | MTTQ_TINH | MTTQ_XA | HDND_TINH | HDND_XA | UBND_TINH | UBND_XA | SO_NGANH | VIEWER_TINH | VIEWER_DV |
|---|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| 0 | Xem dashboard quản trị | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 1–28 | Danh mục (Đơn vị·Lĩnh vực·Nhóm LV·Địa bàn·Trạng thái·Cấp ĐV·Loại ĐV + CRUD) | ✓ | ✓ | ✓ | — | — | — | — | — | — | — | — | — |
| 29 | **Hồ sơ kiến nghị** | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 30 | Thêm hồ sơ thủ công | ✓ | ✓ | ✓ | ✓ | ✓ | — | — | — | — | — | — | — |
| 31 | Thêm hồ sơ thủ công (chi tiết) | ✓ | ✓ | ✓ | ✓ | ✓ | — | — | — | — | — | — | — |
| 32 | Import hồ sơ từ Excel | ✓ | ✓ | ✓ | ✓ | ✓ | — | — | — | — | — | — | — |
| 33 | Xóa hồ sơ | ✓ | ✓ | ✓ | — | — | — | — | — | — | — | — | — |
| 34 | Xem hồ sơ đã xóa | ✓ | ✓ | ✓ | — | — | — | — | — | — | — | — | — |
| 35 | Kiểm tra nghi trùng | ✓ | ✓ | ✓ | ✓ | ✓ | — | — | — | — | — | — | — |
| 36 | Quản lý tệp đính kèm | ✓ | ✓ | ✓ | ✓ | ✓ | — | — | — | — | — | — | — |
| 37 | **Xử lý mọi hồ sơ** | ✓ | — | — | — | — | — | — | — | — | — | — | — |
| 38 | Cấu hình quy trình | ✓ | ✓ | — | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | — | — |
| 39 | Sửa bản nháp quy trình | ✓ | — | — | — | — | — | — | — | — | — | — | — |
| 40 | Xuất bản quy trình | ✓ | — | — | — | — | — | — | — | — | — | — | — |
| 41 | **Hủy hồ sơ** | — | — | — | ✓ | ✓ | — | — | — | — | — | — | — |
| 42 | **Công khai hồ sơ** | — | — | — | — | — | ✓ | ✓ | — | — | — | — | — |
| 43 | **Chuyển quy trình (Move)** | — | — | — | ✓ | ✓ | ✓ | ✓ | ✓ | — | — | — | — |
| 44 | Báo cáo | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 45 | Lập / sinh báo cáo | ✓ | ✓ | ✓ | ✓ | — | ✓ | — | ✓ | — | — | — | — |
| 46 | Gửi báo cáo | ✓ | ✓ | ✓ | ✓ | — | ✓ | — | ✓ | — | — | — | — |
| 47 | Thu hồi báo cáo | ✓ | ✓ | ✓ | ✓ | — | ✓ | — | ✓ | — | — | — | — |
| 48 | Đánh dấu đã đọc / hoàn thành | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | — | — |
| 49–52 | Cấu hình hệ thống · lọc trùng · thông tin trang · Captcha | ✓ | ✓ | ✓ | — | — | — | — | — | — | — | — | — |
| 53 | Cấu hình mẫu email | — | — | — | — | — | — | — | — | — | — | — | — |
| 54–56 | Seed dữ liệu / tin tức / kiến nghị mẫu | — | — | — | — | — | — | — | — | — | — | — | — |
| 57 | Khôi phục bản nháp quy trình mặc định | — | — | — | — | — | — | — | — | — | — | — | — |
| 58 | Xóa toàn bộ hồ sơ yêu cầu kiến nghị | — | — | — | — | — | — | — | — | — | — | — | — |
| 59 | Xóa / seed lại danh mục | — | — | — | — | — | — | — | — | — | — | — | — |
| 60–62 | Xem hướng dẫn · thông báo hệ thống · thông báo đơn vị | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

### Bảy bất thường rút ra từ chính ma trận này

Đây là nguồn của `PQ-01.x`. Bản gốc (2026-08-10) ghi "chưa cái nào được kết luận là lỗi". Sau khi
khách chốt `R-06` và `R-11` ngày **2026-08-11**, hai cái đã thành lỗi xác nhận:

- **A1** → `L-01`, **vẫn còn** (xem `../ket-qua/BUG-LIST.md`).
- Sở/ngành thiếu quyền báo cáo → từng là `L-02`, **đã vá — verify 2026-08-12**: 3/3 tài khoản Sở có
  đủ 4 tab ở `/admin/Reports`, ma trận `SO_NGANH_UBND_TINH` tick đủ 45 · 46 · 47, khớp đối chứng
  `MTTQ_TINH`. Đã xoá khỏi BUG-LIST; tra dấu vết bằng `git log` của file đó.

Năm cái còn lại vẫn cần dev/PO xác nhận chủ ý.

| # | Bất thường | Case |
|---|---|---|
| **A1** | `ADMIN_SUPER` **không** có 41 Hủy hồ sơ, 42 Công khai, 43 Move — nhưng UI hồ sơ vẫn hiện các nút đó khi đăng nhập `admin` | `PQ-01.2` |
| **A2** | **Không vai trò nào** có 53–59 (mẫu email, seed, khôi phục nháp, xóa toàn bộ hồ sơ, seed lại danh mục) — nhưng sidebar vẫn hiện "Mẫu email" và "Seed dữ liệu mẫu" | `PQ-01.3` |
| **A3** | `VIEWER_TINH` và `VIEWER_DON_VI` có **bộ quyền giống hệt nhau** → khác biệt "toàn tỉnh vs đơn vị mình" **không** nằm ở tầng quyền | `PQ-03.4` |
| **A4** | `SO_NGANH_UBND_TINH` có bộ quyền **giống hệt** `UBND_XA_PHUONG` | `PQ-01.5` |
| **A5** | `MTTQ_XA_PHUONG` (cấp xã) có 38 Cấu hình quy trình, nhưng `ADMIN_UBND` (cấp quản trị) **không** có | `PQ-01.8` |
| **A6** | 43 Move: `UBND_TINH` có, `UBND_XA_PHUONG` không — trong khi `QT_XA` B1–B3 mới là nơi cấu hình Move lên tỉnh | `PQ-01.9` |
| **A7** | Hệ thống có **13 vai trò**; `ROLE_PERMISSION_MATRIX_V4.md` ghi 10, `danh-sach-chuc-nang-CHINH-THUC.xlsx` ghi 12 | `PQ-05.1` |

