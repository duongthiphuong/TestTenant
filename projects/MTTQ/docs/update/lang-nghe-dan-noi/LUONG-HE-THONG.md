# Luồng hệ thống — Lắng nghe dân nói (MTTQ)

> **UPDATE MTTQ** — thư mục: `projects/MTTQ/docs/update/lang-nghe-dan-noi/`.  
> **Cùng file Figma, dự án khác:** Portal KH → `projects/Portal/docs/figma/portal-khanh-hoa/` · GGOV → `projects/DiGo/docs/figma/ggov/`.  
> **Nguồn:** Figma [Thiết kế công việc](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo/Thiết-kế-công-việc?node-id=312-17) · node `312-17`  
> **File key:** `hBXv5uM5GD39VrBqqsOVWo`  
> **Snapshot trích:** [`snapshot-lang-nghe-dan-noi.md`](./snapshot-lang-nghe-dan-noi.md) · raw cả file: `docs/thiet-ke-cong-viec/thiet-ke-cong-viec.md`  
> **Lần sửa design trên Figma:** 2026-08-25 · kéo 2026-08-26  
> Delta vs baseline UAT: [`UPDATE.md`](./UPDATE.md) · hỏi BA: [`REVIEW-BA-CONFIRM.md`](./REVIEW-BA-CONFIRM.md)  
> Tóm tắt từ design — không suy diễn quy định pháp luật ngoài Figma.

---

## 1. Hệ thống làm gì

**Lắng nghe dân nói (MTTQ):** người dân gửi kiến nghị → cơ quan tiếp nhận–phân loại–xử lý–đánh giá → trả kết quả và công khai, theo hai cấp xã / tỉnh qua Ban MTTQ · MTTQ · HĐND · UBND (± Sở).

---

## 2. Vai trò / bên tham gia

### 2.1 Người dân

| Vai trò | Việc làm (theo design) |
|---|---|
| Người dân (chưa / đã có tài khoản) | Đăng ký, đăng nhập, gửi kiến nghị, theo dõi hồ sơ cá nhân, nhận kết quả |

### 2.2 Cơ quan (sơ đồ TH1 / TH2)

Theo **ngành dọc** và **cấp hành chính**:

| Cấp | Cơ quan trên sơ đồ |
|---|---|
| **Xã / phường** | Ban dân chủ giám sát và phản biện xã hội MTTQ xã · MTTQ xã · HĐND xã · UBND xã · (có thể chuyển sang xã khác) |
| **Tỉnh** | Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh · MTTQ tỉnh · HĐND tỉnh · UBND tỉnh · Sở / ban ngành |

---

## 3. Luồng người dân: đăng ký → gửi → theo dõi → nhận kết quả

Nguồn: **Luồng gửi kiến nghị** (`312-17`) · **Luồng yêu cầu đăng nhập khi gửi kiến nghị** (`316-1031`).

### 3.1 Luồng chuẩn (đã / sẽ có tài khoản)

```
[Đăng ký] → [Đăng nhập] → [Gửi kiến nghị] → [Theo dõi kiến nghị] → [Nhận kết quả]
```

| Bước | Nội dung theo design |
|---|---|
| **1. Đăng ký** | Tạo tài khoản. **Xác minh 1 lần bằng SMS OTP**. |
| **2. Đăng nhập** | **SĐT + mật khẩu**. Quản lý tài khoản và các kiến nghị đã gửi. |
| **3. Gửi kiến nghị** | Form **tự điền** họ tên, SĐT (**không cho sửa**), địa chỉ (nếu có). **Bắt buộc tài khoản**. Gửi **không cần OTP** lần nữa. |
| **4. Theo dõi** | Qua **quản lý kiến nghị cá nhân**. |
| **5. Nhận kết quả** | **Thông báo hệ thống** và **email** (nếu có). |

### 3.2 Chưa đăng nhập

```
[Nhấn Gửi kiến nghị khi chưa login]
        ↓
[Yêu cầu đăng nhập]
   ├─ Đã có tài khoản → Đăng nhập (SĐT + MK) → tiếp tục gửi …
   └─ Chưa có tài khoản → Đăng ký (OTP SMS) → gửi …
```

Sau đăng nhập thành công: tiếp tục gửi (autofill / không OTP khi gửi).

### 3.3 Trường đăng ký (`316-1138`)

| Trường | Bắt buộc (dấu `*` trên design) |
|---|---|
| Họ tên | Có |
| Số điện thoại | Có |
| Ngày sinh | Không ghi `*` |
| Email | Không ghi `*` |
| Địa chỉ | Chi tiết · Xã/Phường · Tỉnh |
| Ảnh đại diện | Có trên form |

### 3.4 Yêu cầu mobile (`316-1011`)

Tối thiểu: Đăng ký/đăng nhập (OTP khi ĐK) · Tin tức · Dashboard · Gửi kiến nghị · Thông tin cá nhân · Danh sách kiến nghị đã gửi.

### 3.5 Note backlog trên cùng trang (`316-992`)

