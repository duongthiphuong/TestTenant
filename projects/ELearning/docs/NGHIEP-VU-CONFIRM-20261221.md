# Tổng hợp nghiệp vụ sau confirm nhóm phát triển — 2026-12-21

> Nguồn confirm: QA Phuong tổng hợp từ nhóm chat team phát triển, gửi 2026-12-21.  
> Đối chiếu: `Tong-quan-ve-he-thong.docx` · `Danh-muc-chuc-nang.xlsx` · `MVP-Phan-tich-nghiep-vu.xlsx` ·
> `docs/Mô hình cây tổ chức.jpg` · UI prototype 18/12 · smoke hệ thật 21/12.  
> **Chưa gen test case.** Câu còn hỏi BA/Dev nằm ở **một file**: `pending/Cau-hoi-BA-Dev-confirm.xlsx`.
> Đã chốt thêm 21/12 chiều: D-09 (1 thôn = 1 điểm học) · D-10 (bỏ số 146) · D-11 (bypass OTP chỉ môi trường test).
> Chỉ sau khi BA/Dev điền Excel mới được viết expected.

Ký hiệu trong file này:

- **Khớp** — confirm nhóm và tài liệu/hệ nói cùng một việc
- **Lệch** — hai nguồn nói khác nhau → câu hỏi, chưa thành expected
- **Thiếu** — confirm nhóm chưa đủ để viết case

---

## 1. Cây tổ chức

### 1.1 Confirm nhóm + ảnh sơ đồ

Ảnh `docs/Mô hình cây tổ chức.jpg` (bản hiện có trên đĩa):

```
Tỉnh Lạng Sơn
├── Sở Giáo dục và Đào tạo
│   ├── Trung tâm Chi Lăng
│   │   ├── Thôn A
│   │   │   ├── Điểm học tập A1
│   │   │   └── Điểm học tập A2
│   │   └── Thôn B
│   │       └── Điểm học tập B1
│   └── Trung tâm Hữu Lũng
│       ├── Thôn C
│       └── Thôn D
├── UBND xã Chi Lăng  —— Liên kết Trung tâm Chi Lăng
└── UBND xã Hữu Lũng  —— Liên kết Trung tâm Hữu Lũng
```

Confirm nhóm (điểm 6 + 8):

- Trung tâm là **con của Sở**
- **1 xã có 1 Trung tâm**
- Thôn/bản/tổ dân phố là **con của Trung tâm**
- **Sửa ảnh:** 1 thôn có **1** điểm học tập — thôn và điểm học **là một**. **Không còn cấp điểm học tập** trên cây.

Cây làm việc sau confirm (chưa thay ảnh gốc):

```
Tỉnh
├── Sở GD&ĐT
│   └── Trung tâm (1 xã = 1 Trung tâm)
│       └── Thôn / bản / tổ dân phố   [= điểm học tập của thôn]
└── UBND xã  —— liên kết Trung tâm cùng xã
```

### 1.2 Đối chiếu

