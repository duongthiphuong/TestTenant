# Lỗi còn tồn tại — MyMeeting (Bóc băng cuộc họp)

Môi trường: `https://mymeeting.vn/` — **cấp môi trường chưa xác nhận**, mặc định coi là có dữ liệu
thật (`pending/` Q-MYM-01, Q-MYM-02)
Kiểm lần cuối: **chưa chạy lượt nào**

> File này **chỉ chứa lỗi hiện còn**. Lỗi đã vá → xoá khỏi đây. Đây là **sổ gốc** (`H-04`);
> ADO project của dự án này **chưa chốt** (`bug-routing.yml` đang để `FILL_ME` — Q-MYM-20).
>
> Ghi file này **trước**, log ADO sau. Trạng thái hai bên lệch nhau thì file này đúng.
>
> **Bug tích hợp phải ghi rõ thuộc bên nào** (MyMeeting hay HKG/eCabinet) trước khi log — hai bên là
> hai board khác nhau. Chưa phân được thì vẫn ghi vào đây kèm ghi chú "chưa phân bên".

---

_(chưa có lỗi nào — dự án chưa chạy lượt test nào)_

## Ứng viên bug — chưa qua cổng QA, CHƯA log (`H-02`)

Ba dấu hiệu đọc được từ **dữ liệu prod 2026-07-10** do bên phát triển gửi. Đây **không phải kết quả
test của QA**, chưa tự tay dựng lại được, nên **không phải bug** cho tới khi QA xác nhận:

| # | Dấu hiệu | Bằng chứng | Chờ gì |
|---|---|---|---|
| 1 | `.m4a` được nhận lên rồi chết lúc xử lý (`Format not recognised`) thay vì bị chặn ngay từ đầu | 2 task, file 11 MB, chết sau 11–27 giây | Q-MYM-07 — danh sách định dạng chính thức |
| 2 | File lớn (173–183 MB) chết vì `Task interrupted by application restart`, thử lại 3 lần vẫn chết | 5 task | Q-MYM-11 — có retry/resume không |
| 3 | Task `failed` **không có thông báo lỗi** — người dùng không biết vì sao | 1 task (`AGS.m4a`, 173 MB) | dựng lại được trên hệ test |
