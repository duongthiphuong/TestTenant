# CCU CongDuc payment — 03-qr-roi-thanh-toan · Tạo QR rồi thanh toán đúng bill (correlate custCode/intentId)

**Nhãn:** OBSERVATION — không chấm SLA / không PASS-FAIL tải.
**Profile:** smoke

## Dấu vân tay môi trường
- Product URL: https://congduc-qc.qchub.vn
- Sandbox URL: https://vietinbank-simulator.ddns.me
- Sandbox client: Công Đức QC
- Penny URL: https://penny.qchub.vn
- env: product-qc (không phải prod)
- Thời điểm: 2026-12-01T10:10:58.646Z
- Thời lượng tường (ms): 68613
- VU / rounds: 3 · rounds=3
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- runId: 20261201101058-y1vee8
- Scenario: 03-qr-roi-thanh-toan
- Label: OBSERVATION · QR→Pay→Penny settle

## Host generator (máy phát tải)
- CPU peak: 99.8% · avg: 85.6%
- CẢNH BÁO: CPU máy phát tải > 80% — độ trễ có thể gồm nghẽn phía generator.

## Browser / API
Dùng 3 browser context (sandbox UI; chưa có API Balance/Pay công khai ổn định).

## Bậc VU=3 · rounds=3

- Phương sai giữa rounds: medianVar=36947174.33333333 · errorRateVar=0
- n=9 · ok(OK)=0 · errors=9 · errorRate=100.0%
- median=7325ms · p90=n/a · p95=n/a (n<20 — không báo p95 (chỉ median + max)) · max=30163ms
- byOutcome: `{"OK":0,"FAIL_SYSTEM":1,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":8,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"302":8,"502":1}`
- Ghi chú: correlate=custCode via donorName; payOk=8 settledish=8; autopay=false
- Lượt không-OK:
  - [UNVERIFIED] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261201101058-y1vee8-VU000-p3 intent=cd-a8f88936a1f7446a82fb7a65053d65b7 cust=9PNA002CGL010000174 · Penny 00; L3 product UNVERIFIED
  - [UNVERIFIED] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261201101058-y1vee8-VU001-p3 intent=cd-c56aba467d0f413eb56375182f5464aa cust=9PNA002CGL010000176 · Penny 00; L3 product UNVERIFIED
  - [UNVERIFIED] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261201101058-y1vee8-VU002-p3 intent=cd-aebfc8a026b34e94a7bc3ce398fd1b6f cust=9PNA002CGL010000175 · Penny 00; L3 product UNVERIFIED
  - [UNVERIFIED] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261201101058-y1vee8-VU000-p3 intent=cd-b2ff0b0748d54bdba60c8c3ee6ce704e cust=9PNA002CGL010000177 · Penny 00; L3 product UNVERIFIED
  - [UNVERIFIED] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261201101058-y1vee8-VU001-p3 intent=cd-f57da1b19b42497a88cadc2d4974b0d5 cust=9PNA002CGL010000179 · Penny 00; L3 product UNVERIFIED
  - [UNVERIFIED] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261201101058-y1vee8-VU002-p3 intent=cd-b4baefb65e39444cb9f91d96560efb95 cust=9PNA002CGL010000178 · Penny 00; L3 product UNVERIFIED
  - [UNVERIFIED] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261201101058-y1vee8-VU000-p3 intent=cd-12f0321e17a8441b8c54298f1399d21c cust=9PNA002CGL010000181 · Penny 00; L3 product UNVERIFIED
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261201101058-y1vee8-VU001-p3 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [UNVERIFIED] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261201101058-y1vee8-VU002-p3 intent=cd-5ca9a022731149b68242d00d4cbf70fe cust=9PNA002CGL010000180 · Penny 00; L3 product UNVERIFIED

## Cleanup / inventory
```json
{
  "mode": "sandbox-ledger+qr-expire",
  "createdCount": 8,
  "inventory": [
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201101058-y1vee8-VU001-p3",
      "intentId": "cd-c56aba467d0f413eb56375182f5464aa",
      "custCode": "9PNA002CGL010000176",
      "outcome": "UNVERIFIED",
      "delayPayToPennyMs": 296
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201101058-y1vee8-VU002-p3",
      "intentId": "cd-aebfc8a026b34e94a7bc3ce398fd1b6f",
      "custCode": "9PNA002CGL010000175",
      "outcome": "UNVERIFIED",
      "delayPayToPennyMs": 240
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201101058-y1vee8-VU000-p3",
      "intentId": "cd-a8f88936a1f7446a82fb7a65053d65b7",
      "custCode": "9PNA002CGL010000174",
      "outcome": "UNVERIFIED",
      "delayPayToPennyMs": 214
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201101058-y1vee8-VU001-p3",
      "intentId": "cd-f57da1b19b42497a88cadc2d4974b0d5",
      "custCode": "9PNA002CGL010000179",
      "outcome": "UNVERIFIED",
      "delayPayToPennyMs": 229
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201101058-y1vee8-VU000-p3",
      "intentId": "cd-b2ff0b0748d54bdba60c8c3ee6ce704e",
      "custCode": "9PNA002CGL010000177",
      "outcome": "UNVERIFIED",
      "delayPayToPennyMs": 213
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201101058-y1vee8-VU002-p3",
      "intentId": "cd-b4baefb65e39444cb9f91d96560efb95",
      "custCode": "9PNA002CGL010000178",
      "outcome": "UNVERIFIED",
      "delayPayToPennyMs": 224
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201101058-y1vee8-VU002-p3",
      "intentId": "cd-5ca9a022731149b68242d00d4cbf70fe",
      "custCode": "9PNA002CGL010000180",
      "outcome": "UNVERIFIED",
      "delayPayToPennyMs": 291
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201101058-y1vee8-VU000-p3",
      "intentId": "cd-12f0321e17a8441b8c54298f1399d21c",
      "custCode": "9PNA002CGL010000181",
      "outcome": "UNVERIFIED",
      "delayPayToPennyMs": 280
    }
  ],
  "howToClean": "QR hết hạn ~15 phút; Transactions giữ trên sandbox theo client Công Đức QC.",
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
