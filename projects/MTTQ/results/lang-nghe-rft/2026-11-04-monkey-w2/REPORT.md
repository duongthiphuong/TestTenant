# LN_261…275 (Monkey W2) — 2026-11-04-monkey-w2

## Dấu vân tay môi trường
| | |
|---|---|
| URL đã bắn vào | `https://ubmattran-caobang.ddns.net` |
| Thời điểm | 2026-11-04T03:43:15.223Z → 2026-11-04T03:44:32.830Z |
| Tài khoản (alias) | `admin` · `QA-AUTOTEST-ban-tinh` · `QA-AT-mttq-xa-a` · `QA-AUTOTEST-dan-A` · `QA-AUTOTEST-ban-xa` |
| HS seed | `KN-20261104-10272111` · Xã Đình Phong · mark `QA-AUTOTEST-MONKEY2-1793763795223` |
| Checklist | `testcase_lang-nghe_20261104_monkey-w2.xlsx · LN_261…275` |
| Cổng môi trường | ĐẠT |

**PASS 8 · FAIL 1 · BLOCKED 6**

| ID | Alias | Kết quả | Ghi chú |
|---|---|---|---|
| LN_261 | MK-W2 | **PASS** | CreateManual OK KN-20261104-10272111 · ward=Xã Đình Phong |
| LN_262 | MK-W2 | **PASS** | step=null · holder=HĐND tỉnh Cao Bằng · level=XA · lệch STT18? ghi nhận Q2 |
| LN_263 | MK-W2 | **BLOCKED** | CAPTCHA chặn automation gửi — BLOCKED TOOL; ST dùng CreateManual |
| LN_264 | MK-W2 | **BLOCKED** | Ban tỉnh AccessDenied Detail — holder=HĐND tỉnh Cao Bằng (Q2/Q3) |
| LN_265 | MK-W2 | **FAIL** | INVALIDATED đo: API 200 nhưng Detail AccessDenied — https://ubmattran-caobang.ddns.net/admin/Account/Login?ReturnUrl=%2Fadmin%2FPetitions%2FDetail%2F3a24b6d4-422b-f980-c86c-6bae09e385de |
| LN_266 | MK-W2 | **BLOCKED** | Phụ thuộc LN_264=BLOCKED |
| LN_267 | MK-W2 | **PASS** | AccessDenied/không mở — kỳ vọng B1 Ban giữ |
| LN_268 | MK-W2 | **PASS** | Ban xã AccessDenied/không thấy — ghi nhận Q-181 |
| LN_269 | MK-W2 | **PASS** | List fuzz 3 payload — không 500 |
| LN_270 | MK-W2 | **PASS** | Thấy mã KN-20261104-10272111 |
| LN_271 | MK-W2 | **BLOCKED** | Phụ thuộc LN_264=BLOCKED |
| LN_272 | MK-W2 | **PASS** | AccessDenied — không thao tác trái bước |
| LN_273 | MK-W2 | **BLOCKED** | Phụ thuộc LN_264=BLOCKED LN_266=BLOCKED |
| LN_274 | MK-W2 | **BLOCKED** | Phụ thuộc LN_273=BLOCKED |
| LN_275 | MK-W2 | **PASS** | Soft-delete OK · active=0 · isDeleted=true · includeDeletedHit=true |

## Dọn dẹp
- Cleanup: đã soft-delete `KN-20261104-10272111` · active còn 0
- Sweep: không leftover

## FAIL — cần cổng QA (H-02) trước khi log bug

### LN_265 — Ban tỉnh API 200 nhưng Detail HTML → Login
- **Expected:** API GET 200 và Detail pageOk cùng lúc
- **Actual:** API GET 200 · list có HS · `finalUrl` Detail = `/Account/Login?ReturnUrl=...Detail...`
- **Bối cảnh:** LN_262 holder = **HĐND tỉnh Cao Bằng** (không phải Ban tỉnh — lệch STT 18 / Q2). LN_264 đã BLOCKED AccessDenied (đúng vì không phải holder).
- **Phân loại đề xuất:** ưu tiên **Tool/Session** (Client HTTP Detail mất phiên?) hoặc **quan sát quyền** khi không phải holder vẫn GET API 200 — QA xác nhận trước ADO. Không gom với bug Ban xã cũ.

## BLOCKED chuỗi thông luồng (cùng gốc Q2)
LN_264 · 266 · 271 · 273 · 274 — Ban tỉnh không phải đơn vị đang giữ sau CreateManual → không chấm được ST Ban→MTTQ trong lượt này.

## Bài học / TC đề xuất
| # | Quan sát | Đề xuất |
|---|---|---|
| L1 | CreateManual cấp XA Đình Phong → holder **HĐND tỉnh**, không Ban tỉnh | Cập nhật Q2 + seed canary: Fail/Blocked chuỗi Ban nếu holder ≠ Ban; cân nhắc seed dân hoặc bước cấu hình QT |
| L2 | Tra cứu công khai **thấy** mã KN CreateManual | Ghi nhận Q5 — có thể công khai sớm hoặc tra cứu không cần công khai |
| L3 | API petition 200 với Ban trong khi Detail Login/AccessDenied | Assertion E-01b bắt được; tách chấm API vs HTML |
| L4 | Soft-delete + includeDeleted verify OK | Giữ LN_275 |