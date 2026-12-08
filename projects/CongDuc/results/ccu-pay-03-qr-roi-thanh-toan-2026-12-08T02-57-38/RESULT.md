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
- Thời điểm: 2026-12-08T02:57:38.932Z
- Thời lượng tường (ms): 34854
- VU / rounds: 1 · rounds=2
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- runId: 20261208025738-cctna7
- Scenario: 03-qr-roi-thanh-toan
- Label: OBSERVATION · QR→auto-pay (mặc định bật) · ceiling

## Host generator (máy phát tải)
- CPU peak: 98.7% · avg: 66.1%
- CẢNH BÁO: CPU máy phát tải > 80% — độ trễ có thể gồm nghẽn phía generator.

## Browser / API
Dùng 1 browser context (sandbox UI; chưa có API Balance/Pay công khai ổn định).

## Spike VU=1 · rounds=2

- Phương sai giữa rounds: medianVar=107184.5 · errorRateVar=0
- n=2 · ok(OK)=2 · errors=0 · errorRate=0.0%
- median=3493ms · p90=n/a · p95=n/a (n<20 — không báo p95 (chỉ median + max)) · max=3956ms
- byOutcome: `{"OK":2,"FAIL_SYSTEM":0,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":2}`
- Ghi chú: entry=/tiep-nhan-cong-duc; mode=auto-pay ON; ok=2/2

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
  "createdCount": 2,
  "inventory": [
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208025738-cctna7-VU000-p1",
      "intentId": "cd-e7c2e4f16af04e988c669ce9b6e59a45",
      "custCode": "9PNA002CGL080022831",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022831"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208025738-cctna7-VU000-p1",
      "intentId": "cd-f29e2614ea9945df82ab3ee03744e6c2",
      "custCode": "9PNA002CGL080022832",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022832"
    }
  ],
  "howToClean": "QR hết hạn ~15 phút; Transactions giữ trên sandbox theo client mặc định.",
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
