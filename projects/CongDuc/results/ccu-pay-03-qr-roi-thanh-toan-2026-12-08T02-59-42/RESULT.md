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
- Thời điểm: 2026-12-08T02:59:42.149Z
- Thời lượng tường (ms): 38355
- VU / rounds: 4 · rounds=2
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- runId: 20261208025942-talx78
- Scenario: 03-qr-roi-thanh-toan
- Label: OBSERVATION · QR→auto-pay (mặc định bật) · ceiling

## Host generator (máy phát tải)
- CPU peak: 81.2% · avg: 57.6%
- CẢNH BÁO: CPU máy phát tải > 80% — độ trễ có thể gồm nghẽn phía generator.

## Browser / API
Dùng 4 browser context (sandbox UI; chưa có API Balance/Pay công khai ổn định).

## Spike VU=4 · rounds=2

- Phương sai giữa rounds: medianVar=183618 · errorRateVar=0
- n=8 · ok(OK)=8 · errors=0 · errorRate=0.0%
- median=3809ms · p90=n/a · p95=n/a (n<20 — không báo p95 (chỉ median + max)) · max=4415ms
- byOutcome: `{"OK":8,"FAIL_SYSTEM":0,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":8}`
- Ghi chú: entry=/tiep-nhan-cong-duc; mode=auto-pay ON; ok=8/8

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
  "createdCount": 8,
  "inventory": [
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208025942-talx78-VU002-p4",
      "intentId": "cd-7808a44c1bd7444f9221ec1b15607756",
      "custCode": "9PNA002CGL080022846",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022846"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208025942-talx78-VU003-p4",
      "intentId": "cd-a6ac61613c49460a994a013cfcee0cd6",
      "custCode": "9PNA002CGL080022846",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022846"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208025942-talx78-VU001-p4",
      "intentId": "cd-ee3c9e8f5dfd422db69a4b0043a82836",
      "custCode": "9PNA002CGL080022846",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022846"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208025942-talx78-VU000-p4",
      "intentId": "cd-dfc33843dd4f45a8a312209467150994",
      "custCode": "9PNA002CGL080022846",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022846"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208025942-talx78-VU000-p4",
      "intentId": "cd-e161bc70e4e14fb3b900cbfd68069f86",
      "custCode": "9PNA002CGL080022848",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022848"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208025942-talx78-VU001-p4",
      "intentId": "cd-ffac6a248e3e45b89a8eb649cba39de7",
      "custCode": "9PNA002CGL080022848",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022848"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208025942-talx78-VU002-p4",
      "intentId": "cd-0012f0b348ba46168f0bc6490c59c3f8",
      "custCode": "9PNA002CGL080022848",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022848"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208025942-talx78-VU003-p4",
      "intentId": "cd-5838d2a88f064b1f97ab59c25a5b8b6d",
      "custCode": "9PNA002CGL080022848",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022848"
    }
  ],
  "howToClean": "QR hết hạn ~15 phút; Transactions giữ trên sandbox theo client mặc định.",
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
