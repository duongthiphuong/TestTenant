# Ma trận test — Hoàn thành của đơn vị phối hợp (sau khi dev báo đã sửa 404)

> **Trạng thái: đã duyệt cây ngày 2026-12-10 bởi Trang.** Đã sinh case mẫu và bảng dữ liệu, đã áp dụng toàn bộ đề xuất review, đã xuất Excel bản đại diện. Chưa chạy ma trận trên UAT.
> Thực thi: ma trận đầy đủ chỉ chạy bằng automation. Trước khi chạy phải có QA ghi tên đồng ý số hồ sơ tạo trên UAT, tốc độ tối đa, khung giờ chạy, và cách dọn hồ sơ đã xóa mềm. Chưa có dòng đồng ý thì UC-05 ở trạng thái Not test.
> Đã chốt cho đợt này: sau Hoàn thành, đơn vị phối hợp tìm hồ sơ ở **Theo dõi**. Được tự tạo tài khoản `QA-AUTOTEST` gắn đúng đơn vị. Giữ cách phủ tiến độ đã đề xuất. Ngày 2026-12-10 Trang chốt giảm đơn vị: mỗi loại chọn một đại diện. Sở đại diện là Sở Văn hoá, Thể thao và Du lịch. UBND tỉnh, UBND xã, UBND phường, HĐND tỉnh, HĐND xã, HĐND phường, MTTQ tỉnh, MTTQ xã, MTTQ phường và Ban dân chủ mỗi loại một đại diện. Đơn vị chỉ có một cơ quan thì giữ chính đơn vị đó. Mỗi lần chuyển vẫn nhân các đại diện đang có trong danh sách của bước đó với tiến độ 0 đến 100. Chuyển xử lý chính tính là chuyển bước. Có chạy luồng xã/phường và chuyển quy trình.
> Ngày lập: 2026-12-10. Môi trường khảo sát: `https://ubmattran-caobang.ddns.net`.
> Thời điểm khảo sát danh sách đơn vị: 2026-12-10 16:57 (ICT).
> Tài khoản khảo sát: quản trị và các tài khoản luồng tỉnh. Hồ sơ khảo sát `KN-20261210-F3609827` đã xóa mềm, `deleted=true`.
> Nguồn: `R-02c`, `R-06`, `D-07` / `INT-04.6`, quan sát modal «Cập nhật tiến độ» ngày 2026-12-10.
> Triệu chứng cần bắt lại: đơn vị phối hợp bấm **Hoàn thành** thì lỗi **404**, sau đó hồ sơ **mất khỏi danh sách**.

## 0. Phạm vi

| Trong phạm vi | Ngoài phạm vi |
|---|---|
| Đơn vị phối hợp: Tiếp nhận, Lưu tiến độ, Hoàn thành, xác nhận | Công khai hồ sơ, hủy tiếp nhận như thao tác của đơn vị phối hợp (`R-02c` cấm) |
| Mọi đơn vị có trong danh sách giao phối hợp khi xử lý chính là Sở Xây dựng | Lane bảo mật |
| Mọi giá trị tiến độ mà ô nhập cho phép, và năm nút chọn nhanh | Hết hạn ngày của phối hợp (`D-07`: không assert khóa theo hạn) |
| Mọi nhánh bấm Hoàn thành quan sát được trên modal | Sửa hồ sơ `KN-20261210-E221C60A` của lượt trước |
| Mỗi lần chuyển hồ sơ trên luồng tỉnh, và luồng xã/phường nếu được duyệt | Kết luận VERIFIED cho case cũ: chưa có mã case đã fail |
| Sau Hoàn thành và sau chuyển: không 404, hồ sơ còn mở được, còn tìm được trên danh sách | |

## 1. Dữ kiện đã đo

- Khi xử lý chính là **Sở Xây dựng**, danh sách giao phối hợp có **189** đơn vị, trên **191** đơn vị tổ chức.
- Không có trong danh sách lúc đó: **Sở Xây dựng** (đang là xử lý chính) và **Ban dân chủ MTTQ Xã Đình Phong**.
- Modal «Cập nhật tiến độ» có nút chọn nhanh **0%, 25%, 50%, 75%, 100%**.
- Ô `AssignmentProgressPercent` là số, `min=0`, `max=100`, `step=1`, bắt buộc. Gợi ý trên ô: nhập số từ 0 đến 100%.
- Ô `AssignmentResultContent` bắt buộc.
- File không bắt buộc. Gợi ý trên modal: tối đa 20MB tổng cộng. Định dạng nhận được ghi trong `accept` của ô file.
- Nút trên modal: **Hoàn thành**, **Lưu**, **Hủy**. Hoàn thành mở hộp «Bạn chắc chắn?» với **Đồng ý** / **Hủy bỏ**.
- Trước Tiếp nhận, thẻ phối hợp ở «Chưa làm» và có nút **Tiếp nhận**. Sau Tiếp nhận, thẻ ở «Đang làm» và có **Cập nhật tiến độ**.
- Luồng tỉnh đã đi qua: Ban dân chủ MTTQ tỉnh (B1) → Ủy ban MTTQ tỉnh (B2) → HĐND tỉnh (B3) → UBND tỉnh (B4) → Sở Xây dựng (B5).
- Nút chuyển đã đọc được:
  - B1: Gửi MTTQ phân loại; Hủy tiếp nhận
  - B2: Quay lại Ban dân chủ; Chuyển HĐND tỉnh; Trả kết quả; Hủy tiếp nhận
  - B3: Quay lại phân loại MTTQ; Chuyển UBND tỉnh; Trình Trung ương; Trả kết quả
  - B4: Quay lại phân loại HĐND; Giao sở/ngành; Trả kết quả
  - B5: lần khảo sát này chưa đọc được danh sách nút (`actions` rỗng). Khi chạy sẽ đọc nút trên trang chi tiết, gồm chuyển xử lý chính nếu nút đó hiện.
