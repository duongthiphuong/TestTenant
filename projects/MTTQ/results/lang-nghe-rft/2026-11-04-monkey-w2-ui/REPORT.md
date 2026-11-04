# LN_261…275 (Monkey W2) — 2026-11-04-monkey-w2-ui

## Dấu vân tay môi trường
| | |
|---|---|
| URL đã bắn vào | `https://ubmattran-caobang.ddns.net` |
| Thời điểm | 2026-11-04T04:44:22.721Z → 2026-11-04T04:48:17.202Z |
| Tài khoản (alias) | `admin` · `QA-AUTOTEST-ban-tinh` · `QA-AT-mttq-xa-a`/`QA-AT-mttq-phuong-thuc-phan` · `QA-AUTOTEST-dan-A` · `QA-AUTOTEST-ban-xa` |
| Mode | UI Playwright (không CreateManual API) |
| HS seed | `KN-20261104-9DC2179B` · Xã Đình Phong · mark `QA-AUTOTEST-MONKEY2-1793767462721` |
| Checklist | `testcase_lang-nghe_20261104_monkey-w2.xlsx · LN_261…275` |
| Cổng môi trường | ĐẠT |

**PASS 14 · FAIL 0 · BLOCKED 1**

| ID | Alias | Kết quả | Ghi chú |
|---|---|---|---|
| LN_261 | MK-W2 | **PASS** | CreateManual UI OK KN-20261104-9DC2179B · ward=UI |
| LN_262 | MK-W2 | **PASS** | step=Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn · holder=Ban dân chủ MTTQ tỉnh Cao Bằng |
| LN_263 | MK-W2 | **BLOCKED** | CAPTCHA chặn automation gửi — BLOCKED TOOL; ST dùng CreateManual |
| LN_264 | MK-W2 | **PASS** | Ban tỉnh mở Detail OK; Workspace=OK |
| LN_265 | MK-W2 | **PASS** | Ban tỉnh list thấy mã + Detail OK |
| LN_266 | MK-W2 | **PASS** | Có nút bước 1: Tiếp nhận · Tiếp nhận hồ sơ tại cấp xã/phường Ban dân chủ MTTQ tỉnh Cao Bằng Bước hiện tại B · Hủy tiếp nhận · Gửi MTTQ phân loại · Chuyển lên MTTQ tỉnh |
| LN_267 | MK-W2 | **PASS** | AccessDenied/không mở — kỳ vọng B1 Ban giữ |
| LN_268 | MK-W2 | **PASS** | Ban xã AccessDenied/không thấy — ghi nhận Q-181 |
| LN_269 | MK-W2 | **PASS** | List fuzz 3 payload — không 500 |
| LN_270 | MK-W2 | **PASS** | Thấy mã KN-20261104-9DC2179B |
| LN_271 | MK-W2 | **PASS** | Deep Ban 8 click: Lịch sử xử lý chi tiết · Lịch sử xử lý chi tiết · Lịch sử xử lý chi tiết · Lịch sử xử lý chi tiết · Lịch sử xử lý chi tiết · Lịch sử xử lý chi tiết · Lịch sử xử lý chi tiết · Lịch sử xử lý chi tiết |
| LN_272 | MK-W2 | **PASS** | AccessDenied — không thao tác trái bước |
| LN_273 | MK-W2 | **PASS** | Chuyển OK: Ban dân chủ MTTQ tỉnh Cao Bằng → Ủy ban MTTQ Việt Nam Phường Thục Phán (btn=Gửi MTTQ phân loại) |
| LN_274 | MK-W2 | **PASS** | MTTQ QA-AT-mttq-phuong-thuc-phan Detail OK + 8 click · holder=Ủy ban MTTQ Việt Nam Phường Thục Phán |
| LN_275 | MK-W2 | **PASS** | Soft-delete OK · active=0 · isDeleted=true · includeDeletedHit=true |

## Dọn dẹp
- Cleanup: đã soft-delete `KN-20261104-9DC2179B` · active còn 0
- Sweep: không leftover

## Bài học / TC đề xuất
| # | Quan sát | Đề xuất |
|---|---|---|
| L1 | Runner W2 ghi holder API trước khi chấm quyền | Giữ LN_262 bắt buộc |