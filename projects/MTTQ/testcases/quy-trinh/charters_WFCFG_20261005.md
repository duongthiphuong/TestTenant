# Charter exploratory — Cấu hình quy trình xử lý (`/admin/WorkflowConfig`)

> Đi kèm bộ case QT01–QT170 (sheet «Quy trình», `Testcase_MTTQ.xlsx`) và
> `blueprint_WFCFG_20261005.md`. Charter không thay case có cấu trúc. Nó soi những chỗ EP/BVA/DT/ST
> không với tới. Sản phẩm của phiên là session sheet, không chấm PASS/FAIL.
>
> Luật chung cho cả hai phiên:
> - Dữ liệu tạo trong phiên mang tiền tố `QA-AUTOTEST` (R-38). Hồ sơ dọn bằng `admin`, kiểm cả «Xem hồ sơ đã xóa» (R-31).
> - Mọi thay đổi cấu hình phải hoàn nguyên trước khi kết thúc phiên, kể cả khi phiên dừng giữa chừng (R-35).
> - Trước phiên: ghi số nháp N0 của quy trình sẽ đụng (QT08). Sau phiên: so lại; nháp mới hoặc số nháp đổi thì ghi vào ISSUE.

---

## ET-01 · Phiên bản quy trình và hồ sơ đang chạy

```
CHARTER ET-01
  Khám phá:      vòng đời phiên bản QT_XA (nháp → xuất bản → nháp tiếp) và hồ sơ đang chạy giữa hai phiên bản
  Bằng:          admin_A; tài khoản đơn vị đang giữ theo bảng ánh xạ (QA-AUTOTEST-ban-xa, QA-AT-mttq-xa-a,
                 QA-AT-hdnd-xa, QA-AT-ubnd-xa); 3 hồ sơ QA-AUTOTEST tạo ở các thời điểm khác nhau
                 (trước xuất bản, giữa hai lần xuất bản, sau xuất bản); DevTools Network; /admin/AuditLogs
  Để phát hiện:  hồ sơ bị «nhảy» phiên bản giữa chừng; nút chuyển bước trỏ tới bước không còn tồn tại;
                 SLA tính theo phiên bản sai; lịch sử phiên bản không cho biết ai sửa, lúc nào;
                 hồ sơ không cho biết đang áp dụng phiên bản nào (yêu cầu KH-05)
  Timebox:       60 phút
  Không đụng:    QT_TINH; hồ sơ không mang tiền tố QA-AUTOTEST; nút «Khôi phục bản nháp mặc định»
  Điều kiện:     CHỈ chạy sau khi Q-MTTQ-122 có đáp án (được xuất bản trên UAT, có người hoàn nguyên, khung giờ)
```

### Session ET-01 — <ngày>, <thời lượng thực tế>
Đã đi qua:   
BUG:         
ISSUE:       
QUESTION:    
TC ĐỀ XUẤT:  
Charter tiếp: 

---

## ET-02 · Sửa liên tục nhiều ô rồi lưu, tìm chỗ mất dữ liệu

```
CHARTER ET-02
  Khám phá:      màn Edit của QT_XA khi sửa nhiều nhóm cấu hình trong một lần (tên bước, loại xử lý chính,
                 trạng thái, nút chuyển bước, 4 cờ, SLA, chuyển quy trình) rồi Lưu nháp một lần
  Bằng:          admin_A; ảnh chụp cấu hình gốc trước phiên; chuyển qua lại giữa các bước và tab SLA trước khi lưu;
                 kéo-thả nút; F5 / Back / mở hai tab; DevTools Network (Preserve log) đọc payload lưu nháp
  Để phát hiện:  thay đổi ở bước/tab chưa mở lại bị mất khi lưu; payload thiếu trường hoặc ghi đè bước khác;
                 thứ tự nút đổi ngoài ý muốn; ô bị khoá vẫn gửi giá trị; thông báo lỗi che mất lỗi khác
  Timebox:       45 phút
  Không đụng:    nút Xuất bản; QT_TINH; nút «Khôi phục bản nháp mặc định»
  Điều kiện:     Q-MTTQ-121 có đáp án (được sửa bản nháp)
```

### Session ET-02 — <ngày>, <thời lượng thực tế>
Đã đi qua:   
BUG:         
ISSUE:       
QUESTION:    
TC ĐỀ XUẤT:  
Charter tiếp: 
