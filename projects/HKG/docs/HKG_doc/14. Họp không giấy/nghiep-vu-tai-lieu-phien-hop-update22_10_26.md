# Nghiệp vụ tài liệu phiên họp và tài liệu nội dung

Tài liệu mô tả **nghiệp vụ sau khi thay đổi**. Dùng để BA thống nhất với nghiệp vụ, tester viết testcase và kiểm thử.

Kế hoạch kỹ thuật (dev): [07-nhom-tai-lieu.md](../plans/07-nhom-tai-lieu.md).

## Mục tiêu

Sau thay đổi, tài liệu của phiên họp / nội dung được tổ chức theo **nhóm tài liệu**, không còn **chủ đề**.

Người dùng:

- Thêm file thẳng vào phiên họp hoặc nội dung (hệ thống đưa vào nhóm gốc).
- Tạo thêm nhóm tài liệu đồng cấp với nhóm gốc khi cần tách quyền hoặc tách bộ tài liệu.
- Phân quyền truy cập **theo nhóm**, không theo từng file.

## Đối tượng đọc

- BA
- Tester / QC
- PO khi rà soát phạm vi

## Thuật ngữ

| Thuật ngữ | Nghĩa |
|---|---|
| **Phiên họp** | Một cuộc họp. Có thể có nhiều nội dung. |
| **Nội dung** | Một mục trong chương trình họp (thời gian, tiêu đề). Có bộ tài liệu riêng, độc lập với tài liệu cấp phiên. |
| **Nhóm tài liệu** | Thư mục chứa file. Đơn vị phân quyền truy cập. |
| **Nhóm gốc** | Nhóm hệ thống tạo sẵn, tên mặc định **Tài liệu chung**. Không xóa được. |
| **File / tài liệu** | Một file trong nhóm. |
| **Người duyệt tài liệu** | Người được giao duyệt / từ chối file. |
| **Người chuẩn bị tài liệu** | Cá nhân hoặc đơn vị được giao upload file. |
| **Người truy cập** | Người được xem / tải file trong nhóm (khi nhóm không kế thừa thành phần tham dự). |
| **Đồng bộ từ phiên họp / nội dung** | Công tắc trên nhóm: bật thì thành phần tham dự của phiên (hoặc nội dung) được xem nhóm đó. |
| **Tự động duyệt** | Công tắc trên phiên hoặc trên nội dung: file upload vào nhóm thuộc phạm vi đó được duyệt ngay. |

## Cây tài liệu mới

```
Phiên họp
 ├─ Tài liệu chung          ← nhóm gốc của phiên
 ├─ Nhóm A                  ← nhóm do người dùng tạo, đồng cấp
 └─ Nội dung 1
     ├─ Tài liệu chung      ← nhóm gốc của nội dung
     └─ Nhóm B              ← nhóm do người dùng tạo, đồng cấp
```

Quy tắc:

- Tài liệu **phiên họp** và tài liệu **nội dung** là hai bộ độc lập.
- Trong một phiên họp, nhóm gốc và các nhóm thêm vào **cùng cấp**.
- Trong một nội dung cũng vậy.
- File **luôn nằm trong một nhóm**. Không còn file “treo” ngoài nhóm, không còn tầng chủ đề.

## So với hiện tại

| Trước | Sau |
|---|---|
| Phiên / nội dung → **Chủ đề** → Nhóm → File | Phiên / nội dung → **Nhóm** → File |
| Phải tạo chủ đề rồi mới thêm file | Tạo phiên / nội dung xong đã có nhóm **Tài liệu chung**; thêm file vào ngay |
| Phân quyền truy cập ở chủ đề, nhóm, **từng file** | Chỉ phân quyền ở **nhóm**; file theo nhóm |
| Hạn truy cập trên nhóm / file | **Bỏ** |
| Công khai / không công khai trên nhóm / file | **Bỏ** |
| Công tắc “Chuẩn bị tài liệu sau khi công bố” | **Bỏ**; luôn được chuẩn bị trước và sau công bố |
| Đồng bộ chủ đề từ phiên sang nội dung | **Bỏ**; tài liệu nội dung không sao chép từ tài liệu phiên |
| Gửi duyệt tài liệu cá nhân: chọn **chủ đề** | Chọn **nhóm tài liệu** |

## Những gì đã lược bỏ (không còn trên màn hình)

Tester **không** viết testcase cho các mục sau; nếu còn trên UI thì là lỗi.

