# Luồng hệ thống — Lắng nghe dân nói / Portal Khánh Hòa

> **Nguồn:** Figma [Thiết kế công việc](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo/Thiết-kế-công-việc?node-id=312-17)  
> **File key:** `hBXv5uM5GD39VrBqqsOVWo` · **Node trọng tâm:** `312-17` (Luồng gửi kiến nghị)  
> **Snapshot thô:** `docs/thiet-ke-cong-viec/thiet-ke-cong-viec.md` (kéo 2026-08-26)  
> **Lần sửa design trên Figma:** 2026-08-25  
> Tài liệu này **tóm tắt luồng nghiệp vụ từ design**, không suy diễn quy định pháp luật ngoài nội dung Figma.

---

## 1. Hệ thống làm gì

Ba lớp sản phẩm trong cùng file thiết kế:

| Lớp | Trang Figma | Vai trò |
|---|---|---|
| **Luồng nghiệp vụ kiến nghị** | Lắng nghe dân nói | Mô tả đăng ký/đăng nhập người dân và hai kịch bản xử lý kiến nghị theo cấp (xã / tỉnh) qua MTTQ · HĐND · UBND |
| **Portal web Khánh Hòa** | Portal Khánh Hòa | Cổng thông tin công khai + form người dân + màn admin xử lý hồ sơ |
| **GGOV (mobile công khai)** | GGOV | Trang người dân trên mobile: tin tức, tin khẩn, gửi/tra cứu kiến nghị, danh sách đóng góp |

Trục nghiệp vụ chính: **người dân gửi phản ánh/kiến nghị → cơ quan tiếp nhận–phân loại–xử lý–đánh giá → trả kết quả và công khai**.

---

## 2. Vai trò / bên tham gia

### 2.1 Phía người dân

| Vai trò | Việc làm (theo design) |
|---|---|
| Người dân (chưa / đã có tài khoản) | Đăng ký, đăng nhập, gửi kiến nghị, theo dõi hồ sơ cá nhân, nhận kết quả |
| Cử tri (góc dành cho cử tri) | Gửi kiến nghị, tra cứu kết quả, đăng ký tiếp công dân, hỏi đáp đại biểu, xem lịch tiếp xúc cử tri |

### 2.2 Phía cơ quan (luồng xử lý kiến nghị)

Theo **ngành dọc** và **cấp hành chính**:

| Cấp | Cơ quan xuất hiện trên sơ đồ |
|---|---|
| **Xã / phường** | Ban dân chủ giám sát và phản biện xã hội MTTQ xã · MTTQ xã · HĐND xã · UBND xã · (có thể chuyển sang xã khác) |
| **Tỉnh** | Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh · MTTQ tỉnh · HĐND tỉnh · UBND tỉnh · Sở / ban ngành |

### 2.3 Phía quản trị Portal

| Khu vực | Chức năng ghi trên design |
|---|---|
| Trang quản trị | Quản lý bài viết, tài khoản, bình luận, tin thư, quy trình biên tập; cấu hình menu / giao diện |
| Xử lý hồ sơ | Xử lý kiến nghị · đơn đăng ký tiếp công dân · câu hỏi cho đại biểu |

---

## 3. Luồng người dân: đăng ký → gửi → theo dõi → nhận kết quả

Nguồn: frame **Luồng gửi kiến nghị** (`312-17`) và **Luồng yêu cầu đăng nhập khi gửi kiến nghị** (`316-1031`).

### 3.1 Luồng chuẩn (đã / sẽ có tài khoản)

```
[Đăng ký] → [Đăng nhập] → [Gửi kiến nghị] → [Theo dõi kiến nghị] → [Nhận kết quả]
```

| Bước | Nội dung theo design |
|---|---|
| **1. Đăng ký** | Người dân tạo tài khoản. **Xác minh 1 lần bằng SMS OTP**. |
| **2. Đăng nhập** | Đăng nhập bằng **số điện thoại + mật khẩu**. Có mục quản lý tài khoản và quản lý các kiến nghị đã gửi. |
| **3. Gửi kiến nghị** | Form **tự điền** họ tên, SĐT (**không cho sửa**), địa chỉ (nếu có). **Bắt buộc có tài khoản**. Khi gửi **không cần OTP** lần nữa. |
| **4. Theo dõi** | Theo dõi qua phần **quản lý kiến nghị cá nhân**. |
| **5. Nhận kết quả** | Qua **thông báo hệ thống** và **email** (nếu có email). |

