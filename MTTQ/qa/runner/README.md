# Bộ script chạy case phân quyền — MTTQ Cao Bằng

Hiện thực nhóm `PQ` và một phần `INT` của `../../testcase/CASE-LIST-v2.md` **PART 2**.

**Không cần browser.** Toàn bộ chạy bằng HTTP thuần (Node ≥ 18, `fetch` sẵn có, không phụ thuộc gói
ngoài). Một lượt 18 tài khoản mất khoảng một phút — so với hàng chục lượt thao tác nếu để agent lái
browser. Đây là tầng **T2** trong phân tầng chi phí của skill `run-tc`.

## An toàn — đọc trước khi chạy

UAT chứa **dữ liệu thật của công dân**. Ba mức:

| Script | Tác động | Cờ bắt buộc |
|---|---|---|
| `02-run-perm-matrix.js` | **chỉ đọc** — không tạo/sửa/xoá gì | không cần |
| `01-create-petitions.js --discover` | **chỉ đọc** form | không cần |
| `01-create-petitions.js` | **TẠO hồ sơ thật** | `MTTQ_ALLOW_CREATE=1` |
| `03-cleanup.js` | liệt kê | không cần |
| `03-cleanup.js --confirm` | **XOÁ thật** | `--confirm` |

Mọi hồ sơ tạo ra mang tiền tố `QA-AUTOTEST`; mọi tài khoản mang tiền tố `QA-AT-`. Không script nào
đụng vào dữ liệu không mang tiền tố đó.

## Chuẩn bị

```bash
cd MTTQ/qa/runner
export MTTQ_ADMIN_PASS='...'      # mật khẩu admin, lấy từ ../account.md (đã .gitignore)
export MTTQ_QA_PASS='...'         # mật khẩu chung của các tài khoản QA-AT-*
```

PowerShell: `$env:MTTQ_ADMIN_PASS='...'`

Đổi môi trường: `export MTTQ_BASE_URL='https://...'` (mặc định UAT Cao Bằng).

## Chạy

```bash
# 1. Xem form tạo hồ sơ có những field gì (chưa tạo gì cả)
node 01-create-petitions.js --discover

# 2. Tạo hồ sơ test — 1 hồ sơ cấp xã + 1 hồ sơ cấp tỉnh
MTTQ_ALLOW_CREATE=1 node 01-create-petitions.js --count=1 --level=xa
MTTQ_ALLOW_CREATE=1 node 01-create-petitions.js --count=1 --level=tinh

# 3. Chạy ma trận phân quyền trên toàn bộ 18 tài khoản
node 02-run-perm-matrix.js

# Chỉ vài tài khoản
node 02-run-perm-matrix.js --only=QA-AT-songanh,QA-AT-viewer-dv

# 4. Dọn (liệt kê trước, xoá sau)
node 03-cleanup.js
MTTQ_ADMIN_PASS=... node 03-cleanup.js --confirm --what=all
```

## Đầu ra

| Tệp | Nội dung |
|---|---|
| `results/created-petitions.json` | hồ sơ đã tạo — **nguồn để dọn**, đừng xoá tay |
| `results/perm-matrix-<ts>.json` | dữ liệu thô của lượt chạy |
| `results/perm-matrix-<ts>.md` | báo cáo đọc được: bảng truy cập trang · phạm vi dữ liệu · nút hành động |

Báo cáo được **ghi đè sau mỗi tài khoản**, nên crash giữa chừng vẫn còn dữ liệu của các tài khoản đã chạy.

## Case được bao phủ

| Case | Cách kiểm |
|---|---|
| `PQ-01.3` | truy cập `/admin/SeedTools`, `/admin/Settings/EmailTemplates` — chức năng không vai trò nào có quyền |
| `PQ-01.5` | so nút hành động trên hồ sơ với ma trận quyền §0.5 → trả lời `Q-MTTQ-44` |
| `PQ-03.1` | cột "Tổng hồ sơ" theo từng đơn vị |
| `PQ-03.2` | cột "Đơn vị trong dropdown" — bộ lọc có áp phạm vi không |
| `PQ-03.4` | so `VIEWER_TINH` với `VIEWER_DON_VI` |
| `PQ-04.1` | `QA-AT-multirole` — quyền có hợp nhất không |
| `PQ-04.3` | `QA-AT-norole`, `QA-AT-selfreg` — fail-closed hay fail-open |
| `PQ-05.5` | endpoint `PermissionManagementModal` có bị chặn với tài khoản thường không |

**Chưa bao phủ** (cần thao tác ghi, phải viết riêng): `PQ-01.2` (bấm nút admin không có quyền),
`PQ-02.1` (phát lại request bằng tài khoản thiếu quyền), `PQ-02.2`/`PQ-02.3` (đổi quyền / khoá tài
khoản — nhóm `DESTRUCTIVE`).

## Ba cái bẫy đã gặp, đừng lặp lại

1. **Đăng nhập ABP trả 3–4 hop redirect, `Set-Cookie` nằm ở hop giữa.** `fetch` với `redirect:'follow'`
   nuốt mất chúng → phiên không được thiết lập. `lib/client.js` đi từng hop bằng `redirect:'manual'`.
2. **`POST /api/identity/users` nhận `organizationUnitIds` nhưng bỏ qua âm thầm**, vẫn trả `200`.
   Phải gọi thêm `PUT /api/identity/users/{id}` mới gán được đơn vị. Đã báo dev (lỗi #3 trong
   `results/caobang/BATCH-REPORT-phanquyen-20260810.md`).
3. **`MustChangePassword` là trường bắt buộc nhưng nằm trong `extraProperties`**, không phải trường
   cấp 1. Thiếu → `400`.
