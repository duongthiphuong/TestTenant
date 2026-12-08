# Luồng nghiệp vụ kiểm thử CCU thanh toán QR (Penny)

## Mục tiêu

Kiểm tra Penny chịu được bao nhiêu giao dịch **tạo QR** và **thanh toán QR** diễn ra đồng thời (CCU), theo đúng nghiệp vụ thật giữa **ứng dụng merchant** và **ngân hàng**.

---

## Các bên tham gia

| Bên | Vai trò nghiệp vụ |
|-----|-------------------|
| **Ứng dụng merchant** (ví dụ Công đức) | Tạo hóa đơn / yêu cầu QR để khách thanh toán; tra cứu trạng thái |
| **Penny** | Phát hành hóa đơn & QR; nhận vấn tin / báo có từ ngân hàng; cập nhật Paid |
| **Ngân hàng** (VietinBank) | Vấn tin hóa đơn theo VA; báo đã nhận tiền |

> Công cụ tải chỉ **giả lập** merchant và ngân hàng gọi Penny; nghiệp vụ không đổi.

---

## Xác thực & phân quyền (AuthN / AuthZ)

Có **hai cơ chế khác nhau**, tương ứng hai bên gọi Penny:

### A. Phía Merchant (ứng dụng)

| Hạng mục | Chi tiết |
|----------|----------|
| **Cách xác thực** | OAuth 2.0 **Client Credentials** |
| **Endpoint** | `POST /connect/token` |
| **Tham số** | `grant_type=client_credentials`, `client_id`, `client_secret`, `scope=Penny` |
| **Kết quả** | `access_token` (Bearer) |
| **Gọi API sau đó** | Header `Authorization: Bearer <access_token>` |
| **Phân tách tenant** | Header `X-Penny-External-Tenant` = mã tenant ngoài (ví dụ `congduc_qc`) |
| **Ý nghĩa** | Chỉ client đã đăng ký + đúng secret mới tạo/xem hóa đơn; tenant header đảm bảo HĐ thuộc đúng đơn vị |

### B. Phía Ngân hàng (VietinBank → Penny)

| Hạng mục | Chi tiết |
|----------|----------|
| **Cách xác thực** | **Không dùng Bearer token** |
| **Cơ chế** | Chữ ký số **RSA-SHA256** trên chuỗi dữ liệu nghiệp vụ; gắn vào field `signature` |
| **Khóa** | Ngân hàng ký bằng **private key**; Penny kiểm tra bằng **public key** đã cấu hình cho kênh VietinBank |
| **MsgType** | `1100` = vấn tin; báo có theo bản tin payment notification (tương đương luồng 1200) |
| **Ý nghĩa** | Chỉ bên giữ đúng private key ngân hàng mới gửi vấn tin / báo có hợp lệ; sai chữ ký → từ chối (ví dụ mã lỗi chữ ký) |

### Tóm tắt nhanh

```
Merchant ──(OAuth token + Tenant header)──► Penny API hóa đơn
Ngân hàng ──(RSA signature trên payload)──► Penny API VietinBank
```

---

## Luồng nghiệp vụ + API (1 giao dịch)

### Bước 0 — Merchant lấy quyền gọi API

**Nghiệp vụ:** Đăng nhập hệ thống / lấy quyền truy cập Penny.  
**API:** `POST /connect/token`  
**Auth:** `client_id` + `client_secret` (form-urlencoded)  
**Kỳ vọng:** HTTP 200, có `access_token`

---

### Bước 1 — Merchant tạo yêu cầu thanh toán (QR)

**Nghiệp vụ:**

1. Gửi yêu cầu tạo hóa đơn (số tiền, mô tả, nhà cung cấp VietinBank, …).
2. Penny tạo HĐ **Pending**, trả mã HĐ, số VA, nội dung QR.

**API:** `POST /api/penny/v1/invoices`  
**Auth:** Bearer token + `X-Penny-External-Tenant`  
**Body chính (ý nghĩa):**

| Field | Ý nghĩa |
|-------|---------|
| `billId` | Mã tham chiếu phía merchant |
| `providerCode` | `VietinBank` |
| `amount` | Số tiền |
| `description` / `payerName` | Diễn giải / tên người nộp |
| `expiresInMinutes` | Thời hạn HĐ |
| `includeQrImage` | Có trả ảnh QR hay chỉ payload |

**Kỳ vọng:** HTTP 200; `status = Pending`; có `virtualAccountNumber`, `qrPayload`, `id`, `invoiceCode`

---

### Bước 2 — Ngân hàng vấn tin hóa đơn

**Nghiệp vụ:** NH hỏi Penny theo số VA: hóa đơn còn hiệu lực, số tiền bao nhiêu.  
**API:** `POST /api/v1/providers/vietinbank/bill-inquiries`  
**Auth:** Chữ ký RSA trong `header.signature`  
**Chuỗi ký:** `transId + transTime + custCode`  
**Body chính:**

