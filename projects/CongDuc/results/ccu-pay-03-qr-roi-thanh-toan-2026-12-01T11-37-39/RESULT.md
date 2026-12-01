# CCU CongDuc payment — 03-qr-roi-thanh-toan · Tạo QR rồi thanh toán đúng bill (correlate custCode/intentId)

**Nhãn:** OBSERVATION — không chấm SLA / không PASS-FAIL tải.
**Profile:** smoke

## Dấu vân tay môi trường
- Product URL: https://congduc-qc.qchub.vn
- Sandbox URL: https://vietinbank-simulator.ddns.me
- Sandbox client: Công Đức QC
- Penny URL: https://penny.qchub.vn
- env: product-qc (không phải prod)
- Thời điểm: 2026-12-01T11:37:39.035Z
- Thời lượng tường (ms): 29771
- VU / rounds: 1 · rounds=1
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- runId: 20261201113739-94xyyz
- Scenario: 03-qr-roi-thanh-toan
- Label: OBSERVATION · QR→Pay (ceiling; bỏ chứng minh tiền vào)

## Host generator (máy phát tải)
- CPU peak: 65.9% · avg: 22.7%
- CPU máy phát tải trong ngưỡng quan sát (≤80% peak).

## Browser / API
Dùng 1 browser context (sandbox UI; chưa có API Balance/Pay công khai ổn định).

## Bậc VU=1 · rounds=1

- Phương sai giữa rounds: medianVar=null · errorRateVar=null
- n=1 · ok(OK)=0 · errors=1 · errorRate=100.0%
- median=20319ms · p90=n/a · p95=n/a (n<20 — không báo p95 (chỉ median + max)) · max=20319ms
- byOutcome: `{"OK":0,"FAIL_SYSTEM":1,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":1}`
- Ghi chú: correlate=custCode via donorName; ceilingMode=payOnly (skip Penny/L3); payOk=0; autopay=false
- Lượt không-OK:
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261201113739-94xyyz-VU000-p1 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true

## Cleanup / inventory
```json
{
  "mode": "sandbox-ledger+qr-expire",
  "createdCount": 0,
  "inventory": [],
  "howToClean": "QR hết hạn ~15 phút; Transactions giữ trên sandbox theo client Công Đức QC.",
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
