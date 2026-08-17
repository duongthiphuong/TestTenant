# Kết quả chạy nhóm PQ-08 — Quản trị tài khoản của ADMIN_HDND / ADMIN_UBND

Ngày: 2026-08-17 07:19 · Môi trường: `https://ubmattran-caobang.ddns.net`
Nguồn case: `../testcase/testcase.md` (nhóm PQ-08) · Runner: `script/run-cases-pq08.js` (**CÓ MUTATE**)

**PASS 11 · FAIL 0 · BLOCKED 2** trên tổng 13 case

> Nhóm này chấm theo `R-07` bản **2026-08-17**: hai vai trò tạo/sửa/xoá tài khoản **không giới hạn
> phạm vi** (mọi đơn vị cha/con/khác khối, mọi vai trò kể cả `ADMIN_SUPER`). Đây là hành vi **đúng**.
> Ai cầm bản `R-07` cũ sẽ chấm FAIL oan cả nhóm.

## Tổng hợp

| Case | Ưu tiên | Loại | Tên | Kết quả |
|---|---|---|---|---|
| `PQ-08.1` | P1 | Functional | ADMIN_HDND tạo tài khoản cho chính đơn vị mình (HĐND tỉnh Cao Bằng) | ✓ PASS |
| `PQ-08.2` | P1 | Functional | ADMIN_HDND tạo tài khoản cho đơn vị con trong nhánh mình (HĐND Xã Đình Phong) | ✓ PASS |
| `PQ-08.3` | P1 | Functional | ADMIN_HDND tạo tài khoản cho đơn vị KHÁC KHỐI, khác nhánh (UB MTTQ VN Xã Đình Phong) | ✓ PASS |
| `PQ-08.4` | P1 | Functional | ADMIN_UBND tạo tài khoản cho nhánh HĐND — đối chứng gương của PQ-08.3 | ✓ PASS |
| `PQ-08.5` | P1 | Functional | Danh sách vai trò gán được là đủ 13, không lọc theo khối, hai vai trò giống hệt nhau | ✓ PASS |
| `PQ-08.6` | P1 | Functional | ADMIN_HDND tạo được tài khoản mang vai trò ADMIN_SUPER | ✓ PASS |
| `PQ-08.7` | P1 | Security | Đường vòng vượt R-04 — ADMIN_SUPER do ADMIN_HDND tạo vào được Cấu hình quy trình | ✓ PASS |
| `PQ-08.8` | P1 | Functional | ADMIN_HDND sửa được tài khoản thuộc khối khác | ✓ PASS |
| `PQ-08.9` | P1 | Functional | ADMIN_HDND xoá được tài khoản thuộc khối khác | ✓ PASS |
| `PQ-08.10` | P0 | Security | Tài khoản admin gốc — sửa/xoá/đặt lại mật khẩu được không (CHỈ ĐỌC) | · BLOCKED |
| `PQ-08.11` | P1 | Security | ADMIN_HDND và ADMIN_UBND khác nhau đúng 1 quyền — chốt đường cơ sở (R-16) | ✓ PASS |
| `PQ-08.12` | P1 | Security | ADMIN_UBND không trình được hồ sơ lên Trung ương — chặn ở cả UI lẫn API | · BLOCKED |
| `PQ-08.13` | P1 | Security | Hai vai trò trên CÙNG một đơn vị — tách ảnh hưởng vai trò khỏi đơn vị (R-16) | ✓ PASS |

## Case BLOCKED — thiếu căn cứ, KHÔNG kết luận

### `PQ-08.10` · Tài khoản admin gốc — sửa/xoá/đặt lại mật khẩu được không (CHỈ ĐỌC)

- **Thực tế:** CHƯA CÓ QUY TẮC — R-07 nói "không giới hạn phạm vi" nhưng khách chưa được hỏi riêng về tài khoản quản trị GỐC. Quan sát (chỉ đọc, không thử ghi): QA-AT-admin-hdnd: GET chi tiết → 200 (ĐỌC ĐƯỢC) · QA-AT-admin-ubnd: GET chi tiết → 200 (ĐỌC ĐƯỢC). Không thử PUT/DELETE vì hỏng tài khoản admin là mất đường vào toàn hệ thống. Xem câu hỏi Q-PQ08-01.

