# tongquan/ — Kiểm màn Tổng quan `/admin/Home` (menu gọi là "Quản trị")

Mọi thứ để kiểm **một màn duy nhất** — dashboard quản trị của MTTQ Cao Bằng — gom về một thư mục:
mô tả màn, test case, kết quả đã chạy, lỗi còn tồn tại, bài học.

> Ba tên gọi cùng một màn: menu ghi **"Quản trị"** · tiêu đề trang ghi **"Tổng quan"** · mã case là
> **`TQ`**. Thư mục đặt tên theo mã case cho khớp `TQ-01.x`.

> ⚠ Môi trường UAT `https://ubmattran-caobang.ddns.net/` chứa **dữ liệu thật của công dân** và đẩy
> hồ sơ lên **cổng công khai thật**. Bộ `TQ` **chỉ đọc** — không case nào tạo/sửa/xoá dữ liệu, chạy
> lại bao nhiêu lần cũng được.

## Bố cục

```
tongquan/
├── tai-lieu/
│   └── man-hinh-tong-quan.md   ★ ĐỌC ĐẦU TIÊN — cấu trúc màn, cơ chế render (SERVER, khác
│                                 /admin/Petitions), 6 bẫy đo, 4 câu hỏi mở đang chặn
├── testcase/
│   └── testcase.md             ★ NGUỒN CHUẨN — 10 case TQ-01.1…TQ-01.10 (6 có code, 4 chưa)
└── ket-qua/
    ├── BUG-LIST.md             3 lỗi HIỆN CÒN: L-15 · L-16 · L-17
    ├── RESULT-20260813.md      kết quả lượt 13/8 — bản trích chốt, KHÔNG tự cập nhật
    └── LESSONS.md              bài học phương pháp + control/UI mới thấy → TC đề xuất
```

**Code không nằm ở đây** — xem bảng dưới. Đó là quyết định có chủ ý, không phải thiếu sót.

## Chạy

```bash
cd MTTQ/qa/engine
export MTTQ_ADMIN_PASS='...'      # xem ../../phanquyen/tai-khoan/mat-khau.example.md
export MTTQ_QA_PASS='...'

node run-cases.js                 # ĐỦ BỘ (TQ + INT + RPT) — đây là lệnh dùng để verify
node run-cases.js --id=TQ         # chỉ nhóm TQ, để soi nhanh lúc đang sửa
```

PowerShell dùng `$env:MTTQ_ADMIN_PASS='...'`.

Runner ghi báo cáo đủ bộ vào `ket-qua/RESULT.md` của từng nhóm (ghi đè mỗi lượt) và dữ liệu thô vào
`qa/engine/results/*.json` (đã `.gitignore`). Muốn giữ một lượt làm bằng chứng thì trích phần `TQ`
sang `ket-qua/RESULT-<ngày>.md` như bản 13/8.

> **`--id=TQ` trả lời được "lỗi này hết chưa" nhưng KHÔNG trả lời được "fix có làm hỏng chỗ khác
> không".** Kết luận "đã fix" phải dựa trên lượt chạy đủ bộ.

## Hai điều phải nhớ trước khi chạy

1. **Chạy trên `admin` là mù.** `admin` có `Following = 0` nên hai phạm vi trùng nhau và `L-15`
   biến mất sạch. Phải quét **mọi tài khoản vai trò** — 18 tài khoản, danh sách ở
   `../phanquyen/tai-khoan/tai-khoan.json`.
2. **Dữ liệu UAT trôi giữa hai request.** Mọi case TQ đọc lại thẻ KPI sau khi đo; số đổi thì
   `BLOCKED`, **không** `FAIL`.

## Hiện trạng — 2026-08-13

| | Số case | Nghĩa là |
|---|---|---|
| Có kịch bản, có code | 6 | chạy được bằng `run-cases.js --id=TQ` |
| Có kịch bản, **chưa** có code | 4 | `TQ-01.7`…`TQ-01.10` — phải test tay theo `testcase/testcase.md` |

Lượt 13/8: **PASS 1 · FAIL 5** trên 6 case có code ⇒ **3 lỗi** (`L-15` `L-16` `L-17`), trong đó
`L-15` gom 3 case cùng một nguyên nhân gốc.

## Quan hệ với phần còn lại của `MTTQ/`

| Đường dẫn | Chứa gì | Vì sao KHÔNG chuyển vào đây |
|---|---|---|
| `../qa/engine/cases-tq.js` | 6 case TQ có code | Được `cases.js` gộp cùng `INT`/`RPT` vào **một** runner. Tách ra thành runner thứ ba là nhân đôi tầng đăng nhập + bối cảnh dùng chung |
| `../qa/engine/lib/tong-quan.js` | tầng đo riêng của TQ | Cùng lý do — nó `require` `lib/client.js` của engine |
| `../phanquyen/tai-khoan/tai-khoan.json` | 19 tài khoản fixture | **Một bản duy nhất** cho cả kho. Nhân đôi sổ tài khoản là rủi ro đã được cảnh báo ở `phanquyen/README.md` |
| `../phanquyen/ket-qua/BUG-LIST.md` | bảng tra nhanh **toàn dự án** (13 lỗi) | Sổ lỗi tổng để giao khách. Nó giữ dòng `L-15`/`L-16`/`L-17` và trỏ về `ket-qua/BUG-LIST.md` cho phần chi tiết |
| `../chung/ket-qua/QUESTIONS.md` | sổ câu hỏi chung `Q-MTTQ-xx` | đánh số chung toàn dự án, không tách theo nhóm |
| `ket-qua/RESULT.md` của từng nhóm | báo cáo đủ bộ mỗi lượt chạy | Do runner sinh ra, ghi đè mỗi lượt — không tách được theo nhóm mà không sửa runner |
| `../docs/` | tài liệu khách gửi | **chỉ đọc**; `docs/` chỉ mô tả dashboard **công khai**, không định nghĩa 4 thẻ KPI của màn này (`Q-MTTQ-55`) |

> **Mã dùng chung, tài liệu tách riêng.** Chuyển `cases-tq.js` vào đây cần sửa `cases.js` +
> đường ghi kết quả của `run-cases.js` — việc đó chưa làm, để người dùng quyết.

## Luật chấm của nhóm TQ

Đặc tả **không định nghĩa** 4 thẻ KPI. Nhóm này vì thế chỉ chấm bằng hai thứ, không suy diễn ý đồ
thiết kế:

1. **Nhất quán nội bộ** — số này khớp số kia **trên chính màn đó**.
2. **Bất biến logic** — hồ sơ tiếp nhận tháng 8 mà nay đã "Đã xử lý" thì không thể hoàn thành ở
   tháng khác.

Thiếu spec **không** mặc nhiên là `BLOCKED`: `TQ-01.1` và `TQ-01.2` kết luận `FAIL` chắc chắn dù
`Q-MTTQ-55`/`56` chưa ai trả lời. Nhưng **hướng sửa** thì phải chờ khách chốt — xem `L-15`.
