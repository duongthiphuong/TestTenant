# Test cases phân quyền chi tiết theo ma trận role thật (`denkycung`, 2026-12-10)

> Bổ sung **22 TC phân quyền chi tiết** (`PQA_15` → `PQA_36`) dựa trên ma trận quyền thật quét từ `/Admin/Roles/Edit/*` (`Docs/role-matrix-denkycung-20261210.json`) và 11 tài khoản đã seed trong `account.md`.

---

## Sheet `Phan-quyen-Va-Audit` (bổ sung 22 TC: `PQA_15` → `PQA_36`)

### PQA_15 — [Role QuanLyCongDuc] Được truy cập đúng các chức năng Công đức, Bảng vàng, Điểm tiếp nhận, Quỹ, QR, Báo cáo và Duyệt chi
- Priority: P0 · Tech: DT · Coverage: AuthZ / Positive
- Ref: `role-matrix` (`QuanLyCongDuc`: 11 quyền trực tiếp)
- Data: Tài khoản `qa_role_qlcongduc` (role `QuanLyCongDuc`)
- Steps:
  1. Đăng nhập `qa_role_qlcongduc` vào `/denkycung/Admin`
  2. Kiểm tra menu hiển thị và truy cập lần lượt: `CongDuc`, `BangVang`, `DiemTiepNhan`, `Quy`, `TaiKhoan`, `QrConfig`, `BaoCao`, nút Duyệt trên `Chi` và nút Khóa bản ghi
- Expected: Tất cả các màn/chức năng thuộc quyền mở HTTP 200 và hiển thị nút thao tác đúng quyền `QuanLyCongDuc`

### PQA_16 — [Role QuanLyCongDuc] Bị chặn (403) khi truy cập Hiện vật, Kho, Đối soát két, Đóng kỳ, Mở khóa, Người dùng và Xóa dữ liệu
- Priority: P0 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: `role-matrix` (`QuanLyCongDuc` không có `ManageHienVat`, `ManageWarehouses`, `ManageReconcile`, `CloseFinancialPeriod`, `UnlockRecords`, `ManageUsers`)
- Data: Tài khoản `qa_role_qlcongduc`
- Steps:
  1. Đăng nhập `qa_role_qlcongduc`
  2. Truy cập trực tiếp URL `/Admin/Merit/CongDuc/HienVat`, `/Kho`, `/Quy/DoiSoatKet`, `/KyTaiChinh`, `/XoaDuLieu`, `/Admin/Users/Index`
- Expected: Tất cả các URL ngoài quyền đều bị từ chối (HTTP 403 / Access Denied), không ẩn/lộ nút Mở khóa hoặc Đóng kỳ

### PQA_17 — [Role KeToan] Được truy cập Quản lý công đức, Thu, Chi, Quỹ, Tài khoản nhận, Đối soát két, Đóng kỳ và Báo cáo
- Priority: P0 · Tech: DT · Coverage: AuthZ / Positive
- Ref: `role-matrix` (`KeToan`: 10 quyền trực tiếp)
- Data: Tài khoản `qa_role_ketoan` (role `KeToan`)
- Steps:
  1. Đăng nhập `qa_role_ketoan` vào `/denkycung/Admin`
  2. Truy cập lần lượt `CongDuc`, `Thu`, `Chi`, `Quy`, `TaiKhoan`, `Quy/DoiSoatKet`, `KyTaiChinh`, `BaoCao`
- Expected: Tất cả các màn kế toán mở HTTP 200; được lập phiếu thu/chi, khóa phiếu, lập đối soát két và đóng kỳ tài chính

### PQA_18 — [Role KeToan] Bị chặn (403) duyệt phiếu chi (`ApproveChi`), mở khóa (`UnlockRecords`), Cấu hình QR, Điểm tiếp nhận, Hiện vật và Người dùng
- Priority: P0 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: `role-matrix` (`KeToan` tách biệt quyền lập chi vs duyệt chi)
- Data: Tài khoản `qa_role_ketoan`
- Steps:
  1. Đăng nhập `qa_role_ketoan`, mở `/Admin/Merit/CongDuc/Chi` kiểm tra không có nút `Duyệt` và `Mở khóa`
  2. Truy cập trực tiếp `/Admin/Merit/CongDuc/QrConfig`, `/DiemTiepNhan`, `/BangVang`, `/HienVat`, `/Kho`, `/XoaDuLieu`, `/Admin/Users/Index`
- Expected: Không thể duyệt chi hay mở khóa phiếu đã khóa; mọi URL ngoài quyền trả 403 / Access Denied

