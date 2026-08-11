# Sổ mật khẩu tài khoản kiểm phân quyền — BẢN MẪU

> ⚠ **File thật (`mat-khau.md`) đã nằm trong `.gitignore` — TUYỆT ĐỐI không commit.**
> Sao chép file này thành `mat-khau.md` ở cùng thư mục rồi điền giá trị thật trên máy local.

> **Về mật khẩu của các tài khoản `QA-AT-*`:** đây là **mật khẩu dùng chung** của cả bộ fixture,
> do đội QA đặt, gắn với tài khoản test do chính mình tạo — **không phải** credential của người
> dùng thật hay của hệ thống. Chốt 2026-08-11: **không coi là sự cố cần đổi** khi nó xuất hiện
> trong lịch sử git. Vẫn giữ nguyên tắc không commit mới: mật khẩu đi vào script **chỉ** qua biến
> môi trường, không hardcode trong code (bản trước `fixture-accounts.js` từng đặt sẵn giá trị
> mặc định — đã gỡ).
>
> Riêng `MTTQ_ADMIN_PASS` thì **khác hẳn**: đó là tài khoản quản trị thật của hệ thống, có quyền
> trên ~640 hồ sơ công dân. Không viết nó vào bất kỳ file nào được commit, không dán vào báo cáo.
>
> Danh sách tài khoản (ai mang vai trò gì, thuộc đơn vị nào) nằm ở `tai-khoan.json` và **được
> commit** — file đó cố ý **không** chứa mật khẩu. Hai thứ tách nhau là cố ý: cần biết bộ fixture
> gồm những ai thì đọc `tai-khoan.json`; cần đăng nhập thì mới cần file này.

## Mật khẩu

| Biến môi trường | Dùng cho | Giá trị |
|---|---|---|
| `MTTQ_ADMIN_PASS` | tài khoản `admin` sẵn có của hệ thống (quản trị thật) | `<điền>` |
| `MTTQ_QA_PASS` | mật khẩu **chung** của toàn bộ tài khoản `QA-AT-*` do fixture tạo | `<điền>` |
| `MTTQ_ADMIN_USER` | tên đăng nhập admin, chỉ đặt nếu khác `admin` | `admin` |
| `MTTQ_BASE_URL` | đổi môi trường, mặc định là UAT | `https://ubmattran-caobang.ddns.net` |

## Cách nạp khi chạy script

```powershell
# PowerShell
$env:MTTQ_ADMIN_PASS='...'
$env:MTTQ_QA_PASS='...'
node ..\script\run-cases.js
```

```bash
# bash
export MTTQ_ADMIN_PASS='...'
export MTTQ_QA_PASS='...'
node ../script/run-cases.js
```

Không script nào đọc thẳng file này — mật khẩu **chỉ** đi vào qua biến môi trường. File này là
sổ tay cho người chạy, không phải nguồn cấu hình.

## Tài khoản đã tạo trên UAT — CHƯA DỌN

Tính tới **2026-08-11**, bộ fixture `QA-AT-*` vẫn còn sống trên UAT để chạy tiếp các đợt sau.

> ⚠ **Số liệu đang lệch:** `tai-khoan.json` liệt kê **19** tài khoản, còn `MTTQ/README.md` ghi
> **21** tài khoản cần dọn. Chênh 2 — có thể là tài khoản tạo tay ngoài fixture, chưa ghi vào
> json. Trước khi dọn, đối chiếu thẳng với `/admin/Identity/Users` lọc tiền tố `QA-AT-`, đừng
> tin mỗi file json.

**Phải xoá khi kết thúc đợt kiểm thử:**

```bash
node ../script/cleanup.js                      # liệt kê trước, không xoá gì
node ../script/cleanup.js --confirm --what=all # xoá thật
```

> 🪤 `cleanup.js` dựa vào `../script/results/created-petitions.json` để biết hồ sơ nào do mình tạo.
> File đó nằm trong `.gitignore` nên **chỉ tồn tại trên máy đã chạy fixture**. Dọn từ máy khác sẽ
> không thấy hồ sơ nào để xoá — chép file đó sang trước, hoặc dọn ngay trên máy đã tạo.
