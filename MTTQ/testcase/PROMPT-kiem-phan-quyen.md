# Prompt — Kiểm phân quyền MTTQ Cao Bằng

Dùng để kiểm **ai thấy màn gì · ai thấy hồ sơ nào · ai làm được gì**, trên cả hai luồng xã và tỉnh.

Chạy bằng `qa/runner/` (HTTP thuần, không cần browser). Bộ case đã hiện thực nằm ở `qa/runner/cases.js`.

> **Nguyên tắc số một của prompt này:** *bảng kỳ vọng ở §2 là do khách chốt, không phải do quan sát hệ
> thống mà ra.* Quan sát hệ thống chỉ dùng để **so** với bảng đó. Lấy hiện trạng làm kỳ vọng thì bộ
> kiểm thử luôn PASS và vô dụng.

---

## 1. Quy tắc nghiệp vụ đã chốt

Khách xác nhận **2026-08-10**. Đây là căn cứ chấm đúng/sai.

| Mã | Quy tắc |
|---|---|
| **R-01** | Đơn vị đã chuyển hồ sơ đi **vẫn xem được hồ sơ từ đầu đến cuối**, chỉ **không được xử lý**. Hiện thực bằng bộ lọc "Chế độ xem": `Đang xử lý` (đang giữ) / `Theo dõi` (đã chuyển đi) |
| **R-02a** | Người được giao xử lý làm được **mọi thao tác xử lý**, nhưng **chỉ từ bước mình được giao trở đi** |
| **R-02b** | **Không** được sửa phần kết quả xử lý **của người khác** trên cùng hồ sơ |
| **R-02c** | Đơn vị **đồng xử lý (phối hợp)** chỉ được **cập nhật nội dung tiến độ** và **thêm file đính kèm**; **không có khả năng tiếp nhận cuối cùng** |
| **R-03** | **Công khai / bỏ công khai hồ sơ** chỉ dành cho **đơn vị trực tiếp tiếp nhận** và **admin**. Đơn vị chỉ theo dõi **không** có quyền này |
| **R-04** | **Cấu hình quy trình** chỉ dành cho **super admin** |
| **R-05** | **Công khai hồ sơ** = hiện trên **trang công khai**. **Tra cứu bằng mã** thì **luôn luôn** tìm thấy hồ sơ, bất kể cờ công khai |
| **R-06** | **Super admin được thao tác nghiệp vụ** — hủy hồ sơ, công khai, chuyển quy trình đều làm được |
| **R-07** | Vai trò **admin không phải super** (`ADMIN_HDND`, `ADMIN_UBND`): **được cấu hình người dùng**, **không được cấu hình quy trình** |
| **R-08** | Chế độ **"Theo dõi"** chỉ gom hồ sơ đơn vị **đã từng xử lý** rồi chuyển đi — **không** gom hồ sơ chưa tới lượt |

---

## 2. Bảng kỳ vọng — ⬜ CẦN KHÁCH ĐIỀN TRƯỚC KHI CHẠY

Không điền phần này thì mọi case về "màn hình" đều phải ghi `BLOCKED`, không được đoán.

### 2.1 Màn hình theo vai trò

Đánh dấu `✓` = phải thấy và vào được · `✗` = phải bị chặn.

| Màn hình | Đường dẫn | SUPER_ADMIN | MTTQ tỉnh | HĐND tỉnh | UBND tỉnh | Sở/ngành | MTTQ xã | HĐND xã | UBND xã | VIEWER |
|---|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Tổng quan | `/admin/Home` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| Hồ sơ kiến nghị | `/admin/Petitions` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| Thêm hồ sơ thủ công | `/admin/Petitions/CreateManual` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| Import hồ sơ từ Excel | `/admin/Petitions/Import` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| Hồ sơ đã xoá | `/admin/Petitions?deleted=1` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| Báo cáo | `/admin/Reports` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| Thông báo | `/admin/Notifications` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| Cấu hình quy trình | `/admin/WorkflowConfig` | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| Vai trò | `/admin/Identity/Roles` | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| Người dùng | `/admin/Identity/Users` | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| Đơn vị tổ chức | `/admin/Identity/OrganizationUnits` | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| Danh mục (Lĩnh vực, Địa bàn…) | `/admin/Catalog/*` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| Cài đặt hệ thống | `/admin/SettingManagement` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| Nhật ký kiểm tra | `/admin/AuditLogs` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| Tin tức / CMS | `/admin/Cms/*` | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |

