# Blueprint — Cấu hình quy trình xử lý (`/admin/WorkflowConfig`)

> **QA duyệt nguyên trạng 2026-10-05** (gõ `ok`, cổng 2), chấp nhận gộp G1–G6.
> Jordan review 6/10 (36 phát hiện) → QA chọn **«tất cả»** 2026-10-05. Bộ cuối: **170 case QT01–QT170**.
> Cây §2 giữ ID của bản duyệt (QT01–QT166). ID cuối xem bảng đổi ID ở §9.
> Sheet đích: `Quy trình` trong `Testcase_MTTQ.xlsx`.
> Ngày dựng: 2026-10-05 · Người dựng: Morgan (AI) · QA duyệt: Duong Phuong

## 0. Nguồn và giới hạn của blueprint

| Nguồn | Dùng cho |
|---|---|
| `docs/_converted/tra-loi-cau-hoi-1.2.5__Sheet1.csv` dòng 5 (khách trả lời) | Yêu cầu gốc: cấu hình bước, đơn vị tiếp nhận, điều kiện chuyển bước, trạng thái, vai trò, SLA, nhánh xã/tỉnh, chuyển cấp; **mỗi phiên bản có thời điểm hiệu lực, lịch sử, xác định hồ sơ áp dụng phiên bản nào**; cán bộ xử lý thường không được đổi quy trình |
| `docs/chung/luong-nghiep-vu.md` §0.4 (khảo sát UAT 2026-08-10) | QT_TINH 6 bước, QT_XA 4 bước, nhãn `ĐÃ XUẤT BẢN v1` / `BẢN NHÁP v1.1`, 8 mã trạng thái, «Loại xử lý chính» một lựa chọn, 4 cờ hành động đặc biệt, tab SLA |
| `docs/phanquyen/luong-tiep-nhan-ho-so.md` §2–§5 (đo 2026-08-12) | Ô «Trạng thái hồ sơ», «Trạng thái sau khi lưu phân loại», «Trạng thái sau khi hoàn thành»; nút chuyển bước thêm/xoá/kéo-thả, nhãn, màu, «Yêu cầu nhập lý do»; cờ «Cho phép chuyển quy trình»; SLA 3 ô; «Kết quả/hoàn thành: mỗi QT chỉ một bước»; trang Edit render bằng JS |
| `docs/phanquyen/ma-tran-quyen.md` quyền 38/39/40/57 · `nghiep-vu.md` R-04 | Phân quyền |
| `decisions.md`, `pending/README.md` | Không có mục nào về màn này. Q-MTTQ-45 đang mở |

**Giới hạn:** không có tài liệu đặc tả màn hình. Danh sách control dựng từ hai lần khảo sát tháng 8.
Lượt dò lại giao diện ngày 2026-10-05 **không chạy được** (bộ lọc quyền chặn đăng nhập UAT). Mọi
control dưới đây vì vậy chưa xác minh lại trên bản hiện tại. Q-MTTQ-120 xin QA cho phép dò chỉ đọc
hoặc tự xác nhận danh sách control.

## 1. Rủi ro và cách chạy an toàn — đọc trước

Màn này đổi **luồng xử lý thật của toàn hệ thống** trên UAT dùng chung, nơi có hồ sơ công dân thật.

| Loại case | Rủi ro | Cách chạy |
|---|---|---|
| Chỉ xem | Không | Chạy bình thường |
| Sửa rồi **Lưu nháp** | Đè lên bản nháp `v1.1` có thể là việc dở của người khác | Tiên quyết: chụp/ghi lại cấu hình nháp hiện tại. «Sau case»: trả lại đúng giá trị cũ rồi Lưu nháp, chạy bất kể kết quả (R-35). Được phép — D-11 (Q-MTTQ-121 đã chốt 05/10): khôi phục bằng API, đọc lại so nội dung |
| **Xuất bản** | Đổi luồng của mọi hồ sơ mới trên UAT | **BLOCKED** đến khi QA trả lời Q-MTTQ-122 (được xuất bản trên UAT không, ai hoàn nguyên, khung giờ nào) |
| Hiệu lực lên hồ sơ | Cần xuất bản trước | Như trên. Mỗi case tạo hồ sơ mới tiền tố `QA-AUTOTEST` (R-38), dọn bằng `admin`, kiểm cả «Xem hồ sơ đã xóa» (R-31) |

## 2. Cây blueprint

