# ⚠ LƯỢT NÀY BỊ HUỶ (INVALIDATED — E-04) — CẤM TRÍCH SỐ

Lý do: lỗi dụng cụ đo (Automation Issue), không phải lỗi sản phẩm. Giữ file làm bằng chứng cho lỗi dụng cụ.
- TLT_01 / TLT_103: script kiểm endpoint `uploadAttachmentBlob`, bản hiện tại gọi `uploadFileTemp` → báo FAIL oan; thực tế file còn sau Lưu (lưới mở lại có file, documentTopics.files=[1]).
- TLC_08: không blur ô «Tên chủ đề» trước khi Lưu → toast «Tên chủ đề không được để trống».
- QTP_100: kiểm `/auth/login`, trang đăng nhập thật là `/Account/Login`.
- QTP_83: regex bộ đếm sai định dạng («Tham gia: 0/4»).
- TLT_11: đọc toast quá muộn (3,5 s) nên không bắt được thông báo.
Chạy lại ở thư mục w4-p0-<thời điểm sau>.
