# CCU CongDuc payment — 01-qr-cong-duc · Tạo QR chuyển khoản qua bàn tiếp nhận — product-QC

**Nhãn:** OBSERVATION — không chấm SLA / không PASS-FAIL tải.
**Profile:** smoke

## Dấu vân tay môi trường
- Product URL: https://congduc-qc.qchub.vn
- Sandbox URL: https://vietinbank-simulator.qchub.vn
- Sandbox client: Client mặc định
- Penny URL: https://penny.qchub.vn
- env: product-qc (không phải prod)
- Thời điểm: 2026-12-04T04:04:02.216Z
- Thời lượng tường (ms): 16599
- VU / rounds: 3 · rounds=3
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- runId: 20261204040402-v8pdb0
- Scenario: 01-qr-cong-duc
- Label: OBSERVATION · confirm-transfer bàn tiếp nhận · chưa phải đã chuyển tiền

## Host generator (máy phát tải)
- CPU peak: 60.9% · avg: 44.4%
- CPU máy phát tải trong ngưỡng quan sát (≤80% peak).

## Bậc VU=3 · rounds=3

- Phương sai giữa rounds: medianVar=6092.333333333333 · errorRateVar=0
- n=9 · ok(OK)=9 · errors=0 · errorRate=0.0%
- median=352ms · p90=n/a · p95=n/a (n<20 — không báo p95 (chỉ median + max)) · max=494ms
- byOutcome: `{"OK":9,"FAIL_SYSTEM":0,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":9}`
- Ghi chú: POST /tiep-nhan-cong-duc/confirm-transfer entry=/tiep-nhan-cong-duc; uniqueIntentCheck dup=0; sample=cd-ff9e7d5df15b4d39a9040f58ded6d352,cd-0549953455ba43dfb7facdd48e0a0b26,cd-bfa942b8b4f343c9b6938855b1f56dd7

## Cleanup / inventory
```json
{
  "mode": "list-only",
  "reason": "Không có API xóa bill/QR — để hết hạn UI (~15 phút). Entry: bàn tiếp nhận.",
  "createdCount": 9,
  "uniqueIntentIds": 9,
  "duplicateIntentIds": 0,
  "intentIds": [
    "cd-bfa942b8b4f343c9b6938855b1f56dd7",
    "cd-0549953455ba43dfb7facdd48e0a0b26",
    "cd-ff9e7d5df15b4d39a9040f58ded6d352",
    "cd-f1246ddb4a3842d9b7e7b9e2f49e3875",
    "cd-096055271c49469eac2f37eab8a29c0b",
    "cd-d3c6d13240644c128c236091d1026d0d",
    "cd-52ca21c6bbb74dbcbd2ba5fab11bb1fa",
    "cd-32001fa44a68421eb661975399e96285",
    "cd-b9da2529d7a74d91a090c860138d74cf"
  ],
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