### PQA_19 — [Role CongTacVien] Chỉ được tiếp nhận công đức (`/tiep-nhan-cong-duc`)
- Priority: P0 · Tech: DT · Coverage: AuthZ / Positive
- Ref: `role-matrix` (`CongTacVien`: `AccessAdminPanel`, `ReceiveCongDuc`)
- Data: Tài khoản `qa_role_ctv` (role `CongTacVien`)
- Steps:
  1. Đăng nhập `qa_role_ctv`
  2. Mở `/denkycung/tiep-nhan-cong-duc`, chọn điểm tiếp nhận và mở form tạo phiếu công đức
- Expected: Mở màn chọn điểm và form tiếp nhận công đức HTTP 200, thao tác tiếp nhận bình thường

### PQA_20 — [Role CongTacVien] Bị chặn (403) toàn bộ màn Thu–Chi, Quỹ, Hiện vật, Kho, Báo cáo, Cấu hình QR, Kỳ tài chính, Người dùng
- Priority: P0 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: `role-matrix` (`CongTacVien`)
- Data: Tài khoản `qa_role_ctv`
- Steps:
  1. Đăng nhập `qa_role_ctv`
  2. Truy cập trực tiếp `/Admin/Merit/CongDuc/Thu`, `/Chi`, `/Quy`, `/HienVat`, `/Kho`, `/BaoCao`, `/KyTaiChinh`, `/QrConfig`, `/XoaDuLieu`, `/Admin/Users/Index`
- Expected: Toàn bộ các URL ngoài quyền trả 403 / Access Denied, không lộ số liệu tài chính hoặc quản trị

### PQA_21 — [Role GiamSatTinh] Được xem Báo cáo tài chính (`/Admin/Merit/CongDuc/BaoCao`)
- Priority: P0 · Tech: DT · Coverage: AuthZ / Positive
- Ref: `role-matrix` (`GiamSatTinh`: `AccessAdminPanel`, `ManageReports`)
- Data: Tài khoản `qa_role_giamsattinh` (role `GiamSatTinh`)
- Steps:
  1. Đăng nhập `qa_role_giamsattinh`
  2. Mở `/Admin/Merit/CongDuc/BaoCao`, lọc theo kỳ và xuất PDF báo cáo
- Expected: Xem và xuất báo cáo tài chính HTTP 200 bình thường

### PQA_22 — [Role GiamSatTinh] Bị chặn (403) mọi màn tạo/sửa/xóa/duyệt Công đức, Thu–Chi, Quỹ, Hiện vật, Cấu hình, Người dùng
- Priority: P0 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: `role-matrix` (`GiamSatTinh`)
- Data: Tài khoản `qa_role_giamsattinh`
- Steps:
  1. Đăng nhập `qa_role_giamsattinh`
  2. Truy cập trực tiếp `/Admin/Merit/CongDuc/CongDuc/Edit`, `/Thu/Edit`, `/Chi/Edit`, `/Quy`, `/HienVat`, `/Kho`, `/QrConfig`, `/KyTaiChinh`, `/XoaDuLieu`, `/Admin/Users/Index`
- Expected: Mọi URL tạo/sửa/cấu hình trả 403 / Access Denied, đảm bảo vai trò giám sát chỉ đọc báo cáo

### PQA_23 — [Role QuanLyHienVat] Được truy cập toàn bộ nhóm Hiện vật, Kho hiện vật và Báo cáo
- Priority: P0 · Tech: DT · Coverage: AuthZ / Positive
- Ref: `role-matrix` (`QuanLyHienVat`: `ManageHienVat`, `ManageWarehouses`, `PostWarehouseVoucher`, `ManageReports`)
- Data: Tài khoản `qa_role_qlhienvat` (role `QuanLyHienVat`)
- Steps:
  1. Đăng nhập `qa_role_qlhienvat`
  2. Truy cập lần lượt `/Admin/Merit/CongDuc/HienVat/TongQuan`, `/HienVat`, `/HienVat/ChoNhapCongDuc`, `/Kho`, `/BaoCao`
- Expected: Tất cả 5 màn mở HTTP 200; hiển thị đầy đủ nút Thêm loại hiện vật, Nhập/Xuất/Điều chuyển/Kiểm kê kho

### PQA_24 — [Role QuanLyHienVat] Bị chặn (403) khi truy cập Thu–Chi, Quỹ, Tài khoản nhận, Đối soát két, Kỳ tài chính, Cấu hình QR, Người dùng
- Priority: P0 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: `role-matrix` (`QuanLyHienVat`)
- Data: Tài khoản `qa_role_qlhienvat`
- Steps:
  1. Đăng nhập `qa_role_qlhienvat`
  2. Truy cập trực tiếp `/Admin/Merit/CongDuc/Thu`, `/Chi`, `/Quy`, `/TaiKhoan`, `/Quy/DoiSoatKet`, `/KyTaiChinh`, `/QrConfig`, `/BangVang`, `/Admin/Users/Index`
- Expected: Toàn bộ các URL ngoài quyền Hiện vật/Kho/Báo cáo đều trả 403 / Access Denied

