# Verify RFT — 2026-11-26T11:00:24.7059081+07:00



## #8362 witness PH_92 + PH_95 #1
```
CMD: node --use-system-ca projects/HKG/run-w1-p2-ph.js
HKG_PH_92 PASS | PDF làm sơ đồ: xem trước=0 · thông báo=[]
HKG_PH_95 FAIL | ảnh 0 byte (EXP: báo «<Tên> không hợp lệ! Không thể tải lên»): xem trước=0 · thông báo=[]
TỔNG {"PASS":1,"FAIL":1}
C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\results\w1-p2-ph-2026-11-26T04-00-25

```
exit=0 elapsed_s=34


## #8424 early-email #1
```
CMD: node --use-system-ca projects/HKG/probe-8424-email-early.cjs
{
  "out": "C:\\Users\\PCTEST\\Downloads\\TestTenant\\projects\\HKG\\results\\probe-8424-email-2026-11-26T04-01-04",
  "verdict": "PASS",
  "emailTitleError": false,
  "msgs": [],
  "toggled": true,
  "nearText": "Gửi Email thông báo Tự động gửi email đến người tham dự khi phiên họp được công bố"
}

```
exit=0 elapsed_s=16


## #8424 early-email #2
```
CMD: node --use-system-ca projects/HKG/probe-8424-email-early.cjs
{
  "out": "C:\\Users\\PCTEST\\Downloads\\TestTenant\\projects\\HKG\\results\\probe-8424-email-2026-11-26T04-01-21",
  "verdict": "PASS",
  "emailTitleError": false,
  "msgs": [],
  "toggled": true,
  "nearText": "Gửi Email thông báo Tự động gửi email đến người tham dự khi phiên họp được công bố"
}

```
exit=0 elapsed_s=16


## #8424 early-email #3
```
CMD: node --use-system-ca projects/HKG/probe-8424-email-early.cjs
{
  "out": "C:\\Users\\PCTEST\\Downloads\\TestTenant\\projects\\HKG\\results\\probe-8424-email-2026-11-26T04-01-37",
  "verdict": "PASS",
  "emailTitleError": false,
  "msgs": [],
  "toggled": true,
  "nearText": "Gửi Email thông báo Tự động gửi email đến người tham dự khi phiên họp được công bố"
}

```
exit=0 elapsed_s=16


## #8353 TLC_18 #1
```
CMD: node --use-system-ca projects/HKG/_recheck-tlc18.cjs
{
  "fingerprint": {
    "url": "https://imeeting.ddns.net",
    "case": "HKG_TLC_18",
    "ado": 8353,
    "time": "2026-11-26T04:03:04.164Z"
  },
  "expected": "Thêm nhóm → Đóng → hộp hỏi hủy thay đổi → Xác nhận → mở lại không còn nhóm mới",
  "clickedPlus": true,
  "hasConfirm": true,
  "confirmText": "Bỏ thay đổi chưa lưu? Bạn có thay đổi chưa lưu. Bạn có chắc chắn muốn đóng và bỏ các thay đổi? Ở lại Bỏ thay đổi",
  "stillHasAfterConfirm": false,
  "verdict": "PASS"
}

```
exit=0 elapsed_s=67


## #8353 TLC_18 #2
```
CMD: node --use-system-ca projects/HKG/_recheck-tlc18.cjs
{
  "fingerprint": {
    "url": "https://imeeting.ddns.net",
    "case": "HKG_TLC_18",
    "ado": 8353,
    "time": "2026-11-26T04:04:10.571Z"
  },
  "expected": "Thêm nhóm → Đóng → hộp hỏi hủy thay đổi → Xác nhận → mở lại không còn nhóm mới",
  "clickedPlus": true,
  "hasConfirm": true,
  "confirmText": "Bỏ thay đổi chưa lưu? Bạn có thay đổi chưa lưu. Bạn có chắc chắn muốn đóng và bỏ các thay đổi? Ở lại Bỏ thay đổi",
  "stillHasAfterConfirm": false,
  "verdict": "PASS"
}

```
exit=0 elapsed_s=66


