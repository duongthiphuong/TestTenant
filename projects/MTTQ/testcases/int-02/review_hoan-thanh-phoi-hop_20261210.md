# Review — Hoàn thành của đơn vị phối hợp (INT04)

- Người review: Jordan (QA Lead)
- Ngày: 2026-12-10
- Bộ case: `.draft_hoan-thanh-phoi-hop.jsonl` (4.810.444 case, 15 nhóm). Đã đọc mẫu `.draft_hoan-thanh-phoi-hop-sample.json` (16 dòng thật), script sinh `sinh-tc-hoan-thanh-phoi-hop-20261210.mjs`, script xuất `xuat-excel-hoan-thanh-phoi-hop-20261210.mjs`, file khảo sát `khao-sat-dich-chuyen-20261210.json` và `khao-sat-cau-hinh-chuyen-20261210.json`. Không nạp cả JSONL; nội dung 4,8 triệu dòng suy ra từ script vì mọi chuỗi đều do script ghép.
- Blueprint: `blueprint_hoan-thanh-phoi-hop_20261210.md`
- Tham chiếu: `learnings.md` (R-01…R-91), `agent-review.md`, `tc-format.md`

## Tóm tắt

| Chỉ số | Số lượng |
|---|---|
| Critical | 4 |
| Major | 25 |
| Minor | 8 |
| Case còn thiếu (đã tính trong Major) | 3 |
| Nhóm case trùng (đã tính trong Major) | 1 |

| Tiêu chí | Điểm | Nhận xét |
|---|---|---|
| Đúng kỹ thuật thiết kế | 4/10 | Tag nhóm lệch kỹ thuật từng case. BVA file chỉ có một điểm. Ô số có min/max mà kỳ vọng vẫn chỉ «ghi hành vi». |
| Độ phủ | 5/10 | Có đủ nhánh của cây, nhưng sinh thêm 8 nút ngoài cây, sinh tổ hợp không chạy được, và thiếu case mặc định của control. |
| Độ rõ | 4/10 | Bước gộp nhiều hành động. Không ghi đường đi tới bước B7M, B6, B2P… Có mã nội bộ trong tên case. |
| Đầy đủ thông tin | 3/10 | Thiếu RUN_ID, route, trường bắt buộc, tài khoản từng vai, và điều kiện BLOCKED đã chốt. |
| Khả năng bắt bug | 4/10 | Triệu chứng «hồ sơ mất khỏi danh sách của đơn vị đang giữ» không case nào chấm cứng. |
| Độc lập | 6/10 | Mỗi case tự tạo hồ sơ, đạt R-38. |
| **Tổng** | **3/10** | |

Kết quả bảy mục kiểm bắt buộc:

