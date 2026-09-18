# Seed phiếu gắn phiên (API LinkItemId)
- meetingId: 3a23c4c9-e5c0-cf88-301b-11c544757ffa
- creates: [{"name":"linkItemId-camel","status":500,"text":"{\"error\":{\"code\":null,\"message\":\"Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn!\",\"details\":null,\"data\":{},\"validationErrors\":null}}"},{"name":"meetingId-field","status":500,"text":"{\"error\":{\"code\":null,\"message\":\"Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn!\",\"details\":null,\"data\":{},\"validationErrors\":null}}"}]
- linked: []
- UI hasPrefix: **true** empty=true
- snip: Phiếu lấy ý kiến Tạo phiếu mới Chọn từ danh sách phiếu Tiêu đề Người tạo Thời gian tạo Trạng thái Hành động Không có hồ sơ để hiển thị Thêm phiếu lấy ý kiến Sơ đồ chỗ ngồi Tổng: 6|Đã xếp chỗ: 0/6|Chưa xếp chỗ: 6/6 Chưa có sơ đồ nào được chọn Chọn sơ đồ phòng họp Lưu Gửi Duyệt Đóng admin 54 VI

## Cách 2 — đề xuất bug
Chọn từ danh sách phiếu luôn trống — OData IsUseable eq true = 0 phiếu toàn tenant
GET /odata/survey?$filter=(Status eq Draft or Active) and IsUseable eq true → value:[]

Evidence: C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\results\seed-ballot-link-2026-09-18T03-43-31