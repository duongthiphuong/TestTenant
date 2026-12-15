# Luồng hệ thống — Lắng nghe dân nói (MTTQ)

> **UPDATE MTTQ** — thư mục: `projects/MTTQ/docs/update/lang-nghe-dan-noi/`.  
> **Cùng file Figma, dự án khác:** Portal KH → `projects/Portal/docs/figma/portal-khanh-hoa/` · GGOV → `projects/DiGo/docs/figma/ggov/`.  
> **Nguồn:** Figma [Thiết kế công việc](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo/Thiết-kế-công-việc?node-id=312-17) · node `312-17`  
> **File key:** `hBXv5uM5GD39VrBqqsOVWo`  
> **Snapshot trích:** [`snapshot-lang-nghe-dan-noi.md`](./snapshot-lang-nghe-dan-noi.md) · raw cả file: `shared/figma/thiet-ke-cong-viec/thiet-ke-cong-viec.md`  
> **Lần sửa design trên Figma:** 2026-08-25 · kéo 2026-08-26  
> Delta vs baseline UAT: [`UPDATE.md`](./UPDATE.md) · hỏi BA: [`REVIEW-BA-CONFIRM.md`](./REVIEW-BA-CONFIRM.md)  
> **BA chốt wave 2026-08-26:** `decisions.md` **D-06** · SLA test: [`SLA-TEST.md`](./SLA-TEST.md)  
> Tóm tắt từ design + phần đã chốt — chỗ còn treo xem REVIEW §B / `pending/` Q-62…64.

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
| **1. Đăng ký** | Tạo tài khoản. **Xác minh 1 lần bằng SMS OTP**. **Chưa** bắt CCCD/eKYC / độ tuổi (D-06). |
| **2. Đăng nhập** | **SĐT + mật khẩu**. Quên MK: **reset OTP**. Sai MK **5 lần** → khóa (+ cảnh báo). Thiết bị lạ: **không** OTP lại. |
| **3. Gửi kiến nghị** | Form **tự điền** họ tên, SĐT (**không cho sửa**), địa chỉ (nếu có). **Bắt buộc tài khoản**. Gửi **không cần OTP**. Đổi SĐT sau ĐK → **bắt OTP** xác minh lại. |
| **4. Theo dõi** | Qua **quản lý kiến nghị cá nhân**. Đã gửi: **không** sửa/rút/bổ sung (câu 5). Không đồng ý KQ → **mở HS mới** (câu 6). HS **trả lại** → luồng sửa+gửi lại (**chờ Dev** · câu 14 · `DEV-HANDOFF.md` / `Q-MTTQ-62`). |
| **5. Nhận kết quả** | Báo **trong tài khoản** trên hệ Lắng nghe; email nếu có (không bắt buộc). |

### 3.2 Chưa đăng nhập

```
[Nhấn Gửi kiến nghị khi chưa login]
        ↓
[Yêu cầu đăng nhập]
   ├─ Đã có tài khoản → Đăng nhập (SĐT + MK) → tiếp tục gửi …
   └─ Chưa có tài khoản → Đăng ký (OTP SMS) → gửi …
```

Sau đăng nhập thành công: tiếp tục gửi (autofill / không OTP khi gửi).

**Autofill form gửi** (`decisions.md` **D-RFT-93**, chốt Phuong 2026-09-18): họ tên · SĐT · địa chỉ · email điền sẵn từ hồ sơ cá nhân. **SĐT chỉ đọc** trên form gửi — muốn đổi phải vào Thông tin cá nhân và xác minh lại (OTP · C-10). Các field autofill khác không bị khóa chỉ đọc bởi rule này.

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
2. **Đạt** → trả kết quả và công khai (cờ công khai bắt buộc vs chọn tay: còn treo **C-04**).  
3. **Không đạt** → hồ sơ **bị trả lại**, xử lý chính xử lý lại (**không** gọi thu hồi; **không giới hạn** lần — D-06 / M-20).  
4. **Ngoài phạm vi:** chuyển ngang cấp hoặc lên/xuống cấp (xã ↔ tỉnh). Chuyển sai địa bàn: **bắt buộc lý do**; nhận **không từ chối**, có thể chuyển lại.  
5. **“Xử lý ngay”:** mọi cơ quan ở các bước đều **có quyền** xử lý ngay (D-06 / A-05).  
6. **SLA:** tính từ lúc **đơn vị nhận** HS — cấu hình test: [`SLA-TEST.md`](./SLA-TEST.md).

### 4.2 TH1 — Cấp xã / phường

Nguồn: `312-43` · `316-717`.

**Cổng tiếp nhận (2 vai trò trên hệ — C-08):**  
1) **Ban DC GS&PBXH MTTQ xã** — tiếp nhận · duyệt · **biên soạn lại nội dung KN + tệp đính kèm** →  
2) **MTTQ xã** — tiếp nhận và phân loại (cán bộ **chọn tay** nhánh MTTQ / HĐND / UBND — A-02).

**Phân loại / xử lý:**

