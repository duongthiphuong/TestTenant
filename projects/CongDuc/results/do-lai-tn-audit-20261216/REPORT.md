# Đo lại TN + AUDIT — 2026-12-16

- Env: https://congduclangson.ddns.net/denkycung
- Article: https://congduclangson.ddns.net/denkycung/tin-tuc/chi-tiet/4hct2w747km39vs2ym96xybrwn

## AUDIT_02: **PASS**
- Mở được — url=https://congduclangson.ddns.net/denkycung/Admin/AuditTrail h1=Lịch sử hoạt động
- evidence/AUDIT_02.png

## AUDIT_04: **PASS**
- Lọc ngày chạy được (không 5xx)
- evidence/AUDIT_04.png

## AUDIT_05: **NOT_TEST**
- Không thấy filter user/alias
- evidence/AUDIT_05.png

## HTCD_11: **PASS**
- Mở được — url=https://congduclangson.ddns.net/denkycung/Admin/AuditTrail h1=Lịch sử hoạt động (cùng path AuditTrail)
- evidence/HTCD_11.png

## AUDIT_03: **PASS**
- Redirect/Login form — url=https://congduclangson.ddns.net/denkycung/Login?ReturnUrl=%2Fdenkycung%2FAdmin%2FAuditTrail
- evidence/AUDIT_03.png

## AUDIT_06: **NOT_TEST**
- Không có nút Xuất Excel/CSV trên AuditTrail (case: nếu có). Không nhầm Đăng xuất.
- evidence/AUDIT_06.png

## TN_10: **PASS**
- Trống Nội dung — Vui lòng nhập.
- evidence/TN_10.png

## TN_11: **PASS**
- Email sai — [{"name":"Email","msg":"A part following '@' should not contain the symbol '@'."}]
- evidence/TN_11.png

## TN_12: **PASS**
- Trống nhiều field — Vui lòng nhập. | Vui lòng nhập email.
- evidence/TN_12.png

## TN_14: **PASS**
- Trống Email — Vui lòng nhập email. | Vui lòng nhập.
- evidence/TN_14.png

## TN_15: **PASS**
- Trống CAPTCHA — Vui lòng nhập.
- evidence/TN_15.png

## Log mới: (không)
## REOPEN: []