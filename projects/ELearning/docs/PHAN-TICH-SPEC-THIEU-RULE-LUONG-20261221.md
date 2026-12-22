# Phân tích spec — rule, luồng, vai trò còn thiếu

> Đọc 2026-12-21: `Tong-quan-ve-he-thong.docx` · `Danh-muc-chuc-nang.xlsx` (kèm sheet Nhóm người dùng) ·
> `MVP-Phan-tich-nghiep-vu.xlsx` · `TT-42-2026-TT-BGDDT.pdf` Điều 5.8 · UI prototype 18/12 ·
> confirm nhóm + D-02…D-11.  
> Mục tiêu: chỗ spec **chưa viết nếu A thì sao, nếu B thì sao**. Không biến đề xuất thành expected.  
> Câu hỏi gửi BA/Dev: `pending/Cau-hoi-BA-Dev-confirm.xlsx`.  
> **Chưa gen test case.**

Nguồn đối chiếu khi lệch nhau: không tự chọn — ghi câu hỏi.

---

## 1. Spec đã viết được gì (đủ để hiểu hệ, chưa đủ để viết case biên)

### 1.1 Mục tiêu và chỉ số

- Hệ phục vụ TT học tập cộng đồng: mở lớp, điểm danh, khóa số liệu, theo dõi 6 chỉ số TT 42.
- Chỉ số 03 bắt buộc; xã đạt khi ≥4/6. MVP chỉ hiển thị đủ chỉ số 03.
- Công thức Chỉ số 03: TT 42 Điều 5.8 + tổng quan. Ngưỡng nhóm 1/2/3 = 5%/3%/2%.
- D-02: HV có mặt ≥1 buổi trong lớp đủ điều kiện = 1 lượt.
- D-03: mốc nguồn lượt = ngày kết thúc lớp so với ngày bắt đầu dùng phần mềm.

### 1.2 Luồng MVP đã vẽ (tổng quan)

```
Thiết lập tỉnh/xã/TT/quyền
  → TT quản lý chương trình, điểm học, lớp, buổi, HV
  → điểm danh từng buổi đã tổ chức; buổi hủy = không tổ chức
  → Giám đốc rà soát + khóa
  → mỗi HV có mặt ≥1 buổi của lớp GDTX đủ điều kiện = 1 lượt
  → tổng hợp năm học + dân số 15–60 → Chỉ số 03
```

Tổng quan tự ghi: *«Thời điểm ghi lượt chính thức và cách xử lý buổi chưa có kết quả điểm danh vẫn cần thống nhất.»*

### 1.3 Vai trò (danh mục sheet Nhóm người dùng)

| Vai trò | Phạm vi dữ liệu | Việc chính theo danh mục |
|---|---|---|
| Vận hành nền tảng | Toàn nền tảng | AdminCenter: tỉnh, tenant PA3, giao quản trị tỉnh |
| Quản trị hệ thống / tỉnh | Toàn tỉnh | Đơn vị, TK, quyền, nhóm xã, ngưỡng, danh mục |
| Cán bộ Sở | Toàn tỉnh | Theo dõi, nhắc, hậu kiểm, học liệu, liên xã |
| Cán bộ / lãnh đạo UBND xã | Xã mình | Số liệu gốc, duyệt kế hoạch, xác nhận hồ sơ; lãnh đạo xác nhận |
| BGĐ Trung tâm | TT thuộc xã | Quản lý TT; **Giám đốc** khóa số liệu, xác nhận hồ sơ 2–3 |
| Cán bộ / GV / CTV TT | Lớp được phân công | Tổ chức lớp, HV, điểm danh theo phân công |
| Cán bộ thôn | Thôn mình | Điểm học, đăng ký hộ, điểm danh tại thôn |
| Người dân | Bản thân (+ hộ trên cùng thiết bị, STT 155) | MVP: xem công khai; GĐ2+: TK, đăng ký, học |
| Đoàn thẩm định | Xã được giao, có thời hạn | Chỉ xem, từ GĐ4 |

MVP BA đã chốt: *vai trò = thao tác; phân công = phạm vi*. Người kiêm nhiệm chỉ có quyền theo từng phân công.

### 1.4 Rule đã có câu chữ

