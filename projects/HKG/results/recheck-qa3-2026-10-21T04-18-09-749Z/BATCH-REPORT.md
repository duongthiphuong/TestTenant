# HKG — chạy lại TLT_41, TLT_62, TVT_20

## Dấu vân tay môi trường
- url: "https://hopkhonggiay.ddns.net"
- started: "2026-10-21T04:18:09.749Z"
- runId: "QA3-1792556289749"
- accounts: ["admin_A"]
- env: "stag"
- lane: "ui"
- retries: 0
- commit: "2382e76"
- bundle: "https://hopkhonggiay.ddns.net/assets/app-B_LPo9Cl.js"
- selftest: "29/29 chung; đối chứng độ dài 256/257 đạt"
- envGate: "ĐẠT — đúng origin, login admin_A, trang /admin và GET Meetings HTTP200"
- hygiene: "SẠCH"
- finished: "2026-10-21T04:19:24.827Z"

## HKG_TVT_20 — OBSERVED
- Expected: Nhãn tiếng Việt đúng; zoom trình duyệt thật 80%/200% không chồng chữ; nút tràn vào menu hoặc cuộn được; dialog mở/đóng được.
- Actual: Đã xác minh zoom trình duyệt thật qua chrome.tabs.getZoom + DPR ở 100%, 80%, 200%; kiểm dialog và menu tràn. Cần xem ảnh để chốt bố cục/chính tả.
- Bằng chứng: evidence/HKG_TVT_20/normal-browser-100.png · evidence/HKG_TVT_20/zoom-100.png · evidence/HKG_TVT_20/zoom-100-dialog.png · evidence/HKG_TVT_20/zoom-100-luoi.png · evidence/HKG_TVT_20/zoom-100-sau-thao-tac.png · evidence/HKG_TVT_20/zoom-80.png · evidence/HKG_TVT_20/zoom-80-dialog.png · evidence/HKG_TVT_20/zoom-80-luoi.png · evidence/HKG_TVT_20/zoom-80-sau-thao-tac.png · evidence/HKG_TVT_20/zoom-200.png · evidence/HKG_TVT_20/zoom-200-menu.png · evidence/HKG_TVT_20/zoom-200-dialog.png · evidence/HKG_TVT_20/zoom-200-luoi.png · evidence/HKG_TVT_20/zoom-200-sau-cuon.png · evidence/HKG_TVT_20/zoom-200-doi-chung-dong.png · evidence/HKG_TVT_20/zoom-200-sau-thao-tac.png · TVT_20-ZOOM.json

## Dọn dẹp
- {"sweeper":"QA3-1792556289749","status":"SẠCH","remaining":0,"http":200}

## Bài học
- Validation có thể hiển thị dưới ô nhập bằng class khác ant-form-item-explain-error; đọc cả nội dung popup và DOM tại trường.
- TVT_20 cho phép menu tràn hoặc cuộn ngang; dùng chrome.tabs.setZoom và kiểm devicePixelRatio để chứng minh zoom trình duyệt thật.
## Đối chiếu trực quan cuối — 2026-10-21T04:33:00.010Z
- HKG_TVT_20: FAIL riêng bố cục lưới. Bố cục lưới bị cắt ở cả 100%, 80% và 200%. Vùng thân lưới .e-content lần lượt cao 21/25/28 CSS px, nhỏ hơn chiều cao dòng 52/53.44/65 CSS px; nội dung dòng tràn ra ngoài đường viền lưới, không hiển thị trọn dòng. Ở 200% menu … mở được, hộp Thư mục mở/đóng được và có thể cuộn/focus ô tìm/truy cập dòng; không kết luận mất chức năng hoặc không cuộn được. Browser độc lập ở 100% tái hiện cùng bố cục; stylesheet tải đủ, không có requestfailed. Không quy lỗi chỉ cho zoom 200%.
- Expected: Theo HKG_TVT_20: thanh công cụ, cây và lưới không vỡ/chồng chữ khi zoom 80%/200%; cho phép menu … hoặc cuộn. Dữ liệu phải hiển thị trong khung lưới, không bị cắt một phần dòng/tràn ra ngoài đường viền.
- Không đổi kết quả các thao tác menu/dialog/zoom; không kết luận không cuộn được.