## #8353 TLC_18 #3
```
CMD: node --use-system-ca projects/HKG/_recheck-tlc18.cjs
{
  "fingerprint": {
    "url": "https://imeeting.ddns.net",
    "case": "HKG_TLC_18",
    "ado": 8353,
    "time": "2026-11-26T04:05:16.162Z"
  },
  "expected": "Thêm nhóm → Đóng → hộp hỏi hủy thay đổi → Xác nhận → mở lại không còn nhóm mới",
  "clickedPlus": true,
  "hasConfirm": true,
  "confirmText": "Bỏ thay đổi chưa lưu? Bạn có thay đổi chưa lưu. Bạn có chắc chắn muốn đóng và bỏ các thay đổi? Ở lại Bỏ thay đổi",
  "stillHasAfterConfirm": false,
  "verdict": "PASS"
}

```
exit=0 elapsed_s=66


## #8348 PLQ_86 #1
```
CMD: node --use-system-ca projects/HKG/_run-w5-ids.js HKG_PLQ_86
▶ HKG_PLQ_86
HKG_PLQ_86 PASS 
C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\results\w5-ids-2026-11-26T04-05-26
┌─────────┬──────────────┬─────────┬───────┐
│ (index) │ id           │ verdict │ cause │
├─────────┼──────────────┼─────────┼───────┤
│ 0       │ 'HKG_PLQ_86' │ 'PASS'  │ ''    │
└─────────┴──────────────┴─────────┴───────┘

```
exit=0 elapsed_s=79


## #8348 PLQ_86 #2
```
CMD: node --use-system-ca projects/HKG/_run-w5-ids.js HKG_PLQ_86
▶ HKG_PLQ_86
HKG_PLQ_86 PASS 
C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\results\w5-ids-2026-11-26T04-06-45
┌─────────┬──────────────┬─────────┬───────┐
│ (index) │ id           │ verdict │ cause │
├─────────┼──────────────┼─────────┼───────┤
│ 0       │ 'HKG_PLQ_86' │ 'PASS'  │ ''    │
└─────────┴──────────────┴─────────┴───────┘

```
exit=0 elapsed_s=82


## #8348 PLQ_86 #3
```
CMD: node --use-system-ca projects/HKG/_run-w5-ids.js HKG_PLQ_86
▶ HKG_PLQ_86
HKG_PLQ_86 PASS 
C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\results\w5-ids-2026-11-26T04-08-07
┌─────────┬──────────────┬─────────┬───────┐
│ (index) │ id           │ verdict │ cause │
├─────────┼──────────────┼─────────┼───────┤
│ 0       │ 'HKG_PLQ_86' │ 'PASS'  │ ''    │
└─────────┴──────────────┴─────────┴───────┘

```
exit=0 elapsed_s=78


## #8392 DHP_81+79+87+93 (lần 1)
```
CMD: ONLY=HKG_DHP_81,HKG_DHP_79,HKG_DHP_87,HKG_DHP_93 GROUP=T2 node --use-system-ca projects/HKG/run-wave3-dh-team.js
Đơn vị cấu hình 00003.00001.00003 không còn; seed dùng 00001
  [DH_T2P] chờ 494s tới giờ bắt đầu
  lỗi nhóm HKG_DHP_79 Cannot read properties of null (reading 'tong')
[BLOCKED] HKG_DHP_79 — Lỗi chạy: Cannot read properties of null (reading 'tong')
[BLOCKED] HKG_DHP_81 — Lỗi chạy: Cannot read properties of null (reading 'tong')
[BLOCKED] HKG_DHP_87 — Lỗi chạy: Cannot read properties of null (reading 'tong')
[BLOCKED] HKG_DHP_93 — Lỗi chạy: Cannot read properties of null (reading 'tong')
C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\results\wave3-dh-team-rerun-2026-11-26T04-15-58
┌─────────┬──────────────┬───────────┬────────┐
│ (index) │ id           │ status    │ cause  │
├─────────┼──────────────┼───────────┼────────┤
│ 0       │ 'HKG_DHP_79' │ 'BLOCKED' │ 'TOOL' │
│ 1       │ 'HKG_DHP_81' │ 'BLOCKED' │ 'TOOL' │
│ 2       │ 'HKG_DHP_87' │ 'BLOCKED' │ 'TOOL' │
│ 3       │ 'HKG_DHP_93' │ 'BLOCKED' │ 'TOOL' │
└─────────┴──────────────┴───────────┴────────┘
[{"title":"QA-AUTOTEST DH_T2P <RUN_ID>","steps":["deletes:403","cancel:200","deletes:204"],"left":0,"verdict":"sạch"},{"sweepSauCung":0}]

```
exit=0 elapsed_s=658