| Nguồn | Nói gì | Kết luận tạm |
|---|---|---|
| Confirm nhóm + QA 21/12 chiều | 1 thôn = 1 điểm học — **D-09 đã chốt**. Ảnh trên đĩa **sai** | Chờ team gửi ảnh đã sửa; không hỏi lại nghiệp vụ này |
| Ảnh cây tổ chức | Thôn A có Điểm học tập A1 **và** A2 | Ảnh sai so với D-09 |
| MVP BA #1 | Tạm dùng **một Trung tâm cho mỗi xã** khi khởi tạo | **Khớp** điểm 6 |
| MVP BA Q10 | BA: «Có. Cho tự do. Không nên để 1 trung tâm chỉ thuộc 1 tỉnh» | **Lệch** giả định 1 xã 1 TT / TT thuộc tỉnh |
| Danh mục STT 5 | Quản lý **Trung tâm chính** và các điểm học tại nhà văn hóa thôn | Còn hỏi Q-EL-32: sau D-09, STT 5 còn giữ «điểm của Trung tâm» không |
| Danh mục STT 74 | Cán bộ thôn cập nhật điểm học tại nhà văn hóa thôn mình | Vẫn coi điểm học là đối tượng quản lý |
| Hệ 21/12 Đông Kinh | Màn «Điểm học tập»: **«Mỗi thôn là một điểm học của Phường Đông Kinh»**; bộ lọc «Mọi thôn»; lịch còn «thôn và điểm học cũ» | **Khớp một phần** điểm 8; còn chữ «điểm học cũ» |
| Portal công khai | Bộ lọc điểm: Nhà văn hóa thôn Nà Pồng · **Điểm học tập trung tâm** · Học trực tuyến · Nhà văn hóa bản Lùng Vai | Còn hỏi Q-EL-32 |
| Hệ Sở «Tenant cấp dưới» | 1 dòng: Phường Đông Kinh · loại **Trung tâm** | Chưa thấy UBND xã / thôn trên cây tenant |

Câu hỏi còn mở: Q-EL-32 · Q-EL-34 · Q-EL-36 (UBND xã) · Q-EL-38 (Q10 liên tỉnh). Q-EL-25 đã đóng (D-09).

UBND xã trên ảnh **không** nằm trên nhánh Sở → Trung tâm; xã **liên kết** Trung tâm. Confirm nhóm không nói UBND xã là cha hay con. Giữ nguyên quan hệ «liên kết» cho đến khi BA vẽ lại.

---

## 2. Từ vựng: Chương trình · Chương trình học · Khóa học · Lớp học

### 2.1 Confirm nhóm (điểm 10)

- Trên hệ, nhãn **«Chương trình»** được hiểu/đổi thành **«khóa học»** *(câu gốc: «Trong hệ thống "Chương trình" => "khóa học"»)*
- **Chương trình** trong design **kiểu danh mục**
- **Chương trình học** = chương trình diễn ra **mỗi năm**
- **Khóa học** = khóa xảy ra trong **một khoảng thời gian**
- **Lớp học nằm trong khóa học**

### 2.2 Đối chiếu

| Nguồn | Cách dùng chữ | Kết luận tạm |
|---|---|---|
| Danh mục STT 7 | «Quản lý chương trình, chủ đề» — danh mục GDTX + chủ đề; **gắn mỗi lớp** với một chương trình, chủ đề | Không có tầng «khóa học» giữa chương trình và lớp |
| Danh mục STT 12 | Quản lý **lớp học** — đơn vị tổ chức chính | Lớp gắn chương trình, không gắn khóa |
| Danh mục STT 36, 90 | Trang công khai: danh mục **khóa học** | «Khóa học» trên cổng dân ≈ lớp/đợt mở công bố |
| Thông tư 42 / tổng quan | Chỉ số 3: lượt **chương trình GDTX**; chỉ số 4: công khai **khóa học số** | Hai chữ khác nghĩa pháp lý |
| MVP luồng | Trung tâm quản lý **chương trình, điểm học, lớp, buổi, học viên** | Không có «khóa học» trong luồng MVP |
| Prototype 18/12 | Menu **Chương trình, chủ đề** + **Lớp học**; portal **Khóa học** = từng lớp mở đăng ký | Khóa học portal = lớp |
| Hệ 21/12 cổng TT | Menu vẫn **«Chương trình, chủ đề»**; mô tả: «Mỗi lớp gắn với một chương trình, chủ đề»; **không** có menu «Khóa học» | **Lệch** câu «trên hệ Chương trình => khóa học» |
| Hệ 21/12 chương trình | «chỉ chương trình **Tính vào chỉ số** mới sinh lượt người học khi khóa lớp» | **Lệch** BA 07/12: «Không cần đánh dấu… Cứ có lớp học là tính 1 lượt» (Q-EL-10) |
| Portal 21/12 | Menu **Khóa học**; mỗi thẻ là một lớp (Tin học cơ bản…, 12 buổi, điểm học) | Khóa học công khai ≈ lớp, **không** phải tầng chứa nhiều lớp |

