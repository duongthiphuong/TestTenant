# Full TL D-102 2026-12-03T02-44-20

- UI: https://imeeting.ddns.net
- API: https://hopkhonggiay.ddns.net
- Alias: admin_A (+ đa vai khi chạy)
- Bundle: https://imeeting.ddns.net/assets/app-D2NDhJPC.js
- Self-test: ĐẠT 29/29 · bộ chấm 4/4
- Tổng: 12 · PASS 4 · FAIL 2 · BLOCKED 6

| ID | Status | Summary |
|---|---|---|
| HKG_TLC_103 | FAIL | Tài liệu chung |
| HKG_TLC_115 | BLOCKED | Không lưu được phiên để đọc trạng thái file |
| HKG_TLC_117 | PASS | Thấy ô người duyệt; khóa=null |
| HKG_TLC_118 | BLOCKED | Không lưu phiên |
| HKG_TLC_119 | BLOCKED | Không thấy Thêm nội dung |
| HKG_TLC_121 | PASS | Không thấy chủ đề/hạn/công khai/chuẩn bị sau CB |
| HKG_TLC_138 | PASS | Đã mở cfg nhóm; switches=["Tự động duyệt tài liệu Đang bật · Tài liệu được tự động duyệt.","Đồng bộ từ phiên họp Đồng bộ đối tượng được truy cập từ thành phần tham dự phiên"] |
| HKG_TLT_108 | BLOCKED | Không lưu phiên |
| HKG_TLT_109 | BLOCKED | Không lưu/mở lại |
| HKG_TLT_110 | FAIL | Nhóm gốc hiện RootGroupName (không phải Tài liệu chung) |
| HKG_TLT_111 | PASS | Thêm nhóm bằng + được |
| HKG_TLC_116 | BLOCKED | Cần upload đa vai trò thanh_vien + chu_tri · locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-form-item, div').filter({ hasText: /Cá nhân\/ Đơn vị chuẩn bị/chuẩn bị/ }).first().locator('.ant-select').first()
    - locator resolved to <div class="ant-select ant-select-outlined meeting-config-info-field css-var-r0 ant-select-css-var css-1y106cm ant-select-single ant-select-show-arrow ant-select-show-search">…</div>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is not visible
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is not visible
    - retrying click action
      - waiting 100ms
    50 × waiting for element to be visible, enabled and stable
       - element is not visible
     - retrying click action
       - waiting 500ms
 |

## Cleanup
```json
[]
```