# Seed quan sát — lọc `OBSERVE` / `QA-AUTOTEST` trên từng màn

- TS: 1797395691794
- BASE: https://i-attendance.ddns.net/sgddtlangson
- **Không xóa**

| Màn | Bản ghi | Kết quả | Vào đâu xem |
|-----|---------|---------|-------------|
| P0-3 Trường | `QA-AUTOTEST-TRUONG-OBSERVE-1797395691794` | ❌ Không thấy QA-AUTOTEST-TRUONG-OBSERVE-1797395691794 | /thiet-lap/truong · lọc OBSERVE |
| P0-4 Năm học | `QA-AUTOTEST-NH-OBSERVE-1797395691794` | ❌ Không Thêm năm học | /khai-bao/danh-muc · tab Năm học |
| P0-5 Thời gian ĐD | `QA-AUTOTEST-CA-OBSERVE-1797395691794` | ❌ Validation: Hãy nhập thông tin cho trường Bắt đầu | Hãy nhập thông tin cho trường Kết thúc | /thiet-lap/ca · lọc OBSERVE |
| P0-6 Học sinh | `QA-AUTOTEST-HS-OBSERVE-1797395691794` | ❌ locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-modal:visible button, .ant-drawer-open button').filter({ hasText: /^Lưu$/ }).first()
    - locator resolved to <button type="button" class="ant-btn css-wsfbgt ant-btn-primary ant-btn-color-primary ant-btn-variant-solid">…</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is not stable
    - retrying click action
    - waiting 20ms
    - waiting for element to be visible, enabled and stable
    - element is not stable
  - retrying click action
    - waiting 100ms
    - waiting for element to be visible, enabled and stable
  - element was detached from the DOM, retrying
 | /khai-bao/khuon-mat · lọc OBSERVE |
| P0-7 Thiết bị | `QA-AUTOTEST-TB-OBSERVE-1797395691794` | ❌ Validation: Hãy nhập thông tin cho trường Mã bí mật thiết bị | /thiet-lap/thiet-bi · lọc OBSERVE / SN-OBSERVE |
| P0-8 Khu vực | `QA-AUTOTEST-KV-OBSERVE-1797395691794` | ❌ UI hiện không có nút Thêm khu vực (probe) — dùng bản KV batch trước nếu còn | /thiet-lap/khu-vuc |

## Màn không có seed CRUD

- Auth / Dashboard / Giám sát / LS điểm danh / Theo buổi — list hoặc báo cáo

## Batch SATD trước (có thể còn)

- Trường: `QA-AUTOTEST-TRUONG-1797394501960`, `…-S`
- Khu vực: `QA-AUTOTEST-KV-1797395057030`, `…-S`