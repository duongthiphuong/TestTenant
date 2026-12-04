# Báo cáo Test Design — QR Wave 1 CongDuc

Ngày: 2026-12-01 · mode manual · QA duyệt blueprint `ok` (+ A–E)

1. **Requirement Analysis** — Thanh toán QR gắn bán vé + công đức (D-04); UAT+mock gen/run (D-14); inventory từ HTML JSON UAT.
2. **Business Rules** — minAmount 10000; maxTickets 10; auto-pay ~3s; hasUnit chặn công đức khi chưa seed; không NH thật (D-06).
3. **Scope & Risk** — Trong: public công đức, mua vé, mock, admin smoke. Ngoài: Đồng Đăng, phôi, CMS, role sâu, CCU product.
4. **Techniques** — EP, BVA (amount/qty), DT (ẩn danh×board), ST (QR→pay), EG, CL nhẹ (qty readonly).
5. **Scenarios** — Happy + biên + âm + security XSS thăm dò + state + mock lỗi đã liệt kê.
6. **Test Data** — QA-AUTOTEST*; preset/amount cụ thể; alias account.md; STK Balance PENDING Q-14.
7. **Cross-module** — App CongDuc ↔ mock VTB (bắt buộc dấu vân tay 2 URL).
8. **Generated suite** — 64 TC · 4 sheet · 3 charter · file `testcase_CongDuc.xlsx`.
9. **Coverage Matrix** — Xem blueprint; A: hoãn full 2.1 textbox; B: gộp purpose CD_13.
10. **Gap Analysis** — Q1 max amount; Q2 required fields; Q3 anon+board; Q4 timeout; Q-13 nhãn; Q-14 STK; Q7 seed hasUnit.
11. **Pending Clarifications** — `questions_QR-wave1_20261201.md`.
12. **Final Summary** — Có thể chạy partial ngay (mua vé + mock + admin). Happy công đức BLOCKED đến seed STK.