- Quan sát lượt trước trên hồ sơ đang chạy: sau khi đơn vị giữ hồ sơ đổi, thẻ phối hợp trở lại «Chưa làm» và phải Tiếp nhận lại.

## 2. Cách phủ đề xuất

Đã duyệt nhân mọi đơn vị với mọi số tiến độ và mọi lần chuyển. Ngày 2026-12-10 phạm vi đơn vị được giảm còn một đại diện cho mỗi loại. Cách phủ tiến độ đã đề xuất vẫn giữ.

| Chiều | Cách phủ đề xuất |
|---|---|
| Đơn vị phối hợp | Giao lần lượt từng đơn vị có trong danh sách ứng viên của bước đang đứng. Mỗi đơn vị: Tiếp nhận, Hoàn thành ở 100%, Đồng ý, kiểm tra 404 và danh sách. |
| Tiến độ | Giữ đề xuất: trên Sở Văn hoá, Lưu từng số nguyên từ 0 đến 100 và Hoàn thành từng số nguyên từ 0 đến 100. Trên 18 đơn vị đại diện: Hoàn thành tại 0%, 25%, 50%, 75%, 100%. |
| Nhân đủ | Với mỗi nút chuyển, trước khi chuyển: mỗi đơn vị ứng viên của bước đó, mỗi số nguyên tiến độ từ 0 đến 100, Hoàn thành rồi mới chuyển. Sau mỗi lần chuyển, nếu bước đến còn giao phối hợp được: mỗi đơn vị ứng viên của bước đến, mỗi số nguyên từ 0 đến 100, Tiếp nhận rồi Hoàn thành. |
| Bấm Hoàn thành | Đủ nhánh ở mục UC-04, chạy trên Sở Văn hoá. |
| Chuyển hồ sơ | Mỗi nút chuyển tỉnh đã đọc, chuyển xử lý chính, và các nút chuyển của luồng xã/phường cùng chuyển quy trình. |
| Tài khoản | Hoàn thành bằng tài khoản của đúng đơn vị phối hợp. Đơn vị chưa có tài khoản thì tạo tài khoản `QA-AUTOTEST` gắn đúng đơn vị, vai trò lấy theo vai trò đang có trên tài khoản cùng loại đơn vị. |
| Danh sách sau Hoàn thành | Đơn vị phối hợp phải tìm thấy mã hồ sơ ở **Theo dõi**. Không thấy ở Theo dõi thì FAIL. |

Đại diện nhóm dùng cho năm mức chọn nhanh:

1. Sở Văn hoá, Thể thao và Du lịch
2. Sở Dân tộc và Tôn giáo
3. Công an tỉnh
4. HĐND tỉnh Cao Bằng
5. UBND tỉnh Cao Bằng
6. Ủy ban MTTQ Việt Nam tỉnh Cao Bằng
7. Ban dân chủ MTTQ tỉnh Cao Bằng
8. HĐND Xã Đình Phong
9. UBND Xã Đình Phong
10. Ủy ban MTTQ Việt Nam Xã Đình Phong
11. HĐND Phường Thục Phán
12. UBND Phường Thục Phán
13. Ủy ban MTTQ Việt Nam Phường Thục Phán
14. Thanh tra tỉnh
15. Ban Quản lý Khu kinh tế tỉnh Cao Bằng
16. Bộ Chỉ huy Quân sự tỉnh
17. Thi hành án dân sự tỉnh
18. Văn phòng UBND tỉnh

## 3. Bảng happy path

