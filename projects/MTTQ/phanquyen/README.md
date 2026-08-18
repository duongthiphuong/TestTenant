# phanquyen/ — Kiểm phân quyền MTTQ Cao Bằng

Mọi thứ để trả lời ba câu — **ai thấy màn gì · ai thấy hồ sơ nào · ai làm được gì** — gom về một
thư mục: tài liệu nghiệp vụ, tài khoản, test case, script chạy, kết quả.

> ⚠ Môi trường UAT `https://ubmattran-caobang.ddns.net/` chứa **dữ liệu thật của công dân**
> (~640 hồ sơ) và đẩy hồ sơ lên **cổng công khai thật**. Mọi dữ liệu test mang tiền tố
> `QA-AUTOTEST` (hồ sơ) hoặc `QA-AT-` (tài khoản), và **phải dọn** khi kết thúc đợt.

## Bố cục

```
phanquyen/
├── tai-lieu/
│   ├── nghiep-vu.md         ★ ĐỌC ĐẦU TIÊN — quy tắc R-01…R-13 do khách chốt, bảng kỳ vọng,
│   │                          luật chấm, bảng coverage (case nào đã có code)
│   └── ma-tran-quyen.md     ma trận quyền THẬT 13 vai trò × 63 quyền (§0.5 cũ của CASE-LIST)
├── tai-khoan/
│   ├── tai-khoan.json       19 tài khoản fixture: ai mang vai trò gì, thuộc đơn vị nào
│   │                          — KHÔNG chứa mật khẩu, được commit
│   └── mat-khau.example.md  bản mẫu sổ mật khẩu; bản thật `mat-khau.md` đã .gitignore
├── testcase/
│   ├── testcase.md          ★ NGUỒN CHUẨN — 30 case PQ-01…PQ-06 mô tả bằng lời
│   ├── xuat-testcase-excel.js  sinh Excel 8 cột từ testcase.md
│   └── PQ-testcase.xlsx     bản giao khách (sinh ra, .gitignore — chạy script để có)
├── script/                  ★ CODE CHẠY — HTTP thuần, Node ≥ 18, không cần browser
│   ├── cases/                 21 case PQ, chia theo nhóm pq-01…pq-06 + index.js áp thứ tự chạy
│   ├── run-cases.js           chạy case → ket-qua/RESULT.md · CHỈ ĐỌC
│   ├── fixture-*.js           dựng tài khoản · hồ sơ · đẩy bước · giao phối hợp (CÓ mutate)
│   │                            fixture-advance.js --verify-quyen = verify đầu-cuối hồ sơ mới
│   ├── cleanup.js             xoá hồ sơ + tài khoản test (CÓ mutate, cần --confirm)
│   ├── xuat-buglist-excel.js  đọc BUG-LIST.md → Excel
│   └── lib/                   tầng dùng chung: client · dom · ket-luan · cli · xlsx
└── ket-qua/
    ├── RESULT.md            kết quả lượt chạy gần nhất — ghi đè mỗi lượt, ĐƯỢC COMMIT
    └── BUG-LIST.md          lỗi HIỆN CÒN (đã vá thì xoá khỏi đây, tra lịch sử bằng git log)
```

## Hai tầng — kịch bản và code

Chỗ hay gây nhầm nhất: **test case là văn bản, không phải code.** Hai tầng nối nhau bằng **ID**:

```
testcase/testcase.md  ──(ID: PQ-03.1)──►  script/cases/  ──►  ket-qua/RESULT.md
   30 case mô tả bằng lời                 21 case có code      bằng chứng đã chạy
```

**Viết kịch bản xong không có nghĩa đã tự động hoá.** Hiện trạng đối chiếu (2026-08-11):

| | Số case | Nghĩa là |
|---|---|---|
| Có kịch bản, có code | 21 | chạy được bằng `run-cases.js` |
| Có kịch bản, **chưa** có code | 20 | phải test tay theo đúng bước ghi trong `testcase.md` |
| Có code, chưa có kịch bản | **0** | đã dựng đủ 2026-08-11 |