```
FEATURE: Cấu hình quy trình xử lý      prefix QT (đề xuất)      dự kiến 166 TC + 2 charter
│
├─ UC-01  Danh sách quy trình (/admin/WorkflowConfig) ........................ 8 TC
│  ├─ [HP]  Mở danh sách bằng admin_A, thấy QT_TINH và QT_XA kèm nhãn phiên bản  QT01  P0
│  ├─ [CL]  Giao diện chung (checklist §1) ...................................... 5
│  │   ├─ Tiêu đề màn, breadcrumb, mục menu được làm nổi bật, tiêu đề tab          QT02  P3
│  │   ├─ Thứ tự Tab / Shift+Tab qua các nút của lưới                              QT03  P3
│  │   ├─ Zoom 50% → 200% không vỡ lưới                                            QT04  P3
│  │   ├─ Mở /admin/WorkflowConfig/Edit/KHONG_TON_TAI → trang lỗi tiếng Việt,      QT05  P2
│  │   │  không lộ stack trace
│  │   └─ F5 trên danh sách giữ nguyên dữ liệu, không lỗi                          QT06  P3
│  ├─ [CL]  Lưới (checklist §15.2) — hiển thị cột ................................ 2
│  │   ├─ Đủ cột, chép nguyên văn tên cột [PENDING Q-MTTQ-120]                      QT07  P2
│  │   └─ Nhãn phiên bản đúng dạng «ĐÃ XUẤT BẢN vX» / «BẢN NHÁP vX.Y»              QT08  P1
│  │       (đối chiếu baseline 10/08, lệch thì chép nguyên văn)
│  └─ –     Phân trang / sắp xếp / tìm kiếm (§15.1, 15.3, 13.2): chỉ 2 dòng, khảo sát
│           không thấy ô tìm hay nút sắp xếp → không áp dụng
│
├─ UC-02  Mở màn cấu hình một quy trình (Edit/{mã}) ............................ 5 TC
│  ├─ [HP]  Mở QT_TINH: danh sách bước tải xong, chép nguyên văn tên và số bước     QT09  P0
│  │        (baseline 6 bước)
│  ├─ [HP]  Mở QT_XA: tương tự (baseline 4 bước)                                   QT10  P0
│  ├─ [EG]  Chữ «Đang tải bước…» biến mất, không kẹt sau khi tải (trang render JS)  QT11  P2
│  ├─ [CL]  Một bước có đủ nhóm cấu hình: thông tin chung, nút chuyển bước,         QT12  P1
│  │        hành động đặc biệt, SLA, chuyển quy trình — đây cũng là case kiểm kê control
│  └─ [EG]  Màn Edit cho biết đang sửa phiên bản nào [PENDING Q-MTTQ-123]          QT13  P1
│
├─ UC-03  Thông tin chung của bước ............................................ 41 TC
│  ├─ Ô «Tên bước» — textbox, checklist §2.1 giữ nguyên toàn bộ ................. 19
│  │   ├─ [CL]  Mặc định: hiện tên bước hiện tại, sửa được                         QT14  P2
│  │   ├─ [HP]  Đổi thành «QA-AUTOTEST Phân loại MTTQ tỉnh» → Lưu nháp → mở lại   QT15  P1
│  │   │        và F5 vẫn thấy tên mới. Sau case: trả tên cũ, Lưu nháp
│  │   ├─ [EP]  Để trống → [PENDING Q-MTTQ-124 bắt buộc?]; nếu bắt buộc:            QT16  P1
│  │   │        thông báo tiếng Việt, viền đỏ, focus vào ô
│  │   ├─ [EP]  Toàn khoảng trắng «     » → như để trống                             QT17  P2
│  │   ├─ [EP]  «  QA-AUTOTEST trim  » → [PENDING Q-MTTQ-125 cắt hay giữ]           QT18  P2
│  │   ├─ [EP]  Tiếng Việt có dấu, hoa/thường, số: «Bước Thẩm Định 2026»            QT19  P2
│  │   ├─ [EP]  Gõ bằng Telex (ký tự đang gõ dở không làm sai giá trị)              QT20  P3
│  │   ├─ [EP]  Ký tự đặc biệt @ # $ % ^ * ~ / \ , | ; : ( ) { } [ ] + = ? ! _ -    QT21  P2
│  │   │        và «--», «/*», «{{ }}», «${ }»: lưu và hiện lại nguyên văn
│  │   ├─ [EP]  Emoji riêng «QA-AUTOTEST 😀» (R-36)                                  QT22  P2
│  │   ├─ [EP]  Chữ dựng sẵn (NFC) và tổ hợp (NFD) cùng chữ «Thẩm định»             QT23  P3
│  │   ├─ [EP]  Dán chuỗi có xuống dòng và tab vào ô một dòng                       QT24  P3
│  │   ├─ [EP]  Chỉ có NBSP / ký tự zero-width → như toàn khoảng trắng              QT25  P3
│  │   │        [PENDING Q-MTTQ-125]
│  │   ├─ [EP]  Chuỗi «null», «undefined», «0», «O'Brien», «Anh-Tuấn»               QT26  P3
│  │   ├─ [EG]  Chuỗi 10.000 ký tự (không có max) → ghi nhận; sàn: không 5xx,       QT27  P2
│  │   │        không stack trace (R-28)
│  │   ├─ [BVA] max−1 / max / max+1 / dán vượt max ................. ⚠0 Q-MTTQ-126
│  │   ├─ [BVA] độ dài tính theo ký tự hay byte ...................... ⚠0 Q-MTTQ-126
│  │   ├─ –     min length: tên bước không có min trong tài liệu (ghi rõ, không sinh)
│  │   ├─ [EG]  XSS «<img src=x onerror="document.title='XSS'">»: lưu, hiện dạng   QT28  P0
│  │   │        chữ ở màn Edit và danh sách, tiêu đề tab không đổi (R-19)
│  │   ├─ [EG]  Bỏ «required»/«maxlength» bằng DevTools rồi Lưu nháp → server       QT29  P1
│  │   │        vẫn chặn [phụ thuộc Q-MTTQ-124]
│  │   ├─ [EP]  Ctrl+V, kéo-thả chữ, Ctrl+Z → giá trị cuối đi qua cùng kiểm tra     QT30  P3
│  │   ├─ [CL]  Thông báo lỗi tiếng Việt, đúng chính tả, không hiện thông báo      QT31  P3
│  │   │        mặc định tiếng Anh của trình duyệt
│  │   └─ [CL]  Mở lại sau Lưu nháp và F5: đúng giá trị (gộp vào QT15?) — xem câu hỏi gộp G1
│  │
│  ├─ Ô «Loại xử lý chính» — droplist, checklist §3 giữ nguyên ................. 12
│  │   ├─ [CL]  Mặc định = giá trị của bước                                         QT32  P2
│  │   ├─ [CL]  Danh sách đủ 5 giá trị: MTTQ · HĐND · UBND · Sở/ngành ·            QT33  P1
│  │   │        Xử lý chính của bước trước; không trùng, không thừa
│  │   ├─ [CL]  Thứ tự giá trị [PENDING Q-MTTQ-127]                                 QT34  P3
│  │   ├─ [CL]  Mở/đóng danh sách bằng click, click ra ngoài                        QT35  P3
│  │   ├─ [HP]  Đổi B4 QT_TINH từ Sở/ngành sang UBND → Lưu nháp → mở lại thấy UBND  QT36  P1
│  │   │        Sau case: trả Sở/ngành, Lưu nháp
│  │   ├─ [EP]  Mỗi giá trị còn lại chọn được và lưu được (4 giá trị, 1 case/giá trị  QT37–QT40  P2
│  │   │        theo mẫu đã chấp nhận «không gộp option dropdown»)
│  │   ├─ [EP]  Ctrl/Shift+click chỉ giữ 1 giá trị                                  QT41  P3
│  │   ├─ [EP]  Bỏ trống (nếu có dòng rỗng) → [PENDING Q-MTTQ-124]                   QT42  P2
│  │   ├─ [DT]  B1 chọn «Xử lý chính của bước trước» (B1 không có bước trước)       QT43  P1
│  │   │        → [PENDING Q-MTTQ-128] ghi nhận; sàn R-28
│  │   ├─ –     Giá trị dài / danh sách dài / cuộn: 5 giá trị ngắn, không áp dụng
│  │   └─ –     Bàn phím (Enter/mũi tên/Esc): chưa có yêu cầu, gộp vào QT03? → G2
│  │
│  ├─ Ô «Trạng thái hồ sơ» — droplist, checklist §3 ............................. 6
│  │   ├─ [CL]  Mặc định = trạng thái đang gán cho bước                             QT44  P2
│  │   ├─ [CL]  Danh sách = 8 mã + «— Không gán —»                                  QT45  P1
│  │   ├─ [HP]  B2 QT_XA đổi sang «HĐND đã phân loại» → Lưu nháp → mở lại. Sau case QT46  P1
│  │   ├─ [EP]  Chọn «— Không gán —» → Lưu nháp → mở lại. Sau case                  QT47  P2
│  │   ├─ [CROSS] Thêm trạng thái QA-AUTOTEST ở Danh mục Trạng thái → có trong      QT48  P2
│  │   │        dropdown này. Sau case: xoá trạng thái thử, kiểm mất khỏi dropdown
│  │   └─ [CROSS] Trạng thái đang được bước dùng bị ngưng/xoá ở danh mục →          QT49  P2
│  │            [PENDING Q-MTTQ-129] ghi nhận màn Edit hiện gì
│  │
│  └─ «Trạng thái sau khi lưu phân loại» / «sau khi hoàn thành» — droplist ........ 4
│      ├─ [CL]  Mặc định «sau khi hoàn thành» = PUBLIC_DONE — Đã xử lý (seed)       QT50  P2
│      ├─ [HP]  Đổi «sau khi hoàn thành» → Lưu nháp → mở lại. Sau case              QT51  P2
│      ├─ [CL]  Mặc định «sau khi lưu phân loại» của B1                              QT52  P2
│      └─ [HP]  Đổi «sau khi lưu phân loại» → Lưu nháp → mở lại. Sau case           QT53  P2
│      (Hai ô này chỉ lấy 4 case cốt lõi của §3, phần còn lại trùng ô Trạng thái hồ sơ → G3)
│
├─ UC-04  Thêm / xoá / đổi thứ tự BƯỚC ..................................... ○ chưa phủ
│  └─ ○  Khách yêu cầu «cấu hình các bước xử lý», nhưng chưa ai thấy nút thêm/xoá
│        bước trên màn. Chờ Q-MTTQ-120. Có nút thì áp đủ §13.6 (≈18 case)
│
├─ UC-05  Nút chuyển bước của một bước ....................................... 33 TC
│  ├─ [HP]  Thêm nút «QA-AUTOTEST Chuyển thử» ở B1 QT_XA, đích B3 → Lưu nháp →     QT54  P1
│  │        mở lại thấy nút, đúng nhãn, đúng đích. Sau case: xoá nút, Lưu nháp
│  ├─ Danh sách nút động — checklist §13.6 giữ nguyên .......................... 17
│  │   ├─ [CL]  Nút «+ Thêm» hiển thị đúng                                          QT55  P3
│  │   ├─ [CL]  Thêm 1 dòng: đủ control mặc định (nhãn, đích, màu, lý do, xoá)      QT56  P2
│  │   ├─ [CL]  Thêm 5 dòng liên tiếp, mỗi dòng độc lập                             QT57  P3
│  │   ├─ [CL]  Thêm ở bước chưa có nút nào (B4 QT_XA chỉ có RETURN)                 QT58  P2
│  │   ├─ [CL]  Thêm ở bước đã có vài nút (B2 QT_TINH)                              QT59  P2
│  │   ├─ [BVA] Giới hạn số nút tối đa ................................ ⚠0 Q-MTTQ-130
│  │   ├─ [CL]  Thêm → xoá → thêm: dòng mới về mặc định                             QT60  P3
│  │   ├─ [CL]  Thêm khi dòng khác đang nhập dở: dữ liệu dòng đó còn                QT61  P2
│  │   ├─ [CL]  Dòng cũ đang lỗi vẫn thêm được dòng mới? [PENDING Q-MTTQ-130]       QT62  P3
│  │   ├─ [CL]  Focus vào ô đầu của dòng mới                                        QT63  P3
│  │   ├─ [EG]  Click «+ Thêm» nhanh 5 lần chỉ thêm đúng 5 dòng                     QT64  P3
│  │   ├─ [CL]  Thao tác Thêm bằng Tab + Enter/Space                                QT65  P3
│  │   ├─ [CL]  Lưu nháp + F5: các dòng giữ đúng                                    QT66  P1
│  │   ├─ [CL]  Xoá dòng giữa / dòng cuối / dòng duy nhất                          QT67–QT69  P2
│  │   ├─ [CL]  Xoá có hỏi xác nhận không [PENDING Q-MTTQ-130]                      QT70  P3
│  │   └─ [EP]  Hai nút cùng đích, cùng nhãn → [PENDING Q-MTTQ-131]                 QT71  P2
│  ├─ Ô «Nhãn nút» — textbox, rút gọn từ §2.1 (đề xuất, xem G4) ................. 7
│  │   ├─ [CL]  Mặc định: dòng mới để trống                                          QT72  P3
│  │   ├─ [EP]  Nhãn tiếng Việt có dấu «Chuyển HĐND xã» lưu được                    QT73  P2
│  │   ├─ [EP]  Để trống → [PENDING Q-MTTQ-124]                                     QT74  P1
│  │   ├─ [EP]  Toàn khoảng trắng → như để trống                                     QT75  P2
│  │   ├─ [EP]  Ký tự đặc biệt và «<b>đậm</b>» → hiện nguyên văn                    QT76  P2
│  │   ├─ [EP]  Emoji riêng (R-36)                                                   QT77  P3
│  │   ├─ [EG]  XSS document.title ở nhãn nút → không chạy ở màn Edit               QT78  P0
│  │   └─ [BVA] max nhãn nút ........................................... ⚠0 Q-MTTQ-126
│  ├─ Ô «Bước đích» — droplist, §3 phần cốt lõi .................................. 4
│  │   ├─ [CL]  Danh sách = các bước của cùng quy trình; có chính bước đang sửa?    QT79  P1
│  │   │        [PENDING Q-MTTQ-131]
│  │   ├─ [HP]  Đổi đích của nút thử → Lưu nháp → mở lại                             QT80  P2
│  │   ├─ [EP]  Bỏ trống đích → [PENDING Q-MTTQ-124]                                 QT81  P1
│  │   └─ [EP]  Đích là bước của quy trình khác không có trong danh sách             QT82  P2
│  ├─ Ô «Yêu cầu nhập lý do» — checkbox, §6.1 giữ nguyên ........................ 5
│  │   ├─ [CL]  Mặc định ở dòng mới [PENDING Q-MTTQ-130]                             QT83  P3
│  │   ├─ [CL]  Click khi chưa tích → tích; click lần nữa → bỏ                      QT84  P2
│  │   ├─ [CL]  Click vào nhãn đổi trạng thái                                        QT85  P3
│  │   ├─ [CL]  Space khi focus đổi trạng thái                                       QT86  P3
│  │   └─ [HP]  Tích → Lưu nháp → mở lại vẫn tích; bỏ tích → Lưu nháp → mở lại      QT87  P1
│  ├─ [CL]  Ô «Màu» ................................................ ○ chưa rõ loại control, Q-MTTQ-120
│  └─ [CL]  Kéo-thả đổi thứ tự 2 nút → Lưu nháp → mở lại đúng thứ tự mới. Sau case QT88  P2
│
├─ UC-06  Hành động đặc biệt và chuyển quy trình của bước ...................... 16 TC
│  ├─ Cờ «Hủy tiếp nhận» — checkbox, §6.1 giữ nguyên ............................. 6
│  │   ├─ [CL]  Mặc định ở B1 QT_TINH = trạng thái đang cấu hình                    QT89  P2
│  │   ├─ [HP]  Tắt ở B1 → Lưu nháp → mở lại thấy tắt. Sau case: bật lại           QT90  P1
│  │   ├─ [HP]  Bật ở B2 (đang tắt) → Lưu nháp → mở lại. Sau case                    QT91  P2
│  │   ├─ [CL]  Click nhãn / Space đổi trạng thái                                    QT92  P3
│  │   ├─ [CL]  F5 khi chưa lưu → về trạng thái đã lưu (ghi nhận theo trình duyệt)  QT93  P3
│  │   └─ [CL]  Với vai trò chỉ xem: cờ bị khoá                                     QT94  P1
│  ├─ [HP]  «Công khai hồ sơ»: bật/tắt → Lưu nháp → mở lại. Sau case               QT95  P2
│  ├─ [HP]  «Phân loại hồ sơ»: bật/tắt → Lưu nháp → mở lại. Sau case               QT96  P2
│  ├─ [HP]  «Kết quả/hoàn thành»: chuyển từ B4 sang B3 QT_XA → Lưu nháp. Sau case  QT97  P1
│  ├─ [DT]  Bật «Kết quả/hoàn thành» ở bước thứ hai («mỗi QT chỉ một bước»)          QT98  P1
│  │        → chặn ở đâu, thông báo gì [PENDING Q-MTTQ-132]
│  ├─ [HP]  «Cho phép chuyển quy trình» B1 QT_XA: đích QT_TINH/B1, «Có lý do» →     QT99  P1
│  │        Lưu nháp → mở lại
│  ├─ [CL]  Mặc định: B4 QT_XA không có chuyển quy trình (baseline 12/08)            QT100 P2
│  ├─ [DT]  Bật chuyển quy trình mà không chọn đích → [PENDING Q-MTTQ-124]         QT101 P2
│  ├─ [DT]  Đích chuyển quy trình trỏ về chính quy trình đang sửa                    QT102 P2
│  │        → [PENDING Q-MTTQ-131]
│  └─ [CL]  Ô «Giao đơn vị phối hợp» có trong nhóm hành động không                  QT103 P3
│           (khảo sát ghi handler, chưa ghi cờ) [PENDING Q-MTTQ-120]
│  (Ba cờ Công khai / Phân loại / Kết quả chỉ lấy case bật-tắt-lưu, phần §6.1 còn lại
│   trùng cờ Hủy tiếp nhận → G5)
│
├─ UC-07  SLA của bước ......................................................... 30 TC
│  ├─ «Áp dụng SLA cho bước này» — checkbox điều khiển 2 ô số (§6.1 + §8.3) ....... 4
│  │   ├─ [CL]  Mặc định theo bước; 2 ô số ở trạng thái tương ứng                    QT104 P2
│  │   ├─ [CL]  Bỏ tích → 2 ô số khoá/ẩn [PENDING Q-MTTQ-133]                       QT105 P2
│  │   ├─ [CL]  Tích lại → giá trị cũ còn hay mất [PENDING Q-MTTQ-133]               QT106 P3
│  │   └─ [HP]  Tích + Lưu nháp → mở lại; bỏ tích + Lưu nháp → mở lại. Sau case      QT107 P1
│  ├─ «Số ngày SLA» — ô số, checklist §2.7 giữ nguyên ............................ 14
│  │   ├─ [CL]  Mặc định: hiện số đang cấu hình                                      QT108 P2
│  │   ├─ [HP]  Nhập 5 → Lưu nháp → mở lại thấy 5. Sau case                          QT109 P1
│  │   ├─ [EP]  0 → [PENDING Q-MTTQ-134]                                             QT110 P1
│  │   ├─ [EP]  −1 → bị chặn                                                          QT111 P1
│  │   ├─ [EP]  «abc» → ô không nhận chữ                                             QT112 P2
│  │   ├─ [EP]  «@#$%» → không nhận                                                  QT113 P2
│  │   ├─ [EP]  2.5 → [PENDING Q-MTTQ-134 làm tròn hay chặn]                         QT114 P2
│  │   ├─ [EP]  Chỉ khoảng trắng → ô rỗng hoặc 0                                     QT115 P3
│  │   ├─ [EP]  Để trống khi đang tích SLA → [PENDING Q-MTTQ-124]                    QT116 P1
│  │   ├─ [EP]  «1e5», «+5», «007» → chặn hoặc chuẩn hoá [PENDING Q-MTTQ-134]       QT117 P3
│  │   ├─ [EG]  2147483648 (vượt int32) → báo lỗi, không lưu sai im lặng            QT118 P2
│  │   ├─ [EG]  999999999999 → báo lỗi hoặc hiện đủ; sàn R-28                        QT119 P2
│  │   ├─ [EG]  Bỏ giới hạn bằng DevTools, gửi −1 → server chặn                      QT120 P1
│  │   ├─ [BVA] min / max số ngày ...................................... ⚠0 Q-MTTQ-134
│  │   └─ [CL]  Định dạng hiển thị / locale «1.000» ................... ⚠0 Q-MTTQ-134
│  ├─ «Cảnh báo trước (ngày)» — ô số, §2.7 rút gọn (G6) ........................... 9
│  │   ├─ [CL]  Mặc định                                                              QT121 P2
│  │   ├─ [HP]  SLA 5, cảnh báo 2 → Lưu nháp → mở lại. Sau case                     QT122 P1
│  │   ├─ [EP]  0                                                                     QT123 P2
│  │   ├─ [EP]  −1                                                                    QT124 P2
│  │   ├─ [EP]  «abc»                                                                 QT125 P3
│  │   ├─ [EP]  1.5                                                                   QT126 P3
│  │   ├─ [EP]  Để trống                                                              QT127 P2
│  │   ├─ [DT]  Cảnh báo 5 = SLA 5 → [PENDING Q-MTTQ-135]                            QT128 P1
│  │   └─ [DT]  Cảnh báo 6 > SLA 5 → [PENDING Q-MTTQ-135]                            QT129 P1
│  └─ [DT]  Đang có SLA ở bước rồi bỏ tích, Lưu nháp: số cũ còn lưu không             QT130 P3
│           [PENDING Q-MTTQ-133]                                                   (+3 case hợp lệ
│                                                                                    gộp vào QT107)
│
├─ UC-08  Lưu nháp ............................................................. 8 TC
│  ├─ [HP]  Sửa 1 ô → Lưu nháp → thông báo thành công, nhãn «BẢN NHÁP» ở danh sách  QT131 P0
│  ├─ [ST]  Vòng đời: Lưu nháp → đăng xuất → đăng nhập lại → nháp còn                QT132 P1
│  ├─ [EG]  Double-click Lưu nháp → một lần lưu, số phiên bản không nhảy 2          QT133 P1
│  ├─ [EG]  Back sau khi lưu → không gửi lại                                         QT134 P2
│  ├─ [EG]  Lưu nháp khi không đổi gì → ghi nhận (phiên bản có tăng không)          QT135 P3
│  ├─ [EG]  Rời trang khi chưa lưu → [PENDING Q-MTTQ-136]                            QT136 P2
│  ├─ [EG]  Hai tab cùng sửa nháp, tab sau lưu → [PENDING Q-MTTQ-137]               QT137 P2
│  └─ [EG]  Lưu nháp lỗi (dữ liệu sai) → giữ nguyên form, không mất dữ liệu đã nhập QT138 P1
│
├─ UC-09  Xuất bản phiên bản ............. 8 TC — BLOCKED đến khi chốt Q-MTTQ-122
│  ├─ [HP]  Xuất bản nháp → danh sách «ĐÃ XUẤT BẢN» tăng phiên bản                  QT139 P0
│  ├─ [ST]  Xuất bản khi không có nháp → nút khoá/ẩn [PENDING Q-MTTQ-123]           QT140 P2
│  ├─ [CL]  Popup xác nhận (nếu có): Huỷ → không xuất bản                           QT141 P1
│  ├─ [EG]  Double-click Xuất bản → một phiên bản                                   QT142 P1
│  ├─ [ST]  Sau xuất bản: bản nháp còn hay mất [PENDING Q-MTTQ-123]                 QT143 P2
│  ├─ [DT]  Xuất bản cấu hình có 2 bước «Kết quả/hoàn thành» → chặn [Q-MTTQ-132]    QT144 P1
│  ├─ [CL]  Lịch sử phiên bản, thời điểm hiệu lực (yêu cầu khách) [Q-MTTQ-123]      QT145 P1
│  └─ [CL]  Nút «Khôi phục bản nháp mặc định»: không vai trò nào có quyền 57 →      QT146 P2
│           nếu nút hiện thì bấm phải bị chặn (A2)
│
├─ UC-10  Hiệu lực cấu hình lên hồ sơ (CROSS) ........ 10 TC — mỗi case tạo hồ sơ mới
│  ├─ [CROSS] Lưu nháp KHÔNG đổi hồ sơ mới: đổi tên B1 trong nháp → tạo hồ sơ       QT147 P0
│  │          QA-AUTOTEST → «Giai đoạn» vẫn tên cũ. Chạy được ngay
│  ├─ [CROSS] Sau xuất bản: hồ sơ mới mang tên bước mới            [BLOCKED Q122]   QT148 P0
│  ├─ [CROSS] Nút chuyển bước mới hiện ở chi tiết hồ sơ, bấm sang đúng đích        QT149 P0
│  ├─ [CROSS] «Yêu cầu nhập lý do» bật → bấm nút phải nhập lý do                     QT150 P1
│  ├─ [CROSS] Trạng thái gán cho bước → hồ sơ tới bước đọc đúng trạng thái           QT151 P1
│  ├─ [CROSS] Tắt «Hủy tiếp nhận» ở B1 → hồ sơ ở B1 không còn nút Hủy                QT152 P1
│  ├─ [CROSS] Tắt «Công khai hồ sơ» → không còn nút công khai                        QT153 P1
│  ├─ [CROSS] SLA N ngày → «Hạn xử lý» = lúc đơn vị nhận + N [PENDING Q-MTTQ-138]   QT154 P1
│  ├─ [ST]    Hồ sơ tạo TRƯỚC xuất bản bám phiên bản nào [PENDING Q-MTTQ-123]       QT155 P0
│  └─ [CROSS] Hồ sơ cho biết đang áp dụng phiên bản nào [PENDING Q-MTTQ-123]        QT156 P1
│
├─ UC-11  Phân quyền (AUTHZ) .................................................. 9 TC
│  ├─ [HP]    admin_A (super admin) thấy Lưu nháp + Xuất bản                         QT157 P0
│  ├─ [AUTHZ] Chưa đăng nhập mở /admin/WorkflowConfig → về trang đăng nhập          QT158 P0
│  ├─ [AUTHZ] ADMIN_HDND (quyền 38, không 39/40): xem được, không có Lưu nháp/       QT159 P0
│  │          Xuất bản (PQ-08.7 đã thấy vậy 08/2026)
│  ├─ [AUTHZ] MTTQ xã (quyền 38): xem được — cố ý? [Q-MTTQ-45 đang mở]              QT160 P1
│  ├─ [AUTHZ] ADMIN_UBND (không quyền 38): menu ẩn, URL thẳng bị chặn               QT161 P0
│  ├─ [AUTHZ] VIEWER_TINH: bị chặn                                                    QT162 P1
│  ├─ [AUTHZ] Vai trò chỉ xem gửi yêu cầu Lưu nháp bằng cURL chép từ admin (R-18)    QT163 P0
│  │          → bị từ chối, cấu hình không đổi
│  ├─ [AUTHZ] Yêu cầu Lưu nháp thiếu antiforgery token → bị từ chối (CSRF)          QT164 P1
│  └─ [AUTHZ] Hết phiên khi đang sửa → Lưu nháp đưa về đăng nhập, không 5xx        QT165 P2
│
├─ UC-12  An toàn thông tin khác ............................................... 1 TC
│  └─ [EG]  /admin/WorkflowConfig/Edit/QT_TINH' or '1'='1 → không lỗi SQL, không lộ QT166 P1
│
├─ [ET]  Charter ET-01 · Phiên bản và hồ sơ đang chạy · 60 phút (sau khi chốt Q122)
└─ [ET]  Charter ET-02 · Sửa cấu hình liên tục nhiều ô rồi lưu, tìm mất dữ liệu · 45 phút
```

