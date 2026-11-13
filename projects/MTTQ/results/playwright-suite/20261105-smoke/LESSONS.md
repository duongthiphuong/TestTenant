# LESSONS — smoke 2026-11-05

## Vận hành

1. **Hai TK fixture lệch MK fixture chung** (`QA-AT-mttq-tinh`, `QA-AUTOTEST-ban-tinh`) làm gãy cả auth gate trong khi admin/HĐND/UBND/Viewer vẫn login được. Trước daily smoke: thử login nhanh 2 TK này hoặc chạy lại `automation/phanquyen/dat-lai-mk-qaat.js --ghi` (cần mở rộng filter nhận cả `QA-AUTOTEST-ban-*`).
2. Script reset cũ chỉ lọc `^QA-AT-` → **không** đụng `QA-AUTOTEST-ban-tinh`. Nên cập nhật filter hoặc thêm alias vào `account.md` rõ ràng.

## TC / coverage đề xuất

| # | Đề xuất | Lý do |
|---|---|---|
| 1 | ~~bypass CAPTCHA~~ — **đã làm:** đọc chữ trong `#cvCaptchaImg` SVG, điền `input#cvCaptcha` | `A_GUI_02` PASS 2026-11-05; locator label dễ nhầm nút Đổi mã |
| 2 | Wave E2E rút gọn B1→B2→giao UBND (1 hồ sơ) | HS-10 08–12 hiện chỉ có 1 chuyển bước Ban |
| 3 | Self-check «đúng hệ»: assert title «Lắng nghe dân nói» + host trong setup | E-02 — nhiều hệ cùng brand dễ nhầm |

## Không phải bug sản phẩm

- Fail login 2 TK trước khi reset: **Data/Environment Issue** (credential fixture lệch), không log bug UI đăng nhập.
