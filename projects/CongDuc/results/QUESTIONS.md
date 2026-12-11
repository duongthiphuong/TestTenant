# Sổ câu hỏi — CongDuc run-chua-chay-20261211

### Q1 — Ngưỡng số tiền công đức
- Phát sinh ở: CT_27, CT_28, CT_29, CT_32, CD_05, CD_09
- Vấn đề: Q-P01 chưa chốt mức tối thiểu và tối đa. UI đang hiện khoảng 10.000 đ đến 100.000.000 đ, nhưng chưa có xác nhận PO nên không dùng khoảng này để chấm biên.
- Ảnh hưởng: CT_27, CT_28, CT_29, CT_32, CD_05, CD_09
- Cần ai trả lời: PO / BA

### Q2 — Độ dài tối đa họ tên
- Phát sinh ở: CT_34, CT_35
- Vấn đề: maxlength quan sát được là 256, nhưng độ dài tối đa nghiệp vụ chưa được PO chốt.
- Ảnh hưởng: CT_34, CT_35
- Cần ai trả lời: PO / BA

### Q3 — Hành vi số thập phân
- Phát sinh ở: CT_31
- Vấn đề: nhập thập phân cho ra 1.000.005 trên ô số tiền. Hành vi đúng chưa được chốt.
- Ảnh hưởng: CT_31
- Cần ai trả lời: PO / BA

### Q4 — Quy tắc che thông tin khi tra cứu
- Phát sinh ở: TCU_04, TCU_08
- Vấn đề: expected của một số case tra cứu còn là đề xuất. Quy tắc mask số điện thoại chưa được chốt. Chưa có khoản QA-AUTOTEST công khai để tra.
- Ảnh hưởng: TCU_01, TCU_04, TCU_05, TCU_06, TCU_08, TCU_10
- Cần ai trả lời: PO / BA

### Q5 — Giới hạn tần suất tra cứu
- Phát sinh ở: TCU_09
- Vấn đề: ngưỡng giới hạn tần suất chưa chốt. Sau 8 lần tra, không thấy captcha hoặc giới hạn.
- Ảnh hưởng: TCU_09
- Cần ai trả lời: PO / BA

### Q6 — Thời gian chờ mã QR và quy tắc ẩn danh
- Phát sinh ở: CD_14, CD_20, CD_23, CT_56, CT_57, CT_59, CT_60
- Vấn đề: quy tắc bắt buộc họ tên, hành vi ẩn danh kèm Bảng vàng, và thời gian hết hạn QR còn chờ chốt. Checkbox Bảng vàng bị khóa khi chọn Ẩn danh.
- Ảnh hưởng: CD_14, CD_20, CD_23, CT_56, CT_57, CT_59, CT_60
- Cần ai trả lời: PO / BA

### Q7 — Thời gian hết phiên đăng nhập
- Phát sinh ở: AUTH_18
- Vấn đề: thời gian hết phiên chưa được chốt nên không chọn thời gian chờ.
- Ảnh hưởng: AUTH_18
- Cần ai trả lời: PO / Dev

### Q8 — Mẫu phôi in phiếu
- Phát sinh ở: TN_CTV_23, TN_CTV_35, TN_CTV_36
- Vấn đề: D-09 chưa có file phôi in của khách. Độ dài tối đa để phiếu in không tràn chưa được chốt.
- Ảnh hưởng: TN_CTV_23, TN_CTV_35, TN_CTV_36
- Cần ai trả lời: PO / khách hàng

### Q9 — Xóa từng khoản công đức test
- Phát sinh ở: dọn dẹp sau batch
- Vấn đề: 29 khoản QA-AUTOTEST còn trên Quản lý công đức. Không có thao tác xóa từng khoản. Xóa hàng loạt «Xóa dữ liệu» không được dùng.
- Ảnh hưởng: dữ liệu test còn lại trên UAT denkycung
- Cần ai trả lời: Dev / QA
