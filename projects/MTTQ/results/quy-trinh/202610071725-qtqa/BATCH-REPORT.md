# Báo cáo — MTTQ · Quy trình · đo lại trên quy trình QA tự tạo QT_QAAT (D-24)

## Dấu vân tay môi trường
- URL: https://ubmattran-caobang.ddns.net · commit 4fa7482 · 2026-10-07T10:25:19.765Z → 2026-10-07T10:26:31.248Z · tài khoản admin_A, mttq_tinh
- Không ghi vào quy trình hệ thống: chốt ghi chỉ cho QT_QAAT và QA_AUTOTEST_TT. Request bị chặn: trình duyệt không; API không

## Kết quả
### QT80 — Danh sách Bước đích gồm các bước của cùng quy trình
- Passed: Trên quy trình QA tự tạo QT_QAAT (cấp xã, không phải quy trình chính, không kích hoạt — không đụng QT_XA/QT_TINH): mở cấu hình, chọn bước 2 «QA-AUTOTEST bước 2», bấm «+ Thêm», danh sách «Đến bước» có 4 mục: «QA-AUTOTEST bước 1», «QA-AUTOTEST bước 2», «QA-AUTOTEST bước 3», «QA-AUTOTEST bước 4». Đủ 4 bước của quy trình=true, có chính bước 2=true, mục không thuộc quy trình: không. Đóng popup, không lưu.
- Bằng chứng: `results/quy-trinh/202610071725-qtqa/evidence/QT80/QT80__den-buoc.png`

### QT144 — Sau khi xuất bản, bản nháp còn hay mất và màn cấu hình sửa bản nào
- Failed: Trên quy trình QA tự tạo QT_QAAT (cấp xã, không phải quy trình chính, không kích hoạt — không đụng QT_XA/QT_TINH): xuất bản lần đầu qua API (HTTP 200) → danh sách nháp 1.1/DRAFT, XB 1.0. Màn sửa: bước 4 đổi tên «QA-AUTOTEST bước 4 sửa», Lưu nháp HTTP 200; trước xuất bản «Đã XB v1 · Nháp v1.1». Bấm «Xuất bản QT», ghi chú, xác nhận: POST …/publish → 200, thông báo «không». Ngay sau: dòng danh sách «QT_QAAT | QA-AUTOTEST quy trình thử | XA | v2.1 | v2 | | | | Sửa Lịch sử thay đổi Xóa»; mở lại màn sửa «Đã XB v2 · Nháp v2.1», bước 4 «QA-AUTOTEST bước 4 sửa»; API danh sách nháp 2.1/DRAFT, XB 2.0. Còn bản nháp riêng=true (D-24: còn nháp là bug).
- Bằng chứng: `results/quy-trinh/202610071725-qtqa/evidence/QT144/QT144__hop-xac-nhan.png` · `results/quy-trinh/202610071725-qtqa/evidence/QT144/QT144__ngay-sau-xuat-ban.png` · `results/quy-trinh/202610071725-qtqa/evidence/QT144/QT144__danh-sach.png` · `results/quy-trinh/202610071725-qtqa/evidence/QT144/QT144__man-sua-sau-xuat-ban.png`

### QT164 — Tài khoản MTTQ tỉnh mở nhóm SLA: ô khoá hay sửa được
- Passed: Đăng nhập mttq_tinh. Menu có mục Cấu hình quy trình=false. Mở thẳng /admin/WorkflowConfig: HTTP 200, về /admin/Account/AccessDenied?ReturnUrl=%2Fadmin%2FWorkflowConfig, bị chặn=true, 0 dòng danh sách, 0 bước, ô SLA 0, trang «Lắng nghe dân nói Từ chối truy cập Bạn không có quyền truy cập trang này. Đi tới trang chủ Quay lại đăng nhập». Mở thẳng /admin/WorkflowConfig/Edit/QT_TINH: HTTP 200, về /admin/Account/AccessDenied?ReturnUrl=%2Fadmin%2FWorkflowConfig%2FEdit%2FQT_TINH, bị chặn=true, 0 dòng danh sách, 0 bước, ô SLA 0, trang «Lắng nghe dân nói Từ chối truy cập Bạn không có quyền truy cập trang này. Đi tới trang chủ Quay lại đăng nhập». GET API nháp QT_TINH từ phiên này: HTTP 200. Chỉ đọc, không ghi.
- Bằng chứng: `results/quy-trinh/202610071725-qtqa/evidence/QT164/QT164__menu.png` · `results/quy-trinh/202610071725-qtqa/evidence/QT164/QT164__danh-sach.png` · `results/quy-trinh/202610071725-qtqa/evidence/QT164/QT164__cau-hinh-qt-tinh.png`

## Dọn dẹp
- quy trình QT_QAAT: đã xoá (DELETE HTTP 204), danh sách không còn
- quy trình khác (QT_XA, QT_TINH, …): không đổi: QT_HUY d1.0|pnull.null, QT_TINH d1.1|p1.0, QT_XA d6.1|p6.0