| Rule | Nguồn | Còn hở |
|---|---|---|
| 1 HV ≥1 buổi → 1 lượt / lớp | D-02 · BA Q2 | Chưa định nghĩa «có mặt»; chưa nói nhiều lớp / năm |
| Khóa lớp → chỉ đọc (MVP) | MVP STT 23 | Danh mục STT 23 lại cho sửa sau khóa có lý do |
| Lớp gắn 1 chương trình, chủ đề; hình thức bắt buộc | STT 7, 12 | Chưa nói lớp không thuộc GDTX |
| Buổi hủy = không tổ chức | Tổng quan | Chưa nói nếu đã có người điểm danh rồi mới hủy |
| TT nhập lượt lịch sử; xã nhập dân số; lãnh đạo xã xác nhận | MVP STT 38/51 | Danh mục STT 38 giao cả hai việc cho BGĐ TT |
| Công khai: chỉ lớp/tin đã công bố | MVP web | Chưa nói ai bấm công bố |
| 1 xã 1 TT lúc khởi tạo | MVP #1 | Q10 / Q-EL-38 còn mở |
| 1 thôn = 1 điểm học | D-09 | Còn địa điểm trụ sở TT — Q-EL-32 |
| Bypass OTP chỉ môi trường test | D-11 | OTP bật: Q-EL-30 |

---

## 2. Vai trò — spec chưa tách quyền thao tác

Danh mục ghi «Đối tượng sử dụng» theo chức năng, **không** có ma trận: với mỗi nút, vai trò nào được bấm, nếu không có quyền thì UI làm gì.

### 2.1 Trong cùng Trung tâm

Spec nói BGĐ quản lý TT; cán bộ/GV/CTV làm theo phân công; **chỉ Giám đốc khóa số liệu**.

Chưa viết:

| Tình huống | Nếu A | Nếu B | Spec |
|---|---|---|---|
| Tạo / sửa lớp | Cán bộ có quyền tạo lớp | Chỉ BGĐ | STT 12 ghi cả BGĐ và cán bộ TT — chưa tách |
| Công bố lớp lên portal | Người tạo lớp | Người khác, quyền riêng | MVP: «tách quyền công bố và quyền khóa» — chưa chỉ ai |
| Kết thúc lớp | Tự động khi hết ngày | Cán bộ bấm «Kết thúc» | STT 12 có «kết thúc lớp»; prototype có mốc Kết thúc rồi mới Khóa |
| Điểm danh | GV lớp | Cán bộ thôn tại điểm | MVP: cán bộ phụ trách; STT 19 = cán bộ TT; STT 80 = cán bộ thôn |
| Tạo / sửa hồ sơ HV | Cán bộ TT | Chỉ BGĐ | STT 14 cột đối tượng = **Ban giám đốc Trung tâm**; STT 12 cán bộ TT quản lý lớp |
| Khóa số liệu | Giám đốc | Phó Giám đốc / BGĐ nói chung | STT 23 cột đối tượng = BGĐ; mô tả: **Giám đốc**; sheet nhóm: BGĐ gồm GĐ và Phó GĐ |
| Xem chỉ số 03 | BGĐ | Cán bộ TT | STT 39 = BGĐ; hệ 21/12 `admin_dongkinh` không xem được — Q-EL-23 |

Câu hỏi: **Q-EL-45** · **Q-EL-57**.

### 2.2 UBND xã

Danh mục gộp «Cán bộ UBND xã» cho cả nhập dân số lẫn xác nhận hồ sơ. Tổng quan / MVP tách: cán bộ nhập, **lãnh đạo xác nhận**. STT 57: lãnh đạo xã xác nhận hồ sơ 4–5–6.

Chưa viết: cán bộ xã có được xác nhận thay lãnh đạo không; lãnh đạo vắng thì sao.

Câu hỏi: **Q-EL-54**.

### 2.3 Cán bộ thôn

STT 75: thôn **lập, điều chỉnh lịch** lớp tổ chức tại điểm thôn. STT 12: tạo lớp thuộc TT.

Chưa viết: thôn tạo lớp được không; thôn sửa giờ lớp do TT tạo; thôn điểm danh lớp TT mở tại nhà văn hóa; thôn có thấy HV thôn khác học cùng lớp không.

Câu hỏi: **Q-EL-46**.

### 2.4 Hai lớp quản trị tài khoản