### 3.2 Luồng bị chặn khi chưa đăng nhập

```
[Nhấn Gửi kiến nghị khi chưa login]
        ↓
[Yêu cầu đăng nhập]
   ├─ Đã có tài khoản → Đăng nhập (SĐT + MK) → tự động đăng nhập → Gửi kiến nghị → …
   └─ Chưa có tài khoản → Đăng ký (OTP SMS) → Gửi kiến nghị → …
```

Sau đăng nhập thành công: **tự động đăng nhập** rồi tiếp tục gửi kiến nghị (cùng quy tắc autofill / không OTP khi gửi).

### 3.3 Trường thông tin đăng ký

Theo frame **Thông tin màn đăng ký** (`316-1138`):

| Trường | Bắt buộc (theo dấu `*` trên design) |
|---|---|
| Họ tên | Có |
| Số điện thoại | Có |
| Ngày sinh | Không ghi `*` |
| Email | Không ghi `*` |
| Địa chỉ | Chi tiết · Xã/Phường · Tỉnh |
| Ảnh đại diện | Có trên form |

### 3.4 Phạm vi mobile (yêu cầu)

Frame **Yêu cầu mobile** (`316-1011`) liệt kê tối thiểu:

- Đăng ký / đăng nhập (OTP SMS khi đăng ký)
- Tin tức
- Dashboard
- Gửi kiến nghị
- Thông tin cá nhân
- Danh sách các kiến nghị đã gửi

---

## 4. Hai kịch bản xử lý kiến nghị (nghiệp vụ lõi)

Người dân chọn (hoặc hệ thống định tuyến) gửi tới **cấp xã** hoặc **cấp tỉnh**. Hai TH dưới đây là sơ đồ xử lý nội bộ cơ quan.

### 4.1 Quy tắc chung (áp dụng cả TH1 và TH2)

Rút từ frame “đơn giản” (`316-717`, `316-851`):

1. **Luồng chính:** đơn vị tiếp nhận → phân loại / giao xử lý → xử lý (có thể thêm đơn vị hỗ trợ) → gửi kết quả lên cấp trên theo **ngành dọc** để **đánh giá**.
2. **Đánh giá đạt** → đơn vị xử lý **trả kết quả và công khai**.
3. **Đánh giá không đạt** → đơn vị xử lý **thu hồi, xử lý lại, gửi lại** kết quả.
4. **Ngoài phạm vi:**
   - Có thể **chuyển sang đơn vị ngang cấp** (xã khác / ngành khác tùy sơ đồ).
   - Có thể **chuyển lên / xuống cấp** theo ngành dọc (xã ↔ tỉnh).
5. Nhiều nhánh ghi **“Xử lý ngay”** — đơn vị tự xử lý mà không chuyển đi.

### 4.2 TH1 — Người dân gửi cấp xã / phường

Nguồn: `312-43` (đầy đủ) · `316-717` (rút gọn).

#### Bước 1 — Cổng tiếp nhận

```
Người dân gửi cấp xã/phường
        ↓
Ban dân chủ giám sát và phản biện xã hội MTTQ xã
  tiếp nhận · duyệt · biên soạn
```

Từ đây có thể sang: **MTTQ xã** · hoặc chuyển sang **Ban … MTTQ tỉnh** / **MTTQ xã khác** (rồi tiếp tục luồng tương ứng).

#### Bước 2 — Phân loại theo ngành tại xã

Sau khi MTTQ xã **tiếp nhận và phân loại**, hoặc HĐND xã / UBND xã nhận hồ sơ:

| Nhánh | Tiếp nhận / xử lý | Gửi đánh giá lên |
|---|---|---|
| **MTTQ xã** | MTTQ xã xử lý (± đơn vị hỗ trợ) | MTTQ tỉnh đánh giá |
| **HĐND xã** | HĐND xã xử lý (± hỗ trợ) | HĐND tỉnh đánh giá |
| **UBND xã** | UBND xã xử lý (± hỗ trợ) | UBND tỉnh đánh giá |

