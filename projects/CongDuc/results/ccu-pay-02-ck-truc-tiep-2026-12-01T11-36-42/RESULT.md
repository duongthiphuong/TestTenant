# CCU CongDuc payment — 02-ck-truc-tiep · CK thẳng STK (không dùng QR) — assert L1/L2/L3

**Nhãn:** OBSERVATION — không chấm SLA / không PASS-FAIL tải.
**Profile:** smoke

## Dấu vân tay môi trường
- Product URL: https://congduc-qc.qchub.vn
- Sandbox URL: https://vietinbank-simulator.ddns.me
- Sandbox client: Công Đức QC
- Penny URL: https://penny.qchub.vn
- env: product-qc (không phải prod)
- Thời điểm: 2026-12-01T11:36:42.255Z
- Thời lượng tường (ms): 12414
- VU / rounds: 1 · rounds=1
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- runId: 20261201113642-msuzzh
- Scenario: 02-ck-truc-tiep
- Label: OBSERVATION · Balance DirectTransfer path

## Host generator (máy phát tải)
- CPU peak: 98.6% · avg: 79.3%
- CẢNH BÁO: CPU máy phát tải > 80% — độ trễ có thể gồm nghẽn phía generator.

## Browser / API
Dùng 1 browser context (sandbox UI; chưa có API Balance/Pay công khai ổn định).

## Bậc VU=1 · rounds=1

- Phương sai giữa rounds: medianVar=null · errorRateVar=null
- n=1 · ok(OK)=0 · errors=1 · errorRate=100.0%
- median=1332ms · p90=n/a · p95=n/a (n<20 — không báo p95 (chỉ median + max)) · max=1332ms
- byOutcome: `{"OK":0,"FAIL_SYSTEM":0,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":1,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"302":1}`
- Tầng: L1=1/1 · L2=1/1 · L3=0/1
- Ghi chú: Balance→L1 Transactions→L2 Penny; L3 UNVERIFIED nếu chưa auto; client=Công Đức QC; Dùng 1 browser context (sandbox UI; chưa có API Balance/Pay công khai ổn định).
- Lượt không-OK:
  - [UNVERIFIED] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261201113642-msuzzh-VU000-ck1 intent=- cust=- · L1/L2 ok hoặc L2 pending xử lý; L3 product UNVERIFIED

## Cleanup / inventory
```json
{
  "mode": "sandbox-ledger",
  "reason": "Giao dịch simulator — dò Transactions theo txId/remark prefix QA-AUTOTEST-PAY-CCU.",
  "createdCount": 1,
  "inventory": [
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201113642-msuzzh-VU000-ck1",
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
