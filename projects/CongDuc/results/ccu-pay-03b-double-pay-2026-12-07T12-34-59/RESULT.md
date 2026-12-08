# CCU CongDuc payment — 03b-double-pay · Pay hai lần cùng bill (VU thấp)

**Nhãn:** OBSERVATION — không chấm SLA / không PASS-FAIL tải.
**Profile:** smoke

## Dấu vân tay môi trường
- Product URL: https://congduc-qc.qchub.vn
- Entry: /tiep-nhan-cong-duc
- Sandbox URL: https://vietinbank-simulator.qchub.vn
- Sandbox client: Client mặc định
- Sandbox clientId: 7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70
- Penny URL: https://penny.qchub.vn
- env: product-qc (không phải prod)
- Thời điểm: 2026-12-07T12:34:59.036Z
- Thời lượng tường (ms): 61640
- VU / rounds: 1 · rounds=3
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- runId: 20261207123459-mnf1lj
- Scenario: 03b-double-pay
- Label: OBSERVATION · double-pay · --no-autopay = Pay tay×2

## Host generator (máy phát tải)
- CPU peak: 65.1% · avg: 28%
- CPU máy phát tải trong ngưỡng quan sát (≤80% peak).

## Browser / API
Dùng 2 browser context (sandbox UI; chưa có API Balance/Pay công khai ổn định).

## Bậc VU=1 · rounds=3

- Phương sai giữa rounds: medianVar=484501 · errorRateVar=0
- n=3 · ok(OK)=0 · errors=3 · errorRate=100.0%
- median=8966ms · p90=n/a · p95=n/a (n<20 — không báo p95 (chỉ median + max)) · max=10089ms
- byOutcome: `{"OK":0,"FAIL_SYSTEM":3,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"0":3}`
- Ghi chú: Double-pay mode=Pay tay×2 (--no-autopay); assert txRowCount==1. Dùng 2 browser context (sandbox UI; chưa có API Balance/Pay công khai ổn định).
- Lượt không-OK:
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261207123459-mnf1lj-VU000-dup intent=cd-78577cacd80b48198c0cbcac55dbd3c8 cust=9PNA002CGL070022822 · Thu trùng: Transactions có 2 dòng cho cùng custCode (kỳ vọng 1)
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261207123459-mnf1lj-VU000-dup intent=cd-5185a63821d0450d9af1d068260e385b cust=9PNA002CGL070022823 · Thu trùng: Transactions có 2 dòng cho cùng custCode (kỳ vọng 1)
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261207123459-mnf1lj-VU000-dup intent=cd-293b418697424fb6aba3fb60c5aa0aca cust=9PNA002CGL070022824 · Thu trùng: Transactions có 2 dòng cho cùng custCode (kỳ vọng 1)

## Auto-pay client
```json
{
  "mode": "off-manual-x2",
  "before": {
    "enabled": true,
    "label": "Bật",
    "snippet": "VietinBank Simulator\nKịch bản\nThanh toán hóa đơn\nLịch sử hóa đơn\nBiến động số dư\nGiao dịch đã gửi\nFile đối soát\nClient sandbox\nCấu hình\nQuản trị\nadmin\nKẾT NỐI\nCấu hình\n\nĐây là bản xem. Bấm Chỉnh sửa khi cần đổi URL, định danh, merchant hoặc"
  },
  "after": {
    "enabled": false,
    "label": "Tắt",
    "snippet": "VietinBank Simulator\nKịch bản\nThanh toán hóa đơn\nLịch sử hóa đơn\nBiến động số dư\nGiao dịch đã gửi\nFile đối soát\nClient sandbox\nCấu hình\nQuản trị\nadmin\nKẾT NỐI\nCấu hình\n\nĐây là bản xem. Bấm Chỉnh sửa khi cần đổi URL, định danh, merchant hoặc"
  }
}
```

## Cleanup / inventory
```json
{
  "mode": "manual-review",
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