## 3. Chỗ hở — cần quyết trước khi gen

Số câu hỏi tiếp nối sổ gốc (cuối là Q-MTTQ-119). Sẽ ghi vào `pending/README.md` khi chốt xuất.

| Mã | Câu hỏi | Ảnh hưởng | Hỏi ai |
|---|---|---|---|
| Q-MTTQ-120 | Danh sách control hiện tại của màn (chưa dò lại từ 12/08). Có nút thêm/xoá **bước** không? Ô «Màu» là loại gì? Có cờ «Giao đơn vị phối hợp»? | UC-04 chưa phủ (≈18 case), QT07, QT103, ô Màu | QA cho phép dò chỉ đọc, hoặc Dev |
| ~~Q-MTTQ-121~~ | Đã chốt 05/10 → D-11: được sửa bản nháp, khôi phục sau từng case | Mọi case Lưu nháp (≈90) | QA |
| Q-MTTQ-122 | Được **xuất bản** trên UAT không? Ai hoàn nguyên, khung giờ nào? Hay có hệ riêng? | UC-09, UC-10 trừ QT147 (17 case BLOCKED) | QA Lead / PO |
| Q-MTTQ-123 | (một phần đã chốt 06/10 → D-12) Phiên bản: hồ sơ đang chạy bám bản cũ hay sang bản mới? Thời điểm hiệu lực đặt thế nào? Xem lịch sử ở đâu? Sau xuất bản nháp còn không? | QT13, QT140, QT143, QT145, QT155, QT156 | BA / Dev |
| ~~Q-MTTQ-124~~ | Đã chốt 06/10 → D-12: Ô nào bắt buộc: tên bước, loại xử lý chính, nhãn nút, bước đích, số ngày SLA, đích chuyển quy trình? Câu thông báo? | QT16, QT29, QT42, QT74, QT81, QT101, QT116 | BA |
| ~~Q-MTTQ-125~~ | Đã chốt 06/10 → D-12: Tên bước: cắt khoảng trắng đầu cuối? NBSP/zero-width coi là trắng? | QT18, QT25 | Dev |
| Q-MTTQ-126 | Độ dài tối đa tên bước, nhãn nút; tính theo ký tự hay byte | ⚠0: ≈8 case BVA chưa sinh | BA / Dev |
| ~~Q-MTTQ-127~~ | Đã chốt 06/10 → D-12: Thứ tự chuẩn của danh sách «Loại xử lý chính» | QT34 | BA |
| ~~Q-MTTQ-128~~ | Đã chốt 06/10 → D-12: B1 chọn «Xử lý chính của bước trước» thì sao? | QT43 | BA |
| Q-MTTQ-129 | Trạng thái bị ngưng/xoá ở danh mục mà bước đang dùng | QT49 | BA |
| ~~Q-MTTQ-130~~ | Đã chốt 06/10 → D-12: Nút chuyển bước: tối đa bao nhiêu nút/bước, xoá có hỏi xác nhận, mặc định «Yêu cầu nhập lý do» | ⚠0 1 case + QT62, QT70, QT83 | Dev |
| Q-MTTQ-131 | (một phần đã chốt 06/10 → D-12) Cho hai nút trùng nhãn/đích? Đích có gồm chính bước đó? Chuyển quy trình về chính nó? | QT71, QT79, QT102 | BA |
| ~~Q-MTTQ-132~~ | Đã chốt 06/10 → D-12: «Mỗi QT chỉ một bước Kết quả/hoàn thành»: chặn lúc nào, câu gì | QT98, QT144 | Dev |
| ~~Q-MTTQ-133~~ | Đã chốt 06/10 → D-12: Bỏ tích SLA: 2 ô số khoá hay ẩn, giá trị cũ giữ hay xoá | QT105, QT106, QT130 | Dev |
| ~~Q-MTTQ-134~~ | Đã chốt 06/10 → D-12: Số ngày SLA: min/max, cho 0, thập phân, định dạng | ⚠0 2 nhánh + QT110, QT114, QT117 | BA |
| ~~Q-MTTQ-135~~ | Đã chốt 06/10 → D-12: Cảnh báo trước được bằng / lớn hơn số ngày SLA không | QT128, QT129 | BA |
| ~~Q-MTTQ-136~~ | Đã chốt 06/10 → D-12: Rời trang khi chưa lưu nháp có cảnh báo không | QT136 | BA |
| ~~Q-MTTQ-137~~ | Đã chốt 06/10 → D-12: Hai admin cùng sửa nháp: ghi đè hay báo xung đột | QT137 | Dev |
| Q-MTTQ-138 | SLA tính ngày lịch hay ngày làm việc | QT154 | BA |
| Q-MTTQ-139 | Cờ «Công khai hồ sơ» tắt ở một bước có ẩn nút công khai của đơn vị đang giữ không? (luật §7: đơn vị đang giữ luôn có nút) — thêm sau review #18 | QT153 cũ (QT154 mới) | BA |
| ~~Q-MTTQ-140~~ | Đã chốt 06/10 → D-12: Nhật ký thay đổi SLA nằm ở đâu, ghi lúc Lưu nháp hay Xuất bản, có ô lý do không (khách STT 2 yêu cầu 5 thông tin) — thêm sau review #33 | QT131 mới | BA / Dev |
| Q-MTTQ-141 | «Quản trị nghiệp vụ cấp tỉnh được giao thẩm quyền» cấu hình SLA là vai trò nào? Ma trận chỉ cho ADMIN_SUPER quyền 39/40 — thêm sau review #34 | QT164 mới | PO / BA |
| Q-MTTQ-45 | (đang mở) Vai trò cấp xã xem được cấu hình quy trình — cố ý? | QT160 cũ (QT162, QT163 mới) | PO |