#### Bước 3 — Đánh giá cấp tỉnh (theo ngành dọc)

```
Gửi kết quả xử lý lên tỉnh
   ├─ Đạt     → trả kết quả + công khai tại xã
   └─ Không đạt → thu hồi / xử lý lại / gửi lại kết quả
```

#### Điểm rẽ ngoài luồng chính (TH1)

| Hành động | Ý nghĩa trên sơ đồ |
|---|---|
| Chuyển sang xã khác | Hồ sơ không thuộc địa bàn / phạm vi → sang MTTQ / HĐND / UBND xã khác |
| Chuyển lên tỉnh | Không thuộc phạm vi xã → lên MTTQ tỉnh / HĐND tỉnh / UBND tỉnh |
| Gửi cho HĐND xã / UBND xã | Phân loại nội bộ sau MTTQ xã |

```mermaid
flowchart TD
  A[Người dân gửi cấp xã] --> B[Ban DC GS&PBXH MTTQ xã\ntiếp nhận / duyệt / biên soạn]
  B --> C[MTTQ xã tiếp nhận và phân loại]
  C --> D1[MTTQ xã xử lý]
  C --> D2[HĐND xã phân loại / xử lý]
  C --> D3[UBND xã tiếp nhận xử lý]
  D1 --> E1[MTTQ tỉnh đánh giá]
  D2 --> E2[HĐND tỉnh đánh giá]
  D3 --> E3[UBND tỉnh đánh giá]
  E1 -->|Đạt| F1[Trả kết quả + công khai]
  E1 -->|Không đạt| G1[Thu hồi / xử lý lại / gửi lại]
  E2 -->|Đạt| F2[Trả kết quả + công khai]
  E2 -->|Không đạt| G2[Thu hồi / xử lý lại / gửi lại]
  E3 -->|Đạt| F3[Trả kết quả + công khai]
  E3 -->|Không đạt| G3[Thu hồi / xử lý lại / gửi lại]
  C -.->|Ngoài phạm vi| X1[Chuyển xã khác]
  C -.->|Ngoài phạm vi| X2[Chuyển lên tỉnh]
```

### 4.3 TH2 — Người dân gửi cấp tỉnh

Nguồn: `313-322` (đầy đủ) · `316-851` (rút gọn).

#### Bước 1 — Cổng tiếp nhận tỉnh

```
Người dân gửi cấp tỉnh
        ↓
Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh
  tiếp nhận · duyệt · biên soạn
```

#### Bước 2 — Phân loại / giao xử lý tại tỉnh

| Nhánh | Luồng |
|---|---|
| **MTTQ tỉnh** | Tiếp nhận & phân loại → xử lý (± hỗ trợ) → trả kết quả + công khai (hoặc xử lý ngay) |
| **HĐND tỉnh** | Phân loại → HĐND tỉnh xử lý (± hỗ trợ) → trả kết quả + công khai |
| **UBND tỉnh** | Tiếp nhận → **giao Sở / ban ngành xử lý chính** (± đơn vị hỗ trợ) **hoặc** UBND tỉnh tự xử lý |

#### Bước 3 — Đánh giá kết quả (nhánh Sở / ban ngành)

```
Sở / ban ngành xử lý → gửi kết quả
        ↓
UBND tỉnh đánh giá
   ├─ Đạt     → Sở/ban ngành trả kết quả + công khai
   └─ Không đạt → Sở/ban ngành thu hồi, xử lý lại, gửi lại
```

Từ phân loại tỉnh còn có nhánh gửi cho **HĐND tỉnh** / **UBND tỉnh** (theo sơ đồ).

#### Điểm rẽ xuống xã (TH2)

Mỗi cơ quan tỉnh có thể **chuyển xuống cấp xã theo ngành dọc** nếu không thuộc phạm vi tỉnh:

| Từ tỉnh | Xuống xã |
|---|---|
| Ban … MTTQ tỉnh | → Ban … MTTQ xã (tiếp tục TH1) |
| MTTQ tỉnh | → MTTQ xã |
| HĐND tỉnh | → HĐND xã |
| UBND tỉnh | → UBND xã |

