# UI probe app — Lắng nghe dân nói (2026-09-09)

- **App:** `caobang.langnghedannoi` · versionName **1.0.2** · versionCode **4**
- **Cài/cập nhật trên MuMu:** firstInstall `2026-09-03 10:06:35` · lastUpdate **`2026-09-03 10:06:35`** (không đổi từ lần probe trước)
- **Máy:** MuMu `127.0.0.1:16384` · SM-A235F · Android 15 · màn chụp 1600×900
- **Loại:** probe UI công khai — **không** submit · **không** tra cứu mã · màn Đăng nhập chỉ mở trống (không nhập TK)

## Kết luận

**CHƯA cập nhật theo D-06.** App vẫn luồng cũ — giống probe 2026-09-03 (`Q-MTTQ-82` còn mở).

| D-06 / blueprint chốt | App hôm nay (2026-09-09) | Bằng chứng |
|---|---|---|
| Bắt buộc đăng nhập mới gửi KN | Phụ đề **"Không cần đăng nhập. Sau khi gửi sẽ nhận mã để theo dõi."** | `evidence/02_guiKN.png` |
| Không còn gửi ẩn danh | Checkbox **"Tôi muốn gửi ẩn danh"** | `evidence/02_guiKN.png` |
| Không còn CAPTCHA | Có mục **"Xác minh"** (cuối form gửi KN) | `evidence/03_guiKN_scrolled.png` |
| Đăng ký / tài khoản dân | Login ghi **"Dành cho nhân sự được cấp tài khoản"** · không thấy đăng ký dân | `evidence/06_login_raw.png` |
| Theo dõi trong tài khoản | Vẫn **"Tra cứu hồ sơ"** bằng mã `KN-…` | `evidence/04_tracuu.png` |

Thêm: vùng đính kèm vẫn nhãn **"Giao diện mẫu – chưa tải tệp lên máy chủ"** (`03_guiKN_scrolled.png`).

Backend app trỏ UAT `ubmattran-caobang.ddns.net` — web/API UAT hôm nay **timeout**; login nội bộ báo không kết nối máy chủ (CitizenVoice). Probe này **chỉ chấm nhãn UI**, không chấm API.

## Evidence

| File | Màn |
|---|---|
| `evidence/01_home.png` | Trang chủ cổng thông tin |
| `evidence/02_guiKN.png` | Gửi KN — không cần login + ẩn danh |
| `evidence/03_guiKN_scrolled.png` | Gửi KN — nội dung / tệp mẫu / Xác minh |
| `evidence/04_tracuu.png` | Tra cứu theo mã |
| `evidence/05_tintuc.png` | Tin tức |
| `evidence/06_login_raw.png` | Đăng nhập nội bộ (form trống) |

## So với lần 2026-09-03

Cùng package/version/lastUpdate · cùng ba lệch D-06. **Không có bản app mới trên máy ảo này.**
