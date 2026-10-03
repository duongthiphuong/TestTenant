# Blueprint INT-02 — Phân quyền

Ngày: 2026-10-03. Làm theo `.claude/skills/gen-testcase/SKILL.md` (mode manual) và `authz-depth.md`.
Chưa sinh hàng vào `projects/MTTQ/testcases/testcase_MTTQ.xlsx`. Cột Kết quả để trống đến khi chạy.

Nguồn requirement:

- Dòng chức năng: `Danh sách chức năng.xlsx` — mã **INT-02**, tên «Phân quyền 12 vai trò», actor «Tất cả tài khoản», mô tả «Backend kiểm quyền mọi thao tác.»
- Luật khách đã chốt: `projects/MTTQ/docs/phanquyen/nghiep-vu.md` (`R-01` … `R-16`). Kỳ vọng lấy từ đây. Ảnh chụp ma trận 2026-08-10 chỉ để đối chiếu, không làm kỳ vọng.
- Bộ `PQ-*` cũ trong `testcases/phanquyen/testcase.md` giữ nguyên. Sheet mới không xoá bộ đó. Một số kỳ vọng cũ đã lệch luật mới (ghi ở mục «Không chép kỳ vọng cũ»).

Prefix: `INT02`. Alias tài khoản lấy từ fixture `QA-AT-*` trong `docs/chung/fixture.md` và `docs/phanquyen/nghiep-vu.md`. Thiếu tài khoản lúc chạy thì case vẫn có trong sheet, trạng thái `Blocked`, expected gắn `[PENDING Qn]`.

## Không đưa vào cây

- Mục 1–18 của checklist control (textbox, droplist, lưới, CRUD form, upload…): danh sách chức năng không mô tả control của một màn. Màn tạo/sửa/khoá người dùng thuộc **SYS-01**.
- XSS, SQL injection, CSV injection, rich text (mục 19 phần ô nhập): thuộc màn sở hữu ô đó (PUB, INT-03, import…). INT-02 không có ô nhập trong spec.
- Đăng nhập, sai mật khẩu, khoá vì gõ sai, open redirect `returnUrl`: thuộc **INT-01**.
- Đúng/sai từng bước quy trình (phân loại, duyệt, nộp kết quả): thuộc **WF-01 … WF-08**. INT-02 chỉ hỏi ai được bấm.
- Nhân bản 12 (hay 16) vai trò × 63 quyền. Vai cùng hành vi đi chung một case, bước theo từng alias (`authz-depth.md` §2).
- BVA thời hạn phiên: spec không có số phút → `⚠0`, không bịa ngưỡng.
- Quyền 58 «Xóa toàn bộ hồ sơ» và seed dữ liệu: không bấm trên UAT.
- Cookie `HttpOnly` / `Secure` / `SameSite` sau đăng nhập: thuộc INT-01. Muốn kéo sang INT-02 thì nói ở cổng duyệt.

## Không chép kỳ vọng cũ

- `PQ-05.9` kỳ vọng chỉ super admin vào được Người dùng / Vai trò. Luật `R-07` (sửa 2026-08-17) cho `ADMIN_HDND` và `ADMIN_UBND` tạo/sửa/xoá tài khoản và gán mọi vai trò, kể cả `ADMIN_SUPER`. Sheet mới theo `R-07`.
- `R-07b`: đường vòng «tự tạo super admin rồi cấu hình quy trình» là hệ quả đã ghi nhận, không chấm Fail.
- Ô ⬜ «phối hợp nhập kết quả của mình» và «hồ sơ đi đâu sau Hủy tiếp nhận» chưa chốt → case ghi nhận, lúc chạy `Blocked`.

## Bảng happy path