```mermaid
flowchart TD
  A[Người dân gửi cấp tỉnh] --> B[Ban DC GS&PBXH MTTQ tỉnh\ntiếp nhận / duyệt / biên soạn]
  B --> C[MTTQ tỉnh tiếp nhận và phân loại]
  C --> D1[MTTQ tỉnh xử lý]
  C --> D2[HĐND tỉnh phân loại / xử lý]
  C --> D3[UBND tỉnh tiếp nhận]
  D3 --> E[Giao Sở / ban ngành xử lý]
  E --> F[UBND tỉnh đánh giá]
  F -->|Đạt| G[Trả kết quả + công khai]
  F -->|Không đạt| H[Thu hồi / xử lý lại / gửi lại]
  D1 --> G1[Trả kết quả + công khai]
  D2 --> G2[Trả kết quả + công khai]
  C -.->|Ngoài phạm vi| Z[Chuyển xuống xã theo ngành dọc]
```

---

## 5. Portal công khai — góc cử tri & form người dân

### 5.1 Cấu trúc trang / menu (Layout Sở Khánh Hòa)

Menu / mục nổi bật trên design:

- Tin nổi bật · Kỳ họp HĐND · Hoạt động đoàn ĐBQH · Giám sát chuyên đề · Tiếp xúc cử tri · Quyết định/nghị quyết mới  
- **Góc dành cho cử tri:** Gửi kiến nghị · Tra cứu kết quả · Đăng ký tiếp công dân · Lịch tiếp xúc cử tri · Hỏi đáp với đại biểu  
- Multimedia: Podcast · Video · Ảnh · Infographic · Tổ đại biểu  

Menu chữ trên canvas còn liệt kê: Đại biểu · Kỳ họp · Giám sát · Tiếp xúc cử tri · Tiếp công dân · Văn bản · Lấy ý kiến nhân dân · Hỏi–Đáp · Liên hệ · Góc cử tri.

### 5.2 Form Gửi kiến nghị / phản ánh (`270-272`)

| Nhóm | Trường | Ghi chú design |
|---|---|---|
| Người gửi | *Họ và tên, *Số điện thoại, Email, Địa chỉ chi tiết | Email: “nếu muốn nhận thông báo” |
| Nội dung | *Nội dung phản ánh, kiến nghị | Placeholder: ghi rõ nội dung, địa điểm, thời gian, kiến nghị xử lý |
| Đính kèm | Ảnh / video / PDF / tài liệu | Tối đa **20MB tổng**; lưu Drive hệ thống |
| CTA | Gửi kiến nghị · Huỷ bỏ | |

**Yêu cầu bổ sung chưa gắn UI** (frame `316-992`): phải có **cảnh báo quy định** phía trên form (thông tin đúng sự thật, ghi rõ địa điểm vụ việc…).

### 5.3 Form Đăng ký tiếp công dân (`276-54`)

| Nhóm | Trường |
|---|---|
| Người gửi | *Họ tên, *SĐT, Email, Địa chỉ chi tiết |
| Người khiếu nại | Radio: Cá nhân / Đông người |
| Địa phương xảy ra sự việc | Chọn xã/phường |
| Nội dung | *Nội dung trình bày |
| Đính kèm | Cùng quy tắc 20MB |
| CTA | Đăng ký · Huỷ bỏ |

### 5.4 Form Đặt câu hỏi với đại biểu (`276-312`)

| Nhóm | Trường |
|---|---|
| Người gửi | *Họ tên, *SĐT, Email, Địa chỉ chi tiết |
| Đối tượng | Radio: Đại biểu cụ thể · Tổ đại biểu · Thường trực HĐND tỉnh Khánh Hòa |
| Chọn đại biểu | Dropdown (khi chọn đại biểu cụ thể) |
| Nội dung | *Nội dung câu hỏi |
| Đính kèm | Cùng quy tắc 20MB |
| CTA | Gửi câu hỏi · Huỷ bỏ |

### 5.5 Tra cứu / danh sách kết quả kiến nghị (`270-2`)

**Bộ lọc:** tìm theo người gửi/nội dung · trạng thái · cán bộ xử lý · cấp giải quyết · từ ngày–đến ngày · Lọc / Xoá bộ lọc.

**Cột danh sách:** Ngày tiếp nhận · Người gửi · Cán bộ xử lý · Trạng thái.