**Chưa hiểu:** confirm điểm 10 đang nói đổi **nhãn**, hay thêm **thực thể mới** «Khóa học» chứa nhiều lớp? «Chương trình học mỗi năm» khác «chương trình danh mục» thế nào trên UI?

Câu hỏi: Q-EL-26 · Q-EL-33. **Không** đổi README §3/§4 sang mô hình Khóa học → Lớp cho đến khi BA vẽ 4 tầng.

Mô hình tài liệu hiện tại (giữ đến khi chốt):

```
[Chương trình / chủ đề — danh mục]
        │ gắn
        ▼
[Lớp học] ──có──► [Buổi / lịch học] ──điểm danh──► [Lượt khi khóa số liệu]
```

Mô hình nhóm chat đề xuất (chưa chốt):

```
[Chương trình — danh mục]
        │
        ▼
[Chương trình học — theo năm?]
        │
        ▼
[Khóa học — khoảng thời gian]
        │
        ▼
[Lớp học]
```

---

## 3. Học trực tuyến (LiveKit) — STT 26 / 96 / 163

### 3.1 Confirm nhóm (điểm 1)

Danh mục STT 96 / 163: *«Cho phép vào lớp học trực tuyến bằng một thao tác từ lịch học hoặc đường dẫn được gửi; nghe giảng; đặt câu hỏi cho giáo viên.»*

Team bổ sung:

1. Đang dùng **LiveKit**. Trung tâm tạo lịch học trực tuyến và phòng học.
2. Học viên vào lớp bằng nút **«Vào lớp trực tuyến»** trên lịch học, hoặc đường dẫn được gửi.
3. **ABP** kiểm tra quyền học viên, tình trạng ghi danh và thời gian buổi học, rồi cấp token vào phòng LiveKit.
4. Học viên xem video, nghe giáo viên giảng và gửi câu hỏi **bằng văn bản** ngay trong phòng học.

### 3.2 Đối chiếu

| Nguồn | Nói gì | Kết luận tạm |
|---|---|---|
| Tổng quan GĐ | «Tổ chức / Tham gia lớp học trực tuyến» thuộc **GĐ3**; mobile dân GĐ5b | Confirm nhóm đang làm chức năng **sau MVP** |
| README cũ | Học online = GĐ2+ ngoài MVP trừ khi QA mở | Cần PO chốt đợt test có gồm LiveKit không — Q-EL-28 |
| Danh mục STT 26 | Tạo phòng từ lịch; chia sẻ màn hình, bảng trắng, hỏi đáp; vào bằng đường dẫn trình duyệt; chế độ đường truyền yếu; **tự ghi thời gian tham dự** | Confirm nhóm **không nhắc** share màn hình, bảng trắng, điểm danh tự động, chế độ yếu |
| Danh mục STT 96 | Một thao tác từ lịch hoặc link; nghe giảng; đặt câu hỏi | **Khớp** ý chính; team thêm LiveKit + ABP token |
| Hệ 21/12 | Cổng TT có menu Lịch học; `admin_dongkinh` bị **«Bạn không có quyền xem lịch lớp»** | Chưa smoke được nút «Vào lớp trực tuyến» |

Luồng làm việc tạm (từ confirm nhóm, chưa đủ expected):

```
[TT tạo lớp + lịch + phòng LiveKit]
        │
        ▼
[HV mở lịch / nhận link] ──bấm «Vào lớp trực tuyến»──► [ABP kiểm quyền + ghi danh + giờ buổi]
        │                                                      │ fail → ? (chưa mô tả)
        │                                                      ▼ pass
        │                                              [cấp token LiveKit]
        ▼                                                      │
[Trong phòng: xem video · nghe GV · hỏi bằng văn bản]
        │
        ▼
[Điểm danh / lượt?]  ⚠ danh mục STT 26 nói tự ghi thời gian tham dự — confirm nhóm chưa nói
```