## #8392 DHP_81+79+87+93 (lần 2 — counters null-safe)
```
CMD: ONLY=HKG_DHP_81,HKG_DHP_79,HKG_DHP_87,HKG_DHP_93 GROUP=T2 node --use-system-ca projects/HKG/run-wave3-dh-team.js
Đơn vị cấu hình 00003.00001.00003 không còn; seed dùng 00001
  [DH_T2P] chờ 498s tới giờ bắt đầu
[PASS] HKG_DHP_81 — Popup thêm: chọn người rồi Hủy → không thêm
[FAIL] HKG_DHP_79 — Lệch: chonDuoc,tongTang,chuaDiemDanh,nguoiMoiCoLich
[FAIL] HKG_DHP_87 — Lệch: chonHai,tongTang2
[FAIL] HKG_DHP_93 — Lệch: chonDuoc,coLaiDong,coLaiLich
C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\results\wave3-dh-team-rerun-2026-11-26T04-31-32
┌─────────┬──────────────┬────────┬───────┐
│ (index) │ id           │ status │ cause │
├─────────┼──────────────┼────────┼───────┤
│ 0       │ 'HKG_DHP_81' │ 'PASS' │ ''    │
│ 1       │ 'HKG_DHP_79' │ 'FAIL' │ ''    │
│ 2       │ 'HKG_DHP_87' │ 'FAIL' │ ''    │
│ 3       │ 'HKG_DHP_93' │ 'FAIL' │ ''    │
└─────────┴──────────────┴────────┴───────┘
[{"title":"QA-AUTOTEST DH_T2P <RUN_ID>","steps":["deletes:403","cancel:200","deletes:204"],"left":0,"verdict":"sạch"},{"sweepSauCung":0}]

```
exit=0 elapsed_s=964


## #8392 DHP_81+79+87+93 (lần 3 — picker UI mới)
```

## #8392 DHP_81+79+87+93 (lần 3 — picker UI mới)
```
CMD: ONLY=HKG_DHP_81,HKG_DHP_79,HKG_DHP_87,HKG_DHP_93 GROUP=T2 (picker drawer)
Đơn vị cấu hình 00003.00001.00003 không còn; seed dùng 00001
  [DH_T2P] chờ 497s tới giờ bắt đầu
[PASS] HKG_DHP_81 — Popup thêm: chọn người rồi Hủy → không thêm
[PASS] HKG_DHP_79 — Thêm thành phần vào phiên: chọn nguoi_duyet_tl → Lưu → thành công, người mới có lịch
[PASS] HKG_DHP_87 — Popup thêm: chọn nhiều người → Lưu → thêm cả hai
[PASS] HKG_DHP_93 — Thêm lại thành phần vừa xóa → thêm được, có lại lịch
C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\results\wave3-dh-team-rerun-2026-11-26T05-04-01
┌─────────┬──────────────┬────────┬───────┐
│ (index) │ id           │ status │ cause │
├─────────┼──────────────┼────────┼───────┤
│ 0       │ 'HKG_DHP_81' │ 'PASS' │ ''    │
│ 1       │ 'HKG_DHP_79' │ 'PASS' │ ''    │
│ 2       │ 'HKG_DHP_87' │ 'PASS' │ ''    │
│ 3       │ 'HKG_DHP_93' │ 'PASS' │ ''    │
└─────────┴──────────────┴────────┴───────┘
[{"title":"QA-AUTOTEST DH_T2P <RUN_ID>","steps":["deletes:403","cancel:200","deletes:204"],"left":0,"verdict":"sạch"},{"sweepSauCung":0}]

