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
- Thời điểm: 2026-12-08T02:58:17.973Z
- Thời lượng tường (ms): 36779
- VU / rounds: 2 · rounds=2
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- runId: 20261208025817-39cu3t
- Scenario: 03-qr-roi-thanh-toan
- Label: OBSERVATION · QR→auto-pay (mặc định bật) · ceiling

## Host generator (máy phát tải)
- CPU peak: 99.4% · avg: 69.9%
- CẢNH BÁO: CPU máy phát tải > 80% — độ trễ có thể gồm nghẽn phía generator.

## Browser / API
Dùng 2 browser context (sandbox UI; chưa có API Balance/Pay công khai ổn định).

## Spike VU=2 · rounds=2

- Phương sai giữa rounds: medianVar=1984.5 · errorRateVar=0
- n=4 · ok(OK)=4 · errors=0 · errorRate=0.0%
- median=3959ms · p90=n/a · p95=n/a (n<20 — không báo p95 (chỉ median + max)) · max=3966ms
- byOutcome: `{"OK":4,"FAIL_SYSTEM":0,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":4}`
- Ghi chú: entry=/tiep-nhan-cong-duc; mode=auto-pay ON; ok=4/4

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
  "createdCount": 4,
  "inventory": [
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208025817-39cu3t-VU001-p2",
      "intentId": "cd-2473dcf4bddb420c8708be26d877a524",
      "custCode": "9PNA002CGL080022834",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022834"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208025817-39cu3t-VU000-p2",
      "intentId": "cd-96d9e54fbe6c4a4e9a38e40d0a9aeff4",
      "custCode": "9PNA002CGL080022834",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022834"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208025817-39cu3t-VU001-p2",
      "intentId": "cd-aeddac76174f41bb8dbee87995693b1b",
      "custCode": "9PNA002CGL080022836",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022836"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208025817-39cu3t-VU000-p2",
      "intentId": "cd-4e6c29a6a2374f3f9eb1239493f8f2cf",
      "custCode": "9PNA002CGL080022836",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022836"
    }
  ],
  "howToClean": "QR hết hạn ~15 phút; Transactions giữ trên sandbox theo client mặc định.",
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
