# CCU CongDuc payment — 02-ck-truc-tiep · CK thẳng STK (không dùng QR) — assert L1/L2/L3

**Nhãn:** OBSERVATION — không chấm SLA / không PASS-FAIL tải.
**Profile:** smoke

## Dấu vân tay môi trường
- Product URL: https://congduc-qc.qchub.vn
- Sandbox URL: https://vietinbank-simulator.ddns.me
- Sandbox client: Công Đức QC
- Penny URL: https://penny.qchub.vn
- env: product-qc (không phải prod)
- Thời điểm: 2026-12-01T10:09:06.758Z
- Thời lượng tường (ms): 16768
- VU / rounds: 3 · rounds=3
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- runId: 20261201100906-5o8sx7
- Scenario: 02-ck-truc-tiep
- Label: OBSERVATION · Balance DirectTransfer path

## Host generator (máy phát tải)
- CPU peak: 99.4% · avg: 89.9%
- CẢNH BÁO: CPU máy phát tải > 80% — độ trễ có thể gồm nghẽn phía generator.

## Browser / API
Dùng 3 browser context (sandbox UI; chưa có API Balance/Pay công khai ổn định).

## Bậc VU=3 · rounds=3

- Phương sai giữa rounds: medianVar=275641 · errorRateVar=0
- n=9 · ok(OK)=0 · errors=9 · errorRate=100.0%
- median=1988ms · p90=n/a · p95=n/a (n<20 — không báo p95 (chỉ median + max)) · max=2076ms
- byOutcome: `{"OK":0,"FAIL_SYSTEM":3,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":6,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":3,"302":6}`
- Tầng: L1=6/9 · L2=6/9 · L3=0/9
- Ghi chú: Balance→L1 Transactions→L2 Penny; L3 UNVERIFIED nếu chưa auto; client=Công Đức QC; Dùng 3 browser context (sandbox UI; chưa có API Balance/Pay công khai ổn định).
- Lượt không-OK:
  - [UNVERIFIED] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261201100906-5o8sx7-VU000-ck3 intent=- cust=- · L1/L2 ok hoặc L2 pending xử lý; L3 product UNVERIFIED
  - [UNVERIFIED] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261201100906-5o8sx7-VU001-ck3 intent=- cust=- · L1/L2 ok hoặc L2 pending xử lý; L3 product UNVERIFIED
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261201100906-5o8sx7-VU002-ck3 intent=- cust=- · Balance submit không về Transactions
  - [UNVERIFIED] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261201100906-5o8sx7-VU000-ck3 intent=- cust=- · L1/L2 ok hoặc L2 pending xử lý; L3 product UNVERIFIED
  - [UNVERIFIED] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261201100906-5o8sx7-VU001-ck3 intent=- cust=- · L1/L2 ok hoặc L2 pending xử lý; L3 product UNVERIFIED
  - [UNVERIFIED] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261201100906-5o8sx7-VU002-ck3 intent=- cust=- · L1/L2 ok hoặc L2 pending xử lý; L3 product UNVERIFIED
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261201100906-5o8sx7-VU000-ck3 intent=- cust=- · Balance submit không về Transactions
  - [UNVERIFIED] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261201100906-5o8sx7-VU001-ck3 intent=- cust=- · L1/L2 ok hoặc L2 pending xử lý; L3 product UNVERIFIED
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261201100906-5o8sx7-VU002-ck3 intent=- cust=- · Balance submit không về Transactions

## Cleanup / inventory
```json
{
  "mode": "sandbox-ledger",
  "reason": "Giao dịch simulator — dò Transactions theo txId/remark prefix QA-AUTOTEST-PAY-CCU.",
  "createdCount": 9,
  "inventory": [
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201100906-5o8sx7-VU002-ck3",
      "ok": false
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201100906-5o8sx7-VU001-ck3",
      "outcome": "UNVERIFIED",
      "layers": {
        "L1": true,
        "L2": true,
        "L3": false
      }
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201100906-5o8sx7-VU000-ck3",
      "outcome": "UNVERIFIED",
      "layers": {
        "L1": true,
        "L2": true,
        "L3": false
      }
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201100906-5o8sx7-VU001-ck3",
      "outcome": "UNVERIFIED",
      "layers": {
        "L1": true,
        "L2": true,
        "L3": false
      }
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201100906-5o8sx7-VU002-ck3",
      "outcome": "UNVERIFIED",
      "layers": {
        "L1": true,
        "L2": true,
        "L3": false
      }
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201100906-5o8sx7-VU000-ck3",
      "outcome": "UNVERIFIED",
      "layers": {
        "L1": true,
        "L2": true,
        "L3": false
      }
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201100906-5o8sx7-VU000-ck3",
      "ok": false
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201100906-5o8sx7-VU002-ck3",
      "ok": false
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201100906-5o8sx7-VU001-ck3",
      "outcome": "UNVERIFIED",
      "layers": {
        "L1": true,
        "L2": true,
        "L3": false
      }
    }
  ],
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
