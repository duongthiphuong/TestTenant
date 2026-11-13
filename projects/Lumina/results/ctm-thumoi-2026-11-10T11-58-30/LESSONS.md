# LESSONS CTM — Soạn thư mời

- Attachment tắt; DT Loại×PC×ĐF = 180 + 4 thành phần.
- Catalog search «thư mời» dễ nhầm tool khác → phải khớp đúng `Soạn thư mời` / fallback mở bằng id.
- Từ `CTM_012` UI trả «Không tìm thấy công cụ.» dù URL đúng id — sau đó `/api/v1/auth/login` **502**. Phân loại: **Environment Issue** (không cổng bug sản phẩm).
- Resume: `node projects/Lumina/automation/run-ctm-thu-moi.js --from=CTM_012` khi login 200 trở lại.