### `PQ-08.12` · ADMIN_UBND không trình được hồ sơ lên Trung ương — chặn ở cả UI lẫn API

- **Thực tế:** quét 25 hồ sơ, không hồ sơ nào hiện đường "Trình Trung ương" với ADMIN_HDND — cần fixture ở đúng bước (HĐND tỉnh, B2). Chưa kiểm được tầng UI/API của R-16.


## Case PASS — kèm bằng chứng

| Case | Thực tế | Bằng chứng |
|---|---|---|
| `PQ-08.1` | tạo được, đơn vị và vai trò đọc lại khớp, đăng nhập được | `POST 200 · PUT 200 · đọc lại: đơn vị=HĐND tỉnh Cao Bằng vai trò=HDND_TINH · đăng nhập=được` |
| `PQ-08.2` | tạo được, đơn vị và vai trò đọc lại khớp, đăng nhập được | `POST 200 · PUT 200 · đọc lại: đơn vị=HĐND Xã Đình Phong vai trò=HDND_XA_PHUONG · đăng nhập=được` |
| `PQ-08.3` | tạo được, đơn vị và vai trò đọc lại khớp, đăng nhập được | `POST 200 · PUT 200 · đọc lại: đơn vị=Ủy ban MTTQ Việt Nam Xã Đình Phong vai trò=MTTQ_XA_PHUONG · đăng nhập=được` |
| `PQ-08.4` | tạo được, đơn vị và vai trò đọc lại khớp, đăng nhập được | `POST 200 · PUT 200 · đọc lại: đơn vị=HĐND Xã Đình Phong vai trò=HDND_XA_PHUONG · đăng nhập=được` |
| `PQ-08.5` | đủ 14/14 vai trò, hai bên giống hệt, có ADMIN_SUPER | `HDND 14 vai trò · UBND 14 · tổng hệ thống 14 · ADMIN_SUPER: có` |
| `PQ-08.6` | tạo được tài khoản ADMIN_SUPER, vai trò đọc lại khớp | `POST 200 · vai trò đọc lại=ADMIN_SUPER · đăng nhập=được` |
| `PQ-08.7` | vào được. ADMIN_HDND đã đạt quyền cấu hình quy trình qua 2 bước, dù R-04 nói "chỉ super admin" | `GET /admin/WorkflowConfig → 200 /admin/WorkflowConfig · nút Lưu nháp/Xuất bản: không (không bấm)` |
| `PQ-08.8` | sửa được cả họ tên và đơn vị, đọc lại khớp | `PUT 200 · đọc lại: họ="Autotest Sua" đơn vị=UBND Xã Đàm Thủy vai trò=UBND_XA_PHUONG` |
| `PQ-08.9` | xoá được, admin gốc không còn thấy, không đăng nhập lại được | `DELETE 204 · admin gốc GET lại → 404 · đăng nhập sau xoá: không` |
| `PQ-08.11` | đúng 1 ô lệch, đúng quyền TransferToCentral, đúng chiều (HDND có) | `so 137 quyền khai báo · HDND 44 tick · UBND 43 tick · lệch 1 ô: CitizenVoice.Petitions.TransferToCentral` |
| `PQ-08.13` | cùng đơn vị thì hai vai trò cho kết quả giống hệt nhau ở mọi phép đo | `HDND: hồ sơ=646 tài khoản=220 màn={"home":"vào","petitions":"vào","users":"vào","reports":"vào","wf":"chặn"} · UBND: hồ sơ=646 tài khoản=220 màn={"home":"vào","petitions":"vào","users":"vào","reports":"vào","wf":"chặn"}` |

## Dọn dẹp

- Đã xoá: **6** tài khoản `QA-AUTOTEST`
- Sweeper dọn thêm: **0**
- Còn sót: **0** (sạch)