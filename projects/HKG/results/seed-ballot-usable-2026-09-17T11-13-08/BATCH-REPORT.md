# Seed IsUseable + verify picker

## Root cause
Picker gọi OData: (Status eq 'Draft' or Status eq 'Active') and IsUseable eq true. Phiếu «của tôi» đã gắn phiên (IsUseable=false). Seed phải có IsUseable=true.

## OData usable: trước=0 sau=**0**
titles: []

## Create/Patch
- odata POST: 200 id=undefined
- api POST: undefined
- patch: 404
- put isUseable: undefined

## Picker hasPrefix=**false** empty=false
cards: ["Phiếu lấy ý kiến Tạo phiếu mới Chọn từ danh sách phiếu Tiêu đề Người tạo Thời gian tạo Trạng thái Hành động Không có hồ sơ để hiển thị Thêm phiếu lấy ý kiến","Phiếu lấy ý kiến Tạo phiếu mới Chọn từ danh sách phiếu Tiêu đề Người tạo Thời gian tạo Trạng thái Hành động Không có hồ sơ để hiển thị Thêm phiếu lấy ý kiến","Tạo phiếu mới Chọn từ danh sách phiếu Tiêu đề Người tạo Thời gian tạo Trạng thái Hành động Không có hồ sơ để hiển thị Thêm phiếu lấy ý kiến","Tạo phiếu mới Chọn từ danh sách phiếu 
text: Phiếu lấy ý kiến Tạo phiếu mới Chọn từ danh sách phiếu Tiêu đề Người tạo Thời gian tạo Trạng thái Hành động Không có hồ sơ để hiển thị Thêm phiếu lấy ý kiến Chọn từ danh sách phiếu Xác nhận Hủy

Evidence: C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\results\seed-ballot-usable-2026-09-17T11-13-08