Câu hỏi: Q-EL-27 · Q-EL-28.

---

## 4. Lớp trực tuyến liên xã — ba UC theo cấp

Cùng một buổi, ba vai trò khác nhau. Lượt người học ghi về **đúng xã, thôn/bản/tổ dân phố của học viên** (cả ba UC).

### 4.1 UC Trung tâm — điểm 2 — danh mục STT 29 (web) / 125 (mobile)

> Cho phép Trung tâm và các điểm học tập của xã tham gia lớp học trực tuyến liên xã; giảng dạy cho nhiều xã trong cùng một buổi (đối với cán bộ Trung tâm được phân công giảng dạy). Hệ thống ghi nhận lượt người học về đúng xã, thôn/bản/tổ dân phố của học viên.

- Đối tượng danh mục: Ban giám đốc Trung tâm; Cán bộ Trung tâm
- Tổng quan: GĐ **5A**
- Hệ 21/12: cổng Đông Kinh **có menu** «Lớp liên xã» nhưng `admin_dongkinh` thấy *«Mục này dành cho Cán bộ Sở được phân công ở cấp tỉnh»* — **Lệch** UC Trung tâm

### 4.2 UC thôn — điểm 3 — danh mục STT 83 (web) / **148** (mobile)

> Cho phép kết nối điểm học tập của thôn/bản/tổ dân phố vào lớp học trực tuyến liên xã; điểm danh học viên tại chỗ. Hệ thống ghi nhận lượt người học về đúng xã, thôn/bản/tổ dân phố của học viên.

- Đối tượng: Cán bộ thôn/bản/tổ dân phố
- Tổng quan: GĐ **5A**

### 4.3 Số 146 — D-10 bỏ qua

QA (Phuong) 21/12 chiều: «cái 146 thì chắc nhầm, bỏ qua». **Đóng Q-EL-24.**  
UC thôn liên xã lấy nội dung **điểm 3**. Khi map danh mục: liên xã thôn = STT 83 web / 148 mobile; STT 82 / 146 là lớp **kết hợp** (không phải UC đang hỏi).

### 4.4 UC Sở — điểm 4 — danh mục STT 73 (web) / 136 (mobile)

> Cho phép tổ chức lớp học trực tuyến do một giảng viên cấp tỉnh giảng cho nhiều xã trong cùng một buổi, có sự tham gia của các điểm học tập tại thôn/bản/tổ dân phố của nhiều xã; sử dụng chế độ phát một chiều khi số điểm tham gia lớn. Hệ thống ghi nhận lượt người học về đúng xã, thôn/bản/tổ dân phố của học viên.

- Hệ 21/12 cổng Sở: menu «Lớp liên xã» — *«Lịch buổi học liên xã, giảng viên và danh sách xã tham gia»*; nút «Tổ chức buổi liên xã»; điều kiện *«Tỉnh cần ít nhất hai xã đang hoạt động»*; hiện 0 buổi. Có «Giảng viên dùng chung» (2 GV mẫu).
- Confirm nhóm **chưa** nói ngưỡng «số điểm tham gia lớn» để bật phát một chiều.

Câu hỏi còn mở: Q-EL-31 · Q-EL-35 (ngưỡng phát một chiều, điểm danh thôn vs HV tự vào LiveKit). Q-EL-24 đã đóng (D-10).

```
[Sở] GV cấp tỉnh ──phát──► nhiều xã / điểm thôn     STT 73
[TT]  cán bộ TT được phân công giảng nhiều xã       STT 29
[Thôn] kết nối điểm + điểm danh tại chỗ            STT 83/148   (D-10: bỏ số 146)
                 │
                 ▼
        Lượt ghi về xã + thôn của từng HV
```

