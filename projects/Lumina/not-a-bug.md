# Không phải bug — Lumina

FAIL đã được QA kết luận **không phải lỗi sản phẩm**, kèm lý do (`K-03`).

Mục đích không phải thủ tục: lần sau gặp lại đúng triệu chứng này, agent đọc file này sẽ không đem
đi log bug lần nữa. Mục không ghi **lý do** là mục vô dụng.

---

### N-01 · Báo cáo A/B run `20260817-175514` — "16 câu lệch, khớp dữ kiện 64,58%"
- **Ngày:** 2026-08-17 · **Nhãn:** `AUTOMATION ISSUE`
- **Triệu chứng:** báo cáo tự kết luận FAIL nặng về tái lập.
- **Lý do không phải bug sản phẩm:** lỗi công cụ đo. 27/96 lượt đọc trúng **lời chào mở đầu** của
  trợ lý thay vì câu trả lời; một số câu đọc lại câu trả lời của câu hỏi liền trước
  (`docTraLoiCuoi` bỏ qua `truoc.n`).
- **Đối chứng:** cùng 48 câu, cùng hệ thống, chỉ khác công cụ đo — 16 câu lệch → **5**;
  khớp dữ kiện 64,58% → **77,50%**.
- **Đã xử lý:** thêm `CHU_MO_DAU`, sửa `docTraLoiCuoi`, và nâng thành luật chung
  `shared/measurement-integrity/ve-sinh.js` (`E-01b`).
- **File:** `results/ab-doi-chieu/AB-REPORT-20260817-175514.md` (đã gắn cảnh báo ⛔ ở đầu)

### N-02 · 8 câu BỎ QUA trong run `20260817-193139`
- **Ngày:** 2026-08-17 · **Nhãn:** `ENVIRONMENT ISSUE` (tạm)
- **Triệu chứng:** `IMG-15-Q3`, `IMG-19-Q1..Q3`, `IMG-16-Q1..Q3`, `IMG-20-Q1` — hỏi hai lần vẫn
  không đọc được câu trả lời.
- **Lý do chưa coi là bug:** 8 câu nằm **liên tiếp nhau**, giống một quãng hệ thống đứng hơn là lỗi
  từng câu. Đây không phải câu trả lời sai mà là chưa lấy được câu trả lời.
- **Còn treo:** cần chạy lại đúng 8 câu này để xác nhận. Nếu lặp lại đúng vị trí → chuyển thành bug.

### N-03 · CCT_40 — Tóm tắt file 0 byte / rỗng ra khung «Chưa có thông tin»
- **Ngày:** 2026-11-10 · **Nhãn:** `Not a bug` (QA Phuong chốt)
- **Triệu chứng:** Upload `CC-BAD-0byte.docx` (0 byte) → sau quét vẫn chạy Tóm tắt → kết quả khung trống / «Chưa có thông tin».
- **Lý do không phải bug:** QA xác nhận hành vi **ổn / chấp nhận được** — không log bug, không Failed sản phẩm.
- **Case:** `CCT_40` → ghi **Passed** (accepted). Lượt FAIL/INVALIDATED trước chỉ là phân loại tạm.