| Field | Ý nghĩa |
|-------|---------|
| `header.msgType` | `1100` (vấn tin) |
| `header.providerId` / `merchantId` / `productId` | Định danh kênh VietinBank trên Penny |
| `data.custCode` | Số tài khoản ảo (= VA của hóa đơn) |
| `data.transId` / `transTime` | Mã & thời điểm giao dịch vấn tin |

**Kỳ vọng:** HTTP 200; `data.errors.errorCode = 00`

---

### Bước 3 — Ngân hàng báo đã có tiền

**Nghiệp vụ:** NH báo Penny đã nhận tiền chuyển vào VA; Penny đối soát và chuyển HĐ → **Paid**.  
**API:** `POST /api/v1/providers/vietinbank/payment-notifications`  
**Auth:** Chữ ký RSA trong `signature`  
**Chuỗi ký:** `transId + transTime + custCode + amount + bankTransId + remark`  
**Body chính:**

| Field | Ý nghĩa |
|-------|---------|
| `custCode` / `recvVirtualAcctId` | Số VA |
| `amount` | Số tiền đã nhận |
| `bankTransId` | Mã giao dịch phía ngân hàng |
| `recvAcctId` | Tài khoản nhận thực tế |
| `remark` | Diễn giải chuyển tiền |
| `sendAcctId` / `sendAcctName` | Tài khoản / tên người gửi (phía NH) |

**Kỳ vọng:** HTTP 200; `errorCode = 00`

---

### Bước 4 — Merchant xác nhận kết quả

**Nghiệp vụ:** Ứng dụng / đối soát xem lại hóa đơn đã thanh toán chưa.  
**API:** `GET /api/penny/v1/invoices/{id}?includeQrImage=false`  
**Auth:** Bearer token + `X-Penny-External-Tenant`  
**Kỳ vọng:** HTTP 200; `status = Paid`

---

## Bảng API tổng hợp

| Bước | Bên gọi | Method + Path | AuthN / AuthZ |
|------|---------|---------------|---------------|
| 0 | Merchant | `POST /connect/token` | `client_id` + `client_secret` |
| 1 | Merchant | `POST /api/penny/v1/invoices` | Bearer + `X-Penny-External-Tenant` |
| 2 | Ngân hàng | `POST /api/v1/providers/vietinbank/bill-inquiries` | RSA signature (msgType 1100) |
| 3 | Ngân hàng | `POST /api/v1/providers/vietinbank/payment-notifications` | RSA signature (báo có) |
| 4 | Merchant | `GET /api/penny/v1/invoices/{id}` | Bearer + `X-Penny-External-Tenant` |

Base URL môi trường kiểm thử hiện tại: `https://penny.qchub.vn`

---

## Sơ đồ nghiệp vụ + auth

```
  Merchant                         Penny                          Ngân hàng
     │                               │                                 │
     │ 0. OAuth client_credentials   │                                 │
     │ ─────────────────────────────►│                                 │
     │ ◄── access_token ─────────────│                                 │
     │                               │                                 │
     │ 1. POST /invoices             │                                 │
     │    Bearer + Tenant            │                                 │
     │ ─────────────────────────────►│                                 │
     │ ◄── Pending + VA + QR ────────│                                 │
     │                               │                                 │
     │              (Khách quét QR / chuyển khoản)                     │
     │                               │                                 │
     │                               │  2. POST bill-inquiries (1100)  │
     │                               │     RSA signature               │
     │                               │◄────────────────────────────────│
     │                               │── errorCode 00 ────────────────►│
     │                               │                                 │
     │                               │  3. POST payment-notifications  │
     │                               │     RSA signature               │
     │                               │◄────────────────────────────────│
     │                               │── HĐ Paid / errorCode 00 ──────►│
     │                               │                                 │
     │ 4. GET /invoices/{id}         │                                 │
     │    Bearer + Tenant            │                                 │
     │ ─────────────────────────────►│                                 │
     │ ◄── status = Paid ────────────│                                 │
```

---

## Ý nghĩa khi nói “CCU”

- **CCU tạo QR:** nhiều phiên merchant **cùng lúc** gọi tạo hóa đơn/QR (bước 0–1).
- **CCU thanh toán:** nhiều luồng ngân hàng **cùng lúc** vấn tin + báo có (bước 2–3), rồi merchant verify (bước 4).

Hai pha tách để đo riêng năng lực **phát hành** và **ghi nhận thanh toán**.

---

## Lưu ý khi đọc kết quả

- Mỗi hóa đơn chỉ thanh toán **một lần**. HĐ đã **Paid** mà vấn tin / báo có lại không còn là giao dịch thành công.
- Số HĐ tạo ra có thể nhiều hơn số HĐ thanh toán xong trong cùng đợt nếu hết cửa sổ thời gian đo — chưa kịp xử lý hết, không đồng nghĩa Penny từ chối thanh toán.
- Sai **secret OAuth** → merchant không tạo/xem được HĐ. Sai **cặp khóa RSA** → ngân hàng bị từ chối ở bước vấn tin / báo có.