1. **Happy path từng UC:** có nội dung cho UC-01, 02, 03, 04, 06. UC-05 không có case happy path được chỉ định. ID trong bảng happy path không trỏ được về case sinh ra (#5, #22).
2. **Mặc định và hợp lệ theo control:** thiếu case trạng thái mặc định của modal, thiếu «Lưu khi thiếu trường bắt buộc», thiếu «Tiếp nhận lại» (#25, #26, #27).
3. **Khớp cây đã duyệt:** có thêm 8 nút ngoài cây, sinh «sau chuyển» cho nút không giao phối hợp được, và danh sách đích chuyển xử lý chính là giả định (#6, #7, #8, #9). Không thiếu nhánh nào của cây.
4. **Tiếng Việt có dấu:** đạt. Mọi chuỗi trong script và nhãn lấy từ khảo sát đều có dấu. Chỉ còn mã nội bộ tiếng Anh trong tên case (#33).
5. **Expected verify được:** chưa đạt (#4, #14, #17, #18, #19, #21, #24).
6. **Mỗi case một giá trị không hợp lệ:** đạt ở UC-03 (mỗi case một giá trị sai). Hai case UC-04 có bước mâu thuẫn nên không đo được giá trị đang kiểm (#2).
7. **R-38, tạo mới QA-AUTOTEST:** đạt cho hồ sơ, vì case nào cũng bắt đầu bằng bước tạo hồ sơ. Chưa đạt cho tài khoản `QA-AUTOTEST` tạo thêm: không có bước tạo và chưa đăng ký đủ bốn điều kiện fixture của D-01 (#11). Câu tìm khi dọn thiếu RUN_ID (#13).

### Bảng đổi ID dùng trong báo cáo

Script đánh số liên tục từ 026. Blueprint chừa khoảng trống. Vì vậy cùng một số có thể chỉ hai case khác nhau. Báo cáo ghi cả hai ID.

| Nhóm | ID blueprint | ID sinh ra |
|---|---|---|
| UC-01 | INT04_026…029 | INT04_026…029 |
| UC-02 | INT04_030…220 | INT04_000030…000218, INT04_219, INT04_220 |
| UC-03 Lưu 0..100 | INT04_230…330 | INT04_000221…000321 |
| UC-03 Hoàn thành 0..100 | INT04_331…431 | INT04_000322…000422 |
| UC-03 đại diện | INT04_432… | INT04_000423…000512 |
| UC-03 chọn nhanh rồi Lưu | INT04_522… | INT04_000513…000517 |
| UC-03 biên | INT04_527…531 | INT04_000518…000522 |
| UC-04 | INT04_532…547 | INT04_000523…000538 |
| UC-05 | INT04_600…603 (bảng happy path ghi 560) | INT04_000539 … INT04_4810461 |
| UC-06 | INT04_590…595 | INT04_4810462…4810467 |
| UC-07 | INT04_596…597 | INT04_4810468…4810469 |

---

## Phát hiện

### #1 · Toàn bộ, chủ yếu UC-05 (4.809.923 case) — quy mô không thực thi được, chưa có đồng ý chạy tải nặng
**Mức:** Critical
**Vấn đề:**
- 4.810.444 case, mỗi case tạo một hồ sơ, đi qua 4–6 tài khoản và 10–12 bước UI. Ước lượng thấp nhất 3 phút một case thì cần khoảng 14,4 triệu phút, tức khoảng 27 năm chạy liên tục. Đây là bộ case manual (12 cột, sáu file Excel khoảng 70MB), nên tester không cầm lên chạy được (R-03).
- Mỗi case để lại một hồ sơ xóa mềm (`deleted=true`, vẫn nằm trong DB). Khoảng 4,8 triệu bản ghi rác nằm trên UAT dùng chung của cơ quan nhà nước (D-01, D-03).
- AGENTS.md cấm «chạy case tải nặng lên server dùng chung khi chưa được đồng ý rõ ràng». Blueprint chỉ duyệt **phạm vi phủ** («nhân mọi đơn vị × mọi tiến độ × mọi lần chuyển»), không có dòng nào đồng ý **tải** hay **số bản ghi** để lại.
- Blueprint dự kiến 572.989 case cho phần tỉnh. Số thực sinh gấp 8,4 lần, nhưng chưa ai duyệt lại con số này.

**Đề xuất:**
- Giữ nguyên độ phủ QA đã duyệt, nhưng đổi cách biểu diễn sang **case mẫu có tham số**:
  - UC-05: một case mẫu cho mỗi cặp (nút chuyển, trước/sau), tổng cộng (15 nút tỉnh + chuyển xử lý chính + 86 hành động xã và chuyển quy trình) × 2 dòng.
  - Đưa ma trận «đơn vị × tiến độ» sang sheet dữ liệu riêng `DATA_UC05`, với các cột: `Mã case mẫu · Đơn vị phối hợp · Tiến độ · Kết quả · Ghi chú`.
  - UC-02 và UC-03 làm tương tự: một case mẫu cộng bảng dữ liệu.
- Thêm vào đầu blueprint mục «Thực thi»: «Ma trận đầy đủ chỉ chạy bằng automation (`run-tc` tầng 2). Trước khi chạy phải có QA ghi tên đồng ý: số hồ sơ tạo trên UAT, tốc độ tối đa N hồ sơ/giờ, khung giờ chạy, và cách xóa cứng hoặc lọc bỏ hồ sơ xóa mềm.» Chưa có dòng đồng ý thì UC-05 ở trạng thái Not test.
- Gửi lại QA (cổng 2) con số mới 4.810.444, kèm phương án trên.

### #2 · INT04_534 / INT04_535 (sinh ra là INT04_000525 / INT04_000526) — bước mâu thuẫn, case không kiểm được điều nó nói
**Mức:** Critical
**Vấn đề:**
- Hai case dùng `setupSteps`. Bước 9 luôn là «Nhập kết quả xử lý QA-AUTOTEST kết quả phối hợp», sau đó bước 10 lại ghi «Để trống kết quả xử lý rồi bấm Hoàn thành». Tester làm đúng bước 9 thì ô kết quả **có** nội dung, nên Hoàn thành gửi được và case Failed oan. Nếu tester tự xóa thì đó là bước không có trong case.
- Ở INT04_535, bước 8 ghi «Nhập tiến độ để trống». Đây không phải hành động.

**Đề xuất (INT04_534):**
```
7. Bấm Cập nhật tiến độ
8. Nhập tiến độ 50
9. Để trống ô Kết quả xử lý (không gõ gì)
10. Bấm Hoàn thành
11. Xóa mềm hồ sơ … (bước dọn theo #13)
```
Kỳ vọng:
```
10. Form không gửi
    - Ô Kết quả xử lý báo bắt buộc
    - Không có request CompleteAssignment trong Network
    - Không hiện hộp «Bạn chắc chắn?»
```
INT04_535: bước 8 đổi thành «Không nhập tiến độ, để ô trống», bước 9 «Để trống ô Kết quả xử lý», kỳ vọng giữ như trên.

### #3 · INT04_029 — bước kiểm sau bước xóa, kỳ vọng tự mâu thuẫn
**Mức:** Critical
**Vấn đề:**
- Bước 11 xóa mềm hồ sơ. Bước 13 lại yêu cầu «Quay lại danh sách theo returnUrl» và kỳ vọng «mã hồ sơ còn tìm thấy ở Theo dõi».
- Kỳ vọng 12 lại nói hồ sơ đã xóa «không còn ở Theo dõi». Hai kỳ vọng chọi nhau, nên case luôn Failed một vế.
- Thứ tự kỳ vọng là 10, 13, 12. Bước dọn không phải bước cuối (R-41).

**Đề xuất:** dời bước returnUrl lên trước bước dọn:
```
10. Bấm Hoàn thành
11. Bấm Đồng ý
12. Ghi URL hiện tại trên thanh địa chỉ
13. Bấm nút quay lại danh sách (theo returnUrl)
14. Tìm mã hồ sơ ở Theo dõi
15–17. Sau case: dọn theo #13
```
Kỳ vọng:
```
12. URL chi tiết không có tiền tố /admin, không phải trang 404
13. Danh sách mở được, không phải trang 404
14. Có đúng một dòng mang mã hồ sơ vừa tạo
```

### #4 · UC-06 INT04_590 / INT04_591 (sinh ra là INT04_4810462 / 4810463) và mọi case dùng `completeExpected` — triệu chứng chính không được chấm
**Mức:** Critical
**Vấn đề:**
- Triệu chứng cần bắt là «hồ sơ **mất khỏi danh sách**». Theo blueprint §5, dòng 2: FAIL khi mã hồ sơ không còn ở cả Đang xử lý lẫn Theo dõi **của đơn vị đang giữ**.
- INT04_590 và INT04_591 chỉ có kỳ vọng «Ghi việc mã hồ sơ có mặt hay không», nên không chấm được.
- `completeExpected` (UC-01, 02, 03, 04) chỉ kiểm Theo dõi của **đơn vị phối hợp**.
- Hệ quả: không case nào trong 4,8 triệu case chấm cứng danh sách của đơn vị đang giữ. Nếu lỗi tái phát ở phía Sở Xây dựng thì mọi case vẫn Passed.

**Đề xuất:**
- INT04_590, kỳ vọng 6: «Đăng nhập Sở Xây dựng. Mã hồ sơ có trong Đang xử lý. Không có ở Đang xử lý thì sang Theo dõi tìm tiếp. Không có ở cả hai thì Failed (blueprint §5).»
- INT04_591, kỳ vọng 6: «Ghi việc mã hồ sơ có ở Theo dõi của Sở Xây dựng hay không. Vế này chỉ ghi nhận. Vế chấm nằm ở INT04_590.»
- Thêm vào `completeExpected` một bước và một kỳ vọng:
  - Bước: «Đăng nhập Sở Xây dựng, mở Đang xử lý, tìm mã hồ sơ»
  - Kỳ vọng: «Có mã hồ sơ ở Đang xử lý hoặc Theo dõi của Sở Xây dựng. Mất ở cả hai thì Failed.»

### #5 · Toàn bộ — ID không khớp blueprint và không cùng độ dài
**Mức:** Major
**Vấn đề:**
- Blueprint trỏ INT04_230, 431, 540, 560, 590. Các case thật lại mang INT04_000221, 000422, 000531, (không có), 4810462.
- Có chỗ cùng một số nhưng khác case: INT04_534 trong blueprint là «trống kết quả», còn INT04_000534 sinh ra là «file vượt 20MB».
- ID có ba độ dài: `INT04_026` (3 chữ số), `INT04_000030` (6 chữ số), `INT04_1200026` (7 chữ số, vì `padStart(6)` vượt 999.999). INT04_219 và 220 đặt cứng 3 chữ số, nằm giữa dãy 6 chữ số. Sắp xếp chuỗi trong Excel ra sai thứ tự.
- Vi phạm truy vết X-01 và R-53.

**Đề xuất:**
- Một định dạng duy nhất `INT04_<7 chữ số>`: `nextId = () => 'INT04_' + String(++n).padStart(7, '0')`, và đổi ID đặt cứng sang `INT04_0000026`.
- Cập nhật bảng happy path §3 và cây §4 của blueprint theo ID thật, dùng bảng đổi ID ở đầu báo cáo này (mẫu «bảng đổi ID» đã chấp nhận ở INT-07).

### #6 · UC-05 nhóm «Trước/Sau từng nút chuyển tỉnh» — sinh 8 nút ngoài cây đã duyệt
**Mức:** Major
**Vấn đề:**
- Cây đã duyệt chỉ có 15 nút tỉnh (B1 có 2, B2 có 4, B3 có 4, B4 có 3, B5 có 2).
- Script đặt cứng thêm 8 nút trong `laterActions`:

  | Bước | Nút |
  |---|---|
  | B5E | Không đạt; Đạt |
  | B5S | Chỉnh sửa kết quả xử lý |
  | B6 | Quay lại phân loại HĐND; Trả kết quả |
  | B7M | Quay lại phân loại MTTQ |
  | B7H | Quay lại phân loại HĐND |
  | B7U | Quay lại UBND giao việc |

- Các nút này sinh thêm khoảng 305.424 case (8 nút × 189 đơn vị × 101 mức tiến độ × 2).
- Bước B7M, B7H và B7U là «Công khai kết quả». Phần Công khai nằm ngoài phạm vi theo blueprint §0.

**Đề xuất:**
- Bỏ `laterActions` khỏi script.
- Nếu muốn giữ 8 nút, đưa vào blueprint mục mới «UC-05 › [ST] Nút ở bước sau B5», kèm số case, rồi trình QA duyệt (cổng 2) trước khi sinh.

### #7 · UC-05 nhóm «Sau từng nút chuyển» — sinh cho bước đến không giao phối hợp được
**Mức:** Major
**Vấn đề:**
- Blueprint ghi rõ «Sau mỗi lần chuyển tỉnh, **nếu bước đến còn giao phối hợp được**». Script không lọc điều kiện này.
- `CANCEL` (Hủy tiếp nhận) có `toStep` rỗng. Script lùi về `units189` và sinh 2 × 189 × 101 = 38.178 case tỉnh, cộng 38.178 case xã. Các case này bảo tester «giao phối hợp» trên hồ sơ đã hủy.
- Các nút Trả kết quả (sang B7M, B7H, B7U) và Trình Trung ương (sang B6) cũng sinh đủ 189 × 101 case, dù chưa ai đọc quyền giao phối hợp của bước đến.
- Kỳ vọng 4 chỉ nói «ghi lại và dừng», nên hàng trăm nghìn dòng không có vế nào chấm được.

**Đề xuất:**
- Trước vòng lặp «sau», lọc theo quyền của bước đến trong `khao-sat-cau-hinh-chuyen-20261210.json`: bước đến không có quyền giao phối hợp thì không sinh.
- Với nút kết thúc như CANCEL, chỉ sinh **một** case: «Sau Hủy tiếp nhận, thẻ phối hợp và nút Giao phối hợp không còn. Ghi nhận, không chấm Failed (blueprint §5, dòng cuối).»

### #8 · UC-05 nhóm «Chuyển xử lý chính» (649.026 case) và phần xã — danh sách đích là giả định, tổ hợp sau chuyển sai
**Mức:** Major
**Vấn đề:**
- Blueprint INT04_602 ghi «Chuyển xử lý chính sang **từng đơn vị nhận đọc được lúc chạy**». Script lại lấy `primaryCandidates` của nút B4_B5 «Giao sở/ngành», với `fromStep: 'B5'`. Ở B5 chưa ai đọc được nút hay hộp thoại «Chuyển xử lý chính»: blueprint §8 ghi B5 chỉ có «Quay lại UBND giao việc; Gửi đánh giá».
- Ở case «sau», danh sách đơn vị phối hợp vẫn là `units189`, đo khi Sở Xây dựng là xử lý chính. Hệ quả:
  - Có tổ hợp «đơn vị phối hợp = xử lý chính mới», ví dụ chuyển sang Văn phòng UBND tỉnh rồi giao chính Văn phòng UBND tỉnh làm phối hợp.
  - Thiếu Sở Xây dựng, dù sau khi chuyển Sở Xây dựng đã thành ứng viên.
- Phần xã đặt cứng TRANSFER_PRIMARY ở B2, B3, B4 với 18 sở cấp tỉnh, kể cả Sở Xây dựng. Không có nguồn nào cho thấy hồ sơ xã chuyển xử lý chính sang sở tỉnh.

**Đề xuất:**
- Thay 649.026 case bằng case khảo sát INT04_602a: «Đăng nhập Sở Xây dựng ở B5 → ghi nút chuyển xử lý chính và danh sách đơn vị nhận (chép nguyên văn) → Blocked nếu không có nút». Chỉ sinh ma trận sau khi có danh sách.
- Ở case «sau», danh sách ứng viên phải đọc lại sau khi chuyển: bỏ đơn vị vừa nhận xử lý chính, thêm Sở Xây dựng.
- Bỏ TRANSFER_PRIMARY đặt cứng ở xã cho tới khi khảo sát xã đọc được nút.

### #9 · UC-05 nhóm xã/phường và chuyển quy trình (3.283.207 case) — bước không chạy được, ứng viên lấy từ hồ sơ tỉnh
**Mức:** Major
**Vấn đề:**
- Ứng viên dùng `units189`, đo trên hồ sơ **tỉnh** khi Sở Xây dựng là xử lý chính. Blueprint yêu cầu «mỗi đơn vị ứng viên **của bước đó**».
- Bước 2 «Đưa hồ sơ tới bước B2P/B3E/B5M… của luồng xã/phường» không chỉ đường đi: không ghi tạo bằng tài khoản nào, qua những nút nào.
- Case chuyển quy trình ghi «Đưa hồ sơ tới bước B4 của **luồng chuyển quy trình**». Không có luồng nào tên như vậy. TINH_B4_TO_XA_B4 đi từ B4 của luồng **tỉnh**.
- «Hủy tiếp nhận» ở xã B1, B2 đặt cứng, không đọc từ cấu hình.

**Đề xuất:**
- Thêm bước khảo sát ứng viên phối hợp cho từng bước xã (giống `khao-sat-don-vi-phoi-hop`), rồi sinh theo danh sách đo được.
- Bước 2 viết theo chuỗi nút, ví dụ cho B3P: «2a. Ban dân chủ tỉnh bấm Giao xuống MTTQ xã (TINH_B1_TO_XA_B2) → 2b. MTTQ xã bấm Chuyển HĐND → 2c. HĐND xã bấm Xử lý ngay».
- Case chuyển quy trình ghi «luồng tỉnh, bước B4».

### #10 · UC-02, UC-03 đại diện, UC-05 — thiếu điều kiện BLOCKED đã chốt trong blueprint
**Mức:** Major
**Vấn đề:**
- Blueprint §5 và §8 đã chốt hai trường hợp BLOCKED:
  - Công an tỉnh, Thi hành án dân sự tỉnh, Bộ Chỉ huy Quân sự tỉnh: chưa có tài khoản đúng vai trò.
  - Tài khoản xã `QA-AT-mttq-xa-a`, `QA-AT-hdnd-xa-a`, `QA-AT-ubnd-xa-a`, `QA-AUTOTEST-ban-xa`: không đăng nhập được.
- Các case INT04_000032, INT04_000033, 15 case đại diện của ba đơn vị trên và toàn bộ nhánh xã vẫn để P0 với kỳ vọng chấm cứng, không có dòng BLOCKED. Khi chạy, tester sẽ chấm Failed oan (E-05, R-55).

**Đề xuất:** thêm vào tiên quyết của các case này:
- Ba đơn vị kể trên: «- Đơn vị này chưa có tài khoản vai trò xử lý (blueprint §5). Tạo tài khoản theo #11 không được thì Blocked, không chấm Failed.»
- Nhánh xã: «- Đăng nhập được tài khoản xã (blueprint §8.5). Không đăng nhập được thì Blocked.»

### #11 · Toàn bộ — tiên quyết tài khoản không đủ, tài khoản QA-AUTOTEST tạo thêm không có bước tạo và bước dọn
**Mức:** Major
**Vấn đề:**
- Tiên quyết chỉ ghi «tài khoản của đơn vị đang giữ hồ sơ và của đơn vị phối hợp». Đưa hồ sơ tới Sở Xây dựng cần thêm Ban dân chủ tỉnh, Ủy ban MTTQ tỉnh, HĐND tỉnh và UBND tỉnh. Không ghi alias tài khoản nào (R-44).
- Blueprint §2 cho tạo tài khoản `QA-AUTOTEST` gắn đúng đơn vị, nhưng không case nào có bước tạo.
- Các tài khoản này cũng chưa đăng ký đủ bốn điều kiện fixture của D-01: tiền tố, ghi README, cờ dọn riêng, lịch quét.

**Đề xuất:**
- Tiên quyết chung:
  ```
  - Tài khoản luồng tỉnh: alias ban_dan_chu_tinh, mttq_tinh, hdnd_tinh, ubnd_tinh, so_xay_dung (account.md)
  - Tài khoản đơn vị phối hợp: alias theo bảng đơn vị → tài khoản trong README MTTQ; chưa có thì tạo QA-AUTOTEST-<mã đơn vị> với vai trò theo blueprint §8
  ```
- Đăng ký tài khoản `QA-AUTOTEST-*` là fixture trong README dự án, gồm: mục đích, người chịu trách nhiệm, cờ dọn, lịch quét.

### #12 · Toàn bộ — bước 1–2 gộp nhiều thao tác, thiếu route, trường bắt buộc và RUN_ID
**Mức:** Major
**Vấn đề:**
- Bước 1 «Tạo hồ sơ thủ công cấp tỉnh, nội dung mang tiền tố QA-AUTOTEST và mã case»:
  - Không ghi route `/admin/Petitions/CreateManual` (R-24).
  - Không ghi trường bắt buộc (R-30).
  - Không có `<RUN_ID>` (R-26), nên lần chạy sau dễ bật popup nghi trùng.
- Bước 2 «Chuyển hồ sơ tới Sở Xây dựng» gộp 4 lần chuyển, với 4 tài khoản khác nhau.

**Đề xuất:**
```
1. Đăng nhập ban_dan_chu_tinh, mở /admin/Petitions/CreateManual
2. Điền trường bắt buộc theo fillRequired của run-int06.mjs; Nội dung = «QA-AUTOTEST <MÃ> <RUN_ID>»; bấm Lưu
3. Bấm Gửi MTTQ phân loại
4. Đăng nhập mttq_tinh, bấm Chuyển HĐND tỉnh
5. Đăng nhập hdnd_tinh, bấm Chuyển UBND tỉnh
6. Đăng nhập ubnd_tinh, bấm Giao sở/ngành, chọn Sở Xây dựng
```
Có thể gom vào một helper dựng có tên `DUNG_B5` và trỏ từ tiên quyết (R-80).

### #13 · Toàn bộ — bước dọn không đủ để xác nhận sạch
**Mức:** Major
**Vấn đề:**
- «Xóa mềm hồ sơ vừa tạo / Mở lại hồ sơ và kiểm tra đã xóa» không ghi tài khoản xóa (R-31: dùng `admin`).
- Không tick «Xem hồ sơ đã xóa» rồi Lọc (D-02, R-25).
- Không ghi chuỗi tìm `QA-AUTOTEST <MÃ> <RUN_ID>` (R-49).
- Không kiểm danh sách của mọi tài khoản đã thấy hồ sơ, gồm đơn vị phối hợp và đơn vị nhận.
- Không có nhánh `CLEANUP_FAILED`.

**Đề xuất:** thay bước dọn chung:
```
Sau case (chạy bất kể kết quả):
a. Đăng nhập admin, tìm «QA-AUTOTEST <MÃ> <RUN_ID>», xóa mềm
b. Tick «Xem hồ sơ đã xóa», bấm Lọc
c. Bỏ tick, tìm lại ở Đang xử lý và Theo dõi
```
Kỳ vọng:
```
b. Có đúng 1 dòng
c. 0 dòng ở cả hai chế độ; còn thì ghi CLEANUP_FAILED
```

### #14 · Toàn bộ — kỳ vọng chấm việc không có bước nào làm (R-45)
**Mức:** Major
**Vấn đề:**
- `completeExpected`: kỳ vọng 10 có «Đơn vị phối hợp tìm thấy mã hồ sơ ở danh sách Theo dõi», nhưng bước 10 chỉ bấm Hoàn thành và Đồng ý. Không có bước mở Theo dõi.
- Kỳ vọng 10 còn chứa hành động «Bấm Đồng ý».
- UC-05 «trước»: kỳ vọng 8 có vế tìm ở Theo dõi, cũng không có bước tương ứng.
- UC-05 «trước»: kỳ vọng 10 nói «Đơn vị nhận còn tìm thấy», nhưng bước 10 chỉ tìm trên danh sách «đơn vị đang giữ và đơn vị phối hợp».

**Đề xuất:**
- Tách bước 10 thành:
  ```
  10. Bấm Hoàn thành
  11. Bấm Đồng ý
  12. Mở danh sách Theo dõi, tìm mã hồ sơ
  ```
- Kỳ vọng tương ứng:
  ```
  10. Hiện hộp «Bạn chắc chắn?» với Đồng ý / Hủy bỏ
  11. CompleteAssignment không 404, trang sau không 404, thẻ Hoàn thành <p>
  12. Có đúng 1 dòng mang mã hồ sơ
  ```
- UC-05: thêm bước «Đăng nhập <đơn vị nhận theo bảng nút>, tìm mã ở Đang xử lý».

### #15 · Toàn bộ — chấm request mà không mở Network trước
**Mức:** Major
**Vấn đề:** kỳ vọng có «Request hoàn thành … không trả HTTP 404», «Không có request hoàn thành», «Ghi số request». Tiên quyết không có dòng mở DevTools. Mở sau khi bấm thì vế «không có request» luôn đạt, là PASS giả (R-17, R-77).
**Đề xuất:** thêm vào tiên quyết chung: «- Mở F12 › Network, tick Preserve log trước bước 1. Quên thì vế Network Blocked, không Passed.»

### #16 · INT04_026 / INT04_029 — vế «đường chi tiết không có tiền tố /admin» gắn nhầm case
**Mức:** Major
**Vấn đề:** cây đặt vế «đường chi tiết không có tiền tố /admin, rồi quay lại theo returnUrl» ở INT04_029. Script gắn vế này vào kỳ vọng của INT04_026, mà INT04_026 không có bước đọc URL. INT04_029 lại thiếu vế này.
**Đề xuất:**
- Bỏ dòng «Mở hồ sơ từ danh sách, đường chi tiết không có tiền tố /admin» khỏi INT04_026.
- Đưa vào INT04_029 theo nội dung ở #3.

### #17 · UC-03 «Lưu từng số 0..100» (INT04_230…330, sinh ra INT04_000221…000321) và «chọn nhanh rồi Lưu» — kỳ vọng chưa chốt và kỳ vọng hai nghĩa
**Mức:** Major
**Vấn đề:**
- Kỳ vọng «Đơn vị phối hợp tìm thấy mã hồ sơ ở Theo dõi» khi thẻ còn **Đang làm**. Phần đã chốt chỉ nói về sau Hoàn thành (§8.1). Khi chưa hoàn thành, hồ sơ có thể nằm ở Đang xử lý của đơn vị phối hợp (R-07).
- «Modal đóng hoặc báo đã lưu» có hai nghĩa, không biết chấm theo vế nào.

**Đề xuất:**
- Kỳ vọng 10:
  ```
  - Modal đóng
  - Thẻ ở cột Đang làm, hiện tiến độ <p>
  - Không 404
  ```
- Thêm bước «Mở lại Cập nhật tiến độ», kỳ vọng «ô tiến độ = <p>, ô kết quả giữ nội dung đã nhập».
- Vế danh sách viết: «Ghi chế độ xem (Đang xử lý / Theo dõi) có mã hồ sơ. Mất ở cả hai thì Failed.»

### #18 · UC-03 biên INT04_528 / 529 / 530 / 531 (sinh ra INT04_000519…000522) — kỳ vọng yếu dù đã biết min, max, step
**Mức:** Major
**Vấn đề:**
- DOM đã đo `min=0`, `max=100`, `step=1`, `required` (blueprint §1). Ràng buộc HTML chuẩn chặn gửi form khi giá trị ngoài khoảng hoặc lệch bước (R-86: có quy chuẩn chung thì tự áp).
- Kỳ vọng hiện tại «Ghi hành vi thật … Không có HTTP 404» không chấm được.
- Giá trị 1.5 kiểm bước nhảy (step), không phải biên, nhưng đang gắn tag BVA.

**Đề xuất:**
- INT04_528 (-1), 529 (101), 530 (1.5), kỳ vọng 10:
  ```
  - Form không gửi; trình duyệt báo lỗi ràng buộc tại ô tiến độ (chép nguyên văn)
  - Không có request CompleteAssignment
  - Gửi được thì Failed (Spec mismatch với min/max/step đã đo)
  ```
- INT04_530 đổi tag sang `EP`.
- INT04_531 (abc), kỳ vọng: «Ô number không nhận chữ, ô vẫn trống. Bấm Hoàn thành thì báo trường bắt buộc, không có request.»

### #19 · INT04_532 (sinh ra INT04_000523) — kỳ vọng có điều kiện
**Mức:** Major
**Vấn đề:** kỳ vọng «Chưa có nút Cập nhật tiến độ **nếu màn hình đúng như quan sát trước đó**» cho phép mọi kết quả đều đạt. Blueprint §1 đã quan sát trạng thái này.
**Đề xuất:** kỳ vọng 5:
```
- Thẻ phối hợp nằm ở cột «Chưa làm»
- Có nút Tiếp nhận
- Không có nút Cập nhật tiến độ
```

### #20 · INT04_543 (sinh ra INT04_000534) — BVA chỉ một điểm, dữ liệu không cụ thể
**Mức:** Major
**Vấn đề:**
- Tag BVA nhưng chỉ có điểm vượt mức. Không có điểm đúng 20MB.
- «Đính file QA-AUTOTEST tổng dung lượng lớn hơn 20MB» không nêu số byte, không nêu file nằm ở đâu (D-03).
- Mốc 20MB lấy từ gợi ý trên modal, nên phải đo theo cả hai cách tính MB (tiền lệ HKG GCN_16).

**Đề xuất:**
- Tách hai case:
  - 543a «Tổng đúng 20.971.520 byte (20 MiB)»
  - 543b «Tổng 20.971.521 byte»
- Cả hai dùng file tĩnh trong `shared/` (ghi rõ đường dẫn).
- Kỳ vọng 543b: «Chặn trước khi gửi, hoặc server trả 4xx và chép thông báo. Không 404, không 5xx.» Phần ngưỡng chính xác ghi số đo, không chấm (K-01).

### #21 · UC-05 «trước» (toàn nhóm) — kỳ vọng không theo loại nút, vế âm thiếu đối chứng
**Mức:** Major
**Vấn đề:**
- Kỳ vọng cố định «Đơn vị nhận còn tìm thấy mã hồ sơ», nhưng có nút không có đơn vị nhận:
  - Hủy tiếp nhận
  - Trả kết quả và Trình Trung ương (đơn vị giữ hồ sơ có thể không đổi)
- «Đơn vị phối hợp không còn thấy hồ sơ» không nêu chế độ xem nào, cũng không có đối chứng dương trước khi chuyển. Danh sách hỏng hay tìm sai đều cho kết quả «không thấy» (R-87).

**Đề xuất:**
- Thêm cột «Đơn vị nhận» vào bảng nút trong blueprint, mỗi nút một giá trị. Kỳ vọng sinh theo cột này. Nút không có đơn vị nhận thì dùng «Hồ sơ ở trạng thái <tên bước đến>».
- Vế âm viết lại: «Trước khi chuyển: đơn vị phối hợp thấy mã ở Theo dõi (đối chứng). Sau khi chuyển: không thấy ở Đang xử lý và Theo dõi. Đối chứng không thấy thì Blocked.»

### #22 · UC-05 — không có case happy path được chỉ định
**Mức:** Major
**Vấn đề:** bảng happy path trỏ INT04_560 «Hoàn thành 50% rồi chuyển bước». Cây UC-05 bắt đầu từ INT04_600. Không có case nào được đánh dấu happy path, và coverage của mọi case UC-05 đều là `State transition` (R-23).
**Đề xuất:**
- Thêm case đứng đầu nhóm UC-05: «Sở Văn hoá phối hợp Hoàn thành 50, Sở Xây dựng bấm Gửi đánh giá».
- Case này dùng đủ bước theo #12, #14 và #21, với coverage `Happy path`.
- Sửa bảng §3 của blueprint trỏ về ID của case này.

### #23 · UC-06 INT04_590…595 — bước gộp, vai không rõ, ref sai
**Mức:** Major
**Vấn đề:**
- Bước 4 «Sở Văn hoá Tiếp nhận, Hoàn thành tiến độ 50 rồi Đồng ý» gộp 6 hành động và thiếu bước nhập kết quả xử lý (trường bắt buộc), nên tester làm đúng chữ thì form không gửi được.
- INT04_595 «đơn vị nhận» sau «Gửi đánh giá» không có tên. Theo cấu hình, bước B5E là UBND tỉnh.
- Bước 5 «Đăng nhập đơn vị đang giữ» không có alias.
- Ref ghi `D-07; R-01`. R-01 là luật «không bịa ngưỡng», không liên quan.

**Đề xuất:**
- Tách bước 4 theo `setupSteps` (Tiếp nhận / Cập nhật tiến độ / nhập 50 / nhập kết quả / Hoàn thành / Đồng ý).
- Bước 5 ghi «Đăng nhập so_xay_dung». INT04_595 ghi «Đăng nhập ubnd_tinh (bước B5E)».
- Ref đổi thành `R-02c; D-07`.

### #24 · UC-07 INT04_596 / 597 — kỳ vọng không chấm điều cây yêu cầu
**Mức:** Major
**Vấn đề:**
- INT04_596: cây yêu cầu «Sở Công Thương **vẫn cập nhật được**». Case chỉ mở modal, không Lưu. Không kiểm thẻ Sở Văn hoá vẫn Hoàn thành sau khi Sở Công Thương thao tác.
- INT04_597: không kiểm thẻ từng đơn vị, cũng không kiểm danh sách của đơn vị đang giữ.

**Đề xuất:**
- INT04_596, bước 5 thành: «Sở Công Thương Tiếp nhận → Cập nhật tiến độ → nhập 30 → nhập kết quả → Lưu». Kỳ vọng:
  ```
  - Thẻ Sở Công Thương Đang làm 30
  - Thẻ Sở Văn hoá vẫn Hoàn thành 50
  - Không 404
  ```
- INT04_597 thêm kỳ vọng:
  ```
  - Hai thẻ cùng Hoàn thành 100
  - Sở Xây dựng thấy mã ở Đang xử lý hoặc Theo dõi
  ```

### #25 · Thiếu case — trạng thái mặc định của modal «Cập nhật tiến độ»
**Mức:** Major
**Vấn đề:** ma trận control ghi cột Mặc định cho 9 control, nhưng không case nào đọc trạng thái mặc định (R-23, R-46).
**Đề xuất:** thêm case INT04_0000xxx «Mở Cập nhật tiến độ lần đầu: đọc trạng thái mặc định từng control», kỳ vọng:
```
- Không nút chọn nhanh nào được chọn
- Ô tiến độ trống, placeholder 0
- Ô kết quả trống
- Chưa có file; dòng gợi ý «tối đa 20MB» hiện
- Có ba nút Hoàn thành, Lưu, Hủy
```
Các case dùng mặc định thì trỏ về case này.

### #26 · Thiếu case — Lưu khi thiếu trường bắt buộc
**Mức:** Major
**Vấn đề:** ma trận control, dòng «Nút Lưu», cột Không hợp lệ: «Lưu khi thiếu trường bắt buộc, ghi hành vi». Không có case nào. Mọi case thiếu trường đều bấm Hoàn thành.
**Đề xuất:** thêm hai case:
- «Lưu khi trống tiến độ»
- «Lưu khi trống kết quả»

Kỳ vọng: «Ghi form có chặn hay không. Gửi được thì chép giá trị lưu và trạng thái thẻ. Không 404, không 5xx (sàn R-28).»

### #27 · Thiếu case — Tiếp nhận lại sau khi thẻ về «Chưa làm»
**Mức:** Major
**Vấn đề:** blueprint §1 quan sát được «sau khi đơn vị giữ hồ sơ đổi, thẻ phối hợp trở lại Chưa làm và phải Tiếp nhận lại». Ma trận control ghi biến thể hợp lệ «Tiếp nhận lại». Các case UC-05 «sau» chỉ giao **mới** một đơn vị ở bước đến, không kiểm cùng một đơn vị Tiếp nhận lại.
**Đề xuất:** thêm case «Sở Văn hoá Lưu 50 ở B5 → Sở Xây dựng Gửi đánh giá → UBND tỉnh Không đạt (quay về B5) → Sở Văn hoá mở hồ sơ», kỳ vọng:
```
- Thẻ Sở Văn hoá ở Chưa làm, có nút Tiếp nhận
- Bấm Tiếp nhận → Đang làm; mở Cập nhật tiến độ, ghi tiến độ cũ còn hay mất (ghi nhận)
```

### #28 · Case trùng không khác Test Data (R-13, R-63)
**Mức:** Major
**Vấn đề:**
- INT04_027, INT04_000422 (UC-03 Hoàn thành 100 trên Sở Văn hoá) và INT04_000100 (UC-02 Sở Văn hoá) có cùng tiên quyết, cùng bước, cùng kỳ vọng.
- INT04_000372 (UC-03 Hoàn thành 50), INT04_000530 (UC-04 Đồng ý) và INT04_000531 (UC-04 không file) chỉ khác chữ ở bước 10.

**Đề xuất:**
- Giữ INT04_027. Ở INT04_000422 và INT04_000100, đổi bước thành «Đã chạy INT04_027 cùng build; kết quả lấy theo INT04_027», hoặc xóa và ghi lý do.
- Giữ INT04_000531 (không file). Ở INT04_000372 và INT04_000530, đổi thành trỏ về INT04_000531.

### #29 · Blueprint — trạng thái đầu file và tổng số không khớp bộ đã sinh
**Mức:** Major
**Vấn đề:**
- Đầu blueprint vẫn ghi «chờ xác nhận cây đã sửa. Chưa sinh test case chi tiết», không có dòng ai duyệt, ngày nào (cổng 2, H).
- Cây ghi «dự kiến 572.989 TC», UC-05 ghi 572.468. Thực sinh 4.810.444, UC-05 có 4.809.923 (R-53).

**Đề xuất:**
- Sửa dòng trạng thái: «Đã duyệt cây ngày 2026-12-10 bởi <tên QA>. Đã sinh 4.810.444 case, chờ review.»
- Cập nhật số của từng UC và bảng §6 theo số thật, sau khi đã xử lý #6, #7, #8.

### #30 · Dòng nhóm có tag không khớp kỹ thuật của case
**Mức:** Minor
**Vấn đề:**
- Nhóm «UC-04 › [CL] Nhánh trên modal» chứa cả case ST, EP, BVA, EG.
- Nhóm «UC-03 › [BVA]» chứa case EG (abc).
- Nhóm «UC-02 › [EP]» chứa INT04_220 (EG).

tc-format yêu cầu tag ở dòng nhóm khớp cột Kỹ thuật.

**Đề xuất:** tách nhóm theo tag:
- UC-04 › [ST] Trạng thái thẻ (523, 536, 538)
- UC-04 › [CL] Nhánh trên modal (524–530)
- UC-04 › [EP] Đính file (531–533)
- UC-04 › [BVA] Dung lượng file (534)
- UC-04 › [EG] Đoán lỗi (535, 537)

UC-03 và UC-02 tách tương tự.

### #31 · Coverage Category gán máy móc
**Mức:** Minor
**Vấn đề:**
- UC-04: mọi case không phải CL đều là `State transition`, kể cả file .txt, .exe, 20MB và bấm hai lần.
- INT04_026 và 027 là happy path theo §3 nhưng ghi `State transition`.

**Đề xuất:**

| Case | Coverage đề xuất |
|---|---|
| Một file, hai file | `Positive` |
| .exe | `Negative` |
| 20MB | `Boundary` |
| Bấm Đồng ý hai lần | `Error handling` |
| INT04_026, 027 | `Happy path` |

### #32 · Toàn bộ — một bước chứa hai hành động, kỳ vọng chứa hành động
**Mức:** Minor
**Vấn đề:**
- Bước «Bấm Hoàn thành rồi bấm Đồng ý» và «Mở hồ sơ, bấm Tiếp nhận, bấm Cập nhật tiến độ» chứa nhiều hành động trong một bước.
- Kỳ vọng 10 có dòng «- Bấm Đồng ý».

**Đề xuất:** mỗi hành động một bước (đã có nội dung ở #14). Xóa «Bấm Đồng ý» khỏi kỳ vọng.

### #33 · UC-05 — mã nội bộ trong tên case
**Mức:** Minor
**Vấn đề:** tên case chứa `(B7M_B2_BACK)`, `(TRANSFER_PRIMARY)`, `(CANCEL)`, `(TINH_B4_TO_XA_B4)`. Tester không đọc được các mã này, và chúng không phải tiếng Việt.
**Đề xuất:**
- Tên case viết dạng «Trước "Quay lại phân loại MTTQ" ở bước Công khai kết quả tại MTTQ tỉnh, …».
- Chuyển mã nội bộ sang cột Requirement / Rule Ref, ví dụ `D-07; R-02c; B7M_B2_BACK`.

### #34 · INT04_541 / 542 / 544 (sinh ra INT04_000532 / 533 / 535) — kỳ vọng file yếu
**Mức:** Minor
**Vấn đề:**
- INT04_541: «File vừa đính còn trên thẻ **hoặc** trong phần kết quả phối hợp» có hai nghĩa.
- INT04_542: không kiểm hai file.
- INT04_544: dùng `.exe` mà không đọc `accept` trước.

**Đề xuất:**
- INT04_541: «Mở lại chi tiết, phần kết quả phối hợp có tên QA-AUTOTEST-dinh-kem.txt, tải về đúng nội dung.»
- INT04_542: «Có đủ hai tên file.»
- INT04_544: thêm bước «F12 đọc thuộc tính accept của ô file, chép lại», rồi chọn một đuôi không có trong danh sách đó.

### #35 · INT04_028 — returnUrl không cụ thể
**Mức:** Minor
**Vấn đề:** «/admin/Petitions/Detail kèm returnUrl của danh sách» không cho tester URL để gõ (R-24).
**Đề xuất:** Test Data ghi «`/admin/Petitions/Detail?id=<id hồ sơ vừa tạo>&returnUrl=<URL danh sách Đang xử lý, encode>`». Bước 5 ghi «Lấy id từ URL khi mở hồ sơ ở bước trước».

### #36 · File tóm tắt sinh bị ghi đè
**Mức:** Minor
**Vấn đề:** `sinh-tc-…mjs` ghi tóm tắt gồm `groups`, `lastId`, `provinceActions` và `communeActions`. Sau đó `xuat-excel-…mjs` ghi đè cùng file, chỉ còn `cases`, `files` và `env`. Mất căn cứ để đối chiếu số nút với blueprint. Script sinh vẫn tham chiếu `testcase_hoan_thanh_phoi_hop_20261210.xlsx`, file này không còn.
**Đề xuất:**
- Script xuất ghi sang `tom-tat-xuat-hoan-thanh-phoi-hop-20261210.json`.
- Chạy lại script sinh để có tóm tắt gốc, hoặc chép số đếm ở báo cáo này vào blueprint.

### #37 · UC-03 «chọn nhanh» — bước diễn đạt sai, không kiểm nút có điền ô
**Mức:** Minor
**Vấn đề:**
- Bước 8 ghi «Nhập tiến độ 25% bằng nút chọn nhanh», nhưng đây là bấm nút, không phải nhập.
- Không kỳ vọng nào kiểm ô số được điền sau khi bấm nút.

**Đề xuất:**
- Bước 8: «Bấm nút chọn nhanh 25%».
- Kỳ vọng 8: «Nút 25% ở trạng thái chọn, ô tiến độ = 25.»

---

## Đối chiếu blueprint

| Nhánh blueprint | Case sinh ra | Trạng thái |
|---|---|---|
| UC-01 › [ST] 4 nhánh | INT04_026–029 | Có đủ. Vế /admin gắn nhầm (#16), 029 mâu thuẫn (#3) |
| UC-02 › [EP] 189 đơn vị | INT04_000030–000218 | Có đủ. Thiếu BLOCKED (#10) |
| UC-02 › [EP] Sở Xây dựng làm phối hợp | INT04_219 | Có |
| UC-02 › [EG] Ban dân chủ Xã Đình Phong | INT04_220 | Có |
| UC-03 › 7 nhánh | INT04_000221–000522 | Có đủ (#17, #18, #37) |
| UC-04 › 16 nhánh | INT04_000523–000538 | Có đủ. 534/535 mâu thuẫn (#2) |
| UC-05 › 600 trước chuyển tỉnh | 438.845 | Vượt cây: thêm 8 nút (#6) |
| UC-05 › 601 sau chuyển tỉnh | 438.845 | Vượt cây: không lọc bước đến (#6, #7) |
| UC-05 › 602 chuyển xử lý chính | 649.026 | Danh sách đích giả định (#8) |
| UC-05 › 603 xã/phường và chuyển quy trình | 3.283.207 | Ứng viên giả định, bước không chạy được (#9) |
| UC-06 › 6 nhánh | INT04_4810462–467 | Có. Triệu chứng chính không chấm (#4) |
| UC-07 › 2 nhánh | INT04_4810468–469 | Có. Kỳ vọng yếu (#24) |
| ET-01 charter | `charters_hoan-thanh-phoi-hop_20261210.md` | Có |
| Ma trận control, cột Mặc định | — | Thiếu (#25) |
| Ma trận control, Lưu thiếu bắt buộc | — | Thiếu (#26) |
| Ma trận control, Tiếp nhận lại | — | Thiếu (#27) |

## Phần đạt

- Mọi case tạo hồ sơ mới mang tiền tố `QA-AUTOTEST`, không dùng hồ sơ có sẵn (R-38).
- Tiếng Việt có dấu trên toàn bộ chuỗi sinh ra.
- UC-03 tách mỗi giá trị sai một case. Có đủ 0 và 100 hợp lệ, -1 và 101 không hợp lệ (R-11, R-51).
- Không có ID trùng, không có kỳ vọng rỗng (số đếm đã đối chiếu với `_tmp-sample-draft.mjs`).
- Danh sách 189 đơn vị và 18 đơn vị đại diện khớp phụ lục §9 và §2.