| UC | Đầu vào hợp lệ | Vai trò | Dữ liệu | Vòng đời | Case |
|---|---|---|---|---|---|
| UC-01 | Tiến độ 50%, có kết quả, bấm Hoàn thành rồi Đồng ý | Sở Văn hoá là đơn vị phối hợp | Hồ sơ `QA-AUTOTEST` mới, xử lý chính Sở Xây dựng | Đang làm → Hoàn thành | INT04_026 |
| UC-01 | Tiến độ 100%, có kết quả, bấm Hoàn thành rồi Đồng ý | Sở Văn hoá là đơn vị phối hợp | Hồ sơ `QA-AUTOTEST` mới | Đang làm → Hoàn thành | INT04_027 |
| UC-02 | Tiến độ 100%, có kết quả | Từng đơn vị trong 189 tên | Mỗi đơn vị một hồ sơ `QA-AUTOTEST` | Chưa làm → Đang làm → Hoàn thành | INT04_030 … |
| UC-03 | Lưu tiến độ 0 | Sở Văn hoá | Hồ sơ `QA-AUTOTEST` | Đang làm | INT04_230 |
| UC-03 | Hoàn thành tại tiến độ 100 | Sở Văn hoá | Hồ sơ `QA-AUTOTEST` | Đang làm → Hoàn thành | INT04_431 |
| UC-04 | Hoàn thành đủ hai trường bắt buộc, không đính file | Sở Văn hoá | Hồ sơ `QA-AUTOTEST` | Đang làm → Hoàn thành | INT04_540 |
| UC-05 | Hoàn thành 50% rồi chuyển bước | Đơn vị đang giữ hồ sơ và Sở Văn hoá | Hồ sơ `QA-AUTOTEST` | Trước chuyển → sau chuyển | INT04_560 |
| UC-06 | Tìm mã hồ sơ trên danh sách sau Hoàn thành | Đơn vị đang giữ và đơn vị phối hợp | Hồ sơ vừa hoàn thành phối hợp | Sau Hoàn thành | INT04_590 |

## 4. Cây phạm vi

