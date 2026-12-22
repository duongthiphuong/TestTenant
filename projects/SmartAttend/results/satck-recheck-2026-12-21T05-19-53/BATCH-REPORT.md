# Báo cáo kiểm thử — SmartAttend SATCK recheck FAIL (khung giờ khác)

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson + https://qc-gialap.ddns.net/Terminals`
- **Commit:** `d5d0c2f` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-21T05:43:30.215Z
- **Tài khoản:** adm***
- **Run ID:** `satck-recheck-2026-12-21T05-19-53`
- **Ghi chú:** SATCK recheck FAIL · khung 19:00–22:00 không chồng ca sẵn có · alias terminal_sim_A · trường 00000000

- **Tiến độ:** 21/21 · PASS 13 · FAIL 8 · BLOCKED 0 · NOT TEST 0
- **Cổng dụng cụ đo:** ĐẠT — self-test 29/29
- **Cổng môi trường:** ĐẠT
- **Ghi chú đo:** giả lập chỉ nhận PIN chữ số. Recheck dùng seed 19:00/19:15/21:30/22:00; map PIN lúc 19:05; đọc hàng lịch sử theo đúng giờ punch. Ca sẵn có trường giữ nguyên.
- **Ca sẵn có trường Trang trước seed:** Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  || Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  || Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động 

## FAIL
### SATCK_22
- vào 19:20 nhãn đo=về sớm kỳ vọng=muộn; ca=seed; HS=CK30594489; pin=63059448918; hàng=CK30594489 QA-AUTOTEST-CK-HS-SATCK_22-1797830594489 Mới QA-AUTOTEST-CK-CA-1797830393055 Sáng Về sớm Vào Vân tay Không xác định 21/12/2026 19:20:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  || Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  || Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động 
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-recheck-2026-12-21T05-19-53\evidence\SATCK_22\SATCK_22__history.png · C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-recheck-2026-12-21T05-19-53\evidence\SATCK_22\SATCK_22__giam-sat.png

### SATCK_25
- vào 19:14 nhãn đo=về sớm kỳ vọng=đúng giờ; ca=seed; HS=CK30720978; pin=63072097898; hàng=CK30720978 QA-AUTOTEST-CK-HS-SATCK_25-1797830720978 Mới QA-AUTOTEST-CK-CA-1797830393055 Sáng Về sớm Vào Vân tay Không xác định 21/12/2026 19:14:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  || Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  || Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động 
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-recheck-2026-12-21T05-19-53\evidence\SATCK_25\SATCK_25__history.png · C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-recheck-2026-12-21T05-19-53\evidence\SATCK_25\SATCK_25__giam-sat.png

### SATCK_26
- vào 19:15 nhãn đo=về sớm kỳ vọng=muộn; ca=seed; HS=CK30768006; pin=63076800613; hàng=CK30768006 QA-AUTOTEST-CK-HS-SATCK_26-1797830768006 Mới QA-AUTOTEST-CK-CA-1797830393055 Sáng Về sớm Vào Vân tay Không xác định 21/12/2026 19:15:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  || Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  || Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động 
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-recheck-2026-12-21T05-19-53\evidence\SATCK_26\SATCK_26__history.png · C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-recheck-2026-12-21T05-19-53\evidence\SATCK_26\SATCK_26__giam-sat.png

### SATCK_27
- vào 19:16 nhãn đo=về sớm kỳ vọng=muộn; ca=seed; HS=CK30808296; pin=63080829610; hàng=CK30808296 QA-AUTOTEST-CK-HS-SATCK_27-1797830808296 Mới QA-AUTOTEST-CK-CA-1797830393055 Sáng Về sớm Vào Vân tay Không xác định 21/12/2026 19:16:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  || Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  || Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động 
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-recheck-2026-12-21T05-19-53\evidence\SATCK_27\SATCK_27__history.png · C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-recheck-2026-12-21T05-19-53\evidence\SATCK_27\SATCK_27__giam-sat.png

### SATCK_41
- nhãn đo=đúng giờ,đúng giờ ; kỳ vọng vào=muộn ra=đúng giờ; ca vào=seed ra=seed; HS=CK31022322; hàng=CK31022322 QA-AUTOTEST-CK-HS-SATCK_41-1797831022322 Mới QA-AUTOTEST-CK-CA-1797830393055 Sáng Đúng giờ Vào Vân tay Không xác định 21/12/2026 21:45:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7830393055 — || CK31022322 QA-AUTOTEST; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  || Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  || Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động 
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-recheck-2026-12-21T05-19-53\evidence\SATCK_41\SATCK_41__history.png

### SATCK_42
- không thấy bản ghi CK31067794 sau vào 18:30 + ra 22:15
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-recheck-2026-12-21T05-19-53\evidence\SATCK_42\SATCK_42__history.png

