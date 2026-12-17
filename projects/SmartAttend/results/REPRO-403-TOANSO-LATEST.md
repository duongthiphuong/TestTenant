# Tái hiện 403 — Toàn sở / Tất cả

- Topbar: **Tất cả các trường (10) Tất cả các trường (10)**
- Phạm vi form opts: ["Một trường","Toàn Sở"]
- Phạm vi đã chọn: **Toàn Sở**
- has403: **false**
- toast: (không)
- validation: (không)

## Network liên quan
- 200 POST https://attendance-api.ddns.net/api/app/school-calendar/holiday
  - req: `{"schoolId":null,"fromDate":"2026-12-06","toDate":"2026-12-09","session":0,"name":"QA-AUTOTEST-TOANSO-1797408196283"}`
  - res: `{"schoolId":null,"schoolName":"","fromDate":"2026-12-06T00:00:00Z","toDate":"2026-12-09T00:00:00Z","session":0,"name":"QA-AUTOTEST-TOANSO-1797408196283","alreadySent":0,"id":"3a25900d-6a48-2570-6d91-3`
- 200 GET https://attendance-api.ddns.net/api/app/school-calendar/holidays
  - res: `{"items":[{"schoolId":null,"schoolName":"Toàn Sở","fromDate":"2026-12-06T07:00:00+07:00","toDate":"2026-12-09T07:00:00+07:00","session":0,"name":"QA-AUTOTEST-TOANSO-1797408196283","alreadySent":0,"id"`

Evidence: `C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\repro-403-toan-so-2026-12-16T08-03-03/evidence/`