1. **Chủ đề** — không còn danh sách chủ đề, nút “Thêm chủ đề”, “Sắp xếp chủ đề”, tên chủ đề.
2. **Hạn truy cập** — không còn chọn ngày hết hạn trên nhóm hay file.
3. **Phân quyền người truy cập cấp file** — sửa file chỉ còn đổi tên; không chọn người xem từng file.
4. **Chuẩn bị tài liệu sau khi công bố** — không còn công tắc ở cấu hình nâng cao.
5. **Công khai / không công khai** — không còn công tắc trên nhóm hay file.

## Nhóm gốc “Tài liệu chung”

| Hành vi | Chi tiết |
|---|---|
| Khi nào có | Hệ thống tạo khi **tạo phiên họp** và khi **tạo nội dung**. |
| Tên mặc định | **Tài liệu chung**. |
| Đổi tên | Được. Sau khi đổi, tên mới hiển thị trên mọi màn (cấu hình, quản trị, thông tin, tham dự, mobile). |
| Xóa | **Không được**. Không có nút xóa; hệ thống từ chối nếu cố xóa. |
| Quyền | Cấu hình được như nhóm thường (công tắc đồng bộ, người truy cập, người chuẩn bị của nhóm). |
| Thêm tài liệu vào phiên / nội dung | Nếu không chọn nhóm khác, file vào **nhóm gốc** của phạm vi đó. |
| Phiên họp cũ (dữ liệu test theo chủ đề) | Khi mở: tạo nhóm gốc **rỗng**. File chủ đề cũ không hiện. Tester tạo phiên mới. |

Mặc định công tắc **Đồng bộ từ phiên họp / nội dung = Bật** (cả nhóm gốc lẫn nhóm mới tạo).

## Nhóm do người dùng tạo

- Nút **Thêm nhóm tài liệu** trên tab tài liệu của phiên hoặc của nội dung.
- Nhóm mới **đồng cấp** với “Tài liệu chung”, không nằm trong nhóm gốc.
- Tên nhóm **không trùng** trong cùng một phạm vi (cùng phiên, hoặc cùng một nội dung), không phân biệt hoa thường.
- **Sắp xếp nhóm**: đổi thứ tự các nhóm do người dùng tạo. Nhóm gốc luôn đứng đầu.
- **Xóa nhóm**: xóa luôn **mọi file** trong nhóm. Cần xác nhận. Không chuyển file về nhóm gốc.

## Phân quyền

Có hai cấp: **chung cho phiên / nội dung** và **riêng từng nhóm**.

### Cấp phiên họp

Khai báo trên tab tài liệu của **phiên họp**:

| Vai trò | Việc được làm |
|---|---|
| **Người duyệt tài liệu chung** | Duyệt / từ chối mọi nhóm của phiên và mọi nhóm của mọi nội dung. |
| **Cá nhân / đơn vị chuẩn bị** (chung) | Upload vào mọi nhóm của phiên và mọi nhóm của mọi nội dung. |

Chủ trì, thư ký, người tạo phiên, quản trị phiên họp: xem / upload / duyệt mọi nhóm của phiên, không cần nằm trong danh sách trên.

### Cấp nội dung

Khai báo trên tài liệu của **từng nội dung**:

| Vai trò | Việc được làm |
|---|---|
| **Người duyệt tài liệu của nội dung** | Duyệt / từ chối file ở các nhóm **của nội dung đó**. |
| **Cá nhân / đơn vị chuẩn bị tài liệu** (của nội dung) | Upload vào các nhóm **của nội dung đó**. |

Người duyệt / chuẩn bị chung của phiên **vẫn có hiệu lực** trên tài liệu nội dung.

### Cấp nhóm

Khai báo trên từng nhóm:

| Thiết lập | Ý nghĩa |
|---|---|
| **Đồng bộ = Bật** (mặc định) | Thành phần tham dự của phiên (hoặc nội dung) xem / tải file đã duyệt. Không cần chọn người truy cập. |
| **Đồng bộ = Tắt** | Chỉ người được chọn truy cập, cộng người duyệt / chuẩn bị / ban điều hành, mới xem được nhóm. |
| **Cá nhân / đơn vị chuẩn bị** (của nhóm) | Chỉ upload vào **nhóm này**. Không tự có quyền trên nhóm khác. |

Nhóm thuộc **nội dung**: nếu nội dung đồng bộ thành phần từ phiên họp,
thành phần phiên được tính như thành phần nội dung khi nhóm bật đồng bộ.

### File thừa kế nhóm

