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
- Thời điểm: 2026-12-08T02:58:58.992Z
- Thời lượng tường (ms): 39032
- VU / rounds: 3 · rounds=2
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- runId: 20261208025858-ok0pf7
- Scenario: 03-qr-roi-thanh-toan
- Label: OBSERVATION · QR→auto-pay (mặc định bật) · ceiling

## Host generator (máy phát tải)
- CPU peak: 82.9% · avg: 55.3%
- CẢNH BÁO: CPU máy phát tải > 80% — độ trễ có thể gồm nghẽn phía generator.

## Browser / API
Dùng 3 browser context (sandbox UI; chưa có API Balance/Pay công khai ổn định).

## Spike VU=3 · rounds=2

- Phương sai giữa rounds: medianVar=2592 · errorRateVar=0
- n=6 · ok(OK)=6 · errors=0 · errorRate=0.0%
- median=4046ms · p90=n/a · p95=n/a (n<20 — không báo p95 (chỉ median + max)) · max=4093ms
- byOutcome: `{"OK":6,"FAIL_SYSTEM":0,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":6}`
- Ghi chú: entry=/tiep-nhan-cong-duc; mode=auto-pay ON; ok=6/6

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
  "createdCount": 6,
  "inventory": [
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208025858-ok0pf7-VU002-p3",
      "intentId": "cd-4ec5fbad78564b30a52efe70fa34eafe",
      "custCode": "9PNA002CGL080022839",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022839"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208025858-ok0pf7-VU001-p3",
      "intentId": "cd-9f29b7529ef9466387658bb87f585e63",
      "custCode": "9PNA002CGL080022839",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022839"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208025858-ok0pf7-VU000-p3",
      "intentId": "cd-7cb2550850d44698bd18feb042df2e7a",
      "custCode": "9PNA002CGL080022839",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022839"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208025858-ok0pf7-VU002-p3",
      "intentId": "cd-d2d0abb56acd41b3b716e99c46e1433f",
      "custCode": "9PNA002CGL080022842",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022842"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208025858-ok0pf7-VU001-p3",
      "intentId": "cd-500a10ad05e04d6b99b2b420a02527b3",
      "custCode": "9PNA002CGL080022842",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022842"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261208025858-ok0pf7-VU000-p3",
      "intentId": "cd-a672951b6e5e4c7c83cb1f9f1bea3fd8",
      "custCode": "9PNA002CGL080022842",
      "outcome": "OK",
      "autopay": true,
      "txRowCount": 1,
      "marker": "9PNA002CGL080022842"
    }
  ],
  "howToClean": "QR hết hạn ~15 phút; Transactions giữ trên sandbox theo client mặc định.",
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
