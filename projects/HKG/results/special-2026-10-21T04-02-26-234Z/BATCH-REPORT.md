# Kiểm bổ sung trình duyệt và zoom HKG

URL: https://hopkhonggiay.ddns.net · commit 2382e76 · alias admin_A · 2026-10-21T04:02:26.235Z

## OBSERVED
### HKG_TSP_07
- Zoom CSS 200%, đã scrollIntoView và kiểm click trial: [{"button":"Lưu","inViewport":true,"clickable":true},{"button":"Gửi Duyệt","inViewport":true,"clickable":true},{"button":"Công bố","inViewport":true,"clickable":true},{"button":"Đóng","inViewport":true,"clickable":true}]. Chưa thay thế hoàn toàn Ctrl+ zoom trình duyệt và đánh giá chồng chữ; chưa chấm PASS toàn case.
- Bằng chứng: evidence\TSP07-footer.png

## OBSERVED
### HKG_TSP_158
- Kiểm ba trình duyệt thật: [{"browser":"Chrome","version":"155.0.8059.85","formVisible":true,"serverErrors":[]},{"browser":"Edge","version":"155.0.4283.62","formVisible":true,"serverErrors":[]},{"browser":"Firefox","version":"153.0","formVisible":true,"serverErrors":[]}]. Ghi nhận theo testcase; không tự đặt danh sách hỗ trợ.
- Bằng chứng: evidence\TSP158-Chrome.png; evidence\TSP158-Edge.png; evidence\TSP158-Firefox.png

## Dọn dẹp
Không tạo dữ liệu máy chủ; đóng context sau từng trình duyệt.
Đã kết thúc: 2026-10-21T04:03:36.366Z
