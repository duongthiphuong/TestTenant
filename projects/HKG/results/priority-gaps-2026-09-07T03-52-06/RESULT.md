# Priority gaps — 2026-09-07T03-52-06

> URL: `https://hopkhonggiay.ddns.net` · suite priority-gaps · alias admin_A, chu_tri, thanh_vien, quan_ly

PASS 3 · FAIL 1 · BLOCKED 17 · CLEANUP_FAILED 0

- **ENV_GATE** PASS — HTTP login→meetings · denied=false · url=https://hopkhonggiay.ddns.net/meetings
- **HKG_ET_F01** BLOCKED — Lane `et: false` trong testproject.yml — charter exploratory cần session người (file charters_HKG_full_20260828.md). Không chấm Passed tự động.
- **HKG_ET_F02** BLOCKED — Lane `et: false` trong testproject.yml — charter exploratory cần session người (file charters_HKG_full_20260828.md). Không chấm Passed tự động.
- **HKG_ET_F03** BLOCKED — Lane `et: false` trong testproject.yml — charter exploratory cần session người (file charters_HKG_full_20260828.md). Không chấm Passed tự động.
- **HKG_ET_F04** BLOCKED — Lane `et: false` trong testproject.yml — charter exploratory cần session người (file charters_HKG_full_20260828.md). Không chấm Passed tự động.
- **HKG_ET_F05** BLOCKED — Lane `et: false` trong testproject.yml — charter exploratory cần session người (file charters_HKG_full_20260828.md). Không chấm Passed tự động.
- **HKG_ET_F06** BLOCKED — Lane `et: false` trong testproject.yml — charter exploratory cần session người (file charters_HKG_full_20260828.md). Không chấm Passed tự động.
- **HKG_ET_F07** BLOCKED — Lane `et: false` trong testproject.yml — charter exploratory cần session người (file charters_HKG_full_20260828.md). Không chấm Passed tự động.
- **HKG_ET_F08** BLOCKED — Lane `et: false` trong testproject.yml — charter exploratory cần session người (file charters_HKG_full_20260828.md). Không chấm Passed tự động.
- **HKG_REG_135_1** BLOCKED — Nền tảng Mobile/APK — batch này chạy Web Playwright. Cần MuMu/ADB (tham chiếu results/apk-mumu-2026-09-04). Không Passed.
- **HKG_REG_014_1** BLOCKED — Nền tảng Mobile/APK — counter home chỉ đo trên APK. Batch Web → Blocked Environment.
- **HKG_REG_291_1** BLOCKED — NOTE L-02 — cần phiên Đang diễn ra để ghi kết luận (BUG-LIST L-02 / #7982 Bắt đầu phiên thất bại). Không chạy.
- **HKG_REG_291_2** BLOCKED — Phụ thuộc HKG_REG_291_1 + L-02 — Blocked.
- **HKG_REG_293_1** PASS — Quan sát: rows cùng tiêu đề≈1; toast/snippet=trùng; nhánh (a)/(b) ghi evidence — D-20 copy cho phép trùng tiêu đề nguồn
- **HKG_REG_009_1** BLOCKED — Không đưa được phiên về Công bố trước khi sửa (badge=Chờ duyệt); guiduyet=Chờ duyệt
- **HKG_REG_220_1** FAIL — Sau Xác nhận vẫn «Chưa có sơ đồ…» (tái hiện probe). before={"chuaCo":true,"hasChonSoDo":true,"chonTatCaDisabled":null,"snippet":"Sơ đồ chỗ ngồi Tổng: 5|Đã xếp chỗ: 0/5|Chưa xếp chỗ: 5/5 Chưa có sơ đồ nào được chọn Chọn sơ đồ phòng họp Lưu Gửi Duyệt Đóng admin 99+ VI"} after={"chuaCo":true,"chonTatCaDisabled":true}
- **HKG_REG_220_2** BLOCKED — 220_1 FAIL — không đo Chọn tất cả
- **HKG_REG_171_1** BLOCKED — Không có phiếu Đang biểu quyết trên list để đo lòng vòng — {"hasDangBQ":false,"hasKetThuc":false,"hasKhoiChay":false,"snippet":"Trang chủ Phiên họp Phiếu biểu quyết Phiếu biểu quyết của tôi Quản lý mẫu phiếu Quản lý phiếu biểu quyết Cấu hình biểu mẫu Thư viện tài liệu Tải ứng dụng Quản trị Danh sách phiếu biểu quyết Thêm mới Xóa Tìm kiếm nâng cao Tiêu đề Người tạo Thời gian tạo Nơi sử dụng Trạng thái Hành động Biểu quyết: Thông qua Nghị quyết kỳ họp tháng 07/2026 admin 26/08/2026 14:55 Phiên họp: [UBND] Phiên họp Thường kỳ"}
- **HKG_REG_063_1** BLOCKED — Thấy control thêm TL nhưng batch không upload 2 file metadata trùng trong lượt này — cần fixture file + chủ đề duyệt (Q-HKG-01). Evidence tab TL.
- **HKG_REG_086_1** BLOCKED — Không mở được luồng ủy quyền với thanh_vien — thiếu fixture phiên mời + Q-HKG-01 đủ A/B/C
- **CLEANUP** PASS — Đã xoá prefix QA-AUTOTEST-GAP-2026090703
