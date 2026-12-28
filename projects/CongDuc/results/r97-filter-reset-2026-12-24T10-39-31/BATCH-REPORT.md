# Báo cáo kiểm thử — CongDuc

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://congduc-qc.qchub.vn`
- **Commit:** `ae0aa543` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-24T10:39:32.140Z
- **Tài khoản:** hos***
- **Run ID:** `r97-filter-reset-2026-12-24T10-39-31`
- **Ghi chú:** R-97 CongDuc menu trái

- Run ID: `r97-filter-reset-2026-12-24T10-39-31` | Môi trường: stag / Product QC
- Tiến độ: 38/38  ·  PASS 36 · FAIL 1 · BLOCKED 0 · NOT_TEST 1
- Cổng dụng cụ đo: ĐẠT — self-test 29/29  ·  Cổng môi trường: ĐẠT  ·  Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 Playwright
- Lane: ui
- Kỳ vọng: R-97 / checklist 13.2 #16 — lọc ở A, sang B (Tổng quan công đức), về A thì bộ lọc về mặc định

## Giới hạn
- Chỉ đo rời màn bằng menu trái `nav#left-nav`: A → Tổng quan công đức → A. Không đo Back từ chi tiết, F5, hay phân trang.
- Không dùng `page.goto` để về A (tránh full reload tạo PASS giả).
- Keyword thăm dò `R97KHONGCO`.

## FAIL

### CDR97_24 — Cộng tác viên
- Expected: Về A: ô tìm trống, bộ lọc về mặc định, danh sách chưa lọc, trang 1
- Actual: Lọc/search trên Cộng tác viên làm hệ thống trả trang 500. Không đo được về A.
- Điều hướng: A=menu · B=undefined · về A=undefined
- Bằng chứng: results/r97-filter-reset-2026-12-24T10-39-31/evidence/CDR97_24/CDR97_24__1-mac-dinh.png · results/r97-filter-reset-2026-12-24T10-39-31/evidence/CDR97_24/CDR97_24__2-sau-loc.png · results/r97-filter-reset-2026-12-24T10-39-31/evidence/CDR97_24/CDR97_24__4-ve-A-full.png