```
FEATURE: Hoàn thành đơn vị phối hợp sau sửa 404
         prefix INT04    dự kiến 572989 TC + 1 charter cho phần tỉnh đã đếm được
         cộng thêm chuyển xử lý chính theo từng đơn vị nhận, và toàn bộ luồng xã/phường cùng chuyển quy trình
         sau khi đọc được nút chuyển của các luồng đó

├─ UC-01  Tái hiện triệu chứng đã báo .............................. 4 TC
│  ├─ [ST] Sở Văn hoá mở từ danh sách, Hoàn thành 50%, Đồng ý
│  │      không 404; trang chi tiết mở được; mã hồ sơ còn trên danh sách     INT04_026  P0
│  ├─ [ST] Cùng đường, Hoàn thành 100%, Đồng ý                              INT04_027  P0
│  ├─ [ST] Mở bằng đường /admin/Petitions/Detail kèm returnUrl danh sách
│  │      rồi Hoàn thành 50%                                                  INT04_028  P0
│  └─ [ST] Mở từ danh sách, đường chi tiết không có tiền tố /admin,
│         Hoàn thành 50%, rồi quay lại danh sách theo returnUrl              INT04_029  P0
│
├─ UC-02  Từng đơn vị phối hợp ...................................... 191 TC
│  ├─ [EP] 189 đơn vị trong phụ lục, mỗi đơn vị một case:
│  │      giao đơn vị đó, Tiếp nhận, Hoàn thành 100%, Đồng ý
│  │      ghi HTTP của CompleteAssignment và của trang sau chuyển hướng
│  │      mã hồ sơ còn tìm được trên danh sách                               INT04_030  P0
│  ├─ [EP] Sở Xây dựng làm phối hợp khi xử lý chính là một sở khác           INT04_219  P1
│  └─ [EG] Ban dân chủ MTTQ Xã Đình Phong không có trong danh sách
│         lúc xử lý chính là Sở Xây dựng: ghi lại danh sách, không chấm đạt  INT04_220  P2
│
├─ UC-03  Tiến độ .................................................... 302 TC
│  ├─ [EP] Lưu từng số nguyên 0..100 trên Sở Văn hoá, mỗi số một case
│  │      thẻ vẫn Đang làm; hồ sơ còn trên danh sách                         INT04_230  P1
│  ├─ [EP] Hoàn thành từng số nguyên 0..100 trên Sở Văn hoá
│  │      không 404; thẻ Hoàn thành đúng số đã chọn; hồ sơ còn trên danh sách INT04_331  P0
│  ├─ [EP] 18 đơn vị đại diện × Hoàn thành 0, 25, 50, 75, 100                INT04_432  P1
│  ├─ [EP] Bấm từng nút chọn nhanh rồi Lưu, trên Sở Văn hoá                  INT04_522  P1
│  ├─ [BVA] Để trống tiến độ rồi Hoàn thành: không gửi được                  INT04_527  P0
│  ├─ [BVA] Nhập -1 rồi Hoàn thành: ghi hành vi thật                         INT04_528  P1
│  ├─ [BVA] Nhập 101 rồi Hoàn thành: ghi hành vi thật                        INT04_529  P1
│  ├─ [BVA] Nhập 1.5 rồi Hoàn thành: ghi hành vi thật                        INT04_530  P2
│  └─ [EG] Nhập chữ vào ô tiến độ rồi Hoàn thành: ghi hành vi thật           INT04_531  P2
│
├─ UC-04  Các cách bấm Hoàn thành .................................... 16 TC
│  ├─ [ST] Khi thẻ còn Chưa làm: ghi nút đang hiện, chưa có Cập nhật tiến độ INT04_532  P0
│  ├─ [CL] Mở Cập nhật tiến độ rồi bấm Hủy: thẻ chưa Hoàn thành             INT04_533  P1
│  ├─ [CL] Hoàn thành khi trống kết quả xử lý: không gửi được               INT04_534  P0
│  ├─ [CL] Hoàn thành khi trống cả tiến độ và kết quả: không gửi được       INT04_535  P0
│  ├─ [CL] Hoàn thành rồi Hủy bỏ trên hộp xác nhận: chưa hoàn thành          INT04_536  P0
│  ├─ [CL] Hoàn thành rồi đóng hộp xác nhận bằng nút đóng nếu nút đó có     INT04_537  P1
│  ├─ [CL] Hoàn thành rồi nhấn Esc: ghi hành vi thật                         INT04_538  P2
│  ├─ [CL] Hoàn thành rồi Đồng ý: thẻ Hoàn thành                             INT04_539  P0
│  ├─ [EP] Hoàn thành không đính file                                        INT04_540  P0
│  ├─ [EP] Hoàn thành có đính một file .txt hợp lệ                           INT04_541  P1
│  ├─ [EP] Hoàn thành có đính nhiều file                                     INT04_542  P2
│  ├─ [BVA] File tổng dung lượng vượt mức 20MB ghi trên modal: ghi hành vi   INT04_543  P2
│  ├─ [EG] File ngoài danh sách accept: ghi hành vi thật                     INT04_544  P2
│  ├─ [ST] Lưu tiến độ, mở lại, rồi Hoàn thành                               INT04_545  P0
│  ├─ [EG] Bấm Đồng ý hai lần liên tiếp: ghi số request và trạng thái cuối   INT04_546  P1
│  └─ [ST] Sau khi thẻ đã Hoàn thành, ghi nút còn lại và thử mở lại nếu còn  INT04_547  P1
│
├─ UC-05  Mỗi lần chuyển hồ sơ ....................................... 572468 TC cho 15 nút tỉnh; cộng chuyển xử lý chính, luồng xã và chuyển quy trình
│  ├─ [ST] Trước mỗi nút chuyển tỉnh: mỗi đơn vị ứng viên × mỗi tiến độ 0..100
│  │      Tiếp nhận, Hoàn thành, Đồng ý, rồi bấm nút chuyển đó
│  │      không 404; đơn vị phối hợp thấy mã hồ sơ ở Theo dõi sau Hoàn thành
│  │      sau chuyển: đơn vị nhận còn thấy mã hồ sơ
│  │      đơn vị phối hợp không còn thấy hồ sơ, vì đã chuyển bước
│  │      B1 có 188 ứng viên và 2 nút; B2, B3, B5 có 189 ứng viên
│  │      B2 có 4 nút; B3 có 4 nút; B4 có 189 ứng viên và 3 nút; B5 có 2 nút
│  │      tổng trước chuyển: 286133 case                                      INT04_600  P0
│  ├─ [ST] Sau mỗi lần chuyển tỉnh, nếu bước đến còn giao phối hợp được:
│  │      mỗi đơn vị ứng viên của bước đến × mỗi tiến độ 0..100
│  │      Tiếp nhận, Hoàn thành, Đồng ý
│  │      không 404; đơn vị phối hợp thấy mã hồ sơ ở Theo dõi
│  │      số lượng tạm tính 286335 nếu bước đến vẫn có 189 ứng viên          INT04_601  P0
│  ├─ [ST] Chuyển xử lý chính sang từng đơn vị nhận đọc được lúc chạy
│  │      tính là chuyển bước: sau chuyển, đơn vị phối hợp không còn thấy hồ sơ
│  │      trước chuyển: mỗi đơn vị ứng viên × mỗi tiến độ 0..100             INT04_602  P0
│  └─ [ST] Luồng xã/phường và chuyển quy trình: đọc nút chuyển trên trang
│         rồi nhân cùng cách: mỗi đơn vị ứng viên × mỗi tiến độ 0..100
│         trước và sau từng lần chuyển                                      INT04_603  P1
│
├─ UC-06  Hồ sơ còn trên danh sách ................................... 6 TC
│  ├─ [ST] Sau Hoàn thành, đơn vị đang giữ tìm mã ở Đang xử lý               INT04_590  P0
│  ├─ [ST] Sau Hoàn thành, đơn vị đang giữ tìm mã ở Theo dõi                  INT04_591  P0
│  ├─ [ST] Sau Hoàn thành, đơn vị phối hợp tìm mã ở Theo dõi
│  │      không thấy ở Theo dõi thì FAIL                                      INT04_592  P0
│  ├─ [ST] Sau Hoàn thành, mở lại chi tiết từ dòng trên danh sách             INT04_593  P0
│  ├─ [ST] Sau chuyển bước, đơn vị cũ tìm mã ở Theo dõi                       INT04_594  P0
│  └─ [ST] Sau chuyển bước, đơn vị nhận tìm mã ở Đang xử lý                   INT04_595  P0
│
├─ UC-07  Nhiều đơn vị phối hợp cùng lúc ............................. 2 TC
│  ├─ [ST] Giao Sở Văn hoá và Sở Công Thương; Sở Văn hoá Hoàn thành 50%;
│  │      Sở Công Thương vẫn cập nhật được; hồ sơ còn trên danh sách         INT04_596  P1
│  └─ [ST] Cả hai cùng Hoàn thành; hồ sơ còn trên danh sách                   INT04_597  P1
│
└─ ET-01  Charter 45 phút · sau Hoàn thành, đổi bộ lọc danh sách và
          tìm lại mã hồ sơ · một người chạy
```