## 4. Đề xuất gộp / rút gọn so với checklist — QA duyệt

Checklist bắt buộc giữ nguyên toàn bộ. Những chỗ dưới đây tôi **đề xuất** rút, chưa rút khi QA chưa đồng ý:

| Mã | Đề xuất | Lý do |
|---|---|---|
| G1 | «Mở lại sau Lưu + F5» của Tên bước gộp vào QT15 | Cùng hành vi quan sát |
| G2 | Bàn phím của droplist gộp vào QT03 | Chưa có yêu cầu truy cập |
| G3 | Hai droplist trạng thái phụ chỉ lấy 4 case | Phần còn lại giống hệt ô Trạng thái hồ sơ |
| G4 | Nhãn nút lấy 7/19 case của §2.1 | Cùng loại ô với Tên bước, cùng code render |
| G5 | 3 cờ hành động chỉ lấy bật-tắt-lưu | §6.1 đầy đủ đã phủ ở cờ Hủy tiếp nhận |
| G6 | Cảnh báo trước lấy 9/14 case §2.7 | Cùng loại ô số với Số ngày SLA |

Không gộp: thì phải thêm ≈40 case.

## 5. Bảng happy path

| Chiều | Giá trị | Case |
|---|---|---|
| UC-01 Danh sách | – | QT01 |
| UC-02 Mở cấu hình | QT_TINH · QT_XA | QT09 · QT10 |
| UC-03 Thông tin bước | tên · loại xử lý · trạng thái · 2 trạng thái phụ | QT15 · QT36 · QT46 · QT51 · QT53 |
| UC-04 Thêm/xoá bước | – | ○ chờ Q-MTTQ-120 |
| UC-05 Nút chuyển bước | thêm · đích · lý do · thứ tự | QT54 · QT80 · QT87 · QT88 |
| UC-06 Hành động đặc biệt | 4 cờ · chuyển quy trình | QT90 · QT95 · QT96 · QT97 · QT99 |
| UC-07 SLA | áp dụng · số ngày · cảnh báo | QT107 · QT109 · QT122 |
| UC-08 Lưu nháp | – | QT131 |
| UC-09 Xuất bản | – | QT139 (BLOCKED Q122) |
| UC-10 Hiệu lực | nháp · xuất bản | QT147 · QT148 (BLOCKED Q122) |
| Vai trò | super admin · ADMIN_HDND · MTTQ xã | QT157 · QT159 · QT160 |
| Lớp dữ liệu | quy trình có nháp · chỉ có bản xuất bản | QT08 · QT140 (BLOCKED) — đã xoá / vô hiệu / khoá: không áp dụng, quy trình không có các trạng thái đó |
| Vòng đời | sửa → lưu nháp → thoát → vào lại | QT132 |

