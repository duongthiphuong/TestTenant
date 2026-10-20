# Báo cáo recheck — HKG_DHP_52

## Dấu vân tay môi trường
- URL: https://hopkhonggiay.ddns.net (khớp projects/HKG/testproject.yml) · môi trường: stag
- Phiên bản/commit sản phẩm: target/API không cung cấp trong lượt chạy.
- Tài khoản alias: admin_A, chu_tri, thanh_vien.
- Thời gian: 2026-10-16T11:21:44.893Z → 2026-10-16T11:25:53.328Z · runId 202610161821.
- Cổng dụng cụ: self-test measurement integrity 29/29 đạt · HTTP target 200.

## Kết quả
- HKG_DHP_52 — PASS. thanh_vien báo vắng với lý do; phía chu_tri hiển thị trạng thái «Vắng mặt», bộ đếm tăng từ 0 lên 1 (Chưa điểm danh giảm 7 xuống 6), và mở «Xem lịch sử» để thấy lý do.
- Bằng chứng: RESULT.json và evidence/HKG_DHP_52/HKG_DHP_52__chu-tri-sau-bao-vang.png, ...__chu-tri-xem-lich-su.png, ...__thanh-vien-sau-bao-vang.png.
- Cleanup: xóa lần đầu HTTP 403, hủy phiên HTTP 200, xóa lại HTTP 204; đọc lại còn 0; sweep cuối còn 0. Đã sạch.

## Giới hạn và bài học
- Không có bằng chứng cho phiên bản/commit sản phẩm.
- Lượt FAIL lịch sử ngày 12/10 không dùng đúng vai trò trong testcase: runner đã thao tác bằng ho_tro; recheck này dùng đúng thanh_vien. Không dùng FAIL cũ làm bằng chứng lỗi sản phẩm; cần xem lại độ tin cậy của phép đo cũ.
- Bài học runner: HKG_DHP_52 phải chạy bằng alias thanh_vien; selector nhận diện phần tử Điểm danh/Chưa điểm danh không được yêu cầu phần tử là leaf vì DOM hiện tại đặt text trong node có con.