- STT 60: UBND xã tạo/khóa TK BGĐ TT, cán bộ TT, cán bộ thôn trong xã.
- STT 103: quản trị hệ thống tạo/khóa TK, phân quyền theo cấp.
- MVP STT 60: «xóa» TK tại xã = thu hồi phân công; Auth Server giữ danh tính — còn «Cần BA chốt».

Chưa viết: xã tạo TK xong thì tỉnh còn phải duyệt không; khóa TK xã vs khóa danh tính SSO.

Câu hỏi: **Q-EL-55**. Thiếu TK test vẫn là Q-EL-01.

### 2.5 Người dân (MVP vs GĐ2)

MVP: xem công khai, không cần TK. Confirm 21/12: đăng ký TK ở TT hoặc thôn, cán bộ xác nhận. Portal: đăng ký lớp = liên hệ TT/thôn. STT 93: dân tự đăng ký lớp.

Còn Q-EL-19, Q-EL-29.

---

## 3. Luồng lớp học — nhánh chưa viết

Prototype vẽ tiến trình: Tạo lớp → Mở đăng ký → Đang học → Kết thúc → Khóa số liệu → Ghi lượt. Spec MVP chưa chốt bảng trạng thái (Q-EL-04, Q-EL-18).

### 3.1 Tạo / sửa lớp

Đã có: gắn chương trình, chủ đề, GV, điểm học, thời gian, sĩ số dự kiến, hình thức bắt buộc.

Chưa viết:

| Nếu | Thì spec nói gì |
|---|---|
| Thiếu chương trình / hình thức / điểm học | Chặn lưu? Cho nháp? |
| Điểm học đã lưu trữ | MVP: lớp mới chỉ chọn điểm đang hoạt động — chưa nói sửa lớp cũ |
| Đổi chương trình sau khi đã có HV / đã điểm danh | Cho sửa? Tính lại điều kiện lượt? |
| Đổi GV sau công bố | BA Q1: nhập lý do — chưa nói lớp đang học |
| Hạ sĩ số xuống dưới số đã ghi danh | Chặn? Đẩy HV sang danh sách chờ? |
| Xóa lớp đã có điểm danh | Cấm? Chỉ hủy? |

### 3.2 Công bố và đăng ký

Portal prototype: «Đang mở đăng ký» / «Đã đóng», «Còn x/y chỗ». MVP: lớp công khai gồm lớp đang học còn được phép hiển thị.

Chưa viết:

- Điều kiện mở đăng ký (đã công bố? chưa khai giảng? còn chỗ?).
- Hết chỗ: từ chối đăng ký, hay vào danh sách chờ (STT 16 có danh sách chờ — GĐ2).
- Hủy đăng ký: đến trước ngày nào; chỗ được trả lại không.
- HV chưa được xác nhận hồ sơ (D confirm TK) có ghi danh được không.

Liên quan Q-EL-19 · **Q-EL-47** · **Q-EL-48**.

### 3.3 Lịch / buổi

BA Q13: đề xuất chặn trùng hai buổi cùng lớp và trùng điểm; cảnh báo trùng lịch HV — còn «Cần BA chốt». MVP xếp lịch ngày/tuần/tháng và cảnh báo trùng vào phần bổ sung sau demo.

Chưa viết:

| Nếu | A | B |
|---|---|---|
| Hai buổi cùng lớp trùng giờ | Chặn lưu | Cảnh báo vẫn lưu |
| Hai lớp cùng điểm, cùng giờ | Chặn | Cảnh báo |
| Cùng GV hai lớp cùng giờ | Chặn | Cảnh báo |
| Đổi giờ sau khi đã điểm danh buổi đó | Cho sửa | Cấm |
| Thêm buổi sau ngày kết thúc lớp | Cho | Cấm |

Câu hỏi: **Q-EL-49**.

### 3.4 Điểm danh — lỗ hổng lớn nhất của MVP

Tổng quan MVP: điểm danh theo danh sách trên web.  
BA MVP STT 19: giữ điểm danh hộ trên web; QR cần xác minh TK, ghi danh, thời điểm quét.  
Danh mục STT 19/80: QR buổi, quét thẻ HV, hoặc tick danh sách.

MVP PRD: *mỗi HV một trạng thái / buổi; chỉ trạng thái «có mặt» mới xét sinh lượt.* Spec **không liệt kê** các trạng thái.