Đếm: happy 24 · mặc định 22 · hợp lệ khác 31 · không hợp lệ / biên / lỗi 89.
Nghiêng về không hợp lệ vì 3 ô số và 2 ô chữ kéo theo bộ §2.1/§2.7.

## 6. Ma trận phủ theo kỹ thuật

```
                         HP   EP   BVA  DT   ST   EG   CL   CROSS AUTHZ ET
UC-01 Danh sách           1    –    –    –    –    –    7    –     –     –
UC-02 Mở cấu hình         2    –    –    –    –    2    1    –     –     –
UC-03 Thông tin bước      5   21   ⚠0    1    –    3   11    2     –     –
UC-04 Thêm/xoá bước       ○    ○    ○    ○    ○    ○    ○    –     –     –
UC-05 Nút chuyển bước     3    8   ⚠0    –    –    2   20    –     –     –
UC-06 Hành động đặc biệt  5    –    –    3    –    –    8    –     –     –
UC-07 SLA                 3   14   ⚠0    3    –    4    6    –     –     –
UC-08 Lưu nháp            1    –    –    –    1    6    –    –     –     1
UC-09 Xuất bản            1    –    –    1    2    1    3    –     –     1
UC-10 Hiệu lực            –    –    –    –    1    –    –    9     –     –
UC-11 Phân quyền          1    –    –    –    –    –    –    –     8     –
UC-12 ATTT                –    –    –    –    –    1    –    –     –     –
```