```
exit=0 elapsed_s=775

CMD: ONLY=HKG_DHP_81,HKG_DHP_79,HKG_DHP_87,HKG_DHP_93 GROUP=T2 (picker drawer)
Đơn vị cấu hình 00003.00001.00003 không còn; seed dùng 00001
  [DH_T2P] chờ 498s tới giờ bắt đầu
[PASS] HKG_DHP_81 — Popup thêm: chọn người rồi Hủy → không thêm
[PASS] HKG_DHP_79 — Thêm thành phần vào phiên: chọn nguoi_duyet_tl → Lưu → thành công, người mới có lịch
[PASS] HKG_DHP_87 — Popup thêm: chọn nhiều người → Lưu → thêm cả hai
[PASS] HKG_DHP_93 — Thêm lại thành phần vừa xóa → thêm được, có lại lịch
C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\results\wave3-dh-team-rerun-2026-11-26T05-13-10
┌─────────┬──────────────┬────────┬───────┐
│ (index) │ id           │ status │ cause │
├─────────┼──────────────┼────────┼───────┤
│ 0       │ 'HKG_DHP_81' │ 'PASS' │ ''    │
│ 1       │ 'HKG_DHP_79' │ 'PASS' │ ''    │
│ 2       │ 'HKG_DHP_87' │ 'PASS' │ ''    │
│ 3       │ 'HKG_DHP_93' │ 'PASS' │ ''    │
└─────────┴──────────────┴────────┴───────┘
[{"title":"QA-AUTOTEST DH_T2P <RUN_ID>","steps":["deletes:403","cancel:200","deletes:204"],"left":0,"verdict":"sạch"},{"sweepSauCung":0}]

```
exit=0 elapsed_s=778


## #8392 DHP (lần 4)
```
CMD: ONLY=81,79,87,93 GROUP=T2
Đơn vị cấu hình 00003.00001.00003 không còn; seed dùng 00001
  [DH_T2P] chờ 496s tới giờ bắt đầu
[PASS] HKG_DHP_81 — Popup thêm: chọn người rồi Hủy → không thêm
[PASS] HKG_DHP_79 — Thêm thành phần vào phiên: chọn nguoi_duyet_tl → Lưu → thành công, người mới có lịch
[PASS] HKG_DHP_87 — Popup thêm: chọn nhiều người → Lưu → thêm cả hai
[PASS] HKG_DHP_93 — Thêm lại thành phần vừa xóa → thêm được, có lại lịch
C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\results\wave3-dh-team-rerun-2026-11-26T05-26-28
┌─────────┬──────────────┬────────┬───────┐
│ (index) │ id           │ status │ cause │
├─────────┼──────────────┼────────┼───────┤
│ 0       │ 'HKG_DHP_81' │ 'PASS' │ ''    │
│ 1       │ 'HKG_DHP_79' │ 'PASS' │ ''    │
│ 2       │ 'HKG_DHP_87' │ 'PASS' │ ''    │
│ 3       │ 'HKG_DHP_93' │ 'PASS' │ ''    │
└─────────┴──────────────┴────────┴───────┘
[{"title":"QA-AUTOTEST DH_T2P <RUN_ID>","steps":["deletes:403","cancel:200","deletes:204"],"left":0,"verdict":"sạch"},{"sweepSauCung":0}]

```
exit=0 elapsed_s=774


## #8392 DHP (lần 5)
```
CMD: ONLY=81,79,87,93 GROUP=T2
Đơn vị cấu hình 00003.00001.00003 không còn; seed dùng 00001
  [DH_T2P] chờ 499s tới giờ bắt đầu
[PASS] HKG_DHP_81 — Popup thêm: chọn người rồi Hủy → không thêm
[PASS] HKG_DHP_79 — Thêm thành phần vào phiên: chọn nguoi_duyet_tl → Lưu → thành công, người mới có lịch
[PASS] HKG_DHP_87 — Popup thêm: chọn nhiều người → Lưu → thêm cả hai
[PASS] HKG_DHP_93 — Thêm lại thành phần vừa xóa → thêm được, có lại lịch
C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\results\wave3-dh-team-rerun-2026-11-26T05-39-22
┌─────────┬──────────────┬────────┬───────┐
│ (index) │ id           │ status │ cause │
├─────────┼──────────────┼────────┼───────┤
│ 0       │ 'HKG_DHP_81' │ 'PASS' │ ''    │
│ 1       │ 'HKG_DHP_79' │ 'PASS' │ ''    │
│ 2       │ 'HKG_DHP_87' │ 'PASS' │ ''    │
│ 3       │ 'HKG_DHP_93' │ 'PASS' │ ''    │
└─────────┴──────────────┴────────┴───────┘
[{"title":"QA-AUTOTEST DH_T2P <RUN_ID>","steps":["deletes:403","cancel:200","deletes:204"],"left":0,"verdict":"sạch"},{"sweepSauCung":0}]

```
exit=0 elapsed_s=772

