# Seed phiếu cho picker «Chọn từ danh sách phiếu»
- Prefix: `QA-AUTOTEST-BP-2026091708`
- SKIP_CLEANUP: giữ fixture để mở tay kiểm

## Vì sao trắng
Picker «Chọn từ danh sách phiếu» ≠ «Phiếu của tôi». List của tôi toàn phiếu đã gắn Phiên họp: [UBND]… — picker chỉ hiện phiếu khả dụng (chưa gắn / Độc lập).

## Seed phiếu
- onList: **true** · validationFail: false
- Nơi sử dụng: null
- snippet: QA-AUTOTEST-BP-2026091708 Bỏ chọn tất cả Tiêu đề Người tạo Thời gian tạo Nơi sử dụng Trạng thái Hành động Không có hồ sơ để hiển thị 0 trong số 0 trang (0 mục) Mục trên mỗi trang admin 52 VI
- phiếu khả dụng trên /surveys: []

## Picker
- found: true · title: Chọn từ danh sách phiếu
- empty: true · hasPrefix: **false**
- items: []
- survey APIs: []

## Verdict
- seedOk: true
- pickerHasSeed: false
- pickerHasAny: false

Evidence: C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\results\seed-ballot-picker-2026-09-17T08-50-34