### PQA_25 — [Role QuanTri] Được truy cập đầy đủ nghiệp vụ Merit, Mở khóa bản ghi, Duyệt chi, Người dùng, Vai trò và Lịch sử hoạt động
- Priority: P0 · Tech: DT · Coverage: AuthZ / Positive
- Ref: `role-matrix` (`QuanTri`: 45 quyền trực tiếp)
- Data: Tài khoản `qa_role_quantri` (role `QuanTri`)
- Steps:
  1. Đăng nhập `qa_role_quantri`
  2. Kiểm tra truy cập các nhóm Công đức, Thu–Chi (có nút `Duyệt` & `Mở khóa`), Hiện vật, Kho, Kỳ tài chính, Người dùng (`/Admin/Users/Index`), Vai trò (`/Admin/Roles/Index`), Lịch sử hoạt động (`/Admin/AuditTrail`)
- Expected: Mở HTTP 200 và có đầy đủ quyền quản trị đơn vị theo đúng danh sách quyền `QuanTri`

### PQA_26 — [Role QuanTri] Bị chặn (403) các chức năng hạ tầng chỉ dành cho `Administrator` (Features, Recipes, SQL Query)
- Priority: P1 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: `role-matrix` (`QuanTri` không phải `Administrator`)
- Data: Tài khoản `qa_role_quantri`
- Steps:
  1. Đăng nhập `qa_role_quantri`
  2. Truy cập trực tiếp `/Admin/Features`, `/Admin/Recipes`, `/Admin/Queries/Sql/Query`, `/Admin/Settings/debugging`
- Expected: Bị từ chối truy cập (403 / Access Denied), không cho bật/tắt module hệ thống hay chạy SQL trực tiếp

### PQA_27 — [Role QuanLyBanVe] Đăng nhập được Admin nhưng bị chặn (403) toàn bộ chức năng Công đức, Thu–Chi, Hiện vật, Người dùng
- Priority: P1 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: `role-matrix` (`QuanLyBanVe`: chỉ `AccessAdminPanel` trên `denkycung`)
- Data: Tài khoản `qa_role_qlbanve` (role `QuanLyBanVe`)
- Steps:
  1. Đăng nhập `qa_role_qlbanve`
  2. Thử truy cập `/Admin/Merit/CongDuc/CongDuc`, `/Thu`, `/Chi`, `/HienVat`, `/Kho`, `/BaoCao`, `/Admin/Users/Index`
- Expected: Mọi màn thuộc phân hệ Công đức và Quản trị người dùng đều trả 403 / Access Denied

### PQA_28 — [Role KeToanBanVe] Bị chặn (403) toàn bộ phân hệ Công đức, Thu–Chi công đức và Quản trị hệ thống
- Priority: P1 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: `role-matrix` (`KeToanBanVe`)
- Data: Tài khoản `qa_role_ketoanbanve` (role `KeToanBanVe`)
- Steps:
  1. Đăng nhập `qa_role_ketoanbanve`
  2. Thử truy cập `/Admin/Merit/CongDuc/Thu`, `/Chi`, `/Quy`, `/BaoCao`, `/KyTaiChinh`, `/Admin/Users/Index`
- Expected: Toàn bộ trả 403 / Access Denied, không truy cập chéo sang dữ liệu tài chính công đức

### PQA_29 — [Role NhanVienBanVe] Bị chặn (403) toàn bộ phân hệ Công đức và Quản trị hệ thống
- Priority: P1 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: `role-matrix` (`NhanVienBanVe`)
- Data: Tài khoản `qa_role_nvbanve` (role `NhanVienBanVe`)
- Steps:
  1. Đăng nhập `qa_role_nvbanve`
  2. Thử truy cập `/Admin/Merit/CongDuc/CongDuc`, `/Thu`, `/Chi`, `/tiep-nhan-cong-duc`, `/Admin/Users/Index`
- Expected: Toàn bộ các màn Công đức và Quản trị trả 403 / Access Denied

### PQA_30 — [Role SoatVe] Bị chặn (403) toàn bộ phân hệ Công đức và Quản trị hệ thống
- Priority: P1 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: `role-matrix` (`SoatVe`)
- Data: Tài khoản `qa_role_soatve` (role `SoatVe`)
- Steps:
  1. Đăng nhập `qa_role_soatve`
  2. Thử truy cập `/Admin/Merit/CongDuc/CongDuc`, `/Thu`, `/Chi`, `/BaoCao`, `/Admin/Users/Index`
- Expected: Toàn bộ trả 403 / Access Denied

