# LESSONS — search/filter sweep 2026-11-02

1. Catalog địa bàn dùng `IsActive`; catalog lĩnh vực/đối tượng/trạng thái dùng `Status=Active|Inactive`. Truyền nhầm param trông như “lọc không ăn”.
2. Ô mã HS trên lưới Petitions dính ngày (`…D302/11/2026`) — lấy mã từ DOM text dễ sai; cần cắt trước pattern ngày hoặc lấy từ API/detail.
3. Báo cáo và WorkflowConfig đã case-insensitive; các màn Filter server-side còn lại phần lớn case-sensitive → nên regression chung một lần fix collation/`ToLower`.
4. TC đề xuất: bộ case biên hoa/thường + AND (từ khóa × trạng thái) cho mọi trang `input[name=Filter]`.
