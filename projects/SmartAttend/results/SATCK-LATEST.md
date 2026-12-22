# Báo cáo kiểm thử — SmartAttend SATCK Chấm công E2E

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson + https://qc-gialap.ddns.net/Terminals`
- **Commit:** `d5d0c2f` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-21T04:39:05.103Z
- **Tài khoản:** adm***
- **Run ID:** `satck-2026-12-21T04-08-07`
- **Ghi chú:** SATCK E2E · alias terminal_sim_A · trường 00000000

- **Tiến độ:** 37/37 · PASS 23 · FAIL 13 · BLOCKED 0 · NOT TEST 1
- **Chốt sau lượt gốc:** SATCK_54 PASS (D-09, 22/12). SATCK_52 PASS (D-10, 22/12). SATCK_13 Not test.
- **Cổng dụng cụ đo:** ĐẠT — self-test 29/29
- **Cổng môi trường:** ĐẠT
- **Ghi chú đo:** giả lập chỉ nhận PIN chữ số (toast «PIN chỉ gồm chữ số, tối đa 24 ký tự»). TC ghi mã `QA-AUTOTEST-FP-*` — lượt này dùng PIN số, tên HS vẫn tiền tố QA-AUTOTEST-CK-HS-.
- **Ca sẵn có trường Trang trước seed:** Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  || Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  || Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động 

## FAIL
### SATCK_20
- vào 07:30 nhãn đo=đúng giờ kỳ vọng=ngoài ca; HS=CK26268038; pin=62626803862; hàng=CK26268038 QA-AUTOTEST-CK-HS-SATCK_20-1797826268038 QA-AUTOTEST-CK-CA-1797826087625 Sáng Đúng giờ Vào Vân tay Không xác định 21/12/2026 08:05:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK78; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  || Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  || Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động 
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-2026-12-21T04-08-07\evidence\SATCK_20\SATCK_20__history.png · C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-2026-12-21T04-08-07\evidence\SATCK_20\SATCK_20__giam-sat.png

### SATCK_22
- vào 08:20 nhãn đo=về sớm kỳ vọng=muộn; HS=CK26380634; pin=62638063433; hàng=CK26380634 QA-AUTOTEST-CK-HS-SATCK_22-1797826380634 QA-AUTOTEST-CK-CA-1797826087625 Sáng Về sớm Vào Vân tay Không xác định 21/12/2026 08:20:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7826; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  || Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  || Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động 
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-2026-12-21T04-08-07\evidence\SATCK_22\SATCK_22__history.png · C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-2026-12-21T04-08-07\evidence\SATCK_22\SATCK_22__giam-sat.png

### SATCK_23
- vào 07:59 nhãn đo=đúng giờ kỳ vọng=ngoài ca; HS=CK26420729; pin=62642072924; hàng=CK26420729 QA-AUTOTEST-CK-HS-SATCK_23-1797826420729 QA-AUTOTEST-CK-CA-1797826087625 Sáng Đúng giờ Vào Vân tay Không xác định 21/12/2026 08:05:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK78; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  || Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  || Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động 
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-2026-12-21T04-08-07\evidence\SATCK_23\SATCK_23__history.png · C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-2026-12-21T04-08-07\evidence\SATCK_23\SATCK_23__giam-sat.png

### SATCK_24
- vào 08:00 nhãn đo=về sớm kỳ vọng=đúng giờ; HS=CK26461046; pin=62646104651; hàng=CK26461046 QA-AUTOTEST-CK-HS-SATCK_24-1797826461046 QA-AUTOTEST-CK-CA-1797826087625 Sáng Về sớm Vào Vân tay Không xác định 21/12/2026 08:05:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7826; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  || Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  || Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động 
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-2026-12-21T04-08-07\evidence\SATCK_24\SATCK_24__history.png · C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-2026-12-21T04-08-07\evidence\SATCK_24\SATCK_24__giam-sat.png

