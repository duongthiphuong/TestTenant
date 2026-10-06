# Danh mục (D-16 mục 2) — lượt 202610061525


- URL: https://ubmattran-caobang.ddns.net · commit e847079 · 2026-10-06T08:25:42.625Z · tài khoản: admin_A, chưa đăng nhập
- Cổng dụng cụ đo: self-test 7/7 · vệ sinh dữ liệu: SẠCH
- Kết quả: PASS 1 · FAIL 0 · BLOCKED 0

## Kết quả

| Case | Trạng thái | Ghi chú | Bằng chứng |
|---|---|---|---|
| TQ01_090 | Passed | Tạo đơn vị gốc «QA-AUTOTEST DM QAWEZ23W»: được. Droplist Đơn vị xử lý trước khi xoá có mục này=true. Xoá đơn vị: API danh sách còn 0. Droplist sau khi xoá có mục này=false. (Đơn vị tổ chức không có trạng thái ngưng — «không còn trong danh mục» đo bằng xoá.) | results/danh-muc-d16/202610061525/evidence/TQ01_090/TQ01_090__tao.png · results/danh-muc-d16/202610061525/evidence/TQ01_090/TQ01_090__tong-quan-truoc-xoa.png · results/danh-muc-d16/202610061525/evidence/TQ01_090/TQ01_090__tong-quan-sau-xoa.png |

## Dọn dẹp (D-01, D-02)

| Case | Mục | Kết quả |
|---|---|---|
| TQ01_090 | đơn vị «QA-AUTOTEST DM QAWEZ23W» | đã xoá — API danh sách đơn vị không còn |

- Quét cuối lượt: trạng thái QA_AUTOTEST_TT đang dùng=false; đơn vị «QA-AUTOTEST DM…» còn: không → SẠCH
- Request ghi đã gửi (2): POST /admin/Identity/OrganizationUnits/CreateModal · POST /admin/Identity/OrganizationUnits/DeleteModal
- Request ghi bị chặn ở trình duyệt (0): không
