> **INVALIDATED (E-02):** không trích số hoặc verdict từ lượt này. Luồng đăng nhập/API đã quan sát có lúc về domain cũ; cần đo lại bằng guard origin/issuer. Giữ hồ sơ để điều tra dụng cụ.

# HKG — Bổ sung thực thi case danh mục

URL thực tế: https://imeeting.ddns.net · commit c1db645 · tài khoản admin_A · 2026-10-22T04:00:49.073Z → 2026-10-22T04:07:04.429Z

Self-test: 29/29; testcase giữ nguyên.

- HKG_PH_128 · FAIL · Chọn 2 dòng → Làm mới → còn 2 dòng được chọn · bằng chứng HKG_PH_128.png
- HKG_PH_129 · PASS · 5 lần Làm mới: 5 request đọc danh sách; HTTP 200,200,200,200,200 · bằng chứng HKG_PH_129.png
- HKG_PH_130 · PASS · Click ngoài/Esc giữ giá trị=Trạng thái/Trạng thái/Trạng thái; đọc lưới theo từng trạng thái: [{"status":"Hoạt động","count":1,"correct":true},{"status":"Không hoạt động","count":1,"correct":true}] · bằng chứng HKG_PH_130.png
- HKG_PH_131 · BLOCKED · Chưa đo đủ kỳ vọng: locator.inputValue: Timeout 10000ms exceeded. · bằng chứng HKG_PH_131-blocked.png
- HKG_PH_132 · FAIL · Esc và click ngoài khi form có dữ liệu: [{"how":"Esc","asks":0,"rows":0},{"how":"ngoài","asks":0,"rows":0}] · bằng chứng HKG_PH_132.png
- HKG_PH_134 · RECORDED · Bản ghi còn sau cả ba cách; X: popup không có nút X; X: còn popup=1; Esc: còn popup=1; ngoài: còn popup=0 · bằng chứng HKG_PH_134.png
- HKG_PH_139 · RECORDED · Ghi nhận responsive theo D-31 R-15: [{"size":{"width":768,"height":1024},"listVisible":true,"formVisible":true,"overflow":false},{"size":{"width":375,"height":812},"listVisible":true,"formVisible":true,"overflow":false}] · bằng chứng HKG_PH_139.png
- HKG_PH_140 · BLOCKED · Đã mở màn rooms trên Edge 155.0.4283.62; chưa đo đủ Chrome/Edge/Firefox cho các case gốc: chrome: mở được; firefox: mở được · bằng chứng HKG_PH_140.png
- HKG_PH_141 · BLOCKED · Đã kiểm label Tên: 1 nhãn, click focus đúng=true. Chưa có Lighthouse trong workspace để đo điểm theo bước 1; không thay điểm bằng suy đoán. · bằng chứng HKG_PH_141.png
- HKG_PH_147 · BLOCKED · Chưa đo đủ kỳ vọng: locator.fill: Timeout 10000ms exceeded. · bằng chứng HKG_PH_147-blocked.png
- HKG_PH_148 · BLOCKED · Chưa đo đủ kỳ vọng: locator.fill: Timeout 10000ms exceeded. · bằng chứng HKG_PH_148-blocked.png
- HKG_PH_150 · BLOCKED · Đã mở vùng sơ đồ trên form Thêm phòng. Case yêu cầu kéo đồng thời 2 ảnh và 1 thư mục từ hệ điều hành; replay headless chưa có cơ chế native drag thư mục, không thay bằng File giả để chấm. · bằng chứng HKG_PH_150.png
- HKG_KM_134 · RECORDED · Bản ghi còn sau cả ba cách; X: popup không có nút X; X: còn popup=1; Esc: còn popup=1; ngoài: còn popup=0 · bằng chứng HKG_KM_134.png
- HKG_KM_137 · PASS · Nhập Thêm khách chưa Lưu → F5; tìm lại 0 dòng · bằng chứng HKG_KM_137.png
- HKG_KM_138 · BLOCKED · Giá trị trước sửa "QA-AUTOTEST U247-1792641649073 KM_138"; sau F5/mở lại "QA-AUTOTEST U247-1792641649073 KM_138" · CLEANUP_FAILED · bằng chứng HKG_KM_138.png
- HKG_KM_141 · BLOCKED · Chưa đo đủ kỳ vọng: locator.click: Timeout 10000ms exceeded. · bằng chứng HKG_KM_141-blocked.png
- HKG_KM_142 · BLOCKED · Chưa đo đủ kỳ vọng: locator.click: Timeout 10000ms exceeded. · CLEANUP_FAILED · bằng chứng HKG_KM_142-blocked.png
- HKG_KM_145 · BLOCKED · Chưa đo đủ kỳ vọng: locator.click: Timeout 10000ms exceeded. · bằng chứng HKG_KM_145-blocked.png
- HKG_KM_146 · BLOCKED · Đã mở màn guests trên Edge 155.0.4283.62; chưa đo đủ Chrome/Edge/Firefox cho các case gốc: chrome: mở được; firefox: mở được · bằng chứng HKG_KM_146.png
- HKG_KM_147 · BLOCKED · Chưa đo đủ kỳ vọng: locator.click: Timeout 10000ms exceeded. · bằng chứng HKG_KM_147-blocked.png

## Dọn dẹp
HKG_PH_128: QA-AUTOTEST U247-1792641649073 PH_128 A · còn 0
HKG_PH_128: QA-AUTOTEST U247-1792641649073 PH_128 B · còn 0
HKG_PH_130: QA-AUTOTEST U247-1792641649073 PH_130 A · còn 0
HKG_PH_130: QA-AUTOTEST U247-1792641649073 PH_130 B · còn 0
HKG_PH_131: QA-AUTOTEST U247-1792641649073 PH_131 · còn 0
HKG_PH_132: QA-AUTOTEST U247-1792641649073 PH_132 · còn 0
HKG_PH_134: QA-AUTOTEST U247-1792641649073 PH_134 · còn 0
HKG_PH_147: QA-AUTOTEST U247-1792641649073 PH_147 · còn 0
HKG_PH_148: QA-AUTOTEST U247-1792641649073 PH_148 · còn 0
HKG_KM_134: QA-AUTOTEST U247-1792641649073 KM_134 · còn 0
HKG_KM_137: QA-AUTOTEST U247-1792641649073 KM_137 · còn 0
CLEANUP_FAILED HKG_KM_138
CLEANUP_FAILED HKG_KM_142