Số case UC-02 bắt đầu từ INT04_030, mỗi đơn vị một mã, theo thứ tự phụ lục.
Số case UC-05 là chỗ giữ. Khi chạy, mỗi nút chuyển đọc được sẽ có case riêng, nên số cuối phụ thuộc số nút ở B5, luồng xã và chuyển quy trình.

## 5. Cách chấm triệu chứng

| Quan sát | Cách ghi |
|---|---|
| `CompleteAssignment` hoặc trang sau đó trả 404, hoặc màn hình là trang 404 | FAIL |
| Sau Hoàn thành, mã hồ sơ không còn ở cả Đang xử lý lẫn Theo dõi của đơn vị đang giữ, và không mở lại được từ danh sách | FAIL |
| Sau Hoàn thành, đơn vị phối hợp không thấy mã hồ sơ ở Theo dõi | FAIL |
| Sau chuyển bước, kể cả chuyển xử lý chính, đơn vị phối hợp không còn thấy hồ sơ | Đúng `D-07` / `INT-04.6` theo phạm vi đã chốt cho đợt này. Không gộp với việc hồ sơ mất khỏi danh sách của đơn vị đang giữ |
| Thiếu tài khoản của đơn vị, hoặc không tạo được tài khoản đúng vai trò | BLOCKED |
| Loại đơn vị chưa quan sát được vai trò xử lý | BLOCKED. Hiện gồm Công an tỉnh, Thi hành án dân sự tỉnh, và Bộ Chỉ huy Quân sự tỉnh vì tài khoản đang gắn đơn vị này chỉ có vai trò xem |
| Bước không có nút giao phối hợp | Ghi nhận. Không chấm FAIL vì không giao được |

Mỗi case tạo hồ sơ `QA-AUTOTEST` riêng, xóa mềm sau case, rồi đọc lại để xác nhận đã mất khỏi danh sách thường.

## 6. Ma trận phủ kỹ thuật

| | EP | BVA | DT | ST | EG | CL | ET |
|---|---|---|---|---|---|---|---|
| UC-01 triệu chứng | – | – | – | 4 | – | – | – |
| UC-02 từng đơn vị | 190 | – | – | – | 1 | – | – |
| UC-03 tiến độ | 297 | 4 | – | – | 1 | – | – |
| UC-04 cách bấm Hoàn thành | 3 | 1 | – | 3 | 3 | 6 | – |
| UC-05 chuyển hồ sơ | – | – | – | 572468 | – | – | – |
| UC-06 danh sách | – | – | – | 6 | – | – | 1 |
| UC-07 nhiều đơn vị | – | – | – | 2 | – | – | – |

## 7. Ma trận control

| Control | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ | Biên |
|---|---|---|---|---|---|
| Nút chọn nhanh tiến độ | Chưa chọn, ô trống | 50% | 0%, 25%, 75%, 100% | – | 0% và 100% |
| Ô số tiến độ | Trống, placeholder 0 | 50 | từng số nguyên 0..100 | trống; -1; 101; 1.5; chữ | 0 và 100 |
| Ô kết quả xử lý | Trống | một câu kết quả | nội dung sau khi đã Lưu | trống | chưa có giới hạn độ dài trong tài liệu; không đặt ngưỡng |
| Ô file | Chưa có file | không đính file | một file .txt; nhiều file | ngoài danh sách accept | tổng dung lượng vượt 20MB ghi trên modal |
| Nút Tiếp nhận | Hiện khi Chưa làm | bấm Tiếp nhận | Tiếp nhận lại sau khi thẻ về Chưa làm | – | – |
| Nút Cập nhật tiến độ | Hiện khi Đang làm | mở modal | mở lại sau khi Lưu | – | – |
| Nút Lưu | Có trên modal | Lưu một mức tiến độ | Lưu từng số nguyên 0..100 | Lưu khi thiếu trường bắt buộc, ghi hành vi | Lưu 0 và 100 |
| Nút Hoàn thành | Có trên modal | Hoàn thành rồi Đồng ý | từng mức tiến độ; có file; không file | thiếu tiến độ; thiếu kết quả | Hoàn thành ở 0 và 100 |
| Nút Hủy trên modal | Có trên modal | bấm Hủy | – | – | – |
| Hộp xác nhận | Hiện sau Hoàn thành | Đồng ý | Hủy bỏ; nút đóng; Esc | – | bấm Đồng ý hai lần |
| Danh sách hồ sơ | Đang xử lý | tìm mã sau Hoàn thành | Theo dõi; mở chi tiết từ dòng | – | sau chuyển bước |