| Chiều | Case |
|---|---|
| Super admin ghi được trên hồ sơ đơn vị khác | INT02_001 |
| MTTQ tạo hồ sơ (xã, và tỉnh tạo hộ cấp xã) | INT02_002 · INT02_003 |
| Đơn vị đang giữ chuyển bước | INT02_004 |
| Đơn vị đã chuyển đi vẫn xem được hồ sơ | INT02_005 |
| Phối hợp: cập nhật tiến độ và thêm file | INT02_006 · INT02_007 |
| Sở/ngành lập báo cáo | INT02_008 |
| Viewer xem danh sách trong đơn vị được gán | INT02_009 |
| MTTQ xã và MTTQ tỉnh cùng bộ màn nghiệp vụ | INT02_010 |
| Super admin sửa kết quả của người khác | INT02_011 |
| Super admin mở cấu hình quy trình | INT02_012 |
| ADMIN_HDND tạo tài khoản và gán vai trò, tài khoản mới đăng nhập được | INT02_013 |
| Gán đúng một quyền xem hồ sơ rồi đăng nhập | INT02_014 |
| Vòng đời: vào → thao tác → đăng xuất → vào lại vẫn đúng quyền | INT02_015 |
| Lớp dữ liệu đã hủy / không vai trò | Hồ sơ đã hủy: INT02_016 (`[PENDING Q1]`, chưa chấm). Tài khoản không vai trò: INT02_017. Khoá tài khoản là nhánh âm INT02_037 |
| Hồ sơ chưa từng gửi tới đơn vị | Không có happy «thấy hồ sơ». Nhánh âm INT02_030 |

## Cây case

