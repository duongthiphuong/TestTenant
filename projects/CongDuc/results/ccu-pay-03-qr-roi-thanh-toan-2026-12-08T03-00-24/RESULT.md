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
- Thời điểm: 2026-12-08T03:00:24.725Z
- Thời lượng tường (ms): 38989
- VU / rounds: 5 · rounds=2
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- runId: 20261208030024-41uhht
- Scenario: 03-qr-roi-thanh-toan
- Label: OBSERVATION · QR→auto-pay (mặc định bật) · ceiling

## Host generator (máy phát tải)
- CPU peak: 63.9% · avg: 49.6%
- CPU máy phát tải trong ngưỡng quan sát (≤80% peak).

## Browser / API
Dùng 5 browser context (sandbox UI; chưa có API Balance/Pay công khai ổn định).

## Spike VU=5 · rounds=2

- Phương sai giữa rounds: medianVar=2812.5 · errorRateVar=0
- n=10 · ok(OK)=10 · errors=0 · errorRate=0.0%
- median=4075ms · p90=n/a · p95=n/a (n<20 — không báo p95 (chỉ median + max)) · max=4151ms
- byOutcome: `{"OK":10,"FAIL_SYSTEM":0,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":10}`
- Ghi chú: entry=/tiep-nhan-cong-duc; mode=auto-pay ON; ok=10/10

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
  "createdCount": 10,
  "inventory": [
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030024-41uhht-VU004-p5",
      "intentId": "cd-de405cf8d03a4514821997274da100f3",
      "custCode": "9PNA002CGL080022855",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022855"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030024-41uhht-VU001-p5",
      "intentId": "cd-47f2533bb79c4651b7932387d3da427c",
      "custCode": "9PNA002CGL080022855",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022855"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030024-41uhht-VU003-p5",
      "intentId": "cd-107ee8b25d9e4af3826e05cebc80b21d",
      "custCode": "9PNA002CGL080022855",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022855"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030024-41uhht-VU000-p5",
      "intentId": "cd-aa9a42a388244735aea90f989cd9d85f",
      "custCode": "9PNA002CGL080022855",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022855"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030024-41uhht-VU002-p5",
      "intentId": "cd-168e51d8c8314828b295a30530eb62a8",
      "custCode": "9PNA002CGL080022855",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022855"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030024-41uhht-VU002-p5",
      "intentId": "cd-244a3520cc5f4dffb6b9544ee199f642",
      "custCode": "9PNA002CGL080022860",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022860"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030024-41uhht-VU003-p5",
      "intentId": "cd-ef931275845542b0923910e7a54f5c99",
      "custCode": "9PNA002CGL080022860",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022860"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030024-41uhht-VU000-p5",
      "intentId": "cd-93fd56658fc64c87a7ea474b72f52bda",
      "custCode": "9PNA002CGL080022860",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022860"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030024-41uhht-VU004-p5",
      "intentId": "cd-be4d46fb234a4b9c914579cafdb5a1eb",
      "custCode": "9PNA002CGL080022860",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022860"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208030024-41uhht-VU001-p5",
      "intentId": "cd-bc8c62150b084150aa06f79bed34d6b0",
      "custCode": "9PNA002CGL080022860",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022860"
    }
  ],
  "howToClean": "QR hết hạn ~15 phút; Transactions giữ trên sandbox theo client mặc định.",
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