### SATCK_25
- vào 08:14 nhãn đo=về sớm kỳ vọng=đúng giờ; HS=CK26534257; pin=62653425752; hàng=CK26534257 QA-AUTOTEST-CK-HS-SATCK_25-1797826534257 QA-AUTOTEST-CK-CA-1797826087625 Sáng Về sớm Vào Vân tay Không xác định 21/12/2026 08:14:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7826; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  || Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  || Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động 
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-2026-12-21T04-08-07\evidence\SATCK_25\SATCK_25__history.png · C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-2026-12-21T04-08-07\evidence\SATCK_25\SATCK_25__giam-sat.png

### SATCK_26
- vào 08:15 nhãn đo=về sớm kỳ vọng=muộn; HS=CK26574799; pin=62657479952; hàng=CK26574799 QA-AUTOTEST-CK-HS-SATCK_26-1797826574799 QA-AUTOTEST-CK-CA-1797826087625 Sáng Về sớm Vào Vân tay Không xác định 21/12/2026 08:15:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7826; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  || Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  || Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động 
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-2026-12-21T04-08-07\evidence\SATCK_26\SATCK_26__history.png · C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-2026-12-21T04-08-07\evidence\SATCK_26\SATCK_26__giam-sat.png

### SATCK_27
- vào 08:16 nhãn đo=về sớm kỳ vọng=muộn; HS=CK26646328; pin=62664632820; hàng=CK26646328 QA-AUTOTEST-CK-HS-SATCK_27-1797826646328 QA-AUTOTEST-CK-CA-1797826087625 Sáng Về sớm Vào Vân tay Không xác định 21/12/2026 08:16:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7826; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  || Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  || Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động 
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-2026-12-21T04-08-07\evidence\SATCK_27\SATCK_27__history.png · C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-2026-12-21T04-08-07\evidence\SATCK_27\SATCK_27__giam-sat.png

### SATCK_32
- nhãn đo=muộn,đúng giờ ; kỳ vọng vào=đúng giờ ra=ngoài ca; HS=CK26785873; hàng=CK26785873 QA-AUTOTEST-CK-HS-SATCK_32-1797826785873 Buổi sáng Sáng Muộn Vào Vân tay Không xác định 21/12/2026 11:15:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7826087625 — || CK26785873 QA-AUTOTEST-CK-HS-SATCK_32-1797826785873 ; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  || Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  || Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động 
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-2026-12-21T04-08-07\evidence\SATCK_32\SATCK_32__history.png

### SATCK_36
- không thấy bản ghi CK26976956 sau vào 08:05 + ra 11:01
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-2026-12-21T04-08-07\evidence\SATCK_36\SATCK_36__history.png

### SATCK_41
- nhãn đo=đúng giờ,đúng giờ,đúng giờ ; kỳ vọng vào=muộn ra=đúng giờ; HS=CK27193266; hàng=CK27193266 QA-AUTOTEST-CK-HS-SATCK_41-1797827193266 QA-AUTOTEST-CK-CA-1797826087625 Sáng Đúng giờ Vào Vân tay Không xác định 21/12/2026 10:45:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7826087625 — || CK27193266 QA-AUTOTEST-CK-; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  || Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  || Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động 
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-2026-12-21T04-08-07\evidence\SATCK_41\SATCK_41__history.png

### SATCK_42
- nhãn đo=về sớm,đúng giờ,muộn ; kỳ vọng vào=ngoài ca ra=ngoài ca; HS=CK27241126; hàng=CK27241126 QA-AUTOTEST-CK-HS-SATCK_42-1797827241126 Buổi sáng Sáng Về sớm Vào Vân tay Không xác định 21/12/2026 11:15:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7826087625 — || CK27241126 QA-AUTOTEST-CK-HS-SATCK_42-179782724112; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  || Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  || Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động 
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-2026-12-21T04-08-07\evidence\SATCK_42\SATCK_42__history.png

### SATCK_51
- vào 14:00 nhãn đo=muộn kỳ vọng=ngoài ca; HS=CK27313771; pin=62731377112; hàng=HS64872990CK27313771 QA-AUTOTEST-CK-HS-SATCK_51-1797827313771 Mới Buổi chiều Chiều Muộn Vào Vân tay Không xác định 21/12/2026 14:00:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7826087625 —; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  || Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  || Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động 
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-2026-12-21T04-08-07\evidence\SATCK_51\SATCK_51__history.png · C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-2026-12-21T04-08-07\evidence\SATCK_51\SATCK_51__giam-sat.png