Chưa viết:

| Nếu | Thì |
|---|---|
| HV vắng | Trạng thái gì? Có bắt buộc ghi vắng trước khi khóa buổi không? |
| HV có phép / muộn / về sớm | Có tính «có mặt» không? |
| Điểm danh ngoài khung giờ buổi | STT 23: đánh dấu cần kiểm tra — chưa nói có được ghi nhận có mặt không |
| Cán bộ tick có mặt rồi sửa thành vắng | Cho đến khi nào? Ai được sửa? |
| Hai người điểm danh cùng buổi | Bản nào thắng? |
| Điểm danh hộ HV chưa ghi danh | Cho thêm vào lớp luôn, hay chặn? |
| Buổi «không tổ chức» nhưng đã có người được tick có mặt | Xóa điểm danh? Giữ? Có tính lượt không? |
| Lớp trực tuyến / kết hợp | Nguồn «có mặt» = cán bộ tick, LiveKit tự ghi thời gian (STT 26), hay cả hai? |

Câu hỏi: **Q-EL-39** · **Q-EL-52** · **Q-EL-53** · Q-EL-27 · Q-EL-35.

### 3.5 Kết thúc lớp và khóa số liệu

Prototype: còn buổi chưa điểm danh thì **chặn khóa**; lượt chính thức sau khi khóa.  
BA Q2 chỉ chốt «1 buổi = 1 lượt»; phần *«buổi cuối chưa điểm danh thì có được khóa?»* **không được BA trả lời**.  
Tổng quan vẫn để mở.

| Nếu | A | B |
|---|---|---|
| Còn buổi chưa có kết quả điểm danh | Chặn khóa (prototype) | Cho khóa, buổi thiếu không tính |
| Còn buổi chưa đánh «không tổ chức» dù đã quá ngày | Coi như thiếu điểm danh | Tự chuyển không tổ chức |
| Có dấu «Cần kiểm tra» | Chặn khóa | Chỉ cảnh báo — Q-EL-05 |
| Khóa lần 2 | Giữ nguyên lượt (MVP) | — đã có hướng |
| Sau khóa cần sửa điểm danh | MVP: không sửa; GĐ1B mới sửa có lý do | STT 23: mọi điều chỉnh sau khóa phải ghi lý do và lưu vết |

Câu hỏi: **Q-EL-40** · **Q-EL-42** · Q-EL-05.

### 3.6 Sinh lượt

D-02 + tổng quan: lớp GDTX đủ điều kiện, HV có mặt ≥1 buổi. Prototype: «lượt người học chỉ được ghi nhận chính thức sau khi Giám đốc rà soát và khóa»; hồ sơ HV tách «đã khóa» / «chờ xác nhận».

Lệch còn mở: tổng quan tự ghi *«Thời điểm ghi lượt chính thức … vẫn cần thống nhất.»* BA Q2 trả lời *«Không cần khóa lớp cho học viên»* — D-02 đọc là không khóa theo từng HV; câu chữ vẫn để mở: lượt vào Chỉ số 03 **khi có mặt buổi đầu**, hay **chỉ sau khi khóa lớp**.

Câu hỏi: **Q-EL-56**.

Chưa viết:

| Nếu | Thì |
|---|---|
| HV dự 3 buổi | Vẫn 1 lượt (D-02) — đã rõ |
| HV học 2 lớp cùng năm | 2 lượt hay 1 lượt / người / năm? TT 42 đếm «số lượt người học», chưa định nghĩa đơn vị |
| HV dưới 15 hoặc trên 60 tuổi | Có vào tử số Chỉ số 03 không? Mẫu số là dân số 15–60, tử số spec không lọc tuổi |
| HV xã khác / tỉnh khác | Liên xã: catalog ghi lượt về xã/thôn HV. Lớp thường tại TT: về xã tổ chức hay xã HV? |
| Lớp không đủ điều kiện GDTX | Không sinh lượt? Vẫn điểm danh? Hiện portal? Q-EL-10/33 |
| Chương trình tick «Tính vào chỉ số» vs BA «cứ có lớp» | Q-EL-33 |
| HV bị xóa / gộp hồ sơ sau khóa | Lượt giữ theo hồ sơ nào? |
| Thêm HV vào lớp đã khai giảng / đã kết thúc chưa khóa | Cho ghi danh muộn? Điểm danh buổi đã qua? |
| Lớp 0 học viên hoặc cả lớp vắng mọi buổi | Khóa được? Lượt = 0? |

