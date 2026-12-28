---
name: responsive-audit
description: >-
  Quét ma trận Responsive cho cả Trang (Pages) lẫn Hộp thoại/Drawer (Modals) trên 7 viewport chuẩn
  (1920, 1366, 1024, 800, 768, 390, 360), kết hợp đo DOM metrics tự động: tràn ngang, cột Hành động cố định
  che dữ liệu, modal bị cắt đáy (cutB), vùng chạm nhỏ (<32px), chữ nhỏ (<12px), tab bị cắt/nav wrap.
  Dùng khi user yêu cầu "audit responsive", "test 7 viewport", hoặc gọi từ luồng D của site-audit.
---

# Responsive Audit — Ma Trận Trang & Hộp Thoại × 7 Viewport

## 7 Viewport chuẩn
1. `desktop1920`: `1920×1080`
2. `laptop1366`: `1366×768`
3. `ipadL1024`: `1024×768` (`hasTouch: true`)
4. `tablet800`: `800×1280` (`hasTouch: true`)
5. `ipadP768`: `768×1024` (`hasTouch: true`)
6. `iphone390`: `390×844` (`hasTouch: true`, `isMobile: true`)
7. `android360`: `360×740` (`hasTouch: true`, `isMobile: true`)

---

## Các DOM Metrics bắt buộc đo trên từng ô

| Metric | Điều kiện cảnh báo / lỗi |
|---|---|
| **Tràn ngang (`overflowX`)** | `document.documentElement.scrollWidth > window.innerWidth + 2` |
| **Cột Hành động che dữ liệu** | Bảng có cột `position: sticky` bên phải chồng lên/cắt cột dữ liệu ở `1024px`–`1366px` |
| **Modal cắt đáy (`cutB`)** | Hộp thoại/drawer có `boundingBox.y + height > viewport.height` khiến nút Lưu/Hủy bị cắt hoặc sát mép |
| **Tap target nhỏ (`smallTap`)** | Phần tử tương tác (`button`, `a`, `input[type=checkbox]`, `[role=tab]`) có `width < 32px` hoặc `height < 32px` trên tablet/mobile |
| **Chữ nhỏ (`tinyFont`)** | Text hiển thị có `fontSize < 12px` |
| **Thanh tab / Menu wrap** | Menu chính rớt 2 dòng ở tablet, hoặc thanh tab bị cắt/gom vào `…` |
| **Splash / Route 404** | Trang kẹt splash trắng quá lâu hoặc trả về 404 (như `/chinh-sach-bao-mat`, `/dieu-khoan-su-dung`) |

---

## Quy tắc an toàn ảnh chụp (PII)
- Các trang chứa dữ liệu cá nhân thật (như danh sách Khách mời có SĐT/email thật) đánh dấu `pii: true` trong config → vẫn đo metrics nhưng **không đính kèm ảnh** vào báo cáo HTML (hiển thị biểu tượng `🔒`).

---

## Runner dùng chung
Chạy script mẫu tại `.claude/skills/responsive-audit/scripts/scan-responsive.mjs`:

```bash
node .claude/skills/responsive-audit/scripts/scan-responsive.mjs \
  --config <path/to/responsive-config.json> \
  --out <path/to/output-dir>
```

Đầu ra: `responsive-matrix.json`, ảnh JPEG nén trong `shots/D/responsive/` — sẵn sàng nạp vào `audit-report-html`.

### Tùy chọn mở rộng (mặc định tắt)

Dùng khi chạy case responsive do `gen-testcase` sinh (`.claude/skills/gen-testcase/references/responsive-testing.md`). Không khai báo thì runner giữ nguyên 7 viewport chuẩn.

| Khóa config | Tác dụng |
|---|---|
| `viewports` | Danh sách viewport riêng `{ id, width, height, hasTouch, isMobile }` |
| `browser` | `chromium` (mặc định), `webkit` hoặc `firefox` |
| `collectLogs` | Ghi console error, pageerror, request lỗi vào `logs` của từng ô |
| `pages[].checks` / `modals[].checks` | `{ name, selector }` → `visible`, `inViewport`, `clickable`, `clipped` |
| `screenshotsForModals` | Chụp ảnh modal; bỏ qua khi `modals[].pii = true` |

`checks` và `logs` là số đo bổ sung, không đổi `status` của ô. Runner không đặt Browser Zoom hay OS Scaling.