## 7. Ma trận control

| Control | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ | Biên |
|---|---|---|---|---|---|
| Lưới quy trình | QT01 | QT01 | QT08 | QT05 | – không có số |
| Tên bước | QT14 | QT15 | QT19–QT23, QT26, QT30 | QT16, QT17, QT24, QT25, QT28, QT29 | ⚠0 Q126 |
| Loại xử lý chính | QT32 | QT36 | QT37–QT40 | QT42, QT43 | – danh sách cố định |
| Trạng thái hồ sơ | QT44 | QT46 | QT47, QT48 | QT49 | – |
| Trạng thái sau phân loại | QT52 | QT53 | – G3 | – G3 | – |
| Trạng thái sau hoàn thành | QT50 | QT51 | – G3 | – G3 | – |
| Danh sách nút chuyển bước | QT56 | QT54 | QT57–QT59, QT88 | QT71 | ⚠0 Q130 |
| Nhãn nút | QT72 | QT54 | QT73, QT76, QT77 | QT74, QT75, QT78 | ⚠0 Q126 |
| Bước đích | QT79 | QT80 | – một lớp | QT81, QT82 | – |
| Yêu cầu nhập lý do | QT83 | QT87 | QT84–QT86 | – checkbox không có giá trị sai | – |
| Màu | ○ Q120 | ○ | ○ | ○ | ○ |
| Cờ Hủy tiếp nhận | QT89 | QT90 | QT91, QT92 | QT94 (vai trò khoá) | – |
| Cờ Công khai / Phân loại / Kết quả | QT89 dạng chung | QT95, QT96, QT97 | – G5 | QT98 | – |
| Chuyển quy trình | QT100 | QT99 | – | QT101, QT102 | – |
| Áp dụng SLA | QT104 | QT107 | QT105, QT106 | – | – |
| Số ngày SLA | QT108 | QT109 | QT110, QT114, QT117 | QT111–QT113, QT115, QT116, QT118–QT120 | ⚠0 Q134 |
| Cảnh báo trước | QT121 | QT122 | QT123, QT126 | QT124, QT125, QT127, QT129 | QT128 (= SLA) |
| Nút Lưu nháp | QT131 | QT131 | QT135 | QT133, QT134, QT138 | – |
| Nút Xuất bản | QT140 | QT139 | QT141 | QT142, QT144 | – |