## PASS
- **CDR97_01** Quản lý công đức: Về Quản lý công đức: bộ lọc về mặc định. rows 40; fingerprint khớp trạng thái đầu. lọc=search
- **CDR97_02** Bảng vàng công đức: Về Bảng vàng công đức: bộ lọc về mặc định. rows 20; fingerprint khớp trạng thái đầu. lọc=search
- **CDR97_03** Tổng quan thu chi: Về Tổng quan thu chi: bộ lọc về mặc định. rows 0; fingerprint khớp trạng thái đầu. lọc=select
- **CDR97_04** Quản lý thu: Về Quản lý thu: bộ lọc về mặc định. rows 20; fingerprint khớp trạng thái đầu. lọc=search
- **CDR97_05** Quản lý chi: Về Quản lý chi: bộ lọc về mặc định. rows 8; fingerprint khớp trạng thái đầu. lọc=search
- **CDR97_06** Tổng quan hiện vật: Về Tổng quan hiện vật: bộ lọc về mặc định. rows 0; fingerprint khớp trạng thái đầu. lọc=select
- **CDR97_07** Loại hiện vật: Về Loại hiện vật: bộ lọc về mặc định. rows 5; fingerprint khớp trạng thái đầu. lọc=search
- **CDR97_08** Báo cáo tài chính: Về Báo cáo tài chính: bộ lọc về mặc định. rows 0; fingerprint khớp trạng thái đầu. lọc=ui-changed
- **CDR97_09** Các mục Nội dung: Về Các mục Nội dung: bộ lọc về mặc định. rows 11; fingerprint khớp trạng thái đầu. lọc=search
- **CDR97_10** Menu: Về Menu: bộ lọc về mặc định. rows 2; fingerprint khớp trạng thái đầu. lọc=search
- **CDR97_11** Loại Nội dung: Về Loại Nội dung: bộ lọc về mặc định. rows 50; fingerprint khớp trạng thái đầu. lọc=search-live
- **CDR97_12** Phần Nội dung: Về Phần Nội dung: bộ lọc về mặc định. rows 51; fingerprint khớp trạng thái đầu. lọc=search-live
- **CDR97_13** Quảng cáo: Về Quảng cáo: bộ lọc về mặc định. rows 2; fingerprint khớp trạng thái đầu. lọc=search
- **CDR97_14** Chiến dịch: Về Chiến dịch: bộ lọc về mặc định. rows 2; fingerprint khớp trạng thái đầu. lọc=search
- **CDR97_15** Văn bản / Tư liệu: Về Văn bản / Tư liệu: bộ lọc về mặc định. rows 1; fingerprint khớp trạng thái đầu. lọc=search
- **CDR97_16** Tin tức: Về Tin tức: bộ lọc về mặc định. rows 20; fingerprint khớp trạng thái đầu. lọc=search
- **CDR97_17** Bình luận: Về Bình luận: bộ lọc về mặc định. rows 3; fingerprint khớp trạng thái đầu. lọc=search
- **CDR97_18** Email bị chặn: Về Email bị chặn: bộ lọc về mặc định. rows 0; fingerprint khớp trạng thái đầu. lọc=search
- **CDR97_19** Indexes: Về Indexes: bộ lọc về mặc định. rows 2; fingerprint khớp trạng thái đầu. lọc=search-live
- **CDR97_20** All Queries: Về All Queries: bộ lọc về mặc định. rows 1; fingerprint khớp trạng thái đầu. lọc=search-live
- **CDR97_21** Hỏi đáp: Về Hỏi đáp: bộ lọc về mặc định. rows 1; fingerprint khớp trạng thái đầu. lọc=search
- **CDR97_22** Thống kê nhuận bút: Về Thống kê nhuận bút: bộ lọc về mặc định. rows 0; fingerprint khớp trạng thái đầu. lọc=date
- **CDR97_23** Nhuận bút bài viết: Về Nhuận bút bài viết: bộ lọc về mặc định. rows 1; fingerprint khớp trạng thái đầu. lọc=search
- **CDR97_25** Đơn giá nhuận bút: Về Đơn giá nhuận bút: bộ lọc về mặc định. rows 0; fingerprint khớp trạng thái đầu. lọc=search
- **CDR97_26** Vai trò nhuận bút: Về Vai trò nhuận bút: bộ lọc về mặc định. rows 0; fingerprint khớp trạng thái đầu. lọc=search
- **CDR97_27** Đồng bộ nội dung: Về Đồng bộ nội dung: bộ lọc về mặc định. rows 0; fingerprint khớp trạng thái đầu. lọc=search
- **CDR97_28** Nội dung đơn vị cấp dưới: Về Nội dung đơn vị cấp dưới: bộ lọc về mặc định. rows 0; fingerprint khớp trạng thái đầu. lọc=search
- **CDR97_29** Người dùng: Về Người dùng: bộ lọc về mặc định. rows 8; fingerprint khớp trạng thái đầu. lọc=search
- **CDR97_30** Vai trò: Về Vai trò: bộ lọc về mặc định. rows 13; fingerprint khớp trạng thái đầu. lọc=search-live
- **CDR97_31** Inventory: Về Inventory: bộ lọc về mặc định. rows 0; fingerprint khớp trạng thái đầu. lọc=search
- **CDR97_32** Tra cứu: Về Tra cứu: bộ lọc về mặc định. rows 1; fingerprint khớp trạng thái đầu. lọc=search
- **CDR97_34** Hồ sơ tài nguyên: Về Hồ sơ tài nguyên: bộ lọc về mặc định. rows 1; fingerprint khớp trạng thái đầu. lọc=search
- **CDR97_35** Công thức: Về Công thức: bộ lọc về mặc định. rows 79; fingerprint khớp trạng thái đầu. lọc=search-live
- **CDR97_36** Lịch sử hoạt động: Về Lịch sử hoạt động: bộ lọc về mặc định. rows 2; fingerprint khớp trạng thái đầu. lọc=search
- **CDR97_37** Tác vụ Chạy nền: Về Tác vụ Chạy nền: bộ lọc về mặc định. rows 9; fingerprint khớp trạng thái đầu. lọc=search-live
- **CDR97_38** Tính năng: Về Tính năng: bộ lọc về mặc định. rows 245; fingerprint khớp trạng thái đầu. lọc=search-live

## NOT_TEST
- **CDR97_33** Thư viện: Màn Thư viện không áp được ô tìm/bộ lọc danh sách. R-97 không áp dụng.

## BLOCKED

## Dọn dẹp
- Không tạo dữ liệu `QA-AUTOTEST`. Chỉ đọc/lọc trên danh sách sẵn có.
- Vệ sinh: SẠCH