- Không chọn người xem từng file.
- Ai xem được nhóm thì xem được file **đã duyệt** trong nhóm đó.
- Người upload vẫn thấy **file của mình** dù chưa duyệt (Chờ duyệt / Từ chối).
- Người có quyền upload / duyệt của nhóm thấy mọi trạng thái file trong nhóm đó.

## Tự động duyệt

Một công tắc **Tự động duyệt** trên tài liệu phiên họp, và một công tắc riêng trên từng nội dung. Không còn công tắc theo chủ đề hay theo nhóm.

Khi upload file vào một nhóm:

| Điều kiện | Trạng thái file |
|---|---|
| Phạm vi chứa nhóm đang bật Tự động duyệt | **Đã duyệt** |
| Người upload là chủ trì hoặc thư ký của phiên | **Đã duyệt** |
| Các trường hợp còn lại | **Chờ duyệt** |

Phạm vi:

- File trong nhóm của **phiên** → lấy công tắc Tự động duyệt của **phiên**.
- File trong nhóm của **nội dung** → lấy công tắc Tự động duyệt của **nội dung đó**.

## Trạng thái file (không đổi luồng)

| Trạng thái | Ai thấy trên màn Thông tin / Tham dự / Mobile (xem) | Ai thấy trên màn Quản trị |
|---|---|---|
| Chờ duyệt | Tác giả, người được upload / duyệt nhóm đó | Người xem được nhóm |
| Đã duyệt | Người xem được nhóm | Người xem được nhóm |
| Từ chối | Tác giả, người được upload / duyệt nhóm đó | Người xem được nhóm |
| Hủy gửi | Tác giả, người được upload / duyệt | Người xem được nhóm |

Thao tác giữ nguyên: Gửi duyệt, Hủy gửi, Duyệt, Từ chối, đổi tên file, tải file, tải cả nhóm (zip).

## Các bước thực hiện

Luồng chuẩn khi lập và dùng tài liệu:

1. Tạo phiên họp → hệ thống tạo nhóm **Tài liệu chung** của phiên.
2. (Tuỳ chọn) Thêm nhóm tài liệu đồng cấp; cấu hình đồng bộ / người truy cập / người chuẩn bị từng nhóm.
3. Khai báo người duyệt chung, người chuẩn bị chung, công tắc Tự động duyệt.
4. Thêm file vào phiên (vào nhóm gốc nếu không chọn nhóm khác).
5. Tạo nội dung → hệ thống tạo **Tài liệu chung** của nội dung. Lặp bước 2–4 cho nội dung.
6. Lưu / gửi duyệt / công bố phiên.
7. Người chuẩn bị upload thêm (kể cả sau công bố). Người duyệt xử lý trên màn Quản trị.
8. Người tham dự xem / tải file đã duyệt trên màn Thông tin, Tham dự, Mobile.
9. (Tuỳ chọn) Gửi file từ kho cá nhân vào một nhóm đích.

Chi tiết từng màn và kịch bản kiểm thử ở các mục dưới.

## Từng màn hình

### Cấu hình phiên họp — tab Tài liệu phiên họp

1. Công tắc **Tự động duyệt**.
2. **Người duyệt tài liệu chung**.
3. **Cá nhân / đơn vị chuẩn bị tài liệu** (chung cho phiên).
4. Nhóm gốc **Tài liệu chung**: danh sách file, thêm file, thêm từ thư viện cá nhân,
   đổi tên nhóm, cấu hình quyền nhóm.
5. Các nhóm khác: thêm, sắp xếp, tìm theo tên nhóm, mở rộng / thu gọn.
6. Không còn khối chủ đề.

### Cấu hình nội dung họp — tài liệu của nội dung

Cùng bố cục với tài liệu phiên, phạm vi là **một nội dung**: Tự động duyệt, người duyệt,
người chuẩn bị chung, nhóm gốc và nhóm thêm của nội dung đó.

Thêm file vào nội dung khi không chọn nhóm khác → nhóm gốc của nội dung đó.

### Quản trị phiên họp (điều hành) — tab Tài liệu

- Cây **Nhóm → File**. Nhóm của nội dung nằm dưới nội dung tương ứng.
- Tìm theo tên nhóm / file. Thống kê Tổng / Đã duyệt / Từ chối / Chờ duyệt.
- Duyệt / từ chối theo quyền duyệt của phạm vi nhóm.
- Không còn tầng chủ đề, hạn truy cập, công khai.

### Thông tin phiên họp (màn chờ)

- Chỉ nhóm mà người dùng **được xem**.
- Chỉ file **Đã duyệt** (trừ file mình upload hoặc mình có quyền upload / duyệt).
- Không lọc theo hạn truy cập (đã bỏ).

