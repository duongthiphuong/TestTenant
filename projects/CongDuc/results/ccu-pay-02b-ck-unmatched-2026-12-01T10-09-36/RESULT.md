# CCU CongDuc payment — 02b-ck-unmatched · CK thẳng cố ý không khớp → Unmatched

**Nhãn:** OBSERVATION — không chấm SLA / không PASS-FAIL tải.
**Profile:** smoke

## Dấu vân tay môi trường
- Product URL: https://congduc-qc.qchub.vn
- Sandbox URL: https://vietinbank-simulator.ddns.me
- Sandbox client: Công Đức QC
- Penny URL: https://penny.qchub.vn
- env: product-qc (không phải prod)
- Thời điểm: 2026-12-01T10:09:36.964Z
- Thời lượng tường (ms): 66953
- VU / rounds: 3 · rounds=3
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- runId: 20261201100936-dh4hc3
- Scenario: 02b-ck-unmatched
- Label: OBSERVATION · unmatched DirectTransfer

## Host generator (máy phát tải)
- CPU peak: 100% · avg: 84.1%
- CẢNH BÁO: CPU máy phát tải > 80% — độ trễ có thể gồm nghẽn phía generator.

## Browser / API
Dùng 3 browser context (sandbox UI; chưa có API Balance/Pay công khai ổn định).

## Bậc VU=3 · rounds=3

- Phương sai giữa rounds: medianVar=1897256.3333333333 · errorRateVar=0
- n=9 · ok(OK)=0 · errors=9 · errorRate=100.0%
- median=17456ms · p90=n/a · p95=n/a (n<20 — không báo p95 (chỉ median + max)) · max=19928ms
- byOutcome: `{"OK":0,"FAIL_SYSTEM":9,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"0":3,"302":6}`
- Tầng: L1=0/9 · L2=0/9 · L3=0/9
- Ghi chú: Kỳ vọng Unmatched; L3 (không thu nhầm hóa đơn) chưa auto → UNVERIFIED khi L2 đạt.
- Lượt không-OK:
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261201100936-dh4hc3-VU000-um3 intent=- cust=- · expect Unmatched; L2=TIMEOUT; L3 không auto-verify không thu nhầm → UNVERIFIED khi L2 ok
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261201100936-dh4hc3-VU001-um3 intent=- cust=- · expect Unmatched; L2=TIMEOUT; L3 không auto-verify không thu nhầm → UNVERIFIED khi L2 ok
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261201100936-dh4hc3-VU002-um3 intent=- cust=- · Balance submit không về Transactions
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261201100936-dh4hc3-VU000-um3 intent=- cust=- · expect Unmatched; L2=TIMEOUT; L3 không auto-verify không thu nhầm → UNVERIFIED khi L2 ok
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261201100936-dh4hc3-VU001-um3 intent=- cust=- · expect Unmatched; L2=TIMEOUT; L3 không auto-verify không thu nhầm → UNVERIFIED khi L2 ok
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261201100936-dh4hc3-VU002-um3 intent=- cust=- · Balance submit không về Transactions
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261201100936-dh4hc3-VU000-um3 intent=- cust=- · expect Unmatched; L2=TIMEOUT; L3 không auto-verify không thu nhầm → UNVERIFIED khi L2 ok
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261201100936-dh4hc3-VU001-um3 intent=- cust=- · expect Unmatched; L2=TIMEOUT; L3 không auto-verify không thu nhầm → UNVERIFIED khi L2 ok
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261201100936-dh4hc3-VU002-um3 intent=- cust=- · Balance submit không về Transactions

## Cleanup / inventory
```json
{
  "mode": "sandbox-ledger",
  "createdCount": 6,
  "inventory": [
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201100936-dh4hc3-VU001-um3",
      "fakeCust": "UNMATCHED00014hc3",
      "outcome": "FAIL_SYSTEM",
      "l2": "TIMEOUT"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201100936-dh4hc3-VU000-um3",
      "fakeCust": "UNMATCHED00004hc3",
      "outcome": "FAIL_SYSTEM",
      "l2": "TIMEOUT"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201100936-dh4hc3-VU001-um3",
      "fakeCust": "UNMATCHED00014hc3",
      "outcome": "FAIL_SYSTEM",
      "l2": "TIMEOUT"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201100936-dh4hc3-VU000-um3",
      "fakeCust": "UNMATCHED00004hc3",
      "outcome": "FAIL_SYSTEM",
      "l2": "TIMEOUT"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201100936-dh4hc3-VU001-um3",
      "fakeCust": "UNMATCHED00014hc3",
      "outcome": "FAIL_SYSTEM",
      "l2": "TIMEOUT"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201100936-dh4hc3-VU000-um3",
      "fakeCust": "UNMATCHED00004hc3",
      "outcome": "FAIL_SYSTEM",
      "l2": "TIMEOUT"
    }
  ],
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