```
FEATURE: Phân quyền 12 vai trò     prefix INT02     dự kiến 52 TC + 1 charter
│
├─ UC-01  Đường thành công — người có quyền làm được ................ 17 TC
│  ├─ [AUTHZ] Hành động được phép
│  │   ├─ Super admin cập nhật tiến độ hồ sơ đơn vị khác, F5 còn số    INT02_001  P0
│  │   ├─ MTTQ xã tạo hồ sơ thủ công, hồ sơ có trong danh sách         INT02_002  P0
│  │   ├─ MTTQ tỉnh tạo hồ sơ cấp xã                                   INT02_003  P0
│  │   ├─ Đơn vị đang giữ chuyển bước, bước mới hiện trên hồ sơ        INT02_004  P0
│  │   ├─ Đơn vị đã chuyển đi mở chi tiết, thấy lịch sử                INT02_005  P0
│  │   ├─ Phối hợp cập nhật tiến độ, phần trăm đổi                     INT02_006  P0
│  │   ├─ Phối hợp thêm file, file hiện trong hồ sơ                    INT02_007  P0
│  │   ├─ Sở/ngành mở được tab Tự lập báo cáo                          INT02_008  P0
│  │   ├─ Viewer xem danh sách đúng đơn vị được gán, không nút ghi     INT02_009  P0
│  │   ├─ MTTQ xã và MTTQ tỉnh vào được cùng bộ màn nghiệp vụ          INT02_010  P1
│  │   ├─ Super admin sửa kết quả do đơn vị khác nhập                  INT02_011  P0
│  │   ├─ Super admin mở /admin/WorkflowConfig                         INT02_012  P0
│  │   └─ ADMIN_HDND tạo tài khoản, gán vai trò, tài khoản đăng nhập   INT02_013  P0
│  ├─ [ST] Vòng đời quyền
│  │   ├─ Cấp một quyền xem hồ sơ, đăng nhập, vào danh sách, không nút ghi  INT02_014  P1
│  │   └─ Đăng xuất rồi đăng nhập lại, cùng menu và cùng một thao tác được phép  INT02_015  P1
│  └─ [EP] Lớp dữ liệu
│      ├─ Mở hồ sơ đã hủy — trạng thái sau hủy chưa chốt               INT02_016  P1  [PENDING Q1]
│      └─ Tài khoản không vai trò đăng nhập, không thấy hồ sơ          INT02_017  P0
│
├─ UC-02  Backend từ chối khi thiếu quyền ............................. 12 TC
│  └─ [AUTHZ] UI + URL + phát lại request
│      ├─ HĐND, UBND, Sở: không nút Thêm, URL tạo hồ sơ bị chặn        INT02_018  P0
│      ├─ Phát lại request tạo hồ sơ bằng phiên Sở → từ chối, không thêm bản ghi  INT02_019  P0
│      ├─ Thiếu quyền hủy: không nút, API từ chối, trạng thái không đổi  INT02_020  P0
│      ├─ Thiếu quyền công khai: cùng ba lớp                           INT02_021  P0
│      ├─ Thiếu quyền chuyển quy trình: cùng ba lớp                    INT02_022  P0
│      ├─ Ngoài luồng mở URL chi tiết hồ sơ đơn vị khác → không thấy nội dung  INT02_023  P0
│      ├─ Chưa đăng nhập gọi request ghi → từ chối, dữ liệu không đổi  INT02_024  P0
│      ├─ DevTools hiện nút đã ẩn rồi bấm → server từ chối             INT02_025  P0
│      ├─ Vai trò nghiệp vụ mở Roles/Users và API đọc ma trận → bị chặn  INT02_026  P0
│      ├─ Đổi phương thức HTTP của request ghi → bị từ chối            INT02_027  P1
│      ├─ Gửi request ghi từ trang khác, không token                   INT02_028  P1  [PENDING Q2]
│      └─ Thông báo từ chối không có đường dẫn, tên bảng, stack        INT02_029  P2
│
├─ UC-03  Phạm vi dữ liệu theo đơn vị ................................. 6 TC
│  └─ [AUTHZ] Cùng vai trò, khác đơn vị
│      ├─ Hai MTTQ xã khác đơn vị, hai tập hồ sơ không giao, mỗi bên có hồ sơ  INT02_030  P0
│      ├─ Thẻ tổng, ô tìm, bộ lọc của đơn vị A chỉ ra hồ sơ của A      INT02_031  P0
│      ├─ Chế độ Theo dõi không có hồ sơ chưa từng gửi tới đơn vị      INT02_032  P0
│      ├─ Super admin thấy hồ sơ của cả hai đơn vị                     INT02_033  P0
│      ├─ Hai viewer khác đơn vị: cùng bộ nút, khác tập hồ sơ          INT02_034  P1
│      └─ Bản xuất (nếu màn có nút xuất) chỉ chứa hồ sơ trong phạm vi  INT02_035  P1
│
├─ UC-04  Phiên và thu hồi ............................................ 4 TC
│  └─ [ST] Quyền hết hiệu lực
│      ├─ Gỡ quyền khi đang đăng nhập, tải lại mất nút, request cũ bị từ chối  INT02_036  P0
│      ├─ Khoá tài khoản, tải lại về đăng nhập, request cũ bị từ chối  INT02_037  P0
│      ├─ Đăng xuất rồi bấm Back, không còn nội dung hồ sơ             INT02_038  P0
│      └─ Sửa cookie hoặc kho local giả vai trò, server vẫn theo quyền thật  INT02_039  P1
│      [BVA] thời hạn phiên ........................................... ⚠0  Q3
│
├─ UC-05  Ranh giới người đang giữ / đã chuyển / phối hợp ............. 8 TC
│  └─ [DT] Quan hệ với hồ sơ × thao tác
│      ├─ Không sửa dữ liệu của bước trước bước mình được giao         INT02_040  P0
│      ├─ Không sửa kết quả do đơn vị khác nhập                        INT02_041  P0
│      ├─ Phối hợp không công khai                                     INT02_042  P0
│      ├─ Phối hợp không hủy                                           INT02_043  P0
│      ├─ Phối hợp không chuyển quy trình                              INT02_044  P0
│      ├─ Đã chuyển đi: không chuyển bước                              INT02_045  P0
│      ├─ Đã chuyển đi: không công khai                                INT02_046  P0
│      └─ Phối hợp nhập kết quả của mình                               INT02_047  P1  [PENDING Q4]
│
├─ UC-06  Ai được đụng cấu hình quyền ................................. 4 TC
│  └─ [AUTHZ] Quản trị
│      ├─ Tài khoản không phải super admin: URL cấu hình quy trình bị chặn  INT02_048  P0
│      ├─ ADMIN_UBND không trình hồ sơ lên Trung ương; ADMIN_HDND làm được  INT02_049  P1
│      ├─ Tài khoản thường tự gán thêm vai trò cho mình qua request → từ chối  INT02_050  P0
│      └─ «Cấp tất cả các quyền» có gồm nhóm quản lý danh tính hay không  INT02_051  P1  [PENDING Q5]
│
└─ UC-07  Danh mục vai trò so với chữ «12 vai trò» .................... 1 TC
   └─ [EG] Lệch tài liệu
       └─ Liệt kê vai trò trên Identity, lập bảng chênh với số 12      INT02_052  P1  [PENDING Q6]

└─ [ET] Charter ET-01 · Soi menu và nút trên một hồ sơ · 45 phút
```

