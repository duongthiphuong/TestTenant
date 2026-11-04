# Monkey W2 ban-flow recheck — 2026-11-04-monkey-w2-ban-flow

## Dấu vân tay môi trường
| URL | `https://ubmattran-caobang.ddns.net` |
| Mark | `QA-AUTOTEST-MONKEY2-BF-1793764872319` |
| HS | `KN-20261104-80AD78F2` · seed holder=`Ban dân chủ MTTQ tỉnh Cao Bằng` |
| Ban | `QA-AUTOTEST-ban-tinh` (đã reset MK nếu cần) |

**PASS 8 · FAIL 0 · BLOCKED 0**

| ID | Kết quả | Ghi chú |
|---|---|---|
| LN_262 | **PASS** | EJ2 seed KN-20261104-80AD78F2 holder=Ban dân chủ MTTQ tỉnh Cao Bằng stage=Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn |
| LN_264 | **PASS** | Ban tỉnh mở Detail OK · ws=true |
| LN_266 | **PASS** | Nút: Tiếp nhận · Tiếp nhận hồ sơ tại cấp xã/phường Ban dân chủ MTTQ tỉnh Cao Bằng Bước hiện tại B · Hủy tiếp nhận · Gửi MTTQ phân loại · Chuyển lên MTTQ tỉnh |
| LN_271 | **PASS** | Deep Ban clicks=8 Lịch sử xử lý chi tiết · Lịch sử xử lý chi tiết · Lịch sử xử lý chi tiết · Lịch sử xử lý chi tiết · Lịch sử xử lý chi tiết · Lịch sử xử lý chi tiết · Lịch sử xử lý chi tiết · Lịch sử xử lý chi tiết |
| LN_272 | **PASS** | AccessDenied — OK |
| LN_273 | **PASS** | Ban dân chủ MTTQ tỉnh Cao Bằng → Ủy ban MTTQ Việt Nam Phường Thục Phán (Gửi MTTQ phân loại) |
| LN_274 | **PASS** | MTTQ QA-AT-mttq-phuong-thuc-phan Detail OK · holder=Ủy ban MTTQ Việt Nam Phường Thục Phán · deep=8 |
| LN_275 | **PASS** | cleanup n=1 ok=true |

## Bài học
| # | Quan sát |
|---|---|
| L1 | HTTP FormData CreateManual → HĐND; **EJ2 Playwright** → Ban tỉnh (đúng STT 18) |
| L2 | `QA-AUTOTEST-ban-tinh` / `QA-AT-mttq-*` dễ lệch MK — reset `change-password` trước batch |
| L3 | «Gửi MTTQ phân loại» từ HS ward Đình Phong → **Phường Thục Phán** (không Đình Phong) — hỏi BA / ghi Q |
| L4 | `QA-AT-mttq-phuong-thuc-phan` từng **mất OU** → Detail fail; đã gán lại OU «Ủy ban MTTQ Việt Nam Phường Thục Phán» (`_gan-ou-mttq-phuong.mjs`) |
| L5 | Thông luồng Ban→MTTQ **PASS** sau khi seed EJ2 + reset MK + OU MTTQ phường |