Tổng control: mặc định đã ghi theo quan sát modal; hợp lệ và không hợp lệ nằm trong các case ở mục 4.

## 8. Chỗ hở còn lại

1. Đã chốt: sau Hoàn thành, đơn vị phối hợp tìm hồ sơ ở Theo dõi.
2. Đã chốt: tự tạo tài khoản. Vai trò lấy theo tài khoản cùng loại đơn vị đang có trên hệ thống. Công an tỉnh và Thi hành án dân sự tỉnh chưa có tài khoản để đọc vai trò. Bộ Chỉ huy Quân sự tỉnh hiện chỉ có tài khoản vai trò xem.
3. Đã chốt: giữ cách phủ tiến độ đã đề xuất.
4. Đã chốt: chuyển xử lý chính tính là chuyển bước.
5. Đã chốt: chạy thêm luồng xã/phường và chuyển quy trình. Tài khoản xã `QA-AT-mttq-xa-a`, `QA-AT-hdnd-xa-a`, `QA-AT-ubnd-xa-a` đăng nhập không vào được bằng mật khẩu chung đã ghi cho tài khoản `QA-AT-*`. `QA-AUTOTEST-ban-xa` cũng không vào được. Khi chạy, nếu vẫn không đăng nhập được thì các case xã ghi BLOCKED.
6. Đã chốt: nhân mọi đơn vị với mọi số tiến độ từ 0 đến 100 và mọi lần chuyển.

Nút chuyển tỉnh đã đọc lại ngày 2026-12-10:
- B1, 188 đơn vị ứng viên: Gửi MTTQ phân loại; Hủy tiếp nhận
- B2, 189 đơn vị ứng viên: Quay lại Ban dân chủ; Chuyển HĐND tỉnh; Trả kết quả; Hủy tiếp nhận
- B3, 189 đơn vị ứng viên: Quay lại phân loại MTTQ; Chuyển UBND tỉnh; Trình Trung ương; Trả kết quả
- B4, 189 đơn vị ứng viên: Quay lại phân loại HĐND; Giao sở/ngành; Trả kết quả
- B5, 189 đơn vị ứng viên: Quay lại UBND giao việc; Gửi đánh giá

Vai trò đọc được trên tài khoản cùng loại:
- Sở, Ban Quản lý Khu kinh tế tỉnh, Thanh tra tỉnh, Văn phòng UBND tỉnh: `SO_NGANH_UBND_TINH`
- Ban dân chủ MTTQ tỉnh: `BAN_DAN_CHU_TINH`
- Ủy ban MTTQ tỉnh: `MTTQ_TINH`
- HĐND tỉnh: `HDND_TINH`
- UBND tỉnh: `UBND_TINH`
- MTTQ xã và MTTQ phường: `MTTQ_XA_PHUONG`
- HĐND xã và HĐND phường: `HDND_XA_PHUONG`
- UBND xã và UBND phường: `UBND_XA_PHUONG`

## 9. Phụ lục — 189 đơn vị trong danh sách giao phối hợp

Điều kiện đo: hồ sơ cấp tỉnh, xử lý chính là Sở Xây dựng, ngày 2026-12-10.

