# Bộ chạy case — MTTQ Cao Bằng

Hiện thực các case của `../../testcase/CASE-LIST-pub-int-rpt.md` (nhóm `INT`, `RPT`) và
`../../phanquyen/testcase.md` (nhóm `PQ`) thành script chạy được.

**Không cần browser.** HTTP thuần, Node ≥ 18, không phụ thuộc gói ngoài. Một lượt toàn bộ case mất
khoảng một phút. Đây là tầng **T2** trong phân tầng chi phí của skill `run-tc`.

## Cấu trúc

| Tệp | Vai trò | Mutate dữ liệu? |
|---|---|---|
| `cases.js` | ★ **định nghĩa case** — ID khớp case list, kỳ vọng, hàm kiểm | không |
| `run-cases.js` | ★ **chạy case** → báo cáo vào `../../phanquyen/ket-qua/`, thô vào `results/` | không |
| `../../phanquyen/tai-khoan.json` | danh sách tài khoản fixture (không chứa mật khẩu) — đọc bởi `run-cases.js` | — |
| `fixture-accounts.js` | dựng tài khoản theo vai trò × đơn vị | **CÓ** |
| `fixture-petitions.js` | tạo hồ sơ test `QA-AUTOTEST` | **CÓ** |
| `fixture-advance.js` | đẩy hồ sơ qua các bước để có fixture ở đúng trạng thái | **CÓ** |
| `cleanup.js` | xoá hồ sơ + tài khoản test | **CÓ** (cần `--confirm`) |
| `lib/client.js` | HTTP client: cookie theo `(name,path)`, antiforgery, parse form | — |

`run-cases.js` **chỉ đọc** — chạy lại bao nhiêu lần cũng được, kể cả giờ hành chính.
Bốn script `fixture-*`/`cleanup` có cờ chặn riêng vì UAT chứa dữ liệu thật của công dân.

## Ba quy tắc của bộ case

1. **`PASS` phải có bằng chứng.** Mỗi case trả trường `bangChung` — số đo, status code, danh sách ID.
   Không bằng chứng thì không PASS (luật kho, `README.md` §Nguyên tắc).
2. **Thiếu tiền điều kiện → `BLOCKED`, không phải `PASS`.** Thiếu tài khoản, hồ sơ không ở đúng bước,
   không quan sát được thứ cần đo — đều `BLOCKED`. **`BLOCKED` không phải PASS ngầm.**
3. **Lỗi kỹ thuật của script → `BLOCKED`, không phải `FAIL`.** `FAIL` chỉ dành cho sản phẩm sai.

> **Bẫy đã sập hai lần — đọc kỹ.** Cả hai đều là *đo thứ không quan sát được rồi coi "không thấy gì"
> là "không có lỗi"*:
> - `PQ-06.5` đọc chuyển bước trên hồ sơ đang ở **bước cuối** → không có chuyển bước nào → kết luận
>   "không có đường tắt". Sai. Nay: không quan sát được thì trả `BLOCKED`.
> - `INT-05.2` bản đầu đọc HTML `/tra-cuu`, mà trang đó render bằng **JS** nên HTML server luôn rỗng.
>   Nay: gọi thẳng `GET /api/public/petitions/{maTraCuu}`.
>
> **Khi phép đo không nhìn thấy gì, mặc định phải là `BLOCKED`.**

## Chuẩn bị

```bash
cd MTTQ/qa/engine
export MTTQ_ADMIN_PASS='...'      # mật khẩu admin — lấy từ ../account.md (đã .gitignore)
export MTTQ_QA_PASS='...'         # mật khẩu chung của các tài khoản QA-AT-*
```

PowerShell: `$env:MTTQ_ADMIN_PASS='...'` · Đổi môi trường: `MTTQ_BASE_URL='https://...'`

## Chạy

```bash
# Chạy case (an toàn, chỉ đọc)
node run-cases.js
node run-cases.js --id=PQ-05                 # chỉ nhóm PQ-05
node run-cases.js --only=PQ-03.1,INT-05.2

# Dựng fixture (mutate — chỉ khi cần)
MTTQ_ALLOW_CREATE=1  node fixture-accounts.js --ward="Phường Thục Phán"
MTTQ_ALLOW_CREATE=1  node fixture-petitions.js --count=1 --level=xa
MTTQ_ALLOW_ADVANCE=1 node fixture-advance.js --path=full

# Dọn (liệt kê trước, xoá sau)
node cleanup.js
node cleanup.js --confirm --what=all
```

Mọi hồ sơ tạo ra mang tiền tố `QA-AUTOTEST`; mọi tài khoản mang tiền tố `QA-AT-`.
Không script nào đụng dữ liệu ngoài hai tiền tố đó.

## Đầu ra

| Tệp | Nội dung |
|---|---|
| `../../phanquyen/ket-qua/RESULT-<ngày>.md` | **báo cáo — được commit**: bảng tổng hợp · chi tiết từng FAIL (kỳ vọng·thực tế·bằng chứng) · lý do BLOCKED · PASS kèm bằng chứng |
| `results/RESULT-latest.json` | dữ liệu thô — `.gitignore`, ghi đè mỗi lượt |
| `results/created-petitions.json` | hồ sơ đã tạo — **nguồn để dọn**, đừng xoá tay |

Báo cáo ghi đè sau **mỗi case**, nên crash giữa chừng vẫn còn kết quả đã chạy.
Thư mục `results/` ở đây **chỉ chứa dữ liệu thô + trạng thái cục bộ**, nằm trong `.gitignore`.
Báo cáo `.md` được ghi thẳng sang `MTTQ/phanquyen/ket-qua/` và **luôn được commit** — báo cáo một lượt
chạy là bằng chứng tại một thời điểm, hệ thống đổi thì chạy lại ra kết quả khác, không tái tạo được.

## Ba cái bẫy kỹ thuật của hệ thống, đã xử lý trong `lib/client.js`

1. **Cookie phải lưu theo cặp `(name, path)`.** `GET /admin/Petitions/CreateManual` trả lệnh xoá
   cookie antiforgery ở `path=/admin`, trong khi cookie gốc đặt ở `path=/`. Jar bỏ qua path sẽ xoá
   nhầm → mọi POST form sau đó `400`.
2. **Form `CreateManual` dùng `multipart/form-data`.** Gửi `urlencoded` cho ra `400` y hệt lỗi trên,
   rất dễ chẩn đoán nhầm.
3. **Razor mã hoá tiếng Việt thành entity** (`T&#x1ED5;ng h&#x1ED3; s&#x1A1;`). Bỏ thẻ HTML không đủ,
   phải decode entity mới khớp được nhãn tiếng Việt.

## Ba cái bẫy của chính hệ thống khi chấm kết quả

1. **Trả `200` cho thao tác bị từ chối** — không thông báo lỗi, không redirect sang AccessDenied.
   Dấu hiệu phân biệt: URL cuối **giữ `?handler=…`** thay vì quay về trang chi tiết sạch.
2. **`POST /api/identity/users` bỏ qua `organizationUnitIds`** mà vẫn trả `200`. Phải `PUT` lần hai.
3. **`MustChangePassword` là trường bắt buộc nhưng nằm trong `extraProperties`.**