Tổng: mặc định 22 · hợp lệ 55 · không hợp lệ 89.

## 8. Thay đổi sau review và đã cân nhắc

QA chọn «tất cả» 36 phát hiện của Jordan (2026-10-05). Không mục nào bị bỏ. Ghi lại các thay đổi lệch cây §2:

| Review | Thay đổi | Lý do |
|---|---|---|
| #1 | Bước gọi theo vai trò; mọi case thêm tiên quyết «đã chạy QT09/QT10, chép bảng ánh xạ» | D-09: B1 nay là Ban dân chủ, số bước lệch baseline tháng 8 |
| #2 | QT152 chỉ còn kiểm UI. Phần gửi thẳng lệnh Hủy tách thành case mới (QT156 mới), dùng hồ sơ QA-AUTOTEST thứ hai | Tránh hủy nhầm hồ sơ công dân thật |
| #3 | Tiên quyết ghi số nháp N0; «Sau case» so lại nháp | Lưu nháp có thể sinh nháp mới không xoá được (không vai trò nào có quyền 57) |
| #7 | QT69 không lưu danh sách rỗng | Không xoá nút RETURN thật trong nháp chung |
| #12 | Happy path chuyển quy trình làm trên B4 (đang tắt) thay vì đổi nhãn ở B1 | Phủ đúng ô «Hợp lệ điển hình» tắt → bật |
| #13 | QT89 đọc cả 4 cờ ở cả hai quy trình | Ba cờ còn lại chưa có case mặc định |
| #14 | G2 thực hiện trong QT03 (bàn phím droplist trên màn Edit) | Nhánh gộp đã duyệt nhưng chưa sinh |
| #19 | 9 case XSS / SQLi / cURL / CSRF / DevTools có tiên quyết lane security | README §6: UAT không chạy lane security nếu không được gọi tên |
| #26 | Chọn phương án (b): happy path lên đầu nhóm, đánh lại ID. Áp thêm cho QT15, QT80, QT87 cùng nguyên tắc | test-design-engine §6c.2 |
| #27 | QT146 không bấm nút «Khôi phục bản nháp mặc định» (blueprint ghi «bấm phải bị chặn») | Bấm là xoá bản nháp, không khôi phục được |
| #33–#35 | Thêm 3 case ngoài blueprint: nhật ký SLA, quyền SLA của MTTQ tỉnh, UBND xã chỉ xem | Câu trả lời khách STT 2; 7 vai trò có quyền 38 |
| #31 | Thêm `charters_WFCFG_20261005.md` (ET-01, ET-02) | Charter có trong blueprint nhưng chưa sinh |

Số case cần xuất bản (Q-MTTQ-122) thực tế là **14**, khác con số 17 ước ở §3, vì QT140, QT145, QT146, QT156 (ID cũ) chỉ cần xem.

## 9. Bảng đổi ID (bản review → bản cuối)

Chỉ liệt kê ID có thay đổi. ID không có trong bảng thì giữ nguyên. `MOI-*` là case thêm sau review.

