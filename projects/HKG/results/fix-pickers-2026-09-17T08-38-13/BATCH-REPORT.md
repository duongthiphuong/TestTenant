# Fix pickers — DocLib + Phiếu
- Prefix `QA-AUTOTEST-FX-2026091708`

## DocLib
- inFolder: false · visible files: true
- uploads: [{"name":"QA-AUTOTEST-FX-2026091708-doc-1.pdf","canceled":false},{"name":"QA-AUTOTEST-FX-2026091708-doc-2.pdf","canceled":false}]

## Phiếu
- onList: false · validationFail: false
- snippet nơi sử dụng: null

## Picker
- Phiếu picker hasPrefix: false · items: ["Loại phiên họp *","Người tạo","Trạng thái","Tiêu đề *","Địa điểm *","Ngày bắt đầu *","Giờ bắt đầu *","Ngày kết thúc *","Giờ kết thúc *","Tiêu đề *","Nội dung","Ngày bắt đầu *","Giờ bắt đầu *","Ngày kết thúc *","Giờ kết thúc *","Tiêu đề *","BậtTắt","Mẫu phiếu","Trạng thái","Tiêu đề *","Chọn thời gian biểu quyết","Chọn thời gian biểu quyết","Chọn thời điểm kết thúc biểu quyết","Chọn thời điểm kết 
- Doc picker hasPrefix: false · hasPdf: false

## Trả lời user
Seed trước upload nhầm ở folder cha (Thư viện cá nhân) → File upload canceled. Phải dblclick vào «Tài liệu của tôi» rồi mới Tải lên. Picker «Chọn từ thư viện» mở ở root Thư viện văn bản — phải tự vào cá nhân/Tài liệu của tôi.

«Phiếu biểu quyết của tôi» (/my-surveys) đang toàn phiếu ĐÃ có Nơi sử dụng (gắn phiên UBND…). Picker «Chọn từ danh sách phiếu» trong form phiên = danh sách phiếu khả dụng (chưa gắn / đúng filter API), KHÔNG phải dump nguyên list «của tôi». /votings là Quản lý MẪU phiếu — cũng khác picker.

Evidence: C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\results\fix-pickers-2026-09-17T08-38-13