### PQA_31 — [Role NoRole] Tài khoản không gán vai trò bị chặn (403) hoàn toàn khỏi `/Admin` và mọi route quản trị
- Priority: P0 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: `qa_role_norole` (không có `AccessAdminPanel`)
- Data: Tài khoản `qa_role_norole`
- Steps:
  1. Đăng nhập `qa_role_norole`
  2. Truy cập `/denkycung/Admin`, `/Admin/Merit/CongDuc/Dashboard`, `/tiep-nhan-cong-duc`, `/Admin/Users/Index`
- Expected: Đăng nhập xong không vào được trang quản trị; mọi route `/Admin/*` trả HTTP 403 / Access Denied

### PQA_32 — [Phân quyền API / POST] Gọi trực tiếp endpoint ghi/xóa/duyệt bằng cookie của role không có quyền bị trả 403
- Priority: P0 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: POST `/Admin/Merit/CongDuc/Chi/Approve`, `/Thu/Delete`, `/KyTaiChinh/Close`, `/XoaDuLieu`
- Data: Cookie của `qa_role_ctv` hoặc `qa_role_giamsattinh` hoặc `qa_role_ketoan` (với ApproveChi)
- Steps:
  1. Lấy cookie phiên đăng nhập của role không có quyền tương ứng
  2. Gửi trực tiếp request POST tới các endpoint duyệt chi / xóa phiếu / đóng kỳ / xóa dữ liệu
- Expected: Server kiểm tra quyền ở backend và trả 403 (không trả 200, không thay đổi dữ liệu trong DB)

### PQA_33 — [Phân quyền · Ẩn menu theo vai trò] Thanh sidebar Admin chỉ hiển thị đúng các menu thuộc quyền của từng role
- Priority: P1 · Tech: CL · Coverage: AuthZ / UI
- Ref: Sidebar Admin `denkycung`
- Data: So sánh sidebar khi đăng nhập bằng `qa_role_ctv`, `qa_role_giamsattinh`, `qa_role_qlhienvat`, `qa_role_ketoan`, `qa_role_qlcongduc`
- Steps:
  1. Lần lượt đăng nhập 5 tài khoản trên vào `/denkycung/Admin`
  2. Rà soát danh sách menu hiển thị trên sidebar
- Expected: Mỗi role chỉ nhìn thấy các menu thuộc phạm vi quyền của mình (không hiển thị menu cấm bấm vào rồi mới báo 403)

### PQA_34 — [Phân quyền · Chuyển đổi role] Thay đổi vai trò của user đang đăng nhập có hiệu lực đúng quyền mới
- Priority: P1 · Tech: ST · Coverage: AuthZ / Lifecycle
- Ref: `/Admin/Users/Index`
- Data: Tài khoản `qa_role_norole` (tạm gán `GiamSatTinh` rồi gỡ lại về không role sau test)
- Steps:
  1. Admin gán role `GiamSatTinh` cho `qa_role_norole` → đăng nhập lại kiểm tra mở được `/Admin/Merit/CongDuc/BaoCao`
  2. Admin gỡ role `GiamSatTinh` khỏi `qa_role_norole` → kiểm tra lại truy cập `/BaoCao`
- Expected: Khi gán role thì vào được đúng quyền; khi gỡ role thì bị chặn 403 trở lại

### PQA_35 — [Phân quyền · Vô hiệu hóa tài khoản] Khóa (Vô hiệu hóa) user trên `/Admin/Users/Index` chặn đăng nhập ngay lập tức
- Priority: P0 · Tech: ST · Coverage: AuthZ / Security
- Ref: `/Admin/Users/Index`
- Data: Tài khoản `qa_role_norole` (kích hoạt lại sau test)
- Steps:
  1. Admin chọn **Vô hiệu hóa** cho `qa_role_norole`
  2. Thử đăng nhập bằng `qa_role_norole` ở trình duyệt khác
  3. Admin chọn **Kích hoạt** lại `qa_role_norole` sau khi kiểm tra
- Expected: Tài khoản bị vô hiệu hóa không thể đăng nhập và hiển thị thông báo tiếng Việt rõ ràng; sau khi kích hoạt lại thì đăng nhập bình thường

### PQA_36 — [Phân quyền · Xuất dữ liệu] Role không có quyền Thu/Chi bị chặn tải trực tiếp URL `/Thu/ExportExcel`, `/Chi/ExportExcel`, `/BaoCao/Print`
- Priority: P0 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: `/Admin/Merit/CongDuc/Thu/ExportExcel`, `/Chi/ExportExcel`, `/BaoCao/Print`
- Data: Cookie của `qa_role_ctv` và `qa_role_norole`
- Steps:
  1. Đăng nhập `qa_role_ctv` (không có quyền Thu/Chi/Báo cáo)
  2. Truy cập trực tiếp URL `/Admin/Merit/CongDuc/Thu/ExportExcel`, `/Chi/ExportExcel`, `/BaoCao/Print`
- Expected: Bị từ chối 403 / Access Denied, không tải được file Excel hay PDF tài chính
