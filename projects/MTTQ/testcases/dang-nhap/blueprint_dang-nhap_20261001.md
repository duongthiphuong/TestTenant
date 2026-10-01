# Blueprint — Đăng nhập quản trị MTTQ

Ngày: 2026-10-01 · prefix `DN` · 24 TC + 1 charter · **Đã duyệt** (QA gõ `ok`, nguyên trạng) · Bỏ qua bước agent review theo yêu cầu QA.

Hệ thống: `https://ubmattran-caobang.ddns.net/admin/Account/Login` (UAT Cao Bằng). Không có tài liệu đặc tả đăng nhập; chữ báo lỗi đo từ localization.

```
UC-01 Đăng nhập .............................................. 24 TC
├─ [EP]    Tên đăng nhập ........................ DN_01–04
├─ [EP]    Mật khẩu ............................. DN_05–07
├─ [DT]    Tên × Mật khẩu ....................... DN_08–10
├─ [EG]    Đoán lỗi ............................. DN_11–16
├─ [ST]    Phiên đăng nhập ...................... DN_17–20
├─ [CL]    Giao diện ............................ DN_21–23
├─ [AUTHZ] Vai trò sau đăng nhập ................ DN_24
└─ [ET]    Charter ET-01
```

`[BVA]` là `⚠0`: thiếu ngưỡng khóa tài khoản và độ dài. Xem `questions_dang-nhap_20261001.md` (Q1, Q2).

## Charter ET-01 — Soi màn đăng nhập và đăng xuất

- **Khám phá:** trang đăng nhập, đăng xuất, và các liên kết quanh form
- **Bằng:** trình duyệt thật, cả cửa sổ ẩn danh, thu nhỏ cửa sổ, đổi ngôn ngữ trình duyệt
- **Để phát hiện:** control chưa có trong case (quên mật khẩu, nhớ đăng nhập, hiện mật khẩu), lệch chữ, vỡ bố cục
- **Timebox:** 30 phút
- **Không đụng:** tạo hay xóa tài khoản, thử khóa tài khoản khi chưa có Q1
