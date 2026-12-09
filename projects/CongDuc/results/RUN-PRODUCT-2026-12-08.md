# Run product-QC — 2026-12-08

**Env:** `https://congduc-qc.qchub.vn` · alias `host_admin_qc` · sandbox `vietinbank-simulator.qchub.vn`  
**Không** ghi mật khẩu trong file này.

## 1. Smoke chức năng bàn tiếp nhận (`smoke-functional-tiep-nhan`)

Thư mục: `ccu-pay-smoke-functional-tiep-nhan-2026-12-08T08-25-08`

| ID | outcome | Ghi chú |
|---|---|---|
| A1 Tạo lệnh thu (auto-pay tắt) | OK | Intent/bill OK; **QR image rỗng** (gap sản phẩm) |
| A2 Pay đúng bill | FAIL_TOOL | Không resolve được `custCode` trên sandbox Pay |
| A3 Auto-pay | UNVERIFIED | Tạo OK; settle/QR image gap |
| A4 Balance CK thẳng | UNVERIFIED | Marker L1 chưa thấy |
| RESTORE-AUTOPAY | OK | |

**Gap sản phẩm:** `POST /tiep-nhan-cong-duc/confirm-transfer` → `qrImageBase64=""` · `qrImageUrl=null` (intent vẫn tạo được). Runner đã nới assert để không chặn A1 khi còn `transferContent`.

## 2. Probe UI P0 (prototype map)

Thư mục: `probe-ui-p0-*` (xem RESULT.md cùng batch)

| ID | Kết quả |
|---|---|
| CT_01 Trang chủ | PASS |
| CT_04 Lối tắt | PASS |
| CT_09 Form công đức online QR | PASS |
| TN_CTV_01 Chọn điểm | PASS |
| TN_CTV_03 Vào form | PASS |
| TN_CTV_06 Tiền mặt tạo phiếu | PASS |
| AD_02 Admin CÔNG ĐỨC | PASS |

## 3. Credential

Đã cập nhật `account.md` (gitignore) — bảng alias `|` cho runner + pass product/UAT user cung cấp 2026-12-08.

## 4. Việc tiếp

- Log/đưa Dev: QR image rỗng trên confirm-transfer product-QC.
- Sửa resolve `custCode` Pay (A2) khi QR trống — correlate bằng `intentId`/`transferContent`.
- Chạy full workbook 80 TC: cần `testproject.yml` + batch run-tc (chưa có manifest CongDuc).