**Chi tiết kết quả** (`278-378`): thông tin người gửi, nội dung kiến nghị, file đính kèm phía người dân + phía cơ quan, khối “Kết quả giải quyết” + văn bản giải quyết.

---

## 6. Máy trạng thái hồ sơ (Portal)

Ghi trên design (TEXT gắn cạnh màn hình):

| Loại hồ sơ | Trạng thái |
|---|---|
| **Kiến nghị** | Mới tiếp nhận → Đang xử lý → Từ chối · Đã trả lời · Đã giải quyết |
| **Câu hỏi cho đại biểu** | Mới tiếp nhận → Đang xử lý → Từ chối · Đã trả lời |
| **Đăng ký tiếp công dân** | Mới tiếp nhận → Đang xử lý → Đã trả lời · Từ chối |

> Design **không** mô tả ma trận chuyển trạng thái từng bước (ai được đổi sang trạng thái nào). Chỉ có danh sách giá trị.

**Yêu cầu bổ sung** (`316-992`):

- Báo cáo phân loại tiến độ: hoàn thành / chưa hoàn thành / đạt tiến độ / chậm tiến độ  
- Khi **Đang xử lý** phải thấy **đơn vị nào đang xử lý**  
- Cần hồ sơ mẫu đủ nhánh (kèm ảnh trong hồ sơ và trong trả lời)

---

## 7. Luồng xử lý phía admin (Portal)

Ba màn xử lý cùng pattern: xem thông tin hồ sơ + file đính kèm → nhập trả lời / cập nhật trạng thái → Lưu / Huỷ · tùy chọn **Gửi kết quả qua Zalo**.

### 7.1 Xử lý kiến nghị (`278-593`)

- Xem thông tin kiến nghị + file người gửi / file liên quan  
- *Nhập nội dung trả lời · thêm tệp đính kèm  
- **Công khai hồ sơ** (Công khai)  
- Cán bộ xử lý · Trạng thái  
- Lưu / Huỷ · Gửi kết quả qua Zalo  

### 7.2 Xử lý đơn đăng ký tiếp công dân (`282-302`)

- Thông tin đăng ký (người gửi, loại khiếu nại Cá nhân/…, địa phương, nội dung)  
- *Thời gian tiếp · Cán bộ tiếp · Trạng thái · Hình thức (vd Trực tiếp) · *Địa điểm · Ghi chú  
- Nội dung trả lời + tệp đính kèm  
- Lưu / Huỷ · Gửi kết quả qua Zalo  

### 7.3 Xử lý câu hỏi đại biểu (`282-579`)

- Thông tin câu hỏi · đại biểu được hỏi  
- Nhập trả lời · tệp đính kèm · cán bộ xử lý · trạng thái  
- Lưu / Huỷ · Gửi kết quả qua Zalo  

### 7.4 CMS / quản trị nội dung (`225-73`)

| Mảng | Việc |
|---|---|
| Nội dung | Quản lý bài viết, thêm tin, tin đã xuất bản hiển thị ở đâu |
| Tương tác | Duyệt/từ chối bình luận, trả lời bình luận |
| Hỏi đáp CMS | Trả lời, chuyển trạng thái, bật/tắt công khai; xem danh sách nguồn |
| Hệ thống | Tài khoản, đổi MK, tin thư, quy trình biên tập, cấu hình menu/giao diện, xuất Excel, đồng bộ |

---

## 8. GGOV — trang công khai mobile

### 8.1 Trạng thái thường (`291-230`)

Điều hướng / chức năng: Tin tức · Tin khẩn · Gửi kiến nghị · Tra cứu kiến nghị · Danh sách đóng góp · Tìm kiếm · (icon thông báo / home / …).

Hiển thị danh sách đóng góp (ví dụ người + số tiền) và tin tức.

### 8.2 Khi có tin khẩn (`293-91`)

Giống trang thường, thêm:

- Mục **Phản ánh nhanh hiện trường**  
- Overlay / banner **Thông báo khẩn !!!** (vd sơ tán do lũ quét) + nút **Đã hiểu**

---

## 9. Bản đồ luồng end-to-end (tổng hợp)