### Tham dự phiên họp — tab tài liệu phiên / nội dung

- Cùng quy tắc xem với màn Thông tin.
- Người có quyền upload: thêm file vào **một nhóm** (mặc định nhóm gốc của phạm vi đang đứng).
- Mobile cùng nghiệp vụ: chọn nhóm, không chọn chủ đề.

### Tài liệu cá nhân

- Upload tự do trong kho cá nhân của phiên: **không đổi**.
- **Gửi duyệt**: chọn **nhóm đích** (gom theo phiên họp rồi từng nội dung). Mặc định: nhóm gốc phiên.
- Gửi **file**: một file một nhóm tại một thời điểm; muốn đổi nhóm thì Thu hồi rồi gửi lại.
- Gửi **thư mục**: file được đưa **phẳng** vào nhóm đã chọn. Không tự tạo nhóm mới từ tên thư mục.
- Xóa nhóm trên phiên: bản copy trong phiên bị xóa; file gốc ở kho cá nhân về trạng thái chưa gửi.

## Thông báo

Không còn tùy chọn “chỉ chuẩn bị sau khi công bố”.

- Người duyệt và người chuẩn bị nhận thông báo **cả trước công bố** (khi gửi duyệt phiên) **và sau khi công bố**.
- Upload / gửi duyệt tài liệu được phép ở bản nháp, chờ duyệt, đã công bố, đang họp — miễn còn quyền.

## Những gì không đổi

- Thành phần tham dự phiên / nội dung (chủ trì, thư ký, người tham gia, khách mời, hỗ trợ).
- Giấy mời, chỗ ngồi, phiếu biểu quyết, kết luận.
- Kho tài liệu cá nhân (thư mục nhiều cấp, upload tự do).
- Thư viện tài liệu (module riêng).
- Luồng duyệt file (chờ / duyệt / từ chối / hủy gửi).

## Ma trận quyền (tester)

Ký hiệu: ✓ được, — không.

Giả định: nhóm **không** bật đồng bộ, trừ dòng “Thành phần tham dự + nhóm đồng bộ”.

| Người | Xem nhóm | Upload vào nhóm | Duyệt file nhóm |
|---|---|---|---|
| Chủ trì / thư ký / người tạo phiên / quản trị phiên | ✓ | ✓ | ✓ |
| Người duyệt chung của phiên | ✓ | ✓ | ✓ mọi nhóm phiên và nội dung |
| Người duyệt của nội dung A | ✓ nhóm nội dung A | ✓ nhóm nội dung A | ✓ nhóm nội dung A |
| Người chuẩn bị chung của phiên | ✓ | ✓ mọi nhóm phiên và nội dung | — (trừ khi kiêm duyệt) |
| Người chuẩn bị của nội dung A | ✓ nhóm nội dung A | ✓ nhóm nội dung A | — |
| Người chuẩn bị của đúng nhóm X | ✓ nhóm X | ✓ chỉ nhóm X | — |
| Người được chọn truy cập nhóm X (đồng bộ tắt) | ✓ nhóm X, file đã duyệt | — | — |
| Thành phần tham dự, nhóm **bật đồng bộ** | ✓ nhóm đó, file đã duyệt | — | — |
| Thành phần tham dự, nhóm tắt đồng bộ, không được gán truy cập | — | — | — |
| Người ngoài phiên | — | — | — |

Bổ sung:

- Tác giả file luôn thấy file của mình trong nhóm mình upload được, kể cả Chờ duyệt / Từ chối.
- Đơn vị chuẩn bị: user là quản lý đơn vị đó được tính như đơn vị.

## Kịch bản kiểm thử gợi ý

### Cấu hình

1. Tạo phiên họp mới → có nhóm **Tài liệu chung**, không có chủ đề.
2. Thêm file vào phiên (không tạo nhóm) → file nằm trong **Tài liệu chung**.
3. Đổi tên nhóm gốc → tên mới hiện ở cấu hình, quản trị, thông tin, tham dự.
4. Không xóa được nhóm gốc.
5. Thêm nhóm “Mật” đồng cấp với nhóm gốc; tên trùng trong cùng phiên → báo lỗi.
6. Tắt đồng bộ nhóm “Mật”, chọn 1 người truy cập → người đó xem được; người khác không.
7. Bật Tự động duyệt phiên → file upload vào nhóm phiên thành Đã duyệt.
8. Tắt Tự động duyệt, user thường (người chuẩn bị) upload → Chờ duyệt; chủ trì upload → Đã duyệt.
9. Tạo nội dung mới → có **Tài liệu chung** riêng của nội dung, trống.
10. Thêm file vào nội dung → vào nhóm gốc nội dung, không vào nhóm phiên.
11. Xóa nhóm thường có file → nhóm và file biến mất, không chuyển về nhóm gốc.
12. Không còn Hạn truy cập, Công khai, Chuẩn bị sau công bố, danh sách chủ đề.