| ID cũ | ID mới | Tên case |
|---|---|---|
| QT15 | QT14 | Đổi tên bước B1 QT_TINH thành «QA-AUTOTEST Phân loại MTTQ tỉnh» rồi Lưu nháp |
| QT14 | QT15 | Ô Tên bước hiển thị tên hiện tại và sửa được |
| QT36 | QT32 | Đổi Loại xử lý chính của bước Sở/ngành thẩm định (QT_TINH) sang UBND rồi Lưu nháp |
| QT32 | QT33 | Ô Loại xử lý chính mặc định bằng giá trị đang cấu hình của bước |
| QT33 | QT34 | Danh sách Loại xử lý chính có đủ 5 giá trị, không trùng, không thừa |
| QT34 | QT35 | Thứ tự các giá trị trong danh sách Loại xử lý chính |
| QT35 | QT36 | Mở và đóng danh sách Loại xử lý chính bằng click và click ra ngoài |
| QT46 | QT44 | Đổi Trạng thái hồ sơ của B2 QT_XA sang «HĐND đã phân loại» rồi Lưu nháp |
| QT44 | QT45 | Ô Trạng thái hồ sơ mặc định bằng trạng thái đang gán cho bước |
| QT45 | QT46 | Danh sách Trạng thái hồ sơ gồm 8 mã trạng thái và «— Không gán —» |
| QT51 | QT50 | Đổi Trạng thái sau khi hoàn thành sang «Đang xử lý» rồi Lưu nháp |
| QT50 | QT51 | Ô Trạng thái sau khi hoàn thành mặc định «PUBLIC_DONE — Đã xử lý» |
| QT53 | QT52 | Đổi Trạng thái sau khi lưu phân loại của B1 QT_XA rồi Lưu nháp |
| QT52 | QT53 | Ô Trạng thái sau khi lưu phân loại của B1 QT_XA hiển thị giá trị đang cấu hình |
| QT80 | QT79 | Đổi bước đích của nút thử từ B3 sang B4 rồi Lưu nháp |
| QT79 | QT80 | Danh sách Bước đích gồm các bước của cùng quy trình |
| QT87 | QT83 | Tích «Yêu cầu nhập lý do», Lưu nháp, rồi bỏ tích, Lưu nháp |
| QT83 | QT84 | Ô «Yêu cầu nhập lý do» ở dòng nút mới có trạng thái mặc định |
| QT84 | QT85 | Click ô «Yêu cầu nhập lý do» để tích rồi bỏ tích |
| QT85 | QT86 | Click vào chữ «Yêu cầu nhập lý do» đổi trạng thái ô |
| QT86 | QT87 | Phím Space khi focus ô «Yêu cầu nhập lý do» đổi trạng thái |
| QT90 | QT89 | Tắt cờ «Hủy tiếp nhận» ở B1 QT_TINH rồi Lưu nháp |
| QT89 | QT90 | Bốn cờ hành động đặc biệt của từng bước QT_TINH và QT_XA hiển thị trạng thái đang cấu hình |
| QT107 | QT104 | Tích «Áp dụng SLA» kèm số ngày 5, cảnh báo 2, Lưu nháp; rồi bỏ tích, Lưu nháp |
| QT104 | QT105 | Ô «Áp dụng SLA cho bước này» và hai ô số hiển thị đúng trạng thái đang cấu hình |
| QT105 | QT106 | Bỏ tích «Áp dụng SLA» làm hai ô số bị khoá hoặc ẩn |
| QT106 | QT107 | Tích lại «Áp dụng SLA» sau khi bỏ tích: giá trị cũ của hai ô số |
| QT109 | QT108 | Nhập Số ngày SLA = 5 cho B2 QT_XA rồi Lưu nháp |
| QT108 | QT109 | Ô Số ngày SLA hiển thị số đang cấu hình |
| QT122 | QT121 | Số ngày SLA 5, Cảnh báo trước 2 rồi Lưu nháp |
| QT121 | QT122 | Ô Cảnh báo trước hiển thị số đang cấu hình |
| MOI-SLA-LOG | QT131 | Đổi Số ngày SLA từ 5 sang 6 rồi tìm nhật ký thay đổi SLA |
| QT131 | QT132 | Sửa một ô rồi Lưu nháp: thông báo thành công và danh sách có nhãn bản nháp |
| QT132 | QT133 | Bản nháp còn nguyên sau khi đăng xuất rồi đăng nhập lại |
| QT133 | QT134 | Double-click Lưu nháp chỉ lưu một lần, số phiên bản nháp không nhảy hai |
| QT134 | QT135 | Bấm Back của trình duyệt sau khi Lưu nháp không gửi lại yêu cầu lưu |
| QT135 | QT136 | Bấm Lưu nháp khi không đổi gì |
| QT136 | QT137 | Rời màn cấu hình khi chưa Lưu nháp |
| QT137 | QT138 | Hai tab cùng sửa bản nháp, tab sau Lưu nháp |
| QT138 | QT139 | Lưu nháp với dữ liệu sai giữ nguyên các thay đổi khác trên form |
| QT139 | QT140 | Xuất bản bản nháp làm tăng phiên bản đã xuất bản |
| QT140 | QT141 | Nút Xuất bản khi quy trình không có bản nháp |
| QT141 | QT142 | Hộp xác nhận Xuất bản: bấm Hủy thì không xuất bản |
| QT142 | QT143 | Double-click Xuất bản chỉ tạo một phiên bản |
| QT143 | QT144 | Sau khi xuất bản, bản nháp còn hay mất và màn cấu hình sửa bản nào |
| QT144 | QT145 | Xuất bản cấu hình có hai bước bật «Kết quả/hoàn thành» |
| QT145 | QT146 | Xem lịch sử phiên bản và thời điểm hiệu lực của quy trình |
| QT146 | QT147 | Nút «Khôi phục bản nháp mặc định» không dùng được vì không vai trò nào có quyền 57 |
| QT147 | QT148 | Bản nháp chưa xuất bản không làm đổi tên giai đoạn của hồ sơ mới tạo |
| QT148 | QT149 | Hồ sơ tạo sau khi xuất bản mang tên bước mới |
| QT149 | QT150 | Nút chuyển bước mới xuất bản hiện ở chi tiết hồ sơ và chuyển đúng bước đích |
| QT150 | QT151 | Nút có «Yêu cầu nhập lý do» bắt nhập lý do khi bấm ở chi tiết hồ sơ |
| QT151 | QT152 | Hồ sơ tới bước đọc đúng trạng thái đã gán cho bước đó |
| QT152 | QT153 | Tắt cờ Hủy tiếp nhận ở B1 làm mất nút Hủy ở hồ sơ đang ở B1 |
| QT153 | QT154 | Tắt cờ Công khai hồ sơ ở bước cuối: đơn vị đang giữ còn nút bật/tắt công khai không |
| QT154 | QT155 | SLA N ngày sinh «Hạn xử lý» tính từ lúc đơn vị nhận |
| MOI-HUY-SERVER | QT156 | Gửi thẳng lệnh Hủy tiếp nhận cho hồ sơ ở B1 sau khi cờ Hủy đã tắt bị từ chối |
| QT155 | QT157 | Hồ sơ tạo trước khi xuất bản bám phiên bản nào |
| QT156 | QT158 | Chi tiết hồ sơ cho biết hồ sơ đang áp dụng phiên bản quy trình nào |
| QT157 | QT159 | Super admin vào màn cấu hình thấy nút Lưu nháp và Xuất bản |
| QT158 | QT160 | Chưa đăng nhập mở /admin/WorkflowConfig bị chuyển về đăng nhập |
| QT159 | QT161 | ADMIN_HDND xem được cấu hình nhưng không có Lưu nháp và Xuất bản |
| QT160 | QT162 | Tài khoản MTTQ xã xem được cấu hình quy trình toàn hệ thống |
| MOI-UBND-XA | QT163 | Tài khoản UBND xã chỉ xem được cấu hình, không có Lưu nháp và Xuất bản |
| MOI-SLA-TINH | QT164 | Tài khoản MTTQ tỉnh mở nhóm SLA: ô khoá hay sửa được |
| QT161 | QT165 | ADMIN_UBND không có quyền 38 bị chặn khỏi màn cấu hình |
| QT162 | QT166 | VIEWER_TINH bị chặn khỏi màn cấu hình |
| QT163 | QT167 | Tài khoản chỉ xem gửi yêu cầu Lưu nháp chép từ super admin bị từ chối |
| QT164 | QT168 | Yêu cầu Lưu nháp thiếu antiforgery token bị từ chối |
| QT165 | QT169 | Hết phiên khi đang sửa cấu hình rồi bấm Lưu nháp |
| QT166 | QT170 | Mã quy trình trên URL chứa chuỗi SQL injection |
