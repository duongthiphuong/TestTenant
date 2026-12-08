# Luồng test API Penny (không phụ thuộc simulator UI)

Nguồn: chat Dev 2026-12-08 + `FLOW-CCU-SPLIT.md`.

## Mục tiêu

Giả lập thanh toán thành công **qua API Penny** (merchant OAuth + ngân hàng RSA), sát case thật hơn so với kiosk/`vietinbank-simulator` UI.

## File trong repo

| File | Vai trò | Commit? |
|---|---|---|
| `FLOW-CCU-SPLIT.md` | Mô tả 5 bước nghiệp vụ + auth | ✓ |
| `.local/penny-api/secrets.json` | `clientId` / `clientSecret` / tenant / VTB IDs | **Không** (`.local/`) |
| `.local/penny-api/keys/*.pem` | RSA ký vấn tin / báo có | **Không** (`*.pem`) |
| `automation/ccu-payment/scenarios/04-api-ccu-split.js` | CCU tạo QR + thanh toán API | ✓ |

## Auth (tóm tắt)

1. **Merchant:** `POST /connect/token` (client_credentials) → Bearer + header `X-Penny-External-Tenant`
2. **Ngân hàng:** RSA-SHA256 trên chuỗi nghiệp vụ, gắn `signature` — dùng `vtb-simulator-private.pem`

Base URL: `https://penny.qchub.vn`

## Chạy

```powershell
cd projects/CongDuc/automation/ccu-payment
node scenarios/04-api-ccu-split.js --run --profile smoke --vus 1 --rounds 1 --skip-window-gate
```

Xem README thư mục `ccu-payment` mục scenario `04-api-ccu-split`.