- Phải có **cảnh báo quy định** phía trên form gửi phản ánh  
- Khi **Đang xử lý** phải thấy **đơn vị đang xử lý**  
- Báo cáo tiến độ: hoàn thành / chưa hoàn thành / đạt tiến độ / chậm tiến độ  
- Cần hồ sơ mẫu đủ nhánh  

---

## 4. Hai kịch bản xử lý (TH1 / TH2)

Người dân chọn (hoặc hệ thống định tuyến) gửi **cấp xã** hoặc **cấp tỉnh**.

### 4.1 Quy tắc chung

Rút từ frame rút gọn (`316-717`, `316-851`):

1. **Luồng chính:** tiếp nhận → phân loại / giao xử lý → xử lý (± đơn vị hỗ trợ) → gửi kết quả lên cấp trên theo **ngành dọc** để **đánh giá**.  
2. **Đạt** → trả kết quả và công khai.  
3. **Không đạt** → thu hồi, xử lý lại, gửi lại.  
4. **Ngoài phạm vi:** chuyển ngang cấp hoặc lên/xuống cấp (xã ↔ tỉnh).  
5. Nhiều nhánh **“Xử lý ngay”** — tự xử lý không chuyển đi.

### 4.2 TH1 — Cấp xã / phường

Nguồn: `312-43` · `316-717`.

**Cổng tiếp nhận:** Ban DC GS&PBXH MTTQ xã — tiếp nhận · duyệt · biên soạn → MTTQ xã / chuyển Ban tỉnh / MTTQ xã khác.

**Phân loại / xử lý:**

| Nhánh | Xử lý | Đánh giá lên |
|---|---|---|
| MTTQ xã | ± hỗ trợ | MTTQ tỉnh |
| HĐND xã | ± hỗ trợ | HĐND tỉnh |
| UBND xã | ± hỗ trợ | UBND tỉnh |

**Đánh giá:** Đạt → trả KQ + công khai · Không đạt → thu hồi / xử lý lại / gửi lại.

**Điểm rẽ:** chuyển xã khác · chuyển lên tỉnh · gửi HĐND/UBND xã sau MTTQ.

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

### 4.3 TH2 — Cấp tỉnh

Nguồn: `313-322` · `316-851`.

**Cổng:** Ban DC GS&PBXH MTTQ tỉnh — tiếp nhận · duyệt · biên soạn.

| Nhánh | Luồng |
|---|---|
| MTTQ tỉnh | Phân loại → xử lý (± hỗ trợ) → trả KQ + công khai (hoặc xử lý ngay) |
| HĐND tỉnh | Phân loại → xử lý (± hỗ trợ) → trả KQ + công khai |
| UBND tỉnh | Tiếp nhận → giao Sở/ban ngành (± hỗ trợ) **hoặc** tự xử lý |

**Nhánh Sở:** Sở xử lý → UBND tỉnh đánh giá → Đạt / Không đạt như trên.

**Xuống xã:** Ban/MTTQ/HĐND/UBND tỉnh → cùng ngành cấp xã (tiếp tục TH1).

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

## 5. Bản đồ end-to-end

```
Người dân: ĐK (OTP) → ĐN → Gửi (autofill, không OTP) → Theo dõi → TB / email
        ↓ cấp xã | cấp tỉnh
Ban DC GS&PBXH MTTQ: tiếp nhận / duyệt / biên soạn
        ↓
Phân loại & xử lý (MTTQ / HĐND / UBND ± Sở) · Xử lý ngay · Chuyển ngang/lên/xuống
        ↓
Đánh giá: Đạt → trả KQ + công khai | Không đạt → thu hồi / xử lý lại
```

---

## 6. Điểm mở (hỏi BA — `REVIEW-BA-CONFIRM.md`)

1. Ban vs MTTQ: 1 bước hay 2 queue; ai duyệt/biên soạn.  
2. Khi nào “Xử lý ngay” bỏ qua đánh giá cấp trên.  
3. Map Đạt/Không đạt / công khai với bước + mã trạng thái trên UAT MTTQ.  
4. OTP chỉ ĐK hay còn case khác; tra cứu guest còn không.  
5. Note `316-992` áp dụng UI nào trên MTTQ.  
6. Trung ương (có trên UAT, không thấy trên Figma trang này) — còn / bỏ.

---

## 7. Chỉ mục frame (chỉ trang *Lắng nghe dân nói*)

| Node | Tên | Dùng cho |
|---|---|---|
| `312-17` | Luồng gửi kiến nghị | Luồng người dân |
| `316-1031` | Yêu cầu đăng nhập khi gửi | Gate login |
| `316-1138` | Thông tin màn đăng ký | Field ĐK |
| `316-1011` | Yêu cầu mobile | Scope app |
| `316-992` | Cần chỉnh sửa khác | Backlog UX |
| `312-43` / `316-717` | TH1 cấp xã | Sơ đồ xã |
| `313-322` / `316-851` | TH2 cấp tỉnh | Sơ đồ tỉnh |

Kéo lại snapshot (raw cả file — rồi trích lại trang này nếu cần):

```bash
node shared/figma/keo-design.js --file=hBXv5uM5GD39VrBqqsOVWo --out=docs/thiet-ke-cong-viec --ten=thiet-ke-cong-viec
```