Tổng **41 case**. Bảng đối chiếu từng ID nằm ở sheet **"Doi chieu code"** của `testcase/PQ-testcase.xlsx`.

> **Xung đột ID đã xử lý 2026-08-11.** `PQ-01.6`/`PQ-01.7` từng được kịch bản và code dùng cho hai
> case khác hẳn nhau. Nay **code giữ ID** (vì đã có bằng chứng trong `ket-qua/`), hai case kịch bản
> đánh số lại thành `PQ-01.8` (cấu hình quy trình) và `PQ-01.9` (quyền Move).

## Chạy

```bash
cd MTTQ/phanquyen/script
export MTTQ_ADMIN_PASS='...'      # xem ../tai-khoan/mat-khau.example.md
export MTTQ_QA_PASS='...'

node run-cases.js                 # ĐỦ BỘ — đây là lệnh dùng để verify. Chỉ đọc, an toàn.
node run-cases.js --id=PQ-05      # chỉ để soi nhanh lúc đang sửa, KHÔNG dùng để kết luận "đã fix"
```

PowerShell dùng `$env:MTTQ_ADMIN_PASS='...'`. Chi tiết cách chạy, fixture và các bẫy kỹ thuật:
`script/README.md`.

## Bốn luật chấm — đọc trước khi ghi kết quả

1. **`PASS` phải có bằng chứng** cụ thể (status code, số đo, danh sách ID). Không có thì `BLOCKED`.
2. **Ô kỳ vọng khách chưa chốt ⇒ `BLOCKED`**, không lấy hiện trạng làm kỳ vọng.
3. **Đo ra kết quả mơ hồ ⇒ `BLOCKED`**, không phải PASS (vd. cả hai bên cùng 0 hồ sơ).
4. **Lỗi kỹ thuật của script ⇒ `BLOCKED`**, không phải `FAIL`. `FAIL` chỉ dành cho sản phẩm sai.

Đầy đủ 6 luật + ba bài học đã trả giá: `tai-lieu/nghiep-vu.md` §4 và §6.

## Quan hệ với phần còn lại của `MTTQ/`

| Thư mục | Chứa gì | Quan hệ |
|---|---|---|
| `../congkhai/` `../hoso/` `../baocao/` | case nhóm `PUB` · `INT` · `RPT` | tách khỏi CASE-LIST ngày 2026-08-17, mỗi nhóm một thư mục |
| `../chung/` | quy ước · môi trường · fixture · luồng nghiệp vụ · sổ câu hỏi `Q-MTTQ-xx` | phần dùng chung của mọi phân hệ |
| `../qa/engine/` | 3 case `INT` + 6 case `TQ` + `run-cases.js` riêng | dùng chung `tai-khoan/tai-khoan.json` và `script/results/created-petitions.json` của thư mục này |
| `../tongquan/` | case `TQ` (màn Tổng quan) + lỗi `L-15` `L-16` `L-17` | cùng kiểu gom như thư mục này. Dùng chung sổ tài khoản ở `tai-khoan/`. `ket-qua/BUG-LIST.md` bên này giữ **bảng tra nhanh toàn dự án**, chi tiết 3 lỗi TQ nằm bên đó |
| `../qa/playwright-pub/` | 54 case `PUB` bằng Playwright | không liên quan phân quyền |
| `../docs/` | tài liệu khách gửi | **chỉ đọc**; mô tả luồng cũ trước 2026-08-10, phần lớn không còn đúng |

> Các script `fixture-*` và `cleanup.js` chỉ có **một bản duy nhất**, đặt ở `script/`. Nhân đôi
> chúng sẽ đẻ ra hai sổ hồ sơ đã tạo rời nhau, và hồ sơ do bản này tạo thì bản kia không dọn được —
> trên UAT có dữ liệu công dân thật, đó là rủi ro không chấp nhận được.