```
┌─────────────────────────────────────────────────────────────────┐
│ NGƯỜI DÂN (Web Portal / Mobile)                                 │
│  Đăng ký (OTP) → Đăng nhập → Form gửi (autofill, không OTP)     │
│  Theo dõi hồ sơ cá nhân → Nhận TB hệ thống / email / (Zalo*)    │
└───────────────────────────────┬─────────────────────────────────┘
                                │ gửi kiến nghị cấp xã | cấp tỉnh
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│ CỔNG TIẾP NHẬN                                                  │
│  Ban dân chủ GS&PBXH MTTQ (xã hoặc tỉnh): tiếp nhận/duyệt/biên soạn │
└───────────────────────────────┬─────────────────────────────────┘
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│ PHÂN LOẠI & XỬ LÝ (ngành dọc MTTQ / HĐND / UBND ± Sở ban ngành) │
│  Xử lý ngay | Chuyển ngang cấp | Chuyển lên/xuống cấp           │
│  → Gửi kết quả lên cấp đánh giá (nếu thuộc luồng chính)         │
└───────────────────────────────┬─────────────────────────────────┘
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│ ĐÁNH GIÁ                                                        │
│  Đạt → Trả kết quả + công khai                                  │
│  Không đạt → Thu hồi / xử lý lại / gửi lại                      │
└───────────────────────────────┬─────────────────────────────────┘
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│ ADMIN PORTAL                                                    │
│  Cập nhật trạng thái · trả lời · đính kèm · công khai · Zalo    │
│  (+ CMS tin bài, bình luận, hỏi đáp công khai)                  │
└─────────────────────────────────────────────────────────────────┘

* Zalo xuất hiện trên màn admin “Gửi kết quả qua zalo”, chưa thấy trên luồng người dân `312-17`.
```

---

## 10. Điểm mở / cần chốt khi làm TC hoặc triển khai

Các mục dưới đây **có trong note design** nhưng chưa đủ để assert cứng — ghi lại để hỏi PO/Dev (không tự suy diễn):

1. Nội dung chính xác của **cảnh báo quy định** trên form gửi kiến nghị.  
2. Ma trận **ai được chuyển trạng thái** kiến nghị / hỏi đáp / tiếp công dân.  
3. Quan hệ giữa trạng thái Portal (`Đã trả lời` / `Đã giải quyết`) với bước “đạt / không đạt / công khai” trên sơ đồ MTTQ–HĐND–UBND.  
4. Form portal hiện tại có vẻ **điền tay** họ tên/SĐT; luồng `312-17` yêu cầu **autofill khóa sửa** sau login — cần xác nhận bản UI nào là đúng.  
5. Phạm vi **OTP**: chỉ lúc đăng ký, hay còn case khác (quên MK, đổi SĐT…).  
6. Báo cáo tiến độ (hoàn thành / chậm tiến độ…) thuộc module nào, role nào xem.  
7. GGOV vs Portal Khánh Hòa: cùng backend kiến nghị hay hai sản phẩm song song.

---

## 11. Chỉ mục frame Figma (để truy vết)

| Node | Tên | Dùng cho |
|---|---|---|
| `312-17` | Luồng gửi kiến nghị | Luồng người dân chuẩn |
| `316-1031` | Luồng yêu cầu đăng nhập khi gửi kiến nghị | Gate login |
| `316-1138` | Thông tin màn đăng ký | Field đăng ký |
| `316-1011` | Yêu cầu mobile | Scope app |
| `316-992` | Cần chỉnh sửa khác | Backlog UX / dữ liệu mẫu |
| `312-43` / `316-717` | TH1 cấp xã | Sơ đồ xử lý xã |
| `313-322` / `316-851` | TH2 cấp tỉnh | Sơ đồ xử lý tỉnh |
| `270-272` · `276-54` · `276-312` | Form cử tri | Gửi KN / tiếp CD / hỏi ĐB |
| `270-2` · `278-378` | Danh sách & chi tiết kết quả | Tra cứu |
| `278-593` · `282-302` · `282-579` | Admin xử lý | 3 loại hồ sơ |
| `291-230` · `293-91` | GGOV | Mobile công khai ± tin khẩn |

Kéo lại snapshot:

```bash
node shared/figma/keo-design.js --file=hBXv5uM5GD39VrBqqsOVWo --out=docs/thiet-ke-cong-viec --ten=thiet-ke-cong-viec
```