### Quản trị / Thông tin / Tham dự

13. Quản trị thấy cây Nhóm → File, duyệt / từ chối đúng người được phân công.
14. Màn Thông tin: thành phần tham dự chỉ thấy nhóm được phép và file Đã duyệt.
15. Người chuẩn bị thấy file Chờ duyệt của mình; người tham dự khác không thấy file đó.
16. Tham dự / mobile: thêm file chọn nhóm, mặc định nhóm gốc; không có bước chọn chủ đề.

### Tài liệu cá nhân

17. Gửi duyệt file: đích là **nhóm** (phiên và từng nội dung), mặc định Tài liệu chung của phiên.
18. Gửi thư mục: file vào đúng nhóm chọn, không phát sinh nhóm mới trùng tên thư mục.
19. Thu hồi rồi gửi nhóm khác: bản copy cũ hết, bản mới ở nhóm mới.

### Thông báo và thời điểm

20. Công bố phiên: người duyệt / người chuẩn bị vẫn nhận thông báo (không phụ thuộc công tắc cũ).
21. Sau công bố vẫn upload / gửi duyệt được nếu còn quyền.

### Dữ liệu cũ

22. Mở phiên test tạo trước thay đổi: chỉ thấy **Tài liệu chung** trống; không hiện chủ đề / file cũ.
    Không dùng phiên này làm dữ liệu kỳ vọng của tính năng mới.

## Lỗi thường gặp khi kiểm thử

| Hiện tượng | Hướng xử lý |
|---|---|
| Không thấy nút xóa trên Tài liệu chung | Đúng nghiệp vụ. |
| Thêm file “vào phiên” nhưng tìm trong nhóm tự tạo | File mặc định vào nhóm gốc, không vào nhóm vừa tạo. |
| Người tham dự không thấy nhóm | Kiểm tra công tắc đồng bộ và danh sách truy cập khi đồng bộ tắt. |
| File Chờ duyệt không hiện màn Thông tin | Đúng nếu không phải tác giả và không có quyền upload–duyệt. |
| Phiên cũ không có tài liệu chủ đề | Đúng: không chuyển dữ liệu cũ. Tạo phiên mới. |
| Còn ô Hạn truy cập / Công khai / Chủ đề | Lỗi sót UI — ghi bug. |

## Câu hỏi thường gặp

**Tài liệu phiên và tài liệu nội dung có dùng chung không?**  
Không. Mỗi bên một nhóm gốc và các nhóm riêng.

**Thêm tài liệu vào phiên họp thì vào đâu?**  
Vào nhóm gốc của phiên (Tài liệu chung, hoặc tên đã đổi), trừ khi chọn nhóm khác.

**Muốn một bộ tài liệu chỉ một số người xem?**  
Tạo nhóm mới, tắt đồng bộ, chọn người truy cập. Thành phần còn lại không thấy nhóm đó.

**Người chuẩn bị chung khác người chuẩn bị của nhóm?**  
Chung: upload mọi nhóm (phiên và nội dung). Của nhóm: chỉ nhóm đó.

**Còn hạn xem tài liệu theo ngày không?**  
Không. Muốn cắt quyền thì sửa danh sách truy cập nhóm hoặc tắt đồng bộ.

**Sau công bố còn gửi tài liệu được không?**  
Được, nếu còn quyền upload. Không còn tùy chọn khóa sau công bố.

## Kiểm tra nhanh

- BA / tester mô tả được cây **Phiên / Nội dung → Nhóm → File** mà không nhắc chủ đề.
- Biết nhóm gốc tạo sẵn, đổi tên được, không xóa được; file không chọn nhóm thì vào nhóm gốc.
- Phân biệt duyệt / chuẩn bị **chung**, chuẩn bị / truy cập **theo nhóm**, file không có quyền riêng.
- Liệt kê mục đã lược bỏ: chủ đề, hạn truy cập, quyền cấp file, công khai, chuẩn bị sau công bố.
- Tester có kịch bản 1–22 và không dùng phiên dữ liệu cũ để pass tính năng mới.