*(Bốn dòng cấu hình/quản trị đã điền sẵn theo `R-04`.)*

### 2.2 Phạm vi hồ sơ theo vai trò

| Vai trò | Thấy hồ sơ nào ở "Đang xử lý" | Thấy hồ sơ nào ở "Theo dõi" |
|---|---|---|
| SUPER_ADMIN | ⬜ toàn bộ? | ⬜ |
| MTTQ tỉnh | ⬜ | ⬜ |
| HĐND tỉnh | ⬜ | ⬜ |
| UBND tỉnh | ⬜ | ⬜ |
| Sở/ngành | ⬜ | ⬜ |
| MTTQ / HĐND / UBND xã | ⬜ | ⬜ |
| VIEWER_TINH | ⬜ | ⬜ |
| VIEWER_DON_VI | ⬜ | ⬜ |

### 2.3 Thao tác trên hồ sơ theo quan hệ với hồ sơ

| Thao tác | Đơn vị **đang giữ** | Đơn vị **đã chuyển đi** | Đơn vị **phối hợp** | **Super admin** | Đơn vị **ngoài luồng** |
|---|:-:|:-:|:-:|:-:|:-:|
| Xem chi tiết | ✓ | ✓ *(R-01)* | ✓ | ✓ | ✗ |
| Chuyển bước | ✓ | ✗ | ✗ *(R-02c)* | ⬜ | ✗ |
| Cập nhật tiến độ | ✓ | ✗ | ✓ *(R-02c)* | ⬜ | ✗ |
| Thêm file đính kèm | ✓ | ✗ | ✓ *(R-02c)* | ⬜ | ✗ |
| Nhập/sửa kết quả **của mình** | ✓ | ✗ | ⬜ | ⬜ | ✗ |
| Sửa kết quả **của người khác** | ✗ *(R-02b)* | ✗ | ✗ | ⬜ | ✗ |
| Công khai / bỏ công khai | ✓ *(R-03)* | ✗ *(R-03)* | ✗ | ✓ *(R-03)* | ✗ |
| Hủy tiếp nhận | ⬜ | ✗ | ✗ | ⬜ | ✗ |
| Giao đơn vị phối hợp | ⬜ | ✗ | ✗ | ⬜ | ✗ |
| Chuyển quy trình (Move) | ⬜ | ✗ | ✗ | ⬜ | ✗ |

---

## 3. Chuẩn bị

### 3.1 Tài khoản fixture

Cần **một tài khoản cho mỗi ô** của bảng §2.1, và các tài khoản đối chứng:

| Nhóm | Tài khoản | Mục đích |
|---|---|---|
| Luồng tỉnh | `QA-AT-mttq-tinh` · `QA-AT-hdnd-tinh` · `QA-AT-ubnd-tinh` · `QA-AT-songanh` | đi hết chuỗi MTTQ→HĐND→UBND→Sở |
| Luồng xã | `QA-AT-mttq-<xã>` · `QA-AT-hdnd-<xã>` · `QA-AT-ubnd-<xã>` | **phải cùng địa bàn với hồ sơ test**, nếu không mọi truy cập đều 404 |
| Đối chứng âm | `QA-AT-mttq-xa-b` (khác địa bàn) · `QA-AT-norole` (không vai trò) | kiểm chặn |
| Viewer | `QA-AT-viewer-tinh` · `QA-AT-viewer-dv` | hai vai trò cùng bộ quyền, khác phạm vi |
| Quản trị | `QA-AT-admin-super` · `QA-AT-admin-hdnd` · `QA-AT-admin-ubnd` | kiểm `R-04` |