Câu hỏi: **Q-EL-43** · **Q-EL-51** · **Q-EL-56** · Q-EL-10 · Q-EL-33.

Năm học: prototype «Năm học ghi nhận 2026–2027»; MVP cấu hình mốc 01/09–31/08. D-03 dùng ngày kết thúc lớp cho nguồn nhập tay vs hệ thống. Chưa nói lớp khai giảng tháng 8, kết thúc tháng 9 thuộc năm học nào.

Câu hỏi: **Q-EL-44**.

---

## 4. Luồng chỉ số 03 — nhánh chưa viết

Đầu vào: lượt năm nay, lượt năm trước, dân số 15–60 năm tính chỉ số.

MVP: thiếu số → «Chưa đủ dữ liệu» hoặc «Tạm tính». Q4: sửa số đã xác nhận → về Tạm tính; còn hỏi ai duyệt đính chính — **Q-EL-58**.

STT 38/51: nhập lượt lịch sử **theo từng chương trình, chủ đề**, **kèm tài liệu minh chứng**. MVP xác nhận TT nhập lượt / xã nhập dân số, chưa nói thiếu file minh chứng thì chặn hay vẫn lưu.  
Câu hỏi: **Q-EL-59**.

Chưa viết:

| Nếu | Thì |
|---|---|
| Chưa nhập dân số | Không hiện %? Hiện «Chưa đủ dữ liệu»? |
| Dân số = 0 | Chia cho 0 — chặn? Báo lỗi? |
| Chưa có lượt năm trước | Coi năm trước = 0 (dễ đạt giả) hay «Chưa đủ dữ liệu»? |
| Lượt năm nay < năm trước | % âm — hiện âm và «Chưa đạt»? |
| Đúng bằng ngưỡng 5% / 3% / 2% | Đạt (TT 42: «ít nhất») — nên ghi rõ trên UI |
| Lãnh đạo xã chưa xác nhận dân số | Chỉ số Tạm tính — MVP có hướng; chưa nói TT có xem được số chưa xác nhận không |
| STT 38 vs MVP ai nhập dân số | Hai nguồn lệch — **Q-EL-41** |

Câu hỏi: **Q-EL-50** · **Q-EL-41**.

---

## 5. Luồng hồ sơ học viên

STT 14: họ tên, năm sinh, giới tính, thôn, SĐT tùy chọn; phát hiện trùng; gộp hồ sơ. MVP: mã nội bộ; CCCD còn Q-EL-11.

Chưa viết:

- Tiêu chí trùng: trùng họ tên+năm sinh+thôn? Trùng SĐT? Trùng CCCD?
- Cảnh báo rồi vẫn cho tạo, hay chặn?
- Thôn phát hiện trùng thì chuyển TT gộp (STT 76) — TT từ chối gộp thì sao?
- Gộp xong: lịch sử lớp, điểm danh, lượt chuyển hết sang hồ sơ giữ lại?

Câu hỏi: **Q-EL-51** · Q-EL-11.

Import Excel: GĐ1B, ngoài MVP — chưa cần rule đợt đầu trừ khi PO mở.

---

## 6. Luồng công khai / tin

MVP: giới thiệu, lớp công bố, tin đã duyệt. Q14: nháp → gửi duyệt → công bố / từ chối; còn hỏi ai duyệt (Q-EL-06).

Chưa viết: lớp «Đã khóa» còn hiện portal không; lớp kết thúc chưa khóa hiện trạng thái gì; tin gửi thôn khác tin công khai thế nào trên MVP (STT 37 đa kênh thuộc GĐ4).

---

## 7. Luồng sau MVP nhưng team đã confirm — vẫn thiếu rule

### 7.1 LiveKit (Q-EL-27/28)

Confirm: vào bằng lịch hoặc link; ABP kiểm quyền, ghi danh, giờ buổi; token; xem, nghe, hỏi chữ.

Chưa viết: vào sớm bao nhiêu phút; vào muộn sau giờ kết thúc; HV chưa xác nhận hồ sơ; rớt mạng vào lại; GV chưa mở phòng; lớp kết hợp có HV nhà và HV tại thôn cùng lúc.

