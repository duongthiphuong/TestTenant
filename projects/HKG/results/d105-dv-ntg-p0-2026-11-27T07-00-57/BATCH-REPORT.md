# Báo cáo kiểm thử — HKG D-105 DV/NTG P0

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: local-run | Tài khoản: admin_A
- Thời điểm: 2026-11-27T07:07:14.431Z | Run: d105-dv-ntg-p0-2026-11-27T07-00-57
- Cổng dụng cụ đo: ĐẠT — self-test 4/4

Tiến độ: 15 · PASS 5 · FAIL 3 · BLOCKED 7

## FAIL
### HKG_DV_08
- toastCreate«Đã thêm đơn vị» onTree=true headOk=false head«DATA: không chọn được trưởng «QA-AUTOTEST Chủ trì»» · CLEANUP_FAILED true
- Evidence: evidence\HKG_DV_08\HKG_DV_08__after.png
### HKG_NTG_01
- url=https://imeeting.ddns.net/admin/identity/group-generals th=|Mã nhóm|Tên nhóm|Thành phần|Số thành viên|Hành động hasAdd=true selected=[] rows=0 apiN=0 defaultFilterOk=false · L-153 #8828
- Evidence: evidence\HKG_NTG_01\HKG_NTG_01__list.png
### HKG_NTG_14
- toast«Lưu thành công» code«» mem«»
- Evidence: evidence\HKG_NTG_14\HKG_NTG_14__row.png

## BLOCKED
### HKG_DV_17
- blockedCause=FEATURE · L-148 #8817 · DATA: không chọn được trưởng «QA-AUTOTEST Chủ trì»
### HKG_DV_19
- blockedCause=FEATURE · DATA: không chọn được trưởng «QA-AUTOTEST Chủ trì»
### HKG_DV_22
- blockedCause=TOOL · QA-AUTOTEST DV_22A 202611271400:no-add-btn; QA-AUTOTEST DV_22B 202611271400:no-add-btn;
### HKG_NTG_06
- blockedCause=TOOL · locator.click: Timeout 30000ms exceeded. Call log: - waiting for locator('.ant-modal:visible, .ant-drawer:visible').last().locator('button').filter({ hasText: /^Lưu$/ }).last()
### HKG_NTG_16
- blockedCause=TOOL · locator.click: Timeout 30000ms exceeded. Call log: - waiting for locator('.ant-modal:visible, .ant-drawer:visible').last().locator('button').filter({ hasText: /^Lưu$/ }).last()
### HKG_NTG_27
- blockedCause=TOOL · locator.click: Timeout 30000ms exceeded. Call log: - waiting for locator('.ant-modal:visible, .ant-drawer:visible').last().locator('button').filter({ hasText: /^Lưu$/ }).last()
### HKG_NTG_28
- blockedCause=TOOL · locator.click: Timeout 30000ms exceeded. Call log: - waiting for locator('.ant-modal:visible, .ant-drawer:visible').last().locator('button').filter({ hasText: /^Lưu$/ }).last()

## PASS
HKG_DV_07, HKG_DV_10, HKG_DV_16, HKG_DV_18, HKG_NTG_12

## Dọn dẹp
- Đã ghi sổ: 9 · còn sót sẽ quét cuối batch