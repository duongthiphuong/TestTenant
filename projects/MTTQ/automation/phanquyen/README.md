# Bộ chạy case phân quyền — MTTQ Cao Bằng

Hiện thực các case `PQ` của `../testcase/testcase.md` thành script chạy được.
Nhóm `INT`/`RPT` có bộ riêng ở `../../qa/engine/`.

**Không cần browser.** HTTP thuần, Node ≥ 18, không phụ thuộc gói ngoài. Một lượt toàn bộ case mất
khoảng một phút. Đây là tầng **T2** trong phân tầng chi phí của skill `run-tc`.

## Cấu trúc

| Tệp | Vai trò | Mutate dữ liệu? |
|---|---|---|
| `cases/` | ★ **định nghĩa case** — `pq-01.js` … `pq-06.js` theo nhóm; `index.js` gom lại và áp thứ tự chạy | không |
| `run-cases.js` | ★ **chạy case** → báo cáo vào `../ket-qua/`, thô vào `results/` | không |
| `../tai-khoan/tai-khoan.json` | danh sách tài khoản fixture (không chứa mật khẩu) — đọc bởi `run-cases.js` | — |
| `fixture-accounts.js` | dựng tài khoản theo vai trò × đơn vị | **CÓ** |
| `fixture-petitions.js` | tạo hồ sơ test `QA-AUTOTEST` | **CÓ** |
| `fixture-advance.js` | đẩy hồ sơ qua các bước; `--verify-quyen` chụp quyền ghi của mọi tài khoản sau MỖI bước | **CÓ** |
| `fixture-coordinator.js` | giao / gỡ đơn vị phối hợp (fixture cho `PQ-06.9`) | **CÓ** |
| `cleanup.js` | xoá hồ sơ + tài khoản test | **CÓ** (cần `--confirm`) |
| `xuat-buglist-excel.js` | đọc `../ket-qua/BUG-LIST.md` → `.xlsx` để log lỗi (không cần cài gói ngoài) | không |

Tầng dùng chung — **một phép đo, một bản**:

| Tệp | Việc |
|---|---|
| `lib/client.js` | HTTP: cookie theo `(name,path)`, antiforgery, redirect từng hop, parse form |
| `lib/dom.js` | đọc HTML MTTQ: `plain`, `docTrangThaiHoSo`, `khaNangGhi`, `danhSach` |
| `lib/ket-luan.js` | ba kết luận được phép: `PASS` · `FAIL` · `BLOCKED` |
| `lib/cli.js` | tham số dòng lệnh + **cổng chặn mutate** (`congChanGhi`) |
| `lib/xlsx.js` | sinh `.xlsx` thuần bằng `zlib`, dùng chung cho các script xuất Excel |

> Vì sao gom: mỗi phép đo trước đây có nhiều bản và chúng đã trôi khỏi nhau — bản `khaNangGhi()`
> trong `verify-flow.js` thiếu handler `SetPetitionResultPublic`, nên nó báo "chỉ đọc" cho đơn vị
> thật ra công khai được kết quả. Thêm handler mới thì thêm vào `lib/dom.js`, đừng viết bản đo riêng.

`run-cases.js` **chỉ đọc** — chạy lại bao nhiêu lần cũng được, kể cả giờ hành chính.
Bốn script `fixture-*`/`cleanup` có cờ chặn riêng vì UAT chứa dữ liệu thật của công dân.

## Năm quy tắc của bộ case

1. **`PASS` phải có bằng chứng.** Mỗi case trả trường `bangChung` — số đo, status code, danh sách ID.
   Không bằng chứng thì không PASS (luật kho, `README.md` §Nguyên tắc).
2. **Thiếu tiền điều kiện → `BLOCKED`, không phải `PASS`.** Thiếu tài khoản, hồ sơ không ở đúng bước,
   không quan sát được thứ cần đo — đều `BLOCKED`. **`BLOCKED` không phải PASS ngầm.**
3. **Lỗi kỹ thuật của script → `BLOCKED`, không phải `FAIL`.** `FAIL` chỉ dành cho sản phẩm sai.
4. **Phạm vi phép đo phải phủ hết phạm vi của lỗi.** Lỗi mô tả "mọi tài khoản" thì phải quét mọi tài
   khoản; lỗi về *chuyển giao* quyền thì phải quan sát đúng lúc chuyển, trên hồ sơ tạo mới.
5. **Verify = chạy ĐỦ bộ, không `--only`.** Xem mục dưới.

> **Luật 5 — vì sao verify phải chạy đủ bộ.** Chạy lẻ trả lời được "lỗi này hết chưa" nhưng **không**
> trả lời được "fix có làm hỏng chỗ khác không". Một thay đổi phân quyền chạm vào nhiều màn cùng lúc,
> nên bản vá cho lỗi A rất dễ mở ra lỗi B ở case không ai nghĩ tới. `--only` chỉ dùng để soi nhanh lúc
> đang sửa; kết luận "đã fix" phải dựa trên một lượt đủ bộ. `run-cases.js` in cảnh báo khi chạy lẻ.

