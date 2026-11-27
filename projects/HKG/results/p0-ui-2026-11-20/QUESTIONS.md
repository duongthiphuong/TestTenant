# Sổ câu hỏi sớm — P0 HKG 2026-11-20

### Q1 — User QA biến mất trên tenant imeeting
- Phát sinh ở: `run-wave3-p0` · `run-w2-p0` (quan_ly) · `run-p0-seeded` LPH_56
- Vấn đề: `by-username` trả 204 với `QA_chutri`, `QA_TK`, `QA_TV`, `QA_hotro`, `QA_Qli`, …; chỉ `admin` còn. Login `quan_ly` UI timeout.
- Ảnh hưởng: ~toàn bộ P0 Wave 2+ (phiên / màn chờ / trong phiên / tài liệu) không seed được thành phần
- Cần ai trả lời: Dev / hạ tầng — restore user QA hoặc cấp bộ account mới khớp identity

### Q2 — Pick Địa điểm trên form tạo phiên UI
- Phát sinh ở: `HKG_TSP_135` (FAIL đo được) · chuỗi VDP INVALIDATED cùng actual
- Vấn đề: `run-w2-lib.pick('locationId', …)` không chọn được → toast «Địa điểm không được để trống»
- Ảnh hưởng: mọi case tạo nháp UI Wave 2
- Cần ai trả lời: QA automation (sửa selector) — có thể song song sau Q1

### Q3 — OData MeetingTypes / MeetingRooms không thấy bản ghi vừa tạo
- Phát sinh ở: `HKG_LPH_135` · `HKG_PH_118`
- Vấn đề: tạo UI xong, `$filter`/`$top` OData không trả về bản ghi → không seed phiên Bản nháp để assert chặn xóa
- Ảnh hưởng: 2 case seeded
- Cần ai trả lời: Dev (tên trường / delay index / quyền OData)
