# Cách chạy bộ AIS-IMG (Tạo ảnh)

## Thứ tự

1. **AI chạy trước** — sheet `AI chạy`  
2. **Người chấm sau** — sheet `Manual` (cùng mã ID nếu là case kép)

## Case chỉ máy (AUTO)

- Chạy xong → Pass/Fail ngay.  
- Dữ liệu `QA-AUTOTEST` **dọn** sau case (trừ khi có `SKIP_CLEANUP`).

## Case cần người (HYBRID / HUMAN)

1. AI chạy phần kỹ thuật trước (nút, thông báo, hạn mức, có file ảnh…).  
2. **Không dọn** ảnh / phiên / mục «Đã tạo gần đây» của các case này.  
3. Để nguyên trên UAT (prefix `QA-AUTOTEST`) để người mở lại xem, chấm chữ / nội dung / an toàn.  
4. Người ghi Pass/Fail trên sheet `Manual`.  
5. **Sau khi người chấm xong** mới dọn hàng loạt `QA-AUTOTEST` (hoặc dọn từng ID đã chốt).

## Ghi nhận khi AI chạy HYBRID

Mỗi case để lại tối thiểu:

- Ảnh / phiên còn mở được trên UAT  
- Mã ID case trong tên mô tả (`QA-AUTOTEST … AIS-IMG-…`)  
- (Khuyến nghị) ảnh chụp + link/asset id trong log chạy  

Không có dữ liệu trên môi trường → người **Blocked**, không đoán Pass.
