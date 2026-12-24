# Sổ câu hỏi — ma trận điểm danh hthvietteltest

## Dấu vân tay
- URL: `https://i-attendance.ddns.net/sgddtlangson` · trường `91828678`
- Run: `matrix-hth-2026-12-24T07-45-39`

### Q1 — Expected Excel ca 07:00–12:00 không áp được cho trường này
- Phát sinh ở: toàn bộ ma trận V/R/M/Q/K
- Vấn đề: `docs/test_cham_cong_buoi_sang.md` gắn ca 07:00–12:00 · muộn 07:15 · về sớm 11:30. Ca thật trường hthvietteltest: 06:30–11:30 · muộn 07:15 · về sớm 10:45.
- Ảnh hưởng: 52 case chấm nhãn (trừ S01–S05)
- Cách xử lý lượt này: giữ ý BVA, dời mốc giờ theo ca thật + D-08. Không chấm theo expected Excel gốc.
- Cần ai trả lời: BA / QA — xác nhận bộ case điểm danh trường này lấy mốc ca trên `/thiet-lap/ca`

### Q2 — Chỉ 1/81 học sinh có PIN + khuôn mặt
- Phát sinh ở: seed dữ liệu sẵn có
- Vấn đề: 80 HS còn lại chưa đăng ký mặt/PIN → không chấm được trên máy.
- Ảnh hưởng: mọi case cần HS thứ hai / lớp đông
- Cần ai trả lời: QA — có đăng ký thêm HS sẵn có không, hay chỉ đo HS đã có mặt

### Q3 — Lùi ngày quá khứ không vào lịch sử
- Phát sinh ở: canary 21/12, 22/12, 02/06/2025
- Vấn đề: giả lập ghi + ADMS 200 OK nhưng `/bao-cao/diem-danh` không có hàng. Ngày tương lai 05/01/2027 và giờ máy hiện tại thì vào.
- Ảnh hưởng: không dùng được pool ngày quá khứ của ma trận gốc
- Cần ai trả lời: Dev — server có cắt ATTLOG cũ hơn mốc nào không

### Q4 — S01–S05 expected chưa chốt
- Phát sinh ở: UC-MS-06
- Ảnh hưởng: 5 case chỉ ghi nhận
- Cần ai trả lời: BA

### Q5 — Lượt Ra khi chưa có giờ vào hợp lệ có phải giữ trạng thái Ra không?
- **Đã chốt 24/12/2026 · QA (Phuong):** first-in last-out. Lượt ngoài ca không tính lần đầu của ca. Lần đầu trong ca gắn như lần vào. Xem `decisions.md` D-14. 6 case chấm lại PASS.

### Q6 — PIN 1001 / mã HS61840204 thuộc hồ sơ nào của trường này?
- Phát sinh ở: MV02, MF03, MP02 (`methods-hth-rescore-2026-12-24T08-53-30`)
- Vấn đề: máy có PIN 1001; danh sách 81 HS không có PIN 1001 và không có mã `HS61840204`. Lịch sử 24/12 vẫn hiện hàng đó. Lượt ngày tương lai PIN 1001 máy đẩy, ADMS 200, lịch sử trống.
- Ảnh hưởng: case vân tay / mật khẩu trên dữ liệu sẵn có
- Cần ai trả lời: QA / Dev · xem `pending/` Q-SA-24

### Q7 — Lượt chấm bằng mật khẩu trên giả lập có cần nhập mật khẩu không?
- Phát sinh ở: MP02
- Vấn đề: giả lập chọn Mật khẩu, không có ô nhập mật khẩu. Spec chưa chốt expected.
- Ảnh hưởng: MP02 chưa chấm Pass/Fail
- Cần ai trả lời: BA / Dev
