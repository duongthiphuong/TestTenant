# chung/ — Phần dùng chung cho mọi phân hệ

Những thứ **không thuộc riêng phân hệ nào**: quy ước soạn case, dữ liệu môi trường, fixture, luồng
nghiệp vụ, sổ câu hỏi mở. Tách ra ngày 2026-08-17 khi cắt `testcase/CASE-LIST-pub-int-rpt.md`.

> **Vì sao có thư mục này.** Năm phân hệ (`congkhai` · `hoso` · `baocao` · `phanquyen` · `tongquan`)
> dùng chung một môi trường, một bộ tài khoản, một cấu hình quy trình. Chép các thứ đó vào từng
> thư mục là cách chắc chắn nhất để sau vài tuần chúng lệch nhau mà không ai biết bản nào đúng.

## Bố cục

```
chung/
├── tai-lieu/
│   ├── quy-uoc.md            ★ ĐỌC ĐẦU TIÊN — ký hiệu, cách viết case, giới hạn đã biết
│   ├── moi-truong.md         ★ CHỖ CẬP NHẬT DUY NHẤT — URL, số liệu snapshot, danh mục
│   ├── fixture.md            dữ liệu phải dựng trước khi chạy suite (FIX-13…FIX-19)
│   ├── luong-nghiep-vu.md    ★ QT_TINH 6 bước · QT_XA 4 bước · 8 mã trạng thái · R-01/R-02
│   └── thu-tu-chay.md        thứ tự chạy đề xuất giữa các phân hệ
└── ket-qua/
    └── QUESTIONS.md          sổ câu hỏi mở `Q-MTTQ-xx` — đánh số chung toàn dự án
```

## Đọc theo thứ tự nào

1. `tai-lieu/quy-uoc.md` — hiểu ký hiệu và luật chấm trước, nếu không sẽ đọc nhầm mọi case.
2. `tai-lieu/luong-nghiep-vu.md` — **bắt buộc**. Quy trình đã đổi căn bản ngày 2026-08-10; case
   viết theo snapshot 2026-08-06 mà chưa rà lại thì phần lớn không còn đúng.
3. `tai-lieu/moi-truong.md` + `tai-lieu/fixture.md` — trước khi chạy.

## Quan hệ với phần còn lại

| Đường dẫn | Chứa gì |
|---|---|
| `../congkhai/` `../hoso/` `../baocao/` | case `PUB` · `INT` · `RPT` |
| `../phanquyen/` `../tongquan/` | case `PQ` · `TQ` — tách sớm hơn (11/8 và 13/8) |
| `../phanquyen/tai-lieu/nghiep-vu.md` | **bảng luật đầy đủ `R-01`…`R-16`**. `luong-nghiep-vu.md` ở đây chỉ giữ `R-01`/`R-02` bản lúc mới chốt, làm dấu vết nguồn gốc |
| `../phanquyen/tai-lieu/ma-tran-quyen.md` | §0.5 ma trận quyền thật (chuyển 2026-08-11) |
| `../phanquyen/tai-khoan/tai-khoan.json` | **một bản duy nhất** cho cả kho — 21 tài khoản fixture |
| `../qa/` | code chạy: `engine/` (INT · RPT · TQ) · `playwright-pub/` (PUB) |

> **Câu hỏi riêng của một nhóm thì ghi trong `ket-qua/` của nhóm đó** (vd
> `phanquyen/ket-qua/QUESTIONS-PQ08.md`). `ket-qua/QUESTIONS.md` ở đây chỉ giữ câu hỏi
> `Q-MTTQ-xx` ảnh hưởng từ hai phân hệ trở lên.
