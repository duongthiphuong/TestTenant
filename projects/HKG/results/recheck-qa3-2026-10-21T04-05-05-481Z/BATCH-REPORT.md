> CẢNH BÁO E-04: riêng TLT_41 của lượt này INVALIDATED do bỏ sót maxlength; TLT_62 vẫn hợp lệ. Không dùng FAIL TLT_41 cũ để log bug.

# HKG — chạy lại TLT_41, TLT_62, TVT_20

## Dấu vân tay môi trường
- url: "https://hopkhonggiay.ddns.net"
- started: "2026-10-21T04:05:05.482Z"
- runId: "QA3-1792555505481"
- accounts: ["admin_A"]
- env: "stag"
- lane: "ui"
- retries: 0
- commit: "2382e76"
- bundle: "https://hopkhonggiay.ddns.net/assets/app-CpUiujqk.js"
- selftest: "29/29 chung; đối chứng độ dài 256/257 đạt"
- envGate: "ĐẠT — đúng origin, login admin_A, trang /admin và GET Meetings HTTP200"
- hygiene: "SẠCH"
- finished: "2026-10-21T04:06:33.886Z"

## HKG_TLT_41 — FAIL
- Expected: Tên 256 ký tự lưu và đọc lại đủ; tên 257 ký tự bị chặn kèm lỗi hoặc chặn nhập, không lưu.
- Actual: 256 ký tự: popup đóng; Lưu tài liệu thành công; độ dài lưu 256 | 257 ký tự: popup đóng; Lưu tài liệu thành công; độ dài lưu 256
- Bằng chứng: evidence/HKG_TLT_41/ten-256.png · evidence/HKG_TLT_41/ten-257.png · TLT_41-DOM.json

## HKG_TLT_62 — PASS
- Expected: Tên nhóm 257 ký tự bị chặn nhập hoặc không lưu và có lỗi độ dài; không đòi nguyên văn toast cũ.
- Actual: Tên nhóm 257 ký tự: popup còn mở; Nhóm tài liệu
Tên nhóm tài liệu *
Tên của nhóm tài liệu không được quá 256 ký tự
Danh sách tài liệu
Thêm tài liệu
Tiêu đề	Thành phần chuẩn bị	Hành động

QA-AUTOTEST TLT_62 QA3-1792555505481 G1.pdf
	admin	
Hạn truy cập
Nhóm tài liệu không công khai
Bật
Tắt
Cá nhân/ Đơn vị/ Nhóm truy cập
Đồng bộ từ chủ đề
 
QA-AUTOTEST Thành viên
QA-AUTOTEST Chủ trì
QA-AUTOTEST Thư ký
QA-AUTOTEST Hỗ trợ
Lưu
Hủy
- Bằng chứng: evidence/HKG_TLT_62/sau-luu-257.png · TLT_62-DOM.json

## Dọn dẹp
- {"id":"cf6e243a-726d-e5aa-fb5a-1694bcd51a01","title":"QA-AUTOTEST TLT_41 QA3-1792555505481 202610211105","steps":["deletes:403","cancel:200","deletes:204"],"left":0,"status":"SẠCH"}
- {"id":"d06e243a-c737-0f4d-4b73-331023994855","title":"QA-AUTOTEST TLT_62 QA3-1792555505481 202610211105","steps":["deletes:403","cancel:200","deletes:204"],"left":0,"status":"SẠCH"}
- {"sweeper":"QA3-1792555505481","status":"SẠCH","remaining":0,"http":200}

## Bài học
- Validation có thể hiển thị dưới ô nhập bằng class khác ant-form-item-explain-error; đọc cả nội dung popup và DOM tại trường.
- TVT_20 cho phép menu tràn hoặc cuộn ngang; dùng chrome.tabs.setZoom và kiểm devicePixelRatio để chứng minh zoom trình duyệt thật.