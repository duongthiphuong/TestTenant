# HKG — chạy lại TLT_41, TLT_62, TVT_20

## Dấu vân tay môi trường
- url: "https://hopkhonggiay.ddns.net"
- started: "2026-10-21T03:59:48.274Z"
- runId: "QA3-1792555188274"
- accounts: ["admin_A"]
- env: "stag"
- lane: "ui"
- retries: 0
- commit: "2382e76"
- bundle: "https://hopkhonggiay.ddns.net/assets/app-CpUiujqk.js"
- selftest: "29/29 chung; đối chứng độ dài 256/257 đạt"
- envGate: "ĐẠT — đúng origin, login admin_A, trang /admin và GET Meetings HTTP200"
- hygiene: "SẠCH"
- finished: "2026-10-21T04:01:29.498Z"

## HKG_TLT_41 — BLOCKED
- Expected: Tên 256 ký tự lưu và đọc lại đủ; tên 257 ký tự bị chặn kèm lỗi hoặc chặn nhập, không lưu.
- Actual: locator.click: Timeout 15000ms exceeded.
Call log:
[2m  - waiting for locator('[role=dialog].ant-modal').filter({ hasText: 'Cập nhật phiên họp' }).last().getByRole('button', { name: /^Thêm tài liệu$/ }).last()[22m

- Bằng chứng: evidence/HKG_TLT_41/error-before-cleanup.png · HKG_TLT_41-ERROR-DOM.json · evidence/HKG_TLT_41/blocked.png

## HKG_TLT_62 — BLOCKED
- Expected: Tên nhóm 257 ký tự bị chặn nhập hoặc không lưu và có lỗi độ dài; không đòi nguyên văn toast cũ.
- Actual: locator.click: Timeout 15000ms exceeded.
Call log:
[2m  - waiting for locator('[role=dialog].ant-modal').filter({ hasText: 'Cập nhật phiên họp' }).last().getByRole('button', { name: 'Thêm nhóm tài liệu', exact: true }).last()[22m

- Bằng chứng: evidence/HKG_TLT_62/error-before-cleanup.png · HKG_TLT_62-ERROR-DOM.json · evidence/HKG_TLT_62/blocked.png

## HKG_TVT_20 — OBSERVED
- Expected: Nhãn tiếng Việt đúng; zoom trình duyệt thật 80%/200% không chồng chữ; nút tràn vào menu hoặc cuộn được; dialog mở/đóng được.
- Actual: Đã xác minh zoom trình duyệt thật qua chrome.tabs.getZoom + DPR ở 100%, 80%, 200%; kiểm dialog và menu tràn. Cần xem ảnh để chốt bố cục/chính tả.
- Bằng chứng: evidence/HKG_TVT_20/zoom-100.png · evidence/HKG_TVT_20/zoom-100-dialog.png · evidence/HKG_TVT_20/zoom-80.png · evidence/HKG_TVT_20/zoom-80-dialog.png · evidence/HKG_TVT_20/zoom-200.png · evidence/HKG_TVT_20/zoom-200-menu.png · evidence/HKG_TVT_20/zoom-200-dialog.png · TVT_20-ZOOM.json

## Dọn dẹp
- {"id":"ca6e243a-538f-8048-3055-f24fe4ea42a1","title":"QA-AUTOTEST TLT_41 QA3-1792555188274 202610211059","steps":["deletes:403","cancel:200","deletes:204"],"left":0,"status":"SẠCH"}
- {"id":"cb6e243a-e207-f01d-4d6c-bdff6cf3db5d","title":"QA-AUTOTEST TLT_62 QA3-1792555188274 202610211059","steps":["deletes:403","cancel:200","deletes:204"],"left":0,"status":"SẠCH"}
- {"sweeper":"QA3-1792555188274","status":"SẠCH","remaining":0,"http":200}

## Bài học
- Validation có thể hiển thị dưới ô nhập bằng class khác ant-form-item-explain-error; đọc cả nội dung popup và DOM tại trường.
- TVT_20 cho phép menu tràn hoặc cuộn ngang; dùng chrome.tabs.setZoom và kiểm devicePixelRatio để chứng minh zoom trình duyệt thật.