### SATCK_54
- lịch sử nhãn=đúng giờ ca=seed hàng=CK31276801 QA-AUTOTEST-CK-HS-SATCK_54-1797831276801 Mới QA-AUTOTEST-CK-CA-1797830393055 Sáng Đúng giờ Vào Vân tay Không xác định 21/12/2026 19:05:00 Lớp học của Trang Trường học của Trang Trường học c; gsHas=false; kỳ vọng đúng giờ + khớp 2 màn
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-recheck-2026-12-21T05-19-53\evidence\SATCK_54\SATCK_54__history.png · C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-recheck-2026-12-21T05-19-53\evidence\SATCK_54\SATCK_54__gs.png

### SATCK_62
- 20:00 nhãn đo=(không đọc) kỳ vọng=muộn; ca=(không đọc được ca); hàng=; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  || Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  || Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động 
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satck-recheck-2026-12-21T05-19-53\evidence\SATCK_62\SATCK_62__history.png

## BLOCKED
(không)

## NOT TEST
(không)

## PASS
SATCK_01, SATCK_02, SATCK_03, SATCK_10, SATCK_11, SATCK_20, SATCK_23, SATCK_24, SATCK_32, SATCK_36, SATCK_51, SATCK_60, SATCK_99

## Bảng kết quả
| ID | Status | Actual |
|---|---|---|
| SATCK_01 | PASS | TB QA-AUTOTEST-CK-TB-1797830393055 serial=CK7830393055 trên lưới trường 00000000; máy giả lập online=true; toast=Đã thêm thiết bị |
| SATCK_02 | PASS | ca QA-AUTOTEST-CK-CA-1797830393055 lưới=Trường học của Trang QA-AUTOTEST-CK-CA-1797830393055 Sáng Học sinh 19:00:00 19:15:00 21:30:00 22:00:00 Hoạt động ; ca sẵn có trước seed=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  // Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  // Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  |
| SATCK_03 | PASS | HS CKHS30393055 / QA-AUTOTEST-CK-HS-1797830393055 thuộc trường 00000000; toast=Đã thêm học sinh. Bấm Khai báo khuôn mặt trên dòng vừa tạo để gắn ảnh. |
| SATCK_10 | PASS | điểm danh giả lập OK pin=63053568525 giờ=19:05 vân tay; toast= |
| SATCK_11 | PASS | gán PIN 63053568525 → QA-AUTOTEST-CK-HS-1797830393055; toast=Đã gán PIN và ghi các lượt điểm danh chưa ánh xạ. |
| SATCK_20 | PASS | vào 18:30 nhãn=ngoài ca (kỳ vọng ngoài ca); ca=(không đọc được ca); HS=CK30553397; pin=63055339767; hàng=CK30553397 QA-AUTOTEST-CK-HS-SATCK_20-1797830553397 Mới Không xác định Không xác định Ngoài ca Vào Vân tay Không xác định 21/12/2026 18:30:00 Lớp học của Trang Trường học của Trang; gsHas=false |
| SATCK_22 | FAIL | vào 19:20 nhãn đo=về sớm kỳ vọng=muộn; ca=seed; HS=CK30594489; pin=63059448918; hàng=CK30594489 QA-AUTOTEST-CK-HS-SATCK_22-1797830594489 Mới QA-AUTOTEST-CK-CA-1797830393055 Sáng Về sớm Vào Vân tay Không xác định 21/12/2026 19:20:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  // Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  // Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  |
| SATCK_23 | PASS | vào 18:59 nhãn=ngoài ca (kỳ vọng ngoài ca); ca=(không đọc được ca); HS=CK30637134; pin=63063713439; hàng=CK30637134 QA-AUTOTEST-CK-HS-SATCK_23-1797830637134 Mới Không xác định Không xác định Ngoài ca Vào Vân tay Không xác định 21/12/2026 18:59:00 Lớp học của Trang Trường học của Trang; gsHas=false |
| SATCK_24 | PASS | vào 19:00 nhãn=đúng giờ (kỳ vọng đúng giờ); ca=seed; HS=CK30679440; pin=63067944093; hàng=CK30679440 QA-AUTOTEST-CK-HS-SATCK_24-1797830679440 Mới QA-AUTOTEST-CK-CA-1797830393055 Sáng Đúng giờ Vào Vân tay Không xác định 21/12/2026 19:00:00 Lớp học của Trang Trường học củ; gsHas=false |
| SATCK_25 | FAIL | vào 19:14 nhãn đo=về sớm kỳ vọng=đúng giờ; ca=seed; HS=CK30720978; pin=63072097898; hàng=CK30720978 QA-AUTOTEST-CK-HS-SATCK_25-1797830720978 Mới QA-AUTOTEST-CK-CA-1797830393055 Sáng Về sớm Vào Vân tay Không xác định 21/12/2026 19:14:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  // Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  // Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  |
| SATCK_26 | FAIL | vào 19:15 nhãn đo=về sớm kỳ vọng=muộn; ca=seed; HS=CK30768006; pin=63076800613; hàng=CK30768006 QA-AUTOTEST-CK-HS-SATCK_26-1797830768006 Mới QA-AUTOTEST-CK-CA-1797830393055 Sáng Về sớm Vào Vân tay Không xác định 21/12/2026 19:15:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  // Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  // Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  |
| SATCK_27 | FAIL | vào 19:16 nhãn đo=về sớm kỳ vọng=muộn; ca=seed; HS=CK30808296; pin=63080829610; hàng=CK30808296 QA-AUTOTEST-CK-HS-SATCK_27-1797830808296 Mới QA-AUTOTEST-CK-CA-1797830393055 Sáng Về sớm Vào Vân tay Không xác định 21/12/2026 19:16:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  // Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  // Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  |
| SATCK_32 | PASS | vào 19:05 kỳ vọng đúng giờ; ra 22:15 kỳ vọng ngoài ca; nhãn đọc=đúng giờ,ngoài ca; ca vào=seed ra=(không đọc được ca); HS=CK30883837; hàng=CK30883837 QA-AUTOTEST-CK-HS-SATCK_32-1797830883837 Mới Không xác định Không xác định Ngoài ca Vào Vân tay Không xác định 21/12/2026 22:15:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7830393055 — // CK3088383 |
| SATCK_36 | PASS | vào 19:05 kỳ vọng đúng giờ; ra 22:01 kỳ vọng ngoài ca; nhãn đọc=đúng giờ,ngoài ca; ca vào=seed ra=(không đọc được ca); HS=CK30976196; hàng=CK30976196 QA-AUTOTEST-CK-HS-SATCK_36-1797830976196 Mới Không xác định Không xác định Ngoài ca Vào Vân tay Không xác định 21/12/2026 22:01:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7830393055 — // CK3097619 |
| SATCK_41 | FAIL | nhãn đo=đúng giờ,đúng giờ ; kỳ vọng vào=muộn ra=đúng giờ; ca vào=seed ra=seed; HS=CK31022322; hàng=CK31022322 QA-AUTOTEST-CK-HS-SATCK_41-1797831022322 Mới QA-AUTOTEST-CK-CA-1797830393055 Sáng Đúng giờ Vào Vân tay Không xác định 21/12/2026 21:45:00 Lớp học của Trang Trường học của Trang Trường học của Trang - ZKTeco - CK7830393055 — // CK31022322 QA-AUTOTEST; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  // Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  // Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  |
| SATCK_42 | FAIL | không thấy bản ghi CK31067794 sau vào 18:30 + ra 22:15 |
| SATCK_51 | PASS | vào 22:30 nhãn=ngoài ca (kỳ vọng ngoài ca); ca=(không đọc được ca); HS=CK31234692; pin=63123469263; hàng=CK31234692 QA-AUTOTEST-CK-HS-SATCK_51-1797831234692 Mới Không xác định Không xác định Ngoài ca Vào Vân tay Không xác định 21/12/2026 22:30:00 Lớp học của Trang Trường học của Trang; gsHas=false |
| SATCK_54 | FAIL | lịch sử nhãn=đúng giờ ca=seed hàng=CK31276801 QA-AUTOTEST-CK-HS-SATCK_54-1797831276801 Mới QA-AUTOTEST-CK-CA-1797830393055 Sáng Đúng giờ Vào Vân tay Không xác định 21/12/2026 19:05:00 Lớp học của Trang Trường học của Trang Trường học c; gsHas=false; kỳ vọng đúng giờ + khớp 2 màn |
| SATCK_60 | PASS | Ca-A QA-AUTOTEST-CK-CA-A-1797830393055 + Ca-B QA-AUTOTEST-CK-CA-B-1797830393055 đều trên lưới |
| SATCK_62 | FAIL | 20:00 nhãn đo=(không đọc) kỳ vọng=muộn; ca=(không đọc được ca); hàng=; ca sẵn có=Trường học của Trang Buổi chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  // Trường học của Trang Buổi sáng Sáng Học sinh 07:00:00 07:15:00 11:30:00 12:00:00 Hoạt động  // Trường học của Trang chiều Chiều Học sinh 13:30:00 13:45:00 17:30:00 18:00:00 Hoạt động  |
| SATCK_99 | PASS | đã dọn HS/ca/TB/máy QA-AUTOTEST-CK; remain=0; chi tiết={"hs":{"deleted":16,"remain":0},"ca":{"deleted":3,"remain":0},"tb":{"deleted":1,"remain":0},"unmap":{"deleted":0,"remain":0},"machines":{"deleted":1,"remain":false}} |

## Dọn dẹp
- {"hs":{"deleted":16,"remain":0},"ca":{"deleted":3,"remain":0},"tb":{"deleted":1,"remain":0},"unmap":{"deleted":0,"remain":0},"machines":{"deleted":1,"remain":false}}