## Ma trận phủ

| UC | EP | BVA | DT | ST | EG | CL | AUTHZ | ET |
|---|---|---|---|---|---|---|---|---|
| UC-01 Đường thành công | 2 | – | – | 2 | – | – | 13 | – |
| UC-02 Backend từ chối | – | – | – | – | – | – | 12 | – |
| UC-03 Phạm vi dữ liệu | – | – | – | – | – | – | 6 | – |
| UC-04 Phiên và thu hồi | – | ⚠0 | – | 4 | – | – | – | – |
| UC-05 Ranh giới xử lý | – | – | 8 | – | – | – | – | – |
| UC-06 Cấu hình quyền | – | – | – | – | – | – | 4 | – |
| UC-07 Danh mục vai trò | – | – | – | – | 1 | – | – | – |
| Charter | – | – | – | – | – | – | – | 1 |

Tổng: happy 15 (INT02_001–015) · lớp dữ liệu thêm 2 (016–017) · không hợp lệ / từ chối 35 · `⚠0` = 1 (thời hạn phiên).

## Ma trận control

INT-02 không có ô nhập trong spec. Mỗi «control» dưới đây là một cửa kiểm quyền. Ô `–` là không có trạng thái mặc định kiểu placeholder, hoặc không có biên số.

| Control | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ | Biên |
|---|---|---|---|---|---|
| Nút cập nhật tiến độ | Hiện khi đang giữ hoặc phối hợp hoặc super admin (INT02_006) | Đơn vị đang giữ / super admin lưu được (INT02_001) | Phối hợp lưu được (INT02_006) | Đã chuyển đi, ngoài luồng (INT02_045, INT02_023) | – không có số |
| Nút thêm hồ sơ + URL tạo | MTTQ thấy nút (INT02_002) | MTTQ xã tạo được (INT02_002) | MTTQ tỉnh tạo hồ sơ cấp xã (INT02_003) | HĐND, UBND, Sở (INT02_018, INT02_019) | – |
| Nút chuyển bước | Hiện khi đang giữ (INT02_004) | Chuyển được, bước mới hiện (INT02_004) | Super admin trên hồ sơ đơn vị khác (nằm trong INT02_001 là tiến độ; chuyển bước super admin ghi nhận ở charter nếu chưa tách) | Đã chuyển đi, phối hợp (INT02_045, INT02_044 là Move không phải chuyển bước) | – |
| Nút hủy | – spec không mô tả nhãn mặc định | Đơn vị đang giữ hủy được — trạng thái sau hủy `[PENDING Q1]`, chưa có case thành công riêng | Super admin hủy được, cùng Q1 | Thiếu quyền, phối hợp (INT02_020, INT02_043) | – |
| Nút công khai | – | Đơn vị đang giữ công khai — case thành công chưa tách, xem chỗ hở Q7 | Super admin (R-03, R-06), chưa tách case thành công | Đã chuyển đi, phối hợp, thiếu quyền (INT02_046, INT02_042, INT02_021) | – |
| Nút chuyển quy trình | – | Đơn vị đang giữ chuyển được — case thành công chưa tách, Q7 | Super admin, Q7 | Phối hợp, thiếu quyền (INT02_044, INT02_022) | – |
| Ô tìm + thẻ tổng + lọc danh sách hồ sơ | Giá trị lọc mặc định `[PENDING Q8]` | Đơn vị A chỉ thấy hồ sơ của A (INT02_031) | Super admin thấy cả hai đơn vị (INT02_033) | Gõ mã hồ sơ ngoài phạm vi không ra nội dung (INT02_023) | – |
| URL `/admin/WorkflowConfig` | – | Super admin mở được (INT02_012) | – chỉ một vai trò được vào | Mọi tài khoản khác (INT02_048) | – |
| URL `/admin/Identity/Users` | – | ADMIN_HDND tạo và gán vai trò (INT02_013) | ADMIN_UBND cùng quyền tạo tài khoản (R-07), chưa tách bước riêng — gộp ghi trong INT02_013 | Vai trò nghiệp vụ (INT02_026) | – |
| Request ghi khi chưa đăng nhập | – | – không có «hợp lệ» cho khách | – | INT02_024 | – |
| Cookie / kho giả vai trò | – | Quyền thật sau đăng nhập lại (INT02_015) | – | INT02_039 | – |
| Thời hạn phiên | – | – | – | – | ⚠0 Q3 |

