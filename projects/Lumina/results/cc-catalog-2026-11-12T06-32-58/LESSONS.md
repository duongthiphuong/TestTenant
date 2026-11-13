# LESSONS Catalog UC-01 (2026-11-12)

- Filter lĩnh vực: UBND & HDND · Kinh tế & Hạ tầng đô thị · Văn hóa & Xã hội · Sở/Ban Ngành · Văn phòng Đảng ủy · Tài chính / KT-HT · Báo cáo (+ «Tất cả lĩnh vực»).
- «Báo cáo» hiện trả 0 tool (empty hợp lệ trên UAT lúc chạy).
- Empty search: «Không có công cụ phù hợp.»
- Sao: aria-label «Gắn sao» / «Bỏ gắn sao»; API PUT `/api/v1/portal-tools/{id}/favorite` (toggle). Card là button bọc ngoài.
- Page size: `<select>` option «12 / Trang», «24 / Trang»… — không click `<option>` ẩn.
- Sau lọc lĩnh vực phải reset «Tất cả lĩnh vực» trước Yêu thích/phân trang (SPA giữ filter).
