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
- Phát sinh ở: M02, M03, M04, Q07, Q08, Q09
- Vấn đề: giả lập gửi Ra; lịch sử gắn nhãn như giờ vào; theo buổi ghi Giờ vào = giờ Ra, Giờ ra trống. File test giả định 3 còn chờ BA/dev.
- Ảnh hưởng: 6 case FAIL
- Cần ai trả lời: BA / Dev
