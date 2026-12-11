# Báo cáo wave W0 — import Excel

- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- Thời điểm: 2026-12-11T05:00:26.812Z → 2026-12-11T05:00:39.356Z
- Tài khoản: admin
- Self-test: ĐẠT
- Đăng nhập: được
- Màn import HTTP: 200

| Mã TC | Tiêu đề | Kết quả | Bằng chứng | Ghi nhận |
|---|---|---|---|---|
| TC_IMP_002 | Header mẫu đúng từng ký tự | PASS | mau-tai-w0.xlsx | {"header":["STT","Tên người kiến nghị","Điện thoại","Email","Địa chỉ","Bạn thuộc đối tượng *","Nguồn hồ sơ *","Ghi chú nguồn","Ngày tiếp nhận *","Xã/Phường thụ lý","Lĩnh vực *","Nội dung kiến nghị *","Đề xuất","Nội dung kết quả/trả lời","Số văn bản trả lời","Ngày nộp kết quả","Công khai Dashboard"," |
| TC_IMP_003 | Mẫu mới chưa có dòng dữ liệu | PASS | mau-tai-w0.xlsx | {"dataRows":633} |
| TC_IMP_004 | Danh mục lĩnh vực trên mẫu UAT | PASS | mau-tai-w0.xlsx | {"fields":["a - a","aaa - aaa","LV00 - Chưa phân loại","LV01 - Sản xuất nông, lâm nghiệp và xây dựng nông thôn mới","LV02 - Công nghiệp – Xây dựng","LV03 - Thương mại – Dịch vụ","LV04 - Cải cách hành chính; cải thiện, nâng cao năng lực cạnh tranh và khuyến khích phát triển kinh tế tư nhân, kinh tế t |
| TC_IMP_005 | Named range của mẫu | PASS | mau-tai-w0.xlsx | {"names":[{"Name":"_xlnm._FilterDatabase","Sheet":1,"Hidden":true,"Ref":"TinhHuong_Mau!$F$1:$F$12"},{"Name":"DM_CONG_KHAI","Ref":"DanhMuc!$P$2:$P$3"},{"Name":"DM_DOI_TUONG","Ref":"DanhMuc!$R$2:$R$10"},{"Name":"DM_DON_VI_XU_LY_CHINH","Ref":"DanhMuc!$M$2:$M$190"},{"Name":"DM_LINH_VUC","Ref":"DanhMuc!$ |
| TC_IMP_007 | Tải mẫu hai lần trong cùng ngày | PASS | mau-tai-w0-lan2.xlsx | {"header2":["STT","Tên người kiến nghị","Điện thoại","Email","Địa chỉ","Bạn thuộc đối tượng *","Nguồn hồ sơ *","Ghi chú nguồn","Ngày tiếp nhận *","Xã/Phường thụ lý","Lĩnh vực *","Nội dung kiến nghị *","Đề xuất","Nội dung kết quả/trả lời","Số văn bản trả lời","Ngày nộp kết quả","Công khai Dashboard", |
| TC_IMP_006 | Tải mẫu khi chưa đăng nhập | PASS | TC_IMP_006.png | {"status":200,"url":"https://ubmattran-caobang.ddns.net/admin/Account/Login?ReturnUrl=%2Fadmin%2FPetitions%2FImport%3Fhandler%3DDownloadTemplate","text":"Lắng nghe dân nói\nĐăng nhập\n\nNhập thông tin tài khoản để tiếp tục truy cập vào hệ thống\n\nGhi nhớ đăng nhập\nQuên mật khẩu?\nĐăng nhập\n\nChưa |