Đếm nháp: mặc định 4 · hợp lệ 15 · không hợp lệ 33. Nhánh công khai và chuyển quy trình đang thiếu case **thành công** (chỉ mới có case từ chối). Xem Q7.

## Charter ET-01 — Soi menu và nút trên một hồ sơ

- Khám phá: sidebar sau đăng nhập và khối nút trên một hồ sơ `QA-AUTOTEST` đang giữ
- Bằng: trình duyệt, tài khoản `QA-AT-mttq-xa`, `QA-AT-songanh`, `QA-AT-admin-super`
- Để phát hiện: nút có trên UI nhưng chưa có trong cây, menu có mục mà URL bị chặn
- Timebox: 45 phút
- Không đụng: xoá vai trò, seed, quyền 58, đổi mật khẩu hàng loạt

## Chỗ hở

| Q | Câu hỏi | Ảnh hưởng |
|---|---|---|
| Q1 | Sau Hủy tiếp nhận, hồ sơ đứng ở trạng thái và đơn vị nào? | INT02_016 chưa chấm được. Chưa viết case thành công «đơn vị đang giữ hủy» |
| Q2 | Request đổi dữ liệu từ trang khác (không token / sai Origin) có bị từ chối không? Spec im lặng | INT02_028 ghi nhận, Blocked |
| Q3 | Phiên quản trị sống bao nhiêu phút? | Không sinh BVA |
| Q4 | Đơn vị phối hợp có nhập được kết quả của mình không, và kết quả đó có tính là kết quả chính thức không? | INT02_047 Blocked |
| Q5 | «Cấp tất cả các quyền» có chủ đích gồm cả quản lý người dùng và vai trò không? | INT02_051 không chấm Fail |
| Q6 | «12 vai trò» trong danh sách chức năng còn là yêu cầu không? Identity đã đo 13 rồi 16 (thêm Ban dân chủ) | INT02_052 chỉ lập bảng chênh |
| Q7 | Có tách case thành công cho Công khai và Chuyển quy trình (đơn vị đang giữ + super admin) không? Cây hiện chỉ có nhánh từ chối | Thiếu 4 TC hợp lệ nếu duyệt tách |
| Q8 | Bộ lọc danh sách hồ sơ mặc định là gì («Đang xử lý» hay trống)? | Ô mặc định của control lọc |

## Việc sẽ làm sau khi duyệt

Thêm sheet `INT-02 Phân quyền` vào `projects/MTTQ/testcases/testcase_MTTQ.xlsx` (11 cột). Một dòng một case, đúng ID trên cây. Không sửa sheet chức năng khác. Không ghi đè bộ `PQ-*` cũ.
