# Seed IsUseable=true

Modal picker load OData `(Status eq 'Draft' or Status eq 'Active') and IsUseable eq true`. «Phiếu của tôi» đã gắn phiên → IsUseable=false. Phiếu seed API đang IsUseable=null → cũng không vào.

## Attempts
- flat-isUseable: 500 id=undefined isUseable=undefined · {"error":{"code":null,"message":"Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn!","details":null,"da
- string-status-Active: 500 id=undefined isUseable=undefined · {"error":{"code":null,"message":"Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn!","details":null,"da
- minimal-true: 500 id=undefined isUseable=undefined · {"error":{"code":null,"message":"Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn!","details":null,"da
- odata-camel: 200 id=undefined isUseable=undefined · {"@odata.context":"https://hopkhonggiay.ddns.net/odata/$metadata#survey","value":[{"Id":"3a234f3d-7f90-a4bc-d093-279f909

## OData usable count=**0**
[]

## Picker hasPrefix=false hasAny=false
Phiếu lấy ý kiến Tạo phiếu mới Chọn từ danh sách phiếu Tiêu đề Người tạo Thời gian tạo Trạng thái Hành động Không có hồ sơ để hiển thị Thêm phiếu lấy ý kiến Chọn từ danh sách phiếu Xác nhận Hủy

## UI list
{"qa":[],"indep":["QA-AUTOTEST-BP-2026091709-api admin 17/09/2026 16:38 Độc lập Bản nháp"]}

Evidence: C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\results\seed-ballot-isu-2026-09-17T11-15-44