### SATCK_62
- 09:00 nhãn đo=về sớm kỳ vọng=muộn; hàng=CK27548363 QA-AUTOTEST-CK-HS-SATCK_62-1797827548363 QA-AUTOTEST-CK-CA-1797826087625 Sáng Về sớm Vào Vân tay Không xác định 21/12/2026 09:00:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7826; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  || Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  || Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động 
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-2026-12-21T04-08-07\evidence\SATCK_62\SATCK_62__history.png

## BLOCKED
(không)

## NOT TEST
- SATCK_13: đo lại `satck13-gialap-user-2026-12-22T03-08-33` theo luồng giả lập. Tạo HS trường khác CKO08924277. Trên máy Trang: Thêm người dùng PIN 70892427771, đăng ký vân tay. Chỉ tạo user thì web chưa ánh xạ trống. Chấm Vào 09:00 04/12/2026 thì PIN lên chưa ánh xạ trường 00000000. Dropdown gán không hiện HS trường khác, tìm mã → «Không tìm thấy người». UI không cho chọn HS khác trường → Not test. QA xác nhận 22/12: đúng.

## SATCK_52 — QA chốt 22/12
- Máy trường A không công nhận điểm danh HS trường B vì chưa gán → PASS (D-10).
- Đo 21/12: chấm 09:05 trên TB Trường 1; lịch sử Trang không thêm 09:05; lịch sử Trường 1 không có HS Trang.
- Evidence: projects/SmartAttend/results/blank-create-2026-12-21T12-10-58/evidence/SATCK_52/SATCK_52__history-trang-times.png · SATCK_52__history-other-recapture.png

## SATCK_54 — QA chốt 22/12
- Giám sát sĩ số chỉ check đã vào hay còn vắng; đi muộn vẫn tính có mặt → PASS (D-09).
- Recheck 21/12 lúc ca chiều đang mở: HS CK45620281 · Vào 13:35:00 · lịch sử 1 hàng Buổi chiều Đúng giờ · Giám sát Lớp 12D2 có mặt 1/1.
- Lượt gốc FAIL vì chụp 08:10 ngoài ca chiều — Automation Issue.
- Evidence: projects/SmartAttend/results/recheck-satck54-gs-2026-12-21T09-28-29/evidence/SATCK_54/SATCK_54__history-times.png · SATCK_54__gs.png · SATCK_54__gs-class.png

## PASS
SATCK_01, SATCK_02, SATCK_03, SATCK_10, SATCK_11, SATCK_12, SATCK_21, SATCK_30, SATCK_31, SATCK_33, SATCK_34, SATCK_35, SATCK_40, SATCK_50, SATCK_52, SATCK_53, SATCK_53b, SATCK_54, SATCK_60, SATCK_61, SATCK_63, SATCK_64, SATCK_99