---

## 5. Tài khoản người dân

### 5.1 Confirm nhóm (điểm 7 + 9)

- Dân **đăng ký tài khoản ở Trung tâm hoặc ở thôn**
- Tạo tài khoản xong **cần cán bộ xác nhận** mới dùng được
- Có xác thực **OTP**; **bypass chỉ trên môi trường test** (D-11)

### 5.2 Đối chiếu

| Nguồn | Nói gì | Kết luận tạm |
|---|---|---|
| Tổng quan | MVP: dân xem công khai **không cần TK**. Đăng ký/đăng nhập SĐT = **GĐ2** | Confirm nhóm đang nói luồng sau MVP |
| Danh mục STT 87 / 152 | Đăng ký, đăng nhập bằng SĐT + OTP; không bắt buộc email | **Khớp** có OTP; catalog không nói bypass |
| Danh mục STT 93 / 16 | Dân tự đăng ký **lớp**; TT duyệt xếp lớp | Khác với duyệt **tài khoản** |
| MVP / portal | Đăng ký lớp: liên hệ TT hoặc cán bộ thôn | Q-EL-19 vẫn mở |
| PA3 tổng quan | «Người dân đăng ký qua Trung tâm đã chọn» | **Lệch một phần** điểm 7 (thêm kênh thôn) |
| Hệ 21/12 | Menu «Hồ sơ tự đăng ký»: *«Người dân tự tạo hồ sơ học viên… Hồ sơ được xác nhận mới dùng để ghi danh vào lớp»*; tab Chờ xác nhận / Đã xác nhận / Từ chối | **Khớp** điểm 9 phần cán bộ xác nhận. List hiện không tải được |
| Prototype MB-DangKy | Tự tạo TK (họ tên, SĐT, năm sinh, xã) | Khớp tự đăng ký; chưa thấy bước chờ cán bộ |

**Thiếu:** ai xác nhận khi dân đăng ký tại thôn vs tại TT? Tài khoản chưa xác nhận có đăng nhập được không? Expected khi OTP đã bật trên bản giao (D-11 đã chốt: bypass chỉ môi trường test).

Câu hỏi: Q-EL-16 (cập nhật) · Q-EL-19 · Q-EL-29 · Q-EL-30.

```
[Dân đăng ký TK tại TT hoặc thôn]
        │
        ▼
[OTP SĐT?] ──môi trường test: bypass nếu chưa có OTP (D-11)──► bản giao OTP bật: ⚠ Q-EL-30
        │
        ▼
[Hồ sơ «Chờ xác nhận»] ──cán bộ xác nhận──► [Được dùng / ghi danh lớp]
        │                      └── từ chối ──► ?
        └── chưa xác nhận: chưa dùng được
```

---

## 6. Việc tài liệu QA đã cập nhật 21/12

| File | Việc |
|---|---|
| File này | Tổng hợp 10 điểm confirm + đối chiếu |
| `pending/Cau-hoi-BA-Dev-confirm.xlsx` | File duy nhất gửi BA/Dev điền (có cột đề xuất / hỏi ngược) |
| `pending/README.md` | Câu còn mở; Q-EL-24 và Q-EL-25 đã đóng |
| `README.md` | Cây tổ chức tạm, từ vựng chờ chốt, luồng LiveKit / liên xã / TK dân — đánh dấu nguồn confirm nhóm, chưa thành expected |
| `decisions.md` | D-08 ghi nhận confirm nhóm; **không** đóng câu lệch |

**Không** sửa `Danh-muc-chuc-nang.xlsx`, `Tong-quan`, ảnh cây tổ chức — đó là tài liệu gốc. Ảnh trên đĩa **sai** so với D-09 cho đến khi team gửi bản đã sửa.

**Không** gen test case.
