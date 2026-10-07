# Danh mục (D-16 mục 2) — lượt 202610061520

> ⚠ **TQ01_090 của lượt này KHÔNG HỢP LỆ (Automation Issue, E-04)** — runner chưa gửi request xoá: menu chuột phải của cây đơn vị không mở bằng click vào icon, danh sách request ghi bên dưới không có `DeleteModal`. «API còn 1 / droplist còn» là do đơn vị chưa bị xoá, không phải sản phẩm. Cấm trích kết quả TQ01_090 từ lượt này; kết quả hợp lệ ở lượt `202610061525`. Đơn vị «QA-AUTOTEST DM QAWESS5V» đã được dọn tay lúc 15:24 qua giao diện (`POST /admin/Identity/OrganizationUnits/DeleteModal` → 204; API còn 0; droplist Tổng quan không còn) → dọn dẹp **SẠCH**.
> QT48 của lượt này hợp lệ. Mục `QA_AUTOTEST_TT` chỉ ngưng được: hai lần «Xóa» (`DELETE /api/app/status-config/{id}`) đều để lại dòng «Ngưng dùng» — danh mục Trạng thái không có xoá hẳn trên giao diện. Còn tồn dư ngưng, xem «Tồn dư danh mục» ở báo cáo tổng.


- URL: https://ubmattran-caobang.ddns.net · commit e847079 · 2026-10-06T08:20:49.428Z · tài khoản: admin_A, chưa đăng nhập
- Cổng dụng cụ đo: self-test 7/7 · vệ sinh dữ liệu: SẠCH
- Kết quả: PASS 1 · FAIL 1 · BLOCKED 0

## Kết quả

| Case | Trạng thái | Ghi chú | Bằng chứng |
|---|---|---|---|
| TQ01_090 | Failed | Tạo đơn vị gốc «QA-AUTOTEST DM QAWESS5V»: được. Droplist Đơn vị xử lý trước khi xoá có mục này=true. Xoá đơn vị: API danh sách còn 1. Droplist sau khi xoá có mục này=true. (Đơn vị tổ chức không có trạng thái ngưng — «không còn trong danh mục» đo bằng xoá.) | results/danh-muc-d16/202610061520/evidence/TQ01_090/TQ01_090__tao.png · results/danh-muc-d16/202610061520/evidence/TQ01_090/TQ01_090__tong-quan-truoc-xoa.png · results/danh-muc-d16/202610061520/evidence/TQ01_090/TQ01_090__tong-quan-sau-xoa.png |
| QT48 | Passed | Thêm QA_AUTOTEST_TT «QA-AUTOTEST trạng thái thử»: được. Droplist Trạng thái hồ sơ (QT_XA B1) có mục mới=true (13 dòng). Rời trang không lưu. Xoá ở danh mục: lần 1 còn dòng (Ngưng dùng), lần 2 còn dòng (Ngưng dùng). Droplist sau xoá có mục=false. | results/danh-muc-d16/202610061520/evidence/QT48/QT48__them.png · results/danh-muc-d16/202610061520/evidence/QT48/QT48__trang-thai-ho-so.png · results/danh-muc-d16/202610061520/evidence/QT48/QT48__sau-xoa.png · results/danh-muc-d16/202610061520/evidence/QT48/QT48__trang-thai-ho-so-sau-xoa.png |

## Dọn dẹp (D-01, D-02)

| Case | Mục | Kết quả |
|---|---|---|
| TQ01_090 | đơn vị «QA-AUTOTEST DM QAWESS5V» | CLEANUP_FAILED — API còn 1 |
| QT48 | trạng thái QA_AUTOTEST_TT | chỉ ngưng được, không xoá hẳn — còn dòng «Ngưng dùng» trong danh mục |

- Quét cuối lượt: trạng thái QA_AUTOTEST_TT đang dùng=false; đơn vị «QA-AUTOTEST DM…» còn: QA-AUTOTEST DM QAWESS5V → CLEANUP_FAILED
- Request ghi đã gửi (4): POST /admin/Identity/OrganizationUnits/CreateModal · POST /Catalog/StatusConfigs/CreateModal · DELETE /api/app/status-config/3a24227a-563b-a294-fdb7-e23531e54757 · DELETE /api/app/status-config/3a24227a-563b-a294-fdb7-e23531e54757
- Request ghi bị chặn ở trình duyệt (0): không
