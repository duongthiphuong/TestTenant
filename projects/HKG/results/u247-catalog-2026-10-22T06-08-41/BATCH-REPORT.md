# HKG — Bổ sung thực thi case danh mục

URL thực tế: https://hopkhonggiay.ddns.net · commit c1db645 · tài khoản admin_A · 2026-10-22T06:08:41.895Z → 2026-10-22T06:11:50.750Z

Self-test: 29/29; testcase giữ nguyên.

- HKG_KM_134 · RECORDED · Bản ghi còn sau cả ba cách; X: popup không có nút X; X: còn popup=1; Esc: còn popup=1; ngoài: còn popup=0 · bằng chứng HKG_KM_134.png
- HKG_KM_137 · PASS · Nhập Thêm khách chưa Lưu → F5; tìm lại 0 dòng · bằng chứng HKG_KM_137.png
- HKG_KM_138 · PASS · Giá trị trước sửa "QA-AUTOTEST U247-1792649321895 KM_138"; sau F5/mở lại "QA-AUTOTEST U247-1792649321895 KM_138" · bằng chứng HKG_KM_138.png
- HKG_KM_141 · PASS · 5 lần Làm mới: 5 request đọc danh sách; HTTP 200,200,200,200,200 · bằng chứng HKG_KM_141.png
- HKG_KM_142 · FAIL · Chọn 2 dòng → Làm mới → còn 2 dòng được chọn · bằng chứng HKG_KM_142.png
- HKG_KM_145 · RECORDED · Ghi nhận responsive theo D-31 R-15: [{"size":{"width":768,"height":1024},"listVisible":true,"formVisible":true,"overflow":false},{"size":{"width":375,"height":812},"listVisible":true,"formVisible":true,"overflow":false}] · bằng chứng HKG_KM_145.png
- HKG_KM_146 · RECORDED · Đã thực hiện mở danh sách và tạo bản ghi tối thiểu trên ba trình duyệt. Phiên bản cài thực tế, không suy là bản mới nhất: [{"browser":"msedge","version":"155.0.4283.62","headers":["","Họ và tên","Số điện thoại","Email","Đơn vị","Chức vụ","Trạng thái","Hành động"],"hasTitle":true,"createdRow":1,"active":true,"selected":1,"code":null},{"browser":"chrome","version":"155.0.8059.86","headers":["","Họ và tên","Số điện thoại","Email","Đơn vị","Chức vụ","Trạng thái","Hành động"],"hasTitle":true,"createdRow":1,"active":true,"selected":1,"code":null},{"browser":"firefox","version":"153.0","headers":["","Họ và tên","Số điện thoại","Email","Đơn vị","Chức vụ","Trạng thái","Hành động"],"hasTitle":true,"createdRow":1,"active":true,"selected":1,"code":null}] · bằng chứng browser-guests-msedge.png, browser-guests-chrome.png, browser-guests-firefox.png, HKG_KM_146.png
- HKG_KM_147 · BLOCKED · Đã kiểm label Tên: 1 nhãn, click focus đúng=true. Chưa có Lighthouse trong workspace để đo điểm theo bước 1; không thay điểm bằng suy đoán. · bằng chứng HKG_KM_147.png

## Dọn dẹp
HKG_KM_134: QA-AUTOTEST U247-1792649321895 KM_134 · còn 0
HKG_KM_137: QA-AUTOTEST U247-1792649321895 KM_137 · còn 0
HKG_KM_138: QA-AUTOTEST U247-1792649321895 KM_138 · còn 0
HKG_KM_142: QA-AUTOTEST U247-1792649321895 KM_142 A · còn 0
HKG_KM_142: QA-AUTOTEST U247-1792649321895 KM_142 B · còn 0
HKG_KM_146: QA-AUTOTEST U247-1792649321895 KM_146 msedge · còn 0
HKG_KM_146: QA-AUTOTEST U247-1792649321895 KM_146 chrome · còn 0
HKG_KM_146: QA-AUTOTEST U247-1792649321895 KM_146 firefox · còn 0