> **Luật 4 — hai lần đã sập.** Cả hai đều là *phép đo hẹp hơn lỗi*:
> - Lỗi "`/admin/SettingManagement` mở cho **mọi** tài khoản" nhưng case chỉ thử **một** tài khoản
>   không vai trò. Chặn được một tài khoản không chứng minh chặn được nhóm vai trò nghiệp vụ.
> - Lỗi "đơn vị **đã chuyển đi** vẫn thấy nút Công khai" nhưng lại kiểm trên hồ sơ có sẵn giữa luồng —
>   không chứng kiến được chính lúc quyền chuyển giao. Nay dùng `fixture-advance.js --verify-quyen`
>   trên hồ sơ tạo mới.

> **Bẫy đã sập hai lần — đọc kỹ.** Cả hai đều là *đo thứ không quan sát được rồi coi "không thấy gì"
> là "không có lỗi"*:
> - `PQ-06.5` đọc chuyển bước trên hồ sơ đang ở **bước cuối** → không có chuyển bước nào → kết luận
>   "không có đường tắt". Sai. Nay: không quan sát được thì trả `BLOCKED`.
> - `INT-05.2` bản đầu đọc HTML `/tra-cuu`, mà trang đó render bằng **JS** nên HTML server luôn rỗng.
>   Nay: gọi thẳng `GET /api/public/petitions/{maTraCuu}`.
>
> **Khi phép đo không nhìn thấy gì, mặc định phải là `BLOCKED`.**

> **Luật 2 — hai lần đã sập.** Cả hai đều là *đo thứ không quan sát được rồi coi "không thấy gì"
> là "không có lỗi"*:
> - `PQ-06.5` đọc chuyển bước trên hồ sơ đang ở **bước cuối** → không có chuyển bước nào → kết luận
>   "không có đường tắt". Sai. Nay: không quan sát được thì trả `BLOCKED`.
> - `INT-05.2` bản đầu đọc HTML `/tra-cuu`, mà trang đó render bằng **JS** nên HTML server luôn rỗng.
>   Nay: gọi thẳng `GET /api/public/petitions/{maTraCuu}`.
>
> **Khi phép đo không nhìn thấy gì, mặc định phải là `BLOCKED`.**

## Chuẩn bị

```bash
cd MTTQ/phanquyen/script
export MTTQ_ADMIN_PASS='...'      # mật khẩu admin — xem ../tai-khoan/mat-khau.example.md
export MTTQ_QA_PASS='...'         # mật khẩu chung của các tài khoản QA-AT-*
```

PowerShell: `$env:MTTQ_ADMIN_PASS='...'` · Đổi môi trường: `MTTQ_BASE_URL='https://...'`

## Chạy

```bash
# Chạy case (an toàn, chỉ đọc). ĐÂY là lệnh dùng để verify.
node run-cases.js

# Chỉ để soi nhanh lúc đang sửa — KHÔNG dùng để kết luận "đã fix" (luật 5)
node run-cases.js --id=PQ-05
node run-cases.js --only=PQ-03.1,PQ-06.10

# Verify đầu-cuối trên hồ sơ MỚI (mutate — tạo và chuyển bước hồ sơ thật)
# Sau MỖI bước, chụp khả năng ghi của từng tài khoản trong luồng ⇒ chứng kiến đúng lúc quyền
# chuyển giao. Kiểm trên hồ sơ có sẵn giữa luồng KHÔNG chứng minh được điều đó.
MTTQ_ALLOW_CREATE=1 MTTQ_ALLOW_ADVANCE=1 node fixture-advance.js --verify-quyen --ward="Phường Thục Phán"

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
| `../ket-qua/RESULT.md` | **báo cáo — được commit**, ghi đè mỗi lượt: bảng tổng hợp · chi tiết từng FAIL (kỳ vọng·thực tế·bằng chứng) · lý do BLOCKED · PASS kèm bằng chứng |
| `results/RESULT-<ts>.json` | dữ liệu thô — `.gitignore` |
| `results/created-petitions.json` | hồ sơ đã tạo — **nguồn để dọn**, đừng xoá tay |

Báo cáo ghi đè sau **mỗi case**, nên crash giữa chừng vẫn còn kết quả đã chạy.
Thư mục `results/` ở đây **chỉ chứa dữ liệu thô + trạng thái cục bộ**, nằm trong `.gitignore`.
Báo cáo `.md` được ghi thẳng sang `../ket-qua/` và **luôn được commit** — báo cáo một lượt
chạy là bằng chứng tại một thời điểm, hệ thống đổi thì chạy lại ra kết quả khác, không tái tạo được.

> `results/created-petitions.json` của thư mục này cũng là nguồn hồ sơ test cho bộ `INT` ở
> `../../qa/engine/` — các script `fixture-*`/`cleanup` chỉ có **một bản duy nhất**, đặt ở đây.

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
