# Tái hiện: Nghỉ phép trùng ngày + Ngày nghỉ Toàn Sở

- Alias: admin_A
- OUT: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\repro-np-toanso-2026-12-16T09-24-55

## A · Nghỉ phép trùng khoảng
- Scope: QA-AUTOTEST-TRUONG-1797394501960 QA-AUTOTEST-TRUONG-1797394501960
- Lần 1 toast: Đã ghi nhận nghỉ phép · val: (không)
- Lần 2 (trùng) toast: (không) · val: (không) · modalStill=true
- Có phản hồi UI lần 2: **false**
- blockedSilent: **true**
- 403 POST https://attendance-api.ddns.net/api/app/student-leave
  - res: {"error":{"code":"Attendance:LeaveOverlap","message":"Học sinh đã có đơn nghỉ trùng khoảng thời gian này.","details":null,"data":{},"validationErrors":null}}

## B · Ngày nghỉ Toàn Sở
- has403: **false**
- toast: (không)
- 200 POST https://attendance-api.ddns.net/api/app/school-calendar/holiday
  - req: {"schoolId":null,"fromDate":"2026-12-11","toDate":"2026-12-13","session":0,"name":"QA-AUTOTEST-TOANSO-1797413132876"}
  - res: {"schoolId":null,"schoolName":"","fromDate":"2026-12-11T00:00:00Z","toDate":"2026-12-13T00:00:00Z","session":0,"name":"QA-AUTOTEST-TOANSO-1797413132876","alreadySent":0,"id":"3a259
- 200 GET https://attendance-api.ddns.net/api/app/school-calendar/holidays
  - req: 
  - res: {"items":[{"schoolId":null,"schoolName":"Toàn Sở","fromDate":"2026-12-11T07:00:00+07:00","toDate":"2026-12-13T07:00:00+07:00","session":0,"name":"QA-AUTOTEST-TOANSO-1797413132876",