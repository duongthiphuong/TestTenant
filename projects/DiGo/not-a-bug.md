# Không phải bug — DiGo

FAIL đã được QA kết luận **không phải lỗi sản phẩm**, kèm lý do (`K-03`).

Mục đích không phải thủ tục: lần sau gặp lại đúng triệu chứng này, agent đọc file này sẽ không đem
đi log bug lần nữa. Mục không ghi **lý do** là mục vô dụng.

---

### NB-01 · Xã bấm "Xác nhận hoàn thành" khi thôn còn "Chưa nhận" — hệ CHO PHÉP
- **Triệu chứng (W1_74, 27/8):** xã đóng nhiệm vụ trong khi cả các thôn chưa bấm "Đã nhận", chưa
  làm gì; nhiệm vụ nhảy thẳng lên "Hoàn thành 100%".
- **Kết luận:** **KHÔNG phải bug.** User xác nhận 2026-09-03: **xã ĐƯỢC quyền đóng nhiệm vụ khi thôn
  chưa nhận** — đây là thẩm quyền của xã ("rõ thẩm quyền" trong "6 rõ"), không phải lỗ hổng quy trình.
- **Còn mở (khác việc này):** toggle "Xã xác nhận" khi TẮT thì thôn tự đóng được không — vẫn chờ
  Dev/BA (`Q-DIGO-20`). Việc NB-01 chỉ chốt nhánh toggle BẬT/mặc định.
- **Gặp lại:** không log bug. Ghi nhận là hành vi đúng thiết kế.

> Nhắc trước: **không kết nối được `digital-gov.ddns.net`** là **server đang tắt** (`decisions.md`
> D-01), không phải lỗi sản phẩm và cũng không phải lỗi mạng phía QA. Gặp lại thì kiểm Q-DIGO-02
> trước khi nghĩ tới bất cứ điều gì khác.
