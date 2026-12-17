# Đo lại AUTH_08 · UI_62 · CT_83 — 2026-12-16

- Env: https://congduclangson.ddns.net/denkycung
- TK: host_admin

## AUTH_08 (recheck #9132): **REOPEN**
- run1: FAIL — Sau logout mở Admin: hasLoginForm=false url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard
- run2: FAIL — Sau logout mở Admin: hasLoginForm=false url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard
- run3: FAIL — Sau logout mở Admin: hasLoginForm=false url=https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Dashboard

## UI_62: **NOT_TEST** (sửa verdict sau đối chứng ảnh)
- Trang `/lien-he` chỉ có khối thông tin tĩnh (Địa chỉ / Điện thoại·Email «Đang cập nhật» / kênh kết nối) + bản đồ — **không có form gửi liên hệ**.
- Script đếm `formCount=3` nhưng `fields` visible = 0 (form ẩn/header) → FAIL “không thấy validation” là **Automation Issue**, không phải bug sản phẩm.
- Kỳ vọng case gốc: «Không form → Not test.»

## CT_83: **PASS**
- Không có link `tel:` / `mailto:` — Điện thoại/Email = «Đang cập nhật» — ghi nhận quan sát (đúng kỳ vọng: không Blocked)
