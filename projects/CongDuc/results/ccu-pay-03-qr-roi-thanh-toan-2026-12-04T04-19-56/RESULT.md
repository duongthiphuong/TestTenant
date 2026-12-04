# CCU CongDuc payment — 03-qr-roi-thanh-toan · Tạo QR rồi thanh toán đúng bill (correlate custCode/intentId)

**Nhãn:** OBSERVATION — không chấm SLA / không PASS-FAIL tải.
**Profile:** smoke

## Dấu vân tay môi trường
- Product URL: https://congduc-qc.qchub.vn
- Sandbox URL: https://vietinbank-simulator.qchub.vn
- Sandbox client: Client mặc định
- Penny URL: https://penny.qchub.vn
- env: product-qc (không phải prod)
- Thời điểm: 2026-12-04T04:19:56.652Z
- Thời lượng tường (ms): 44403
- VU / rounds: 3 · rounds=3
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- runId: 20261204041956-8hws8x
- Scenario: 03-qr-roi-thanh-toan
- Label: OBSERVATION · QR→Pay (ceiling; bỏ chứng minh tiền vào)

## Host generator (máy phát tải)
- CPU peak: 67% · avg: 45.4%
- CPU máy phát tải trong ngưỡng quan sát (≤80% peak).

## Browser / API
Dùng 3 browser context (sandbox UI; chưa có API Balance/Pay công khai ổn định).

## Bậc VU=3 · rounds=3

- Phương sai giữa rounds: medianVar=114046.33333333334 · errorRateVar=0
- n=9 · ok(OK)=6 · errors=3 · errorRate=33.3%
- median=5063ms · p90=n/a · p95=n/a (n<20 — không báo p95 (chỉ median + max)) · max=5660ms
- byOutcome: `{"OK":6,"FAIL_SYSTEM":3,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":3,"302":6}`
- Ghi chú: entry=/tiep-nhan-cong-duc confirm-transfer; correlate=custCode via donorName; ceilingMode=payOnly (skip Penny/L3); payOk=6; autopay=false
- Lượt không-OK:
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204041956-8hws8x-VU000-p3 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261204041956-8hws8x-VU001-p3 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261204041956-8hws8x-VU001-p3 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true

## Cleanup / inventory
```json
{
  "mode": "sandbox-ledger+qr-expire",
  "createdCount": 6,
  "inventory": [
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204041956-8hws8x-VU002-p3",
      "intentId": "cd-27e55deab9d347f795bb51f951c7e2a1",
      "custCode": "9PNA002CGL040001956",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204041956-8hws8x-VU001-p3",
      "intentId": "cd-dd5e0b5ff4414c65a89a5f12bbdce328",
      "custCode": "9PNA002CGL040001956",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204041956-8hws8x-VU000-p3",
      "intentId": "cd-968e4546f176496fa094e1204dd2901e",
      "custCode": "9PNA002CGL040001959",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204041956-8hws8x-VU002-p3",
      "intentId": "cd-3e716ba3b285469897a0eec2b7168c40",
      "custCode": "9PNA002CGL040001959",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204041956-8hws8x-VU002-p3",
      "intentId": "cd-ea791d92d45e43508a97da1f984789fd",
      "custCode": "9PNA002CGL040001961",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204041956-8hws8x-VU000-p3",
      "intentId": "cd-a30ef88e958149b296779774a66a23cc",
      "custCode": "9PNA002CGL040001961",
      "outcome": "OK",
      "settleSkipped": true
    }
  ],
  "howToClean": "QR hết hạn ~15 phút; Transactions giữ trên sandbox theo client mặc định.",
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
