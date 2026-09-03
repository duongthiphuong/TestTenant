# Dấu vân tay môi trường (`E-02`) — probe app di động «Lắng nghe dân nói»

| | |
|---|---|
| Thời điểm | 2026-09-03 ~10:29–10:37 (giờ máy) |
| Loại lượt | **UI probe thủ công** — KHÔNG phải batch test, KHÔNG chấm PASS/FAIL |
| Máy đích (udid) | `127.0.0.1:16384` (MuMu Player, instance 0) |
| Transport adb thấy | `127.0.0.1:16384(device)` · `emulator-5554(device)` — cùng 1 máy ảo |
| Thiết bị | SM-A235F · Android 15 (SDK 35) · x86_64 · màn 1600×900 (MuMu để **ngang**) |
| App | `caobang.langnghedannoi` — versionName **1.0.2**, versionCode **4** |
| Activity | `caobang.langnghedannoi/.MainActivity` |
| Kỹ thuật app | **Flutter** (libflutter.so + libapp.so) + Firebase Cloud Messaging (push) |
| APK | AAB split: `base` + `split_config.{en,hdpi,x86_64}` — `extractNativeLibs=false` |
| App cài lúc | 2026-09-03 10:06:35 (firstInstall = lastUpdate) |
| **Backend** | `BASE_URL=https://ubmattran-caobang.ddns.net` — **CÙNG hệ UAT với web** (đọc từ `assets/flutter_assets/.env` + `.env.development`, cả hai trỏ cùng host) |
| OAuth client | `CLIENT_ID=CitizenVoice_Flutter` · `SCOPE=openid profile email roles CitizenVoice offline_access` |
| adb | 1.0.41 (36.0.0 — bản MuMu ship sẵn) |
| Repo commit | `79fc528` |
| Tài khoản | **KHÔNG đăng nhập** — chỉ probe các màn công khai + màn Đăng nhập (không nhập gì) |

> ⚠ **UAT chứa dữ liệu thật của công dân** (README §6). Probe này **cố ý** dừng ở màn công khai:
> không đăng nhập, không submit, không chạy truy vấn Tra cứu. Không có PII trong bằng chứng.

> ⚠ **Giả lập x86_64 ngang** — không kết luận được nhóm case chạm GPS/camera/offline/push/portrait.

## Bằng chứng (`evidence/`)

| File | Màn |
|---|---|
| `01_home_dashboard.png/.xml` | Trang chủ — 4 thẻ thống kê |
| `02_guiKN_top.png` + `02_guiKN.xml` | Gửi KN — phần "Thông tin người gửi" |
| `03_guiKN_capcgiaiquyet_linhvuc.png` | Gửi KN — Cấp giải quyết / Lĩnh vực / Nội dung |
| `04_guiKN_captcha_submit.png` + `.xml` | Gửi KN — CAPTCHA "Xác minh" + nút gửi |
| `05_tracuu.png/.xml` | Tra cứu hồ sơ theo mã |
| `06_tintuc.png/.xml` | Tin tức |
| `07_dangnhap_noibo.png/.xml` | Đăng nhập — "Dành cho nhân sự được cấp tài khoản" |
