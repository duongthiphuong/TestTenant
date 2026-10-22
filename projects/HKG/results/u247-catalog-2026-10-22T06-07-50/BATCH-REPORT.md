# HKG — Bổ sung thực thi case danh mục

URL thực tế: https://hopkhonggiay.ddns.net · commit c1db645 · tài khoản admin_A · 2026-10-22T06:07:50.561Z → 2026-10-22T06:11:51.263Z

Self-test: 29/29; testcase giữ nguyên.

- HKG_PH_128 · FAIL · Chọn 2 dòng → Làm mới → còn 2 dòng được chọn · bằng chứng HKG_PH_128.png
- HKG_PH_129 · PASS · 5 lần Làm mới: 5 request đọc danh sách; HTTP 200,200,200,200,200 · bằng chứng HKG_PH_129.png
- HKG_PH_130 · PASS · Click ngoài/Esc giữ giá trị=Trạng thái/Trạng thái/Trạng thái; đọc lưới theo từng trạng thái: [{"status":"Hoạt động","count":1,"correct":true},{"status":"Không hoạt động","count":1,"correct":true}] · bằng chứng HKG_PH_130.png
- HKG_PH_131 · PASS · Giá trị trước sửa ""; sau F5/mở lại "" · bằng chứng HKG_PH_131.png
- HKG_PH_132 · FAIL · Esc và click ngoài khi form có dữ liệu: [{"how":"Esc","asks":0,"rows":0},{"how":"ngoài","asks":0,"rows":0}] · bằng chứng HKG_PH_132.png
- HKG_PH_134 · RECORDED · Bản ghi còn sau cả ba cách; X: popup không có nút X; X: còn popup=1; Esc: còn popup=1; ngoài: còn popup=0 · bằng chứng HKG_PH_134.png
- HKG_PH_139 · RECORDED · Ghi nhận responsive theo D-31 R-15: [{"size":{"width":768,"height":1024},"listVisible":true,"formVisible":true,"overflow":false},{"size":{"width":375,"height":812},"listVisible":false,"formVisible":true,"overflow":false}] · bằng chứng HKG_PH_139.png
- HKG_PH_140 · RECORDED · Đã thực hiện mở danh sách và tạo bản ghi tối thiểu trên ba trình duyệt. Phiên bản cài thực tế, không suy là bản mới nhất: [{"browser":"msedge","version":"155.0.4283.62","headers":["","Mã phòng họp","Tên phòng họp","Kinh độ","Vĩ độ","Trạng thái","Hành động"],"hasTitle":true,"createdRow":1,"active":true,"selected":1,"code":"PH1792649408630"},{"browser":"chrome","version":"155.0.8059.86","headers":["","Mã phòng họp","Tên phòng họp","Kinh độ","Vĩ độ","Trạng thái","Hành động"],"hasTitle":true,"createdRow":1,"active":true,"selected":1,"code":"PH1792649428336"},{"browser":"firefox","version":"153.0","headers":["","Mã phòng họp","Tên phòng họp","Kinh độ","Vĩ độ","Trạng thái","Hành động"],"hasTitle":true,"createdRow":1,"active":true,"selected":1,"code":"PH1792649468640"}] · bằng chứng browser-rooms-msedge.png, browser-rooms-chrome.png, browser-rooms-firefox.png, HKG_PH_140.png
- HKG_PH_141 · BLOCKED · Đã kiểm label Tên: 1 nhãn, click focus đúng=true. Chưa có Lighthouse trong workspace để đo điểm theo bước 1; không thay điểm bằng suy đoán. · bằng chứng HKG_PH_141.png
- HKG_PH_147 · PASS · Dán "  105.8  "; mở Sửa đọc lại "105.8" · bằng chứng HKG_PH_147.png
- HKG_PH_148 · PASS · Dán "     "; mở Sửa đọc lại "" · bằng chứng HKG_PH_148.png
- HKG_PH_150 · BLOCKED · Đã mở vùng sơ đồ trên form Thêm phòng. Case yêu cầu kéo đồng thời 2 ảnh và 1 thư mục từ hệ điều hành; replay headless chưa có cơ chế native drag thư mục, không thay bằng File giả để chấm. · bằng chứng HKG_PH_150.png

## Dọn dẹp
HKG_PH_128: QA-AUTOTEST U247-1792649270561 PH_128 A · còn 0
HKG_PH_128: QA-AUTOTEST U247-1792649270561 PH_128 B · còn 0
HKG_PH_130: QA-AUTOTEST U247-1792649270561 PH_130 A · còn 0
HKG_PH_130: QA-AUTOTEST U247-1792649270561 PH_130 B · còn 0
HKG_PH_131: QA-AUTOTEST U247-1792649270561 PH_131 · còn 0
HKG_PH_132: QA-AUTOTEST U247-1792649270561 PH_132 · còn 0
HKG_PH_134: QA-AUTOTEST U247-1792649270561 PH_134 · còn 0
HKG_PH_140: QA-AUTOTEST U247-1792649270561 PH_140 msedge · còn 0
HKG_PH_140: QA-AUTOTEST U247-1792649270561 PH_140 chrome · còn 0
HKG_PH_140: QA-AUTOTEST U247-1792649270561 PH_140 firefox · còn 0
HKG_PH_147: QA-AUTOTEST U247-1792649270561 PH_147 · còn 0
HKG_PH_148: QA-AUTOTEST U247-1792649270561 PH_148 · còn 0