| Nhánh | Xử lý | Đánh giá lên |
|---|---|---|
| MTTQ xã | ± hỗ trợ; **xử lý chính** đóng HS / tên công khai | MTTQ tỉnh |
| HĐND xã | ± hỗ trợ; tự xử lý **như hệ cũ** (A-04) | HĐND tỉnh |
| UBND xã | ± hỗ trợ | UBND tỉnh |

**Đánh giá:** Đạt → trả KQ + công khai · Không đạt → **trả lại** / xử lý chính xử lý lại.

**Điểm rẽ:** chuyển xã khác · chuyển lên tỉnh · gửi HĐND/UBND xã sau MTTQ.  
Chuyển ngang xã: trạng thái kiểu MTTQ xã tiếp nhận + **hiển thị tên xã nhận**. Chuyển lên tỉnh: **Đã chuyển cho MTTQ/UBND/HĐND tỉnh**. Xuống/lên: **giữ mã HS**.

```mermaid
flowchart TD
  A[Người dân gửi cấp xã] --> B[Ban DC GS&PBXH MTTQ xã\ntiếp nhận / duyệt / biên soạn]
  B --> C[MTTQ xã tiếp nhận và phân loại\ncán bộ chọn tay]
  C --> D1[MTTQ xã xử lý]
  C --> D2[HĐND xã phân loại / xử lý]
  C --> D3[UBND xã tiếp nhận xử lý]
  D1 --> E1[MTTQ tỉnh đánh giá]
  D2 --> E2[HĐND tỉnh đánh giá]
  D3 --> E3[UBND tỉnh đánh giá]
  E1 -->|Đạt| F1[Trả kết quả + công khai]
  E1 -->|Không đạt| G1[Trả lại / xử lý chính xử lý lại]
  E2 -->|Đạt| F2[Trả kết quả + công khai]
  E2 -->|Không đạt| G2[Trả lại / xử lý chính xử lý lại]
  E3 -->|Đạt| F3[Trả kết quả + công khai]
  E3 -->|Không đạt| G3[Trả lại / xử lý chính xử lý lại]
  C -.->|Ngoài phạm vi| X1[Chuyển xã khác]
  C -.->|Ngoài phạm vi| X2[Chuyển lên tỉnh]
```

### 4.3 TH2 — Cấp tỉnh

Nguồn: `313-322` · `316-851`.

**Cổng (2 vai trò):** Ban DC GS&PBXH MTTQ tỉnh → MTTQ tỉnh phân loại (chọn tay).

| Nhánh | Luồng |
|---|---|
| MTTQ tỉnh | Phân loại → xử lý (± hỗ trợ) → trả KQ + công khai (hoặc xử lý ngay) |
| HĐND tỉnh | Phân loại → xử lý (± hỗ trợ) → trả KQ + công khai |
| UBND tỉnh | Tiếp nhận → giao Sở/ban ngành (± hỗ trợ) **hoặc** tự xử lý |

**Nhánh Sở:** Sở xử lý → UBND tỉnh đánh giá → Đạt / Không đạt (**trả lại**, không thu hồi).

**Xuống xã:** giữ **mã hồ sơ cũ** → tiếp tục TH1.

```mermaid
flowchart TD
  A[Người dân gửi cấp tỉnh] --> B[Ban DC GS&PBXH MTTQ tỉnh\ntiếp nhận / duyệt / biên soạn]
  B --> C[MTTQ tỉnh tiếp nhận và phân loại\ncán bộ chọn tay]
  C --> D1[MTTQ tỉnh xử lý]
  C --> D2[HĐND tỉnh phân loại / xử lý]
  C --> D3[UBND tỉnh tiếp nhận]
  D3 --> E[Giao Sở / ban ngành xử lý]
  D3 --> E0[UBND tự xử lý ngay]
  E --> F[UBND tỉnh đánh giá]
  F -->|Đạt| G[Trả kết quả + công khai]
  F -->|Không đạt| H[Trả lại / xử lý chính xử lý lại]
  D1 --> G1[Trả kết quả + công khai]
  D2 --> G2[Trả kết quả + công khai]
  C -.->|Ngoài phạm vi · giữ mã| Z[Chuyển xuống xã theo ngành dọc]
```

---

## 5. Bản đồ end-to-end

```
Người dân: ĐK (OTP) → ĐN → Gửi (autofill, không OTP) → Theo dõi (TB trong TK) → KQ
        ↓ cấp xã | cấp tỉnh
Ban DC GS&PBXH (vai trò 1) → biên soạn KN+file → MTTQ (vai trò 2) phân loại chọn tay
        ↓
Phân loại & xử lý (MTTQ / HĐND / UBND ± Sở) · Xử lý ngay · Chuyển ngang/lên/xuống (giữ mã)
        ↓
Đánh giá: Đạt → trả KQ + công khai | Không đạt → trả lại / xử lý chính xử lý lại
```

---

## 6. Điểm mở còn lại

Xem [`REVIEW-BA-CONFIRM.md`](./REVIEW-BA-CONFIRM.md) §B và `pending/` **Q-MTTQ-62…64**.  
Đã chốt: `decisions.md` **D-06**.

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
node shared/figma/keo-design.js --file=hBXv5uM5GD39VrBqqsOVWo --out=shared/figma/thiet-ke-cong-viec --ten=thiet-ke-cong-viec
```
