# Recheck #8313 / HKG_N6

- URL: https://hopkhonggiay.ddns.net · commit baade66 · 2026-10-30T04:28:11.441Z → 2026-10-30T04:29:01.756Z
- Đơn vị đo: QA-AUTOTEST Đơn vị test HKG (00001) — thay Phòng CNTT đã mất trên stag
- Witness: Cổng ENV canary + GET calendarManagers đơn vị đối chứng HTTP 200 trong từng lượt

## Lần 1 — PASS

- Actual: Các request từ popup HTTP 200 (items=9/9); không tái hiện HTTP 500.
- Requests: [{"path":"/api/identity/organization-units/calendarManagers/availableUsers","query":{"id":"bf73243a-aef8-8773-0461-abf5c441cf7d","filter":"","maxResultCount":"1000"},"status":200,"items":9,"totalCount":9,"error":""},{"path":"/api/identity/organization-units/calendarManagers/availableUsers","query":{"id":"bf73243a-aef8-8773-0461-abf5c441cf7d","filter":"[từ khóa]","maxResultCount":"1000"},"status":200,"items":9,"totalCount":9,"error":""}]
- Evidence: N6_run1__danh-sach.png
## Lần 2 — PASS

- Actual: Các request từ popup HTTP 200 (items=9/9); không tái hiện HTTP 500.
- Requests: [{"path":"/api/identity/organization-units/calendarManagers/availableUsers","query":{"id":"bf73243a-aef8-8773-0461-abf5c441cf7d","filter":"","maxResultCount":"1000"},"status":200,"items":9,"totalCount":9,"error":""},{"path":"/api/identity/organization-units/calendarManagers/availableUsers","query":{"id":"bf73243a-aef8-8773-0461-abf5c441cf7d","filter":"[từ khóa]","maxResultCount":"1000"},"status":200,"items":9,"totalCount":9,"error":""}]
- Evidence: N6_run2__danh-sach.png
## Lần 3 — PASS

- Actual: Các request từ popup HTTP 200 (items=9/9); không tái hiện HTTP 500.
- Requests: [{"path":"/api/identity/organization-units/calendarManagers/availableUsers","query":{"id":"bf73243a-aef8-8773-0461-abf5c441cf7d","filter":"","maxResultCount":"1000"},"status":200,"items":9,"totalCount":9,"error":""},{"path":"/api/identity/organization-units/calendarManagers/availableUsers","query":{"id":"bf73243a-aef8-8773-0461-abf5c441cf7d","filter":"[từ khóa]","maxResultCount":"1000"},"status":200,"items":9,"totalCount":9,"error":""}]
- Evidence: N6_run3__danh-sach.png