# Seed dữ liệu test SATD — KHÔNG dọn

- TS: `1797396597186`
- Trường scope: `QA-AUTOTEST-TRUONG-1797394501960`
- BASE: https://i-attendance.ddns.net/sgddtlangson

| Màn | Bản ghi | Kết quả |
|-----|---------|---------|
| P0-3 Trường | `QA-AUTOTEST-TRUONG-1797394501960` | ✅ dùng sẵn QA-AUTOTEST-TRUONG-1797394501960 |
| Scope | `QA-AUTOTEST-TRUONG-1797394501960` | ✅ phạm vi = QA-AUTOTEST-TRUONG-1797394501960 |
| P0-4 Năm học | `` | ❌ locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-modal:visible button').filter({ hasText: /^Lưu$/ }).first()
    - locator resolved to <button type="button" class="ant-btn css-wsfbgt ant-btn-primary ant-btn-color-primary ant-btn-variant-solid">…</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div class="ant-picker-cell-inner">30</div> from <div>…</div> subtree intercepts pointer events
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div class="ant-picker-cell-inner">30</div> from <div>…</div> subtree intercepts pointer events
    - retrying click action
      - waiting 100ms
    55 × waiting for element to be visible, enabled and stable
       - element is visible, enabled and stable
       - scrolling into view if needed
       - done scrolling
       - <div class="ant-picker-cell-inner">30</div> from <div>…</div> subtree intercepts pointer events
     - retrying click action
       - waiting 500ms
 |
| P0-4 Khối | `QA-AUTOTEST-KHOI-SEED-1797396597186` | ❌ Không nút Thêm trên tab Khối |
| P0-4 Lớp | `QA-AUTOTEST-LOP-SEED-1797396597186` | ❌ Không nút Thêm trên tab Lớp |
| P0-5 Ca ĐD | `QA-AUTOTEST-CA-SEED-1797396597186` | ❌ không thấy |
| P0-8 Khu vực | `QA-AUTOTEST-KV-SEED-1797396597186` | ❌ không thấy |
| P0-7 Thiết bị | `QA-AUTOTEST-TB-SEED-1797396597186` | ❌ không thấy |
| P0-6 Học sinh | `` | ❌ locator.waitFor: Timeout 8000ms exceeded.
Call log:
  - waiting for locator('.ant-select-dropdown:visible .ant-select-item-option:not(.ant-select-item-option-disabled)').first() to be visible
 |

## Cách xem
1. Đăng nhập admin_A
2. Thanh trên: chọn **đúng trường** (không «Tất cả»)
3. Vào từng màn → Tìm `SEED` hoặc `QA-AUTOTEST`

## Màn không seed
- Auth / Dashboard / Giám sát / Báo cáo — phụ thuộc thiết bị thật hoặc không CRUD