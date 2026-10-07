# Báo cáo — MTTQ · Quy trình · đo lại trên quy trình QA tự tạo QT_QAAT (D-24)

## Dấu vân tay môi trường
- URL: https://ubmattran-caobang.ddns.net · commit 4fa7482 · 2026-10-07T10:24:26.416Z → 2026-10-07T10:24:54.654Z · tài khoản admin_A
- Không ghi vào quy trình hệ thống: chốt ghi chỉ cho QT_QAAT và QA_AUTOTEST_TT. Request bị chặn: trình duyệt không; API không

## Kết quả
### QT49 — Trạng thái đang được bước dùng bị xoá ở Danh mục Trạng thái
- Failed: Trên quy trình QA tự tạo QT_QAAT (cấp xã, không phải quy trình chính, không kích hoạt — không đụng QT_XA/QT_TINH): QA_AUTOTEST_TT «QA-AUTOTEST trạng thái thử» trước lượt INACTIVE, bật lại ACTIVE (HTTP 200). Bước 3 chọn «QA_AUTOTEST_TT», Lưu nháp HTTP 200 → API bước 3 statusCode=QA_AUTOTEST_TT. Danh mục › Trạng thái bấm «Xóa»: hộp hỏi «! Bạn chắc chắn? «QA_AUTOTEST_TT» sẽ chuyển sang trạng thái Ngưng dùng (không xóa dữ liệu) và không còn hiện khi tạo mới. Tiếp tục? Hủy bỏ Đồng ý»; request DELETE /api/app/status-config/{id} → 204 · POST /signalr-hubs/system-notification/negotiate?negotiateVersion=1 → 200; thông báo «không». Sau đó dòng danh mục «QA_AUTOTEST_TT QA-AUTOTEST trạng thái thử QA-AUTOTEST trạng thái thử QA-AUTOTEST trạng thái thử 99 — Ngưng dùng Sửa Xóa», API status=INACTIVE. Mở lại bước 3: ô Trạng thái hồ sơ hiện «— Không gán —» (value trống), API bước 3 statusCode=QA_AUTOTEST_TT, thông báo lỗi «không».
- Bằng chứng: `results/quy-trinh/202610071724-qtqa/evidence/QT49/QT49__gan-b3.png` · `results/quy-trinh/202610071724-qtqa/evidence/QT49/QT49__danh-muc-sau-xoa.png` · `results/quy-trinh/202610071724-qtqa/evidence/QT49/QT49__mo-lai-b3.png`

## Dọn dẹp
- trạng thái QA_AUTOTEST_TT: về INACTIVE như trước lượt
- quy trình QT_QAAT: đã xoá (DELETE HTTP 204), danh sách không còn
- quy trình khác (QT_XA, QT_TINH, …): không đổi: QT_HUY d1.0|pnull.null, QT_TINH d1.1|p1.0, QT_XA d6.1|p6.0