### 7.2 Liên xã (Q-EL-31/35)

Catalog: lượt về xã/thôn HV; Sở phát một chiều khi nhiều điểm.

Chưa viết: ai tạo lớp vs ai tạo buổi; lớp liên xã thuộc tenant nào; Giám đốc TT nào khóa; HV không đến điểm thôn nhưng tự vào link; điểm thôn chưa kết nối thì HV thôn đó học thế nào.

### 7.3 Lớp kết hợp (STT 27/82)

GV dạy từ TT, thôn kết nối bằng mã lớp, điểm danh tại chỗ. Chưa nói mã lớp hết hạn; thôn nhập sai mã; HV thôn điểm danh tại chỗ nhưng không có mặt trên LiveKit.

D-10 đã bỏ số 146 nhầm; UC kết hợp vẫn là 82/146 khi vào phạm vi.

---

## 8. Mâu thuẫn nội bộ spec (không chỉ lệch hệ)

| # | Nguồn A | Nguồn B | Việc |
|---|---|---|---|
| 1 | MVP: TT nhập lượt lịch sử, xã nhập dân số | STT 38: BGĐ TT nhập cả lượt lịch sử và dân số; STT 51: xã cũng nhập cả hai | Q-EL-41 |
| 2 | MVP khóa xong chỉ đọc; sửa sau khóa = GĐ1B | STT 23: sau khóa mọi điều chỉnh ghi lý do và lưu vết | Q-EL-42 |
| 3 | MVP điểm danh danh sách web | STT 19: QR + thẻ + danh sách; BA giữ web, QR cần xác minh | Phạm vi Q-EL-28 |
| 4 | Tổng quan: buổi thiếu điểm danh còn cần thống nhất | Prototype: chặn khóa khi còn buổi thiếu | Q-EL-40 |
| 5 | BA 07/12: cứ có lớp là tính lượt | Hệ + STT 7 / prototype: lớp GDTX đủ điều kiện / cờ tính chỉ số | Q-EL-10 · Q-EL-33 |
| 6 | Sheet nhóm: BGĐ gồm Phó GĐ | STT 23: Giám đốc khóa | Q-EL-45 |
| 7 | STT 12: cán bộ TT tạo/sửa/kết thúc lớp | STT 75: thôn lập lịch lớp tại thôn | Q-EL-46 |
| 8 | Catalog «khóa học» trên cổng dân | Menu «Chương trình, chủ đề»; confirm 4 tầng | Q-EL-26 |
| 9 | TT 42: UBND xã tổng hợp minh chứng chỉ số 03 | MVP: TT + xã cùng theo dõi; lãnh đạo xã xác nhận dân số | Q-EL-54 |
| 10 | Confirm 1 xã 1 TT | MVP Q10 liên tỉnh | Q-EL-38 |
| 11 | Tổng quan + prototype: lượt chính thức sau khóa | BA Q2: «Không cần khóa lớp cho học viên»; tổng quan vẫn «cần thống nhất» thời điểm ghi lượt | Q-EL-56 |
| 12 | STT 12: cán bộ TT tạo/sửa lớp | STT 14: hồ sơ HV — đối tượng chỉ BGĐ TT | Q-EL-57 |

Thông tư 42 **không** thay spec vận hành: không có rule điểm danh, khóa lớp, trạng thái HV. Không lấy thông tư để tự điền các nhánh trên.

Lưu ý đọc ngưỡng Chỉ số 03: thông tư viết theo thứ tự nhóm 3–2–1 = 2%–3%–5%; tổng quan viết nhóm 1–2–3 = 5%–3%–2%. **Cùng một bộ số**, không phải mâu thuẫn.

---

## 9. Việc QA làm với kết quả này

1. Gửi BA/Dev `pending/Cau-hoi-BA-Dev-confirm.xlsx` — đã thêm các câu rule/luồng Q-EL-39…59.
2. Ưu tiên chốt trước khi gen TC MVP: **Q-EL-39, 40, 41, 42, 43, 45, 56, 04, 05, 33**.
3. Không gen test case cho đến khi file Excel được điền.  
4. Không sửa danh mục / tổng quan / thông tư theo phân tích này.
