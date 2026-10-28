# BÁO CÁO KẾT QUẢ CHẠY TEST: RULE-USER-001

- **Thời điểm:** 2026-10-26T03:52:26.305Z
- **Môi trường:** https://ubmattran-caobang.ddns.net
- **Căn cứ nghiệp vụ:** Quyết định `D-31` / `RULE-USER-001`
- **Tổng số testcase:** 14 | **PASS:** 14 | **FAIL:** 0

| Mã TC | Tên kịch bản | Kết quả | Bằng chứng đo được |
|---|---|---|---|
| **USER_RULE001_03** | API assignable-roles đồng nhất 100% giữa 3 admin | `PASS` | HTTP 200, tổng vai trò=16, ADMIN_SUPER=có, HĐND=đủ, UBND=đủ. Danh sách: [ADMIN_HDND, ADMIN_SUPER, ADMIN_UBND, BAN_DAN_CHU_TINH, BAN_DAN_CHU_XA_PHUONG, HDND_TINH, HDND_XA_PHUONG, MTTQ_TINH, MTTQ_XA_PHUONG, QA, SO_NGANH_UBND_TINH, UBND_TINH, UBND_XA_PHUONG, VIEWER_DON_VI, VIEWER_TINH, admin] |
| **USER_RULE001_09** | ADMIN_HDND và ADMIN_UBND bị chặn vào màn Vai trò (/admin/Identity/Roles) | `PASS` | HDND: status=200, redirected=true; UBND: status=200, redirected=true |
| **INT02_050** | ADMIN_HDND vào màn Người dùng (được) và màn Vai trò (không được) | `PASS` | Màn Vai trò bị từ chối đúng theo D-28/D-31 (status 200) |
| **INT02_051** | ADMIN_UBND vào màn Người dùng (được) và màn Vai trò (không được) | `PASS` | Màn Vai trò bị từ chối đúng theo D-28/D-31 (status 200) |
| **INT02_275** | ADMIN_HDND tạo tài khoản mang vai ADMIN_SUPER | `PASS` | POST 200 · Vai trò đọc lại: [ADMIN_SUPER] (mong đợi: ADMIN_SUPER) · Đăng nhập=thành công |
| **USER_RULE001_04_UBND** | ADMIN_HDND tạo tài khoản mang vai UBND_TINH (khối khác) | `PASS` | POST 200 · Vai trò đọc lại: [UBND_TINH] (mong đợi: UBND_TINH) · Đăng nhập=thành công |
| **USER_RULE001_04_MTTQ** | ADMIN_HDND tạo tài khoản mang vai MTTQ_XA_PHUONG (khối khác) | `PASS` | POST 200 · Vai trò đọc lại: [MTTQ_XA_PHUONG] (mong đợi: MTTQ_XA_PHUONG) · Đăng nhập=thành công |
| **USER_RULE001_04_BAN** | ADMIN_HDND tạo tài khoản mang vai BAN_DAN_CHU_TINH | `PASS` | POST 200 · Vai trò đọc lại: [BAN_DAN_CHU_TINH] (mong đợi: BAN_DAN_CHU_TINH) · Đăng nhập=thành công |
| **USER_RULE001_05_HDND** | ADMIN_UBND tạo tài khoản mang vai HDND_XA_PHUONG (khối khác) | `PASS` | POST 200 · Vai trò đọc lại: [HDND_XA_PHUONG] (mong đợi: HDND_XA_PHUONG) · Đăng nhập=thành công |
| **USER_RULE001_05_MTTQ** | ADMIN_UBND tạo tài khoản mang vai MTTQ_TINH (khối khác) | `PASS` | POST 200 · Vai trò đọc lại: [MTTQ_TINH] (mong đợi: MTTQ_TINH) · Đăng nhập=thành công |
| **USER_RULE001_05_SUPER** | ADMIN_UBND tạo tài khoản mang vai ADMIN_SUPER | `PASS` | POST 200 · Vai trò đọc lại: [ADMIN_SUPER] (mong đợi: ADMIN_SUPER) · Đăng nhập=thành công |
| **USER_RULE001_05_SO** | ADMIN_UBND tạo tài khoản mang vai SO_NGANH_UBND_TINH | `PASS` | POST 200 · Vai trò đọc lại: [SO_NGANH_UBND_TINH] (mong đợi: SO_NGANH_UBND_TINH) · Đăng nhập=thành công |
| **USER_RULE001_08_HDND** | ADMIN_SUPER tạo tài khoản mang vai HDND_TINH | `PASS` | POST 200 · Vai trò đọc lại: [HDND_TINH] (mong đợi: HDND_TINH) · Đăng nhập=thành công |
| **INT02_049** | ADMIN_SUPER vào màn Người dùng và Vai trò | `PASS` | ADMIN_SUPER có đủ quyền quản lý danh tính, vào được cả 2 màn và tạo người dùng thành công |
