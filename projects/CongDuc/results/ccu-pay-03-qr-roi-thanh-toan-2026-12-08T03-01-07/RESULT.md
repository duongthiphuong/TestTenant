# CCU CongDuc payment — 03-qr-roi-thanh-toan · Tạo QR rồi thanh toán đúng bill (correlate custCode/intentId)

**Nhãn:** OBSERVATION — không chấm SLA / không PASS-FAIL tải.
**Profile:** spike (1-shot đồng thời) — **không** gọi là CCU giữ tải.

## Dấu vân tay môi trường
- Product URL: https://congduc-qc.qchub.vn
- Entry: /tiep-nhan-cong-duc
- Sandbox URL: https://vietinbank-simulator.qchub.vn
- Sandbox client: Client mặc định
- Sandbox clientId: 7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70
- Penny URL: https://penny.qchub.vn
- env: product-qc (không phải prod)
- Thời điểm: 2026-12-08T03:01:07.797Z
- Thời lượng tường (ms): 110453
- VU / rounds: 6 · rounds=2
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- runId: 20261208030107-1uqlaq
- Scenario: 03-qr-roi-thanh-toan
- Label: OBSERVATION · QR→auto-pay (mặc định bật) · ceiling

## Host generator (máy phát tải)
- CPU peak: 76% · avg: 45.2%
- CPU máy phát tải trong ngưỡng quan sát (≤80% peak).

## Browser / API
Dùng 6 browser context (sandbox UI; chưa có API Balance/Pay công khai ổn định).

## Spike VU=6 · rounds=2

- Phương sai giữa rounds: medianVar=41184.5 · errorRateVar=0
- n=12 · ok(OK)=10 · errors=2 · errorRate=16.7%
- median=4543ms · p90=n/a · p95=n/a (n<20 — không báo p95 (chỉ median + max)) · max=39182ms
- byOutcome: `{"OK":10,"FAIL_SYSTEM":0,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":2,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"0":2,"200":10}`
- Ghi chú: entry=/tiep-nhan-cong-duc; mode=auto-pay ON; ok=10/12
- Lượt không-OK:
  - [TIMEOUT] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261208030107-1uqlaq-VU004-p6 intent=cd-a2b2b02314454b188959e48349f145f7 cust=- · Auto-pay: hết 30000ms chưa thấy dòng Transactions (custCode/code/donor)
  - [TIMEOUT] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261208030107-1uqlaq-VU001-p6 intent=cd-3856c32e40434901bf7113593022b752 cust=- · Auto-pay: hết 30000ms chưa thấy dòng Transactions (custCode/code/donor)

## Auto-pay client
```json
{
  "mode": "on",
  "before": {
    "enabled": false,
    "label": "Tắt",
    "snippet": "VietinBank Simulator\nKịch bản\nThanh toán hóa đơn\nLịch sử hóa đơn\nBiến động số dư\nGiao dịch đã gửi\nFile đối soát\nClient sandbox\nCấu hình\nQuản trị\nadmin\nKẾT NỐI\nCấu hình\n\nĐây là bản xem. Bấm Chỉnh sửa khi cần đổi URL, định danh, merchant hoặc"
  },
  "afterEnable": {
    "enabled": true,
    "label": "Bật",
    "snippet": "VietinBank Simulator\nKịch bản\nThanh toán hóa đơn\nLịch sử hóa đơn\nBiến động số dư\nGiao dịch đã gửi\nFile đối soát\nClient sandbox\nCấu hình\nQuản trị\nadmin\nKẾT NỐI\nCấu hình\n\nĐây là bản xem. Bấm Chỉnh sửa khi cần đổi URL, định danh, merchant hoặc"
  }
}
```

## Cleanup / inventory
```json
{
  "mode": "sandbox-ledger+qr-expire",
  "createdCount": 12,
  "inventory": [
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030107-1uqlaq-VU000-p6",
      "intentId": "cd-6ee52ac9712e44fc8d9d9575a490496e",
      "custCode": "9PNA002CGL080022866",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022866"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030107-1uqlaq-VU002-p6",
      "intentId": "cd-778c572005844b3a86404aaa71ec8b1c",
      "custCode": "9PNA002CGL080022866",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022866"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030107-1uqlaq-VU001-p6",
      "intentId": "cd-4eeca853efa849ab9b5d408a329c4798",
      "custCode": "9PNA002CGL080022866",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022866"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030107-1uqlaq-VU003-p6",
      "intentId": "cd-0f6ce8deb9bd4b459e65fcd4593feb8e",
      "custCode": "9PNA002CGL080022866",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022866"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030107-1uqlaq-VU005-p6",
      "intentId": "cd-37485c52b6b5436c8f73d9011fcd3b95",
      "custCode": "9PNA002CGL080022866",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022866"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030107-1uqlaq-VU004-p6",
      "intentId": "cd-a2b2b02314454b188959e48349f145f7",
      "custCode": null,
      "phase": "autopay-timeout"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030107-1uqlaq-VU002-p6",
      "intentId": "cd-366b1b9ca85745e8b523da896694a255",
      "custCode": "9PNA002CGL080022872",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022872"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030107-1uqlaq-VU005-p6",
      "intentId": "cd-6af10650600c4282a3e74f3512b9bc82",
      "custCode": "9PNA002CGL080022872",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022872"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030107-1uqlaq-VU003-p6",
      "intentId": "cd-adca7f936cbf4aa387d209da9ec07160",
      "custCode": "9PNA002CGL080022872",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022872"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030107-1uqlaq-VU004-p6",
      "intentId": "cd-5a033dcd2eb84602b9568ce5309adc55",
      "custCode": "9PNA002CGL080022872",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022872"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030107-1uqlaq-VU000-p6",
      "intentId": "cd-8e0194b5033244edbe10600735d7c556",
      "custCode": "9PNA002CGL080022872",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022872"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030107-1uqlaq-VU001-p6",
      "intentId": "cd-3856c32e40434901bf7113593022b752",
      "custCode": null,
      "phase": "autopay-timeout"
    }
  ],
  "howToClean": "QR hết hạn ~15 phút; Transactions giữ trên sandbox theo client mặc định.",
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