| STT | Đơn vị |
|---|---|
| 1 | Ban dân chủ MTTQ tỉnh Cao Bằng |
| 2 | Ban Quản lý Khu kinh tế tỉnh Cao Bằng |
| 3 | Bộ Chỉ huy Quân sự tỉnh |
| 4 | Công an tỉnh |
| 5 | HĐND Phường Nùng Trí Cao |
| 6 | HĐND Phường Tân Giang |
| 7 | HĐND Phường Thục Phán |
| 8 | HĐND tỉnh Cao Bằng |
| 9 | HĐND Xã Bạch Đằng |
| 10 | HĐND Xã Bảo Lạc |
| 11 | HĐND Xã Bảo Lâm |
| 12 | HĐND Xã Bế Văn Đàn |
| 13 | HĐND Xã Ca Thành |
| 14 | HĐND Xã Canh Tân |
| 15 | HĐND Xã Cần Yên |
| 16 | HĐND Xã Cô Ba |
| 17 | HĐND Xã Cốc Pàng |
| 18 | HĐND Xã Đàm Thủy |
| 19 | HĐND Xã Đình Phong |
| 20 | HĐND Xã Đoài Dương |
| 21 | HĐND Xã Độc Lập |
| 22 | HĐND Xã Đông Khê |
| 23 | HĐND Xã Đức Long |
| 24 | HĐND Xã Hạ Lang |
| 25 | HĐND Xã Hà Quảng |
| 26 | HĐND Xã Hạnh Phúc |
| 27 | HĐND Xã Hòa An |
| 28 | HĐND Xã Huy Giáp |
| 29 | HĐND Xã Hưng Đạo |
| 30 | HĐND Xã Khánh Xuân |
| 31 | HĐND Xã Kim Đồng |
| 32 | HĐND Xã Lũng Nặm |
| 33 | HĐND Xã Lý Bôn |
| 34 | HĐND Xã Lý Quốc |
| 35 | HĐND Xã Minh Khai |
| 36 | HĐND Xã Minh Tâm |
| 37 | HĐND Xã Nam Quang |
| 38 | HĐND Xã Nam Tuấn |
| 39 | HĐND Xã Nguyên Bình |
| 40 | HĐND Xã Nguyễn Huệ |
| 41 | HĐND Xã Phan Thanh |
| 42 | HĐND Xã Phục Hòa |
| 43 | HĐND Xã Quang Hán |
| 44 | HĐND Xã Quảng Lâm |
| 45 | HĐND Xã Quang Long |
| 46 | HĐND Xã Quang Trung |
| 47 | HĐND Xã Quảng Uyên |
| 48 | HĐND Xã Sơn Lộ |
| 49 | HĐND Xã Tam Kim |
| 50 | HĐND Xã Thạch An |
| 51 | HĐND Xã Thành Công |
| 52 | HĐND Xã Thanh Long |
| 53 | HĐND Xã Thông Nông |
| 54 | HĐND Xã Tĩnh Túc |
| 55 | HĐND Xã Tổng Cọt |
| 56 | HĐND Xã Trà Lĩnh |
| 57 | HĐND Xã Trùng Khánh |
| 58 | HĐND Xã Trường Hà |
| 59 | HĐND Xã Vinh Quý |
| 60 | HĐND Xã Xuân Trường |
| 61 | HĐND Xã Yên Thổ |
| 62 | Sở Công Thương |
| 63 | Sở Dân tộc và Tôn giáo |
| 64 | Sở Giáo dục và Đào tạo |
| 65 | Sở Khoa học và Công nghệ |
| 66 | Sở Ngoại vụ |
| 67 | Sở Nội vụ |
| 68 | Sở Nông nghiệp và Môi trường |
| 69 | Sở Tài chính |
| 70 | Sở Tư pháp |
| 71 | Sở Văn hoá, Thể thao và Du lịch |
| 72 | Sở Y tế |
| 73 | Thanh tra tỉnh |
| 74 | Thi hành án dân sự tỉnh |
| 75 | UBND Phường Nùng Trí Cao |
| 76 | UBND Phường Tân Giang |
| 77 | UBND Phường Thục Phán |
| 78 | UBND tỉnh Cao Bằng |
| 79 | UBND Xã Bạch Đằng |
| 80 | UBND Xã Bảo Lạc |
| 81 | UBND Xã Bảo Lâm |
| 82 | UBND Xã Bế Văn Đàn |
| 83 | UBND Xã Ca Thành |
| 84 | UBND Xã Canh Tân |
| 85 | UBND Xã Cần Yên |
| 86 | UBND Xã Cô Ba |
| 87 | UBND Xã Cốc Pàng |
| 88 | UBND Xã Đàm Thủy |
| 89 | UBND Xã Đình Phong |
| 90 | UBND Xã Đoài Dương |
| 91 | UBND Xã Độc Lập |
| 92 | UBND Xã Đông Khê |
| 93 | UBND Xã Đức Long |
| 94 | UBND Xã Hạ Lang |
| 95 | UBND Xã Hà Quảng |
| 96 | UBND Xã Hạnh Phúc |
| 97 | UBND Xã Hòa An |
| 98 | UBND Xã Huy Giáp |
| 99 | UBND Xã Hưng Đạo |
| 100 | UBND Xã Khánh Xuân |
| 101 | UBND Xã Kim Đồng |
| 102 | UBND Xã Lũng Nặm |
| 103 | UBND Xã Lý Bôn |
| 104 | UBND Xã Lý Quốc |
| 105 | UBND Xã Minh Khai |
| 106 | UBND Xã Minh Tâm |
| 107 | UBND Xã Nam Quang |
| 108 | UBND Xã Nam Tuấn |
| 109 | UBND Xã Nguyên Bình |
| 110 | UBND Xã Nguyễn Huệ |
| 111 | UBND Xã Phan Thanh |
| 112 | UBND Xã Phục Hòa |
| 113 | UBND Xã Quang Hán |
| 114 | UBND Xã Quảng Lâm |
| 115 | UBND Xã Quang Long |
| 116 | UBND Xã Quang Trung |
| 117 | UBND Xã Quảng Uyên |
| 118 | UBND Xã Sơn Lộ |
| 119 | UBND Xã Tam Kim |
| 120 | UBND Xã Thạch An |
| 121 | UBND Xã Thành Công |
| 122 | UBND Xã Thanh Long |
| 123 | UBND Xã Thông Nông |
| 124 | UBND Xã Tĩnh Túc |
| 125 | UBND Xã Tổng Cọt |
| 126 | UBND Xã Trà Lĩnh |
| 127 | UBND Xã Trùng Khánh |
| 128 | UBND Xã Trường Hà |
| 129 | UBND Xã Vinh Quý |
| 130 | UBND Xã Xuân Trường |
| 131 | UBND Xã Yên Thổ |
| 132 | Ủy ban MTTQ Việt Nam Phường Nùng Trí Cao |
| 133 | Ủy ban MTTQ Việt Nam Phường Tân Giang |
| 134 | Ủy ban MTTQ Việt Nam Phường Thục Phán |
| 135 | Ủy ban MTTQ Việt Nam tỉnh Cao Bằng |
| 136 | Ủy ban MTTQ Việt Nam Xã Bạch Đằng |
| 137 | Ủy ban MTTQ Việt Nam Xã Bảo Lạc |
| 138 | Ủy ban MTTQ Việt Nam Xã Bảo Lâm |
| 139 | Ủy ban MTTQ Việt Nam Xã Bế Văn Đàn |
| 140 | Ủy ban MTTQ Việt Nam Xã Ca Thành |
| 141 | Ủy ban MTTQ Việt Nam Xã Canh Tân |
| 142 | Ủy ban MTTQ Việt Nam Xã Cần Yên |
| 143 | Ủy ban MTTQ Việt Nam Xã Cô Ba |
| 144 | Ủy ban MTTQ Việt Nam Xã Cốc Pàng |
| 145 | Ủy ban MTTQ Việt Nam Xã Đàm Thủy |
| 146 | Ủy ban MTTQ Việt Nam Xã Đình Phong |
| 147 | Ủy ban MTTQ Việt Nam Xã Đoài Dương |
| 148 | Ủy ban MTTQ Việt Nam Xã Độc Lập |
| 149 | Ủy ban MTTQ Việt Nam Xã Đông Khê |
| 150 | Ủy ban MTTQ Việt Nam Xã Đức Long |
| 151 | Ủy ban MTTQ Việt Nam Xã Hạ Lang |
| 152 | Ủy ban MTTQ Việt Nam Xã Hà Quảng |
| 153 | Ủy ban MTTQ Việt Nam Xã Hạnh Phúc |
| 154 | Ủy ban MTTQ Việt Nam Xã Hòa An |
| 155 | Ủy ban MTTQ Việt Nam Xã Huy Giáp |
| 156 | Ủy ban MTTQ Việt Nam Xã Hưng Đạo |
| 157 | Ủy ban MTTQ Việt Nam Xã Khánh Xuân |
| 158 | Ủy ban MTTQ Việt Nam Xã Kim Đồng |
| 159 | Ủy ban MTTQ Việt Nam Xã Lũng Nặm |
| 160 | Ủy ban MTTQ Việt Nam Xã Lý Bôn |
| 161 | Ủy ban MTTQ Việt Nam Xã Lý Quốc |
| 162 | Ủy ban MTTQ Việt Nam Xã Minh Khai |
| 163 | Ủy ban MTTQ Việt Nam Xã Minh Tâm |
| 164 | Ủy ban MTTQ Việt Nam Xã Nam Quang |
| 165 | Ủy ban MTTQ Việt Nam Xã Nam Tuấn |
| 166 | Ủy ban MTTQ Việt Nam Xã Nguyên Bình |
| 167 | Ủy ban MTTQ Việt Nam Xã Nguyễn Huệ |
| 168 | Ủy ban MTTQ Việt Nam Xã Phan Thanh |
| 169 | Ủy ban MTTQ Việt Nam Xã Phục Hòa |
| 170 | Ủy ban MTTQ Việt Nam Xã Quang Hán |
| 171 | Ủy ban MTTQ Việt Nam Xã Quảng Lâm |
| 172 | Ủy ban MTTQ Việt Nam Xã Quang Long |
| 173 | Ủy ban MTTQ Việt Nam Xã Quang Trung |
| 174 | Ủy ban MTTQ Việt Nam Xã Quảng Uyên |
| 175 | Ủy ban MTTQ Việt Nam Xã Sơn Lộ |
| 176 | Ủy ban MTTQ Việt Nam Xã Tam Kim |
| 177 | Ủy ban MTTQ Việt Nam Xã Thạch An |
| 178 | Ủy ban MTTQ Việt Nam Xã Thành Công |
| 179 | Ủy ban MTTQ Việt Nam Xã Thanh Long |
| 180 | Ủy ban MTTQ Việt Nam Xã Thông Nông |
| 181 | Ủy ban MTTQ Việt Nam Xã Tĩnh Túc |
| 182 | Ủy ban MTTQ Việt Nam Xã Tổng Cọt |
| 183 | Ủy ban MTTQ Việt Nam Xã Trà Lĩnh |
| 184 | Ủy ban MTTQ Việt Nam Xã Trùng Khánh |
| 185 | Ủy ban MTTQ Việt Nam Xã Trường Hà |
| 186 | Ủy ban MTTQ Việt Nam Xã Vinh Quý |
| 187 | Ủy ban MTTQ Việt Nam Xã Xuân Trường |
| 188 | Ủy ban MTTQ Việt Nam Xã Yên Thổ |
| 189 | Văn phòng UBND tỉnh |

Hai đơn vị tổ chức không có trong danh sách lúc đo: Sở Xây dựng; Ban dân chủ MTTQ Xã Đình Phong.
