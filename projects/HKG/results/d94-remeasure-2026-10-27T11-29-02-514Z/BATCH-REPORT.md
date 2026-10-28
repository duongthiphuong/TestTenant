# HKG — đo lại DHP_75/76/84 theo D-94

URL: https://hopkhonggiay.ddns.net · tenant imeeting · commit runner 32ffb85 · bundle /assets/app-JXy6TVHG.js · alias admin_A/chu_tri · 2026-10-27T11:29:02.650Z → 2026-10-27T11:31:02.933Z

## HKG_DHP_75 — PASS
Readback đã xác nhận ND1 chỉ có thanh_vien, ND2 chỉ có ho_tro (ngoài ban điều hành). Lọc ND1: thanh_vien=true, ho_tro=false; dòng=["QC QA-AUTOTEST Chủ trì - QA-AUTOTEST Đơn vị test HKG Email: [email]ủ trì","QT QA-AUTOTEST Thư ký - QA-AUTOTEST Đơn vị test HKG Email: [email]ư ký","QT QA-AUTOTEST Thành viên - QA-AUTOTEST Đơn vị test HKG Email: [email]ười tham dự","NM [người dùng] - Văn phòng UBND tỉnh Email: [email]ười tham dự"]
Bằng chứng: evidence/HKG_DHP_75-sau-loc.png, HKG_DHP_75-assignments.json

## HKG_DHP_76 — PASS
Readback đã xác nhận ND1 chỉ có thanh_vien, ND2 chỉ có ho_tro (ngoài ban điều hành). Lọc ND1+ND2: thanh_vien=true, ho_tro=true; dòng=["QC QA-AUTOTEST Chủ trì - QA-AUTOTEST Đơn vị test HKG Email: [email]ủ trì","QT QA-AUTOTEST Thư ký - QA-AUTOTEST Đơn vị test HKG Email: [email]ư ký","QT QA-AUTOTEST Thành viên - QA-AUTOTEST Đơn vị test HKG Email: [email]ười tham dự","NM [người dùng] - Văn phòng UBND tỉnh Email: [email]ười tham dự","QH QA-AUTOTEST Hỗ trợ - QA-AUTOTEST Đơn vị test HKG Email: [email]ỗ trợ"]
Bằng chứng: evidence/HKG_DHP_76-sau-loc.png, HKG_DHP_76-assignments.json

## HKG_DHP_84 — BLOCKED
locator.waitFor: Timeout 30000ms exceeded.
Call log:
[2m  - waiting for locator('.ant-modal-content:visible,.ant-drawer-content:visible').last() to be visible[22m

Bằng chứng: evidence/HKG_DHP_84-blocked.png

## Dọn dẹp
HKG_DHP_75: xóa phiên và đọc lại 0
HKG_DHP_76: xóa phiên và đọc lại 0
HKG_DHP_84: xóa phiên và đọc lại 0