## Bảng kết quả
| ID | Status | Actual |
|---|---|---|
| SATCK_01 | PASS | TB QA-AUTOTEST-CK-TB-1797826087625 serial=CK7826087625 trên lưới trường 00000000; máy giả lập online=true; toast=Đã thêm thiết bị |
| SATCK_02 | PASS | ca QA-AUTOTEST-CK-CA-1797826087625 lưới=Trường học của Trang QA-AUTOTEST-CK-CA-1797826087625 Sáng Học sinh 08:00:00 08:15:00 10:30:00 11:00:00 Hoạt động ; ca sẵn có trước seed=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  // Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  // Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  |
| SATCK_03 | PASS | HS CKHS26087625 / QA-AUTOTEST-CK-HS-1797826087625 thuộc trường 00000000; toast=Đã thêm học sinh. Bấm Khai báo khuôn mặt trên dòng vừa tạo để gắn ảnh. |
| SATCK_10 | PASS | điểm danh giả lập OK pin=62623667193 giờ=08:05 vân tay; toast= |
| SATCK_11 | PASS | gán PIN 62623667193 → QA-AUTOTEST-CK-HS-1797826087625; toast=Đã gán PIN và ghi các lượt điểm danh chưa ánh xạ. |
| SATCK_12 | PASS | PIN 62625486640 hiện chưa ánh xạ sau punch; toast= |
| SATCK_13 | NOT TEST | đo lại satck13-gialap-user-2026-12-22T03-08-33: tạo user + vân tay trên giả lập, chấm, PIN lên web; dropdown gán trường 00000000 không hiện HS trường khác CKO08924277 |
| SATCK_20 | FAIL | vào 07:30 nhãn đo=đúng giờ kỳ vọng=ngoài ca; HS=CK26268038; pin=62626803862; hàng=CK26268038 QA-AUTOTEST-CK-HS-SATCK_20-1797826268038 QA-AUTOTEST-CK-CA-1797826087625 Sáng Đúng giờ Vào Vân tay Không xác định 21/12/2026 08:05:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK78; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  // Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  // Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  |
| SATCK_21 | PASS | vào 08:05 nhãn=đúng giờ (kỳ vọng đúng giờ); HS=CK26338865; pin=62633886584; hàng=CK26338865 QA-AUTOTEST-CK-HS-SATCK_21-1797826338865 QA-AUTOTEST-CK-CA-1797826087625 Sáng Đúng giờ Vào Vân tay Không xác định 21/12/2026 08:05:00 Lớp học của Trang Trường học của Tr; gsHas=false |
| SATCK_22 | FAIL | vào 08:20 nhãn đo=về sớm kỳ vọng=muộn; HS=CK26380634; pin=62638063433; hàng=CK26380634 QA-AUTOTEST-CK-HS-SATCK_22-1797826380634 QA-AUTOTEST-CK-CA-1797826087625 Sáng Về sớm Vào Vân tay Không xác định 21/12/2026 08:20:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7826; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  // Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  // Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  |
| SATCK_23 | FAIL | vào 07:59 nhãn đo=đúng giờ kỳ vọng=ngoài ca; HS=CK26420729; pin=62642072924; hàng=CK26420729 QA-AUTOTEST-CK-HS-SATCK_23-1797826420729 QA-AUTOTEST-CK-CA-1797826087625 Sáng Đúng giờ Vào Vân tay Không xác định 21/12/2026 08:05:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK78; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  // Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  // Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  |
| SATCK_24 | FAIL | vào 08:00 nhãn đo=về sớm kỳ vọng=đúng giờ; HS=CK26461046; pin=62646104651; hàng=CK26461046 QA-AUTOTEST-CK-HS-SATCK_24-1797826461046 QA-AUTOTEST-CK-CA-1797826087625 Sáng Về sớm Vào Vân tay Không xác định 21/12/2026 08:05:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7826; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  // Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  // Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  |
| SATCK_25 | FAIL | vào 08:14 nhãn đo=về sớm kỳ vọng=đúng giờ; HS=CK26534257; pin=62653425752; hàng=CK26534257 QA-AUTOTEST-CK-HS-SATCK_25-1797826534257 QA-AUTOTEST-CK-CA-1797826087625 Sáng Về sớm Vào Vân tay Không xác định 21/12/2026 08:14:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7826; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  // Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  // Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  |
| SATCK_26 | FAIL | vào 08:15 nhãn đo=về sớm kỳ vọng=muộn; HS=CK26574799; pin=62657479952; hàng=CK26574799 QA-AUTOTEST-CK-HS-SATCK_26-1797826574799 QA-AUTOTEST-CK-CA-1797826087625 Sáng Về sớm Vào Vân tay Không xác định 21/12/2026 08:15:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7826; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  // Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  // Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  |
| SATCK_27 | FAIL | vào 08:16 nhãn đo=về sớm kỳ vọng=muộn; HS=CK26646328; pin=62664632820; hàng=CK26646328 QA-AUTOTEST-CK-HS-SATCK_27-1797826646328 QA-AUTOTEST-CK-CA-1797826087625 Sáng Về sớm Vào Vân tay Không xác định 21/12/2026 08:16:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7826; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  // Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  // Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  |
| SATCK_30 | PASS | vào 08:05 kỳ vọng đúng giờ; ra 10:00 kỳ vọng về sớm; nhãn đọc=về sớm,đúng giờ; HS=CK26690226; hàng=CK26690226 QA-AUTOTEST-CK-HS-SATCK_30-1797826690226 QA-AUTOTEST-CK-CA-1797826087625 Sáng Về sớm Vào Vân tay Không xác định 21/12/2026 10:00:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7826087625 — // CK266902 |
| SATCK_31 | PASS | vào 08:05 kỳ vọng đúng giờ; ra 10:45 kỳ vọng đúng giờ; nhãn đọc=đúng giờ,đúng giờ; HS=CK26738585; hàng=CK26738585 QA-AUTOTEST-CK-HS-SATCK_31-1797826738585 QA-AUTOTEST-CK-CA-1797826087625 Sáng Đúng giờ Vào Vân tay Không xác định 21/12/2026 10:45:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7826087625 — // CK2673 |
| SATCK_32 | FAIL | nhãn đo=muộn,đúng giờ ; kỳ vọng vào=đúng giờ ra=ngoài ca; HS=CK26785873; hàng=CK26785873 QA-AUTOTEST-CK-HS-SATCK_32-1797826785873 Buổi sáng Sáng Muộn Vào Vân tay Không xác định 21/12/2026 11:15:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7826087625 — // CK26785873 QA-AUTOTEST-CK-HS-SATCK_32-1797826785873 ; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  // Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  // Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  |
| SATCK_33 | PASS | vào 08:05 kỳ vọng đúng giờ; ra 10:29 kỳ vọng về sớm; nhãn đọc=về sớm,đúng giờ; HS=CK26834467; hàng=CK26834467 QA-AUTOTEST-CK-HS-SATCK_33-1797826834467 QA-AUTOTEST-CK-CA-1797826087625 Sáng Về sớm Vào Vân tay Không xác định 21/12/2026 10:29:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7826087625 — // CK268344 |
| SATCK_34 | PASS | vào 08:05 kỳ vọng đúng giờ; ra 10:30 kỳ vọng đúng giờ; nhãn đọc=đúng giờ,đúng giờ; HS=CK26881009; hàng=CK26881009 QA-AUTOTEST-CK-HS-SATCK_34-1797826881009 QA-AUTOTEST-CK-CA-1797826087625 Sáng Đúng giờ Vào Vân tay Không xác định 21/12/2026 10:30:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7826087625 — // CK2688 |
| SATCK_35 | PASS | vào 08:05 kỳ vọng đúng giờ; ra 11:00 kỳ vọng đúng giờ; nhãn đọc=đúng giờ,đúng giờ; HS=CK26928588; hàng=CK26928588 QA-AUTOTEST-CK-HS-SATCK_35-1797826928588 QA-AUTOTEST-CK-CA-1797826087625 Sáng Đúng giờ Vào Vân tay Không xác định 21/12/2026 11:00:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7826087625 — // CK2692 |
| SATCK_36 | FAIL | không thấy bản ghi CK26976956 sau vào 08:05 + ra 11:01 |
| SATCK_40 | PASS | vào 08:05 kỳ vọng đúng giờ; ra 10:00 kỳ vọng về sớm; nhãn đọc=về sớm,đúng giờ; HS=CK27142315; hàng=CK27142315 QA-AUTOTEST-CK-HS-SATCK_40-1797827142315 QA-AUTOTEST-CK-CA-1797826087625 Sáng Về sớm Vào Vân tay Không xác định 21/12/2026 10:00:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7826087625 — // CK271423 |
| SATCK_41 | FAIL | nhãn đo=đúng giờ,đúng giờ,đúng giờ ; kỳ vọng vào=muộn ra=đúng giờ; HS=CK27193266; hàng=CK27193266 QA-AUTOTEST-CK-HS-SATCK_41-1797827193266 QA-AUTOTEST-CK-CA-1797826087625 Sáng Đúng giờ Vào Vân tay Không xác định 21/12/2026 10:45:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7826087625 — // CK27193266 QA-AUTOTEST-CK-; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  // Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  // Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  |
| SATCK_42 | FAIL | nhãn đo=về sớm,đúng giờ,muộn ; kỳ vọng vào=ngoài ca ra=ngoài ca; HS=CK27241126; hàng=CK27241126 QA-AUTOTEST-CK-HS-SATCK_42-1797827241126 Buổi sáng Sáng Về sớm Vào Vân tay Không xác định 21/12/2026 11:15:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7826087625 — // CK27241126 QA-AUTOTEST-CK-HS-SATCK_42-179782724112; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  // Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  // Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  |
| SATCK_50 | PASS | ≥2 bản ghi cùng HS CKHS26087625; n=2; pin=62623667193 |
| SATCK_51 | FAIL | vào 14:00 nhãn đo=muộn kỳ vọng=ngoài ca; HS=CK27313771; pin=62731377112; hàng=HS64872990CK27313771 QA-AUTOTEST-CK-HS-SATCK_51-1797827313771 Mới Buổi chiều Chiều Muộn Vào Vân tay Không xác định 21/12/2026 14:00:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7826087625 —; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  // Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  // Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  |
| SATCK_52 | PASS | QA chốt D-10: máy trường khác không công nhận HS chưa gán. Lịch sử Trang không thêm 09:05; lịch sử Trường 1 không có HS Trang |
| SATCK_53 | PASS | không ghi nhận thành công; toast=MyApplication Máy SenseFace Điểm danh tự động Kịch bản cả ngày Đăng xuất Máy SenseFace CK7826087625 QA-AUTOTEST-CK-TB-1797826087625 CK7826087625 · SenseFace 4A ; pin=62735827366 |
| SATCK_53b | PASS | PIN rỗng bị chặn/không thành công; toast=MyApplication Máy SenseFace Điểm danh tự động Kịch bản cả ngày Đăng xuất Máy SenseFace CK7826087625 QA-AUTOTEST-CK-TB-1797826087625 CK7826087625 · SenseFace 4A · FW ZAM70-NF43VD-Ve |
| SATCK_54 | PASS | QA chốt 22/12 D-09: giám sát chỉ check vào/vắng. Recheck 21/12: lịch sử CK45620281 13:35 Đúng giờ; Lớp 12D2 có mặt 1/1. Lượt gốc FAIL vì chụp ngoài ca. |
| SATCK_60 | PASS | Ca-A QA-AUTOTEST-CK-CA-A-1797826087625 + Ca-B QA-AUTOTEST-CK-CA-B-1797826087625 đều trên lưới |
| SATCK_61 | PASS | sàn: có bản ghi, nhãn=muộn ∈ D-08; observation ca gắn trên UI=CK27477906 QA-AUTOTEST-CK-HS-SATCK_61-1797827477906 QA-AUTOTEST-CK-CA-B-1797826087625 Sáng Muộn Vào Vân tay Không xác định 21/12/2026 10:30:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7826; HS=CK27477906 |
| SATCK_62 | FAIL | 09:00 nhãn đo=về sớm kỳ vọng=muộn; hàng=CK27548363 QA-AUTOTEST-CK-HS-SATCK_62-1797827548363 QA-AUTOTEST-CK-CA-1797826087625 Sáng Về sớm Vào Vân tay Không xác định 21/12/2026 09:00:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7826; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  // Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  // Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  |
| SATCK_63 | PASS | 11:30 nhãn=muộn; HS=CK27592548; hàng=CK27592548 QA-AUTOTEST-CK-HS-SATCK_63-1797827592548 QA-AUTOTEST-CK-CA-B-1797826087625 Sáng Muộn Vào Vân tay Không xác định 21/12/2026 11:30:00 Lớp học của Trang Trường học của Trang Trường học của Tra |
| SATCK_64 | PASS | hai ca trùng khung đều lưu được: QA-AUTOTEST-CK-DUP-1-1797826087625 + QA-AUTOTEST-CK-DUP-2-1797826087625 |
| SATCK_99 | PASS | đã dọn HS/ca/TB/máy QA-AUTOTEST-CK; remain=0; chi tiết={"hs":{"deleted":23,"remain":0},"ca":{"deleted":5,"remain":0},"tb":{"deleted":1,"remain":0},"unmap":{"deleted":0,"remain":0},"machines":{"deleted":1,"remain":false}} |

## Dọn dẹp
- {"hs":{"deleted":23,"remain":0},"ca":{"deleted":5,"remain":0},"tb":{"deleted":1,"remain":0},"unmap":{"deleted":0,"remain":0},"machines":{"deleted":1,"remain":false}}