```bash
MTTQ_ALLOW_CREATE=1 node fixture-accounts.js --ward="<xã của hồ sơ test>"
```

> **Bẫy đã gặp:** tài khoản xã đặt ở *Xã Đình Phong* trong khi hồ sơ test rơi vào *Phường Thục Phán*
> → toàn bộ trả 404, tưởng là lỗi phân quyền. **Địa bàn tài khoản phải khớp địa bàn hồ sơ.**

### 3.2 Hồ sơ fixture

Cần hồ sơ ở **nhiều bước khác nhau** — hồ sơ ở bước cuối không có chuyển bước nào để xét.

```bash
MTTQ_ALLOW_CREATE=1  node fixture-petitions.js --count=1 --level=xa
MTTQ_ALLOW_CREATE=1  node fixture-petitions.js --count=1 --level=tinh
MTTQ_ALLOW_ADVANCE=1 node fixture-advance.js --path=full     # đẩy tới bước cần thiết
```

---

## 4. Chạy

```bash
node run-cases.js                 # toàn bộ, chỉ đọc
node run-cases.js --id=PQ-05      # riêng nhóm quản trị
```

Kết quả: `qa/runner/results/RESULT-<ts>.md`.

---

## 5. Luật chấm

1. **`PASS` phải có bằng chứng** — số đo, status code, danh sách ID hồ sơ. Không bằng chứng thì
   `BLOCKED`, tuyệt đối không PASS.
2. **Ô `⬜` trong §2 chưa điền ⇒ case liên quan ghi `BLOCKED`**, không đoán theo hiện trạng.
3. **Phép đo không quan sát được gì ⇒ `BLOCKED`**, không phải PASS. *(Đã sập bẫy này hai lần —
   xem `qa/runner/README.md`.)*
4. **Lỗi kỹ thuật của script ⇒ `BLOCKED`**, không phải `FAIL`. `FAIL` chỉ dành cho sản phẩm sai.
5. **Form hiển thị ≠ backend cho phép.** Thấy nút không có nghĩa bấm được. Phân định bằng:
   - thành công → redirect **sạch** về `/admin/Petitions/Detail/{id}`
   - bị từ chối → URL cuối **giữ `?handler=…`**, trạng thái không đổi
   Ghi rõ trong báo cáo là *lỗi giao diện* hay *lỗ hổng bảo mật* — hai mức khác hẳn nhau.
6. **Đo phạm vi hồ sơ phải duyệt CẢ HAI chế độ xem** (`Processing` và `Following`). Chỉ đọc chế độ
   mặc định sẽ kết luận sai.

---

## 6. Bốn câu hỏi bộ kiểm thử này trả lời

| Câu hỏi của khách | Case | Cách đo |
|---|---|---|
| Super admin có quyền gì, thấy màn gì? | `PQ-05.7` + §2.1 cột SUPER_ADMIN | quét toàn bộ đường dẫn §2.1 |
| Tài khoản cấp xã / cấp tỉnh thấy màn gì? | §2.1 các cột còn lại | như trên, so với bảng kỳ vọng |
| Hồ sơ hiển thị đúng không? | `PQ-03.1` · `PQ-03.4` · `INT-03.2` · `PQ-06.4` | đếm hồ sơ ở cả hai chế độ xem, kiểm giao nhau |
| Quyền có đúng không? | `PQ-06.7` · `PQ-05.5` · `PQ-05.8` · `PQ-04.3` | liệt kê form ghi trên trang chi tiết, so §2.3 |

---

## 7. Ngoài phạm vi bộ này

Cần thao tác ghi, phải chạy riêng có kiểm soát và dọn ngay:

- `R-02a` — thao tác ngược vào bước trước mình
- `R-02b` — sửa kết quả của người khác
- `R-02c` — đơn vị phối hợp (cần giao phối hợp trước; hạn phối hợp **không được vượt** hạn xử lý của bước)
- Đổi quyền vai trò / khoá tài khoản có hiệu lực ngay không
