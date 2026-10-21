# HKG — chạy lại TLT_41, TLT_62, TVT_20

## Dấu vân tay môi trường
- url: "https://hopkhonggiay.ddns.net"
- started: "2026-10-21T04:07:18.726Z"
- runId: "QA3-1792555638726"
- accounts: ["admin_A"]
- env: "stag"
- lane: "ui"
- retries: 0
- commit: "2382e76"
- bundle: "https://hopkhonggiay.ddns.net/assets/app-CpUiujqk.js"
- selftest: "29/29 chung; đối chứng độ dài 256/257 đạt"
- envGate: "ĐẠT — đúng origin, login admin_A, trang /admin và GET Meetings HTTP200"
- hygiene: "SẠCH"
- finished: "2026-10-21T04:08:29.938Z"

## HKG_TLT_41 — PASS
- Expected: Tên 256 ký tự lưu và đọc lại đủ; tên 257 ký tự bị chặn kèm lỗi hoặc chặn nhập, không lưu.
- Actual: 256 ký tự, ô nhận 256 (maxlength=256): popup đóng; Lưu tài liệu thành công; độ dài lưu 256 | 257 ký tự, ô nhận 256 (maxlength=256): popup đóng; Lưu tài liệu thành công; độ dài lưu 256
- Bằng chứng: evidence/HKG_TLT_41/truoc-luu-256.png · evidence/HKG_TLT_41/ten-256.png · evidence/HKG_TLT_41/truoc-luu-257.png · evidence/HKG_TLT_41/ten-257.png · TLT_41-DOM.json

## Dọn dẹp
- {"id":"d16e243a-ea76-9f1b-d789-92cc9dde2290","title":"QA-AUTOTEST TLT_41 QA3-1792555638726 202610211107","steps":["deletes:403","cancel:200","deletes:204"],"left":0,"status":"SẠCH"}
- {"sweeper":"QA3-1792555638726","status":"SẠCH","remaining":0,"http":200}

## Bài học
- Validation có thể hiển thị dưới ô nhập bằng class khác ant-form-item-explain-error; đọc cả nội dung popup và DOM tại trường.
- TVT_20 cho phép menu tràn hoặc cuộn ngang; dùng chrome.tabs.setZoom và kiểm devicePixelRatio để chứng minh zoom trình duyệt thật.